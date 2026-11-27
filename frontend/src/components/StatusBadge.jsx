export default function StatusBadge({ value }) {
  if (!value) {
    return null;
  }

  const normalized = value.toLowerCase();
  const knownVariants = new Set(['easy', 'medium', 'hard', 'in_progress', 'completed']);
  const variantClass = knownVariants.has(normalized) ? `badge-${normalized}` : 'badge-neutral';
  const label = value.replace('_', ' ');

  return <span className={`badge ${variantClass}`}>{label}</span>;
}
