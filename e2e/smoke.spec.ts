import { expect, test } from '@playwright/test';
import { E2E_EMAIL } from '../playwright.config';

test('sign in, log a Habit by tapping its object in the room, undo it, find the journey map on Progress, give it a Time of Day, and pick a time in the Menu', async ({ page }) => {
  const login = await page.request.post('/api/test-login', { data: { email: E2E_EMAIL, timezone: 'Asia/Kolkata' } });
  expect(login.ok()).toBe(true);

  const characterXp = async (xp: string) => {
    await page.getByRole('button', { name: 'Open Character' }).click();
    await expect(page.getByTestId('character-xp')).toHaveText(xp);
    await page.getByRole('button', { name: 'Close' }).click();
  };

  await page.goto('/');
  await characterXp('0 XP');

  // The clock bubble over the nightstand shows the owner's real local time.
  const clock = new Intl.DateTimeFormat('en-US', { hour: 'numeric', minute: '2-digit', hour12: true, timeZone: 'Asia/Kolkata' });
  await expect(page.getByTestId('clock')).toHaveText(new RegExp(`^(${[0, 60_000].map((ms) => clock.format(new Date(Date.now() + ms))).join('|')})$`));

  // The bookshelf is the reading Habit's object, and the object is the button.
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

  // The current tab is marked with the orange arrow cursor, and only the current one.
  const tabs = page.getByRole('navigation');
  const expectCurrentTab = async (name: string) => {
    const tab = tabs.getByRole('link', { name, exact: true });
    await expect(tab).toHaveAttribute('aria-current', 'page');
    await expect(tab.locator('[data-cursor]')).toBeVisible();
    await expect(tabs.locator('[data-cursor]')).toHaveCount(1);
  };
  await expectCurrentTab('Progress');

  // The other screens render for a real owner.
  for (const [link, heading] of [['Shop', 'Shop'], ['Manage', 'Manage']]) {
    await page.getByRole('link', { name: link }).click();
    await expect(page.getByRole('heading', { name: heading, level: 1 })).toBeVisible();
    await expectCurrentTab(link);
  }

  // Give the reading Habit a Time of Day other than now in Manage: its object is dimmed, yet can still be logged.
  const hour = Number(new Intl.DateTimeFormat('en-GB', { hour: 'numeric', hourCycle: 'h23', timeZone: 'Asia/Kolkata' }).format(new Date()));
  const now = hour >= 4 && hour < 11 ? 'Morning' : hour >= 11 && hour < 18 ? 'Day' : 'Night';
  const other = now === 'Night' ? 'Morning' : 'Night';
  const setTimeOfDay = async (timeOfDay: string) => {
    await page.getByRole('link', { name: 'Manage' }).click();
    const habit = page.getByRole('listitem').filter({ hasText: 'Read 20 min' });
    await habit.getByText('Read 20 min').click();
    await habit.getByLabel('Time of Day').selectOption({ label: timeOfDay });
    await habit.getByRole('button', { name: 'Save changes' }).click();
    await expect(habit.getByRole('button', { name: 'Save changes' })).toBeEnabled();
    await page.getByRole('link', { name: 'Room' }).click();
  };

  await setTimeOfDay(other);
  await expect(book).toHaveAccessibleDescription('Not due now');
  await expect(book).toHaveAttribute('data-due-now', 'false');
  await book.click();
  await expect(book).toHaveAttribute('aria-pressed', 'true');
  await book.click();
  await expect(book).toHaveAttribute('aria-pressed', 'false');

  await setTimeOfDay(now);
  await expect(book).toHaveAccessibleDescription('Due now');
  await expect(book).toHaveAttribute('data-due-now', 'true');

  // The Menu: pick Night, and a Morning Habit is not Due now, yet can still be logged.
  await setTimeOfDay('Morning');
  const menu = page.getByRole('dialog', { name: 'Menu' });
  const openMenu = async () => {
    await page.getByRole('button', { name: 'Menu' }).click();
    await expect(menu).toBeVisible();
  };
  const time = (name: string) => menu.getByRole('radio', { name });

  await openMenu();
  await expect(time('Auto')).toHaveAttribute('aria-checked', 'true');
  await expect(time('Auto').locator('[data-cursor]')).toBeVisible();
  await time('Night').click();
  await expect(time('Night')).toHaveAttribute('aria-checked', 'true');
  // The current TIME carries the orange arrow cursor, and only it.
  await expect(time('Night').locator('[data-cursor]')).toBeVisible();
  await expect(menu.getByRole('radiogroup').locator('[data-cursor]')).toHaveCount(1);
  await page.keyboard.press('Escape');
  await expect(menu).toBeHidden();
  await expect(book).toHaveAccessibleDescription('Not due now');
  await book.click();
  await expect(book).toHaveAttribute('aria-pressed', 'true');
  await book.click();
  await expect(book).toHaveAttribute('aria-pressed', 'false');

  // The pick is kept on this device across a reload.
  await page.reload();
  await expect(book).toHaveAccessibleDescription('Not due now');
  await openMenu();
  await expect(time('Night')).toHaveAttribute('aria-checked', 'true');

  // Auto follows the clock again.
  await time('Auto').click();
  await expect(time('Auto')).toHaveAttribute('aria-checked', 'true');
  await menu.getByRole('button', { name: 'Close' }).click();
  await expect(book).toHaveAccessibleDescription(now === 'Morning' ? 'Due now' : 'Not due now');

  // CHARACTER and LOG YESTERDAY work from the Menu too.
  await openMenu();
  await menu.getByRole('button', { name: 'Character' }).click();
  await expect(page.getByTestId('character-xp')).toBeVisible();
  await page.getByRole('button', { name: 'Close' }).click();
  await openMenu();
  await menu.getByRole('button', { name: 'Log yesterday' }).click();
  await expect(page.getByText('Yesterday', { exact: true })).toBeVisible();
  await page.getByRole('button', { name: 'Back to today' }).click();
  await expect(page.getByText('Yesterday', { exact: true })).toBeHidden();
});
