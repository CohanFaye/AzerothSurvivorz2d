import { useEffect, useRef, useState } from 'react';
import { findNextFocusableIndex, NavDir, readGamepadInput } from './gamepad';

interface UseGamepadUIOptions {
  /** Enable controller navigation for menus & modals. Turn off during active combat/level-up handled by engine. */
  enabled: boolean;
  onStart?: () => void;
  onBack?: () => void;
  onX?: () => void;
  onY?: () => void;
  onSelect?: () => void;
}

const REPEAT_DELAY_MS = 320;
const REPEAT_INTERVAL_MS = 120;

function getFirstActiveGamepad(): Gamepad | null {
  if (typeof navigator === 'undefined' || typeof navigator.getGamepads !== 'function') {
    return null;
  }
  const pads = navigator.getGamepads();
  for (let i = 0; i < pads.length; i++) {
    const gp = pads[i];
    if (gp && gp.connected) return gp;
  }
  return null;
}

function getActiveScope(): HTMLElement {
  const candidates = [
    document.querySelector<HTMLElement>('[data-confirm-modal="true"]'),
    document.querySelector<HTMLElement>('[data-testid="dungeon-difficulty-modal"]'),
    document.querySelector<HTMLElement>('.obsidian-modal'),
    document.querySelector<HTMLElement>('.obsidian-surface'),
    document.querySelector<HTMLElement>('[data-testid="website-home"]'),
  ];
  for (const el of candidates) {
    if (el && el.getBoundingClientRect().width > 0) return el;
  }
  return document.body;
}

function getFocusableElements(scope: HTMLElement): HTMLElement[] {
  const raw = scope.querySelectorAll<HTMLElement>(
    'button:not(:disabled), [role="tab"]:not(:disabled), input[type="range"]:not(:disabled)'
  );
  const out: HTMLElement[] = [];
  for (let i = 0; i < raw.length; i++) {
    const el = raw[i];
    if (el.getAttribute('aria-hidden') === 'true') continue;
    const rect = el.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) continue;
    const style = window.getComputedStyle(el);
    if (style.visibility === 'hidden' || style.display === 'none' || style.pointerEvents === 'none') {
      continue;
    }
    out.push(el);
  }
  return out;
}

function cycleActiveTab(scope: HTMLElement, delta: -1 | 1, focusedEl: HTMLElement | null): boolean {
  const focusedTablist = focusedEl?.closest<HTMLElement>('[role="tablist"]') ?? null;
  let targetList: HTMLElement | null =
    focusedTablist && scope.contains(focusedTablist) && focusedTablist.getBoundingClientRect().width > 0
      ? focusedTablist
      : null;

  if (!targetList) {
    const tablists = scope.querySelectorAll<HTMLElement>('[role="tablist"]');
    for (let i = 0; i < tablists.length; i++) {
      const tl = tablists[i];
      const r = tl.getBoundingClientRect();
      if (r.width > 0 && r.height > 0) {
        targetList = tl;
        break;
      }
    }
  }
  if (!targetList) return false;
  const tabs = Array.from(targetList.querySelectorAll<HTMLElement>('[role="tab"]:not(:disabled)'));
  if (tabs.length < 2) return false;
  const curIdx = tabs.findIndex((t) => t.getAttribute('aria-selected') === 'true');
  const nextIdx = ((curIdx >= 0 ? curIdx : 0) + delta + tabs.length) % tabs.length;
  tabs[nextIdx].click();
  return true;
}

function setGpFocusClass(el: HTMLElement | null): void {
  const prev = document.querySelectorAll('.gp-focus');
  for (let i = 0; i < prev.length; i++) {
    if (prev[i] !== el) prev[i].classList.remove('gp-focus');
  }
  if (el) {
    el.classList.add('gp-focus');
    el.scrollIntoView({ block: 'nearest', inline: 'nearest' });
  }
}

export function clearGamepadFocus(): void {
  const prev = document.querySelectorAll('.gp-focus');
  for (let i = 0; i < prev.length; i++) {
    prev[i].classList.remove('gp-focus');
  }
}

export function useGamepadUI(options: UseGamepadUIOptions): { connected: boolean } {
  const [connected, setConnected] = useState<boolean>(() => Boolean(getFirstActiveGamepad()));
  const optionsRef = useRef(options);
  optionsRef.current = options;

  const focusedElRef = useRef<HTMLElement | null>(null);
  const prevButtonsRef = useRef({
    confirm: false,
    back: false,
    start: false,
    select: false,
    x: false,
    y: false,
    lb: false,
    rb: false,
    up: false,
    down: false,
    left: false,
    right: false,
  });
  const holdDirRef = useRef<NavDir | null>(null);
  const holdNextAtRef = useRef<number>(0);

  useEffect(() => {
    const onConnect = () => setConnected(true);
    const onDisconnect = () => setConnected(Boolean(getFirstActiveGamepad()));
    const onMouseActivity = () => {
      if (focusedElRef.current) {
        focusedElRef.current = null;
        clearGamepadFocus();
      }
    };
    window.addEventListener('gamepadconnected', onConnect);
    window.addEventListener('gamepaddisconnected', onDisconnect);
    window.addEventListener('mousemove', onMouseActivity, { passive: true });
    window.addEventListener('mousedown', onMouseActivity, { passive: true });
    return () => {
      window.removeEventListener('gamepadconnected', onConnect);
      window.removeEventListener('gamepaddisconnected', onDisconnect);
      window.removeEventListener('mousemove', onMouseActivity);
      window.removeEventListener('mousedown', onMouseActivity);
      clearGamepadFocus();
    };
  }, []);

  useEffect(() => {
    if (!options.enabled) {
      focusedElRef.current = null;
      clearGamepadFocus();
      holdDirRef.current = null;
      return;
    }

    let rafId = 0;
    const step = (now: number) => {
      const gp = getFirstActiveGamepad();
      const isConn = Boolean(gp);
      setConnected((prev) => (prev === isConn ? prev : isConn));

      const snap = readGamepadInput(gp);
      const prev = prevButtonsRef.current;

      const confirmEdge = snap.confirmPressed && !prev.confirm;
      const backEdge = snap.backPressed && !prev.back;
      const startEdge = snap.startPressed && !prev.start;
      const selectEdge = snap.selectPressed && !prev.select;
      const xEdge = snap.xPressed && !prev.x;
      const yEdge = snap.yPressed && !prev.y;
      const lbEdge = snap.lbPressed && !prev.lb;
      const rbEdge = snap.rbPressed && !prev.rb;

      prevButtonsRef.current = {
        confirm: snap.confirmPressed,
        back: snap.backPressed,
        start: snap.startPressed,
        select: snap.selectPressed,
        x: snap.xPressed,
        y: snap.yPressed,
        lb: snap.lbPressed,
        rb: snap.rbPressed,
        up: snap.navUpPressed,
        down: snap.navDownPressed,
        left: snap.navLeftPressed,
        right: snap.navRightPressed,
      };

      const activeDir: NavDir | null = snap.navUpPressed
        ? 'up'
        : snap.navDownPressed
          ? 'down'
          : snap.navLeftPressed
            ? 'left'
            : snap.navRightPressed
              ? 'right'
              : null;

      let fireDir: NavDir | null = null;
      if (activeDir) {
        if (holdDirRef.current !== activeDir) {
          holdDirRef.current = activeDir;
          holdNextAtRef.current = now + REPEAT_DELAY_MS;
          fireDir = activeDir;
        } else if (now >= holdNextAtRef.current) {
          holdNextAtRef.current = now + REPEAT_INTERVAL_MS;
          fireDir = activeDir;
        }
      } else {
        holdDirRef.current = null;
      }

      if (gp) {
        const opts = optionsRef.current;
        const scope = getActiveScope();

        if (backEdge && opts.onBack) {
          focusedElRef.current = null;
          clearGamepadFocus();
          opts.onBack();
        } else if (startEdge && opts.onStart) {
          opts.onStart();
        } else if (yEdge && opts.onY) {
          opts.onY();
        } else if (xEdge && opts.onX) {
          opts.onX();
        } else if (selectEdge && opts.onSelect) {
          opts.onSelect();
        } else if (lbEdge) {
          cycleActiveTab(scope, -1, focusedElRef.current);
          focusedElRef.current = null;
          clearGamepadFocus();
        } else if (rbEdge) {
          cycleActiveTab(scope, 1, focusedElRef.current);
          focusedElRef.current = null;
          clearGamepadFocus();
        } else if (fireDir) {
          const cur = focusedElRef.current;
          // Adjust volume sliders with left/right when focused
          if (
            cur &&
            cur.tagName === 'INPUT' &&
            (cur as HTMLInputElement).type === 'range' &&
            (fireDir === 'left' || fireDir === 'right')
          ) {
            const slider = cur as HTMLInputElement;
            const stepVal = Number(slider.step) || 5;
            const min = Number(slider.min) || 0;
            const max = Number(slider.max) || 100;
            const nextVal = Math.max(
              min,
              Math.min(max, Number(slider.value) + (fireDir === 'right' ? stepVal : -stepVal))
            );
            const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')?.set;
            setter?.call(slider, String(nextVal));
            slider.dispatchEvent(new Event('input', { bubbles: true }));
            slider.dispatchEvent(new Event('change', { bubbles: true }));
          } else {
            const items = getFocusableElements(scope);
            if (items.length > 0) {
              const curIdx = cur ? items.indexOf(cur) : -1;
              const nextIdx =
                curIdx === -1
                  ? 0
                  : findNextFocusableIndex(
                      items.map((el) => el.getBoundingClientRect()),
                      curIdx,
                      fireDir
                    );
              const nextEl = items[nextIdx] ?? items[0];
              focusedElRef.current = nextEl;
              setGpFocusClass(nextEl);
            }
          }
        } else if (confirmEdge) {
          const cur = focusedElRef.current;
          if (cur && scope.contains(cur) && document.body.contains(cur)) {
            cur.click();
          } else {
            const items = getFocusableElements(scope);
            const primary =
              scope.querySelector<HTMLElement>('[data-confirm-accept="true"]') ||
              scope.querySelector<HTMLElement>('[data-testid="modal-select-difficulty"]') ||
              scope.querySelector<HTMLElement>('[data-start="true"]') ||
              scope.querySelector<HTMLElement>('[data-testid="hero-play-now"]') ||
              items[0];
            if (primary) {
              focusedElRef.current = primary;
              setGpFocusClass(primary);
              primary.click();
            }
          }
        }
      }

      rafId = requestAnimationFrame(step);
    };

    rafId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafId);
  }, [options.enabled]);

  return { connected };
}
