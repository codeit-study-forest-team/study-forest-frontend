import { useEffect, useRef, useState } from 'react'

// 정렬 드롭다운 : 값은 GET /studies의 sort와 같다
const SORT_OPTIONS = [
  { value: 'recent', label: '최근 순' },
  { value: 'oldest', label: '오래된 순' },
  { value: 'points_desc', label: '많은 포인트 순' },
  { value: 'points_asc', label: '적은 포인트 순' },
]

export default function SortDropdown({ value, onChange }) {
  const [open, setOpen] = useState(false)
  const ref = useRef(null)
  const selected = SORT_OPTIONS.find((option) => option.value === value) ?? SORT_OPTIONS[0]

  // 열려 있을 때 바깥을 누르면 닫는다
  useEffect(() => {
    if (!open) return
    const handleMouseDown = (e) => {
      if (!ref.current.contains(e.target)) setOpen(false)
    }
    document.addEventListener('mousedown', handleMouseDown)
    return () => document.removeEventListener('mousedown', handleMouseDown)
  }, [open])

  const handleSelect = (nextValue) => {
    onChange(nextValue)
    setOpen(false)
  }

  return (
    <div
      ref={ref}
      onKeyDown={(e) => e.key === 'Escape' && setOpen(false)}
      className="relative self-end md:self-auto"
    >
      <button
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => setOpen(!open)}
        className="flex h-[42px] w-[180px] items-center justify-between rounded-[15px] border border-line bg-white px-5 text-text-sub"
      >
        {selected.label}
        <svg viewBox="0 0 10 6" aria-hidden="true" className="w-2.5 fill-text-sub">
          <path d="M0 0h10L5 6Z" />
        </svg>
      </button>

      {open && (
        <ul
          role="listbox"
          className="absolute right-0 z-10 mt-2 w-[180px] overflow-hidden rounded-[15px] border border-line bg-white"
        >
          {SORT_OPTIONS.map((option) => (
            <li
              key={option.value}
              role="option"
              aria-selected={option.value === value}
              className="border-b border-line last:border-b-0"
            >
              <button
                type="button"
                onClick={() => handleSelect(option.value)}
                className="h-[42px] w-full text-text hover:bg-gray-chip"
              >
                {option.label}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
