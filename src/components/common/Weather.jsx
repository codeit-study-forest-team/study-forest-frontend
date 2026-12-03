import { useEffect, useState } from 'react'
import { getWeather } from '../../api/weather'
import icPin from '../../assets/images/ic_pin.png'
import icCloud from '../../assets/images/ic_weather_cloud.svg'
import icCold from '../../assets/images/ic_weather_cold.svg'
import icError from '../../assets/images/ic_weather_error.svg'
import icFog from '../../assets/images/ic_weather_fog.svg'
import icHot from '../../assets/images/ic_weather_hot.svg'
import icNight from '../../assets/images/ic_weather_night.svg'
import icRain from '../../assets/images/ic_weather_rain.svg'
import icSnow from '../../assets/images/ic_weather_snow.svg'
import icSun from '../../assets/images/ic_weather_sun.svg'
import icThunder from '../../assets/images/ic_weather_thunder.svg'

// 날씨별 아이콘
const ICONS = {
  sunny: icSun,
  clear_night: icNight,
  cloudy: icCloud,
  rain: icRain,
  snow: icSnow,
  thunder: icThunder,
  fog: icFog,
  heat: icHot,
  cold: icCold,
}

// 날씨별 추천 박스 색 (배경 / 글자)
const THEMES = {
  sunny: 'bg-yellow-soft text-yellow-dark',
  cloudy: 'bg-green-soft text-green-dark',
  rain: 'bg-blue-soft text-[#418099]',
  clear_night: 'bg-blue-soft text-[#418099]',
  cold: 'bg-blue-soft text-[#418099]',
  snow: 'bg-pink-soft text-[#bc3c6a]',
  heat: 'bg-pink-soft text-[#bc3c6a]',
  thunder: 'bg-gray-chip text-text',
  fog: 'bg-gray-chip text-text',
}

// 위젯 공통 css
const widgetBox =
  'flex flex-col gap-[18px] rounded-3xl bg-white p-6 shadow-[0_10px_30px_rgba(64,82,51,0.08)]'

function WeatherHeader({ location }) {
  return (
    <div className="flex items-center justify-between gap-2">
      <h2 className="text-[17px] font-bold whitespace-nowrap">오늘의 공부 날씨</h2>
      <span className="flex items-center gap-1 rounded-full bg-bg px-2.5 py-[5px] text-xs whitespace-nowrap text-text-sub">
        <img src={icPin} alt="" className="size-3" />
        {location}
      </span>
    </div>
  )
}

function WeatherSkeleton() {
  return (
    <article className={`${widgetBox} animate-pulse`} aria-busy="true">
      {/* 제목 + 위치 */}
      <div className="flex items-center justify-between">
        <h2 className="text-[17px] font-bold">오늘의 공부 날씨</h2>
        <div className="h-[22px] w-[110px] rounded-full bg-gray-chip" />
      </div>

      {/* 아이콘 + 기온 */}
      <div className="flex items-center gap-4">
        <div className="size-20 shrink-0 rounded-full bg-gray-chip" />
        <div className="flex flex-col gap-2">
          <div className="h-11 w-[90px] rounded-lg bg-gray-chip" />
          <div className="h-3.5 w-[140px] rounded-lg bg-gray-chip" />
          <div className="h-3 w-[110px] rounded-lg bg-gray-chip" />
        </div>
      </div>

      {/* 추천 메시지 */}
      <div className="flex flex-col gap-2.5 rounded-2xl bg-bg px-4 py-3.5">
        <p className="text-sm font-medium text-text-sub">지금 계신 곳의 날씨를 불러오고 있어요…</p>
        <div className="flex gap-1.5">
          <div className="h-[22px] w-[120px] rounded-full bg-gray-chip" />
          <div className="h-[22px] w-[90px] rounded-full bg-gray-chip" />
        </div>
      </div>

      {/* 시간대별 4칸 */}
      <div className="flex gap-1">
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className="flex flex-1 flex-col items-center gap-1.5">
            <div className="h-3 w-10 rounded-lg bg-gray-chip" />
            <div className="size-[26px] rounded-full bg-gray-chip" />
            <div className="h-3 w-6 rounded-lg bg-gray-chip" />
          </div>
        ))}
      </div>
    </article>
  )
}

function WeatherError({ onRetry }) {
  return (
    <article className={widgetBox}>
      <WeatherHeader location="서울 (기본 위치)" />

      <div className="flex items-center gap-4">
        <img src={icError} alt="" className="size-20 shrink-0" />
        <div className="flex flex-col gap-1">
          <p className="text-5xl leading-[1.1] font-black text-[#b5b5b5]">--°</p>
          <p className="text-sm font-medium">날씨 정보를 불러오지 못했어요</p>
          <p className="text-[13px] text-text-sub">잠시 후 다시 시도해 주세요</p>
        </div>
      </div>

      <div className="flex flex-col items-start gap-2.5 rounded-2xl bg-green-soft px-4 py-3.5">
        <p className="text-[15px] leading-normal font-bold text-green-dark">
          날씨와 상관없이, 오늘도 25분부터 시작해볼까요?
        </p>
        <button
          type="button"
          onClick={onRetry}
          className="cursor-pointer rounded-full border border-green bg-white px-3.5 py-2 text-[13px] font-bold text-green-dark"
        >
          다시 불러오기
        </button>
      </div>
    </article>
  )
}

export default function Weather() {
  const [weather, setWeather] = useState(null)
  const [error, setError] = useState(null)
  const [retryCount, setRetryCount] = useState(0)

  // retryCount가 바뀔 때마다 재랜더링
  useEffect(() => {
    const fetchWeather = async () => {
      try {
        const data = await getWeather()
        setWeather(data)
      } catch (err) {
        setError(err)
      }
    }

    fetchWeather()
  }, [retryCount])

  // 다시 불러오기: 오류를 지우고 로딩(스켈레톤)부터 다시 시작
  const handleRetry = () => {
    setError(null)
    setWeather(null)
    setRetryCount((count) => count + 1)
  }

  // 오류
  if (error) return <WeatherError onRetry={handleRetry} />

  // 로딩
  if (!weather) return <WeatherSkeleton />

  const { location, date, temp, summary, condition, high, low, message, chips, hourly } = weather

  return (
    <article className={widgetBox}>
      <WeatherHeader location={`${location} · ${date}`} />

      {/* 현재 날씨 */}
      <div className="flex items-center gap-4">
        <img src={ICONS[condition]} alt="" className="size-20 shrink-0" />
        <div className="flex flex-col gap-0.5">
          <p className="text-5xl leading-[1.1] font-black">{temp}°</p>
          <p className="text-sm font-medium">{summary}</p>
          <p className="text-[13px] text-text-sub">
            최고 {high}° / 최저 {low}°
          </p>
        </div>
      </div>

      {/* 추천 메시지 */}
      <div className={`flex flex-col gap-2.5 rounded-2xl px-4 py-3.5 ${THEMES[condition]}`}>
        <p className="text-[15px] leading-normal font-bold">{message}</p>
        <ul className="flex flex-wrap gap-1.5">
          {chips.map((chip) => (
            <li key={chip} className="rounded-full bg-white px-2.5 py-1 text-xs font-medium">
              {chip}
            </li>
          ))}
        </ul>
      </div>

      {/* 시간대별 */}
      <ul className="flex gap-1">
        {hourly.map((hour) => (
          <li key={hour.label} className="flex flex-1 flex-col items-center gap-1">
            <span className="text-xs text-text-sub">{hour.label}</span>
            <img src={ICONS[hour.condition]} alt="" className="size-[26px]" />
            <span className="text-[13px] font-bold">{hour.temp}°</span>
          </li>
        ))}
      </ul>
    </article>
  )
}
