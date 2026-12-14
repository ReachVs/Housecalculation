import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Check, ChevronDown } from 'lucide-react';

export interface CellSelectOption {
  value: string;
  label: string;
  dotClass?: string;
  icon?: React.ReactNode;
}

interface CellSelectPopoverProps {
  value: string;
  options: CellSelectOption[];
  onChange: (value: string) => void;
  ariaLabel: string;
  rowIndex: number;
  colIndex: number;
  onCellKeyDown?: (e: React.KeyboardEvent<HTMLElement>) => void;
}

export const CellSelectPopover: React.FC<CellSelectPopoverProps> = ({
  value,
  options,
  onChange,
  ariaLabel,
  rowIndex,
  colIndex,
  onCellKeyDown,
}) => {
  const [open, setOpen] = useState(false);
  const [highlightedIndex, setHighlightedIndex] = useState(0);
  const [menuPos, setMenuPos] = useState<{
    top: number;
    left: number;
    width: number;
    openUpward: boolean;
  } | null>(null);

  const triggerRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  const selected = options.find((o) => o.value === value) ?? options[0];

  // Compute floating popover position anchored to cell trigger, flipping upward near viewport bottom
  useLayoutEffect(() => {
    if (!open || !triggerRef.current) return;

    const updatePos = () => {
      if (!triggerRef.current) return;
      const rect = triggerRef.current.getBoundingClientRect();
      const estimatedMenuHeight = Math.min(options.length * 36 + 12, 280);
      const spaceBelow = window.innerHeight - rect.bottom - 16;
      const openUpward = spaceBelow < estimatedMenuHeight && rect.top > estimatedMenuHeight;

      const width = Math.min(Math.max(rect.width, 196), window.innerWidth - 24);
      const left = Math.max(12, Math.min(rect.left, window.innerWidth - width - 12));

      setMenuPos({
        top: openUpward ? rect.top - 6 : rect.bottom + 4,
        left,
        width,
        openUpward,
      });
    };

    updatePos();
    window.addEventListener('resize', updatePos);
    window.addEventListener('scroll', updatePos, true);
    return () => {
      window.removeEventListener('resize', updatePos);
      window.removeEventListener('scroll', updatePos, true);
    };
  }, [open, options.length]);

  // Close on click outside or Escape, support ArrowUp/ArrowDown/Enter inside menu
  useEffect(() => {
    if (!open) return;

    const currentIdx = Math.max(
      0,
      options.findIndex((o) => o.value === value)
    );
    setHighlightedIndex(currentIdx);

    const handlePointerDown = (e: MouseEvent) => {
      const target = e.target as Node;
      if (
        menuRef.current?.contains(target) ||
        triggerRef.current?.contains(target)
      ) {
        return;
      }
      setOpen(false);
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        setOpen(false);
        triggerRef.current?.focus();
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        setHighlightedIndex((prev) => (prev + 1) % options.length);
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setHighlightedIndex((prev) => (prev - 1 + options.length) % options.length);
      } else if (e.key === 'Enter') {
        e.preventDefault();
        const chosen = options[highlightedIndex];
        if (chosen) {
          onChange(chosen.value);
        }
        setOpen(false);
        triggerRef.current?.focus();
      }
    };

    window.addEventListener('mousedown', handlePointerDown);
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('mousedown', handlePointerDown);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [open, options, value, highlightedIndex, onChange]);

  const handleTriggerKeyDown = (e: React.KeyboardEvent<HTMLButtonElement>) => {
    if (open) return;

    if (e.key === ' ' || e.key === 'F4') {
      e.preventDefault();
      setOpen(true);
      return;
    }

    onCellKeyDown?.(e);
  };

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        role="combobox"
        aria-expanded={open}
        aria-haspopup="listbox"
        aria-label={ariaLabel}
        data-cell-row={rowIndex}
        data-cell-col={colIndex}
        onClick={() => setOpen((prev) => !prev)}
        onKeyDown={handleTriggerKeyDown}
        className={`sheet-cell-input khmer-text w-full h-11 px-2.5 flex items-center justify-between gap-1.5 text-left text-[14.5px] font-medium text-[#1c1a30] bg-transparent hover:bg-[#f2f1fb] transition-colors cursor-pointer ${
          open ? 'bg-[#f0effb] ring-2 ring-inset ring-[#564ec2]' : ''
        }`}
      >
        <span className="flex items-center gap-2.5 min-w-0">
          {selected?.dotClass && (
            <span
              aria-hidden="true"
              className={`w-2.5 h-2.5 rounded-full shrink-0 ${selected.dotClass}`}
            />
          )}
          {selected?.icon && (
            <span className="text-slate-600 shrink-0 flex items-center">
              {selected.icon}
            </span>
          )}
          <span className="truncate">{selected?.label ?? ''}</span>
        </span>
        <ChevronDown
          className={`w-4 h-4 shrink-0 transition-transform duration-150 ${
            open ? 'rotate-180 text-[#564ec2]' : 'text-slate-500'
          }`}
        />
      </button>

      {open &&
        menuPos &&
        createPortal(
          <div
            ref={menuRef}
            role="listbox"
            aria-label={ariaLabel}
            style={{
              position: 'fixed',
              top: menuPos.top,
              left: menuPos.left,
              width: menuPos.width,
              transform: menuPos.openUpward ? 'translateY(-100%)' : undefined,
            }}
            className="animate-apple-materialize z-50 bg-white/95 backdrop-blur-xl rounded-xl border border-[#e4e3f0] shadow-[0_12px_32px_rgba(28,26,48,0.14)] p-1 max-h-72 overflow-y-auto"
          >
            {options.map((opt, idx) => {
              const isSelected = opt.value === value;
              const isHighlighted = idx === highlightedIndex;
              return (
                <button
                  key={opt.value}
                  type="button"
                  role="option"
                  aria-selected={isSelected}
                  onMouseEnter={() => setHighlightedIndex(idx)}
                  onClick={() => {
                    onChange(opt.value);
                    setOpen(false);
                    triggerRef.current?.focus();
                  }}
                  className={`apple-press khmer-text w-full px-3 py-2.5 rounded-lg flex items-center justify-between gap-2 text-left text-[15px] cursor-pointer transition-colors ${
                    isSelected
                      ? 'bg-[#efeffc] text-[#252340] font-semibold'
                      : isHighlighted
                      ? 'bg-[#f6f5fb] text-[#1c1a30] font-medium'
                      : 'text-slate-800 font-medium'
                  }`}
                >
                  <span className="flex items-center gap-2.5 min-w-0">
                    {opt.dotClass && (
                      <span
                        aria-hidden="true"
                        className={`w-2.5 h-2.5 rounded-full shrink-0 ${opt.dotClass}`}
                      />
                    )}
                    {opt.icon && (
                      <span
                        className={`shrink-0 flex items-center ${
                          isSelected ? 'text-[#564ec2]' : 'text-slate-500'
                        }`}
                      >
                        {opt.icon}
                      </span>
                    )}
                    <span className="truncate">{opt.label}</span>
                  </span>
                  {isSelected && (
                    <Check className="w-4 h-4 text-[#564ec2] shrink-0" />
                  )}
                </button>
              );
            })}
          </div>,
          document.body
        )}
    </>
  );
};
