import React, { useRef, useState, useEffect, useCallback } from 'react';
import { ChevronLeft, ChevronRight, MoveHorizontal } from 'lucide-react';
import { MotionButton } from './MotionButton';

interface HorizontalDragRailProps {
  children: React.ReactNode;
  ariaLabel: string;
  hintText?: string;
}

export const HorizontalDragRail: React.FC<HorizontalDragRailProps> = ({
  children,
  ariaLabel,
  hintText = 'Arraste para os lados ou clique nas setas',
}) => {
  const railRef = useRef<HTMLDivElement>(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(true);
  const [isDragging, setIsDragging] = useState(false);

  const dragState = useRef({
    active: false,
    startX: 0,
    scrollLeft: 0,
    moved: false,
  });

  const updateScrollBounds = useCallback(() => {
    const el = railRef.current;
    if (!el) return;
    setCanScrollLeft(el.scrollLeft > 8);
    setCanScrollRight(el.scrollLeft + el.clientWidth < el.scrollWidth - 8);
  }, []);

  useEffect(() => {
    updateScrollBounds();
    const el = railRef.current;
    if (!el) return;
    const ro = new ResizeObserver(() => updateScrollBounds());
    ro.observe(el);
    window.addEventListener('resize', updateScrollBounds);
    return () => {
      ro.disconnect();
      window.removeEventListener('resize', updateScrollBounds);
    };
  }, [updateScrollBounds, children]);

  const scrollByDirection = (dir: -1 | 1) => {
    const el = railRef.current;
    if (!el) return;
    const step = Math.max(280, Math.round(el.clientWidth * 0.78));
    el.scrollBy({ left: dir * step, behavior: 'smooth' });
  };

  const handleMouseDown = (e: React.MouseEvent<HTMLDivElement>) => {
    const target = e.target as HTMLElement;
    if (target.closest('button, input, select, textarea, a, label')) return;
    const el = railRef.current;
    if (!el) return;
    dragState.current = {
      active: true,
      startX: e.pageX - el.offsetLeft,
      scrollLeft: el.scrollLeft,
      moved: false,
    };
    setIsDragging(true);
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!dragState.current.active) return;
    const el = railRef.current;
    if (!el) return;
    const x = e.pageX - el.offsetLeft;
    const delta = x - dragState.current.startX;
    if (Math.abs(delta) > 4) {
      dragState.current.moved = true;
    }
    e.preventDefault();
    el.scrollLeft = dragState.current.scrollLeft - delta * 1.25;
  };

  const endDrag = () => {
    if (!dragState.current.active) return;
    dragState.current.active = false;
    setIsDragging(false);
  };

  const handleClickCapture = (e: React.MouseEvent<HTMLDivElement>) => {
    if (dragState.current.moved) {
      e.preventDefault();
      e.stopPropagation();
      dragState.current.moved = false;
    }
  };

  return (
    <div className="space-y-3" role="region" aria-label={ariaLabel}>
      {/* Top Drag Indicator + Dual Arrows Bar */}
      <div className="flex items-center justify-between gap-3">
        <div className="inline-flex items-center gap-2 text-xs font-medium text-[var(--ink-muted)]">
          <MoveHorizontal className="w-3.5 h-3.5 text-[var(--accent)] shrink-0" />
          <span>{hintText}</span>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <MotionButton
            type="button"
            onClick={() => scrollByDirection(-1)}
            disabled={!canScrollLeft}
            aria-label="Deslizar para a esquerda"
            className="min-h-[40px] min-w-[40px] rounded-full bg-[var(--surface)] hover:bg-[var(--accent)] hover:text-white border border-[var(--border-strong)] text-[var(--ink)] shadow-sm flex items-center justify-center transition-colors cursor-pointer disabled:opacity-30 disabled:cursor-not-allowed"
          >
            <ChevronLeft className="w-4 h-4" />
          </MotionButton>
          <MotionButton
            type="button"
            onClick={() => scrollByDirection(1)}
            disabled={!canScrollRight}
            aria-label="Deslizar para a direita"
            className="min-h-[40px] min-w-[40px] rounded-full bg-[var(--surface)] hover:bg-[var(--accent)] hover:text-white border border-[var(--border-strong)] text-[var(--ink)] shadow-sm flex items-center justify-center transition-colors cursor-pointer disabled:opacity-30 disabled:cursor-not-allowed"
          >
            <ChevronRight className="w-4 h-4" />
          </MotionButton>
        </div>
      </div>

      {/* Carousel Viewport with Floating Left/Right Arrows */}
      <div className="relative group">
        {/* Left Floating Arrow */}
        {canScrollLeft && (
          <div className="hidden sm:flex items-center absolute left-2 top-1/2 -translate-y-1/2 z-20 pointer-events-none">
            <MotionButton
              type="button"
              onClick={() => scrollByDirection(-1)}
              aria-label="Anterior"
              className="pointer-events-auto w-11 h-11 rounded-full bg-[var(--surface-elevated)] hover:bg-[var(--accent)] border border-[var(--border-strong)] text-[var(--ink)] hover:text-white shadow-lg backdrop-blur-md flex items-center justify-center transition-colors cursor-pointer"
            >
              <ChevronLeft className="w-5 h-5" />
            </MotionButton>
          </div>
        )}

        {/* Right Floating Arrow */}
        {canScrollRight && (
          <div className="hidden sm:flex items-center absolute right-2 top-1/2 -translate-y-1/2 z-20 pointer-events-none">
            <MotionButton
              type="button"
              onClick={() => scrollByDirection(1)}
              aria-label="Próximo"
              className="pointer-events-auto w-11 h-11 rounded-full bg-[var(--surface-elevated)] hover:bg-[var(--accent)] border border-[var(--border-strong)] text-[var(--ink)] hover:text-white shadow-lg backdrop-blur-md flex items-center justify-center transition-colors cursor-pointer"
            >
              <ChevronRight className="w-5 h-5" />
            </MotionButton>
          </div>
        )}

        {/* Subtle Edge Gradients */}
        {canScrollLeft && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute left-0 top-0 bottom-2 w-7 sm:w-10 bg-gradient-to-r from-[var(--bg)] to-transparent z-10"
          />
        )}
        {canScrollRight && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute right-0 top-0 bottom-2 w-7 sm:w-10 bg-gradient-to-l from-[var(--bg)] to-transparent z-10"
          />
        )}

        {/* Draggable Scroll Track */}
        <div
          ref={railRef}
          onScroll={updateScrollBounds}
          onMouseDown={handleMouseDown}
          onMouseMove={handleMouseMove}
          onMouseUp={endDrag}
          onMouseLeave={endDrag}
          onClickCapture={handleClickCapture}
          className={`flex gap-4 overflow-x-auto pb-3 pt-0.5 scroll-smooth no-scrollbar select-none ${
            isDragging ? 'cursor-grabbing scroll-auto' : 'cursor-grab'
          }`}
        >
          {children}
        </div>
      </div>
    </div>
  );
};
