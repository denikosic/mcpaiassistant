import { screen, waitFor } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import { t } from '../../src/i18n/bs.js';
import { service } from '../../src/services';
import { renderApp } from './renderApp.jsx';

const notice = 'Vi ste zaustavili ovaj odgovor';

const stopAnswer = async () => {
  localStorage.setItem('aishop.session', JSON.stringify(1));
  const { user } = renderApp('/assistant');
  const input = await screen.findByLabelText(t('Message the shopping assistant'));
  await waitFor(() => expect(input).toBeEnabled());
  await user.type(input, 'Koje laptope imate?');
  await user.click(screen.getByRole('button', { name: t('Send message') }));
  await user.click(await screen.findByRole('button', { name: t('Stop response') }));
  expect(await screen.findByText(notice, {}, { timeout: 3000 })).toBeInTheDocument();
  return { user, input };
};

afterEach(() => vi.restoreAllMocks());

it('shows a notice for a stopped answer and allows sending again', async () => {
  const { user, input } = await stopAnswer();
  expect(input).toHaveValue('Koje laptope imate?');
  expect(document.querySelectorAll('.message-user')).toHaveLength(1);

  await user.click(await screen.findByRole('button', { name: t('Send message') }));
  expect(screen.queryByText(notice)).not.toBeInTheDocument();
  expect(await screen.findByText(/Dostupni proizvodi prema vašem upitu/, {}, { timeout: 3000 })).toBeInTheDocument();
  expect(document.querySelectorAll('.message-user')).toHaveLength(1);
});

it('shows the notice instead of an error when the cancel request fails', async () => {
  vi.spyOn(service, 'cancelChat').mockRejectedValue(new Error('Server nije dostupan.'));
  await stopAnswer();
  expect(screen.queryByRole('alert')).not.toBeInTheDocument();
});
