import { useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import api from '../api';
import { useAuth, homeFor } from '../auth.jsx';
import UserForm from '../components/UserForm.jsx';

export default function Signup() {
  const { user } = useAuth();
  const [done, setDone] = useState(false);
  if (user) return <Navigate to={homeFor(user.role)} replace />;

  return (
    <div className="auth-shell">
      <div className="auth-card wide">
        <h1>Create your account</h1>
        {done ? (
          <p className="banner ok">Account created. <Link to="/login">Log in</Link> to start rating stores.</p>
        ) : (
          <UserForm submitLabel="Sign up" onSubmit={async (v) => { await api.post('/auth/signup', v); setDone(true); }} />
        )}
        <p className="muted">Already registered? <Link to="/login">Log in</Link></p>
      </div>
    </div>
  );
}
