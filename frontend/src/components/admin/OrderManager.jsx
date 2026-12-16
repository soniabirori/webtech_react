import { useState } from 'react';
import { useToast } from '../../context/toastContext';
import { deleteOrder, updateOrderStatus } from '../../api/scentApi';
import { money, plural, shortDate } from '../../utils/format';
import StatusBadge from '../StatusBadge';
import ConfirmDialog from '../ConfirmDialog';

const STATUSES = ['PENDING', 'CONFIRMED', 'SHIPPED', 'DELIVERED', 'CANCELLED'];

// Orders tab: read, update the status, delete finished orders.
export default function OrderManager({ orders, onChanged }) {
  const toast = useToast();
  const [filter, setFilter] = useState('');
  const [busyId, setBusyId] = useState(null);
  const [toDelete, setToDelete] = useState(null);

  const shown = orders.filter((order) => !filter || order.status === filter);

  async function changeStatus(order, status) {
    setBusyId(order.id);
    try {
      await updateOrderStatus(order.id, status);
      toast.success(`Order #${order.id} is now ${status.toLowerCase()}.`);
      onChanged();
    } catch (statusError) {
      toast.error(statusError.message);
    } finally {
      setBusyId(null);
    }
  }

  async function handleDelete() {
    try {
      await deleteOrder(toDelete.id);
      toast.success(`Order #${toDelete.id} was deleted.`);
      onChanged();
    } catch (deleteError) {
      toast.error(deleteError.message);
    }
    setToDelete(null);
  }

  return (
    <section className="card">
      <div className="card-head">
        <div><span className="kicker">Sales · {plural(orders.length, 'order')}</span><h2>Orders</h2></div>
        <div className="toolbar">
          <select value={filter} onChange={(event) => setFilter(event.target.value)} aria-label="Filter orders by status">
            <option value="">All statuses</option>
            {STATUSES.map((status) => <option key={status} value={status}>{status.charAt(0) + status.slice(1).toLowerCase()}</option>)}
          </select>
        </div>
      </div>

      <div className="table-wrap">
        <table>
          <thead>
            <tr><th>Order</th><th>Customer</th><th>Items</th><th>Total</th><th>Status</th><th>Change status</th><th><span className="sr-only">Actions</span></th></tr>
          </thead>
          <tbody>
            {shown.length ? shown.map((order) => {
              const finished = order.status === 'CANCELLED' || order.status === 'DELIVERED';
              return (
                <tr key={order.id}>
                  <th scope="row">#{order.id}<small className="cell-sub">{shortDate(order.createdAt)}</small></th>
                  <td>
                    {order.customer.firstName} {order.customer.lastName}
                    <small className="cell-sub">{order.shippingAddress}</small>
                  </td>
                  <td className="cell-wrap">{order.items.map((item) => `${item.quantity}× ${item.fragrance.name}`).join(', ')}</td>
                  <td>{money(order.total)}</td>
                  <td><StatusBadge status={order.status} /></td>
                  <td>
                    <select
                      value={order.status}
                      onChange={(event) => changeStatus(order, event.target.value)}
                      disabled={order.status === 'CANCELLED' || busyId === order.id}
                      aria-label={`Change status of order ${order.id}`}
                    >
                      {STATUSES.map((status) => <option key={status} value={status}>{status.charAt(0) + status.slice(1).toLowerCase()}</option>)}
                    </select>
                  </td>
                  <td className="actions">
                    <button
                      className="btn btn-danger-outline btn-sm"
                      type="button"
                      onClick={() => setToDelete(order)}
                      disabled={!finished}
                      title={finished ? undefined : 'Only cancelled or delivered orders can be deleted'}
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              );
            }) : (
              <tr><td colSpan={7} className="table-empty">{orders.length ? 'No orders with this status.' : 'No orders yet. They appear here when customers check out.'}</td></tr>
            )}
          </tbody>
        </table>
      </div>

      {toDelete ? (
        <ConfirmDialog
          title={`Delete order #${toDelete.id}?`}
          message="The order and its items will be removed from the database."
          onConfirm={handleDelete}
          onCancel={() => setToDelete(null)}
        />
      ) : null}
    </section>
  );
}
