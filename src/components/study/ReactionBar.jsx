import { useState } from "react";
import { EMOJI_CHOICES } from "../../constants/rules.js";

export default function ReactionBar({ reactions, onAdd }) {
  const [all, setAll] = useState(false);
  const [pop, setPop] = useState(false);
  const shown = all ? reactions : reactions.slice(0, 3);
  const hidden = reactions.length - 3;

  return (
    <div className="relative flex flex-wrap items-center gap-1.5">
      {shown.map((r) => (
        <button key={r.emoji} onClick={() => onAdd(r.emoji)} className="inline-flex items-center gap-1 rounded-full bg-[#858585] px-[11px] py-[5px] text-xs font-semibold text-white cursor-pointer">
          <span>{r.emoji}</span>
          <span>{r.count}</span>
        </button>
      ))}
      {!all && hidden > 0 && (
        <button onClick={() => setAll(true)} className="rounded-full bg-[#a8a7a1] px-2.5 py-[5px] text-xs font-semibold text-white cursor-pointer">+ {hidden}..</button>
      )}
      <button onClick={() => setPop((v) => !v)} className="rounded-full border border-line bg-white px-[11px] py-1 text-xs text-ink-sub hover:bg-sub cursor-pointer">😊 추가</button>
      {pop && (
        <div className="absolute top-9 left-0 z-30 w-[260px] rounded-[14px] border border-line bg-white p-3 shadow-xl">
          <p className="mb-2 text-[11px] font-semibold text-muted">반응 추가하기</p>
          <div className="grid grid-cols-6 gap-1.5">
            {EMOJI_CHOICES.map((e) => (
              <button key={e} onClick={() => { onAdd(e); setPop(false); setAll(true); }} className="rounded-lg bg-sub py-1.5 text-[17px] hover:bg-[#e8f1e4] cursor-pointer">{e}</button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
