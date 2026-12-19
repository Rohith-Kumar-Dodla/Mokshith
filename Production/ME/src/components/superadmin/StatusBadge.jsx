import OperationalStatus from '../common/OperationalStatus';

export default function StatusBadge({ status }) {
  return <OperationalStatus status={status}><span className="capitalize">{status}</span></OperationalStatus>;
}
