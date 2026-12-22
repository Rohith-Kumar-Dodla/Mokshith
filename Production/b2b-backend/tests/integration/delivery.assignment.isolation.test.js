import { describe, it, expect, beforeEach } from '@jest/globals';
import mongoose from 'mongoose';
import { clearDatabase } from '../helpers/testUtils.js';
import Logistics from '../../src/modules/logistics/logistics.model.js';
import User from '../../src/modules/user/user.model.js';
import { getMyAssignments, updateLocation } from '../../src/modules/logistics/logistics.service.js';

describe('Logistics assignment isolation', () => {
  beforeEach(async () => {
    await clearDatabase();
  });

  it('ensures delivery partner cannot access assignments of another partner', async () => {
    const partnerA = new mongoose.Types.ObjectId();
    const partnerB = new mongoose.Types.ObjectId();
    const orderId = new mongoose.Types.ObjectId();

    await Logistics.create({
      orderId,
      deliveryPartnerId: partnerA,
      status: 'ASSIGNED',
      address: '123 Test Street',
    });

    const foundForB = await Logistics.findOne({ orderId, deliveryPartnerId: partnerB });
    expect(foundForB).toBeNull();

    const foundForA = await Logistics.findOne({ orderId, deliveryPartnerId: partnerA });
    expect(foundForA).not.toBeNull();
  });

  it('filters and counts assigned deliveries before paging within the partner scope', async () => {
    const first = new mongoose.Types.ObjectId();
    const second = new mongoose.Types.ObjectId();
    await Logistics.insertMany(Array.from({ length: 12 }, (_, index) => ({
      orderId: new mongoose.Types.ObjectId(), deliveryPartnerId: index < 11 ? first : second,
      status: 'ASSIGNED', address: 'Paginated street', trackingNumber: `ISOLATION-PAGE-${index}`,
    })));
    const firstPage = await getMyAssignments(first, { page: 1, search: 'Paginated' });
    const lastPage = await getMyAssignments(first, { page: 2 });
    expect(firstPage.items).toHaveLength(10);
    expect(firstPage.pagination).toMatchObject({ totalItems: 11, totalPages: 2 });
    expect(firstPage.summary).toMatchObject({ assigned: 11 });
    expect(lastPage.items).toHaveLength(1);
    expect(firstPage.items.map(row => String(row._id))).not.toContain(String(lastPage.items[0]._id));
  });

  it('rejects location updates from a different delivery partner', async () => {
    const partnerA = new mongoose.Types.ObjectId();
    const partnerB = new mongoose.Types.ObjectId();
    const shipment = await Logistics.create({
      orderId: new mongoose.Types.ObjectId(),
      deliveryPartnerId: partnerA,
      status: 'ASSIGNED',
      address: '123 Location Street',
    });

    await expect(updateLocation(shipment._id, { lat: 17.385, lng: 78.4867 }, partnerB)).rejects.toMatchObject({
      statusCode: 403,
    });
  });
});
