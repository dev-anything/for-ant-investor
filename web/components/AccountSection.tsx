'use client';

// FS 9-12 계정 칸 · FS 9-11 탈퇴 확인: 비밀번호 변경, 로그아웃, 탈퇴 (PRD F-11, 존댓말 예외 칸, DESIGN.md 5-1).
// 로그아웃과 탈퇴 뒤에는 전체 이동으로 `/`에 간다. 상단 로그인 메뉴(AuthMenu)의 상태를 새로 읽게 하려고다.
import { useEffect, useId, useRef, useState } from 'react';

import { PasswordChangeForm } from '@/components/PasswordChangeForm';
import { copy } from '@/lib/copy';
import { getBrowserClient } from '@/lib/supabase/browser';

const PILL_CLASS =
  'h-11 rounded-full bg-subtle px-5 font-bold text-ink transition-colors hover:bg-line disabled:cursor-not-allowed disabled:opacity-40';

interface AccountSectionProps {
  // 현재 비밀번호를 확인할 로그인 이메일. 이메일이 없는 계정이면 null (비밀번호 변경을 보이지 않는다)
  email: string | null;
}

export function AccountSection({ email }: AccountSectionProps) {
  const [passwordOpen, setPasswordOpen] = useState(false);
  const [passwordBusy, setPasswordBusy] = useState(false);
  const [passwordSaved, setPasswordSaved] = useState(false);
  const passwordPanelId = useId();
  const passwordButtonRef = useRef<HTMLButtonElement>(null);
  const [logoutFailed, setLogoutFailed] = useState(false);
  const [deleteFailed, setDeleteFailed] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const dialogRef = useRef<HTMLDialogElement>(null);

  // 저장하면 입력 칸이 사라지므로 키보드 위치를 펼침 버튼으로 돌려놓는다.
  // 버튼의 비활성이 풀린 뒤(렌더 뒤)여야 포커스가 옮겨 간다
  useEffect(() => {
    if (passwordSaved) passwordButtonRef.current?.focus();
  }, [passwordSaved]);

  // 탈퇴 확인 창은 열 때 모달로 띄운다 (LoginDialog와 같은 방식)
  useEffect(() => {
    const dialog = dialogRef.current;
    if (dialog === null) return;
    if (confirmOpen && !dialog.open) dialog.showModal();
    if (!confirmOpen && dialog.open) dialog.close();
  }, [confirmOpen]);

  async function logout(): Promise<void> {
    const client = getBrowserClient();
    // 로그인 기능이 꺼져 있으면 로그인된 상태일 수 없다
    if (client === null) return;
    setLogoutFailed(false);
    const { error } = await client.auth.signOut();
    if (error) {
      console.warn('로그아웃 실패', error.name);
      setLogoutFailed(true);
      return;
    }
    window.location.replace('/');
  }

  async function deleteAccount(): Promise<void> {
    setDeleteFailed(false);
    setDeleting(true);
    try {
      const response = await fetch('/api/account/delete', { method: 'POST' });
      if (!response.ok) throw new Error(`탈퇴 실패 ${response.status}`);
      window.location.replace('/');
    } catch (error: unknown) {
      console.warn('탈퇴 실패', error instanceof Error ? error.name : '');
      setDeleting(false);
      setConfirmOpen(false);
      setDeleteFailed(true);
    }
  }

  function togglePassword(): void {
    setPasswordSaved(false);
    setPasswordOpen((open) => !open);
  }

  function finishPassword(): void {
    setPasswordOpen(false);
    setPasswordSaved(true);
  }

  return (
    <div>
      <div className="flex flex-wrap items-center gap-2 text-sm">
        {email !== null && (
          <button
            ref={passwordButtonRef}
            type="button"
            aria-expanded={passwordOpen}
            aria-controls={passwordPanelId}
            onClick={togglePassword}
            // 저장 중에 접으면 실패 안내가 사라지므로 끝날 때까지 막는다
            disabled={passwordBusy}
            className={`${PILL_CLASS} aria-expanded:bg-brand-soft`}
          >
            {copy.auth.changePassword.button}
          </button>
        )}
        <button type="button" onClick={() => void logout()} className={PILL_CLASS}>
          {copy.auth.logout}
        </button>
        <button type="button" onClick={() => setConfirmOpen(true)} className={PILL_CLASS}>
          {copy.mypage.deleteButton}
        </button>
        {logoutFailed && (
          <p role="alert" className="w-full text-sm text-ink">
            {copy.auth.logoutFailed}
          </p>
        )}
        {deleteFailed && (
          <p role="alert" className="w-full text-sm text-ink">
            {copy.mypage.deleteFailed}
          </p>
        )}
      </div>

      {email !== null && (
        <>
          <div id={passwordPanelId} hidden={!passwordOpen}>
            {/* 접으면 폼을 지워 입력한 비밀번호가 남지 않게 한다 */}
            {passwordOpen && (
              <div className="mt-4 border-t border-line pt-4">
                <PasswordChangeForm email={email} onBusyChange={setPasswordBusy} onSaved={finishPassword} />
              </div>
            )}
          </div>
          {/* 알림 영역은 미리 있어야 화면 읽기 도구가 나중에 들어온 문장을 읽는다 */}
          <p role="status" className="mt-3 text-sm text-ink empty:mt-0">
            {passwordSaved ? copy.auth.resetPage.done : null}
          </p>
        </>
      )}

      <dialog
        ref={dialogRef}
        onClose={() => setConfirmOpen(false)}
        className="m-auto w-[min(90vw,25rem)] rounded-lg bg-surface p-6 text-ink backdrop:bg-overlay sm:p-8"
      >
        <p className="leading-relaxed">{copy.auth.deleteConfirm}</p>
        <div className="mt-6 flex justify-end gap-2">
          <button
            type="button"
            onClick={() => setConfirmOpen(false)}
            disabled={deleting}
            className={PILL_CLASS}
          >
            {copy.mypage.deleteCancel}
          </button>
          {/* DESIGN.md 6-1: 탈퇴 확정 모달의 주요 버튼 (보라 채움) */}
          <button
            type="button"
            onClick={() => void deleteAccount()}
            disabled={deleting}
            className="h-11 rounded-full bg-brand px-5 font-bold text-white transition-colors hover:bg-brand-hover disabled:cursor-not-allowed disabled:opacity-40"
          >
            {copy.mypage.deleteSubmit}
          </button>
        </div>
      </dialog>
    </div>
  );
}
