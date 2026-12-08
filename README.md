# 🌲 공부의 숲 - Frontend

개인 공부 관리 및 커뮤니티 서비스. 스터디를 만들고, 매일 지킬 습관을 관리하고, 집중 타이머로 포인트를 모은다.

- 배포 URL: (배포 후 추가)
- 백엔드 레포: [study-forest-backend](../study-forest-backend) (GitHub 주소로 교체)

## 기술 스택

| 구분 | 기술 |
| --- | --- |
| 프레임워크 | React 19, Vite |
| 스타일 | Tailwind CSS v4 (+ clsx, tailwind-merge) |
| 라우팅 | React Router |
| API 호출 | axios |
| 코드 품질 | oxlint, Prettier |
| 배포 | Netlify |

## 실행 방법

```bash
npm install
cp .env.example .env      # Windows PowerShell: copy .env.example .env
npm run dev               # http://localhost:5173
```

| 환경 변수 | 설명 |
| --- | --- |
| `VITE_API_URL` | 백엔드 주소. 로컬은 `http://localhost:3000` |

## 스타일 (Tailwind CSS)

Tailwind v4는 `tailwind.config.js` 없이 CSS 파일에서 설정한다.

- 설정 위치: `vite.config.js`(플러그인), `src/index.css`(`@import 'tailwindcss'` + `@theme` 디자인 토큰)
- 색·폰트는 피그마 값을 `@theme`에 토큰으로 넣어 두었다. 임의 색(`bg-[#99c08e]`) 대신 토큰 클래스를 쓴다.

| 토큰 | 값 | 클래스 예시 |
| --- | --- | --- |
| `green` / `green-dark` / `green-soft` | #99c08e / #578246 / #e1edde | `bg-green`, `text-green-dark` |
| `yellow-soft` / `yellow-dark` | #fff1cc / #c18e1b | `bg-yellow-soft` |
| `pink-soft` / `pink-dark` | #fde0e9 / #c2577a | `bg-pink-soft` |
| `blue-soft` / `blue-dark` | #e0f1f5 / #3f8597 | `bg-blue-soft` |
| `bg` | #f6f4ef | `bg-bg` (페이지 배경) |
| `text` / `text-sub` | #414141 / #818181 | `text-text`, `text-text-sub` |
| `line` / `gray-chip` | #dddddd / #eeeeee | `border-line`, `bg-gray-chip` |

- 새 색이 필요하면 `src/index.css`의 `@theme`에 `--color-이름`으로 추가하고 PR에 적는다. (공통 파일이라 한 번에 한 명만 수정)
- 조건부 클래스는 `cn()`으로 합친다.

```jsx
import { cn } from '../utils/cn'

<button className={cn('rounded-full px-10 py-3.5 font-bold', isActive ? 'bg-green text-white' : 'bg-white text-text-sub')} />
```

- 반응형은 Tailwind 기본 브레이크포인트(`md:` 768px, `lg:` 1024px)를 쓴다. 모바일 기준으로 작성하고 큰 화면을 `md:`, `lg:`로 덧붙인다.
- VS Code에서 `Tailwind CSS IntelliSense` 확장을 설치하면 클래스 자동완성이 된다. (레포를 열면 추천 확장으로 뜬다)

## 화면과 경로 (초안, 팀 확정 전)

| 화면 | 경로 |
| --- | --- |
| 랜딩 | `/` |
| 홈 (스터디 목록) | `/studies` |
| 스터디 만들기 | `/studies/new` |
| 스터디 수정 | `/studies/:id/edit` |
| 스터디 상세 | `/studies/:id` |
| 오늘의 습관 | `/studies/:id/habits` |
| 오늘의 집중 | `/studies/:id/focus` |
| 스터디 통계 | `/studies/:id/stats` |

## 협업 규칙

- 브랜치: `main`(배포) ← `dev`(통합) ← `feat/페이지명`, `fix/버그명`
- `main`, `dev`에 직접 push 금지. `dev`로 PR을 올리고 1명 이상 승인 후 머지한다.
- 1~2일마다 작은 단위로 PR한다. 작업 전에 `git pull origin dev`.
- 코드 정렬: VS Code에 Prettier 확장을 설치하면 저장할 때 자동 정렬된다 (설정은 `.prettierrc`). 한 번에 정렬하려면 `npm run format`.
- 커밋: `feat`, `fix`, `refactor`, `style`, `docs`, `chore` + 한 줄 설명 (예: `feat: 습관 체크 버튼 추가`)
- 자세한 규칙은 노션 규칙 페이지를 본다.

## 팀원

| 이름 | 담당 |
| --- | --- |
| | |
