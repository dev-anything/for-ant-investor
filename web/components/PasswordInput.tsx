'use client';

// 모든 비밀번호 칸의 입력칸 + 보기·숨기기 버튼 (PRD F-11). 칸마다 따로 동작한다.
import { Eye, EyeOff } from 'lucide-react';
import { useState, type InputHTMLAttributes } from 'react';

import { copy } from '@/lib/copy';

export type PasswordInputProps = Omit<InputHTMLAttributes<HTMLInputElement>, 'type'> & {
  // 이 값이 바뀌면 다시 숨긴다. 폼이 화면에 남은 채 제출에 성공했을 때 올린다
  concealCount?: number;
};

export function PasswordInput({ concealCount = 0, className = '', ...inputProps }: PasswordInputProps) {
  // 보기를 누른 시점의 concealCount. 값이 달라지면 effect 없이 숨김으로 돌아간다
  const [revealedAt, setRevealedAt] = useState<number | null>(null);
  const isVisible = revealedAt === concealCount;
  const Icon = isVisible ? EyeOff : Eye;

  return (
    <div className="relative">
      <input
        // 글자로 보일 때 맞춤법 검사(외부로 보낼 수 있음)·자동 대문자·자동 고침이 비밀번호에 닿지 않게 한다
        spellCheck={false}
        autoCapitalize="none"
        autoCorrect="off"
        {...inputProps}
        type={isVisible ? 'text' : 'password'}
        // 오른쪽 여백은 버튼 자리. Edge가 따로 넣는 보기 버튼은 겹치므로 숨긴다
        className={`${className} pr-14 [&::-ms-reveal]:hidden`}
      />
      <button
        type="button"
        aria-label={isVisible ? copy.auth.passwordToggle.hide : copy.auth.passwordToggle.show}
        aria-controls={inputProps.id}
        onClick={() => setRevealedAt(isVisible ? null : concealCount)}
        className="absolute right-1 top-1/2 flex size-10 -translate-y-1/2 items-center justify-center rounded-full text-muted transition-colors hover:text-ink"
      >
        <Icon aria-hidden="true" className="size-5" />
      </button>
    </div>
  );
}
