import { mkdir } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { resolve } from 'node:path';
import { devices, type Page } from '@playwright/test';
import { test, expect, p2ApiOrigin, p2WebOrigin } from './helpers/localBrowser';
import { seedAuthenticatedSession } from './helpers/auth';

const api = p2ApiOrigin + '/api/v1';
const require = createRequire(import.meta.url);
const department = { _id: '507f1f77bcf86cd799439010', name: 'Grains & staples', isActive: true };
const subcategory = { _id: '507f1f77bcf86cd799439011', name: 'Rice', parentId: department._id, isActive: true };
const categories = [
  department, subcategory,
  ...['Cooking oils', 'Pulses & beans', 'Beverages', 'Cleaning supplies', 'Packaging'].map((name, index) => ({
    _id: `507f1f77bcf86cd79943902${index}`, name, isActive: true,
  })),
  { _id: '507f1f77bcf86cd799439012', name: 'Inactive department', isActive: false },
];
const products = [
  {
    _id: '507f1f77bcf86cd799439013', name: 'Parboiled Rice', unit: '5 kg bag', sku: 'TS-RICE',
    categoryId: department, stock: 4, moq: 2, price: 400, description: 'A wholesale rice pack.',
    bulkPricing: [{ minQty: 3, price: 350 }], imageUrl: api + '/fixture-image/rice',
    activePromotions: [{ name: 'Rice bulk offer', promotionKind: 'BULK' }],
  },
  {
    _id: '507f1f77bcf86cd799439014', name: 'Yellow Split Peas', unit: '2 kg bag', categoryId: department,
    stock: 1, moq: 3, price: 180, imageUrl: api + '/fixture-image/peas',
  },
  {
    _id: '507f1f77bcf86cd799439015', name: 'Sunflower Oil', unit: '5 L bottle', categoryId: categories[2],
    stock: 0, moq: 1, price: 520, imageUrl: api + '/fixture-image/broken',
  },
  {
    _id: '507f1f77bcf86cd799439016', name: 'Paper Carry Bags', unit: '50-pack', categoryId: categories[6],
    stock: 20, moq: 1, price: 220, imageUrl: api + '/fixture-image/bags',
  },
];

async function mockCatalog(page: Page) {
  await page.route(api + '/settings/public/config', (route) => route.fulfill({ json: { data: { maintenanceMode: false } } }));
  await page.route(api + '/settings/public/homepage', route => route.fulfill({ json: { data: { categoryIds: [], featuredProducts: [], brands: [] } } }));
  await page.route(api + '/categories', (route) => route.fulfill({ json: { data: categories } }));
  await page.route(api + '/fixture-image/*', (route) => {
    const type = new URL(route.request().url()).pathname.split('/').pop();
    if (type === 'broken') return route.fulfill({ status: 404 });
    const fill = type === 'peas' ? '#2563eb' : type === 'bags' ? '#0f172a' : '#dbeafe';
    return route.fulfill({
      contentType: 'image/svg+xml',
      body: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 140"><path d="m44 16 72 0 10 105-92 0z" fill="${fill}" stroke="#94a3b8" stroke-width="2"/><rect x="47" y="53" width="66" height="34" rx="3" fill="white"/><path d="M58 67h44m-32 8h20" stroke="#2563eb" stroke-width="3"/></svg>`,
    });
  });
  await page.route((url) => url.href.startsWith(api + '/products') && url.pathname.endsWith('/products'), (route) => {
    const params = new URL(route.request().url()).searchParams;
    const query = params.get('search')?.toLowerCase();
    const category = params.get('categoryId');
    const currentPage = Number(params.get('page') ?? 1);
    const matches = products.filter((product) => (
      (!query || product.name.toLowerCase().includes(query)) &&
      (!category || product.categoryId._id === category)
    ));
    const pageProducts = currentPage === 2 ? matches.slice(-1) : matches;
    return route.fulfill({ json: { success: true, data: {
      products: pageProducts,
      pagination: { currentPage, hasNextPage: !query && !category && currentPage === 1,
        nextPage: 2, hasPrevPage: currentPage === 2, prevPage: 1 },
    } } });
  });
}

test.skip(({ baseURL }) => baseURL !== p2WebOrigin, 'Uses the isolated API origin in the P2 browser configuration.');
test.beforeEach(async ({ page }) => mockCatalog(page));

async function screenshotDirectory() {
  if (!process.env.DAILYDROPP_SCREENSHOT_DIR) return null;
  const destination = resolve(process.env.DAILYDROPP_SCREENSHOT_DIR);
  await mkdir(destination, { recursive: true });
  return destination;
}

test('uses the original type stack and exposes keyboard-accessible editorial navigation', async ({ page }) => {
  await seedAuthenticatedSession(page, 'vendor');
  await page.goto('/');
  const hero = page.getByRole('heading', { name: 'Stock smarter. Grow stronger.' });
  await expect(hero).toBeVisible();
  const typography = await hero.evaluate((element) => {
    const style = getComputedStyle(element);
    return { family: style.fontFamily, weight: style.fontWeight, size: parseFloat(style.fontSize) };
  });
  expect(typography.family).toContain('Segoe UI');
  expect(typography.family).toContain('BlinkMacSystemFont');
  expect(typography.weight).toBe('700');
  expect(typography.size).toBeLessThanOrEqual(56);

  const category = page.getByRole('navigation', { name: 'Shop departments' }).getByRole('link', { name: 'Grains & staples' });
  await category.focus();
  await expect(category).toBeFocused();

  const question = page.getByText('Where can I find minimum order quantities?', { exact: true });
  await question.focus();
  await question.press('Enter');
  await expect(page.getByText('Each product card shows the minimum quantity', { exact: false })).toBeVisible();
  await question.press('Space');
  await expect(page.getByText('Each product card shows the minimum quantity', { exact: false })).toBeHidden();

  await page.getByRole('link', { name: 'Buy in bulk Explore wholesale packs' }).click();
  await expect(page).toHaveURL(/#bulk$/);
  const bulk = page.getByRole('region', { name: 'Bulk buying essentials' });
  await expect(bulk.getByRole('link', { name: /Parboiled Rice/ })).toBeVisible();
  await expect(bulk.getByRole('link', { name: /Paper Carry Bags/ })).toHaveCount(0);
  await bulk.getByRole('link', { name: /Parboiled Rice/ }).click();
  await expect(page).toHaveURL(/#product-507f1f77bcf86cd799439013$/);
});

test('signed-in buyer explores catalog response shapes, hierarchy, search and history', async ({ page }) => {
  await seedAuthenticatedSession(page, 'vendor');
  await page.goto('/');
  await expect(page).toHaveTitle('DailyDropp | Wholesale shopping for businesses');
  await expect(page.locator('meta[property="og:site_name"]')).toHaveAttribute('content', 'DailyDropp');
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  await page.keyboard.press('Tab');
  await expect(page.getByRole('link', { name: 'Skip to main content' })).toBeFocused();
  await page.getByRole('link', { name: 'Browse products' }).click();
  const catalog = page.getByRole('heading', { name: 'Wholesale catalog', exact: true });
  await expect(catalog).toBeFocused();
  await expect(page.getByRole('heading', { name: 'Parboiled Rice' })).toBeVisible();
  await page.getByRole('link', { name: 'See product' }).click();
  await expect(page).toHaveURL(/#product-507f1f77bcf86cd799439013$/);
  await page.getByRole('navigation', { name: 'Catalog pages' }).getByRole('link', { name: 'Next' }).click();
  await expect(page.getByText('Page 2', { exact: true })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Parboiled Rice' })).toHaveCount(0);
  await page.getByRole('navigation', { name: 'Shop departments' }).getByRole('link', { name: 'Grains & staples' }).click();
  await expect(page.getByRole('navigation', { name: 'Subcategories' }).getByRole('link', { name: 'Rice' })).toBeVisible();
  await expect(page.getByText('Inactive department')).toHaveCount(0);
  await expect(page.getByRole('heading', { name: 'Sunflower Oil' })).toHaveCount(0);
  await page.getByRole('searchbox', { name: 'Search products' }).fill('Paper');
  await page.getByRole('searchbox', { name: 'Search products' }).press('Enter');
  await expect(page.getByRole('heading', { name: 'Results for “Paper”' })).toBeFocused();
  await expect(page.getByRole('heading', { name: 'Paper Carry Bags' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Parboiled Rice' })).toHaveCount(0);
  await page.getByRole('searchbox', { name: 'Search products' }).press('Enter');
  await expect(page.getByRole('heading', { name: 'Results for “Paper”' })).toBeFocused();
  await page.goBack();
  await expect(page.getByRole('heading', { name: 'Grains & staples', exact: true })).toBeVisible();
  await page.goForward();
  await expect(page.getByRole('heading', { name: 'Results for “Paper”' })).toBeVisible();
});

test('responds to loading, failure, retry, empty results and a broken image', async ({ page }) => {
  await seedAuthenticatedSession(page, 'vendor');
  let release!: () => void;
  const pending = new Promise<void>((done) => { release = done; });
  await page.route((url) => url.href.startsWith(api + '/products') && url.pathname.endsWith('/products'), async (route) => {
    await pending;
    await route.fulfill({ status: 503, json: { message: 'Fixture unavailable' } });
  }, { times: 1 });
  await page.goto('/#catalog');
  await expect(page.getByText('Loading products.', { exact: true })).toBeAttached();
  release();
  await expect(page.getByText('We couldn’t load the catalog.')).toBeVisible();
  const destination = await screenshotDirectory();
  if (destination) await page.locator('#catalog').screenshot({ path: resolve(destination, 'catalog-error.png') });
  await page.getByRole('button', { name: 'Try again' }).click();
  const oil = page.locator('article').filter({ has: page.getByRole('heading', { name: 'Sunflower Oil' }) });
  await expect(oil.getByText('Out of stock')).toBeVisible();
  await oil.scrollIntoViewIfNeeded();
  await expect(oil.locator('.dd-product-image img')).toHaveCount(0);
  await page.getByRole('searchbox').fill('No match');
  await page.getByRole('button', { name: 'Submit product search' }).click();
  await expect(page.getByText('No products found.')).toBeVisible();
  await expect(page.getByRole('complementary', { name: 'Active catalog promotion' })).toHaveCount(0);
});

for (const path of ['/', '/#catalog']) {
test(`vendor cart and wishlist use the existing purchase APIs with stock and MOQ limits on ${path}`, async ({ page }) => {
  await seedAuthenticatedSession(page, 'vendor');
  const rice = products[0];
  let saved = false;
  let quantityInCart = 0;
  await page.route(api + '/cart', (route) => {
    if (route.request().method() === 'POST') {
      expect(route.request().headers()['x-csrf-token']).toBe('test-csrf');
      expect(route.request().postDataJSON()).toEqual({ productId: rice._id, quantity: 3 });
      quantityInCart = 3;
    }
    return route.fulfill({ json: { success: true, data: { items: quantityInCart ? [{ productId: rice, quantity: quantityInCart }] : [] } } });
  });
  await page.route((url) => url.href === api + '/wishlist' || url.href.startsWith(api + '/wishlist/'), (route) => {
    const method = route.request().method();
    if (method === 'POST') {
      expect(route.request().postDataJSON()).toEqual({ productId: rice._id });
      saved = true;
    } else if (method === 'DELETE') {
      expect(route.request().url().endsWith('/remove/' + rice._id)).toBe(true);
      saved = false;
    }
    return route.fulfill({ json: { data: { items: saved ? [{ productId: rice }] : [] } } });
  });
  await page.goto(path);
  if (path === '/') {
    await expect(page.locator('.dd-brand-products .dd-product')).toHaveCount(4);
    await expect(page.getByRole('region', { name: 'Explore Products' }).getByRole('link', { name: 'Show all' })).toHaveAttribute('href', '/#catalog');
  }
  const product = page.locator('article').filter({ has: page.getByRole('heading', { name: rice.name }) });
  const decrease = product.getByRole('button', { name: 'Decrease quantity for Parboiled Rice' });
  const increase = product.getByRole('button', { name: 'Increase quantity for Parboiled Rice' });
  await expect(decrease).toBeDisabled();
  await expect(product.getByText('₹400.00')).toBeVisible();
  await increase.click();
  await expect(product.getByText('₹350.00')).toBeVisible();
  await increase.click();
  await expect(increase).toBeDisabled();
  await decrease.click();
  await product.getByRole('button', { name: 'Add Parboiled Rice to cart' }).click();
  await expect(product.getByText('Added to cart.')).toBeVisible();
  await expect(page.getByRole('link', { name: 'Cart, 1 product' })).toHaveAttribute('href', '/vendor/cart');
  await expect(product.getByRole('link', { name: 'Parboiled Rice', exact: true })).toHaveAttribute('href', '/vendor/products/' + rice._id);
  const wishlist = product.getByRole('button', { name: 'Wishlist: Parboiled Rice' });
  await wishlist.click();
  await expect(wishlist).toHaveAttribute('aria-pressed', 'true');
  await wishlist.click();
  await expect(wishlist).toHaveAttribute('aria-pressed', 'false');
  await expect(page.getByRole('button', { name: 'Add Yellow Split Peas to cart' })).toBeDisabled();
  await expect(page.getByRole('button', { name: 'Add Sunflower Oil to cart' })).toBeDisabled();
});
}

test('staff account uses its own dashboard without vendor affordances', async ({ page }) => {
  await seedAuthenticatedSession(page, 'admin');
  await page.goto('/');
  await expect(page.getByRole('navigation', { name: 'Account and shopping' }).getByRole('link', { name: 'Dashboard' }))
    .toHaveAttribute('href', '/admin/dashboard');
  await expect(page.getByRole('link', { name: 'Cart', exact: true })).toHaveCount(0);
  await expect(page.getByRole('button', { name: /add .* to cart/i })).toHaveCount(0);
});


test('guest shopping actions share login while informational controls stay public', async ({ page }) => {
  const protectedRequests: string[] = [];
  page.on('request', (request) => {
    const url = new URL(request.url());
    if (/\/api\/v1\/(cart|wishlist)(?:\/|$)/.test(url.pathname) || url.searchParams.has('search')) {
      protectedRequests.push(request.url());
    }
  });
  await page.goto('/?q=Paper#catalog');
  await expect(page.getByRole('heading', { name: 'Wholesale catalog' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Parboiled Rice' })).toBeVisible();

  for (const name of ['Parboiled Rice', 'View Parboiled Rice', 'See product']) {
    await page.getByRole('link', { name, exact: true }).first().click();
    await expect(page).toHaveURL('/login');
    await page.goBack();
  }
  await page.goto('/');
  for (const name of [
    'Browse products', 'All products', 'Buy in bulk Explore wholesale packs', 'Everyday essentials Shop by department',
    'Grains & staples', 'Show all', 'Sign in', 'Cart', 'Wishlist',
  ]) {
    await page.getByRole('link', { name, exact: true }).first().click();
    await expect(page).toHaveURL('/login');
    await expect(page.getByRole('heading', { name: 'Welcome back' })).toBeVisible();
    await page.goBack();
  }

  await page.getByRole('main').getByRole('link', { name: 'Register your business', exact: true }).click();
  await expect(page).toHaveURL('/register');
  await page.goBack();
  await page.getByRole('navigation', { name: 'Account footer links' }).getByRole('link', { name: 'Register your business' }).click();
  await expect(page).toHaveURL('/register');
  await page.goBack();

  await page.getByRole('searchbox').fill('Paper');
  await page.getByRole('searchbox').press('Enter');
  await expect(page).toHaveURL('/login');
  const destination = await screenshotDirectory();
  if (destination) await page.screenshot({ path: resolve(destination, 'phase012-login-redirect.png') });
  await page.getByRole('link', { name: 'Register here' }).click();
  await expect(page).toHaveURL('/register');
  await page.goBack();
  await expect(page).toHaveURL('/login');
  await page.getByRole('link', { name: 'DailyDropp home' }).click();
  await page.getByRole('link', { name: 'How DailyDropp works', exact: true }).click();
  await expect(page).toHaveURL('/#how-it-works');
  await page.getByRole('link', { name: 'Frequently asked questions', exact: true }).click();
  await expect(page).toHaveURL('/#faq');
  await page.getByText('Who is DailyDropp for?', { exact: true }).click();
  await expect(page.getByText('DailyDropp is a wholesale marketplace for businesses.', { exact: false })).toBeVisible();
  expect(protectedRequests).toEqual([]);
});

const signInRoles = [
  ['B2B_CUSTOMER', '/vendor/dashboard'],
  ['VENDOR', '/vendor/dashboard'],
  ['ADMIN', '/admin/dashboard'],
  ['SUPER_ADMIN', '/super-admin/dashboard'],
  ['DELIVERY_PARTNER', '/delivery/dashboard'],
] as const;

for (const [role, dashboard] of signInRoles) {
  test(`homepage sign-in routes the server-issued ${role} role`, async ({ page }) => {
    const user = { _id: 'phase012-user', name: 'Browser Fixture', role };
    await page.route(api + '/users/me', (route) => route.fulfill({ json: { success: true, data: user } }));
    await page.route(api + '/auth/login', (route) => route.fulfill({
      json: { success: true, data: {
        user,
        accessToken: 'fixture-access', refreshToken: 'fixture-refresh', csrfToken: 'fixture-csrf',
      } },
    }));
    await page.goto('/');
    await page.getByRole('link', { name: 'Browse products' }).click();
    await page.evaluate(() => localStorage.setItem('role', 'super-admin'));
    await page.getByLabel('Mobile Number').fill('9000000201');
    await page.getByLabel('Password', { exact: true }).fill('fixture-password');
    await page.getByRole('button', { name: 'Sign In', exact: true }).click();
    await expect(page).toHaveURL(dashboard);
    await page.goBack();
    await expect(page).toHaveURL('/');
    const staffTarget = role === 'SUPER_ADMIN' ? '/supplier-dashboard' : '/super-admin/dashboard';
    await page.getByRole('heading', { name: 'Stock smarter. Grow stronger.' }).waitFor();
    await page.goto(staffTarget);
    await expect(page).toHaveURL(role === 'SUPER_ADMIN' ? '/supplier-dashboard' : dashboard);
    if (role === 'SUPER_ADMIN') {
      await expect(page.getByRole('heading', { name: 'Supplier Dashboard', exact: true })).toBeVisible();
    }
  });
}

test('invalid credentials keep the user on the existing sign-in page', async ({ page }) => {
  await page.route(api + '/auth/login', (route) => route.fulfill({
    status: 401, json: { success: false, message: 'Invalid credentials' },
  }));
  await page.goto('/');
  await page.getByRole('link', { name: 'Browse products' }).click();
  await page.getByLabel('Mobile Number').fill('9000000201');
  await page.getByLabel('Password', { exact: true }).fill('fixture-password');
  await page.getByRole('button', { name: 'Sign In', exact: true }).click();
  await expect(page.getByRole('alert')).toContainText(/invalid|incorrect/i);
  await expect(page).toHaveURL('/login');
});

for (const willRestore of [true, false]) {
  test(`an early click waits for session restoration (${willRestore ? 'valid' : 'expired'})`, async ({ page }) => {
    await seedAuthenticatedSession(page, 'vendor');
    let finish!: () => void;
    const restoring = new Promise<void>((done) => { finish = done; });
    await page.route(api + '/users/me', async (route) => {
      await restoring;
      if (willRestore) {
        await route.fulfill({ json: { data: { _id: 'verified', name: 'Restored buyer', role: 'B2B_CUSTOMER' } } });
      } else {
        await route.fulfill({ status: 401, json: { message: 'Expired' } });
      }
    });
    if (!willRestore) {
      await page.route(api + '/auth/refresh-token', (route) => route.fulfill({ status: 401, json: { message: 'Expired' } }));
    }
    try {
      await page.goto('/');
      await page.getByRole('link', { name: 'Browse products' }).click();
      await expect(page).toHaveURL('/');
    } finally {
      finish();
    }
    await expect(page).toHaveURL(willRestore ? '/#catalog' : '/login');
    if (willRestore) {
      await page.reload();
      await expect(page.getByRole('button', { name: 'Add Parboiled Rice to cart' })).toBeEnabled();
    } else {
      expect(await page.evaluate(() => localStorage.getItem('auth_session_tab_e2e_test'))).toBeNull();
    }
  });
}

test('a rejected refresh also clears a session already active on the homepage', async ({ page }) => {
  await seedAuthenticatedSession(page, 'vendor');
  await page.route(api + '/cart', (route) => (
    route.request().method() === 'POST'
      ? route.fulfill({ status: 401, json: { message: 'Expired' } })
      : route.fulfill({ json: { success: true, data: { items: [] } } })
  ));
  await page.route(api + '/auth/refresh-token', (route) => route.fulfill({ status: 401, json: { message: 'Expired' } }));
  await page.goto('/#catalog');
  await page.getByRole('button', { name: 'Add Parboiled Rice to cart' }).click();
  await expect(page).toHaveURL('/login');
  expect(await page.evaluate(() => localStorage.getItem('auth_session_tab_e2e_test'))).toBeNull();
  await page.goBack();
  await expect(page).not.toHaveURL('/vendor/cart');
});

const viewportMatrix = [
  [320, 568], [360, 640], [375, 667], [390, 844], [393, 852], [414, 896], [430, 932],
  [600, 960], [768, 1024], [820, 1180], [1024, 768], [1024, 1366],
  [1280, 720], [1366, 768], [1440, 900], [1536, 864],
  [1600, 900], [1920, 1080], [2560, 1440], [3440, 1440], [3840, 2160],
  [844, 390], [1180, 820], [540, 720], [767, 900], [1001, 730],
];

const capture = new Set(['320x568', '390x844', '430x932', '768x1024', '1180x820', '1366x768', '1440x900', '2560x1440']);

for (const [width, height] of viewportMatrix) {
  const viewport = `${width}x${height}`;
  test(`home layout at ${viewport}`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/');
    await expect(page.getByRole('heading', { name: 'SHOP BY CATEGORY' })).toBeVisible();
    await expect(page.getByRole('searchbox')).toBeInViewport();
    await expect(page.getByRole('navigation', { name: 'Shop departments' }).getByRole('link', { name: 'Grains & staples' })).toBeInViewport();
    const layout = await page.evaluate(() => {
      const sections = Array.from(document.querySelectorAll('.dd-home main > section, .dd-footer, .dd-header'));
      return {
        document: document.documentElement.scrollWidth,
        storefront: document.querySelector('.dd-home')!.scrollWidth,
        clipped: sections.filter((section) => {
          const bounds = section.getBoundingClientRect();
          return bounds.left < -1 || bounds.right > window.innerWidth + 1;
        }).map((section) => section.id || section.className),
      };
    });
    expect(layout.document).toBeLessThanOrEqual(width);
    expect(layout.storefront).toBeLessThanOrEqual(width);
    expect(layout.clipped).toEqual([]);
    expect(await page.locator('.dd-category-image img').first().evaluate((element) => getComputedStyle(element).transitionDuration)).toBe('0s');

    if (['390x844', '768x1024', '1440x900'].includes(viewport)) {
      await page.addScriptTag({ path: require.resolve('axe-core/axe.min.js') });
      const violations = await page.evaluate(async () => {
        const axe = (window as Window & { axe: typeof import('axe-core') }).axe;
        return (await axe.run({ runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'] } })).violations
          .map(({ id, nodes }) => ({ id, targets: nodes.map(({ target }) => target) }));
      });
      expect(violations).toEqual([]);
    }

    const destination = capture.has(viewport) ? await screenshotDirectory() : null;
    if (destination) {
      await page.evaluate(async () => {
        Array.from(document.images).forEach((image) => { image.loading = 'eager'; });
        await Promise.all(Array.from(document.images, (image) => image.decode().catch(() => {})));
      });
      await page.screenshot({ path: resolve(destination, `phase012-home-${viewport}.png`), fullPage: true });
      if (width === 390) {
        await page.evaluate(() => window.scrollTo(0, 400));
        await expect(page.locator('.dd-header')).toHaveClass(/dd-header-compact/);
        await page.screenshot({ path: resolve(destination, 'homepage-mobile-compact.png') });
        await page.evaluate(() => window.scrollTo(0, 0));
        await expect(page.locator('.dd-header')).not.toHaveClass(/dd-header-compact/);
      }
    }
    if ([390, 768, 1440].includes(width)) {
      await page.getByRole('link', { name: 'Browse products' }).click();
      await expect(page).toHaveURL('/login');
    }
  });
}

for (const zoom of [80, 100, 125, 150, 200]) {
  test(`layout reflows at the effective desktop viewport for ${zoom}% zoom`, async ({ page }) => {
    const width = Math.floor(1440 * 100 / zoom);
    await page.setViewportSize({ width, height: Math.floor(900 * 100 / zoom) });
    await page.goto('/');
    await expect(page.getByRole('searchbox')).toBeInViewport();
    await expect(page.getByRole('link', { name: 'Browse products' })).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
  });
}

test.describe('touch and high-density storefront', () => {
  const device = devices[process.env.DAILYDROPP_BROWSER === 'webkit' ? 'iPhone 14' : 'Pixel 7'];
  test.use({
    userAgent: device.userAgent,
    viewport: { width: 393, height: 852 },
    hasTouch: true,
    isMobile: process.env.DAILYDROPP_BROWSER !== 'firefox',
    deviceScaleFactor: 3,
  });

  test('touch category navigation remains horizontally scrollable and selection enters sign-in', async ({ page }) => {
    await page.goto('/');
    const nav = page.getByRole('navigation', { name: 'Shop departments' });
    await expect(nav.getByRole('link', { name: 'Grains & staples' })).toBeVisible();
    expect(await nav.evaluate(element => element.scrollWidth > element.clientWidth)).toBe(true);
    await nav.getByRole('link', { name: 'Grains & staples' }).tap();
    await expect(page).toHaveURL('/login');
  });

  test('long product names, pack sizes and quantity controls fit a narrow buyer card', async ({ page }) => {
    await seedAuthenticatedSession(page, 'vendor');
    const rice = { ...products[0], name: 'Parboiled Long Grain Rice Food Service Family Pack', unit: 'Pack of twenty-four 500 g bags' };
    await page.route((url) => url.origin === p2ApiOrigin && url.pathname === '/api/v1/products', (route) =>
      route.fulfill({ json: { success: true, data: { products: [rice] } } }));
    await page.setViewportSize({ width: 320, height: 568 });
    await page.goto('/#catalog');
    const product = page.locator('article').filter({ has: page.getByRole('heading', { name: rice.name }) });
    await expect(product.getByText(rice.unit, { exact: false })).toBeVisible();
    const quantity = product.getByRole('button', { name: 'Increase quantity for ' + rice.name });
    await quantity.tap();
    await expect(product.getByText('₹350.00')).toBeVisible();
    expect(await product.evaluate((card) => card.scrollWidth)).toBeLessThanOrEqual(
      await product.evaluate((card) => card.clientWidth),
    );
  });
});

test('homepage keeps the brand marquee and six-column product discovery independent', async ({ page }) => {
  await seedAuthenticatedSession(page, 'vendor');
  const brandProducts = Array.from({ length: 13 }, (_, index) => ({ ...products[index % products.length], _id: `507f1f77bcf86cd7994391${String(index).padStart(2, '0')}`, name: `Fixture product ${index + 1}`, brand: `Fixture brand ${index + 1}` }));
  await page.route(url => url.origin === p2ApiOrigin && url.pathname === '/api/v1/products', route => {
    expect(new URL(route.request().url()).searchParams.get('limit')).toBe('12');
    expect(new URL(route.request().url()).searchParams.get('discovery')).toBe('homepage');
    return route.fulfill({ json: { success: true, data: { products: brandProducts.slice(0, 12) } } });
  });
  await page.route(api + '/settings/public/homepage', route => route.fulfill({ json: { data: {
    categoryIds: [categories[2]._id, department._id],
    brands: brandProducts.slice(0, 9).map((product, index) => ({ name: product.brand, slug: `fixture-${index}`, logo: api + '/fixture-image/rice' })),
    campaign: { active: true, title: 'Expired campaign', description: 'Expired offer', startAt: '2020-01-01', endAt: '2020-01-02', categoryIds: [] },
    app: { visible: true, headline: 'DailyDropp mobile', description: 'Coming to mobile', androidAvailable: false, iosAvailable: false },
  } } }));
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/');
  await expect(page.locator('.dd-topline')).toHaveCount(0);
  const header = page.locator('.dd-header');
  await expect(header.locator('.dd-nav-image').first()).toBeVisible({ timeout: 15_000 });
  await expect(page.locator('.dd-category-shelf li')).toHaveCount(2);
  await expect(page.locator('.dd-category-shelf li').first()).toContainText(categories[2].name);
  const brands = page.getByRole('region', { name: 'Original Brands' });
  await expect(brands.getByRole('link', { name: /^Shop Fixture brand/ })).toHaveCount(9);
  await expect(brands.getByRole('article')).toHaveCount(0);
  await expect(page.getByRole('region', { name: 'Explore Products' }).getByRole('article')).toHaveCount(12);
  await expect(page.locator('.dd-brand-products li')).toHaveCount(12);
  const grid = page.locator('.dd-brand-products');
  await expect(grid.locator('li').first()).toContainText(brandProducts[0].name);
  expect(await grid.evaluate(element => getComputedStyle(element).gridTemplateColumns.split(' ').length)).toBe(6);
  const rows = await grid.locator('li').evaluateAll(elements => [...new Set(elements.map(element => element.getBoundingClientRect().top))]);
  expect(rows).toHaveLength(2);
  await expect(grid.getByRole('button', { name: 'Add Fixture product 1 to cart' })).toBeEnabled();
  await expect(grid.getByRole('button', { name: 'Wishlist: Fixture product 1', exact: true })).toBeVisible();
  await expect(page.getByText('Expired campaign')).toHaveCount(0);
  await expect(page.getByText('Android · Coming soon')).toBeVisible();
  const destination = await screenshotDirectory();
  if (destination) {
    await page.evaluate(async () => {
      Array.from(document.images).forEach(image => { image.loading = 'eager'; });
      await Promise.all(Array.from(document.images, image => image.decode().catch(() => {})));
    });
    await page.screenshot({ path: resolve(destination, 'homepage-desktop-expanded.png'), fullPage: true });
    await header.screenshot({ path: resolve(destination, 'category-expanded.png') });
  }
  await page.evaluate(() => window.scrollTo(0, 500));
  await expect(header).toHaveClass(/dd-header-compact/);
  await expect(header.locator('.dd-nav-image').first()).toHaveCSS('height', '0px');
  expect((await header.boundingBox())?.y).toBeCloseTo(0);
  if (destination) await page.screenshot({ path: resolve(destination, 'category-collapsed.png') });
  await page.evaluate(() => window.scrollTo(0, 0));
  await expect(header).not.toHaveClass(/dd-header-compact/);
  await brands.getByRole('heading').scrollIntoViewIfNeeded();
  const track = page.locator('.dd-logo-track');
  await expect(track).toHaveCSS('animation-name', 'dd-brand-scroll');
  await expect.poll(() => track.evaluate(element => getComputedStyle(element).transform)).not.toBe('matrix(1, 0, 0, 1, 0, 0)');
  expect(await track.evaluate(element => {
    const animation = element.getAnimations()[0];
    const duration = Number(animation.effect?.getComputedTiming().duration);
    const copy = element.children[1];
    const width = element.parentElement!.clientWidth;
    animation.currentTime = duration - 1;
    const before = copy.getBoundingClientRect().left;
    animation.currentTime = duration;
    const after = element.children[0].getBoundingClientRect().left;
    return Math.abs(before - after) < 1 && copy.getBoundingClientRect().width >= width;
  })).toBe(true);
  await brands.locator('.dd-logo-window').hover();
  await expect(track).toHaveCSS('animation-play-state', 'paused');
  const firstBrand = brands.getByRole('link', { name: 'Shop Fixture brand 1', exact: true });
  await page.keyboard.press('Tab');
  await firstBrand.focus();
  await expect(track).toHaveCSS('animation-name', 'none');
  await firstBrand.blur();
  await expect(brands.getByRole('button', { name: /brand scrolling/i })).toHaveCount(0);
  await brands.getByRole('heading').hover();
  await expect(track).toHaveCSS('animation-play-state', 'running');
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await expect(page.locator('.dd-logo-track')).toHaveCSS('animation-name', 'none');
  await page.setViewportSize({ width: 390, height: 844 });
  await page.evaluate(() => window.scrollTo(0, 0));
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
  const nav = page.getByRole('navigation', { name: 'Shop departments' });
  expect(await nav.evaluate(element => element.scrollWidth > element.clientWidth)).toBe(true);
  if (destination) await page.screenshot({ path: resolve(destination, 'homepage-mobile-expanded.png'), fullPage: true });
});

test('category controls fit all six widths and scroll using desktop keyboard or touch', async ({ page, browserName }) => {
  const extraCategories = Array.from({ length: 20 }, (_, index) => ({
    name: `Wholesale department ${index + 1}`,
    _id: (1200 + index).toString(16).padStart(24, '0'), isActive: true,
  }));
  await page.route(api + '/categories', route => route.fulfill({ json: { data: [...categories, ...extraCategories] } }));
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  const nav = page.getByRole('navigation', { name: 'Shop departments' });
  const rail = page.locator('.dd-category-controls');
  const left = rail.locator('button').first();
  const right = rail.locator('button').last();
  await expect(nav.getByRole('link', { name: 'Wholesale department 20' })).toBeAttached();
  for (const width of [1920, 1440, 1366, 768, 390, 360]) {
    await page.setViewportSize({ width, height: 900 });
    await nav.evaluate(element => { element.scrollLeft = 0; });
    await expect(nav).toHaveCSS('scrollbar-width', 'none');
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
    if (width >= 1024) {
      await expect(left).toBeHidden();
      await expect(right).toBeVisible();
      await right.press('Enter');
      await expect.poll(() => nav.evaluate(element => element.scrollLeft)).toBeGreaterThan(0);
      await left.click();
      await expect.poll(() => nav.evaluate(element => element.scrollLeft)).toBe(0);
      await nav.evaluate(element => { element.scrollLeft = element.scrollWidth; });
      await expect(right).toBeHidden();
    } else {
      await expect(left).toBeHidden();
      await expect(right).toBeHidden();
      if (browserName === 'chromium') {
        const cdp = await page.context().newCDPSession(page);
        const box = (await nav.boundingBox())!;
        const y = box.y + box.height / 2;
        await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: box.x + box.width - 40, y }] });
        for (let step = 1; step <= 5; step++) {
          await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: box.x + box.width - 40 - step * 35, y }] });
        }
        await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
        await expect.poll(() => nav.evaluate(element => element.scrollLeft)).toBeGreaterThan(0);
        await cdp.detach();
      }
    }
  }
});

test('homepage brand and product errors stay isolated and missing logos display a fallback', async ({ page }) => {
  let brandError = true;
  await page.route(api + '/settings/public/homepage', route => brandError
    ? route.fulfill({ status: 503, json: { message: 'Brands unavailable' } })
    : route.fulfill({ json: { data: { brands: [{ name: 'Text-only brand', slug: 'text-only', logo: '' }] } } }));
  await page.goto('/');
  const brands = page.getByRole('region', { name: 'Original Brands' });
  const discovery = page.getByRole('region', { name: 'Explore Products' });
  await expect(brands.getByText('Brands are temporarily unavailable.')).toBeVisible();
  await expect(discovery.getByRole('article')).toHaveCount(products.length);
  brandError = false;
  await page.route(url => url.origin === p2ApiOrigin && url.searchParams.has('discovery'), route =>
    route.fulfill({ status: 503, json: { message: 'Products unavailable' } }));
  await page.reload();
  const fallback = brands.getByRole('link', { name: 'Shop Text-only brand' });
  await expect(fallback).toHaveText('Text-only brand');
  await expect(fallback.locator('img')).toHaveCount(0);
  await expect(discovery.getByText('Products are temporarily unavailable.')).toBeVisible();
});

test('active campaign and brand destinations use the existing catalogue while released app links use configured stores', async ({ page }) => {
  await seedAuthenticatedSession(page, 'vendor');
  await page.route(url => url.origin === p2ApiOrigin && url.pathname === '/api/v1/products' && url.searchParams.has('discovery'), route =>
    route.fulfill({ json: { success: true, data: { products: [{ ...products[0], brand: 'Fixture brand' }, ...products.slice(1)] } } }));
  await page.route(api + '/settings/public/homepage', route => route.fulfill({ json: { data: {
    categoryIds: [], featuredProducts: [{ ...products[0], brand: 'Fixture brand' }],
    brands: [{ name: 'Fixture brand', slug: 'fixture-brand', logo: api + '/fixture-image/rice' }],
    campaign: { active: true, title: 'Fixture campaign', description: 'Browse eligible products', startAt: '2020-01-01', endAt: '2099-01-01', categoryIds: [department._id], offerCollection: 'homepage-offers', ctaLabel: 'Explore offer' },
    app: { visible: true, headline: 'DailyDropp mobile', description: 'Mobile shopping', androidAvailable: true, androidUrl: 'https://play.google.com/store/apps/details?id=com.fixture.app', iosAvailable: false },
  } } }));
  await page.goto('/');
  const card = page.locator('.dd-brand-products .dd-product').filter({ has: page.getByRole('heading', { name: 'Parboiled Rice' }) });
  await expect(card.getByText('Fixture brand')).toBeVisible();
  await expect(card.getByRole('link', { name: 'Parboiled Rice', exact: true })).toHaveAttribute('href', `/vendor/products/${products[0]._id}`);
  await expect(page.getByRole('link', { name: 'Google Play' })).toHaveAttribute('href', 'https://play.google.com/store/apps/details?id=com.fixture.app');
  await expect(page.getByText('iOS · Coming soon')).toBeVisible();
  await page.getByRole('link', { name: 'Shop Fixture brand' }).press('Enter');
  await expect(page).toHaveURL(/collection=fixture-brand#catalog$/);
  await page.goBack();
  await page.getByRole('link', { name: 'Explore offer' }).click();
  await expect(page).toHaveURL(/collection=homepage-offers#catalog$/);
});

test('Super Admin can manage homepage selections, brands and app availability', async ({ page }) => {
  await seedAuthenticatedSession(page, 'super-admin');
  await page.route(api + '/super-admin/config', route => route.fulfill({ json: { success: true, data: {} } }));
  type Brand = { name: string; slug: string; logo: string; active: boolean; productIds: string[] };
  let brands: Brand[] = [];
  let uploads = 0;
  await page.route(api + '/settings/platform/homepageMerchandising', route => route.fulfill({ json: { success: true, data: { value: { categoryIds: [], productIds: [], brands } } } }));
  await page.route(api + '/settings/public/homepage', route => route.fulfill({ json: { data: { brands: brands.filter(brand => brand.active) } } }));
  await page.route(api + '/upload/image', route => {
    uploads += 1;
    if (uploads === 1) return route.fulfill({ status: 400, json: { success: false, message: 'The logo upload failed. Please try again.' } });
    return route.fulfill({ json: { success: true, data: { url: api + '/fixture-image/rice' } } });
  });
  await page.route(url => url.href.split('?')[0] === api + '/settings/platform/brands', route => {
    const method = route.request().method();
    if (method === 'POST') brands = [{ productIds: [], ...route.request().postDataJSON(), slug: 'fixture-brand' }];
    const term = new URL(route.request().url()).searchParams.get('search')?.toLowerCase() || '';
    const results = brands.filter(brand => brand.name.toLowerCase().includes(term));
    const data = method === 'POST' ? brands : { brands: results, pagination: { totalPages: 1, totalItems: results.length } };
    return route.fulfill({ json: { success: true, data } });
  });
  await page.route(api + '/settings/platform/brands/fixture-brand', route => {
    brands = route.request().method() === 'DELETE' ? [] : [{ ...brands[0], ...route.request().postDataJSON() }];
    return route.fulfill({ json: { success: true, data: brands } });
  });
  await page.route(api + '/promotions', route => route.fulfill({ json: { success: true, data: [] } }));
  let saved: Record<string, unknown> | undefined;
  await page.route(api + '/settings/platform', route => {
    saved = route.request().postDataJSON();
    return route.fulfill({ json: { success: true, data: { value: { ...(saved?.value as object), brands } } } });
  });
  await page.goto('/super-admin/brands');
  await expect(page.getByRole('link', { name: 'Brand Management' })).toHaveAttribute('aria-current', 'page');
  await page.getByRole('button', { name: 'Add new brand' }).click();
  const brand = page.getByRole('form', { name: 'Add brand' });
  await expect(brand.locator('input,select,textarea')).toHaveCount(3);
  await brand.getByLabel('Brand name').fill('   ');
  const logo = brand.getByLabel('Brand logo');
  await logo.setInputFiles({ name: 'logo.txt', mimeType: 'text/plain', buffer: Buffer.from('not an image') });
  await expect(brand.getByRole('alert')).toHaveText('Choose a JPEG, PNG or WebP image.');
  await logo.setInputFiles({ name: 'large.png', mimeType: 'image/png', buffer: Buffer.alloc(10 * 1024 * 1024 + 1) });
  await expect(brand.getByRole('alert')).toHaveText('Choose an image between 1 byte and 10 MB.');
  await logo.setInputFiles({
    name: 'logo.png', mimeType: 'image/png',
    buffer: Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+jSioAAAAASUVORK5CYII=', 'base64'),
  });
  await expect(brand.getByRole('img', { name: 'New brand logo preview' })).toHaveAttribute('src', /^blob:/);
  await brand.getByRole('button', { name: 'Save brand' }).click();
  await expect(brand.getByRole('alert')).toHaveText('Enter a brand name.');
  await brand.getByLabel('Brand name').fill('Fixture brand');
  await brand.getByRole('button', { name: 'Save brand' }).click();
  await expect(brand.getByRole('alert')).toHaveText('The logo upload failed. Please try again.');
  await expect(brand.getByRole('img', { name: 'New brand logo preview' })).toBeVisible();
  await brand.getByRole('button', { name: 'Save brand' }).click();
  await expect(page.getByText('Brand added.')).toBeVisible();
  await page.getByRole('button', { name: 'More', exact: true }).click();
  await page.getByRole('button', { name: 'Manage products for Fixture brand' }).click();
  const associations = page.getByRole('form', { name: 'Manage associated products' });
  await associations.getByLabel('Associated products').selectOption(products[0]._id);
  await associations.getByRole('button', { name: 'Save associated products' }).click();
  await expect(page.getByText('Brand products updated.')).toBeVisible();
  await page.getByLabel('Search brands').fill('unmatched');
  await expect(page.getByText('No brands match your search.')).toBeVisible();
  await page.getByLabel('Search brands').clear();
  await page.getByRole('button', { name: 'More', exact: true }).click();
  await page.getByRole('button', { name: 'Delete Fixture brand', exact: true }).click();
  await expect(page.getByText('Remove associated products before deleting this brand.')).toBeVisible();
  await page.goto('/');
  const publicBrand = page.getByRole('link', { name: 'Shop Fixture brand' });
  await expect(publicBrand.getByText('Fixture brand')).toBeVisible();
  await expect(publicBrand.locator('img')).toBeVisible();
  await page.goto('/super-admin/system-settings');
  await page.getByLabel('Featured categories').selectOption(department._id);
  await page.getByLabel('Featured branded products').selectOption(products[0]._id);
  await page.getByRole('button', { name: 'Save homepage merchandising' }).click();
  await expect(page.getByText('Homepage settings saved.')).toBeVisible();
  expect(saved).toMatchObject({ key: 'homepageMerchandising', preserveBrands: true, value: { categoryIds: [department._id], productIds: [products[0]._id] } });
  await page.getByRole('link', { name: 'Manage brands' }).click();
  await page.getByRole('button', { name: 'More', exact: true }).click();
  await page.getByRole('button', { name: 'Edit Fixture brand' }).click();
  const editor = page.getByRole('form', { name: 'Edit brand' });
  await expect(editor.locator('input,select,textarea')).toHaveCount(3);
  await expect(editor.getByRole('img', { name: 'Current brand logo' })).toBeVisible();
  await editor.getByLabel('Brand name').fill('Updated brand');
  await editor.getByLabel('Status').selectOption('inactive');
  await editor.getByRole('button', { name: 'Save brand' }).click();
  await expect(page.getByText('Brand updated.')).toBeVisible();
  expect(brands[0]).toMatchObject({ active: false, logo: api + '/fixture-image/rice', productIds: [products[0]._id] });
  await expect(page.getByText(/^inactive$/i)).toBeVisible();
  await page.goto('/');
  await expect(page.getByText('No brands are available yet.')).toBeVisible();
  await page.goto('/super-admin/brands');
  await page.getByRole('button', { name: 'More', exact: true }).click();
  await page.getByRole('button', { name: 'Manage products for Updated brand' }).click();
  await associations.getByRole('button', { name: 'Remove' }).click();
  await associations.getByRole('button', { name: 'Save associated products' }).click();
  await expect(page.getByText('Brand products updated.')).toBeVisible();
  await page.getByRole('button', { name: 'More', exact: true }).click();
  await page.getByRole('button', { name: 'Delete Updated brand' }).click();
  await page.getByRole('button', { name: 'Confirm deletion' }).click();
  await expect(page.getByText('Brand deleted.')).toBeVisible();
});
