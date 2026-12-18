import './Sort.css'

import dropdown from '../../assets/ui/3f0e1c57b8ded5ab.svg'

interface SortProps<T extends string> {
  options: readonly { value: T; label: string }[]
  value: T
  onChange: (value: T) => void
  variant?: 'inline' | 'select'
  label?: string
}

export function Sort<T extends string>({
  options,
  value,
  onChange,
  variant = 'inline',
  label = '정렬',
}: SortProps<T>) {
  if (variant === 'select') {
    return (
      <div className="ui-sort-select">
        <select
          aria-label={label}
          value={value}
          onChange={(event) => {
            const selected = options.find(
              (option) => option.value === event.currentTarget.value,
            )
            if (selected) onChange(selected.value)
          }}
        >
          {options.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
        <img className="ui-icon" src={dropdown} alt="" />
      </div>
    )
  }

  return (
    <div className="ui-sort" role="group" aria-label={label}>
      {options.map((option) => (
        <button
          key={option.value}
          type="button"
          aria-pressed={value === option.value}
          onClick={() => onChange(option.value)}
        >
          {option.label}
        </button>
      ))}
    </div>
  )
}
