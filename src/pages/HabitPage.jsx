import { useEffect, useState } from 'react'
import { generatePath, Link, useParams } from 'react-router-dom'
import HabitList from '../components/habit/HabitList'
import HabitManager from '../components/habit/HabitManager'
import useHabits from '../hooks/useHabits'
import useStudy from '../hooks/useStudy'
import { ROUTES } from '../constants/routes'

const timeFormatter = new Intl.DateTimeFormat('ko-KR', {
  timeZone: 'Asia/Seoul',
  hour: '2-digit',
  minute: '2-digit',
  hour12: true,
})

export default function HabitPage() {
  const { studyId } = useParams()
  const [currentTime, setCurrentTime] = useState(() => new Date())
  const [modalStudyId, setModalStudyId] = useState(null)
  const { study, loading: studyLoading, error: studyError } = useStudy(studyId)
  const {
    habits,
    date,
    ready,
    loading,
    hasLoaded,
    error,
    mutationError,
    busy,
    pendingAction,
    retry,
    saveHabit,
    hideHabit,
    toggleHabit,
    clearMutationError,
  } = useHabits(studyId)

  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000)
    return () => clearInterval(timer)
  }, [])

  return (
    <main className="flex items-center justify-center">
      <section className="flex flex-col h-[783px] w-[1168px] shrink-0 bg-white rounded-xl p-10">
        <article className="flex items-center justify-between gap-4">
          <p
            aria-busy={studyLoading}
            className="min-w-0 flex-1 break-words text-[32px] font-extrabold"
          >
            {studyLoading ? '스터디명 불러오는 중…' : study?.name || '스터디명을 불러오지 못했어요'}
          </p>
          <nav className="flex shrink-0 items-center gap-3">
            <Link
              to={ready ? generatePath(ROUTES.FOCUS, { studyId }) : ROUTES.HOME}
              className="nav-button rounded-xl border border-line px-6 py-3 text-text-sub"
            >
              오늘의 집중 &gt;
            </Link>
            <Link
              to={ROUTES.HOME}
              className="nav-button rounded-xl border border-line px-6 py-3 text-text-sub"
            >
              홈 &gt;
            </Link>
          </nav>
        </article>
        {studyError && (
          <div
            role="alert"
            className="mt-3 flex flex-wrap items-center gap-3 text-sm text-pink-dark"
          >
            <p>{studyError}</p>
          </div>
        )}
        <div className="mt-4 text-text-sub text-[14px]">현재 시간 · 한국 기준</div>
        <time
          dateTime={date || undefined}
          className="w-fit mt-2 rounded-full border border-line px-3 py-2 text-text text-[14px]"
        >
          {date ? `${date} ${timeFormatter.format(currentTime)}` : loading ? '불러오는 중…' : '—'}
        </time>
        <article
          className="relative flex min-h-0 flex-1 flex-col px-6 py-10 mt-6 border border-line rounded-xl"
          aria-busy={busy}
        >
          <div className="absolute inset-x-6 top-10 grid grid-cols-[1fr_auto_1fr] items-center gap-x-30">
            <p className="col-start-2 text-center text-[24px] font-extrabold">오늘의 습관</p>
            <button
              type="button"
              aria-haspopup="dialog"
              disabled={!hasLoaded || busy}
              onClick={() => {
                clearMutationError()
                setModalStudyId(studyId)
              }}
              className="cursor-pointer justify-self-start text-[16px] text-text-sub hover:text-text disabled:cursor-not-allowed disabled:opacity-40"
            >
              목록 수정
            </button>
          </div>
          <div className="my-12 min-h-0 flex-1 overflow-y-auto">
            <div
              className={`grid min-h-full ${habits.length > 0 ? 'content-start' : 'items-center'}`}
            >
              <div>
                {!ready ? (
                  <p className="text-center text-text-sub">
                    스터디 정보를 확인한 뒤 다시 열어 주세요.
                  </p>
                ) : loading && !hasLoaded ? (
                  <p role="status" className="text-center text-text-sub">
                    오늘의 습관을 불러오는 중이에요…
                  </p>
                ) : (
                  <>
                    {error && (
                      <div role="alert" className="mb-4 text-center text-pink-dark">
                        <p>{error}</p>
                        <button
                          type="button"
                          onClick={retry}
                          disabled={busy}
                          className="mt-3 rounded-xl border border-line px-4 py-2 text-text disabled:opacity-40"
                        >
                          다시 불러오기
                        </button>
                      </div>
                    )}
                    {mutationError && (
                      <p role="alert" className="mb-4 text-center text-pink-dark">
                        {mutationError}
                      </p>
                    )}
                    {hasLoaded && busy && (
                      <p role="status" className="mb-3 text-center text-sm text-text-sub">
                        변경 사항을 확인하는 중이에요…
                      </p>
                    )}
                    {hasLoaded &&
                      (habits.length > 0 ? (
                        <HabitList
                          habits={habits}
                          label="오늘의 습관 목록"
                          onToggle={toggleHabit}
                          busy={busy}
                        />
                      ) : (
                        <p className="text-center text-[20px] text-text-sub">
                          아직 습관이 없어요
                          <br />
                          목록 수정을 눌러 습관을 생성해보세요
                        </p>
                      ))}
                  </>
                )}
              </div>
            </div>
          </div>
        </article>
      </section>
      <HabitManager
        key={studyId}
        open={ready && modalStudyId === studyId}
        onClose={() => setModalStudyId(null)}
        habits={habits}
        onSave={saveHabit}
        onDelete={hideHabit}
        busy={busy}
        pendingAction={pendingAction}
        error={error}
        mutationError={mutationError}
        onClearError={clearMutationError}
        onRetry={retry}
      />
    </main>
  )
}
