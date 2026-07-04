import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import client from '../api/client';
import Layout from '../components/Layout';
import ProvenanceSeal from '../components/ProvenanceSeal';
import StatusBadge from '../components/StatusBadge';

export default function Dashboard() {
  const [ponds, setPonds] = useState([]);
  const [batches, setBatches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [newPondLabel, setNewPondLabel] = useState('');
  const [showPondForm, setShowPondForm] = useState(false);

  async function loadAll() {
    const [pondsRes, batchesRes] = await Promise.all([
      client.get('/ponds'),
      client.get('/batches'),
    ]);
    setPonds(pondsRes.data);
    setBatches(batchesRes.data);
    setLoading(false);
  }

  useEffect(() => {
    loadAll();
  }, []);

  async function handleAddPond(e) {
    e.preventDefault();
    if (!newPondLabel.trim()) return;
    await client.post('/ponds', { label: newPondLabel });
    setNewPondLabel('');
    setShowPondForm(false);
    loadAll();
  }

  if (loading) {
    return (
      <Layout>
        <p className="text-paper/60">Loading your farm…</p>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="flex items-center justify-between mb-8">
        <h1 className="font-display text-2xl text-paper">Your batches</h1>
        {ponds.length > 0 && (
          <Link
            to="/batches/new"
            className="rounded-md bg-ochre text-pond-deep px-4 py-2 text-sm font-medium hover:bg-ochre-dark transition-colors"
          >
            + New batch
          </Link>
        )}
      </div>

      {ponds.length === 0 ? (
        <div className="border border-pond-reed rounded-lg p-6 mb-8">
          <p className="text-paper/80 mb-4">
            You need at least one pond before you can stock a batch.
          </p>
          <form onSubmit={handleAddPond} className="flex gap-2 max-w-sm">
            <input
              value={newPondLabel}
              onChange={(e) => setNewPondLabel(e.target.value)}
              placeholder="e.g. Pond A"
              className="flex-1 rounded-md bg-pond-reed/20 border border-pond-reed px-3 py-2 text-paper focus:border-ochre outline-none"
            />
            <button
              type="submit"
              className="rounded-md bg-ochre text-pond-deep px-4 py-2 text-sm font-medium hover:bg-ochre-dark transition-colors"
            >
              Add pond
            </button>
          </form>
        </div>
      ) : (
        <div className="flex items-center gap-2 mb-8 text-sm text-paper/60">
          <span>{ponds.length} pond{ponds.length !== 1 ? 's' : ''}:</span>
          {ponds.map((p) => (
            <span key={p.id} className="px-2 py-0.5 rounded bg-pond-reed/30">
              {p.label}
            </span>
          ))}
          <button onClick={() => setShowPondForm((s) => !s)} className="text-ochre hover:underline ml-2">
            + Add pond
          </button>
        </div>
      )}

      {showPondForm && ponds.length > 0 && (
        <form onSubmit={handleAddPond} className="flex gap-2 max-w-sm mb-8">
          <input
            value={newPondLabel}
            onChange={(e) => setNewPondLabel(e.target.value)}
            placeholder="e.g. Pond B"
            className="flex-1 rounded-md bg-pond-reed/20 border border-pond-reed px-3 py-2 text-paper focus:border-ochre outline-none"
          />
          <button
            type="submit"
            className="rounded-md bg-ochre text-pond-deep px-4 py-2 text-sm font-medium hover:bg-ochre-dark transition-colors"
          >
            Add
          </button>
        </form>
      )}

      {batches.length === 0 ? (
        <p className="text-paper/60">No batches yet. Once you stock a pond, it'll show up here.</p>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {batches.map((b) => (
            <Link
              key={b.id}
              to={`/batches/${b.id}`}
              className="border border-pond-reed rounded-lg p-4 flex items-center gap-4 hover:border-ochre transition-colors"
            >
              <ProvenanceSeal batchCode={b.batch_code} status={b.status} />
              <div className="min-w-0">
                <p className="font-body text-paper truncate capitalize">{b.species}</p>
                <p className="text-paper/50 text-sm truncate">{b.pond_label}</p>
                <div className="mt-2">
                  <StatusBadge status={b.status} />
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </Layout>
  );
}
