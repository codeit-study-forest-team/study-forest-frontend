// import axiosInstance from './axiosInstance'

/*
 * 날씨 위젯 데이터 형태 (백엔드 /weather 응답도 이 형태로 맞춘다)
 *
 * condition 값: 'sunny' | 'clear_night' | 'cloudy' | 'rain' | 'snow' | 'thunder' | 'fog' | 'heat' | 'cold'
 *  - heat(폭염, 33° 이상)·cold(한파, -12° 이하)는 날씨 상태보다 우선 적용
 *  - 위치 권한이 없으면 location에 '서울 (기본 위치)'
 *  - summary는 기온 아래 한 줄 설명. 날씨마다 내용이 달라서 완성된 문장으로 받는다
 *    예) '맑음 · 체감 0°', '비 · 강수확률 80%', '안개 · 가시거리 짧음', '폭염주의보 · 체감 36°'
 */
const MOCK_WEATHER = {
  location: '서울',
  date: '12.2 (수)',
  temp: 3,
  summary: '맑음 · 체감 0°',
  condition: 'sunny',
  high: 6,
  low: -2,
  message: '햇살 좋은 날! 창가 자리에서 25분 집중을 시작해볼까요?',
  chips: ['추천 집중 25분 x 4회', '습관 체크 먼저'],
  hourly: [
    { label: '오전 9시', condition: 'sunny', temp: -1 },
    { label: '정오', condition: 'sunny', temp: 4 },
    { label: '오후 3시', condition: 'sunny', temp: 6 },
    { label: '저녁 6시', condition: 'cloudy', temp: 2 },
  ],
}

// 백엔드 API가 준비되면 교체
export const getWeather = () => Promise.resolve(MOCK_WEATHER)
