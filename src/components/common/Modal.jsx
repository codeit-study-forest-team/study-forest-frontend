export default function Modal({ open, onClose, title, subtitle, children }) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-5" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="relative w-full max-w-[440px] rounded-[20px] bg-white p-8 shadow-2xl">
        <button onClick={onClose} className="absolute top-7 right-7 text-sm font-semibold text-forest-text cursor-pointer">나가기</button>
        <h2 className="text-center text-[22px] font-extrabold mb-2.5">{title}</h2>
        {subtitle && <p className="text-center text-sm text-ink-sub mb-6">{subtitle}</p>}
        {children}
      </div>
    </div>
  );
}
