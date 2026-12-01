import { useState } from 'react';
import api, { parseError } from '../api';
import Field from '../components/Field.jsx';
import { rules, validate } from '../validators';

export default function ChangePassword() {
  const [values, setValues] = useState({ currentPassword: '', newPassword: '' });
  const [errors, setErrors] = useState({});
  const [msg, setMsg] = useState({ type: '', text: '' });
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setMsg({ type: '', text: '' });
    const found = validate({ currentPassword: values.currentPassword, newPassword: values.newPassword },
      { currentPassword: rules.required, newPassword: rules.password });
    setErrors(found);
    if (Object.keys(found).length) return;
    setBusy(true);
    try {
      await api.put('/auth/password', values);
      setValues({ currentPassword: '', newPassword: '' });
      setMsg({ type: 'ok', text: 'Password updated.' });
    } catch (err) {
      const p = parseError(err);
      setErrors(p.errors);
      setMsg({ type: 'error', text: p.message });
    } finally {
      setBusy(false);
    }
  };

  return (
    <section className="panel narrow">
      <h2>Change password</h2>
      <form onSubmit={submit} className="form" noValidate>
        <Field label="Current password" type="password" value={values.currentPassword} onChange={(e) => setValues({ ...values, currentPassword: e.target.value })} error={errors.currentPassword} />
        <Field label="New password (8-16 characters, one capital, one symbol)" type="password" value={values.newPassword} onChange={(e) => setValues({ ...values, newPassword: e.target.value })} error={errors.newPassword} />
        {msg.text && <p className={`banner ${msg.type}`}>{msg.text}</p>}
        <button className="btn" disabled={busy}>Update password</button>
      </form>
    </section>
  );
}
