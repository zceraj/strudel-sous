/**
 * Keyboard and pointer drag-and-drop coordination for track reordering; keeps focus and drop targets accessible.
 */
import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from 'react';
import type { Track } from '../model';

interface Drag {
  id: string;
  to: number;
  active: boolean;
  keyboard: boolean;
  x: number;
  y: number;
  startY: number;
}
/** Pointer/touch and keyboard share one staged move; only a completed drop writes history. */
export function useTrackReorder(tracks: Track[], onReorder?: (id: string, to: number) => void) {
  const list = useRef<HTMLUListElement>(null),
    handle = useRef<HTMLButtonElement | null>(null);
  const intent = useRef<Drag | null>(null),
    latest = useRef({ tracks, onReorder });
  latest.current = { tracks, onReorder };
  const [drag, setDrag] = useState<Drag | null>(null),
    [notice, setNotice] = useState('');
  const update = (next: Drag) => {
    intent.current = next;
    setDrag({ ...next });
  };
  const finish = (cancel = false, restoreFocus = true) => {
    const d = intent.current;
    if (!d) return;
    intent.current = null;
    setDrag(null);
    const t = latest.current.tracks.find((t) => t.id === d.id);
    if (!cancel && d.active) {
      latest.current.onReorder?.(d.id, d.to);
      setNotice(`${t?.name ?? 'Track'} moved to position ${d.to + 1}.`);
    } else if (d.active) setNotice('Track move cancelled.');
    if (restoreFocus)
      requestAnimationFrame(() => handle.current?.isConnected && handle.current.focus({ preventScroll: true }));
  };
  const point = (y: number) => {
    const d = intent.current;
    if (!d || d.keyboard) return;
    const active = d.active || Math.abs(y - d.startY) > 5;
    const others = [...(list.current?.querySelectorAll<HTMLElement>('[data-track-id]') ?? [])].filter(
      (el) => el.dataset.trackId !== d.id,
    );
    const to = others.filter(
      (el) => y >= el.getBoundingClientRect().top + el.getBoundingClientRect().height / 2,
    ).length;
    if (active !== d.active || to !== d.to) update({ ...d, y, active, to });
    else d.y = y;
  };
  const pointRef = useRef(point),
    finishRef = useRef(finish);
  pointRef.current = point;
  finishRef.current = finish;
  useEffect(() => {
    const move = (e: globalThis.PointerEvent) => {
      if (intent.current && !intent.current.keyboard) {
        e.preventDefault();
        pointRef.current(e.clientY);
      }
    };
    const up = () => {
      if (intent.current && !intent.current.keyboard) finishRef.current();
    };
    const cancel = () => finishRef.current(true);
    window.addEventListener('pointermove', move, { passive: false });
    window.addEventListener('pointerup', up);
    window.addEventListener('pointercancel', cancel);
    window.addEventListener('blur', cancel);
    return () => {
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', up);
      window.removeEventListener('pointercancel', cancel);
      window.removeEventListener('blur', cancel);
    };
  }, []);
  useEffect(() => {
    if (!drag?.active || drag.keyboard) return;
    let frame: number;
    const scroll = () => {
      const el = list.current,
        d = intent.current;
      if (!el || !d || d.keyboard) return;
      const rect = el.getBoundingClientRect();
      const delta = d.y < rect.top + 36 ? -10 : d.y > rect.bottom - 36 ? 10 : 0;
      if (delta) {
        el.scrollTop += delta;
        pointRef.current(d.y);
      }
      frame = requestAnimationFrame(scroll);
    };
    frame = requestAnimationFrame(scroll);
    return () => cancelAnimationFrame(frame);
  }, [drag?.active, drag?.keyboard]);
  const pointer = (e: PointerEvent<HTMLButtonElement>, id: string) => {
    if (!onReorder || e.button !== 0) return;
    e.preventDefault();
    e.stopPropagation();
    e.currentTarget.focus();
    handle.current = e.currentTarget;
    e.currentTarget.setPointerCapture?.(e.pointerId);
    update({
      id,
      to: tracks.findIndex((t) => t.id === id),
      active: false,
      keyboard: false,
      x: e.clientX,
      y: e.clientY,
      startY: e.clientY,
    });
  };
  const key = (e: KeyboardEvent<HTMLButtonElement>, id: string) => {
    if (!onReorder) return;
    if (e.key === 'Escape' && intent.current) {
      e.preventDefault();
      finish(true);
      return;
    }
    if (e.key === ' ' || e.key === 'Enter') {
      e.preventDefault();
      e.stopPropagation();
      if (intent.current?.keyboard) {
        finish();
        return;
      }
      handle.current = e.currentTarget;
      const to = tracks.findIndex((t) => t.id === id);
      update({ id, to, active: true, keyboard: true, x: 0, y: 0, startY: 0 });
      setNotice(`Lifted ${tracks[to].name}. Use Up, Down, Home or End, then Space to drop; Escape cancels.`);
      return;
    }
    const d = intent.current;
    if (!d?.keyboard) return;
    const change = e.key === 'ArrowUp' ? -1 : e.key === 'ArrowDown' ? 1 : 0;
    if (change || e.key === 'Home' || e.key === 'End') {
      e.preventDefault();
      const to =
        e.key === 'Home'
          ? 0
          : e.key === 'End'
            ? tracks.length - 1
            : Math.max(0, Math.min(tracks.length - 1, d.to + change));
      update({ ...d, to });
      setNotice(`Position ${to + 1} of ${tracks.length}. Space drops; Escape cancels.`);
    }
  };
  const others = tracks.filter((t) => t.id !== drag?.id);
  return {
    list,
    pointer,
    key,
    notice,
    cancel: () => finish(true),
    blur: () => {
      if (intent.current?.keyboard) finish(true, false);
    },
    dragged: drag?.active ? drag.id : null,
    before: drag?.active ? others[drag.to]?.id : null,
    atEnd: !!drag?.active && drag.to === others.length,
  };
}
