import ForestIcon from '../common/ForestIcon'

export default function Footer() {
  return (
    <footer className="mt-auto border-t border-line/60">
      <div className="mx-auto flex max-w-[1200px] flex-col items-center justify-between gap-4 px-5 py-7 text-xs text-text-sub sm:flex-row md:px-8">
        <div className="flex items-center gap-2 font-semibold text-forest-muted">
          <ForestIcon className="size-4" />
          <span>작은 습관이 모여, 나만의 숲이 되도록.</span>
        </div>
        <p>© {new Date().getFullYear()} 공부의 숲. All rights reserved.</p>
      </div>
    </footer>
  )
}
