import { useState } from 'react';
import { useToast } from '../../context/toastContext';
import { createFragrance, deleteFragrance, updateFragrance } from '../../api/scentApi';
import { money, plural } from '../../utils/format';
import Modal from '../Modal';
import ConfirmDialog from '../ConfirmDialog';
import FragranceForm from './FragranceForm';

// Fragrances tab: full CRUD (list, add, edit, delete).
export default function FragranceManager({ fragrances, families, onChanged }) {
  const toast = useToast();
  const [search, setSearch] = useState('');
  const [editing, setEditing] = useState(null);   // null = closed, 'new' = add form, object = edit form
  const [toDelete, setToDelete] = useState(null);

  const query = search.trim().toLowerCase();
  const shown = fragrances.filter((fragrance) =>
    !query || fragrance.name.toLowerCase().includes(query) || fragrance.family.name.toLowerCase().includes(query));

  // POST or PUT depending on whether we are adding or editing
  async function handleSave(payload) {
    if (editing === 'new') {
      const created = await createFragrance(payload);
      toast.success(`"${created.name}" was added to the collection.`);
    } else {
      const updated = await updateFragrance(editing.id, payload);
      toast.success(`"${updated.name}" was updated.`);
    }
    setEditing(null);
    onChanged();
  }

  async function handleDelete() {
    try {
      await deleteFragrance(toDelete.id);
      toast.success(`"${toDelete.name}" was deleted.`);
      onChanged();
    } catch (deleteError) {
      toast.error(deleteError.message);
    }
    setToDelete(null);
  }

  return (
    <section className="card">
      <div className="card-head">
        <div><span className="kicker">Catalog · {plural(fragrances.length, 'fragrance')}</span><h2>Fragrances</h2></div>
        <div className="toolbar">
          <input type="search" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search name or family…" aria-label="Search fragrances" />
          <button
            className="btn btn-primary btn-sm"
            type="button"
            onClick={() => setEditing('new')}
            disabled={!families.length}
            title={families.length ? undefined : 'Add a scent family first'}
          >
            + Add fragrance
          </button>
        </div>
      </div>

      <div className="table-wrap">
        <table>
          <thead>
            <tr><th>Fragrance</th><th>Family</th><th>Price</th><th>Stock</th><th>Placement</th><th><span className="sr-only">Actions</span></th></tr>
          </thead>
          <tbody>
            {shown.length ? shown.map((fragrance) => (
              <tr key={fragrance.id}>
                <th scope="row">
                  <span className="table-product">
                    <img src={fragrance.image} alt="" />
                    {fragrance.name}
                  </span>
                </th>
                <td>{fragrance.family.name}</td>
                <td>{money(fragrance.price)}</td>
                <td className={fragrance.stock <= 5 ? 'low' : undefined}>{fragrance.stock === 0 ? 'Sold out' : fragrance.stock}</td>
                <td>{fragrance.featured ? 'Featured' : 'Standard'}</td>
                <td className="actions">
                  <button className="btn btn-light btn-sm" type="button" onClick={() => setEditing(fragrance)}>Edit</button>
                  <button className="btn btn-danger-outline btn-sm" type="button" onClick={() => setToDelete(fragrance)}>Delete</button>
                </td>
              </tr>
            )) : (
              <tr><td colSpan={6} className="table-empty">{fragrances.length ? 'No fragrances match your search.' : 'No fragrances yet. Add the first one.'}</td></tr>
            )}
          </tbody>
        </table>
      </div>

      {editing ? (
        <Modal
          title={editing === 'new' ? 'Add a fragrance' : `Edit ${editing.name}`}
          kicker="Catalog"
          onClose={() => setEditing(null)}
          wide
        >
          <FragranceForm
            fragrance={editing === 'new' ? null : editing}
            families={families}
            onSubmit={handleSave}
            onCancel={() => setEditing(null)}
          />
        </Modal>
      ) : null}

      {toDelete ? (
        <ConfirmDialog
          title={`Delete ${toDelete.name}?`}
          message="It will be removed from the collection. Fragrances that customers have already ordered cannot be deleted."
          onConfirm={handleDelete}
          onCancel={() => setToDelete(null)}
        />
      ) : null}
    </section>
  );
}
