import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { ROUTES } from '../constants/routes'
import { getHealth } from '../api/health'
import Weather from '../components/common/Weather'
import ErrorMessage from '../components/common/ErrorMessage'
import StudyCard from '../components/study/StudyCard'
import StudyCardSkeleton from '../components/study/StudyCardSkeleton'
import useStudies from '../hooks/useStudies'
import btnCtaLg from '../assets/images/btn_cta_lg.png'
import btnCtaMd from '../assets/images/btn_cta_md.png'
import features01 from '../assets/images/landing_features_01.png'
import features02 from '../assets/images/landing_features_02.png'
import features03 from '../assets/images/landing_features_03.png'
import features04 from '../assets/images/landing_features_04.png'
import badge01 from '../assets/images/landing_badge_01.png'
import badge02 from '../assets/images/landing_badge_02.png'
import badge03 from '../assets/images/landing_badge_03.png'
import badge04 from '../assets/images/landing_badge_04.png'
import arrow from '../assets/images/landing_arrow.svg'

const FEATURES = [
  {
    badge: badge01,
    title: '오늘의 습관',
    desc: '매일 지킬 습관을 정하고 체크해요. 주간 기록표로 한눈에 확인할 수 있어요.',
    image: features01,
    cardClass: 'bg-green-soft',
    titleClass: 'text-green-dark',
  },
  {
    badge: badge02,
    title: '오늘의 집중',
    desc: '타이머로 집중하고, 끝까지 해내면 포인트를 받아요.',
    image: features02,
    cardClass: 'bg-yellow-soft',
    titleClass: 'text-yellow-dark',
  },
  {
    badge: badge03,
    title: '응원 이모지',
    desc: '다른 스터디에 이모지로 응원을 남기고, 받은 응원을 모아봐요.',
    image: features03,
    cardClass: 'bg-pink-soft',
    titleClass: 'text-[#bc3c6a]',
  },
  {
    badge: badge04,
    title: '스터디 통계',
    desc: '습관 달성률과 집중 시간, 포인트 변화를 그래프로 돌아봐요.',
    image: features04,
    cardClass: 'bg-blue-soft',
    titleClass: 'text-[#418099]',
  },
]

const STEPS = [
  { title: '스터디 만들기', desc: '닉네임, 스터디 이름, 배경, 비밀번호만 입력하면 끝!' },
  { title: '습관 등록', desc: '매일 지킬 작은 습관을 추가해요' },
  { title: '집중하고 체크', desc: '타이머로 집중하고 습관을 체크해요' },
  { title: '통계로 돌아보기', desc: '한 주의 성장을 그래프로 확인해요' },
]

const FAQS = [
  {
    q: '로그인이 필요한가요?',
    a: '아니요. 스터디를 만들 때 정한 비밀번호만 있으면 수정·삭제할 수 있어요.',
  },
  {
    q: '포인트는 어떻게 쌓이나요?',
    a: '오늘의 집중에서 타이머를 끝까지 완료하면 포인트를 받아요.',
  },
  {
    q: '다른 스터디를 응원할 수 있나요?',
    a: '스터디 상세 페이지에서 이모지로 응원을 남길 수 있어요.',
  },
  {
    q: '내 공부 기록은 어디서 보나요?',
    a: '스터디 통계에서 주간 습관 달성률, 집중 시간, 포인트 변화를 확인할 수 있어요.',
  },
]

// 섹션 제목 공통 스타일
const sectionTitle = 'text-[21px] font-bold md:text-2xl lg:text-[30px]'
const sectionDesc = 'text-[15px] text-text-sub lg:text-[17px]'

// 공통 그림자
const boxShadow = 'shadow-[0_8px_20px_rgba(64,82,51,0.06)]'

// '지금 함께 자라는 스터디'에 보여줄 최근 스터디 수
const SHOWCASE_LIMIT = 3

export default function LandingPage() {
  const [server, setServer] = useState('서버 확인 중...')
  const { studies, loading, error } = useStudies({ sort: 'recent', limit: SHOWCASE_LIMIT })

  // 배포 연결 확인용 (Netlify → Render, CORS, VITE_API_URL). 랜딩 작업할 때 지워도 된다.
  useEffect(() => {
    getHealth()
      .then((data) => setServer(`서버 연결 OK (DB: ${data.db})`))
      .catch((error) => setServer(`서버 연결 실패: ${error.message}`))
  }, [])

  return (
    <>
      {/* <p className="mt-4 text-sm text-text-sub">{server}</p> */}

      <div className="flex flex-col gap-7 pt-6 md:gap-10 md:pb-4 lg:gap-14 lg:pt-10 lg:pb-9">
        {/* Hero */}
        <section
          className={`flex flex-col gap-8 rounded-3xl bg-linear-103 from-green-soft from-0% via-[#f3f5ec] via-41% to-yellow-soft to-74% px-5 py-8 md:rounded-[28px] md:bg-linear-115 md:px-10 md:py-12 lg:flex-row lg:items-center lg:gap-14 lg:rounded-4xl lg:bg-linear-142 lg:p-18 ${boxShadow}`}
        >
          <div className="flex flex-col items-start gap-5 lg:flex-1 lg:gap-6">
            <span className="rounded-full bg-white/85 px-3.5 py-[7px] text-[13px] font-bold text-green-dark md:text-sm">
              작은 실천이 자라는 곳, 공부의 숲
            </span>
            <h1 className="text-[30px] leading-[1.32] font-black tracking-[-0.025em] md:text-[44px] lg:text-[54px]">
              매일 조금씩,
              <br />
              <span className="text-green-dark">함께 자라는</span> 공부의 숲
            </h1>
            <p className="text-[15px] leading-[1.65] text-[#6b6b6b] md:text-[17px] lg:text-[19px]">
              습관을 기록하고, 집중해서 포인트를 모으고, <br className="hidden md:block" />
              서로 응원하며 꾸준함을 키워보세요.
            </p>
            <div className="flex w-full gap-2 md:w-auto md:gap-3">
              <Link to={ROUTES.STUDY_NEW} className="shrink-0">
                <picture>
                  <source media="(min-width: 768px)" srcSet={btnCtaLg} />
                  <img src={btnCtaMd} alt="스터디 만들기" className="h-[58px] w-40 md:w-63" />
                </picture>
              </Link>
              <Link
                to={ROUTES.HOME}
                className="flex h-[58px] flex-1 items-center justify-center rounded-2xl border-[1.5px] border-green bg-white px-4 text-[15px] font-bold whitespace-nowrap text-green-dark md:flex-none md:px-7 md:text-lg"
              >
                스터디 둘러보기
              </Link>
            </div>
            <span className="text-[13px] text-text-sub md:text-sm">
              로그인 없이 비밀번호만으로 바로 시작할 수 있어요.
            </span>
          </div>
          <div className="w-full shrink-0 lg:w-110">
            <Weather />
          </div>
        </section>

        {/* features */}
        <section className="flex flex-col gap-5 lg:gap-7">
          <div className="flex flex-col gap-1.5">
            <h2 className={sectionTitle}>공부의 숲에서 할 수 있는 것</h2>
            <p className={sectionDesc}>꾸준함을 만드는 네 가지 도구</p>
          </div>
          <ul className="grid grid-cols-1 gap-3.5 md:grid-cols-2 md:gap-6 lg:grid-cols-4">
            {FEATURES.map((feature) => (
              <li
                key={feature.title}
                className={`flex flex-col gap-5 rounded-[20px] p-6 md:h-[350px] md:justify-between md:p-7 lg:h-[370px] ${feature.cardClass} ${boxShadow}`}
              >
                <div className="flex flex-col items-start gap-2.5">
                  <img src={feature.badge} alt="" className="size-13" />
                  <h3 className={`text-xl font-bold ${feature.titleClass}`}>{feature.title}</h3>
                  <p className="text-[15px] leading-[1.6] text-[#6b6b6b]">{feature.desc}</p>
                </div>
                <img src={feature.image} alt="" className="mx-auto w-full max-w-[226px]" />
              </li>
            ))}
          </ul>
        </section>

        {/* how to */}
        <section
          className={`flex flex-col gap-6 rounded-[20px] bg-white px-5 py-6 md:p-8 lg:gap-8 lg:p-10 ${boxShadow}`}
        >
          <div className="flex flex-col gap-1.5">
            <h2 className={sectionTitle}>이렇게 시작해요</h2>
            <p className={sectionDesc}>4단계면 나만의 숲이 자라기 시작해요</p>
          </div>
          <ol
            className="grid grid-cols-1 gap-5 md:grid-cols-2 md:gap-6 lg:flex lg:gap-4"
            style={{ '--arrow-icon': `url(${arrow})` }}
          >
            {STEPS.map((step, index) => (
              <li
                key={step.title}
                className="flex items-start after:hidden lg:flex-1 lg:not-last:after:block lg:not-last:after:size-[20px] lg:not-last:after:shrink-0 lg:not-last:after:bg-(image:--arrow-icon) lg:not-last:after:bg-contain lg:not-last:after:bg-no-repeat lg:not-last:after:mx-[16px] lg:not-last:after:my-auto"
              >
                <span className="flex mr-[14px] size-9 shrink-0 items-center justify-center rounded-full bg-green text-base font-bold text-white">
                  {index + 1}
                </span>
                <div className="flex flex-1 flex-col gap-1">
                  <h3 className="text-[17px] font-bold">{step.title}</h3>
                  <p className="text-sm leading-normal text-text-sub">{step.desc}</p>
                </div>
              </li>
            ))}
          </ol>
        </section>

        {/* showcase */}
        <section
          className={`flex flex-col gap-6 overflow-hidden rounded-[20px] bg-white px-4 py-6 md:px-6 md:py-8 lg:p-10 ${boxShadow}`}
        >
          <div className="flex items-end justify-between">
            <div className="flex flex-col gap-1.5">
              <h2 className={sectionTitle}>지금 함께 자라는 스터디</h2>
              <p className={sectionDesc}>서로 다른 목표, 같은 꾸준함</p>
            </div>
            <Link
              to={ROUTES.HOME}
              className="flex shrink-0 items-center gap-0.5 text-[15px] font-medium text-green-dark"
            >
              <span className="md:hidden">더보기 &gt;</span>
              <span className="hidden md:inline">스터디 둘러보기 &gt;</span>
            </Link>
          </div>
          <ErrorMessage message={error} />
          {!error && !loading && studies.length === 0 && (
            <p className="py-10 text-center text-sm text-text-sub md:text-base">
              아직 만들어진 스터디가 없어요
            </p>
          )}
          {!error && (loading || studies.length > 0) && (
            <ul className="flex gap-4 overflow-x-auto md:gap-6 lg:grid lg:grid-cols-3 [&::-webkit-scrollbar]:hidden scrollbar-none">
              {loading
                ? Array.from({ length: SHOWCASE_LIMIT }, (_, i) => (
                    <li key={i} className="w-60 shrink-0 md:w-89.5 lg:w-auto">
                      <StudyCardSkeleton />
                    </li>
                  ))
                : studies.map((study) => (
                    <li key={study.id} className="w-60 shrink-0 md:w-89.5 lg:w-auto">
                      <StudyCard study={study} />
                    </li>
                  ))}
            </ul>
          )}
        </section>

        {/* faq */}
        <section className="flex flex-col gap-5 lg:gap-7">
          <h2 className={sectionTitle}>자주 묻는 질문</h2>
          <ul className="grid grid-cols-1 gap-3 lg:grid-cols-2 lg:gap-x-6 lg:gap-y-4">
            {FAQS.map((faq) => (
              <li
                key={faq.q}
                className={`flex flex-col gap-2 rounded-2xl bg-white px-6 py-[22px] ${boxShadow}`}
              >
                <div className="flex gap-2.5">
                  <span className="text-[17px] font-black text-green-dark">Q</span>
                  <p className="text-base leading-normal font-bold">{faq.q}</p>
                </div>
                <div className="flex gap-2.5">
                  <span className="text-[17px] font-black text-[#c9c9c9]">A</span>
                  <p className="text-[15px] leading-[1.6] text-text-sub">{faq.a}</p>
                </div>
              </li>
            ))}
          </ul>
        </section>

        {/* banner */}
        <section
          className={`flex flex-col gap-5 rounded-3xl bg-green px-5 py-7 md:flex-row md:items-center md:justify-between md:gap-6 md:px-8 md:py-9 lg:px-14 lg:py-12 ${boxShadow}`}
        >
          <div className="flex flex-col gap-2 text-white">
            <h2 className="text-[21px] font-bold md:text-2xl lg:text-[32px]">
              지금 나만의 숲을 가꿔보세요
            </h2>
            <p className="text-[15px] leading-normal text-white/92 lg:text-[17px]">
              완벽하지 않아도 괜찮아요. 오늘의 작은 습관 하나로 시작해요.
            </p>
          </div>
          <Link
            to={ROUTES.STUDY_NEW}
            className="flex h-[58px] w-full shrink-0 items-center justify-center rounded-2xl bg-white px-9 text-[17px] font-bold text-green-dark md:w-auto"
          >
            스터디 만들기
          </Link>
        </section>
      </div>
    </>
  )
}
