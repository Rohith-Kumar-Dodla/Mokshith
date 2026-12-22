const LOGISTICS_STATUS_MAP = {
  PENDING: 'assigned',
  ASSIGNED: 'assigned',
  ACCEPTED: 'accepted',
  PICKED: 'picked_up',
  PICKED_UP: 'picked_up',
  OUT_FOR_DELIVERY: 'out_for_delivery',
  DELIVERED: 'delivered',
  COMPLETED: 'completed',
  CANCELLED: 'failed',
  FAILED: 'failed',
  REJECTED: 'rejected',
};

function unwrapList(payload) {
  if (Array.isArray(payload)) return payload;
  const data = payload?.data ?? payload;
  if (Array.isArray(data)) return data;
  return data?.items ?? [];
}

function numberOrNull(value) {
  const number = Number(value);
  return value === null || value === undefined || value === '' || !Number.isFinite(number) ? null : number;
}

function getOrderFromShipment(shipment) {
  const order = shipment?.orderId;
  return typeof order === 'object' && order !== null ? order : null;
}

function derivePriority(shipment) {
  if (!shipment?.estimatedDelivery) return 'medium';
  const eta = new Date(shipment.estimatedDelivery).getTime();
  const hoursUntilEta = (eta - Date.now()) / (1000 * 60 * 60);
  if (hoursUntilEta <= 2) return 'high';
  if (hoursUntilEta <= 6) return 'medium';
  return 'low';
}

export function mapLogisticsStatus(status) {
  const normalized = String(status || 'ASSIGNED').toUpperCase();
  return LOGISTICS_STATUS_MAP[normalized] || 'assigned';
}

export function mapShipmentToDeliveryOrder(shipment) {
  if (!shipment) return null;

  const order = getOrderFromShipment(shipment);
  const items = order?.items ?? [];
  const warehouse = shipment.warehouseId;

  const currentOffer = shipment.currentOfferId && typeof shipment.currentOfferId === 'object'
    ? shipment.currentOfferId
    : null;
  const distanceKm = numberOrNull(shipment.distanceKm ?? currentOffer?.distance);
  const distanceUnit = shipment.distanceUnit || currentOffer?.distanceUnit || null;
  const deliveryAmount = numberOrNull(shipment.deliveryAmount ?? currentOffer?.deliveryAmount);

  return {
    id: shipment._id || shipment.id,
    shipmentId: shipment._id || shipment.id,
    orderRef: order?._id || order?.id || shipment.orderId,
    logisticsId: shipment._id || shipment.id,
    offerId: currentOffer?._id || null,
    partnerId: shipment.deliveryPartnerId?._id || shipment.deliveryPartnerId || null,
    offerStatus: currentOffer?.status || null,
    offerVersion: shipment.currentOfferVersion || currentOffer?.version || null,
    vendor: order?.userId?.name || shipment.customerName || 'Customer Order',
    vendorId: order?.userId?._id || order?.userId || null,
    pickupLocation: shipment.pickupWarehouseName
      ? `${shipment.pickupWarehouseName}${shipment.pickupAddress ? `, ${shipment.pickupAddress}` : ''}`
      : typeof warehouse === 'object'
        ? `${warehouse.name || 'Warehouse'}${warehouse.location ? `, ${warehouse.location}` : ''}`
        : 'Warehouse',
    deliveryLocation: shipment.address || '—',
    orderAmount: Number(order?.totalAmount ?? 0),
    itemsCount: items.length,
    status: mapLogisticsStatus(shipment.status),
    backendStatus: shipment.status,
    priority: derivePriority(shipment),
    assignedTime: shipment.assignedAt || currentOffer?.createdAt || null,
    acceptedAt: shipment.acceptedAt || currentOffer?.acceptedAt || null,
    pickedAt: shipment.pickedAt || null,
    startedAt: shipment.startedAt || null,
    estimatedDelivery: shipment.estimatedDelivery,
    distanceKm,
    distanceUnit,
    distance: distanceKm,
    deliveryAmount,
    earnings: deliveryAmount,
    offerExpiresAt: currentOffer?.expiresAt || null,
    rejectionReason: shipment.rejectionReason || currentOffer?.rejectionReason || null,
    rejectionCode: currentOffer?.rejectionCode || null,
    rejectionCount: shipment.rejectionCount ?? null,
    deliveredAt: shipment.deliveredAt || null,
    completedAt: shipment.completedAt || null,
    customerName: shipment.customerName || order?.userId?.name || 'Customer',
    customerPhone: shipment.phone || order?.address?.phone || order?.userId?.mobile || '—',
    specialInstructions: order?.notes || '',
    products: items.map((item) => ({
      id: item.productId?._id || item.productId,
      name: item.name || item.productId?.name || 'Product',
      quantity: item.quantity,
      price: Number(item.finalPrice ?? item.price ?? 0),
    })),
    paymentMethod: order?.paymentMethod || null,
    paymentStatus: order?.paymentStatus || null,
    collectionMode: order?.collectionMode || null,
    paymentCollectedAt: order?.paymentCollectedAt || null,
    cashCollectionProof: order?.cashCollectionProof || null,
    vendorUpiId: order?.userId?.upiId || null,
    vendorQrImage: order?.userId?.qrImage || null,
    vendorName: order?.userId?.businessName || order?.userId?.name || null,
    trackingNumber: shipment.trackingNumber,
    raw: shipment,
  };
}

export function mapShipmentsToDeliveryOrders(payload) {
  return unwrapList(payload).map(mapShipmentToDeliveryOrder).filter(Boolean);
}

export function mapDeliveryOffer(offer) {
  if (!offer) return null;
  const order = offer.orderId && typeof offer.orderId === 'object' ? offer.orderId : null;
  const logistics = offer.logisticsId && typeof offer.logisticsId === 'object' ? offer.logisticsId : null;
  const distanceKm = numberOrNull(offer.distance ?? logistics?.distanceKm);
  const deliveryAmount = numberOrNull(offer.deliveryAmount ?? logistics?.deliveryAmount);
  return {
    ...offer,
    offerId: offer._id || offer.id,
    logisticsId: logistics?._id || offer.logisticsId,
    orderId: order?._id || offer.orderId,
    partnerId: offer.deliveryPartnerId?._id || offer.deliveryPartnerId || null,
    offerStatus: offer.status || null,
    lifecycleStatus: logistics?.status || null,
    version: offer.version || logistics?.currentOfferVersion || null,
    customerName: order?.userId?.name || order?.userId?.businessName || null,
    customerPhone: order?.userId?.mobile || null,
    address: order?.address || order?.shippingAddress || logistics?.address || null,
    orderValue: numberOrNull(order?.totalAmount),
    distanceKm,
    distanceUnit: offer.distanceUnit || logistics?.distanceUnit || null,
    deliveryAmount,
    earnings: deliveryAmount,
    expiresAt: offer.expiresAt || null,
    rejectionReason: offer.rejectionReason || logistics?.rejectionReason || null,
    rejectionCode: offer.rejectionCode || null,
    raw: offer,
  };
}

export function mapHistoryItem(shipment) {
  const mapped = mapShipmentToDeliveryOrder(shipment);
  if (!mapped) return null;

  const deliveredAt = shipment.completedAt || shipment.deliveredAt || null;
  const earnings = ['delivered', 'completed'].includes(mapped.status) ? mapped.deliveryAmount : null;

  return {
    ...mapped,
    id: mapped.id,
    vendor: mapped.vendor,
    deliveryLocation: mapped.deliveryLocation,
    status: ['delivered', 'completed'].includes(mapped.status) ? 'delivered' : mapped.status,
    completedAt: deliveredAt,
    date: deliveredAt || (['failed', 'rejected'].includes(mapped.status) ? shipment.updatedAt : null),
    earnings,
    orderAmount: mapped.orderAmount,
    distance: mapped.distanceKm,
    distanceKm: mapped.distanceKm,
    distanceUnit: mapped.distanceUnit,
    deliveryAmount: earnings,
    rating: null,
    raw: shipment,
  };
}

export function mapDeliveryHistory(payload) {
  return unwrapList(payload).map(mapHistoryItem).filter(Boolean);
}

export function mapUserToDeliveryProfile(user) {
  if (!user) return null;

  const defaultAddress = user.addresses?.find((address) => address.isDefault) || user.addresses?.[0];

  const emergencyContact = user.emergencyContact
    ? {
        name: user.emergencyContact.name || '—',
        phone: user.emergencyContact.phone || '—',
        relation: user.emergencyContact.relation || '—',
      }
    : { name: '—', phone: '—', relation: '—' };

  return {
    id: user._id || user.id,
    name: user.name || 'Delivery Partner',
    phone: user.mobile || user.phone || '—',
    email: user.email || '—',
    vehicleType: user.vehicleType || '—',
    vehicleNumber: user.vehicleNumber || '—',
    drivingLicense: user.drivingLicense || user.licenseNumber || '—',
    joiningDate: user.createdAt ? new Date(user.createdAt).toISOString().slice(0, 10) : '—',
    accountStatus: String(user.status || 'ACTIVE').toLowerCase(),
    profileImage: user.profileImage || null,
    assignedArea: user.assignedArea || defaultAddress?.city || '—',
    address: defaultAddress?.addressLine || user.address || '—',
    city: defaultAddress?.city || '—',
    state: defaultAddress?.state || '—',
    pincode: defaultAddress?.pincode || '—',
    emergencyContact,
    bankDetails: user.bankDetails || null,
    documents: user.documents || {},
    raw: user,
  };
}

export function mapNotifications(payload) {
  const list = unwrapList(payload);
  return list.map((notification) => ({
    id: notification._id || notification.id,
    title: notification.title,
    message: notification.message,
    type: notification.type || 'info',
    category: notification.category || notification.type || 'SYSTEM',
    eventType: notification.eventType || 'SYSTEM_EVENT',
    actionUrl: notification.actionUrl || null,
    severity: notification.severity || 'INFO',
    isRead: Boolean(notification.isRead),
    read: Boolean(notification.isRead),
    time: formatRelativeTime(notification.createdAt),
    createdAt: notification.createdAt,
    raw: notification,
  }));
}

function formatRelativeTime(value) {
  if (!value) return '—';
  const timestamp = new Date(value).getTime();
  if (!Number.isFinite(timestamp)) return '—';
  const seconds = Math.max(0, Math.floor((Date.now() - timestamp) / 1000));
  if (seconds < 60) return 'Just now';
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days < 7) return `${days}d ago`;
  return new Date(timestamp).toLocaleDateString('en-IN');
}

export function computeDeliveryAnalytics(assignments = [], history = []) {
  const active = assignments.filter((order) => order.status !== 'delivered');
  const completedToday = history.filter((item) => {
    if (item.status !== 'delivered' || !item.completedAt) return false;
    const date = new Date(item.completedAt);
    const today = new Date();
    return date.toDateString() === today.toDateString();
  });

  const todaysEarnings = completedToday.reduce((sum, item) => sum + (Number.isFinite(item.earnings) ? item.earnings : 0), 0);
  const monthlyEarnings = history.reduce((sum, item) => {
    const date = new Date(item.completedAt || item.date);
    const now = new Date();
    if (date.getMonth() === now.getMonth() && date.getFullYear() === now.getFullYear()) {
      return sum + (Number.isFinite(item.earnings) ? item.earnings : 0);
    }
    return sum;
  }, 0);

  const deliveredCount = history.filter((item) => item.status === 'delivered').length;
  const failedCount = history.filter((item) => item.status === 'failed').length;
  const totalAttempts = deliveredCount + failedCount;
  const successRate = totalAttempts > 0 ? Math.round((deliveredCount / totalAttempts) * 100) : 100;

  return {
    today: {
      assignedOrders: assignments.length,
      pendingDeliveries: active.length,
      completedDeliveries: completedToday.length,
      todaysEarnings,
      monthlyEarnings,
      averageRating: null,
      successRate,
    },
    activityTimeline: history.slice(0, 6).map((item) => ({
      id: item.id,
      type: item.status === 'delivered' ? 'delivery_completed' : 'status_update',
      title: item.status === 'delivered' ? 'Delivery Completed' : 'Delivery Updated',
      description: `${item.vendor} — ${item.deliveryLocation}`,
      timestamp: item.completedAt || item.date,
    })),
  };
}

export function buildEarningsSeries(history = []) {
  const grouped = history.reduce((acc, item) => {
    if (!Number.isFinite(item.earnings)) return acc;
    const timestamp = new Date(item.completedAt || item.date).getTime();
    if (!Number.isFinite(timestamp)) return acc;
    const key = new Date(timestamp).toISOString().slice(0, 10);
    if (!acc[key]) {
      acc[key] = { date: key, total: 0, earnings: 0, bonus: 0, deliveries: 0 };
    }
    acc[key].total += item.earnings;
    acc[key].earnings += item.earnings;
    acc[key].deliveries += 1;
    return acc;
  }, {});

  return Object.values(grouped).sort((a, b) => a.date.localeCompare(b.date));
}

export function buildPerformanceMetrics(assignments = [], history = []) {
  const delivered = history.filter((item) => item.status === 'delivered');
  const cancelled = history.filter((item) => item.status === 'failed');
  const total = delivered.length + cancelled.length;

  return {
    successRate: total > 0 ? Math.round((delivered.length / total) * 100) : 100,
    averageRating: null,
    onTimeDeliveries: null,
    completedDeliveries: delivered.length,
    cancelledDeliveries: cancelled.length,
    customerSatisfaction: null,
    activeAssignments: assignments.length,
  };
}
