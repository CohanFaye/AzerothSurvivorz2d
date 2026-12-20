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
  confirmPressed: boolean;
  backPressed: boolean;
  leftPressed: boolean;
  rightPressed: boolean;
  anyActive: boolean;
}

export const LEFT_STICK_DEADZONE = 0.18;
export const RIGHT_STICK_DEADZONE = 0.2;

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
  return Boolean(gp.buttons[index]?.pressed);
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
      confirmPressed: false,
      backPressed: false,
      leftPressed: false,
      rightPressed: false,
      anyActive: false,
    };
  }

  const leftStick = applyStickDeadzone(gp.axes[0] ?? 0, gp.axes[1] ?? 0, LEFT_STICK_DEADZONE);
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

  const lb = btn(gp, 4);
  const rb = btn(gp, 5);
  const startPressed = btn(gp, 9);
  const confirmPressed = btn(gp, 0);
  const backPressed = btn(gp, 1);
  const leftPressed = dLeft || lb;
  const rightPressed = dRight || rb;

  const aimActive = rightStick.mag > 0;
  const aimAngle = aimActive ? Math.atan2(rightStick.y, rightStick.x) : 0;

  const anyActive =
    leftStick.mag > 0 ||
    aimActive ||
    dUp ||
    dDown ||
    dLeft ||
    dRight ||
    lb ||
    rb ||
    startPressed ||
    confirmPressed ||
    backPressed;

  return {
    moveX,
    moveY,
    aimX: rightStick.x,
    aimY: rightStick.y,
    aimActive,
    aimAngle,
    startPressed,
    confirmPressed,
    backPressed,
    leftPressed,
    rightPressed,
    anyActive,
  };
}
