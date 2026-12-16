// Coloured label for an order status, e.g. PENDING -> "Pending"
export default function StatusBadge({ status }) {
  const text = status.charAt(0) + status.slice(1).toLowerCase();
  return <span className={`status-badge status-${status.toLowerCase()}`}>{text}</span>;
}
