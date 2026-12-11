import { recentDays } from '../../utils/weekDates.js'
import { cn } from '../../utils/cn.js'
import PawIcon from './PawIcon.jsx'

const TONES = ['bg-stamp-0', 'bg-stamp-1', 'bg-stamp-2']
const BAND = 'bg-[#f1f7ee]' // 오늘 열 강조 띠

// 도장 상태
//  done  : 체크함 (지난 날·오늘)
//  miss  : 지난 날 미체크 (수정 불가)
//  today : 오늘 미체크
//  off   : 습관 활성 기간이 아닌 날 (추가하기 전·숨긴 뒤, 체크 불가)
const stateOf = (value, i, todayIdx) => {
  if (value === null) return 'off'
  if (value) return 'done'
  return i === todayIdx ? 'today' : 'miss'
}

function Stamp({ state, tone, interactive, title, onClick }) {
  if (state === 'off') {
    return (
      <span
        title={title}
        className="inline-block h-9.5 w-9.5 rounded-full border border-dashed border-[#d6d3c9]"
      />
    )
  }
  const base = 'inline-flex h-9.5 w-9.5 items-center justify-center rounded-full transition'
  const color = state === 'done' ? `${tone} text-white` : 'bg-stamp-empty text-text-sub'
  // 눌러서 체크할 수 있는 건 "오늘 칸"뿐이고, 상세 페이지에서는 interactive=false 라서 항상 보기 전용
  if (interactive) {
    return (
      <button
        type="button"
        title={title}
        onClick={onClick}
        className={cn(
          base,
          color,
          state === 'today' && 'ring-[2.5px] ring-inset ring-forest',
          'cursor-pointer hover:scale-110',
        )}
      >
        <PawIcon />
      </button>
    )
  }
  return (
    <span title={title} className={cn(base, color)}>
      <PawIcon />
    </span>
  )
}

// onToggleToday(habitId) 를 넘기면 오늘 칸만 눌러서 체크할 수 있다. 넘기지 않으면 보기 전용 (상세 페이지 기본)
// 최근 7일을 보여준다: 왼쪽이 6일 전, 맨 오른쪽이 오늘 (이전 기간 이동 없음)
export default function HabitTable({ habits, today, onToggleToday }) {
  const week = recentDays(today)
  const todayIdx = week.length - 1

  return (
    <section className="rounded-[18px] border border-line p-4 md:px-8 md:pt-7 md:pb-9">
      <h2 className="mb-5 text-xl font-extrabold">습관 기록표</h2>
      {habits.length === 0 ? (
        <p className="flex min-h-65 items-center justify-center text-center text-sm leading-7 text-muted">
          아직 습관이 없어요
          <br />
          오늘의 습관에서 습관을 생성해보세요
        </p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full min-w-180 border-separate border-spacing-0">
            <thead>
              <tr>
                <th className="w-60" />
                {week.map(({ label, dayName }, i) => {
                  const isToday = i === todayIdx
                  return (
                    <th
                      key={i}
                      className={cn(
                        'h-18 w-17 min-w-17 align-middle font-normal',
                        isToday && cn(BAND, 'rounded-t-[14px]'),
                      )}
                    >
                      <div className="flex flex-col items-center gap-0.5">
                        <span
                          className={cn(
                            'flex h-4 w-8.5 items-center justify-center rounded-full text-[10px] font-bold',
                            isToday && 'bg-forest text-white',
                          )}
                        >
                          {isToday ? '오늘' : ''}
                        </span>
                        <span
                          className={cn(
                            'text-sm',
                            isToday ? 'font-bold text-forest-text' : 'font-medium text-muted',
                          )}
                        >
                          {dayName}
                        </span>
                        <span
                          className={cn('text-xs', isToday ? 'text-forest-text' : 'text-[#b3b1aa]')}
                        >
                          {label}
                        </span>
                      </div>
                    </th>
                  )
                })}
              </tr>
            </thead>
            <tbody>
              {habits.map((h, row) => (
                <tr key={h.id}>
                  <td className="h-14 pr-5 text-right text-[15px] font-bold">{h.name}</td>
                  {h.days.map((value, i) => {
                    const isToday = i === todayIdx
                    const state = stateOf(value, i, todayIdx)
                    const title = `${h.name} · ${week[i].dayName} ${week[i].label}`
                    return (
                      <td
                        key={i}
                        className={cn(
                          'h-14 w-17 text-center',
                          isToday && BAND,
                          isToday && row === habits.length - 1 && 'rounded-b-[14px]',
                        )}
                      >
                        <Stamp
                          state={state}
                          tone={TONES[row % 3]}
                          title={title}
                          interactive={!!onToggleToday && isToday && state !== 'off'}
                          onClick={() => onToggleToday?.(h.id)}
                        />
                      </td>
                    )
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  )
}
