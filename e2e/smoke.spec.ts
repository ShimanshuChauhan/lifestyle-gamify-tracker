import { expect, test } from '@playwright/test';
import { E2E_EMAIL } from '../playwright.config';

test('sign in, complete a Habit on Today, and see XP rise on the Character', async ({ page }) => {
  const login = await page.request.post('/api/test-login', { data: { email: E2E_EMAIL, timezone: 'Asia/Kolkata' } });
  expect(login.ok()).toBe(true);

  await page.goto('/');
  await page.getByRole('button', { name: 'Open Character' }).click();
  await expect(page.getByTestId('character-xp')).toHaveText('0 XP');
  await page.getByRole('button', { name: 'Close' }).click();

  await page.getByRole('button', { name: 'Read 20 min', exact: true }).click();
  await expect(page.getByRole('button', { name: 'Read 20 min, done' })).toBeVisible();
  await expect(page.getByText('+20 XP · +10 🪙')).toBeVisible();

  await page.getByRole('button', { name: 'Open Character' }).click();
  await expect(page.getByTestId('character-xp')).toHaveText('20 XP');

  // The Completion was stored: it survives a reload.
  await page.reload();
  await expect(page.getByRole('button', { name: 'Read 20 min, done' })).toBeVisible();

  // The other screens render for a real owner.
  for (const [link, heading] of [['Progress', 'Progress'], ['Shop', 'Shop'], ['Manage', 'Manage']]) {
    await page.getByRole('link', { name: link }).click();
    await expect(page.getByRole('heading', { name: heading, level: 1 })).toBeVisible();
  }
});
