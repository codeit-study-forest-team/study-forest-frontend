import { cn } from "../../utils/cn.js";

const variants = {
  primary: "bg-forest text-white hover:bg-forest-hover",
  outline: "bg-white border border-line text-ink-sub hover:bg-sub hover:text-ink",
  ghost: "text-muted hover:text-ink-sub hover:underline",
};

export default function Button({ variant = "primary", className, ...props }) {
  return (
    <button
      className={cn("rounded-xl px-5 py-3 text-[15px] font-bold transition cursor-pointer disabled:opacity-50", variants[variant], className)}
      {...props}
    />
  );
}
