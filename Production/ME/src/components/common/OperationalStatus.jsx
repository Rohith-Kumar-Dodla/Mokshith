const tones = {
  success: ['active', 'approved', 'delivered', 'completed', 'confirmed', 'healthy', 'paid', 'refunded', 'received at warehouse'],
  warning: ['pending', 'low stock', 'awaiting review', 'pending payment', 'pending allocation', 'partially received', 'no eligible supplier', 'customer unavailable'],
  error: ['inactive', 'rejected', 'delivery partner rejected', 'cancelled', 'canceled', 'suspended', 'out of stock', 'failed', 'delivery failed'],
  info: ['processing', 'packed', 'dispatched', 'assigned', 'accepted', 'out for pickup', 'picked up', 'out for delivery', 'in transit'],
};

export default function OperationalStatus({ status, children }) {
  const value = String(status ?? '').trim().toLowerCase().replaceAll('_', ' ');
  const tone = Object.keys(tones).find((key) => tones[key].includes(value));

  return <span className="op-status" data-tone={tone} data-status={value}>
    {children}
  </span>;
}
