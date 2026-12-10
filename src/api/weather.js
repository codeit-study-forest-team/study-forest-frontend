import axiosInstance from './axiosInstance'

/*
 * GET /weather?lat=&lon= 응답 형태
 *
 * condition 값: 'sunny' | 'clear_night' | 'cloudy' | 'rain' | 'snow' | 'thunder' | 'heat' | 'cold'
 *  - heat(폭염, 33° 이상)·cold(한파, -12° 이하)는 날씨 상태보다 우선 적용
 *  - 위치 권한이 없으면 lat/lon 없이 보내고, 백엔드가 서울(기본 위치) 날씨를 준다
 *  - summary는 기온 아래 한 줄 설명 (예: '맑음 · 체감 0°', '비 · 강수확률 80%')
 *
 * { location, date, temp, summary, condition, high, low, message, chips: string[],
 *   hourly: [{ label, condition, temp }] }
 */

// 브라우저 위치. 권한 거부·미지원·타임아웃이면 null
const getCoords = () =>
  new Promise((resolve) => {
    if (!navigator.geolocation) return resolve(null)
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => resolve({ lat: coords.latitude, lon: coords.longitude }),
      () => resolve(null),
      { timeout: 5000, maximumAge: 10 * 60 * 1000 },
    )
  })

export const getWeather = async () => {
  const coords = await getCoords()
  const { data } = await axiosInstance.get('/weather', { params: coords ?? {} })
  // API 주소가 잘못되면 HTML 같은 엉뚱한 응답이 와도 200이라, 위젯이 깨지지 않게 오류로 넘긴다
  if (!Array.isArray(data?.chips) || !Array.isArray(data?.hourly)) {
    throw new Error('날씨 응답 형식이 올바르지 않습니다.')
  }
  return data
}
