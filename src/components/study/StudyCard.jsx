import { generatePath, Link } from 'react-router-dom'
import { ROUTES } from '../../constants/routes'
import { STUDY_BACKGROUNDS } from '../../constants/studyBackgrounds'
import { cn } from '../../utils/cn'
import { getStudyDays } from '../../utils/date'

// 스터디 카드 (홈의 최근 조회한 스터디, 스터디 둘러보기에서 같이 사용)
// - 랜딩(정지나)에서 스터디를 보여줄 때도 <StudyCard study={study} />로 재사용할 수 있다.
// - study : GET /studies 목록 한 칸 또는 GET /studies/:id 응답 (같은 필드)
// - 사진 배경은 어둡게 덮고 흰 글씨, 색 배경은 닉네임만 배경색에 맞는 진한 색
// - 카드를 누르면 스터디 상세(이재준)로 이동
export default function StudyCard({ study }) {
  const { id, nickname, name, description, backgroundKey, points, createdAt, topEmojis } = study
  const background = STUDY_BACKGROUNDS[backgroundKey] ?? STUDY_BACKGROUNDS.green
  const isImage = Boolean(background.image)

  return (
    <Link
      to={generatePath(ROUTES.STUDY_DETAIL, { studyId: id })}
      className={cn(
        'relative block h-full min-h-[180px] overflow-hidden rounded-[20px] p-4 transition hover:-translate-y-0.5 hover:shadow-md md:min-h-[243px] md:p-[30px]',
        isImage ? 'bg-neutral-700 text-white' : ['border border-black/10', background.cardClass],
      )}
    >
      {isImage && (
        <>
          {/* 이미지 파일이 없으면 지우고 어두운 배경만 보여준다 */}
          <img
            src={background.image}
            alt=""
            onError={(e) => e.currentTarget.remove()}
            className="absolute inset-0 size-full object-cover"
          />
          <div className="absolute inset-0 bg-black/50" />
        </>
      )}

      <div className="relative flex h-full min-h-[148px] flex-col md:min-h-[183px]">
        {/* 모바일은 포인트가 이름 위, 태블릿 이상은 이름 오른쪽 */}
        <div className="flex flex-col-reverse items-start gap-2 md:flex-row md:items-center md:justify-between">
          <h3 className="line-clamp-1 text-base font-bold md:text-lg">
            <span className={isImage ? undefined : background.nicknameClass}>{nickname}</span> 의{' '}
            {name}
          </h3>
          <PointBadge points={points} dark={isImage} />
        </div>
        <p className={cn('mt-1 text-xs md:text-sm', isImage ? 'text-white/80' : 'text-text-sub')}>
          {getStudyDays(createdAt)}일째 진행 중
        </p>
        <p className="mt-2 line-clamp-2 text-sm md:mt-8 md:text-base">{description}</p>

        {/* 상위 이모지 3개 (E-02) */}
        {topEmojis.length > 0 && (
          <ul className="mt-auto flex gap-1 pt-3">
            {topEmojis.map(({ emoji, count }) => (
              <li
                key={emoji}
                className="flex items-center gap-1 rounded-full bg-black/40 px-2.5 py-1 text-xs text-white md:text-sm"
              >
                <span>{emoji}</span>
                <span>{count}</span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </Link>
  )
}

function PointBadge({ points, dark }) {
  return (
    <span
      className={cn(
        'flex shrink-0 items-center gap-1 rounded-full border px-2 py-0.5 text-xs',
        dark
          ? 'border-transparent bg-black/50 text-white'
          : 'border-black/10 bg-white/50 text-text',
      )}
    >
      <LeafIcon />
      {points}P 획득
    </span>
  )
}

function LeafIcon() {
  return (
    <svg viewBox="0 0 16 16" aria-hidden="true" className="size-3.5">
      <path
        d="M13.5 2C6.8 2 2.5 5.3 2.5 10.2c0 2 1.1 3.3 2.8 3.3 4.9 0 8.2-4.6 8.2-11.5Z"
        fill="#99c08e"
      />
      <path d="M4 13.5c2-3.2 4.6-5.9 7.6-8" stroke="#578246" strokeLinecap="round" fill="none" />
    </svg>
  )
}
