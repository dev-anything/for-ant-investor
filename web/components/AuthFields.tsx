'use client';

// 로그인 창과 새 비밀번호 화면이 같이 쓰는 입력칸·버튼 (FS 9-11, DESIGN.md 5-6, 6-1, 6-2).
import { useId, type InputHTMLAttributes } from 'react';

import { PasswordInput } from '@/components/PasswordInput';

// 가운데 정렬인 로그인 창 안에서도 입력 글자와 placeholder는 왼쪽 (커서·눈 아이콘 자리가 흔들리지 않게)
const INPUT_CLASS =
  'h-12 w-full rounded-full border border-line bg-surface px-5 text-left text-base text-ink placeholder:text-muted';

type AuthFieldProps = Omit<InputHTMLAttributes<HTMLInputElement>, 'onChange' | 'className'> & {
  label: string;
  value: string;
  onValueChange: (value: string) => void;
  hint?: string;
  // 비밀번호 칸만: 바뀌면 다시 숨긴다 (`PasswordInput`)
  concealCount?: number;
};

export function AuthField({ label, value, onValueChange, hint, concealCount, type, ...inputProps }: AuthFieldProps) {
  const inputId = useId();
  const hintId = useId();
  const fieldProps: InputHTMLAttributes<HTMLInputElement> = {
    ...inputProps,
    id: inputId,
    value,
    onChange: (event) => onValueChange(event.target.value),
    'aria-describedby': hint !== undefined ? hintId : undefined,
    className: INPUT_CLASS,
  };

  return (
    <div className="space-y-1">
      <label htmlFor={inputId} className="block text-sm font-bold text-ink">
        {label}
        {hint !== undefined && (
          <span id={hintId} className="ml-2 text-meta font-normal text-ink-sub">
            {hint}
          </span>
        )}
      </label>
      {type === 'password' ? (
        <PasswordInput {...fieldProps} concealCount={concealCount} />
      ) : (
        <input {...fieldProps} type={type} />
      )}
    </div>
  );
}

// DESIGN.md 6-1: 주요 버튼 (보라 채움, 흰 글자)
export function AuthSubmit({ label, disabled }: { label: string; disabled: boolean }) {
  return (
    <button
      type="submit"
      disabled={disabled}
      className="h-12 w-full rounded-full bg-brand px-5 text-base font-bold text-white transition-colors hover:bg-brand-hover active:bg-brand-hover disabled:cursor-not-allowed disabled:bg-subtle disabled:text-muted"
    >
      {label}
    </button>
  );
}

export function AuthError({ message }: { message: string | null }) {
  if (message === null) return null;
  return (
    <p role="alert" className="text-sm text-ink">
      {message}
    </p>
  );
}
