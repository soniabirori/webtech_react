import { useState } from 'react';
import FormField from '../FormField';
import { hasErrors, splitNotes, validateFragrance } from '../../utils/formValidation';

const blankForm = {
  name: '', tagline: '', description: '', price: '', size: '50 ml', mood: '', colorway: 'amber',
  image: '', imageAlt: '', featured: false, stock: '0', notes: '', familyId: '',
};

// turns a fragrance from the API into form values (all strings, as inputs expect)
function toForm(fragrance) {
  if (!fragrance) return blankForm;
  return {
    name: fragrance.name,
    tagline: fragrance.tagline || '',
    description: fragrance.description || '',
    price: String(fragrance.price),
    size: fragrance.size,
    mood: fragrance.mood || '',
    colorway: fragrance.colorway,
    image: fragrance.image,
    imageAlt: fragrance.imageAlt || '',
    featured: fragrance.featured,
    stock: String(fragrance.stock),
    notes: fragrance.notes.join(', '),
    familyId: String(fragrance.family.id),
  };
}

/**
 * Add / edit form for a fragrance. Validates in the browser first, then calls onSubmit(payload).
 * If the server still rejects a field, its message is shown under that field.
 */
export default function FragranceForm({ fragrance, families, onSubmit, onCancel }) {
  const [form, setForm] = useState(() => toForm(fragrance));
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [saving, setSaving] = useState(false);

  function handleChange(event) {
    const { name, value, type, checked } = event.target;
    setForm((current) => ({ ...current, [name]: type === 'checkbox' ? checked : value }));
    setErrors((current) => ({ ...current, [name]: undefined }));
  }

  // bring the error message at the top of the pop-up into view
  function scrollToTop(formElement) {
    formElement?.closest('.dialog')?.scrollTo({ top: 0, behavior: 'smooth' });
  }

  async function handleSubmit(event) {
    event.preventDefault();
    const formElement = event.currentTarget;
    setFormError('');
    const found = validateFragrance(form);
    setErrors(found);
    if (hasErrors(found)) {
      setFormError('Please fix the highlighted fields.');
      scrollToTop(formElement);
      return;
    }

    setSaving(true);
    try {
      await onSubmit({
        name: form.name.trim(),
        tagline: form.tagline.trim(),
        description: form.description.trim(),
        price: Number(form.price),
        size: form.size.trim(),
        mood: form.mood.trim(),
        colorway: form.colorway,
        image: form.image.trim(),
        imageAlt: form.imageAlt.trim(),
        featured: form.featured,
        stock: Number(form.stock),
        notes: splitNotes(form.notes),
        familyId: Number(form.familyId),
      });
    } catch (saveError) {
      setErrors(saveError.fieldErrors || {});
      setFormError(saveError.message);
      setSaving(false);
      scrollToTop(formElement);
    }
  }

  return (
    <form onSubmit={handleSubmit} noValidate>
      {formError ? <div className="alert alert-error" role="alert">{formError}</div> : null}

      <div className="grid-2">
        <FormField label="Name *" htmlFor="f-name" error={errors.name}>
          <input id="f-name" name="name" value={form.name} onChange={handleChange} placeholder="e.g. Golden Hour" maxLength={60} />
        </FormField>
        <FormField label="Scent family *" htmlFor="f-family" error={errors.familyId}>
          <select id="f-family" name="familyId" value={form.familyId} onChange={handleChange}>
            <option value="">Choose a family</option>
            {families.map((family) => <option key={family.id} value={family.id}>{family.name}</option>)}
          </select>
        </FormField>
      </div>

      <FormField label="Tagline" htmlFor="f-tagline" error={errors.tagline}>
        <input id="f-tagline" name="tagline" value={form.tagline} onChange={handleChange} placeholder="One short line shown on the card" maxLength={120} />
      </FormField>

      <FormField label="Description *" htmlFor="f-description" error={errors.description}>
        <textarea id="f-description" name="description" rows={3} value={form.description} onChange={handleChange} maxLength={500} />
      </FormField>

      <div className="grid-3">
        <FormField label="Price (USD) *" htmlFor="f-price" error={errors.price}>
          <input id="f-price" name="price" type="number" min="1" step="0.01" value={form.price} onChange={handleChange} />
        </FormField>
        <FormField label="Size *" htmlFor="f-size" error={errors.size}>
          <input id="f-size" name="size" value={form.size} onChange={handleChange} placeholder="50 ml" />
        </FormField>
        <FormField label="Stock *" htmlFor="f-stock" error={errors.stock}>
          <input id="f-stock" name="stock" type="number" min="0" step="1" value={form.stock} onChange={handleChange} />
        </FormField>
      </div>

      <div className="grid-2">
        <FormField label="Mood" htmlFor="f-mood" error={errors.mood} hint="e.g. Warm · Floral · Sunlit">
          <input id="f-mood" name="mood" value={form.mood} onChange={handleChange} maxLength={80} />
        </FormField>
        <FormField label="Card colour *" htmlFor="f-colorway" error={errors.colorway}>
          <select id="f-colorway" name="colorway" value={form.colorway} onChange={handleChange}>
            <option value="amber">Amber</option>
            <option value="green">Green</option>
            <option value="rose">Rose</option>
          </select>
        </FormField>
      </div>

      <FormField label="Notes" htmlFor="f-notes" error={errors.notes} hint="Separate with commas, up to 6">
        <input id="f-notes" name="notes" value={form.notes} onChange={handleChange} placeholder="Soft amber, Wild rose, Musk" />
      </FormField>

      <FormField label="Image URL *" htmlFor="f-image" error={errors.image}>
        <input id="f-image" name="image" type="url" value={form.image} onChange={handleChange} placeholder="https://…" />
      </FormField>
      <div className="image-row">
        <FormField label="Image description" htmlFor="f-alt" error={errors.imageAlt}>
          <input id="f-alt" name="imageAlt" value={form.imageAlt} onChange={handleChange} placeholder="For screen readers" maxLength={150} />
        </FormField>
        {/^https?:\/\/.+/.test(form.image) ? <img className="image-preview" src={form.image} alt="Preview" /> : <div className="image-preview" aria-hidden="true" />}
      </div>

      <label className="check">
        <input type="checkbox" name="featured" checked={form.featured} onChange={handleChange} />
        <span>Feature this fragrance on the home page</span>
      </label>

      <div className="form-actions">
        <button className="btn btn-light" type="button" onClick={onCancel} disabled={saving}>Cancel</button>
        <button className="btn btn-primary" type="submit" disabled={saving}>
          {saving ? 'Saving…' : fragrance ? 'Save changes' : 'Add fragrance'}
        </button>
      </div>
    </form>
  );
}
