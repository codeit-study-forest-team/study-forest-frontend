import { useEffect, useState } from "react";
import { generatePath, useNavigate, useParams } from "react-router-dom";
import {
  createStudy,
  getStudy,
  updateStudy,
  verifyStudyPassword,
} from "../api/study";
import StudyForm from "../components/study/StudyForm";
import { ROUTES } from "../constants/routes";

const requiredMessages = {
  nickname: "닉네임을 입력해 주세요.",
  name: "스터디 이름을 입력해 주세요.",
  description: "스터디 소개를 작성해 주세요.",
  background: "배경을 선택해 주세요.",
  password: "비밀번호를 입력해 주세요.",
  passwordConfirm: "비밀번호를 한 번 더 입력해 주세요.",
};

export default function StudyFormPage() {
  const { studyId } = useParams();
  return <StudyFormScreen key={studyId ?? "new"} studyId={studyId} />;
}

function StudyFormScreen({ studyId }) {
  const navigate = useNavigate();
  const [study, setStudy] = useState(null);
  const [loadError, setLoadError] = useState("");
  const [errors, setErrors] = useState({});
  const [submitError, setSubmitError] = useState("");
  const [pending, setPending] = useState(false);

  useEffect(() => {
    if (!studyId) return;
    const controller = new AbortController();
    getStudy(studyId, controller.signal)
      .then(setStudy)
      .catch((error) => {
        if (!controller.signal.aborted) setLoadError(error.message);
      });
    return () => controller.abort();
  }, [studyId]);

  function clearFieldError(event) {
    const { name } = event.target;
    setErrors((previous) => ({
      ...previous,
      [name]: undefined,
      ...(name === "password" ? { passwordConfirm: undefined } : {}),
    }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    if (pending) return;
    const form = event.currentTarget;
    const { password, passwordConfirm, ...fields } = Object.fromEntries(
      new FormData(form),
    );
    const values = Object.fromEntries(
      Object.entries(fields).map(([key, value]) => [key, value.trim()]),
    );
    const required = { ...values, background: values.background, password };
    if (!studyId) required.passwordConfirm = passwordConfirm;
    const nextErrors = Object.fromEntries(
      Object.entries(required)
        .filter(([, value]) => !value?.trim())
        .map(([key]) => [key, requiredMessages[key]]),
    );
    if (!studyId && passwordConfirm && password !== passwordConfirm) {
      nextErrors.passwordConfirm = "비밀번호가 일치하지 않습니다.";
    }
    setErrors(nextErrors);
    setSubmitError("");
    const firstError = Object.keys(nextErrors)[0];
    if (firstError) {
      form.querySelector('[name="' + firstError + '"]')?.focus();
      return;
    }
    setPending(true);
    try {
      let saved;
      if (studyId) {
        const changes = Object.fromEntries(
          Object.entries(values).filter(([key, value]) => study[key] !== value),
        );
        if (Object.keys(changes).length) {
          saved = await updateStudy(studyId, { ...changes, password });
        } else {
          await verifyStudyPassword(studyId, password);
          saved = study;
        }
      } else {
        saved = await createStudy({ ...values, password, passwordConfirm });
      }
      navigate(generatePath(ROUTES.STUDY_DETAIL, { studyId: saved.id }));
    } catch (error) {
      if (studyId && error.response?.status === 401)
        setErrors({ password: error.message });
      else setSubmitError(error.message);
    } finally {
      setPending(false);
    }
  }

  return (
    <section
      className="mx-auto mt-5 w-full max-w-study-form rounded-2.5xl bg-white px-4 pt-5 pb-8 sm:mt-8 sm:px-6 sm:pt-6 sm:pb-10 lg:mt-10"
      aria-labelledby="study-form-title"
    >
      <h1
        id="study-form-title"
        className="text-2xl leading-8 font-bold tracking-korean-ui"
      >
        {studyId ? "스터디 수정" : "스터디 만들기"}
      </h1>
      {loadError && (
        <p className="mt-4 text-sm text-study-error" role="alert">
          {loadError}
        </p>
      )}
      {studyId && !study && !loadError && (
        <p className="mt-4 text-sm text-text-sub" role="status">
          스터디를 불러오는 중…
        </p>
      )}
      {(!studyId || study) && (
        <StudyForm
          study={study}
          editing={Boolean(studyId)}
          errors={errors}
          pending={pending}
          submitError={submitError}
          onSubmit={handleSubmit}
          onChange={clearFieldError}
        />
      )}
    </section>
  );
}
