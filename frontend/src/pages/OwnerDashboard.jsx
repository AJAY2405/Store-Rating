import { useEffect, useState } from 'react';
import api, { parseError } from '../api';
import DataTable from '../components/DataTable.jsx';

export default function OwnerDashboard() {
  const [sort, setSort] = useState({ sortBy: 'date', order: 'desc' });
  const [data, setData] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    api.get('/owner/dashboard', { params: sort })
      .then((res) => setData(res.data))
      .catch((err) => setError(parseError(err).message));
  }, [sort]);

  if (error) return <p className="banner error">{error}</p>;
  if (!data) return <p className="muted">Loading…</p>;
  if (!data.store) return <section className="panel"><h2>No store yet</h2><p className="muted">An administrator needs to link a store to your account.</p></section>;

  const columns = [
    { key: 'name', label: 'Name', sortable: true },
    { key: 'email', label: 'Email', sortable: true },
    { key: 'rating', label: 'Rating', sortable: true },
    { key: 'date', label: 'Rated on', sortable: true, render: (r) => new Date(r.ratedAt).toLocaleDateString() },
  ];

  return (
    <>
      <section className="panel summary">
        <div>
          <h2>{data.store.name}</h2>
          <p className="muted">{data.store.address}</p>
        </div>
        <div className="stat">
          <strong>{data.store.ratingCount ? data.store.averageRating : '–'}</strong>
          <span>average rating from {data.store.ratingCount} {data.store.ratingCount === 1 ? 'user' : 'users'}</span>
        </div>
      </section>
      <section className="panel">
        <h2>Users who rated your store</h2>
        <DataTable columns={columns} rows={data.raters} {...sort} onSort={(sortBy, order) => setSort({ sortBy, order })} empty="No one has rated your store yet." />
      </section>
    </>
  );
}
