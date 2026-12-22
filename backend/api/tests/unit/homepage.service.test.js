import { describe, expect, it } from '@jest/globals';
import { validateHomepage } from '../../src/modules/settings/homepage.service.js';

const product = '507f1f77bcf86cd799439013';
const brand = { name: 'Fixture', slug: 'fixture', logo: '/uploads/fixture.webp', productIds: [product] };

describe('homepage merchandising validation', () => {
  it('allows existing deployments to start with empty merchandising', () => {
    expect(validateHomepage({})).toEqual({ categoryIds: [], productIds: [], brands: [] });
  });
  it('accepts curated associations with explicit active and visible defaults', () => {
    const config = validateHomepage({ brands: [brand], productIds: [product] });
    expect(config.brands[0]).toMatchObject({ active: true, visible: true });
  });
  it('rejects multiple brand associations, reserved slugs, and unassociated featured products', () => {
    expect(() => validateHomepage({ brands: [brand, { ...brand, slug: 'other' }] })).toThrow();
    expect(() => validateHomepage({ brands: [{ ...brand, slug: 'original-brands' }] })).toThrow();
    expect(() => validateHomepage({ productIds: [product] })).toThrow();
    expect(() => validateHomepage({ brands: [{ ...brand, logo: '/uploads/payment-proofs/private.jpg' }] })).toThrow();
    expect(() => validateHomepage({ brands: [{ ...brand, logo: 'https://example.org/image.jpg?signature=private' }] })).toThrow();
  });
  it('rejects reversed campaign dates and unsafe application destinations', () => {
    expect(() => validateHomepage({ campaign: { title: 'Test', description: 'Test', startAt: '2027-01-02', endAt: '2027-01-01' } })).toThrow();
    expect(() => validateHomepage({ app: { headline: 'Test', description: 'Test', androidAvailable: true, androidUrl: 'https://example.org/store/apps/details?id=test' } })).toThrow();
    expect(() => validateHomepage({ app: { headline: 'Test', description: 'Test', androidAvailable: true } })).toThrow();
    expect(validateHomepage({ app: { headline: 'Test', description: 'Test', androidAvailable: true, androidUrl: 'https://play.google.com/store/apps/details?id=com.fixture.app' } }).app.androidAvailable).toBe(true);
  });
});
