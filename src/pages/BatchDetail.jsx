import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import client from '../api/client';
import Layout from '../components/Layout';
import ProvenanceSeal from '../components/ProvenanceSeal';
import StatusBadge from '../components/StatusBadge';

function Section({ title, children }) {
  return (
    <div className="border border-pond-reed rounded-lg p-4">
      <h2 className="font-display text-lg text-paper mb-3">{title}</h2>
      {children}
    </div>
  );
}

export default function BatchDetail() {
  const { batchId } = useParams();
  const [batch, setBatch] = useState(null);
  const [feedingLogs, setFeedingLogs] = useState([]);
  const [healthNotes, setHealthNotes] = useState([]);
  const [feedForm, setFeedForm] = useState({ date: '', feed_type: '', amount: '', notes: '' });
  const [healthForm, setHealthForm] = useState({ date: '', note: '' });
  const [harvestForm, setHarvestForm] = useState({ harvest_date: '', quantity: '', avg_weight: '' });
  const [processingForm, setProcessingForm] = useState({ method: '', handled_by: '', cold_chain_notes: '', date: '' });
  const [error, setError] = useState('');

  async function loadAll() {
    const [b, fl, hn] = await Promise.all([
      client.get(`/batches/${batchId}`),
      client.get(`/batches/${batchId}/feeding-logs`),
      client.get(`/batches/${batchId}/health-notes`),
    ]);
    setBatch(b.data);
    setFeedingLogs(fl.data);
    setHealthNotes(hn.data);
  }

  useEffect(() => {
    loadAll();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [batchId]);

  async function submit(action) {
    setError('');
    try {
      await action();
      await loadAll();
    } catch (err) {
      setError(err.response?.data?.error || 'Something went wrong.');
    }
  }

  if (!batch) {
    return (
      <Layout>
        <p className="text-paper/60">Loading batch…</p>
      </Layout>
    );
  }

  const locked = !!batch.locked_at;
  const traceUrl = `${window.location.origin}/trace/${batch.batch_code}`;

  return (
    <Layout>
      <div className="flex flex-col sm:flex-row sm:items-center gap-4 mb-8">
        <ProvenanceSeal batchCode={batch.batch_code} status={batch.status} size="lg" />
        <div>
          <h1 className="font-display text-2xl text-paper capitalize">{batch.species} batch</h1>
          <div className="mt-1">
            <StatusBadge status={batch.status} />
          </div>
          <a href={traceUrl} target="_blank" rel="noreferrer" className="text-ochre text-sm hover:underline block mt-2">
            View public trace page ↗
          </a>
        </div>
        {batch.qr_code_url && (
          <img src={batch.qr_code_url} alt="Batch QR code" className="w-24 h-24 ml-auto rounded bg-paper p-1" />
        )}
      </div>

      {error && <p className="text-rust text-sm mb-4">{error}</p>}

      <div className="grid md:grid-cols-2 gap-6">
        <Section title="Feeding logs">
          {locked && <p className="text-ochre text-sm mb-3">Locked — this batch has been harvested.</p>}
          {!locked && (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                submit(() => client.post(`/batches/${batchId}/feeding-logs`, feedForm)).then(() =>
                  setFeedForm({ date: '', feed_type: '', amount: '', notes: '' })
                );
              }}
              className="space-y-2 mb-4"
            >
              <input type="date" required value={feedForm.date} onChange={(e) => setFeedForm((f) => ({ ...f, date: e.target.value }))} className="w-full rounded-md bg-pond-reed/20 border border-pond-reed px-2 py-1.5 text-sm text-paper focus:border-ochre outline-none" />
              <input placeholder="Feed type" value={feedForm.feed_type} onChange={(e) => setFeedForm((f) => ({ ...f, feed_type: e.target.value }))} className="w-full rounded-md bg-pond-reed/20 border border-pond-reed px-2 py-1.5 text-sm text-paper focus:border-ochre outline-none" />
              <input placeholder="Amount" value={feedForm.amount} onChange={(e) => setFeedForm((f) => ({ ...f, amount: e.target.value }))} className="w-full rounded-md bg-pond-reed/20 border border-pond-reed px-2 py-1.5 text-sm text-paper focus:border-ochre outline-none" />
              <button type="submit" className="text-sm rounded-md bg-ochre text-pond-deep px-3 py-1.5 font-medium hover:bg-ochre-dark transition-colors">Add log</button>
            </form>
          )}
          <ul className="space-y-1 text-sm text-paper/70 max-h-40 overflow-y-auto">
            {feedingLogs.map((f, i) => (
              <li key={i}>{f.date} — {f.feed_type || '—'} {f.amount ? `(${f.amount})` : ''}</li>
            ))}
          </ul>
        </Section>

        <Section title="Health notes">
          {locked && <p className="text-ochre text-sm mb-3">Locked — this batch has been harvested.</p>}
          {!locked && (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                submit(() => client.post(`/batches/${batchId}/health-notes`, healthForm)).then(() =>
                  setHealthForm({ date: '', note: '' })
                );
              }}
              className="space-y-2 mb-4"
            >
              <input type="date" required value={healthForm.date} onChange={(e) => setHealthForm((f) => ({ ...f, date: e.target.value }))} className="w-full rounded-md bg-pond-reed/20 border border-pond-reed px-2 py-1.5 text-sm text-paper focus:border-ochre outline-none" />
              <textarea placeholder="Note" required value={healthForm.note} onChange={(e) => setHealthForm((f) => ({ ...f, note: e.target.value }))} className="w-full rounded-md bg-pond-reed/20 border border-pond-reed px-2 py-1.5 text-sm text-paper focus:border-ochre outline-none" />
              <button type="submit" className="text-sm rounded-md bg-ochre text-pond-deep px-3 py-1.5 font-medium hover:bg-ochre-dark transition-colors">Add note</button>
            </form>
          )}
          <ul className="space-y-1 text-sm text-paper/70 max-h-40 overflow-y-auto">
            {healthNotes.map((h, i) => (
              <li key={i}>{h.date} — {h.note}</li>
            ))}
          </ul>
        </Section>

        {batch.status !== 'harvested' && batch.status !== 'processed' && batch.status !== 'shipped' && (
          <Section title="Record harvest">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                submit(() => client.post(`/batches/${batchId}/harvest`, harvestForm));
              }}
              className="space-y-2"
            >
              <input type="date" required placeholder="Harvest date" value={harvestForm.harvest_date} onChange={(e) => setHarvestForm((f) => ({ ...f, harvest_date: e.target.value }))} className="w-full rounded-md bg-pond-reed/20 border border-pond-reed px-2 py-1.5 text-sm text-paper focus:border-ochre outline-none" />
              <input type="number" required placeholder="Quantity" value={harvestForm.quantity} onChange={(e) => setHarvestForm((f) => ({ ...f, quantity: e.target.value }))} className="w-full rounded-md bg-pond-reed/20 border border-pond-reed px-2 py-1.5 text-sm text-paper focus:border-ochre outline-none" />
              <input type="number" step="0.01" required placeholder="Avg weight (kg)" value={harvestForm.avg_weight} onChange={(e) => setHarvestForm((f) => ({ ...f, avg_weight: e.target.value }))} className="w-full rounded-md bg-pond-reed/20 border border-pond-reed px-2 py-1.5 text-sm text-paper focus:border-ochre outline-none" />
              <button type="submit" className="text-sm rounded-md bg-rust text-paper px-3 py-1.5 font-medium hover:opacity-90 transition-opacity">
                Record harvest &amp; lock batch
              </button>
            </form>
          </Section>
        )}

        {batch.status === 'harvested' && (
          <Section title="Processing (optional)">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                submit(() => client.post(`/batches/${batchId}/processing`, processingForm));
              }}
              className="space-y-2"
            >
              <input placeholder="Method (filleted, smoked...)" required value={processingForm.method} onChange={(e) => setProcessingForm((f) => ({ ...f, method: e.target.value }))} className="w-full rounded-md bg-pond-reed/20 border border-pond-reed px-2 py-1.5 text-sm text-paper focus:border-ochre outline-none" />
              <input placeholder="Handled by" value={processingForm.handled_by} onChange={(e) => setProcessingForm((f) => ({ ...f, handled_by: e.target.value }))} className="w-full rounded-md bg-pond-reed/20 border border-pond-reed px-2 py-1.5 text-sm text-paper focus:border-ochre outline-none" />
              <textarea placeholder="Cold chain notes" value={processingForm.cold_chain_notes} onChange={(e) => setProcessingForm((f) => ({ ...f, cold_chain_notes: e.target.value }))} className="w-full rounded-md bg-pond-reed/20 border border-pond-reed px-2 py-1.5 text-sm text-paper focus:border-ochre outline-none" />
              <input type="date" required value={processingForm.date} onChange={(e) => setProcessingForm((f) => ({ ...f, date: e.target.value }))} className="w-full rounded-md bg-pond-reed/20 border border-pond-reed px-2 py-1.5 text-sm text-paper focus:border-ochre outline-none" />
              <button type="submit" className="text-sm rounded-md bg-ochre text-pond-deep px-3 py-1.5 font-medium hover:bg-ochre-dark transition-colors">Add processing record</button>
            </form>
          </Section>
        )}

        {batch.status === 'processed' && (
          <Section title="Ship batch">
            <p className="text-paper/70 text-sm mb-3">Mark this batch as shipped once it leaves the farm.</p>
            <button
              onClick={() => submit(() => client.post(`/batches/${batchId}/ship`))}
              className="text-sm rounded-md bg-ochre text-pond-deep px-3 py-1.5 font-medium hover:bg-ochre-dark transition-colors"
            >
              Mark as shipped
            </button>
          </Section>
        )}
      </div>
    </Layout>
  );
}
