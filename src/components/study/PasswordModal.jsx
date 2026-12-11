import { useState } from "react";
import Modal from "../common/Modal.jsx";
import Button from "../common/Button.jsx";
import { useToast } from "../common/Toast.jsx";
import { verifyPassword } from "../../api/studyDetailApi.js";

const LABELS = {
  edit: "수정하러 가기",
  delete: "삭제하러 가기",
  habit: "오늘의 습관으로 가기",
  focus: "오늘의 집중으로 가기",
};

// mode: "edit" | "delete" | "habit" | "focus". 비밀번호가 맞으면 onVerified(password) 호출
export default function PasswordModal({
  open,
  onClose,
  title,
  mode,
  studyId,
  onVerified,
}) {
  const [pw, setPw] = useState("");
  const [show, setShow] = useState(false);
  const toast = useToast();

  const close = () => {
    setPw("");
    setShow(false);
    onClose();
  };

  const submit = async () => {
    try {
      await verifyPassword(studyId, pw);
    } catch (e) {
      return toast(e.message);
    }
    const verified = pw;
    setPw("");
    await onVerified(verified);
  };

  return (
    <Modal
      open={open}
      onClose={close}
      title={title}
      subtitle="권한이 필요해요!"
    >
      <label className="mb-2 block text-sm font-bold" htmlFor="study-pw">
        비밀번호
      </label>
      <div className="relative mb-5">
        <input
          id="study-pw"
          type={show ? "text" : "password"}
          value={pw}
          autoFocus
          placeholder="비밀번호를 입력해 주세요"
          onChange={(e) => setPw(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && submit()}
          className="w-full rounded-[10px] border border-line py-3 pr-14 pl-3.5 text-sm outline-none focus:border-forest"
        />
        <button
          type="button"
          onClick={() => setShow((v) => !v)}
          className="absolute top-1/2 right-3 -translate-y-1/2 cursor-pointer text-xs text-muted"
        >
          {show ? "숨김" : "보기"}
        </button>
      </div>
      <Button onClick={submit} className="w-full py-[15px] text-base">
        {LABELS[mode]}
      </Button>
    </Modal>
  );
}
