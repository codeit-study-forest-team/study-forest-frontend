const TYPES = {
  point: 'bg-green-soft px-[18px] text-green-dark', // 포인트 획득
  warning: 'bg-pink-soft px-7 text-[#f50e0e]', // 경고
}

export default function Toast({ type = 'point', message }) {
  return (
    <div
      role="status"
      className={`fixed bottom-10 left-1/2 z-50 -translate-x-1/2 rounded-xl py-3.5 text-base font-medium whitespace-nowrap ${TYPES[type]}`}
    >
      {message}
    </div>
  )
}
