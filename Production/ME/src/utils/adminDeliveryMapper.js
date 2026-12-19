function unwrapList(payload) {
  if (Array.isArray(payload)) return payload;
  const data = payload?.data ?? payload;
  return Array.isArray(data) ? data : data?.shipments || data?.items || [];
}

function getOrderFromShipment(shipment) {
  const order = shipment?.orderId;
  return typeof order === 'object' && order !== null ? order : null;
}

function getPartnerId(partner) {
  if (!partner) return null;
  if (typeof partner === 'object') return partner._id || partner.id;
  return partner;
}

export function mapAdminDeliveryQueue(payload) {
  return unwrapList(payload).map((shipment) => {
    const order = getOrderFromShipment(shipment);
    const partner = shipment.deliveryPartnerId;
    const backendStatus = String(shipment.status || 'ASSIGNED').toUpperCase();
    const isRejectedAssignment = backendStatus === 'REJECTED';
    const partnerId = getPartnerId(partner);

    return {
      id: shipment._id || shipment.id,
      orderId: order?._id || order?.id || shipment.orderId,
      vendor: order?.userId?.name || shipment.customerName || 'Customer',
      area: order?.address?.city || order?.shippingAddress?.city || shipment.address || '—',
      items: order?.items?.length || 0,
      amount: Number(order?.totalAmount || 0),
      paymentMethod: order?.paymentMethod,
      paymentStatus: order?.paymentStatus,
      location: shipment.currentLocation,
      locationUpdatedAt: shipment.locationUpdatedAt,
      updatedAt: shipment.updatedAt,
      completedAt: shipment.completedAt || shipment.deliveredAt,
      orderStatus: order?.status,
      contextType: shipment.contextType,
      status: isRejectedAssignment ? 'delivery_partner_rejected' : backendStatus.toLowerCase(),
      backendStatus,
      deliveryPartnerId: partnerId,
      deliveryPartnerName: isRejectedAssignment
        ? null
        : typeof partner === 'object'
          ? partner.name
          : null,
      assignedPartnerLabel: isRejectedAssignment || !partnerId
        ? 'Unassigned'
        : (typeof partner === 'object' ? partner.name : 'Assigned'),
      lastRejectedPartnerId: getPartnerId(shipment.lastRejectedPartnerId),
      rejectedAt: shipment.rejectedAt || null,
      rejectionReason: shipment.rejectionReason || null,
      rejectionCount: Number(shipment.rejectionCount || 0),
      distanceKm: shipment.distanceKm ?? shipment.currentOfferId?.distance ?? null,
      distanceUnit: shipment.distanceUnit || shipment.currentOfferId?.distanceUnit || 'KM',
      deliveryAmount: shipment.deliveryAmount ?? shipment.currentOfferId?.deliveryAmount ?? null,
      currentOffer: shipment.currentOfferId || null,
      date: shipment.createdAt,
      needsShipment: false,
      isRejectedAssignment,
    };
  });
}

export function mapAdminDeliveryHistory(payload) {
  return mapAdminDeliveryQueue(payload).map((item) => ({
    ...item,
    status: item.backendStatus.toLowerCase(),
  }));
}

export function mapAdminDeliveryPartners(users, queue = []) {
  const workload = queue.reduce((acc, item) => {
    if (!item.deliveryPartnerId) return acc;
    const key = String(item.deliveryPartnerId);
    acc[key] = (acc[key] || 0) + 1;
    return acc;
  }, {});

  return users.map((user) => ({
    id: user._id || user.id,
    name: user.name || 'Partner',
    vehicle: user.vehicleType || user.vehicleNumber || '—',
    status: String(user.status || 'ACTIVE').toLowerCase() === 'active' ? 'active' : 'inactive',
    currentDeliveries: user.currentDeliveries ?? workload[String(user._id || user.id)] ?? 0,
    area: user.serviceArea || user.addresses?.[0]?.city || '—',
    phone: user.mobile || user.phone,
    profileImage: user.profileImage,
    totalDeliveries: user.completedDeliveries,
    failedDeliveries: user.failedDeliveries,
  }));
}
