import { useState } from 'react';
import { Bike, CalendarClock, LayoutDashboard, Route, Wrench, Zap } from 'lucide-react';
import DashboardLayout from '../components/DashboardLayout';
import FleetManager from '../components/FleetManager';
import BookingsList from '../components/BookingsList';
import { Banner, Spinner, Stat } from '../components/ui';
import { useApi } from '../components/hooks';

const TABS = [
  { id: 'overview', label: 'Today', icon: LayoutDashboard },
  { id: 'fleet', label: 'Fleet', icon: Bike },
  { id: 'rides', label: 'Rides', icon: CalendarClock },
];

function Overview() {
  const { data, loading, error } = useApi('/staff/overview');
  if (loading && !data) {
    return (
      <div className="grid place-items-center py-16">
        <Spinner />
      </div>
    );
  }
  if (error) return <Banner>{error}</Banner>;
  return (
    <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
      <Stat icon={Zap} label="Available vehicles" value={data.availableVehicles} hot />
      <Stat icon={Route} label="Ongoing rides" value={data.activeRides} hot />
      <Stat icon={Bike} label="In use" value={data.inUseVehicles} />
      <Stat icon={Wrench} label="In maintenance" value={data.maintenanceVehicles} />
    </div>
  );
}

export default function StaffDashboard() {
  const [tab, setTab] = useState('overview');
  const title = { overview: 'Today at a glance', fleet: 'Fleet', rides: 'Customer bookings' }[tab];
  return (
    <DashboardLayout tabs={TABS} active={tab} onTab={setTab} title={title}>
      {tab === 'overview' && <Overview />}
      {tab === 'fleet' && <FleetManager canDelete={false} />}
      {tab === 'rides' && <BookingsList />}
    </DashboardLayout>
  );
}
