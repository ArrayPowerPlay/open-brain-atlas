/**
 * Helpers for the main navigation. Phones show four tabs and keep the others behind the button "More".
 */
import { expect, type Locator, type Page } from '@playwright/test';

/** The main navigation in either language. Some pages have a second one. */
export const mainNavigation = (page: Page) => page.getByRole('navigation', { name: /^(Main|Điều hướng chính)$/ });

/** The button that shows the other tabs. Wide screens do not have it. */
export const moreButton = (page: Page) => mainNavigation(page).getByRole('button', { name: /^(More|Thêm)$/ });

/** Returns the link of a tab by its accessible name, and first opens "More" if the tab is in there. */
export async function showTab(page: Page, name: string): Promise<Locator> {
  const link = mainNavigation(page).getByRole('link', { name, exact: true, includeHidden: true });
  await expect(link).toBeAttached();
  const more = moreButton(page);
  const isInside = await link.evaluate((element) => element.closest('#more-tabs') !== null);
  // Not by looking at the link: it stays visible for a moment while the panel closes.
  if (isInside && (await more.isVisible()) && (await more.getAttribute('aria-expanded')) === 'false') await more.click();
  await expect(link).toBeVisible();
  return link;
}
