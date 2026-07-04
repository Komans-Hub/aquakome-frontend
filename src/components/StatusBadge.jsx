const COLORS = {
  stocked: 'bg-pond-reed/40 text-paper',
  growing: 'bg-pond-reed/60 text-paper',
  harvested: 'bg-ochre/20 text-ochre border border-ochre/50',
  processed: 'bg-ochre/30 text-ochre border border-ochre/60',
  shipped: 'bg-ochre text-pond-deep',
};

export default function StatusBadge({ status }) {
  return (
    <span
      className={`inline-block px-2.5 py-1 rounded-full text-xs font-body uppercase tracking-wide ${
        COLORS[status] || 'bg-pond-reed/40 text-paper'
      }`}
    >
      {status}
    </span>
  );
}
