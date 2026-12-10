import { expect, test } from '@playwright/test';

test('storefront loads and navigates between pages', async ({ page }) => {
  await page.goto('/');

  await expect(page).toHaveTitle(/ministock/i);
  await expect(page.locator('.home-carousel-item.active')).toBeVisible();

  await page.locator('app-header-front').getByRole('link', { name: 'About' }).click();
  await expect(page).toHaveURL(/\/about$/);
  await expect(page.getByRole('heading', { name: 'About' })).toBeVisible();

  await page.locator('app-header-front').getByRole('link', { name: 'Contact' }).click();
  await expect(page).toHaveURL(/\/contact$/);
});

test('home carousel moves to the next slide', async ({ page }) => {
  await page.goto('/');

  const firstSlide = page.locator('.home-carousel-item.active img');
  const firstSrc = await firstSlide.getAttribute('src');

  await page.locator('.home-carousel-control.next').click();

  await expect(page.locator('.home-carousel-item.active img')).not.toHaveAttribute('src', firstSrc ?? '');
});

test('login and register tabs switch content', async ({ page }) => {
  await page.goto('/login');

  await expect(page.locator('#loginEmail')).toBeVisible();

  await page.getByRole('tab', { name: 'Register' }).click();

  await expect(page.locator('#regEmail')).toBeVisible();
  await expect(page.locator('#loginEmail')).toBeHidden();
});

test('valid login navigates to the backend dashboard', async ({ page }) => {
  await page.goto('/login');

  await page.locator('#loginEmail').fill('admin@email.com');
  await page.locator('#loginPassword').fill('1234');
  await page.locator('form').first().getByRole('button', { name: 'Login' }).click();

  await expect(page).toHaveURL(/\/backend$/);
  await expect(page.locator('app-dashboard')).toBeVisible();
});

test('backend shell menus and sidebar toggle work', async ({ page }) => {
  await page.goto('/backend');

  await expect(page.locator('app-dashboard')).toBeVisible();
  await expect(page.locator('.navbar-brand')).toContainText('MiniStock');

  await page.locator('#messagesDropdown').click();
  await expect(page.locator('.dropdown-menu.show')).toBeVisible();

  await page.locator('#sidenavToggler').click();
  await expect(page.locator('.backend-shell')).toHaveClass(/sidenav-toggled/);
});

test('dashboard loads product rows from the sandbox API', async ({ page }) => {
  test.slow();

  await page.goto('/backend');

  const rows = page.locator('tbody tr');
  await expect(rows).not.toHaveCount(0, { timeout: 20_000 });
  await expect(rows.first()).not.toContainText('No products found.');
});

test('admin navbar shows the mobile toggler only below desktop width', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto('/backend');

  const toggler = page.locator('#mainNav .navbar-toggler');
  const collapse = page.locator('#mainNav .navbar-collapse');

  await expect(toggler).toBeHidden();
  await expect(collapse).toBeVisible();

  await page.setViewportSize({ width: 900, height: 800 });
  await page.waitForTimeout(200);

  await expect(toggler).toBeVisible();
  await expect(collapse).toBeHidden();

  await toggler.click();
  await expect(collapse).toBeVisible();
});

test('frontend navbar collapses on mobile', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 800 });
  await page.goto('/');

  const collapse = page.locator('app-header-front .navbar-collapse');
  await expect(collapse).toBeHidden();

  await page.locator('app-header-front .navbar-toggler').click();
  await expect(collapse).toBeVisible();
});

test('sidebar submenu expands below its parent item', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto('/backend');

  const parent = page.locator('.navbar-sidenav > .nav-item').filter({ hasText: 'Components' });
  await parent.locator('button.nav-link').click();

  const button = parent.locator('button.nav-link');
  const submenu = parent.locator('.sidenav-second-level');
  await expect(submenu).toBeVisible();

  const buttonBox = await button.boundingBox();
  const submenuBox = await submenu.boundingBox();
  const navItemDisplay = await parent.evaluate((element) => getComputedStyle(element).display);

  expect(navItemDisplay).toBe('block');
  expect(submenuBox!.y).toBeGreaterThanOrEqual(buttonBox!.y + buttonBox!.height - 1);
  expect(Math.abs(submenuBox!.x - buttonBox!.x)).toBeLessThan(20);
});

test('backend layout uses the fixed sidebar at desktop width', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto('/backend');
  await expect(page.locator('.btn-info').first()).toBeVisible({ timeout: 20_000 });

  const layout = await page.evaluate(() => {
    const collapse = getComputedStyle(document.querySelector('#mainNav .navbar-collapse') as HTMLElement);
    const sidenav = getComputedStyle(document.querySelector('#mainNav .navbar-sidenav') as HTMLElement);
    const content = getComputedStyle(document.querySelector('.content-wrapper') as HTMLElement);
    const button = getComputedStyle(document.querySelector('.btn-info') as HTMLElement);

    return {
      collapse: collapse.display,
      sidenav: sidenav.position,
      contentMargin: content.marginLeft,
      buttonBackground: button.backgroundColor,
    };
  });

  expect(layout.collapse).toBe('flex');
  expect(layout.sidenav).toBe('absolute');
  expect(layout.contentMargin).toBe('250px');
  expect(layout.buttonBackground).toBe('rgb(13, 202, 240)');
});
