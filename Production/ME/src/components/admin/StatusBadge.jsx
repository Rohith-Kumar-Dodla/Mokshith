import OperationalStatus from '../common/OperationalStatus';

export default function StatusBadge({ status }) {
  const label = status?.toLowerCase() === 'delivery_partner_rejected'
    ? 'Delivery Partner Rejected'
    : status && status.charAt(0).toUpperCase() + status.slice(1).replaceAll('_', ' ');
  return <OperationalStatus status={status}>{label}</OperationalStatus>;
}
