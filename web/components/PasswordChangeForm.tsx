'use client';

// 마이페이지 계정 칸의 비밀번호 변경 (PRD F-11, 존댓말 예외). 현재 비밀번호를 확인한 뒤 저장하며 로그인 상태는 유지된다.
// 비밀번호는 브라우저에서 Supabase Auth로 바로 보낸다 (우리 서버를 거치지 않음).
import { useState, type FormEvent } from 'react';

import { AuthError, AuthField, AuthSubmit } from '@/components/AuthFields';
import { checkPasswordChange, PASSWORD_MIN_LENGTH, type PasswordChangeProblem } from '@/lib/auth';
import { updatePassword, verifyCurrentPassword } from '@/lib/auth-client';
import { copy } from '@/lib/copy';

interface PasswordChangeFormProps {
  email: string;
  onBusyChange: (isBusy: boolean) => void;
  onSaved: () => void;
}

function problemMessage(problem: PasswordChangeProblem): string {
  return problem === 'empty' ? copy.auth.emptyPassword : copy.auth.passwordProblem[problem];
}

/** 현재 비밀번호 확인 → 저장. 성공하면 null, 아니면 보여 줄 오류 문장. */
async function changePassword(email: string, current: string, next: string): Promise<string | null> {
  const verified = await verifyCurrentPassword(email, current);
  if (verified === 'invalid') return copy.auth.changePassword.wrongCurrent;
  if (verified === 'failed') return copy.auth.resetPage.failure.failed;
  const saved = await updatePassword(next);
  return saved === 'ok' ? null : copy.auth.resetPage.failure[saved];
}

export function PasswordChangeForm({ email, onBusyChange, onSaved }: PasswordChangeFormProps) {
  const [current, setCurrent] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [isBusy, setIsBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function changeBusy(next: boolean): void {
    setIsBusy(next);
    onBusyChange(next);
  }

  async function save(): Promise<void> {
    const problem = checkPasswordChange(current, password, confirm);
    if (problem !== null) return setError(problemMessage(problem));
    setError(null);
    changeBusy(true);
    const failure = await changePassword(email, current, password);
    changeBusy(false);
    if (failure === null) return onSaved();
    setError(failure);
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>): void {
    event.preventDefault();
    if (!isBusy) void save();
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-4">
      {/* 비밀번호 관리자가 어느 계정의 비밀번호인지 알 수 있게 하는 숨은 칸 */}
      <input type="email" autoComplete="username" value={email} readOnly hidden />
      <AuthField
        label={copy.auth.changePassword.currentLabel}
        type="password"
        autoComplete="current-password"
        value={current}
        onValueChange={setCurrent}
      />
      <AuthField
        label={copy.auth.newPasswordLabel}
        hint={copy.auth.passwordHint(PASSWORD_MIN_LENGTH)}
        type="password"
        autoComplete="new-password"
        value={password}
        onValueChange={setPassword}
      />
      <AuthField
        label={copy.auth.confirmLabel}
        type="password"
        autoComplete="new-password"
        value={confirm}
        onValueChange={setConfirm}
      />
      <AuthError message={error} />
      <AuthSubmit label={isBusy ? copy.auth.pending : copy.auth.resetPage.submit} disabled={isBusy} />
    </form>
  );
}
