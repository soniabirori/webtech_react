// Display helpers

export function money(value) {
  return `$${Number(value || 0).toFixed(2)}`;
}

export function shortDate(isoText) {
  if (!isoText) return '';
  return new Date(isoText).toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' });
}

export function plural(count, word) {
  return `${count} ${count === 1 ? word : `${word}s`}`;
}
