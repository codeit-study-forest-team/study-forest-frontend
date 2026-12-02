import { useState } from 'react'
import useStudies from '../../../hooks/useStudies'
import StudyCard from '../../../components/study/StudyCard'
import StudyCardSkeleton from '../../../components/study/StudyCardSkeleton'
import ErrorMessage from '../../../components/common/ErrorMessage'
import SortDropdown from './SortDropdown'

// 스터디 둘러보기 : 검색(S-04), 정렬(S-05), 목록(S-02), 더보기(S-03)
// - 검색창은 state 없이 제출(Enter) 시 FormData로 꺼낸다.
// - 검색어·정렬이 바뀌면 offset을 0으로 돌려 처음부터 다시 불러온다.

const LIMIT = 6

export default function StudyListSection() {
  const [keyword, setKeyword] = useState('')
  const [sort, setSort] = useState('recent')
  const [offset, setOffset] = useState(0)
  const { studies, hasMore, loading, error } = useStudies({ keyword, sort, offset, limit: LIMIT })

  const handleSearch = (e) => {
    e.preventDefault()
    setKeyword(new FormData(e.currentTarget).get('keyword').trim())
    setOffset(0)
  }

  const handleSortChange = (nextSort) => {
    setSort(nextSort)
    setOffset(0)
  }

  const isFirstLoading = loading && offset === 0

  return (
    <section className="rounded-[20px] bg-white p-4 md:p-6 lg:p-10">
      <h2 className="text-base font-bold md:text-2xl">스터디 둘러보기</h2>

      <div className="mt-4 flex flex-col gap-3 md:mt-5 md:flex-row md:items-center md:justify-between lg:mt-6">
        <form
          role="search"
          onSubmit={handleSearch}
          className="flex h-[46px] w-full items-center gap-2 rounded-[15px] border border-line px-4 md:h-[42px] md:w-[335px]"
        >
          <svg viewBox="0 0 24 24" aria-hidden="true" className="size-5 shrink-0 stroke-text-sub">
            <circle cx="11" cy="11" r="7" fill="none" strokeWidth="1.5" />
            <path d="m16.5 16.5 4 4" strokeWidth="1.5" strokeLinecap="round" />
          </svg>
          <input
            name="keyword"
            aria-label="스터디 검색"
            placeholder="검색"
            className="min-w-0 flex-1 bg-transparent outline-none placeholder:text-text-sub"
          />
        </form>
        <SortDropdown value={sort} onChange={handleSortChange} />
      </div>

      <ErrorMessage message={error} />

      {!error && !isFirstLoading && studies.length === 0 && (
        <p className="py-40 text-center text-sm text-text-sub md:text-base">
          아직 둘러 볼 스터디가 없어요
        </p>
      )}

      {!error && (isFirstLoading || studies.length > 0) && (
        <ul className="mt-4 grid grid-cols-1 gap-4 md:mt-6 md:grid-cols-2 md:gap-6 lg:grid-cols-3">
          {isFirstLoading
            ? Array.from({ length: LIMIT }, (_, i) => (
                <li key={i}>
                  <StudyCardSkeleton />
                </li>
              ))
            : studies.map((study) => (
                <li key={study.id}>
                  <StudyCard study={study} />
                </li>
              ))}
        </ul>
      )}

      {/* 더 불러올 스터디가 없으면 버튼을 숨긴다 (S-03) */}
      {!error && hasMore && (
        <button
          type="button"
          disabled={loading}
          onClick={() => setOffset(offset + LIMIT)}
          className="mx-auto mt-6 flex h-[52px] w-[280px] max-w-full items-center justify-center rounded-[15px] border border-line font-medium text-green-dark disabled:opacity-50 md:mt-10 lg:mt-[60px]"
        >
          {loading ? '불러오는 중...' : '더보기'}
        </button>
      )}
    </section>
  )
}
