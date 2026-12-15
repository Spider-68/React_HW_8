// Готовий компонент «як з UI-бібліотеки»: немає звичайного <input>,
// лише value + onChange(число). Змінювати не потрібно.

interface StarRatingProps {
  value: number
  onChange: (value: number) => void
  onBlur?: () => void
  label?: string
}

export function StarRating({ value, onChange, onBlur, label = 'Оцінка' }: StarRatingProps) {
  return (
    <div role="radiogroup" aria-label={label} onBlur={onBlur} className="flex gap-1">
      {[1, 2, 3, 4, 5].map((n) => (
        <button
          key={n}
          type="button"
          role="radio"
          aria-checked={n === value}
          aria-label={`${n} з 5`}
          onClick={() => onChange(n)}
          className={'text-2xl leading-none ' + (n <= value ? 'text-amber-500' : 'text-slate-300')}
        >
          ★
        </button>
      ))}
    </div>
  )
}
