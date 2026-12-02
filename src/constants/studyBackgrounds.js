// 스터디 배경 8종 (backgroundKey → 화면 스타일)
// - 스터디 만들기·수정(이휘영)의 배경 선택, 스터디 상세(이재준)에서도 같은 키를 쓴다.
// - 사진 배경은 public/images/backgrounds/에 넣는다. 파일이 없으면 카드가 어두운 배경으로 보인다.

export const STUDY_BACKGROUNDS = {
  green: { cardClass: 'bg-green-soft', nicknameClass: 'text-green-dark' },
  yellow: { cardClass: 'bg-yellow-soft', nicknameClass: 'text-yellow-dark' },
  blue: { cardClass: 'bg-blue-soft', nicknameClass: 'text-blue-dark' },
  pink: { cardClass: 'bg-pink-soft', nicknameClass: 'text-pink-dark' },
  image1: { image: '/images/backgrounds/image1.jpg' },
  image2: { image: '/images/backgrounds/image2.jpg' },
  image3: { image: '/images/backgrounds/image3.jpg' },
  image4: { image: '/images/backgrounds/image4.jpg' },
}

export const BACKGROUND_KEYS = Object.keys(STUDY_BACKGROUNDS)
