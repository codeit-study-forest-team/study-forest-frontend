import submitLabel from "../../assets/images/study-submit-label.svg";
import { useState } from "react";
import { studyBackgrounds } from "../../constants/studyBackgrounds";
import { cn } from "../../utils/cn";

const fieldClass =
  "w-full rounded-xl border border-line bg-white px-5 py-2.5 sm:min-h-12 font-sans text-base leading-6 tracking-korean-ui placeholder:text-text-sub sm:text-sm outline-none transition focus:border-green-dark aria-invalid:border-study-error";

const labels = {
  nickname: ["닉네임", "닉네임을 입력해 주세요"],
  name: ["스터디 이름", "스터디 이름을 입력해 주세요"],
  description: ["소개", "스터디 소개를 작성해 주세요"],
  password: ["비밀번호", "비밀번호를 입력해 주세요"],
  passwordConfirm: ["비밀번호 확인", "비밀번호를 한 번 더 입력해 주세요"],
};

function Field({ name, error, children }) {
  return (
    <div>
      <label
        htmlFor={name}
        className="mb-2 block text-sm sm:mb-3.5 sm:text-base leading-5 font-semibold tracking-korean-ui"
      >
        {labels[name][0]}
      </label>
      {children}
      {error && (
        <p
          id={name + "-error"}
          className="mt-1.5 text-xs font-medium text-study-error"
          role="alert"
        >
          {error}
        </p>
      )}
    </div>
  );
}

function fieldProps(name, error) {
  return {
    id: name,
    name,
    placeholder: labels[name][1],
    required: true,
    className: fieldClass,
    "aria-invalid": Boolean(error),
    "aria-describedby": error ? name + "-error" : undefined,
  };
}

function PasswordField({ name, error, editing }) {
  const [visible, setVisible] = useState(false);
  return (
    <Field name={name} error={error}>
      <div className="relative">
        <input
          {...fieldProps(name, error)}
          className={cn(fieldClass, "pr-14")}
          type={visible ? "text" : "password"}
          autoComplete={editing ? "current-password" : "new-password"}
        />
        <button
          type="button"
          aria-label={labels[name][0] + (visible ? " 숨기기" : " 보기")}
          onClick={() => setVisible(!visible)}
          className="absolute inset-y-0 right-0 grid w-12 place-items-center rounded-r-xl text-text-sub hover:text-text focus-visible:outline-2 focus-visible:outline-green-dark"
        >
          <svg
            width="19"
            height="19"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M2 12s3.6-6 10-6 10 6 10 6-3.6 6-10 6-10-6-10-6Z" />
            <circle cx="12" cy="12" r="2.5" />
            {!visible && <path d="m3 3 18 18" />}
          </svg>
        </button>
      </div>
    </Field>
  );
}

export default function StudyForm({
  study,
  editing,
  errors,
  pending,
  submitError,
  onSubmit,
  onChange,
}) {
  return (
    <form
      className="mt-4 space-y-4 sm:mt-6 sm:space-y-10"
      onSubmit={onSubmit}
      onChange={onChange}
      noValidate
    >
      <fieldset disabled={pending} className="space-y-4 sm:space-y-7">
        {["nickname", "name", "description"].map((name) => (
          <Field key={name} name={name} error={errors[name]}>
            {name === "description" ? (
              <textarea
                {...fieldProps(name, errors[name])}
                rows={3}
                defaultValue={study?.[name]}
                className={cn(fieldClass, "block resize-y sm:min-h-24.5")}
              />
            ) : (
              <input
                {...fieldProps(name, errors[name])}
                defaultValue={study?.[name]}
              />
            )}
          </Field>
        ))}
        <fieldset>
          <legend className="mb-2 text-sm leading-5 sm:mb-4 sm:text-base font-semibold tracking-korean-ui">
            배경을 선택해 주세요
          </legend>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-4">
            {studyBackgrounds.map(({ value, label, color, image }) => (
              <label
                key={value}
                className="relative block aspect-square cursor-pointer rounded-xl"
              >
                <input
                  type="radio"
                  name="background"
                  value={value}
                  defaultChecked={(study?.background ?? "green") === value}
                  aria-label={label}
                  className="peer sr-only"
                />
                <span
                  className={cn(
                    "absolute inset-0 overflow-hidden rounded-2xl border border-black/10 peer-focus-visible:ring-2 peer-focus-visible:ring-green-dark peer-focus-visible:ring-offset-2",
                    color,
                  )}
                  aria-hidden="true"
                >
                  {image && (
                    <img
                      src={image}
                      alt=""
                      className="size-full object-cover"
                    />
                  )}
                </span>
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 hidden place-items-center peer-checked:grid"
                >
                  <span className="grid size-8 place-items-center rounded-full bg-text/65 text-white">
                    <svg
                      width="17"
                      height="17"
                      viewBox="0 0 24 24"
                      fill="currentColor"
                    >
                      <circle cx="5.5" cy="10" r="2.2" />
                      <circle cx="9.5" cy="5.8" r="2.2" />
                      <circle cx="14.5" cy="5.8" r="2.2" />
                      <circle cx="18.5" cy="10" r="2.2" />
                      <path d="M7 16c0-2.6 2.4-5.2 5-5.2s5 2.6 5 5.2c0 2.4-2 3.2-3.5 2.4a3 3 0 0 0-3 0C9 19.2 7 18.4 7 16Z" />
                    </svg>
                  </span>
                </span>
              </label>
            ))}
          </div>
          {errors.background && (
            <p className="mt-2 text-xs text-study-error" role="alert">
              {errors.background}
            </p>
          )}
        </fieldset>
        <PasswordField
          name="password"
          error={errors.password}
          editing={editing}
        />
        {!editing && (
          <PasswordField
            name="passwordConfirm"
            error={errors.passwordConfirm}
          />
        )}
      </fieldset>
      {submitError && (
        <p
          className="rounded-lg border border-study-error/25 px-3 py-2 text-sm text-study-error"
          role="alert"
        >
          {submitError}
        </p>
      )}
      <button
        disabled={pending}
        className="flex min-h-12 w-full items-center justify-center rounded-2xl sm:min-h-14.5 bg-green px-4 py-2.5 font-sans text-sm leading-5 font-bold tracking-korean-ui text-white transition hover:bg-green-dark focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-green-dark disabled:opacity-60"
      >
        {pending ? (
          "저장 중…"
        ) : editing ? (
          "수정하기"
        ) : (
          <img src={submitLabel} alt="만들기" width={84} height={32} />
        )}
      </button>
    </form>
  );
}
