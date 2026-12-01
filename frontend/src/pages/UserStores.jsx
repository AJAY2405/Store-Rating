import { useEffect, useState, useCallback } from 'react';
import api, { parseError } from '../api';
import DataTable from '../components/DataTable.jsx';
import RatingPicker from '../components/RatingPicker.jsx';
import Field from '../components/Field.jsx';
import { useDebounced } from '../hooks';

export default function UserStores() {
  const [filters, setFilters] = useState({ name: '', address: '' });
  const [sort, setSort] = useState({ sortBy: 'name', order: 'asc' });
  const [rows, setRows] = useState([]);
  const [error, setError] = useState('');
  const [savingId, setSavingId] = useState(null);
  const debounced = useDebounced(filters);

  const load = useCallback(async () => {
    try {
      const { data } = await api.get('/stores', { params: { ...debounced, ...sort } });
      setRows(data);
      setError('');
    } catch (err) {
      setError(parseError(err).message);
    }
  }, [debounced, sort]);

  useEffect(() => { load(); }, [load]);

  const rate = async (storeId, rating) => {
    setSavingId(storeId);
    try {
      await api.put(`/stores/${storeId}/rating`, { rating });
      await load();
    } catch (err) {
      setError(parseError(err).message);
    } finally {
      setSavingId(null);
    }
  };

  const columns = [
    { key: 'name', label: 'Store', sortable: true },
    { key: 'address', label: 'Address', sortable: true },
    { key: 'overallRating', label: 'Overall rating', sortable: true,
      render: (r) => (r.ratingCount ? `${r.overallRating} (${r.ratingCount})` : 'No ratings yet') },
    { key: 'myRating', label: 'Your rating', sortable: true,
      render: (r) => (
        <div className="rate-cell">
          <RatingPicker value={r.myRating} disabled={savingId === r.id} onChange={(n) => rate(r.id, n)} />
          <small className="muted">{r.myRating ? 'Click a number to change it' : 'Not rated yet'}</small>
        </div>
      ) },
  ];

  return (
    <section className="panel">
      <h2>Stores</h2>
      <div className="filters">
        <Field label="Search by name" value={filters.name} onChange={(e) => setFilters({ ...filters, name: e.target.value })} />
        <Field label="Search by address" value={filters.address} onChange={(e) => setFilters({ ...filters, address: e.target.value })} />
      </div>
      {error && <p className="banner error">{error}</p>}
      <DataTable columns={columns} rows={rows} {...sort} onSort={(sortBy, order) => setSort({ sortBy, order })} empty="No stores match your search." />
    </section>
  );
}
