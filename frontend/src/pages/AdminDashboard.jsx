import { useEffect, useState, useCallback } from 'react';
import api, { parseError } from '../api';
import DataTable from '../components/DataTable.jsx';
import Field from '../components/Field.jsx';
import UserForm from '../components/UserForm.jsx';
import { rules, validate } from '../validators';
import { useDebounced } from '../hooks';

const ROLE_LABEL = { admin: 'Admin', user: 'Normal user', owner: 'Store owner' };

function Stats() {
  const [stats, setStats] = useState(null);
  useEffect(() => { api.get('/admin/dashboard').then((r) => setStats(r.data)); }, []);
  const items = [
    ['Total users', stats?.totalUsers],
    ['Total stores', stats?.totalStores],
    ['Ratings submitted', stats?.totalRatings],
  ];
  return (
    <div className="stats">
      {items.map(([label, value]) => (
        <div className="stat panel" key={label}><strong>{value ?? '–'}</strong><span>{label}</span></div>
      ))}
    </div>
  );
}

// Shared list hook: filters (debounced) + server-side sort
function useList(url, initialFilters) {
  const [filters, setFilters] = useState(initialFilters);
  const [sort, setSort] = useState({ sortBy: 'name', order: 'asc' });
  const [rows, setRows] = useState([]);
  const [error, setError] = useState('');
  const debounced = useDebounced(filters);

  const load = useCallback(async () => {
    try {
      const { data } = await api.get(url, { params: { ...debounced, ...sort } });
      setRows(data);
      setError('');
    } catch (err) {
      setError(parseError(err).message);
    }
  }, [url, debounced, sort]);

  useEffect(() => { load(); }, [load]);
  return { filters, setFilters, sort, setSort, rows, error, reload: load };
}

function UsersPanel({ onChanged }) {
  const list = useList('/admin/users', { name: '', email: '', address: '', role: '' });
  const [adding, setAdding] = useState(false);
  const [selected, setSelected] = useState(null);
  const f = list.filters;
  const setF = (k) => (e) => list.setFilters({ ...f, [k]: e.target.value });

  const columns = [
    { key: 'name', label: 'Name', sortable: true },
    { key: 'email', label: 'Email', sortable: true },
    { key: 'address', label: 'Address', sortable: true },
    { key: 'role', label: 'Role', sortable: true, render: (r) => ROLE_LABEL[r.role] },
  ];

  return (
    <section className="panel">
      <div className="panel-head">
        <h2>Users</h2>
        <button className="btn" onClick={() => setAdding(!adding)}>{adding ? 'Close form' : 'Add user'}</button>
      </div>

      {adding && (
        <div className="subpanel">
          <UserForm withRole submitLabel="Create user" onSubmit={async (v) => { await api.post('/admin/users', v); list.reload(); onChanged(); setAdding(false); }} />
        </div>
      )}

      <div className="filters">
        <Field label="Name" value={f.name} onChange={setF('name')} />
        <Field label="Email" value={f.email} onChange={setF('email')} />
        <Field label="Address" value={f.address} onChange={setF('address')} />
        <Field label="Role" as="select" value={f.role} onChange={setF('role')}>
          <option value="">All roles</option>
          <option value="user">Normal user</option>
          <option value="owner">Store owner</option>
          <option value="admin">Admin</option>
        </Field>
      </div>

      {list.error && <p className="banner error">{list.error}</p>}
      <DataTable columns={columns} rows={list.rows} {...list.sort} onSort={(sortBy, order) => list.setSort({ sortBy, order })}
        onRowClick={(row) => api.get(`/admin/users/${row.id}`).then((r) => setSelected(r.data))} empty="No users match these filters." />

      {selected && (
        <div className="subpanel detail">
          <div className="panel-head">
            <h3>{selected.name}</h3>
            <button className="btn ghost" onClick={() => setSelected(null)}>Close</button>
          </div>
          <dl>
            <dt>Email</dt><dd>{selected.email}</dd>
            <dt>Address</dt><dd>{selected.address}</dd>
            <dt>Role</dt><dd>{ROLE_LABEL[selected.role]}</dd>
            {selected.role === 'owner' && (<><dt>Store rating</dt><dd>{selected.rating ?? 'No ratings yet'}</dd></>)}
          </dl>
        </div>
      )}
    </section>
  );
}

function StoreForm({ onCreated }) {
  const empty = { name: '', email: '', address: '', ownerId: '' };
  const [values, setValues] = useState(empty);
  const [owners, setOwners] = useState([]);
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');

  useEffect(() => { api.get('/admin/owners').then((r) => setOwners(r.data)); }, []);
  const set = (k) => (e) => setValues({ ...values, [k]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setFormError('');
    const found = validate(values, { name: rules.storeName, email: rules.email, address: rules.address });
    setErrors(found);
    if (Object.keys(found).length) return;
    try {
      await api.post('/admin/stores', { ...values, ownerId: values.ownerId ? Number(values.ownerId) : null });
      setValues(empty);
      api.get('/admin/owners').then((r) => setOwners(r.data));
      onCreated();
    } catch (err) {
      const p = parseError(err);
      setErrors(p.errors);
      setFormError(p.message);
    }
  };

  return (
    <form onSubmit={submit} className="form" noValidate>
      <Field label="Store name" value={values.name} onChange={set('name')} error={errors.name} />
      <Field label="Store email" type="email" value={values.email} onChange={set('email')} error={errors.email} />
      <Field label="Address" as="textarea" rows={3} value={values.address} onChange={set('address')} error={errors.address} />
      <Field label="Store owner (optional)" as="select" value={values.ownerId} onChange={set('ownerId')} error={errors.ownerId}>
        <option value="">No owner assigned</option>
        {owners.map((o) => <option key={o.id} value={o.id}>{o.name} ({o.email})</option>)}
      </Field>
      {formError && <p className="banner error">{formError}</p>}
      <button className="btn">Create store</button>
    </form>
  );
}

function StoresPanel({ onChanged }) {
  const list = useList('/admin/stores', { name: '', email: '', address: '' });
  const [adding, setAdding] = useState(false);
  const f = list.filters;
  const setF = (k) => (e) => list.setFilters({ ...f, [k]: e.target.value });

  const columns = [
    { key: 'name', label: 'Name', sortable: true },
    { key: 'email', label: 'Email', sortable: true },
    { key: 'address', label: 'Address', sortable: true },
    { key: 'rating', label: 'Rating', sortable: true },
  ];

  return (
    <section className="panel">
      <div className="panel-head">
        <h2>Stores</h2>
        <button className="btn" onClick={() => setAdding(!adding)}>{adding ? 'Close form' : 'Add store'}</button>
      </div>
      {adding && <div className="subpanel"><StoreForm onCreated={() => { list.reload(); onChanged(); setAdding(false); }} /></div>}
      <div className="filters">
        <Field label="Name" value={f.name} onChange={setF('name')} />
        <Field label="Email" value={f.email} onChange={setF('email')} />
        <Field label="Address" value={f.address} onChange={setF('address')} />
      </div>
      {list.error && <p className="banner error">{list.error}</p>}
      <DataTable columns={columns} rows={list.rows} {...list.sort} onSort={(sortBy, order) => list.setSort({ sortBy, order })} empty="No stores match these filters." />
    </section>
  );
}

export default function AdminDashboard() {
  const [tab, setTab] = useState('users');
  const [statsKey, setStatsKey] = useState(0);
  const refresh = () => setStatsKey((k) => k + 1);

  return (
    <>
      <Stats key={statsKey} />
      <div className="tabs" role="tablist">
        <button role="tab" aria-selected={tab === 'users'} onClick={() => setTab('users')}>Users</button>
        <button role="tab" aria-selected={tab === 'stores'} onClick={() => setTab('stores')}>Stores</button>
      </div>
      {tab === 'users' ? <UsersPanel onChanged={refresh} /> : <StoresPanel onChanged={refresh} />}
    </>
  );
}
