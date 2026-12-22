export interface StickOutput {
  x: number;
  y: number;
  mag: number;
}

export interface GamepadLike {
  axes: readonly number[];
  buttons: readonly { pressed: boolean; value?: number }[];
}

export interface GamepadSnapshot {
  moveX: number;
  moveY: number;
  aimX: number;
  aimY: number;
  aimActive: boolean;
  aimAngle: number;
  startPressed: boolean;
  selectPressed: boolean;
  confirmPressed: boolean;
  backPressed: boolean;
  xPressed: boolean;
  yPressed: boolean;
  lbPressed: boolean;
  rbPressed: boolean;
  ltPressed: boolean;
  rtPressed: boolean;
  upPressed: boolean;
  downPressed: boolean;
  leftPressed: boolean;
  rightPressed: boolean;
  navUpPressed: boolean;
  navDownPressed: boolean;
  navLeftPressed: boolean;
  navRightPressed: boolean;
  anyActive: boolean;
}

export interface RectLike {
  left: number;
  top: number;
  right: number;
  bottom: number;
}

export type NavDir = 'up' | 'down' | 'left' | 'right';

export const LEFT_STICK_DEADZONE = 0.18;
export const RIGHT_STICK_DEADZONE = 0.2;
export const NAV_STICK_THRESHOLD = 0.55;

export function applyStickDeadzone(
  rawX: number,
  rawY: number,
  deadzone = LEFT_STICK_DEADZONE
): StickOutput {
  const x = Number.isFinite(rawX) ? rawX : 0;
  const y = Number.isFinite(rawY) ? rawY : 0;
  const dist = Math.hypot(x, y);
  if (dist <= deadzone) {
    return { x: 0, y: 0, mag: 0 };
  }
  const safeDz = Math.min(0.95, Math.max(0, deadzone));
  const scaledMag = Math.min(1, (dist - safeDz) / (1 - safeDz));
  return {
    x: (x / dist) * scaledMag,
    y: (y / dist) * scaledMag,
    mag: scaledMag,
  };
}

function btn(gp: GamepadLike, index: number): boolean {
  const b = gp.buttons[index];
  return Boolean(b && (b.pressed || (typeof b.value === 'number' && b.value > 0.5)));
}

export function readGamepadInput(gp: GamepadLike | null): GamepadSnapshot {
  if (!gp) {
    return {
      moveX: 0,
      moveY: 0,
      aimX: 0,
      aimY: 0,
      aimActive: false,
      aimAngle: 0,
      startPressed: false,
      selectPressed: false,
      confirmPressed: false,
      backPressed: false,
      xPressed: false,
      yPressed: false,
      lbPressed: false,
      rbPressed: false,
      ltPressed: false,
      rtPressed: false,
      upPressed: false,
      downPressed: false,
      leftPressed: false,
      rightPressed: false,
      navUpPressed: false,
      navDownPressed: false,
      navLeftPressed: false,
      navRightPressed: false,
      anyActive: false,
    };
  }

  const rawLX = Number.isFinite(gp.axes[0]) ? gp.axes[0] : 0;
  const rawLY = Number.isFinite(gp.axes[1]) ? gp.axes[1] : 0;
  const leftStick = applyStickDeadzone(rawLX, rawLY, LEFT_STICK_DEADZONE);
  const rightStick = applyStickDeadzone(gp.axes[2] ?? 0, gp.axes[3] ?? 0, RIGHT_STICK_DEADZONE);

  const dUp = btn(gp, 12);
  const dDown = btn(gp, 13);
  const dLeft = btn(gp, 14);
  const dRight = btn(gp, 15);

  let moveX = leftStick.x;
  let moveY = leftStick.y;
  if (dLeft) moveX -= 1;
  if (dRight) moveX += 1;
  if (dUp) moveY -= 1;
  if (dDown) moveY += 1;
  const moveLen = Math.hypot(moveX, moveY);
  if (moveLen > 1) {
    moveX /= moveLen;
    moveY /= moveLen;
  }

  const lbPressed = btn(gp, 4);
  const rbPressed = btn(gp, 5);
  const ltPressed = btn(gp, 6);
  const rtPressed = btn(gp, 7);
  const selectPressed = btn(gp, 8);
  const startPressed = btn(gp, 9);
  const confirmPressed = btn(gp, 0);
  const backPressed = btn(gp, 1);
  const xPressed = btn(gp, 2);
  const yPressed = btn(gp, 3);

  const leftPressed = dLeft || lbPressed;
  const rightPressed = dRight || rbPressed;
  const navUpPressed = dUp || rawLY < -NAV_STICK_THRESHOLD;
  const navDownPressed = dDown || rawLY > NAV_STICK_THRESHOLD;
  const navLeftPressed = dLeft || rawLX < -NAV_STICK_THRESHOLD;
  const navRightPressed = dRight || rawLX > NAV_STICK_THRESHOLD;

  const aimActive = rightStick.mag > 0;
  const aimAngle = aimActive ? Math.atan2(rightStick.y, rightStick.x) : 0;

  const anyActive =
    leftStick.mag > 0 ||
    aimActive ||
    dUp ||
    dDown ||
    dLeft ||
    dRight ||
    lbPressed ||
    rbPressed ||
    ltPressed ||
    rtPressed ||
    selectPressed ||
    startPressed ||
    confirmPressed ||
    backPressed ||
    xPressed ||
    yPressed;

  return {
    moveX,
    moveY,
    aimX: rightStick.x,
    aimY: rightStick.y,
    aimActive,
    aimAngle,
    startPressed,
    selectPressed,
    confirmPressed,
    backPressed,
    xPressed,
    yPressed,
    lbPressed,
    rbPressed,
    ltPressed,
    rtPressed,
    upPressed: dUp,
    downPressed: dDown,
    leftPressed,
    rightPressed,
    navUpPressed,
    navDownPressed,
    navLeftPressed,
    navRightPressed,
    anyActive,
  };
}

/**
 * Spatial 2D focus navigation for D-Pad / left-stick menu traversal.
 * Weights orthogonal offset heavier than primary-axis distance so grid rows/columns feel crisp.
 */
export function findNextFocusableIndex(
  rects: readonly RectLike[],
  currentIndex: number,
  dir: NavDir
): number {
  if (rects.length === 0) return -1;
  if (currentIndex < 0 || currentIndex >= rects.length) return 0;

  const cur = rects[currentIndex];
  const cx = (cur.left + cur.right) / 2;
  const cy = (cur.top + cur.bottom) / 2;

  let bestIdx = -1;
  let bestScore = Infinity;

  for (let i = 0; i < rects.length; i++) {
    if (i === currentIndex) continue;
    const r = rects[i];
    const rx = (r.left + r.right) / 2;
    const ry = (r.top + r.bottom) / 2;
    const dx = rx - cx;
    const dy = ry - cy;

    let primary = 0;
    let ortho = 0;
    if (dir === 'right') {
      if (dx <= 4) continue;
      primary = dx;
      ortho = Math.abs(dy);
    } else if (dir === 'left') {
      if (dx >= -4) continue;
      primary = -dx;
      ortho = Math.abs(dy);
    } else if (dir === 'down') {
      if (dy <= 4) continue;
      primary = dy;
      ortho = Math.abs(dx);
    } else {
      if (dy >= -4) continue;
      primary = -dy;
      ortho = Math.abs(dx);
    }

    const score = primary + ortho * 2.4;
    if (score < bestScore) {
      bestScore = score;
      bestIdx = i;
    }
  }

  return bestIdx !== -1 ? bestIdx : currentIndex;
}
