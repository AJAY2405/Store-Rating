// Mirrors the backend rules. Each returns an error string or ''.
export const rules = {
  name: (v) => (v.trim().length < 20 ? 'Name must be at least 20 characters' : v.trim().length > 60 ? 'Name must be at most 60 characters' : ''),
  storeName: (v) => (!v.trim() ? 'Store name is required' : v.trim().length > 60 ? 'Store name must be at most 60 characters' : ''),
  email: (v) => (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim()) ? '' : 'Enter a valid email'),
  address: (v) => (!v.trim() ? 'Address is required' : v.length > 400 ? 'Address must be at most 400 characters' : ''),
  password: (v) =>
    v.length < 8 || v.length > 16
      ? 'Password must be 8-16 characters'
      : !/[A-Z]/.test(v)
      ? 'Password needs at least one uppercase letter'
      : !/[^A-Za-z0-9]/.test(v)
      ? 'Password needs at least one special character'
      : '',
  required: (v) => (v ? '' : 'This field is required'),
};

export function validate(values, schema) {
  const errors = {};
  Object.entries(schema).forEach(([field, rule]) => {
    const msg = rule(values[field] ?? '');
    if (msg) errors[field] = msg;
  });
  return errors;
}
