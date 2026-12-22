import Product from './product.model.js';
import Inventory from '../inventory/inventory.model.js';
import { withInventoryTransaction } from '../inventory/inventory.service.js';
import Order from '../order/order.model.js';
import SupplierProduct from '../supplier/supplierProduct.model.js';
import SupplierProductPriceHistory from '../supplier/supplierProductPriceHistory.model.js';
import SupplierAllocation from '../procurement/supplierAllocation.model.js';
import SupplierOrder from '../procurement/supplierOrder.model.js';
import PurchaseRequest from '../procurement/purchaseRequest.model.js';
import ProcurementPlan from '../procurement/procurementPlan.model.js';
import { TERMINAL_PURCHASE_REQUEST_STATUSES } from '../../constants/purchaseRequestStatus.js';
import { closedOrderStatuses } from '../procurement/orderReceiving.js';
import { CATALOG_SCOPE } from '../../constants/catalogScope.js';
import { logAction } from '../audit/audit.service.js';
import { publishSuperAdminEvent } from '../notification/businessNotification.service.js';
import AppError from '../../errors/AppError.js';

export async function removeCatalogueProduct(id, actorId, version) {
  const result = await withInventoryTransaction(async (session) => {
    const product = await Product.findById(id).select('name updatedAt catalogRemovedAt').session(session).lean();
    if (!product) throw new AppError('Product not found.', 404);
    if (product.catalogRemovedAt) return { product, alreadyRemoved: true };
    if (version && product.updatedAt.getTime() !== new Date(version).getTime()) {
      throw new AppError('The product changed. Review it again before removal.', 409, 'DELETE_TARGET_STALE');
    }
    const now = new Date();
    const orderItems = { 'items.productId': product._id };
    const operatingOrders = await Order.exists({ ...orderItems, status: { $nin: closedOrderStatuses } }).session(session);
    const supplierOrders = await SupplierOrder.exists({ ...orderItems, status: { $nin: ['RECEIVED_AT_WAREHOUSE', 'CANCELLED', 'REJECTED'] } }).session(session);
    const purchaseRequests = await PurchaseRequest.exists({ ...orderItems, status: { $nin: TERMINAL_PURCHASE_REQUEST_STATUSES } }).session(session);
    const holds = await Inventory.exists({ productId: id, $or: [{ reservedStock: { $gt: 0 } }, { 'checkoutHolds.expiresAt': { $gt: now } }] }).session(session);
    if (operatingOrders || supplierOrders || purchaseRequests || holds) {
      throw new AppError('Resolve the open orders, procurement requests or stock reservations before removing this product.', 409, 'DELETE_DEPENDENCIES');
    }

    await Product.updateOne({ _id: id }, { $set: {
      catalogRemovedAt: now, isActive: false, catalogScope: CATALOG_SCOPE.SUPPLIER_ONLY, price: 0, bulkPricing: [],
    } }, { session });
    // Share the inventory write lock with checkout holds and stock deductions.
    await Inventory.updateMany({ productId: id }, { $inc: { version: 1 } }, { session, timestamps: false });
    const historicalOrders = await Order.exists(orderItems).session(session);
    const inventory = historicalOrders ? { deletedCount: 0 }
      : await Inventory.deleteMany({ productId: id, stock: 0 }, { session });

    const referencedMappings = [
      ...await SupplierAllocation.distinct('supplierProductId', { productId: id }).session(session),
      ...await SupplierProductPriceHistory.distinct('supplierProductId', { productId: id }).session(session),
      ...await SupplierOrder.distinct('items.supplierProductId', orderItems).session(session),
      ...await PurchaseRequest.distinct('items.supplierProductId', orderItems).session(session),
      ...await ProcurementPlan.distinct('items.supplierProductId', orderItems).session(session),
    ];
    const mappings = await SupplierProduct.deleteMany({ productId: id, _id: { $nin: referencedMappings } }, { session });
    await SupplierProduct.updateMany({ productId: id }, { $set: { availabilityStatus: 'INACTIVE', catalogRemovedAt: now } }, { session });
    return { product, removedSupplierMappings: mappings.deletedCount, removedInventoryRows: inventory.deletedCount };
  });

  if (!result.alreadyRemoved) {
    await logAction({ userId: actorId, action: 'PRODUCT_CATALOGUE_REMOVED', entity: 'Product', entityId: id,
      details: `Permanently removed ${result.product.name} from the catalogue.` }).catch(() => {});
    await publishSuperAdminEvent('PRODUCT_DEACTIVATED', { entityType: 'PRODUCT', entityId: id, actorId,
      businessKey: 'catalogue-removed', message: `${result.product.name} was permanently removed from catalogue use.` }).catch(() => {});
  }
  return { outcome: 'catalogue-removed', retainedIdentity: true,
    removedSupplierMappings: result.removedSupplierMappings ?? 0, removedInventoryRows: result.removedInventoryRows ?? 0,
    message: 'Product permanently removed from the catalogue. History and stock records required for operations were retained.' };
}
