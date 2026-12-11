import { Link } from "react-router-dom";

const cls =
  "inline-flex items-center gap-2 rounded-xl border border-line bg-white px-[18px] py-2.5 text-sm font-semibold text-ink-sub hover:bg-sub hover:text-ink cursor-pointer";

// links: [이름, 주소(문자열)] 이면 Link, [이름, 함수] 이면 버튼 (비밀번호 모달을 먼저 띄울 때 사용)
export default function StudyNav({ title, links }) {
  return (
    <div className="mb-3.5 flex flex-wrap items-center justify-between gap-4">
      <h1 className="text-2xl font-extrabold tracking-tight md:text-[30px]">
        {title}
      </h1>
      <div className="flex gap-2.5">
        {links.map(([label, target]) => {
          const inner = (
            <>
              {label} <span className="font-normal text-muted">&gt;</span>
            </>
          );
          return typeof target === "function" ? (
            <button key={label} onClick={target} className={cls}>
              {inner}
            </button>
          ) : (
            <Link key={label} to={target} className={cls}>
              {inner}
            </Link>
          );
        })}
      </div>
    </div>
  );
}
