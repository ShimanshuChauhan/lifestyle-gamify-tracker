import { expect, test } from '@playwright/test';
import { E2E_EMAIL } from '../playwright.config';

test('sign in, log a Habit by tapping its object in the room, undo it, and find the journey map on Progress', async ({ page }) => {
  const login = await page.request.post('/api/test-login', { data: { email: E2E_EMAIL, timezone: 'Asia/Kolkata' } });
  expect(login.ok()).toBe(true);

  const characterXp = async (xp: string) => {
    await page.getByRole('button', { name: 'Open Character' }).click();
    await expect(page.getByTestId('character-xp')).toHaveText(xp);
    await page.getByRole('button', { name: 'Close' }).click();
  };

  await page.goto('/');
  await characterXp('0 XP');

  // The book on the desk is the reading Habit's object, and the object is the button.
  const book = page.getByRole('button', { name: 'Read 20 min', exact: true });
  await expect(book).toHaveAttribute('aria-pressed', 'false');
  await book.click();
  await expect(book).toHaveAttribute('aria-pressed', 'true');
  await expect(page.getByText('+20 XP · +10 🪙')).toBeVisible();
  await characterXp('20 XP');

  // The Completion was stored: it survives a reload.
  await page.reload();
  await expect(book).toHaveAttribute('aria-pressed', 'true');

  // A second tap removes it, with no confirmation.
  await book.click();
  await expect(book).toHaveAttribute('aria-pressed', 'false');
  await characterXp('0 XP');
  await page.reload();
  await expect(book).toHaveAttribute('aria-pressed', 'false');

  // The journey map moved to Progress, display only.
  await page.getByRole('link', { name: 'Progress' }).click();
  await expect(page.getByRole('heading', { name: 'Progress', level: 1 })).toBeVisible();
  await expect(page.getByRole('region', { name: 'Journey map' })).toBeVisible();
  await expect(page.getByRole('region', { name: 'This week' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Read 20 min', exact: true })).toHaveCount(0);

  // The other screens render for a real owner.
  for (const [link, heading] of [['Shop', 'Shop'], ['Manage', 'Manage']]) {
    await page.getByRole('link', { name: link }).click();
    await expect(page.getByRole('heading', { name: heading, level: 1 })).toBeVisible();
  }
});
