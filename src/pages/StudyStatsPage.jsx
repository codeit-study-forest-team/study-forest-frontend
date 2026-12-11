import { useEffect, useId, useState } from 'react'
import { generatePath, Link, useNavigate, useParams } from 'react-router-dom'
import PasswordModal from '../components/study/PasswordModal'
import { clearStudyPassword, getStudyPassword, saveStudyPassword } from '../utils/studyPassword'
import { getStudyStats } from '../api/stats'
import { ROUTES } from '../constants/routes'
import { cn } from '../utils/cn'

const days = ['월', '화', '수', '목', '금', '토', '일']
const signedNumber = new Intl.NumberFormat('ko-KR', { signDisplay: 'always' })

function buildSummary(
  { totalPoints, earnedPoints, focusSeconds, focusCount, habits, streak },
  isCurrentWeek,
) {
  const minutes = Math.floor(focusSeconds / 60)
  return [
    [
      '누적 포인트',
      `${totalPoints}P`,
      `주간 ${signedNumber.format(earnedPoints)}P`,
      'bg-green-soft text-green-dark',
    ],
    [
      isCurrentWeek ? '이번 주 집중' : '선택한 주 집중',
      minutes < 60 ? `${minutes}분` : `${Math.floor(minutes / 60)}시간 ${minutes % 60}분`,
      `${focusCount}회 완료 · 하루 평균 ${Math.round(focusSeconds / 420)}분`,
      'bg-yellow-soft text-yellow-dark',
    ],
    [
      '습관 달성률',
      `${habits.rate}%`,
      `체크 ${habits.completed} / ${habits.scheduled}`,
      'bg-blue-soft text-blue-dark',
    ],
    ['연속 달성', `${streak}일`, '모든 습관을 체크한 날 기준', 'bg-pink-soft text-pink-dark'],
  ]
}
const panel = 'rounded-2xl border border-gray-chip p-4 md:p-6'
const navigation =
  'inline-flex h-[38px] w-[127px] items-center justify-center gap-2 rounded-[15px] border border-line bg-white text-[13px] font-bold hover:bg-bg'

function NavigationChevron() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 12 12"
      className="size-3 shrink-0 text-text-sub"
      fill="none"
    >
      <path
        d="m4 2 4 4-4 4"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}
const weekButton =
  'grid size-8 shrink-0 place-items-center rounded-full border border-line text-text-sub enabled:hover:bg-bg disabled:border-gray-chip disabled:text-line sm:size-10'
const weekdayFormat = new Intl.DateTimeFormat('ko-KR', { weekday: 'short', timeZone: 'UTC' })
const seoulWeekdayFormat = new Intl.DateTimeFormat('ko-KR', {
  weekday: 'short',
  timeZone: 'Asia/Seoul',
})

const seoulDateFormat = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Asia/Seoul' })

function addDays(date, daysToAdd) {
  const result = new Date(date)
  result.setUTCDate(result.getUTCDate() + daysToAdd)
  return result
}

function getWeekStart(date) {
  return addDays(date, -((date.getUTCDay() + 6) % 7))
}

function weekLabel(start) {
  const end = addDays(start, 6)
  const formatDate = (date) =>
    `${date.toISOString().slice(5, 10).replace('-', '.')} (${weekdayFormat.format(date)})`

  const endYear = start.getUTCFullYear() === end.getUTCFullYear() ? '' : `${end.getUTCFullYear()}.`
  return `${start.getUTCFullYear()}.${formatDate(start)} ~ ${endYear}${formatDate(end)}`
}

function WeekCalendar({ selectedDate, today, onSelect }) {
  const [month, setMonth] = useState(() => new Date(`${selectedDate.slice(0, 7)}-01`))
  const gridStart = getWeekStart(month)
  const monthLabel = `${month.getUTCFullYear()}년 ${month.getUTCMonth() + 1}월`

  function moveMonth(direction) {
    setMonth(
      (current) =>
        new Date(Date.UTC(current.getUTCFullYear(), current.getUTCMonth() + direction, 1)),
    )
  }

  return (
    <div
      id="week-calendar"
      role="group"
      aria-label="월간 달력"
      className="absolute top-full left-0 z-20 mt-2 w-60 rounded-xl border border-line bg-white p-3 shadow-lg"
    >
      <div className="flex items-center justify-between">
        <button
          type="button"
          className={weekButton}
          aria-label="이전 달"
          onClick={() => moveMonth(-1)}
        >
          ‹
        </button>
        <p aria-live="polite" className="font-bold">
          {monthLabel}
        </p>
        <button
          type="button"
          className={weekButton}
          aria-label="다음 달"
          disabled={month.toISOString().slice(0, 7) >= today.slice(0, 7)}
          onClick={() => moveMonth(1)}
        >
          ›
        </button>
      </div>
      <div className="mt-2 grid grid-cols-7 text-center text-xs">
        {days.map((day) => (
          <span key={day} className="py-1.5 text-text-sub">
            {day}
          </span>
        ))}
        {Array.from({ length: 42 }, (_, index) => {
          const date = addDays(gridStart, index)
          const key = date.toISOString().slice(0, 10)
          const isSelected = key === selectedDate
          return (
            <button
              key={key}
              type="button"
              aria-label={key}
              aria-current={key === today ? 'date' : undefined}
              aria-pressed={isSelected}
              disabled={key > today}
              onClick={() => onSelect(key)}
              className={cn(
                'aspect-square rounded-md enabled:cursor-pointer enabled:hover:bg-green-soft disabled:text-line',
                date.getUTCMonth() !== month.getUTCMonth() && 'text-text-sub',
                isSelected && 'bg-green-soft font-bold text-green-dark',
                key === today && 'ring-1 ring-inset ring-green-dark',
              )}
            >
              {date.getUTCDate()}
            </button>
          )
        })}
      </div>
    </div>
  )
}

function FocusChart({ focusByDay, focusSeconds, focusCount, peakFocusDay }) {
  const focusMinutes = Math.floor(focusSeconds / 60)
  const [selectedDay, setSelectedDay] = useState(peakFocusDay.day)

  return (
    <section className={cn(panel, 'flex flex-col')}>
      <div className="flex items-start justify-between gap-2">
        <span>
          <h2 className="font-bold md:text-xl">요일별 집중 시간</h2>
          <p className="mt-1 text-sm text-text-sub">
            총 {focusMinutes}분 · {focusCount}회 집중
          </p>
        </span>
        <p className="shrink-0 text-xs text-text-sub">단위: 분</p>
      </div>
      <ol className="mt-5 grid grid-cols-7 text-center text-xs sm:text-sm">
        {focusByDay.map(({ day, minutes }) => (
          <li key={day}>
            <button
              type="button"
              className="block w-full cursor-pointer rounded-md focus-visible:outline-2 focus-visible:outline-yellow-dark"
              aria-label={`${day}요일 ${minutes}분`}
              aria-pressed={day === selectedDay}
              onClick={() => setSelectedDay(day)}
            >
              <span
                aria-hidden="true"
                className="flex h-40 flex-col items-center justify-end border-b border-line sm:h-48"
              >
                <span
                  className={cn(
                    'mb-1 text-text-sub',
                    day === selectedDay && minutes > 0 && 'font-bold text-yellow-dark',
                  )}
                >
                  {minutes}
                </span>
                <span
                  className={cn(
                    'w-1/2 max-w-9 rounded-t-md',
                    minutes === 0
                      ? 'bg-gray-chip'
                      : day === selectedDay
                        ? 'bg-yellow-dark'
                        : 'bg-[color-mix(in_srgb,var(--color-yellow-dark)_45%,var(--color-yellow-soft))]',
                  )}
                  style={{
                    height: minutes === 0 ? '4px' : `${(minutes / peakFocusDay.minutes) * 82}%`,
                  }}
                />
              </span>
              <span
                aria-hidden="true"
                className={cn(
                  'mt-2 block text-text-sub',
                  day === selectedDay && 'font-bold text-text',
                )}
              >
                {day}
              </span>
            </button>
          </li>
        ))}
      </ol>
      <p className="mt-5 rounded-xl bg-yellow-soft px-3 py-2 text-sm font-medium text-yellow-dark">
        {peakFocusDay.minutes > 0
          ? `가장 오래 집중한 날 · ${peakFocusDay.day}요일 ${peakFocusDay.minutes}분`
          : '선택한 주의 집중 기록이 없습니다.'}
      </p>
    </section>
  )
}

function HabitCompletionChart({ completion, isCurrentWeek }) {
  const [today, setToday] = useState(() => seoulWeekdayFormat.format(new Date()))
  const [chosenDay, setChosenDay] = useState(null)
  const selectedDay = chosenDay ?? (isCurrentWeek ? today : null)
  const completedDays = days.filter((_, index) => completion[index] === 100)

  useEffect(() => {
    const timer = window.setInterval(() => setToday(seoulWeekdayFormat.format(new Date())), 60_000)
    return () => window.clearInterval(timer)
  }, [])

  return (
    <section className={cn(panel, 'flex flex-col')}>
      <div className="flex items-start justify-between gap-2">
        <span>
          <h2 className="font-bold md:text-xl">요일별 습관 달성률</h2>
          <p className="mt-1 text-sm text-text-sub">
            {isCurrentWeek ? `오늘(${today})은 아직 진행 중이에요` : '선택한 주의 기록이에요'}
          </p>
        </span>
        <p className="shrink-0 text-xs text-text-sub">단위: %</p>
      </div>
      <ol className="mt-5 grid grid-cols-7 text-center text-xs sm:text-sm">
        {days.map((day, index) => (
          <li key={day}>
            <button
              type="button"
              className="block w-full cursor-pointer rounded-md focus-visible:outline-2 focus-visible:outline-green-dark"
              aria-current={isCurrentWeek && day === today ? 'date' : undefined}
              aria-label={`${day}요일 ${completion[index]}%`}
              aria-pressed={day === selectedDay}
              onClick={() => setChosenDay(day)}
            >
              <span
                aria-hidden="true"
                className="flex h-40 flex-col items-center justify-end border-b border-line sm:h-48"
              >
                <span
                  className={cn(
                    'mb-1 text-text-sub',
                    day === selectedDay && 'font-bold text-green-dark',
                  )}
                >
                  {completion[index]}
                </span>
                <span
                  className={cn(
                    'w-1/2 max-w-9 rounded-t-md',
                    day === selectedDay ? 'bg-green-dark' : 'bg-green',
                  )}
                  style={{ height: `${completion[index] * 0.82}%` }}
                />
              </span>
              <span
                aria-hidden="true"
                className={cn(
                  'mt-2 block text-text-sub',
                  day === selectedDay && 'font-bold text-text',
                )}
              >
                {day}
              </span>
            </button>
          </li>
        ))}
      </ol>
      <p className="mt-5 rounded-xl bg-green-soft px-3 py-2 text-sm font-medium text-green-dark">
        100% 달성한 날 · {completedDays.map((day) => `${day}요일`).join(', ') || '없음'}
      </p>
    </section>
  )
}

function PointsChart({ weekStart, points, weekStartPoints, totalPoints }) {
  const formattedPointsChange = signedNumber.format(totalPoints - weekStartPoints)
  const gradientId = useId()
  const minimum = Math.min(weekStartPoints, ...points)
  const maximum = Math.max(weekStartPoints, ...points)
  const tickStep = Math.max(10, Math.ceil((maximum - minimum) / 30) * 10)
  const lowerBound = Math.floor(minimum / tickStep) * tickStep
  const upperBound = Math.max(lowerBound + tickStep, Math.ceil(maximum / tickStep) * tickStep)
  const top = 22
  const bottom = 140
  const left = 40
  const right = 478
  const getY = (value) =>
    bottom - ((value - lowerBound) / (upperBound - lowerBound)) * (bottom - top)
  const ticks = Array.from(
    { length: (upperBound - lowerBound) / tickStep + 1 },
    (_, index) => lowerBound + index * tickStep,
  )
  const chartPoints = points.map((value, index) => [
    left + (index * (right - left)) / (points.length - 1),
    getY(value),
  ])
  const coordinates = chartPoints.map((point) => point.join(',')).join(' ')

  return (
    <section className={panel}>
      <div className="flex items-center justify-between gap-2">
        <h2 className="font-bold md:text-xl">포인트 변화</h2>
        <span className="text-sm font-bold text-green-dark md:text-base">누적 {totalPoints}P</span>
      </div>
      <p className="mt-1 text-sm text-text-sub">집중을 완료할 때마다 포인트가 쌓여요</p>
      <svg
        viewBox="0 0 500 166"
        className="mt-5 w-full text-green-dark xl:mt-[15px]"
        role="img"
        aria-label={`일별 누적 포인트 ${points.join(', ')}`}
      >
        <defs>
          <linearGradient
            id={gradientId}
            gradientUnits="userSpaceOnUse"
            x1="0"
            x2="0"
            y1={getY(maximum)}
            y2={bottom}
          >
            <stop offset="0%" stopColor="var(--color-green)" stopOpacity="0.38" />
            <stop offset="100%" stopColor="var(--color-green)" stopOpacity="0" />
          </linearGradient>
        </defs>
        {ticks.map((tick) => (
          <g key={tick}>
            <text
              x={left - 10}
              y={getY(tick)}
              dominantBaseline="middle"
              textAnchor="end"
              fontSize="10"
              className="fill-text-sub"
            >
              {tick}P
            </text>
            <line
              x1={left - 5}
              x2={right + 4}
              y1={getY(tick)}
              y2={getY(tick)}
              className="stroke-gray-chip"
            />
          </g>
        ))}
        <polygon
          points={`${left},${bottom} ${coordinates} ${right},${bottom}`}
          fill={`url(#${gradientId})`}
        />
        <polyline
          points={coordinates}
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinejoin="round"
        />
        {chartPoints.map(([x, y], index) => (
          <g key={days[index]} textAnchor="middle" fontSize="10">
            <circle
              cx={x}
              cy={y}
              r={index === points.length - 1 ? 4 : 3}
              className={
                index === points.length - 1
                  ? 'fill-green-dark stroke-white'
                  : 'fill-white stroke-green-dark'
              }
              strokeWidth="1.5"
            />
            <text x={x} y={y - 9} fill="currentColor" fontWeight="700">
              {points[index]}
            </text>
            <text
              x={x}
              y="157"
              className={index === points.length - 1 ? 'fill-text font-bold' : 'fill-text-sub'}
            >
              {addDays(weekStart, index).toISOString().slice(5, 10).replace('-', '.')}
            </text>
          </g>
        ))}
      </svg>
      <p className="mt-2 text-sm text-text-sub">
        주 시작 {weekStartPoints}P → 주 종료 {totalPoints}P ({formattedPointsChange}P)
      </p>
    </section>
  )
}

export default function StudyStatsPage() {
  const { studyId } = useParams()
  return <StatsAccess key={studyId} studyId={studyId} />
}

function StatsAccess({ studyId }) {
  const navigate = useNavigate()
  const [verified, setVerified] = useState(() => Boolean(getStudyPassword(studyId)))

  if (!verified) {
    return (
      <PasswordModal
        open
        title="스터디 통계"
        mode="stats"
        studyId={studyId}
        onClose={() => navigate(generatePath(ROUTES.STUDY_DETAIL, { studyId }), { replace: true })}
        onVerified={(password) => {
          saveStudyPassword(studyId, password)
          setVerified(true)
        }}
      />
    )
  }

  return <StudyStatsContent studyId={studyId} onUnauthorized={setVerified} />
}

function StudyStatsContent({ studyId, onUnauthorized }) {
  const [today] = useState(() => seoulDateFormat.format(new Date()))
  const [selectedDate, setSelectedDate] = useState(today)
  const [calendarOpen, setCalendarOpen] = useState(false)
  const weekStart = getWeekStart(new Date(selectedDate))
  const currentWeekStart = getWeekStart(new Date(today))
  const isCurrentWeek = weekStart.getTime() === currentWeekStart.getTime()

  function moveWeek(direction) {
    const target = addDays(new Date(selectedDate), direction * 7)
      .toISOString()
      .slice(0, 10)
    setSelectedDate(target > today ? today : target)
  }
  const [request, setRequest] = useState(null)
  const [attempt, setAttempt] = useState(0)
  const requestKey = `${studyId}:${selectedDate}:${attempt}`

  useEffect(() => {
    const controller = new AbortController()
    getStudyStats(studyId, selectedDate, controller.signal)
      .then((data) => {
        if (!controller.signal.aborted) setRequest({ key: requestKey, data })
      })
      .catch((error) => {
        if (controller.signal.aborted) return
        if (error.response?.status === 401) {
          clearStudyPassword(studyId)
          onUnauthorized(false)
          return
        }
        setRequest({ key: requestKey, error: error.message })
      })
    return () => controller.abort()
  }, [studyId, selectedDate, requestKey, onUnauthorized])

  const currentRequest = request?.key === requestKey ? request : null
  const stats = currentRequest?.data
  const studyName = stats?.study.name
  const focusByDay =
    stats?.days.map((entry, index) => ({
      day: days[index],
      minutes: Math.round(entry.focusSeconds / 6) / 10,
      count: entry.focusCount,
    })) ?? []
  const peakFocusDay = focusByDay.reduce((peak, day) => (day.minutes > peak.minutes ? day : peak), {
    minutes: 0,
  })
  const daysWithoutFocus = focusByDay
    .filter(({ count }, index) => count === 0 && stats.days[index].date <= today)
    .map(({ day }) => day)
  const habits = stats?.habits ?? []
  const highestHabitRate = Math.max(0, ...habits.map(({ rate }) => rate))
  const summary = stats ? buildSummary(stats.summary, isCurrentWeek) : []
  const monthly = stats?.monthlyHabits
  const currentMonth = monthly ? Number(monthly.month.slice(5, 7)) : null
  const monthlyHabitChange = monthly ? monthly.rate - monthly.previousRate : 0
  const hasRecords =
    stats &&
    (stats.summary.focusCount > 0 ||
      habits.length > 0 ||
      monthly.scheduled > 0 ||
      stats.summary.totalPoints > 0)
  const studyDetailPath = generatePath(ROUTES.STUDY_DETAIL, { studyId })

  return (
    <>
      <article
        data-study-stats=""
        className="mx-auto flex max-w-[1200px] flex-col rounded-2xl bg-white p-4 md:p-8 lg:min-h-[1638px] xl:p-10"
      >
        <header className="flex flex-col gap-4 lg:flex-row lg:justify-between">
          <div>
            <nav
              aria-label="현재 위치"
              className="flex items-center gap-2 text-sm text-text-sub md:text-base"
            >
              <Link className="hover:underline" to={studyDetailPath}>
                {studyName ?? '스터디 상세'}
              </Link>
              <span aria-hidden="true">/</span>
              <span aria-current="page" className="font-semibold text-green-dark">
                스터디 통계
              </span>
            </nav>
            <h1 className="mt-1 text-2xl font-extrabold md:text-3xl">
              {studyName ? `${studyName} 통계` : '스터디 통계'}
            </h1>
          </div>
          <nav aria-label="스터디 메뉴" className="flex flex-wrap items-start gap-2">
            <Link className={navigation} to={generatePath(ROUTES.HABIT, { studyId })}>
              오늘의 습관 <NavigationChevron />
            </Link>
            <Link className={navigation} to={generatePath(ROUTES.FOCUS, { studyId })}>
              오늘의 집중 <NavigationChevron />
            </Link>
            <Link className={navigation} to={studyDetailPath}>
              스터디 상세 <NavigationChevron />
            </Link>
          </nav>
        </header>

        <div className="mt-4 flex flex-wrap items-center gap-2 sm:gap-2.5 xl:mt-1.5">
          <button
            type="button"
            className={weekButton}
            aria-label="이전 주"
            onClick={() => moveWeek(-1)}
          >
            <span aria-hidden="true" className="size-2 rotate-45 border-b-2 border-l-2" />
          </button>
          <div
            className="relative"
            onBlur={(event) => {
              if (!event.currentTarget.contains(event.relatedTarget)) setCalendarOpen(false)
            }}
            onKeyDown={(event) => {
              if (event.key === 'Escape' && calendarOpen) {
                event.currentTarget.querySelector('button').focus()
                setCalendarOpen(false)
              }
            }}
          >
            <button
              type="button"
              aria-expanded={calendarOpen}
              aria-controls={calendarOpen ? 'week-calendar' : undefined}
              onClick={() => setCalendarOpen((open) => !open)}
              className="inline-flex min-h-8 cursor-pointer items-center rounded-full border border-line px-2.5 text-xs font-semibold whitespace-nowrap hover:bg-bg sm:min-h-10 sm:px-4 sm:text-base"
            >
              {weekLabel(weekStart)}
            </button>
            {calendarOpen && (
              <WeekCalendar
                selectedDate={selectedDate}
                today={today}
                onSelect={(date) => {
                  setSelectedDate(date)
                  setCalendarOpen(false)
                }}
              />
            )}
          </div>
          <button
            type="button"
            className={weekButton}
            aria-label="다음 주"
            disabled={isCurrentWeek}
            onClick={() => moveWeek(1)}
          >
            <span aria-hidden="true" className="size-2 rotate-45 border-t-2 border-r-2" />
          </button>
          {isCurrentWeek && (
            <span className="rounded-full bg-green-soft px-3 py-1 text-xs font-bold whitespace-nowrap text-green-dark sm:text-base">
              이번주
            </span>
          )}
        </div>

        {hasRecords ? (
          <div className="mt-6 flex flex-col gap-5 xl:mt-8 xl:gap-8">
            <dl className="grid grid-cols-2 gap-3 lg:grid-cols-4 xl:min-h-[126px] xl:gap-4">
              {summary.map(([label, value, description, color]) => (
                <div key={label} className={cn('rounded-2xl p-3 sm:p-5', color)}>
                  <dt className="flex items-center gap-1.5 text-xs font-semibold">
                    <span aria-hidden="true" className="size-2 shrink-0 rounded-full bg-current" />
                    {label}
                  </dt>
                  <dd className="mt-1.5 text-lg leading-tight font-extrabold sm:text-[28px]">
                    {value}
                  </dd>
                  <dd className="mt-1.5 text-[10px] sm:text-xs">{description}</dd>
                </div>
              ))}
            </dl>
            <div className="grid gap-4 lg:grid-cols-2 xl:min-h-[407px] xl:gap-6">
              <FocusChart
                key={requestKey}
                focusByDay={focusByDay}
                focusSeconds={stats.summary.focusSeconds}
                focusCount={stats.summary.focusCount}
                peakFocusDay={peakFocusDay}
              />
              <HabitCompletionChart
                key={requestKey}
                completion={stats.days.map((day) => day.habits.rate)}
                isCurrentWeek={isCurrentWeek}
              />
            </div>
            <div className="grid gap-4 lg:grid-cols-[2.2fr_1fr] xl:min-h-[379px] xl:gap-6">
              <PointsChart
                weekStart={weekStart}
                points={stats.days.map((day) => day.cumulativePoints)}
                weekStartPoints={stats.points.startingPoints}
                totalPoints={stats.points.endingPoints}
              />
              <section className="rounded-2xl bg-green-soft p-5 text-green-dark md:p-6">
                <h2 className="text-[17px] font-bold md:text-[19px]">
                  {currentMonth}월 습관 달성률
                </h2>
                <p className="mt-2 text-[13px]">{currentMonth}월 습관 기록</p>
                <div className="@container mt-4">
                  <div className="flex items-baseline gap-2 whitespace-nowrap">
                    <p className="text-[clamp(2.25rem,25cqw,3.75rem)] leading-none font-extrabold">
                      {monthly.rate}%
                    </p>
                    <p className="text-[13px] font-bold text-black">
                      {monthly.scheduled}회 중 {monthly.completed}회
                    </p>
                  </div>
                </div>
                <progress
                  aria-label={`${currentMonth}월 습관 달성률`}
                  value={monthly.rate}
                  max={100}
                  className="mt-4 block h-2.5 w-full appearance-none overflow-hidden rounded-full bg-white [&::-moz-progress-bar]:rounded-full [&::-moz-progress-bar]:bg-green [&::-webkit-progress-bar]:bg-white [&::-webkit-progress-value]:rounded-full [&::-webkit-progress-value]:bg-green"
                />
                <p className="mt-3 text-[13px] font-semibold">
                  {monthlyHabitChange === 0
                    ? '지난달과 달성률이 같아요'
                    : `지난달보다 ${Math.abs(monthlyHabitChange)}%p ${monthlyHabitChange > 0 ? '올랐어요 ↑' : '내려갔어요 ↓'}`}
                </p>
                <p className="mt-2 text-[13px] text-text-sub">
                  작은 습관이 단단한 일상이 되고 있어요.
                </p>
              </section>
            </div>
            <section className={cn(panel, 'xl:min-h-[287px]')}>
              <h2 className="font-bold md:text-xl">습관별 달성률</h2>
              <p className="mt-1 text-sm text-text-sub">선택한 주의 날짜만 계산해요</p>
              <ul className="mt-5 space-y-4 xl:space-y-[15px]">
                {habits.map(
                  ({ id, name, completed, scheduled: total, rate, activeFrom, inactiveFrom }) => {
                    const { startDate, endDate } = stats.week
                    const changes = [
                      [activeFrom, '추가'],
                      [inactiveFrom, '삭제'],
                    ]
                      .filter(([date]) => date && date >= startDate && date <= endDate)
                      .map(
                        ([date, label]) => `${weekdayFormat.format(new Date(date))}요일 ${label}`,
                      )
                    const change = changes.join(' · ')
                    return (
                      <li
                        key={id}
                        className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 gap-y-2 text-sm md:grid-cols-[minmax(0,1fr)_2.2fr_2.5rem]"
                      >
                        <div
                          className={cn(
                            'flex flex-wrap items-center gap-x-2 gap-y-1 font-medium',
                            completed === 0 && 'text-text-sub',
                          )}
                        >
                          <span>{name}</span>
                          {change && (
                            <span className="rounded-full border border-line px-2 py-0.5 text-xs font-normal whitespace-nowrap text-text-sub">
                              {change}
                            </span>
                          )}
                        </div>
                        <progress
                          aria-label={name}
                          value={completed}
                          max={total}
                          className={cn(
                            'col-span-2 row-start-2 h-2.5 w-full appearance-none overflow-hidden rounded-full bg-gray-chip md:col-span-1 md:col-start-2 md:row-start-1',
                            '[&::-moz-progress-bar]:rounded-full [&::-webkit-progress-bar]:bg-gray-chip [&::-webkit-progress-value]:rounded-full',
                            rate === highestHabitRate
                              ? '[&::-moz-progress-bar]:bg-green-dark [&::-webkit-progress-value]:bg-green-dark'
                              : '[&::-moz-progress-bar]:bg-green [&::-webkit-progress-value]:bg-green',
                          )}
                        />
                        <span
                          className={cn(
                            'text-right font-semibold tabular-nums',
                            completed === 0 ? 'text-text-sub' : 'text-green-dark',
                          )}
                        >
                          {completed}/{total}
                        </span>
                      </li>
                    )
                  },
                )}
              </ul>
            </section>
            <aside className="flex flex-col justify-between gap-3.5 rounded-2xl bg-yellow-soft px-4 py-5 max-sm:min-h-[218px] sm:flex-row sm:items-center sm:gap-3 sm:p-4 md:px-5 xl:min-h-[88px] xl:px-6">
              <div className="flex flex-col items-start gap-3 sm:flex-row sm:items-center">
                <span className="grid size-11 shrink-0 place-items-center rounded-full bg-white text-yellow-dark sm:size-10">
                  <svg
                    aria-hidden="true"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="size-5"
                  >
                    <path d="M9 18h6m-5 3h4m-5-6c0-2-3-3-3-6a6 6 0 0 1 12 0c0 3-3 4-3 6v1H9z" />
                  </svg>
                </span>
                <div>
                  <p className="text-base font-bold sm:text-sm">
                    {peakFocusDay.minutes > 0
                      ? `선택한 주에는 ${peakFocusDay.day}요일에 가장 오래 집중했어요`
                      : '오늘의 집중 기록을 시작해 보세요'}
                  </p>
                  <p className="mt-1 text-sm text-text-sub sm:text-xs">
                    {daysWithoutFocus.length > 0 &&
                      `${daysWithoutFocus.join(' · ')}에는 집중 기록이 없어요. `}
                    오늘 25분부터 다시 시작해볼까요?
                  </p>
                </div>
              </div>
              <Link
                className="flex min-h-10 w-full shrink-0 items-center justify-center gap-2 rounded-xl bg-white px-4 py-2.5 text-sm font-bold text-yellow-dark hover:bg-bg sm:min-h-0 sm:w-auto sm:text-xs"
                to={generatePath(ROUTES.FOCUS, { studyId })}
              >
                오늘의 집중 시작하기 <span aria-hidden="true">›</span>
              </Link>
            </aside>
          </div>
        ) : (
          <div className="mt-6 rounded-xl bg-bg p-8 text-center text-text-sub">
            {currentRequest?.error ? (
              <>
                <p role="alert">{currentRequest.error}</p>
                <button
                  type="button"
                  className={cn(navigation, 'mt-3')}
                  onClick={() => setAttempt((value) => value + 1)}
                >
                  다시 시도
                </button>
              </>
            ) : (
              <p role="status">
                {currentRequest
                  ? '선택한 주의 통계 기록이 없습니다.'
                  : '스터디 통계를 불러오는 중이에요.'}
              </p>
            )}
          </div>
        )}
      </article>
      <p className="mt-5 text-center text-xs text-text-sub">
        습관 · 집중 · 포인트 기록은 선택한 스터디를 기준으로 집계돼요.
      </p>
    </>
  )
}
