import { useEffect, useRef } from 'react';
import {
  EquippedArmorSlots,
  getArmorSlotsKey,
  getEquippedArmorSlots,
  SlotTier,
} from '../game/armor';
import { getHeroSprite } from '../game/sprites';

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
}: SpriteCanvasProps) {
  const ref = useRef<HTMLCanvasElement | null>(null);
  const resolvedSlots = previewSlots || getEquippedArmorSlots(ownedPieces, classId, equippedPieces);
  const slotsKey = getArmorSlotsKey(resolvedSlots);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.imageSmoothingEnabled = false;
    ctx.clearRect(0, 0, size, size);

    const spr = getHeroSprite(raceId, classId, ownedPieces, resolvedSlots, equippedPieces);
    const maxDraw = alignBottom ? size * 0.68 : size * 0.84;
    const drawSize = Math.round(maxDraw * scale);
    const dx = Math.round((size - drawSize) / 2);
    const dy = alignBottom ? size - 6 - drawSize : Math.round((size - drawSize) / 2);
    ctx.drawImage(spr, dx, dy, drawSize, drawSize);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [raceId, classId, size, scale, alignBottom, slotsKey]);

  return (
    <canvas
      ref={ref}
      width={size}
      height={size}
      className={`pixelated ${className}`}
    />
  );
}
