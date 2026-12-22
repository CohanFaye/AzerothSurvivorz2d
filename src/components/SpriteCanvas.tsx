import { useEffect, useRef, useState } from 'react';
import {
  EquippedArmorSlots,
  getArmorSlotsKey,
  getEquippedArmorSlots,
  SlotTier,
} from '../game/armor';
import { getHeroSprite } from '../game/sprites';
import { CardinalDir, SpriteAnimFrame } from '../game/types';

interface SpriteCanvasProps {
  raceId: string;
  classId: string;
  size: number;
  scale?: number;
  alignBottom?: boolean;
  className?: string;
  ownedPieces?: Record<string, number[]>;
  equippedPieces?: Record<string, Record<number, SlotTier>>;
  previewSlots?: EquippedArmorSlots;
  dir?: CardinalDir;
  frame?: SpriteAnimFrame;
  attackPose?: 0 | 1 | 2;
  animate?: boolean;
}

export function SpriteCanvas({
  raceId,
  classId,
  size,
  scale = 1,
  alignBottom = false,
  className = '',
  ownedPieces,
  equippedPieces,
  previewSlots,
  dir = 'down',
  frame = 0,
  attackPose = 0,
  animate = false,
}: SpriteCanvasProps) {
  const ref = useRef<HTMLCanvasElement | null>(null);
  const [animFrame, setAnimFrame] = useState<SpriteAnimFrame>(frame);
  const resolvedSlots = previewSlots || getEquippedArmorSlots(ownedPieces, classId, equippedPieces);
  const slotsKey = getArmorSlotsKey(resolvedSlots);

  useEffect(() => {
    if (!animate) {
      setAnimFrame(frame);
      return;
    }
    let idx = 0;
    const id = window.setInterval(() => {
      idx = (idx + 1) % 4;
      setAnimFrame(idx as SpriteAnimFrame);
    }, 150);
    return () => window.clearInterval(id);
  }, [animate, frame]);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.imageSmoothingEnabled = false;
    ctx.clearRect(0, 0, size, size);

    const activeFrame = animate ? animFrame : frame;
    const spr = getHeroSprite(
      raceId,
      classId,
      ownedPieces,
      resolvedSlots,
      equippedPieces,
      dir,
      activeFrame,
      attackPose
    );
    const maxDraw = alignBottom ? size * 0.7 : size * 0.86;
    const drawSize = Math.round(maxDraw * scale);
    const dx = Math.round((size - drawSize) / 2);
    const dy = alignBottom ? size - 6 - drawSize : Math.round((size - drawSize) / 2);
    ctx.drawImage(spr, dx, dy, drawSize, drawSize);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [raceId, classId, size, scale, alignBottom, slotsKey, dir, animFrame, frame, attackPose, animate]);

  return (
    <canvas
      ref={ref}
      width={size}
      height={size}
      className={`pixelated ${className}`}
    />
  );
}
