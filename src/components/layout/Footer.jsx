import logo from '../../assets/images/logo.png'

export default function Footer() {
  return (
    <footer className="border-t border-line py-6 md:py-7 lg:py-9">
      <div className="mx-auto flex max-w-300 flex-col items-start gap-3 px-4 md:flex-row md:items-center md:gap-6 md:px-6">
        <img className="w-26.5" src={logo} alt="공부의 숲" />
        <div className="flex flex-col gap-1">
          <p className="text-sm font-medium">작은 실천이 모여, 울창한 가능성으로.</p>
          <span className="text-xs text-text-sub">© 공부의 숲. All rights reserved.</span>
        </div>
      </div>
    </footer>
  )
}
