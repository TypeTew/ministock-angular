import { expect, test } from '@playwright/test';

const productDetailFixture = {
  id: 999,
  product_detail: 'Mock detail',
  product_name: 'Mock Detail Product',
  product_barcode: '1234567890',
  product_qty: 7,
  product_price: '42.00',
  product_date: '2026-01-01',
  product_image: 'noimg.jpg',
  product_category: 'electronic',
  product_status: 1,
};

test.describe('storefront', () => {
  test('loads and navigates between pages', async ({ page }) => {
    await page.goto('/');

    await expect(page).toHaveTitle(/ministock/i);
    await expect(page.locator('.home-carousel-item.active')).toBeVisible();

    await page.locator('app-header-front').getByRole('link', { name: 'About' }).click();
    await expect(page).toHaveURL(/\/about$/);
    await expect(page.getByRole('heading', { name: 'About' })).toBeVisible();

    await page.locator('app-header-front').getByRole('link', { name: 'Contact' }).click();
    await expect(page).toHaveURL(/\/contact$/);
    await expect(page.getByRole('heading', { name: 'Contact us' })).toBeVisible();
    await expect(page.locator('iframe[title="MiniStock location"]')).toBeVisible();
  });

  test('carousel next control changes the slide', async ({ page }) => {
    await page.goto('/');

    const firstSlide = page.locator('.home-carousel-item.active img');
    const firstSrc = await firstSlide.getAttribute('src');

    await page.locator('.home-carousel-control.next').click();

    await expect(page.locator('.home-carousel-item.active img')).not.toHaveAttribute(
      'src',
      firstSrc ?? '',
    );
  });

  test('carousel indicators select a specific slide', async ({ page }) => {
    await page.goto('/');

    const indicators = page.locator('.home-carousel-indicators button');
    await expect(indicators).toHaveCount(3);

    await indicators.nth(2).click();

    await expect(page.locator('.home-carousel-item.active img')).toHaveAttribute(
      'src',
      'assets/food3.jpg',
    );
  });

  test('mobile navbar expands when the toggler is clicked', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 800 });
    await page.goto('/');

    const collapse = page.locator('app-header-front .navbar-collapse');
    await expect(collapse).toBeHidden();

    await page.locator('app-header-front .navbar-toggler').click();

    await expect(collapse).toBeVisible();
    await expect(page.locator('app-header-front').getByRole('link', { name: 'About' })).toBeVisible();
  });

  test('unknown routes redirect to the storefront', async ({ page }) => {
    await page.goto('/this-route-does-not-exist');

    await expect(page).toHaveURL(/\/$/);
    await expect(page.locator('.home-carousel')).toBeVisible();
  });
});

test.describe('authentication', () => {
  test('login and register tabs switch content both ways', async ({ page }) => {
    await page.goto('/login');

    await expect(page.locator('#loginEmail')).toBeVisible();

    await page.getByRole('tab', { name: 'Register' }).click();
    await expect(page.locator('#regEmail')).toBeVisible();
    await expect(page.locator('#loginEmail')).toBeHidden();

    await page.getByRole('tab', { name: 'Login' }).click();
    await expect(page.locator('#loginEmail')).toBeVisible();
    await expect(page.locator('#regEmail')).toBeHidden();
  });

  test('valid login navigates to the backend dashboard', async ({ page }) => {
    await page.goto('/login');

    await page.locator('#loginEmail').fill('admin@email.com');
    await page.locator('#loginPassword').fill('1234');
    await page.locator('form').first().getByRole('button', { name: 'Login' }).click();

    await expect(page).toHaveURL(/\/backend$/);
    await expect(page.locator('app-dashboard')).toBeVisible();
  });

  test('invalid login shows an alert and stays on the login page', async ({ page }) => {
    await page.goto('/login');

    await page.locator('#loginEmail').fill('invalid@email.com');
    await page.locator('#loginPassword').fill('wrong-password');

    let dialogMessage = '';
    page.once('dialog', async (dialog) => {
      dialogMessage = dialog.message();
      await dialog.accept();
    });

    await page.locator('form').first().getByRole('button', { name: 'Login' }).click();

    await expect.poll(() => dialogMessage).toBe('Login Fail');
    await expect(page).toHaveURL(/\/login$/);
  });

  test('debug panel reflects two-way binding', async ({ page }) => {
    await page.goto('/login');

    await expect(page.locator('.debug-panel')).toContainText('Hello Angular');

    await page.locator('#loginEmail').fill('demo@example.com');
    await expect(page.locator('.debug-panel pre')).toContainText('"email": "demo@example.com"');
  });

  test('back to home link returns to the storefront', async ({ page }) => {
    await page.goto('/login');

    await page.getByRole('link', { name: 'Back to Home' }).click();

    await expect(page).toHaveURL(/\/$/);
    await expect(page.locator('.home-carousel')).toBeVisible();
  });
});

test.describe('backend shell', () => {
  test('menus and sidebar toggle work', async ({ page }) => {
    await page.goto('/backend');

    await expect(page.locator('app-dashboard')).toBeVisible();
    await expect(page.locator('.navbar-brand')).toContainText('MiniStock');

    await page.locator('#messagesDropdown').click();
    await expect(page.locator('.dropdown-menu.show')).toBeVisible();

    await page.locator('#sidenavToggler').click();
    await expect(page.locator('.backend-shell')).toHaveClass(/sidenav-toggled/);
  });

  test('messages menu can be closed with its close button', async ({ page }) => {
    await page.goto('/backend');

    const trigger = page.locator('#messagesDropdown');
    await trigger.click();
    await expect(page.locator('.dropdown-menu.show')).toBeVisible();

    await page.getByRole('button', { name: 'Close messages' }).click();

    await expect(page.locator('.dropdown-menu.show')).toHaveCount(0);
    await expect(trigger).toHaveAttribute('aria-expanded', 'false');
  });

  test('message and alert menus are mutually exclusive', async ({ page }) => {
    await page.goto('/backend');

    const messages = page.locator('#messagesDropdown');
    const alerts = page.locator('#alertsDropdown');

    await messages.click();
    await expect(messages).toHaveAttribute('aria-expanded', 'true');
    await expect(alerts).toHaveAttribute('aria-expanded', 'false');

    await alerts.click();
    await expect(alerts).toHaveAttribute('aria-expanded', 'true');
    await expect(messages).toHaveAttribute('aria-expanded', 'false');
  });

  test('sidebar submenu expands below its parent item and closes again', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    await page.goto('/backend');

    const parent = page.locator('.navbar-sidenav > .nav-item').filter({ hasText: 'Components' });
    const button = parent.locator('button.nav-link');
    const submenu = parent.locator('.sidenav-second-level');

    await button.click();
    await expect(submenu).toBeVisible();

    const buttonBox = await button.boundingBox();
    const submenuBox = await submenu.boundingBox();
    const navItemDisplay = await parent.evaluate((element) => getComputedStyle(element).display);

    expect(navItemDisplay).toBe('block');
    expect(submenuBox!.y).toBeGreaterThanOrEqual(buttonBox!.y + buttonBox!.height - 1);
    expect(Math.abs(submenuBox!.x - buttonBox!.x)).toBeLessThan(20);

    await button.click();
    await expect(submenu).toBeHidden();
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
    await expect(page.locator('#mainNav .navbar-sidenav')).toBeVisible();
  });

  test('header does not overlap the sidebar or content and sidebar can collapse', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto('/backend');
    await expect(page.locator('.btn-info').first()).toBeVisible({ timeout: 20_000 });

    const layout = await page.evaluate(() => {
      const header = (document.querySelector('#mainNav') as HTMLElement).getBoundingClientRect();
      const breadcrumb = (document.querySelector('.breadcrumb') as HTMLElement).getBoundingClientRect();
      const sidenav = (document.querySelector('#mainNav .navbar-sidenav') as HTMLElement).getBoundingClientRect();
      const content = document.querySelector('.content-wrapper') as HTMLElement;
      const button = document.querySelector('.btn-info') as HTMLElement;

      return {
        headerBottom: header.bottom,
        breadcrumbTop: breadcrumb.top,
        sidenavTop: sidenav.top,
        collapseDisplay: getComputedStyle(
          document.querySelector('#mainNav .navbar-collapse') as HTMLElement,
        ).display,
        sidenavPosition: getComputedStyle(document.querySelector('#mainNav .navbar-sidenav') as HTMLElement)
          .position,
        contentMargin: getComputedStyle(content).marginLeft,
        buttonBackground: getComputedStyle(button).backgroundColor,
      };
    });

    expect(layout.collapseDisplay).toBe('flex');
    expect(layout.sidenavPosition).toBe('absolute');
    expect(layout.contentMargin).toBe('250px');
    expect(layout.buttonBackground).toBe('rgb(13, 202, 240)');
    expect(layout.breadcrumbTop).toBeGreaterThanOrEqual(layout.headerBottom);
    expect(layout.sidenavTop).toBeGreaterThanOrEqual(layout.headerBottom);

    await page.locator('#sidenavToggler').click();
    await expect(page.locator('.content-wrapper')).toHaveCSS('margin-left', '55px');
  });

  test('backend feature routes render their components and navigate via sidebar', async ({
    page,
  }) => {
    const routes = [
      { path: '/backend/stock', selector: 'app-stock', heading: 'Stock Management' },
      { path: '/backend/report', selector: 'app-report', heading: 'Inventory & Valuation Report' },
      { path: '/backend/users', selector: 'app-users', heading: 'User Management' },
      { path: '/backend/setting', selector: 'app-setting', heading: 'System Settings' },
    ];

    for (const route of routes) {
      await page.goto(route.path);
      await expect(page.locator(route.selector)).toBeVisible();
      await expect(page.locator(route.selector).getByRole('heading', { level: 1 })).toContainText(
        route.heading,
      );
    }
  });
});

test.describe('products API', () => {
  test('dashboard loads product rows from the sandbox API', async ({ page }) => {
    test.slow();

    await page.goto('/backend');

    const rows = page.locator('tbody tr');
    await expect(rows).not.toHaveCount(0, { timeout: 20_000 });
    await expect(rows.first()).not.toContainText('No products found.');
  });

  test('dashboard parses JSON surrounded by PHP deprecation warnings', async ({ page }) => {
    const body =
      '<br /><b>Deprecated</b>: Use #[\\ReturnTypeWillChange] on line 133<br />' +
      '[{"id":999,"product_detail":"Mock detail","product_name":"Mock Product","product_barcode":"999",' +
      '"product_qty":7,"product_price":"42.00","product_date":"2026-01-01","product_image":"noimg.jpg",' +
      '"product_category":"electronic","product_status":1}]' +
      '<br /><b>Deprecated</b>: trailing warning<br />';

    await page.route(
      'https://www.itgenius.co.th/sandbox_api/ministockapi/public/api/products',
      async (route) => {
        await route.fulfill({
          status: 200,
          contentType: 'application/json; charset=UTF-8',
          body,
        });
      },
    );

    await page.goto('/backend');

    const rows = page.locator('tbody tr');
    await expect(rows).toHaveCount(1);
    await expect(rows.first()).toContainText('Mock Product');
    await expect(rows.first()).toContainText('42.00');
  });

  test('product detail page renders the requested product', async ({ page }) => {
    await page.route('**/api/product/999', async (route) => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json; charset=UTF-8',
        body:
          '<br /><b>Deprecated</b>: warning<br />' +
          JSON.stringify([productDetailFixture]) +
          '<br />',
      });
    });

    await page.goto('/backend/product/999');

    await expect(page.getByRole('heading', { name: 'Mock Detail Product' })).toBeVisible();
    await expect(page.locator('dd').filter({ hasText: '1234567890' })).toBeVisible();
    await expect(page.getByRole('link', { name: /Back to Dashboard/ })).toBeVisible();
  });

  test('product detail page shows not found for a missing product', async ({ page }) => {
    await page.route('**/api/product/999', async (route) => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json; charset=UTF-8',
        body: '[]',
      });
    });

    await page.goto('/backend/product/999');

    await expect(page.getByText('Product not found.')).toBeVisible();
  });

  test('dashboard View link opens the product detail page', async ({ page }) => {
    await page.route('**/api/products', async (route) => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json; charset=UTF-8',
        body: JSON.stringify([productDetailFixture]),
      });
    });

    await page.route('**/api/product/999', async (route) => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json; charset=UTF-8',
        body: JSON.stringify([productDetailFixture]),
      });
    });

    await page.goto('/backend');
    await page.locator('tbody').getByRole('link', { name: 'View' }).first().click();

    await expect(page).toHaveURL(/\/backend\/product\/999$/);
    await expect(page.getByRole('heading', { name: 'Mock Detail Product' })).toBeVisible();
  });
});
