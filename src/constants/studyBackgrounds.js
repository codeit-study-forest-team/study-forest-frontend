import photo1 from "../assets/images/study-background-1.jpg";
import photo2 from "../assets/images/study-background-2.jpg";
import photo3 from "../assets/images/study-background-3.jpg";
import photo4 from "../assets/images/study-background-4.jpg";

export const studyBackgrounds = [
  { value: "green", label: "초록", color: "bg-green-soft" },
  { value: "yellow", label: "노랑", color: "bg-yellow-soft" },
  { value: "blue", label: "파랑", color: "bg-blue-soft" },
  { value: "pink", label: "분홍", color: "bg-pink-soft" },
  { value: "photo1", label: "노트와 노트북", image: photo1 },
  { value: "photo2", label: "창가 책상", image: photo2 },
  { value: "photo3", label: "파스텔 타일", image: photo3 },
  { value: "photo4", label: "몬스테라", image: photo4 },
];
// 스터디 배경 8종 (backgroundKey → 화면 스타일)
// - 스터디 만들기·수정(이휘영)의 배경 선택, 스터디 상세(이재준)에서도 같은 키를 쓴다.
// - 사진 배경은 public/images/backgrounds/에 넣는다. 파일이 없으면 카드가 어두운 배경으로 보인다.

export const STUDY_BACKGROUNDS = {
  green: { cardClass: 'bg-green-soft', nicknameClass: 'text-green-dark' },
  yellow: { cardClass: 'bg-yellow-soft', nicknameClass: 'text-yellow-dark' },
  blue: { cardClass: 'bg-blue-soft', nicknameClass: 'text-blue-dark' },
  pink: { cardClass: 'bg-pink-soft', nicknameClass: 'text-pink-dark' },
  image1: { image: photo1 },
image2: { image: photo2 },
image3: { image: photo3 },
image4: { image: photo4 },
photo1: { image: photo1 },
photo2: { image: photo2 },
photo3: { image: photo3 },
photo4: { image: photo4 },
}

export const BACKGROUND_KEYS = ['green', 'yellow', 'blue', 'pink', 'image1', 'image2', 'image3', 'image4'];
