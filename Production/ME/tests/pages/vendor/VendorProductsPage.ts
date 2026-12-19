import { expect, type Locator, type Page } from '@playwright/test';

export default class VendorProductsPage {
  readonly page: Page;

  constructor(page: Page) {
    this.page = page;
  }

  private viewToggleButtons(): Locator {
    return this.page.getByRole('group', { name: 'Product layout' }).getByRole('button');
  }

  private filterPanel(): Locator {
    return this.page.locator('.vc-desktop-filter:visible, .vc-filter-dialog[open]');
  }

  private async ensureFiltersOpen() {
    // Filter panel only exists when toggled on.
    if (await this.filterPanel().count()) return;
    await this.toggleFilters();
    await expect(this.filterPanel()).toBeVisible({ timeout: 10000 });
  }

  async goto(categoryId?: string) {
    const path = categoryId ? `/vendor/products?categoryId=${categoryId}` : '/vendor/products';
    await this.page.goto(path);
  }

  async waitForProducts(timeout = 15000) {
    await this.productCards().first().waitFor({ timeout });
  }

  productCards(): Locator {
    return this.page.locator('[data-product-card]');
  }

  searchInput(): Locator {
    return this.page.getByRole('combobox', { name: 'Search the catalog' });
  }

  async search(term: string) {
    await this.searchInput().fill(term);
    // Some builds only apply search after an input event/commit.
    await this.searchInput().press('Enter').catch(() => {});
    await this.page.waitForTimeout(800);
  }

  async toggleFilters() {
    const toggle = this.page.getByRole('button', { name: /^Filters(?: \(\d+\))?$/ });
    if (await toggle.isVisible()) await toggle.click();
  }

  async setGridView() {
    await this.viewToggleButtons().first().click();
  }

  async setListView() {
    await this.viewToggleButtons().nth(1).click();
  }

  cardByName(name: string): Locator {
    return this.productCards().filter({ has: this.page.getByRole('heading', { name, exact: true }) }).first();
  }

  async openProductDetails(name: string) {
    await this.cardByName(name).getByRole('link', { name, exact: true }).click();
  }

  async addToCartByName(name: string) {
    const card = this.cardByName(name);
    await card.locator('button:has-text("Add to Cart")').click();
  }

  async addToWishlistByName(name: string) {
    const card = this.cardByName(name);
    await card.getByRole('button', { name: /Add to wishlist/ }).click();
  }

  async expectEmptyState() {
    await expect(this.page.locator('text=No products found')).toBeVisible({ timeout: 10000 });
  }

  outOfStockBadge(card: Locator): Locator {
    return card.getByRole('button', { name: 'Out of Stock', exact: true });
  }

  async clearFilters() {
    // "Clear All" lives inside the filter panel and only appears when filters are active.
    await this.ensureFiltersOpen();
    await this.filterPanel().locator('button', { hasText: 'Clear All' }).first().click();
  }

  async selectSort(optionLabel: string) {
    // Sort By lives inside the FilterPanel, not the page header.
    await this.ensureFiltersOpen();
    await this.filterPanel()
      .getByLabel('Sort by')
      .selectOption({ label: optionLabel });
  }

  async selectAvailability(optionLabel: string) {
    await this.ensureFiltersOpen();
    await this.filterPanel()
      .getByLabel('Availability')
      .selectOption({ label: optionLabel });
  }
}
