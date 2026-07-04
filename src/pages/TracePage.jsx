import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import client from '../api/client';

// The public trace page — the core trust moment. Deliberately built on a
// light "paper/ledger" background rather than the app's dark pond theme:
// this page is meant to feel like reading a certificate, not using a tool.
// No auth, minimal markup, no client-side dependencies beyond the fetch —
// keeps it fast on the weak connections farmers' buyers may be on.

function TimelineRow({ label, date, detail }) {
  return (
    <div className="flex gap-4 py-3 border-b border-ink/10 last:border-0">
      <div className="w-28 shrink-0 text-xs font-mono text-ink/50 pt-0.5">{date || '—'}</div>
      <div>
        <p className="font-body text-sm font-medium text-ink">{label}</p>
        {detail && <p className="text-sm text-ink/60 mt-0.5">{detail}</p>}
      </div>
    </div>
  );
}

export default function TracePage() {
  const { batchCode } = useParams();
  const [trace, setTrace] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    client
      .get(`/trace/${batchCode}`)
      .then(({ data }) => setTrace(data.data))
      .catch(() => setError('This batch code was not found.'));
  }, [batchCode]);

  if (error) {
    return (
      <div className="min-h-screen bg-paper flex items-center justify-center px-4">
        <div className="text-center">
          <p className="font-display text-xl text-ink mb-2">Batch not found</p>
          <p className="text-ink/60 text-sm">{error}</p>
        </div>
      </div>
    );
  }

  if (!trace) {
    return (
      <div className="min-h-screen bg-paper flex items-center justify-center">
        <p className="text-ink/50 font-body text-sm">Loading trace record…</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-paper text-ink">
      <div className="max-w-lg mx-auto px-5 py-10">
        <div className="flex items-center gap-4 mb-8">
          <div
            className="w-20 h-20 rounded-full flex flex-col items-center justify-center shrink-0"
            style={{ border: '2px solid #B7842E', background: '#10312C' }}
          >
            <span className="font-mono text-ochre" style={{ fontSize: 11 }}>
              {trace.batch_code}
            </span>
          </div>
          <div>
            <p className="text-xs uppercase tracking-widest text-ink/40 font-body">Traceability record</p>
            <h1 className="font-display text-2xl text-ink capitalize leading-tight">{trace.species}</h1>
          </div>
        </div>

        <div className="bg-white/60 rounded-lg border border-ink/10 p-5 mb-6">
          <p className="font-display text-lg text-ink">{trace.farm.name}</p>
          {trace.farm.location && <p className="text-sm text-ink/60">{trace.farm.location}</p>}
          <div className="mt-2 inline-flex items-center gap-1.5 text-xs">
            <span
              className={`px-2 py-0.5 rounded-full font-body uppercase tracking-wide ${
                trace.farm.verification.level === 'verified'
                  ? 'bg-ochre/20 text-ochre-dark border border-ochre/40'
                  : 'bg-ink/5 text-ink/50 border border-ink/10'
              }`}
            >
              {trace.farm.verification.label}
            </span>
          </div>
          <p className="text-xs text-ink/40 mt-2">{trace.farm.verification.description}</p>
        </div>

        {trace.locked && (
          <p className="text-xs text-ink/40 mb-6 font-body">
            Record locked at harvest — prior entries cannot be altered.
          </p>
        )}

        <div className="mb-8">
          <h2 className="font-display text-base text-ink mb-2">Timeline</h2>
          <div>
            <TimelineRow
              label="Stocked"
              date={trace.stocking_date}
              detail={`${trace.quantity_stocked} fish · ${trace.pond_label}`}
            />
            {trace.feeding_logs.slice(-3).map((f, i) => (
              <TimelineRow key={`f${i}`} label="Feeding" date={f.date} detail={f.feed_type} />
            ))}
            {trace.health_notes.map((h, i) => (
              <TimelineRow key={`h${i}`} label="Health note" date={h.date} detail={h.note} />
            ))}
            {trace.harvest && (
              <TimelineRow
                label="Harvested"
                date={trace.harvest.harvest_date}
                detail={`${trace.harvest.quantity} fish · avg ${trace.harvest.avg_weight}kg`}
              />
            )}
            {trace.processing.map((p, i) => (
              <TimelineRow
                key={`p${i}`}
                label={`Processed — ${p.method}`}
                date={p.date}
                detail={p.handled_by ? `Handled by ${p.handled_by}` : p.cold_chain_notes}
              />
            ))}
          </div>
        </div>

        <p className="text-center text-xs text-ink/30 font-body pt-4 border-t border-ink/10">
          Verified via Aquakome · aquakome.app
        </p>
      </div>
    </div>
  );
}
