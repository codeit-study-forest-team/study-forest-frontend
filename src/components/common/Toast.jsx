import { createContext, useCallback, useContext, useState } from 'react'

const ToastContext = createContext(null)

const TYPES = {
  point: 'bg-green-soft px-[18px] text-green-dark',
  success: 'bg-green-soft px-[18px] text-green-dark',
  warning: 'bg-pink-soft px-7 text-[#f50e0e]',
}

// FocusPage에서 쓰는 기본 Toast 컴포넌트
export default function Toast({ type = 'point', message }) {
  return (
    <div
      role="status"
      className={`fixed bottom-10 left-1/2 z-50 -translate-x-1/2 rounded-xl py-3.5 text-base font-medium whitespace-nowrap ${
        TYPES[type] ?? TYPES.warning
      }`}
    >
      {message}
    </div>
  )
}

// useToast()를 쓰는 페이지용 Provider
export function ToastProvider({ children }) {
  const [toast, setToast] = useState(null)

  const showToast = useCallback((message, type = 'warning') => {
    setToast({ message, type })
    window.setTimeout(() => setToast(null), 2500)
  }, [])

  return (
    <ToastContext.Provider value={showToast}>
      {children}
      {toast && <Toast type={toast.type} message={toast.message} />}
    </ToastContext.Provider>
  )
}

export function useToast() {
  const showToast = useContext(ToastContext)
  if (!showToast) {
    throw new Error('useToast는 ToastProvider 안에서 사용해야 합니다.')
  }
  return showToast
}
