import { useState } from 'react';
import { useToast } from '../../context/toastContext';
import { createFamily, deleteFamily, updateFamily } from '../../api/scentApi';
import { hasErrors, validateFamily } from '../../utils/formValidation';
import FormField from '../FormField';
import ConfirmDialog from '../ConfirmDialog';

const blank = { name: '', description: '' };

// Scent families tab: full CRUD with the form beside the table.
export default function FamilyManager({ families, onChanged }) {
  const toast = useToast();
  const [form, setForm] = useState(blank);
  const [editing, setEditing] = useState(null);
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const [toDelete, setToDelete] = useState(null);

  function handleChange(event) {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
    setErrors((current) => ({ ...current, [name]: undefined }));
  }

  function startEdit(family) {
    setEditing(family);
    setForm({ name: family.name, description: family.description || '' });
    setErrors({});
  }

  function resetForm() {
    setEditing(null);
    setForm(blank);
    setErrors({});
  }

  async function handleSubmit(event) {
    event.preventDefault();
    const found = validateFamily(form);
    setErrors(found);
    if (hasErrors(found)) return;

    setSaving(true);
    try {
      const payload = { name: form.name.trim(), description: form.description.trim() };
      if (editing) {
        await updateFamily(editing.id, payload);
        toast.success(`"${payload.name}" was updated.`);
      } else {
        await createFamily(payload);
        toast.success(`"${payload.name}" was added.`);
      }
      resetForm();
      onChanged();
    } catch (saveError) {
      // e.g. 409 "A scent family called ... already exists" -> show it under the name field
      const fieldErrors = saveError.fieldErrors || {};
      setErrors(Object.keys(fieldErrors).length ? fieldErrors : { name: saveError.message });
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete() {
    try {
      await deleteFamily(toDelete.id);
      toast.success(`"${toDelete.name}" was deleted.`);
      if (editing?.id === toDelete.id) resetForm();
      onChanged();
    } catch (deleteError) {
      toast.error(deleteError.message);
    }
    setToDelete(null);
  }

  return (
    <div className="split">
      <section className="card">
        <div className="card-head">
          <div><span className="kicker">Catalog groups</span><h2>Scent families</h2></div>
          <span className="pill">{families.length} total</span>
        </div>
        <div className="table-wrap">
          <table>
            <thead><tr><th>Family</th><th>Description</th><th>Fragrances</th><th><span className="sr-only">Actions</span></th></tr></thead>
            <tbody>
              {families.length ? families.map((family) => (
                <tr key={family.id} className={editing?.id === family.id ? 'row-editing' : undefined}>
                  <th scope="row">{family.name}</th>
                  <td className="cell-wrap">{family.description || '—'}</td>
                  <td>{family.fragranceCount}</td>
                  <td className="actions">
                    <button className="btn btn-light btn-sm" type="button" onClick={() => startEdit(family)}>Edit</button>
                    <button className="btn btn-danger-outline btn-sm" type="button" onClick={() => setToDelete(family)}>Delete</button>
                  </td>
                </tr>
              )) : (
                <tr><td colSpan={4} className="table-empty">No scent families yet.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      <section className="card">
        <div className="card-head">
          <div><span className="kicker">{editing ? 'Editing' : 'New'}</span><h2>{editing ? editing.name : 'Add a family'}</h2></div>
        </div>
        <form onSubmit={handleSubmit} noValidate>
          <FormField label="Name *" htmlFor="fam-name" error={errors.name}>
            <input id="fam-name" name="name" value={form.name} onChange={handleChange} placeholder="e.g. Woody" maxLength={40} />
          </FormField>
          <FormField label="Description" htmlFor="fam-description" error={errors.description}>
            <textarea id="fam-description" name="description" rows={3} value={form.description} onChange={handleChange} maxLength={255} />
          </FormField>
          <div className="form-actions">
            {editing ? <button className="btn btn-light" type="button" onClick={resetForm} disabled={saving}>Cancel</button> : null}
            <button className="btn btn-primary" type="submit" disabled={saving}>
              {saving ? 'Saving…' : editing ? 'Save changes' : 'Add family'}
            </button>
          </div>
        </form>
      </section>

      {toDelete ? (
        <ConfirmDialog
          title={`Delete ${toDelete.name}?`}
          message={toDelete.fragranceCount
            ? `${toDelete.name} still has ${toDelete.fragranceCount} fragrance(s). The server will refuse until they are moved or deleted.`
            : 'This scent family will be removed.'}
          onConfirm={handleDelete}
          onCancel={() => setToDelete(null)}
        />
      ) : null}
    </div>
  );
}
