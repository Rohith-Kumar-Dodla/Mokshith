import OperationalStatus from '../common/OperationalStatus';

export default function StatusBadge({ status }) {
  const label = status?.replaceAll('_', ' ').replace(/\b\w/g, (letter) => letter.toUpperCase());
  return <OperationalStatus status={status}>{label}</OperationalStatus>;
}
