import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import client from '../api/client';
import Layout from '../components/Layout';

export default function NewBatch() {
  const navigate = useNavigate();
  const [ponds, setPonds] = useState([]);
  const [form, setForm] = useState({
    pond_id: '',
    species: 'catfish',
    stocking_date: '',
    quantity_stocked: '',
  });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    client.get('/ponds').then(({ data }) => {
      setPonds(data);
      if (data.length) setForm((f) => ({ ...f, pond_id: data[0].id }));
    });
  }, []);

  function update(field) {
    return (e) => setForm((f) => ({ ...f, [field]: e.target.value }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      const { data } = await client.post('/batches', form);
      navigate(`/batches/${data.id}`);
    } catch (err) {
      setError(err.response?.data?.error || 'Could not create batch.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <Layout>
      <h1 className="font-display text-2xl text-paper mb-6">Stock a new batch</h1>
      <form onSubmit={handleSubmit} className="space-y-4 max-w-md">
        <div>
          <label className="block text-sm text-paper/70 mb-1">Pond</label>
          <select
            value={form.pond_id}
            onChange={update('pond_id')}
            className="w-full rounded-md bg-pond-reed/20 border border-pond-reed px-3 py-2 text-paper focus:border-ochre outline-none"
          >
            {ponds.map((p) => (
              <option key={p.id} value={p.id}>
                {p.label}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-sm text-paper/70 mb-1">Species</label>
          <input
            value={form.species}
            onChange={update('species')}
            className="w-full rounded-md bg-pond-reed/20 border border-pond-reed px-3 py-2 text-paper focus:border-ochre outline-none"
          />
        </div>
        <div>
          <label className="block text-sm text-paper/70 mb-1">Stocking date</label>
          <input
            type="date"
            required
            value={form.stocking_date}
            onChange={update('stocking_date')}
            className="w-full rounded-md bg-pond-reed/20 border border-pond-reed px-3 py-2 text-paper focus:border-ochre outline-none"
          />
        </div>
        <div>
          <label className="block text-sm text-paper/70 mb-1">Quantity stocked</label>
          <input
            type="number"
            min="1"
            required
            value={form.quantity_stocked}
            onChange={update('quantity_stocked')}
            className="w-full rounded-md bg-pond-reed/20 border border-pond-reed px-3 py-2 text-paper focus:border-ochre outline-none"
          />
        </div>
        {error && <p className="text-rust text-sm">{error}</p>}
        <button
          type="submit"
          disabled={busy || !ponds.length}
          className="rounded-md bg-ochre text-pond-deep px-4 py-2.5 font-medium hover:bg-ochre-dark transition-colors disabled:opacity-60"
        >
          {busy ? 'Creating…' : 'Create batch & generate QR'}
        </button>
      </form>
    </Layout>
  );
}
