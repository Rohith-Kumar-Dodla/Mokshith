import { useSearchParams } from 'react-router-dom';
import PageHeader from '../../components/admin/PageHeader';
import WarehouseOriginPanel from '../../components/settings/WarehouseOriginPanel';
import SettingsPage from '../../components/settings/SettingsPage';
import { useAuth } from '../../context/AuthContext';

export default function AdminSettings() {
  const [params, setParams] = useSearchParams();
  const { refreshCurrentUser, logout } = useAuth();
  return <SettingsPage PageHeader={PageHeader} role="admin" selectedTab={params.get('tab')}
    onTabChange={(tab) => setParams({ tab })} onProfileUpdated={refreshCurrentUser} onPasswordChanged={logout} warehousePanel={<WarehouseOriginPanel readOnly />} />;
}
