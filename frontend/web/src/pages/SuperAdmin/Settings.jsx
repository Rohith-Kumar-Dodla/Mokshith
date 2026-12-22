import { useSearchParams } from 'react-router-dom';
import SettingsPage from '../../components/settings/SettingsPage';
import WarehouseOriginPanel from '../../components/settings/WarehouseOriginPanel';
import { useAuth } from '../../context/AuthContext';
import { SupplierRefreshPreferences } from '../SupplierDashboard/Settings';

function SettingsHeading({ title, subtitle }) {
  return <header className="sa-page-heading"><div><h1>{title}</h1><p>{subtitle}</p></div></header>;
}

export default function SuperAdminSettings() {
  const [params, setParams] = useSearchParams();
  const { refreshCurrentUser } = useAuth();
  return <SettingsPage PageHeader={SettingsHeading} role="super-admin" selectedTab={params.get('tab')}
    onTabChange={(tab) => setParams({ tab })} onProfileUpdated={refreshCurrentUser}
    warehousePanel={<WarehouseOriginPanel />} preferencesPanel={<SupplierRefreshPreferences />} />;
}
