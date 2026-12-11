export default function PointBadge({ points }) {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full border border-line bg-white px-3.5 py-1.5 text-[13px] font-bold">
      🌱 {points}P 획득
    </span>
  );
}
