import type { ReactNode } from 'react';

// DESIGN-V3 5-3: 종목 화면 밖 페이지의 낮은 표지 (서버 컴포넌트). 제목 + (선택) 보조 줄·오른쪽 동작.
// narrow는 좁은 입력 화면(비밀번호 설정·수신 거부)에서 제목을 아래 흰 상자와 같은 폭에 맞춘다
export function PageCover({
  title,
  titleId,
  action,
  narrow = false,
  children,
}: {
  title: string;
  titleId?: string;
  action?: ReactNode;
  narrow?: boolean;
  children?: ReactNode;
}) {
  const widthClass = narrow ? 'max-w-[448px] px-4 sm:px-6' : 'max-w-content px-4 sm:px-6';

  return (
    <header className="on-cover bg-cover text-on-cover">
      <div className={`mx-auto pb-6 pt-3 sm:pb-10 sm:pt-6 ${widthClass}`}>
        <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-3">
          <div className="min-w-0">
            <h1
              id={titleId}
              className="text-2xl font-extrabold leading-tight tracking-[-0.02em] [overflow-wrap:anywhere] sm:text-hero sm:leading-tight"
            >
              {title}
            </h1>
            {children && <div className="mt-2 text-sm text-on-cover-sub">{children}</div>}
          </div>
          {action}
        </div>
      </div>
    </header>
  );
}
