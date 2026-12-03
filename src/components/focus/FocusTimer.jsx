import { useEffect, useRef, useState } from 'react'
import icPause from '../../assets/images/ic_pause.svg'
import icPlay from '../../assets/images/ic_play.svg'
import icRestart from '../../assets/images/ic_restart.svg'
import icStop from '../../assets/images/ic_stop.svg'
import icTimer from '../../assets/images/ic_timer.svg'

const FOCUS_MINUTES = 25
const FOCUS_SECONDS = FOCUS_MINUTES * 60
const WARNING_SECONDS = 10 // 남은 시간이 이 이하면 빨간색

const formatTime = (seconds) => {
  const sign = seconds < 0 ? '-' : ''
  const abs = Math.abs(seconds)
  const mm = String(Math.floor(abs / 60)).padStart(2, '0')
  const ss = String(abs % 60).padStart(2, '0')
  return `${sign}${mm}:${ss}`
}

function MainButton({ icon, label, onClick, disabled }) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className="flex h-[45px] w-[140px] cursor-pointer items-center justify-center gap-2 rounded-full bg-green text-lg font-extrabold text-white disabled:cursor-default disabled:bg-text-sub md:h-15 md:w-[333px] md:gap-4 md:text-[28px]"
    >
      <img src={icon} alt="" className="size-6 md:size-11" />
      {label}
    </button>
  )
}

function RoundButton({ icon, label, onClick, disabled, colorClass }) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label={label}
      className={`size-12 shrink-0 cursor-pointer rounded-full disabled:cursor-default disabled:bg-text-sub md:size-16 ${colorClass}`}
    >
      <img src={icon} alt="" className="size-full" />
    </button>
  )
}

/*
 * status: 'ready'(시작 전) | 'running'(진행 중) | 'paused'(일시정지)
 * remaining: 남은 초. 0보다 작아지면 시간 초과.
 *
 * setInterval로 1초씩 빼면 탭이 백그라운드일 때 브라우저가 타이머를 늦춰서 시간이 밀린다.
 * 그래서 끝나는 시각(endAt)을 기억해 두고, 매번 "끝나는 시각 - 지금"으로 남은 시간을 다시 계산한다.
 */
export default function FocusTimer({ onPause, onComplete }) {
  const [status, setStatus] = useState('ready')
  const [remaining, setRemaining] = useState(FOCUS_SECONDS)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const endAtRef = useRef(0)

  useEffect(() => {
    if (status !== 'running') return

    const intervalId = setInterval(() => {
      const seconds = Math.ceil((endAtRef.current - Date.now()) / 1000)
      setRemaining(seconds || 0) // -0 방지
    }, 250)

    return () => clearInterval(intervalId)
  }, [status])

  const isOvertime = remaining <= 0
  const isStarted = status !== 'ready'

  // 시작 / 이어서 시작: 지금부터 남은 시간만큼 뒤가 끝나는 시각
  const handleStart = () => {
    endAtRef.current = Date.now() + remaining * 1000
    setStatus('running')
  }

  const handlePause = () => {
    setStatus('paused')
    onPause()
  }

  const handleReset = () => {
    setStatus('ready')
    setRemaining(FOCUS_SECONDS)
  }

  // 시간 초과 후 Stop! → 포인트 적립 요청 → 처음 상태로
  const handleStop = async () => {
    setIsSubmitting(true)
    await onComplete(FOCUS_MINUTES)
    setIsSubmitting(false)
    handleReset()
  }

  let timeColor = 'text-text'
  if (isOvertime) timeColor = 'text-text-sub'
  else if (isStarted && remaining <= WARNING_SECONDS) timeColor = 'text-[#f50e0e]'

  return (
    <div className="flex h-[358px] flex-col items-center justify-between rounded-[20px] border border-line px-4 py-6 md:h-[510px] md:px-6 md:py-10 lg:h-[546px]">
      <div className="flex flex-col items-center gap-4 lg:gap-6">
        <h2 className="text-2xl font-extrabold">오늘의 집중</h2>
        {isStarted && (
          <span className="flex items-center gap-1 rounded-full border border-black/10 bg-white/30 px-2 py-1.5 text-base font-medium">
            <img src={icTimer} alt="" className="size-[19px]" />
            {formatTime(FOCUS_SECONDS)}
          </span>
        )}
      </div>

      <p
        className={`leading-[1.2] font-extrabold tabular-nums md:text-[120px] lg:text-[150px] ${isOvertime ? 'text-[68px]' : 'text-[80px]'} ${timeColor}`}
      >
        {formatTime(remaining)}
      </p>

      <div className="flex items-center gap-2 md:gap-6">
        {isOvertime ? (
          <MainButton icon={icStop} label="Stop!" onClick={handleStop} disabled={isSubmitting} />
        ) : (
          <>
            {isStarted && (
              <RoundButton
                icon={icPause}
                label="일시정지"
                onClick={handlePause}
                disabled={status === 'paused'}
                colorClass="bg-green-dark"
              />
            )}
            <MainButton
              icon={icPlay}
              label="Start!"
              onClick={handleStart}
              disabled={status === 'running'}
            />
            {isStarted && (
              <RoundButton
                icon={icRestart}
                label="처음부터"
                onClick={handleReset}
                colorClass="bg-green"
              />
            )}
          </>
        )}
      </div>
    </div>
  )
}
