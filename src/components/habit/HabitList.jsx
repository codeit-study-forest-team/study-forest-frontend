import trashIcon from '../../assets/images/ic_trash.png'
import { cn } from '../../utils/cn'

export default function HabitList({ habits, onDelete, showDeleteButton = false, onToggle, selectedHabitIds = [], label = '등록된 습관' }) {
  const boxClassName = 'flex h-[54px] w-full shrink-0 items-center justify-center rounded-xl border border-line px-4 text-center'

  return (
    <ul aria-label={label} className={cn('mx-auto mb-4 w-[400px] space-y-3', showDeleteButton ? 'max-w-[calc(100%_-_120px)]' : 'max-w-full')}>
      {habits.map((habit) => (
        <li key={habit.id} className='relative flex items-center'>
          {onToggle ? (
            <button
              type='button'
              title={habit.title}
              aria-pressed={selectedHabitIds.includes(habit.id)}
              onClick={() => onToggle(habit.id)}
              className={cn(boxClassName, 'cursor-pointer', selectedHabitIds.includes(habit.id) ? 'bg-green text-white' : 'bg-gray-chip text-text-sub')}
            >
              <span className='truncate'>{habit.title}</span>
            </button>
          ) : (
            <span title={habit.title} className={cn(boxClassName, 'bg-gray-chip text-text-sub')}>
              <span className='truncate'><u>{habit.title}</u></span>
            </span>
          )}
          {showDeleteButton && (
            <button
              type='button'
              onClick={() => onDelete(habit.id)}
              aria-label={`${habit.title} 삭제`}
              className='absolute -right-15 flex size-12 shrink-0 cursor-pointer items-center justify-center rounded-full bg-pink-soft'
            >
              <img src={trashIcon} alt='' className='size-6 object-contain' />
            </button>
          )}
        </li>
      ))}
    </ul>
  )
}
