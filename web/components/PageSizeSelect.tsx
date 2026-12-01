'use client';

import { Check, ChevronDown } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useEffect, useId, useRef, useState, type KeyboardEvent } from 'react';
import { copy } from '@/lib/copy';
import { listHref, SCREENER_SIZES, type ListLink, type ScreenerSize } from '@/lib/params';
import { nextActiveIndex } from '@/lib/search-view';

// FS 7장 PageSizeSelect: 쪽당 개수 상자 (10 / 20 / 50, PRD 4장 F-07).
// onChange(스크리너) 또는 link(업종 목록: 고르면 1쪽 주소로 이동, FS 9-2)를 쓴다.
// 2026-12-01: 네이티브 <select>는 펼친 목록이 OS 모양이라, DESIGN-V3 4장(알약 버튼 + 흰 16px 드롭다운·1px 테두리)에
// 맞추려고 WAI-ARIA listbox 버튼 패턴으로 직접 그린다.
export function PageSizeSelect({
  size,
  onChange,
  link,
}: {
  size: ScreenerSize;
  onChange?: (size: ScreenerSize) => void;
  link?: ListLink;
}) {
  const router = useRouter();
  const labelId = useId();
  const buttonId = useId();
  const listId = useId();
  const optionId = (index: number) => `${listId}-option-${index}`;

  const [isOpen, setIsOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const listRef = useRef<HTMLUListElement>(null);

  // 열리면 목록으로 포커스를 옮겨 화살표·Enter를 받는다
  useEffect(() => {
    if (isOpen) listRef.current?.focus();
  }, [isOpen]);

  const handleChange = (next: ScreenerSize) => {
    if (next === size) return;
    if (onChange) {
      onChange(next);
      return;
    }
    // 개수를 바꾸면 1쪽으로 간다 (쪽 번호는 새 개수에서 의미가 없다)
    if (link) router.push(listHref(link.path, { ...link.state, size: next, page: 1 }, link.defaults));
  };

  const open = () => {
    setActive(SCREENER_SIZES.indexOf(size));
    setIsOpen(true);
  };

  // 닫을 때 포커스를 버튼으로 돌려 키보드 사용자가 제자리에 남게 한다
  const close = (shouldRefocus: boolean) => {
    setIsOpen(false);
    setActive(-1);
    if (shouldRefocus) buttonRef.current?.focus();
  };

  const choose = (index: number) => {
    close(true);
    handleChange(SCREENER_SIZES[index]);
  };

  const handleButtonKeyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
    if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') return;
    event.preventDefault();
    open();
  };

  const handleListKeyDown = (event: KeyboardEvent<HTMLUListElement>) => {
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault();
      setActive(nextActiveIndex(active, SCREENER_SIZES.length, event.key === 'ArrowDown' ? 'down' : 'up'));
    } else if (event.key === 'Home' || event.key === 'End') {
      event.preventDefault();
      setActive(event.key === 'Home' ? 0 : SCREENER_SIZES.length - 1);
    } else if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      if (active >= 0) choose(active);
    } else if (event.key === 'Escape') {
      event.preventDefault();
      close(true);
    } else if (event.key === 'Tab') {
      close(false);
    }
  };

  return (
    <div className="inline-flex items-center gap-2 text-sm text-ink-sub">
      <span id={labelId}>{copy.screener.sizeLabel}</span>
      <div className="relative">
        <button
          ref={buttonRef}
          id={buttonId}
          type="button"
          aria-haspopup="listbox"
          aria-expanded={isOpen}
          aria-controls={listId}
          aria-labelledby={`${labelId} ${buttonId}`}
          onClick={() => (isOpen ? close(false) : open())}
          onKeyDown={handleButtonKeyDown}
          className={`inline-flex h-10 items-center gap-1.5 rounded-full border bg-surface pl-4 pr-3 text-sm font-semibold text-ink transition-colors hover:border-brand ${
            isOpen ? 'border-brand' : 'border-line'
          }`}
        >
          {copy.screener.sizeOption(size)}
          <ChevronDown
            size={16}
            strokeWidth={2}
            aria-hidden="true"
            className={`text-ink-sub transition-transform motion-reduce:transition-none ${isOpen ? 'rotate-180' : ''}`}
          />
        </button>
        {isOpen && (
          <ul
            id={listId}
            role="listbox"
            tabIndex={-1}
            aria-labelledby={labelId}
            aria-activedescendant={active >= 0 ? optionId(active) : undefined}
            ref={listRef}
            onKeyDown={handleListKeyDown}
            onBlur={() => close(false)}
            // 항목을 누를 때 목록의 포커스가 빠져 blur로 먼저 닫히는 것을 막는다
            onMouseDown={(event) => event.preventDefault()}
            className="absolute right-0 z-20 mt-2 min-w-full overflow-hidden rounded-md border border-line bg-surface py-1.5 outline-none"
          >
            {SCREENER_SIZES.map((option, index) => {
              const isSelected = option === size;
              return (
                <li
                  key={option}
                  id={optionId(index)}
                  role="option"
                  aria-selected={isSelected}
                  onMouseEnter={() => setActive(index)}
                  onClick={() => choose(index)}
                  className={`flex cursor-pointer items-center justify-between gap-3 whitespace-nowrap px-4 py-2 text-sm ${
                    index === active ? 'bg-subtle' : ''
                  } ${isSelected ? 'font-bold text-brand' : 'text-ink'}`}
                >
                  {copy.screener.sizeOption(option)}
                  <Check
                    size={16}
                    strokeWidth={2.5}
                    aria-hidden="true"
                    className={isSelected ? 'text-brand' : 'invisible'}
                  />
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </div>
  );
}
