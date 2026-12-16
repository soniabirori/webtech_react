import { useState } from 'react';
import { useToast } from '../../context/toastContext';
import { deleteCustomer } from '../../api/scentApi';
import { shortDate } from '../../utils/format';
import ConfirmDialog from '../ConfirmDialog';

// Customers tab: list accounts and delete ones without orders.
export default function CustomerManager({ customers, orders, onChanged }) {
  const toast = useToast();
  const [toDelete, setToDelete] = useState(null);

  const orderCount = (customerId) => orders.filter((order) => order.customer.id === customerId).length;

  async function handleDelete() {
    try {
      await deleteCustomer(toDelete.id);
      toast.success(`${toDelete.firstName} ${toDelete.lastName}'s account was deleted.`);
      onChanged();
    } catch (deleteError) {
      toast.error(deleteError.message);
    }
    setToDelete(null);
  }

  return (
    <section className="card">
      <div className="card-head">
        <div><span className="kicker">Accounts</span><h2>Customers</h2></div>
        <span className="pill">{customers.length} accounts</span>
      </div>
      <div className="table-wrap">
        <table>
          <thead><tr><th>Name</th><th>Email</th><th>Role</th><th>Joined</th><th>Orders</th><th><span className="sr-only">Actions</span></th></tr></thead>
          <tbody>
            {customers.map((customer) => {
              const count = orderCount(customer.id);
              const locked = customer.role === 'ADMIN' || count > 0;
              return (
                <tr key={customer.id}>
                  <th scope="row">{customer.firstName} {customer.lastName}</th>
                  <td>{customer.email}</td>
                  <td><span className={`pill${customer.role === 'ADMIN' ? ' pill-brand' : ''}`}>{customer.role === 'ADMIN' ? 'Admin' : 'Customer'}</span></td>
                  <td>{shortDate(customer.createdAt)}</td>
                  <td>{count}</td>
                  <td className="actions">
                    <button
                      className="btn btn-danger-outline btn-sm"
                      type="button"
                      onClick={() => setToDelete(customer)}
                      disabled={locked}
                      title={customer.role === 'ADMIN' ? 'The admin account cannot be deleted' : count ? 'Customers with orders are kept' : undefined}
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {toDelete ? (
        <ConfirmDialog
          title={`Delete ${toDelete.firstName}'s account?`}
          message={`${toDelete.email} will no longer be able to sign in.`}
          onConfirm={handleDelete}
          onCancel={() => setToDelete(null)}
        />
      ) : null}
    </section>
  );
}
