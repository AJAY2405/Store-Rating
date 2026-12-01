import { useState } from 'react';
import Field from './Field.jsx';
import { rules, validate } from '../validators';
import { parseError } from '../api';

// Used for public signup and for the admin "add user" form (withRole = true)
export default function UserForm({ onSubmit, submitLabel, withRole = false }) {
  const empty = { name: '', email: '', address: '', password: '', role: 'user' };
  const [values, setValues] = useState(empty);
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [busy, setBusy] = useState(false);

  const set = (k) => (e) => setValues((v) => ({ ...v, [k]: e.target.value }));

  const submit = async (e) => {
    e.preventDefault();
    setFormError('');
    const found = validate(values, { name: rules.name, email: rules.email, address: rules.address, password: rules.password });
    setErrors(found);
    if (Object.keys(found).length) return;
    setBusy(true);
    try {
      await onSubmit(values);
      setValues(empty);
    } catch (err) {
      const p = parseError(err);
      setErrors(p.errors);
      setFormError(p.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <form onSubmit={submit} className="form" noValidate>
      <Field label="Full name (20-60 characters)" value={values.name} onChange={set('name')} error={errors.name} />
      <Field label="Email" type="email" value={values.email} onChange={set('email')} error={errors.email} />
      <Field label="Address" as="textarea" rows={3} value={values.address} onChange={set('address')} error={errors.address} />
      <Field label="Password (8-16 characters, one capital, one symbol)" type="password" value={values.password} onChange={set('password')} error={errors.password} />
      {withRole && (
        <Field label="Role" as="select" value={values.role} onChange={set('role')}>
          <option value="user">Normal user</option>
          <option value="owner">Store owner</option>
          <option value="admin">Admin</option>
        </Field>
      )}
      {formError && <p className="banner error">{formError}</p>}
      <button className="btn" disabled={busy}>{busy ? 'Saving…' : submitLabel}</button>
    </form>
  );
}
