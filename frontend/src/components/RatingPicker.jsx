export default function RatingPicker({ value, onChange, disabled }) {
  return (
    <div className="rating-picker" role="group" aria-label="Your rating">
      {[1, 2, 3, 4, 5].map((n) => (
        <button
          key={n}
          type="button"
          disabled={disabled}
          className={n === value ? 'on' : ''}
          aria-pressed={n === value}
          aria-label={`${n} out of 5`}
          onClick={() => onChange(n)}
        >
          {n}
        </button>
      ))}
    </div>
  );
}
