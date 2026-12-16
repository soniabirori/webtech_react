// Client-side checks that run before a form is sent to the API.
// The Spring Boot backend checks the same rules again, so bad data can never be saved.

export const MIN_PASSWORD_LENGTH = 6;

export function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email);
}

// Each validate function returns an object of { fieldName: 'message' }. Empty object = valid.

export function validateFragrance(form) {
  const errors = {};
  const price = Number(form.price);
  const stock = Number(form.stock);

  if (!form.name.trim()) errors.name = 'Name is required';
  else if (form.name.trim().length > 60) errors.name = 'Name must be at most 60 characters';

  if (!form.familyId) errors.familyId = 'Choose a scent family';

  if (form.price === '' || Number.isNaN(price)) errors.price = 'Price is required';
  else if (price < 1) errors.price = 'Price must be at least 1.00';
  else if (price > 10000) errors.price = 'Price must be at most 10000.00';
  else if (!/^\d+(\.\d{1,2})?$/.test(String(form.price))) errors.price = 'Use at most 2 decimal places';

  if (form.stock === '' || !Number.isInteger(stock)) errors.stock = 'Stock must be a whole number';
  else if (stock < 0) errors.stock = 'Stock cannot be negative';

  if (!/^\d{1,4} ?ml$/.test(form.size.trim())) errors.size = 'Size must look like "50 ml"';
  if (!form.description.trim()) errors.description = 'Description is required';
  else if (form.description.trim().length > 500) errors.description = 'Description must be at most 500 characters';
  if (form.tagline.trim().length > 120) errors.tagline = 'Tagline must be at most 120 characters';

  if (!form.image.trim()) errors.image = 'Image URL is required';
  else if (!/^https?:\/\/.+/.test(form.image.trim())) errors.image = 'Image URL must start with http:// or https://';

  const notes = splitNotes(form.notes);
  if (notes.length > 6) errors.notes = 'Add at most 6 notes';
  else if (notes.some((note) => note.length > 40)) errors.notes = 'Each note must be at most 40 characters';

  return errors;
}

export function validateFamily(form) {
  const errors = {};
  if (!form.name.trim()) errors.name = 'Name is required';
  else if (form.name.trim().length > 40) errors.name = 'Name must be at most 40 characters';
  if (form.description.trim().length > 255) errors.description = 'Description must be at most 255 characters';
  return errors;
}

export function validateProfile(form) {
  const errors = {};
  if (!form.firstName.trim()) errors.firstName = 'First name is required';
  if (!form.lastName.trim()) errors.lastName = 'Last name is required';
  if (!isValidEmail(form.email.trim())) errors.email = 'Enter a complete email address, like name@example.com';
  return errors;
}

export function validateAddress(address) {
  const value = address.trim();
  if (!value) return 'Enter a shipping address';
  if (value.length < 5) return 'The address looks too short';
  if (value.length > 200) return 'The address must be at most 200 characters';
  return '';
}

// "Amber, Rose ,  Musk" -> ["Amber", "Rose", "Musk"]
export function splitNotes(text) {
  return text.split(',').map((note) => note.trim()).filter(Boolean);
}

export function hasErrors(errors) {
  return Object.keys(errors).length > 0;
}
