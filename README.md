# 🌲 공부의 숲 - Frontend

개인 공부 관리 및 커뮤니티 서비스. 스터디를 만들고, 매일 지킬 습관을 관리하고, 집중 타이머로 포인트를 모은다.

- 배포 URL: (배포 후 추가)
- 백엔드 레포: [study-forest-backend](../study-forest-backend) (GitHub 주소로 교체)

## 기술 스택

| 구분 | 기술 |
| --- | --- |
| 프레임워크 | React 19, Vite |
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
- 커밋: `feat`, `fix`, `refactor`, `style`, `docs`, `chore` + 한 줄 설명 (예: `feat: 습관 체크 버튼 추가`)
- 자세한 규칙은 노션 규칙 페이지를 본다.

## 팀원

| 이름 | 담당 |
| --- | --- |
| | |
