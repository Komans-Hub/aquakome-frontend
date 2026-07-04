// The signature element: a circular provenance seal, echoing a fish-market
// stamp of authenticity. Used on batch cards (small) and the public trace
// page header (large) — the one visual motif that ties the whole product
// back to its core promise: "this batch's record is stamped and locked."
const STATUS_LABEL = {
  stocked: 'Stocked',
  growing: 'Growing',
  harvested: 'Harvested',
  processed: 'Processed',
  shipped: 'Shipped',
};

export default function ProvenanceSeal({ batchCode, status, size = 'md' }) {
  const dims = size === 'lg' ? 172 : 96;
  const ring = status === 'stocked' || status === 'growing' ? '#3E6F5E' : '#D9A441';

  return (
    <div
      className="relative inline-flex items-center justify-center rounded-full shrink-0"
      style={{
        width: dims,
        height: dims,
        background: 'radial-gradient(circle at 35% 30%, #1B4A44, #0D2622)',
        border: `2px solid ${ring}`,
        boxShadow: `0 0 0 3px rgba(217,164,65,0.12)`,
      }}
    >
      <svg
        className="absolute inset-0"
        viewBox="0 0 100 100"
        style={{ width: dims, height: dims }}
        aria-hidden="true"
      >
        <circle cx="50" cy="50" r="46" fill="none" stroke={ring} strokeWidth="0.6" strokeDasharray="1.5 2.5" opacity="0.6" />
      </svg>
      <div className="flex flex-col items-center justify-center text-center px-2">
        <span
          className="font-mono tracking-tight text-ochre leading-none"
          style={{ fontSize: size === 'lg' ? 15 : 10 }}
        >
          {batchCode}
        </span>
        <span
          className="font-body uppercase tracking-widest text-paper/70 mt-1"
          style={{ fontSize: size === 'lg' ? 10 : 7 }}
        >
          {STATUS_LABEL[status] || status}
        </span>
      </div>
    </div>
  );
}
