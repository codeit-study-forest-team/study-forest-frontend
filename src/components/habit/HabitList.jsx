import trashIcon from '../../assets/images/ic_trash.png'
import { cn } from '../../utils/cn'

export default function HabitList({
  habits,
  onDelete,
  onEdit,
  showDeleteButton = false,
  onToggle,
  busy = false,
  label = '등록된 습관',
}) {
  const boxClassName =
    'flex h-[54px] w-full shrink-0 items-center justify-center rounded-xl border border-line px-4 text-center disabled:cursor-wait disabled:opacity-60'

  return (
    <ul
      aria-label={label}
      aria-busy={busy}
      className={cn(
        'mx-auto mb-4 w-[400px] space-y-3',
        showDeleteButton ? 'max-w-[calc(100%_-_120px)]' : 'max-w-full',
      )}
    >
      {habits.map((habit) => (
        <li key={habit.id} className="relative flex items-center">
          {onToggle ? (
            <button
              type="button"
              role="checkbox"
              title={habit.name}
              aria-label={habit.name}
              aria-checked={habit.checked}
              disabled={busy}
              onClick={() => onToggle(habit)}
              className={cn(
                boxClassName,
                'cursor-pointer',
                habit.checked ? 'bg-green text-white' : 'bg-gray-chip text-text-sub',
              )}
            >
              <span className="truncate">{habit.name}</span>
            </button>
          ) : (
            <button
              type="button"
              title="이름 수정"
              aria-label={`${habit.name} 이름 수정`}
              disabled={busy}
              onClick={() => onEdit(habit)}
              className={cn(boxClassName, 'cursor-pointer bg-gray-chip text-text-sub')}
            >
              <span className="truncate underline">{habit.name}</span>
            </button>
          )}
          {showDeleteButton && (
            <button
              type="button"
              title="오늘부터 습관 숨기기"
              onClick={() => onDelete(habit.id)}
              aria-label={`${habit.name} 숨기기`}
              disabled={busy}
              className="absolute -right-15 flex size-12 shrink-0 cursor-pointer items-center justify-center rounded-full bg-pink-soft disabled:cursor-wait disabled:opacity-60"
            >
              <img src={trashIcon} alt="" className="size-6 object-contain" />
            </button>
          )}
        </li>
      ))}
    </ul>
  )
}
