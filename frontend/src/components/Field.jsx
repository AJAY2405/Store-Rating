export default function Field({ label, error, as = 'input', children, ...props }) {
  const Tag = as;
  return (
    <label className="field">
      <span>{label}</span>
      <Tag aria-invalid={!!error} {...props}>{children}</Tag>
      {error && <small className="error">{error}</small>}
    </label>
  );
}
