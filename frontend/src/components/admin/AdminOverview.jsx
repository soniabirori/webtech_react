import { Link } from 'react-router-dom';
import { stories } from '../../data/stories';
import { money, shortDate } from '../../utils/format';
import StatusBadge from '../StatusBadge';

// The first dashboard tab: numbers calculated from the live database records.
export default function AdminOverview({ data, onOpenTab }) {
  const { fragrances, families, orders, customers } = data;

  const liveOrders = orders.filter((order) => order.status !== 'CANCELLED');
  const revenue = liveOrders.reduce((total, order) => total + Number(order.total), 0);
  const bottlesInStock = fragrances.reduce((total, fragrance) => total + fragrance.stock, 0);
  const lowStock = fragrances.filter((fragrance) => fragrance.stock <= 5);
  const pending = orders.filter((order) => order.status === 'PENDING').length;
  const customerCount = customers.filter((customer) => customer.role === 'CUSTOMER').length;
  const maxFamilyCount = Math.max(...families.map((family) => family.fragranceCount), 1);

  return (
    <>
      <div className="alert alert-info">Live data: every number below is read from the PostgreSQL database through the Spring Boot API.</div>

      <div className="stats wide">
        <div className="stat">
          <div className="stat-number">{fragrances.length}</div>
          <div className="stat-label">Catalog fragrances · {bottlesInStock} bottles in stock</div>
        </div>
        <div className="stat stat-rose">
          <div className="stat-number">{orders.length}</div>
          <div className="stat-label">Orders · {pending} waiting to be confirmed</div>
        </div>
        <div className="stat stat-green">
          <div className="stat-number">{money(revenue)}</div>
          <div className="stat-label">Revenue from orders not cancelled</div>
        </div>
        <div className="stat stat-gold">
          <div className="stat-number">{customerCount}</div>
          <div className="stat-label">Registered customers</div>
        </div>
      </div>

      <div className="panels">
        <section className="card">
          <div className="card-head">
            <div><span className="kicker">Catalog mix</span><h2>Fragrances by family</h2></div>
            <button className="btn btn-link" type="button" onClick={() => onOpenTab('families')}>Manage</button>
          </div>
          {families.length ? (
            <div className="bar-list">
              {families.map((family) => (
                <div key={family.id}>
                  <div className="bar-label"><span>{family.name}</span><strong>{family.fragranceCount}</strong></div>
                  <div className="bar-track" role="img" aria-label={`${family.name}: ${family.fragranceCount} fragrances`}>
                    <span style={{ width: `${(family.fragranceCount / maxFamilyCount) * 100}%` }} />
                  </div>
                </div>
              ))}
            </div>
          ) : <p className="muted">No scent families yet.</p>}
        </section>

        <section className="card">
          <div className="card-head">
            <div><span className="kicker">Needs attention</span><h2>Low stock</h2></div>
            <button className="btn btn-link" type="button" onClick={() => onOpenTab('fragrances')}>Restock</button>
          </div>
          {lowStock.length ? (
            <ul className="simple-list">
              {lowStock.map((fragrance) => (
                <li key={fragrance.id}>
                  <span>{fragrance.name}<span className="cell-sub">{fragrance.family.name}</span></span>
                  <strong className="low">{fragrance.stock === 0 ? 'Sold out' : `${fragrance.stock} left`}</strong>
                </li>
              ))}
            </ul>
          ) : <p className="muted">Every fragrance has more than 5 bottles in stock.</p>}
        </section>
      </div>

      <div className="panels">
        <section className="card">
          <div className="card-head">
            <div><span className="kicker">Latest activity</span><h2>Recent orders</h2></div>
            <button className="btn btn-link" type="button" onClick={() => onOpenTab('orders')}>All orders</button>
          </div>
          {orders.length ? (
            <ul className="simple-list">
              {orders.slice(0, 5).map((order) => (
                <li key={order.id}>
                  <span>
                    {order.customer.firstName} {order.customer.lastName} · {money(order.total)}
                    <span className="cell-sub">#{order.id} · {shortDate(order.createdAt)}</span>
                  </span>
                  <StatusBadge status={order.status} />
                </li>
              ))}
            </ul>
          ) : <p className="muted">No orders yet.</p>}
        </section>

        <section className="card">
          <div className="card-head">
            <div><span className="kicker">Editorial · {stories.length} stories</span><h2>Journal at a glance</h2></div>
            <Link className="btn btn-link" to="/journal">Read stories</Link>
          </div>
          <ul className="simple-list">
            {stories.map((story) => (
              <li key={story.id}>
                <span>{story.title}<span className="cell-sub">{story.category}</span></span>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </>
  );
}
