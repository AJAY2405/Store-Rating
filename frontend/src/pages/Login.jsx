import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { useAuth, homeFor } from '../auth.jsx';
import Field from '../components/Field.jsx';
import { rules, validate } from '../validators';
import { parseError } from '../api';

export default function Login() {
  const { user, login } = useAuth();
  const navigate = useNavigate();
  const [values, setValues] = useState({ email: '', password: '' });
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [busy, setBusy] = useState(false);

  if (user) return <Navigate to={homeFor(user.role)} replace />;

  const submit = async (e) => {
    e.preventDefault();
    setFormError('');
    const found = validate(values, { email: rules.email, password: rules.required });
    setErrors(found);
    if (Object.keys(found).length) return;
    setBusy(true);
    try {
      const u = await login(values.email, values.password);
      navigate(homeFor(u.role));
    } catch (err) {
      setFormError(parseError(err).message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="auth-shell">
      <div className="auth-card">
        <h1>Log in</h1>
        <p className="muted">One login for shoppers, store owners and administrators.</p>
        <form onSubmit={submit} className="form" noValidate>
          <Field label="Email" type="email" value={values.email} onChange={(e) => setValues({ ...values, email: e.target.value })} error={errors.email} />
          <Field label="Password" type="password" value={values.password} onChange={(e) => setValues({ ...values, password: e.target.value })} error={errors.password} />
          {formError && <p className="banner error">{formError}</p>}
          <button className="btn" disabled={busy}>{busy ? 'Logging in…' : 'Log in'}</button>
        </form>
        <p className="muted">New here? <Link to="/signup">Create an account</Link></p>
      </div>
    </div>
  );
}
