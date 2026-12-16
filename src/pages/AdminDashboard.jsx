import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/authContext';
import { getCustomers, getFamilies, getFragrances, getOrders } from '../api/scentApi';
import { useApiData } from '../hooks/useApiData';
import LoadState from '../components/LoadState';
import AdminOverview from '../components/admin/AdminOverview';
import FragranceManager from '../components/admin/FragranceManager';
import FamilyManager from '../components/admin/FamilyManager';
import OrderManager from '../components/admin/OrderManager';
import CustomerManager from '../components/admin/CustomerManager';

const tabs = [
  { id: 'overview', label: 'Overview' },
  { id: 'fragrances', label: 'Fragrances' },
  { id: 'families', label: 'Scent families' },
  { id: 'orders', label: 'Orders' },
  { id: 'customers', label: 'Customers' },
];

const emptyData = { fragrances: [], families: [], orders: [], customers: [] };

// loads everything the dashboard needs with four GET requests at the same time
async function loadDashboard() {
  const [fragrances, families, orders, customers] = await Promise.all([
    getFragrances(), getFamilies(), getOrders(), getCustomers(),
  ]);
  return { fragrances, families, orders, customers };
}

export default function AdminDashboard() {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState('overview');
  // after a save/delete the managers call reload(): fresh data is fetched while the old stays visible
  const { data, loading, refreshing, error, reload } = useApiData(loadDashboard, emptyData);

  const counts = {
    fragrances: data.fragrances.length,
    families: data.families.length,
    orders: data.orders.length,
    customers: data.customers.filter((customer) => customer.role === 'CUSTOMER').length,
  };

  return (
    <>
      <div className="page-head row">
        <div>
          <span className="kicker">Scent Stories · Studio</span>
          <h1>Good day, {user?.firstName}</h1>
          <p>Manage the catalog, follow orders and look after your customers.</p>
        </div>
        <Link className="btn btn-outline" to="/collection">View storefront</Link>
      </div>

      <nav className="tabs" role="tablist" aria-label="Dashboard sections">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            type="button"
            role="tab"
            aria-selected={activeTab === tab.id}
            className={activeTab === tab.id ? 'active' : undefined}
            onClick={() => setActiveTab(tab.id)}
          >
            {tab.label}
            {counts[tab.id] !== undefined ? <span className="tab-count">{counts[tab.id]}</span> : null}
          </button>
        ))}
        {refreshing ? <span className="refreshing" role="status">Updating…</span> : null}
      </nav>

      <LoadState loading={loading} error={error} onRetry={reload} label="Loading the studio…">
        {activeTab === 'overview' ? <AdminOverview data={data} onOpenTab={setActiveTab} /> : null}
        {activeTab === 'fragrances' ? <FragranceManager fragrances={data.fragrances} families={data.families} onChanged={reload} /> : null}
        {activeTab === 'families' ? <FamilyManager families={data.families} onChanged={reload} /> : null}
        {activeTab === 'orders' ? <OrderManager orders={data.orders} onChanged={reload} /> : null}
        {activeTab === 'customers' ? <CustomerManager customers={data.customers} orders={data.orders} onChanged={reload} /> : null}
      </LoadState>
    </>
  );
}
