import { Link, useMatch } from "react-router-dom";
import logo from "../../assets/images/study-forest-logo.svg";
import studyCreateCta from "../../assets/images/study-create-cta.svg";
import { ROUTES } from "../../constants/routes";

export default function Header() {
  const creatingStudy = useMatch(ROUTES.STUDY_NEW);
  const editingStudy = useMatch(ROUTES.STUDY_EDIT);
  const inStudyForm = Boolean(creatingStudy || editingStudy);

  return (
    <header className="mx-auto flex max-w-study-header items-center justify-between px-4 py-4 md:px-6 lg:py-5">
      <Link
        to={ROUTES.LANDING}
        className="rounded-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-green-dark"
      >
        <img
          src={logo}
          alt="공부의 숲"
          width={182}
          height={60}
          className="block h-auto w-27 sm:w-45.5"
        />
      </Link>
      <nav
        className={inStudyForm ? "hidden lg:flex" : "flex items-center gap-3"}
      >
        {!inStudyForm && (
          <Link to={ROUTES.LOGIN} className="text-text-sub">
            로그인
          </Link>
        )}
        <Link
          to={ROUTES.STUDY_NEW}
          className="block w-36 shrink-0 rounded-2xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-green-dark sm:w-48 lg:w-63"
        >
          <img
            src={studyCreateCta}
            alt="스터디 만들기"
            width={252}
            height={58}
            className="block h-auto max-w-full"
          />
        </Link>
      </nav>
    </header>
  );
}
