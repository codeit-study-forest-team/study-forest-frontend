// 에러 메시지 표시
// - message : axiosInstance 인터셉터에서 서버 메시지로 바꿔둔 e.message
// - 공통 토스트(C-05)가 만들어지면 토스트로 바꿔도 된다.
export default function ErrorMessage({ message }) {
  if (!message) return null
  return <p className="py-10 text-center text-sm text-red-500">{message}</p>
}
