import React, {useRef} from 'react';
import {motion, AnimatePresence} from 'motion/react';
import {OrnamentDefinition, PlacedOrnament, TreeVariant} from '../types/keepsake';
import {
  STAR_TOPPER_IMAGE_SRC,
  STAR_TOPPER_POSITIONS,
  TREE_IMAGES,
} from '../data/ornaments';

interface TreeStageProps {
  treeVariant: TreeVariant;
  ornamentsById: Record<string, OrnamentDefinition>;
  placedOrnaments: PlacedOrnament[];
  selectedOrnamentId: string | null;
  activePlacedId: string | null;
  onPlaceOrnament: (xPct: number, yPct: number) => void;
  onMoveOrnament: (instanceId: string, xPct: number, yPct: number) => void;
  onSelectPlaced: (instanceId: string | null) => void;
  onRemoveOrnament: (instanceId: string) => void;
}

interface DragTracker {
  instanceId: string;
  startClientX: number;
  startClientY: number;
  startXPct: number;
  startYPct: number;
  stageRect: DOMRect;
  moved: boolean;
}

const DOUBLE_TAP_MS = 320;

export function TreeStage({
  treeVariant,
  ornamentsById,
  placedOrnaments,
  selectedOrnamentId,
  activePlacedId,
  onPlaceOrnament,
  onMoveOrnament,
  onSelectPlaced,
  onRemoveOrnament,
}: TreeStageProps) {
  const stageRef = useRef<HTMLDivElement>(null);
  const dragRef = useRef<DragTracker | null>(null);
  const lastTapRef = useRef<{instanceId: string; time: number} | null>(null);
  const suppressStageClickRef = useRef(false);

  const clampPct = (val: number) => Math.max(4, Math.min(96, val));

  const handleStageClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (suppressStageClickRef.current) {
      suppressStageClickRef.current = false;
      return;
    }
    if (!selectedOrnamentId || !stageRef.current) {
      onSelectPlaced(null);
      return;
    }
    const rect = stageRef.current.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return;

    const xPct = clampPct(((e.clientX - rect.left) / rect.width) * 100);
    const yPct = clampPct(((e.clientY - rect.top) / rect.height) * 100);
    onPlaceOrnament(xPct, yPct);
  };

  const handleOrnamentPointerDown = (
    e: React.PointerEvent<HTMLDivElement>,
    item: PlacedOrnament,
  ) => {
    e.stopPropagation();
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    if (!stageRef.current) return;

    const target = e.currentTarget;
    target.setPointerCapture(e.pointerId);

    dragRef.current = {
      instanceId: item.instanceId,
      startClientX: e.clientX,
      startClientY: e.clientY,
      startXPct: item.xPct,
      startYPct: item.yPct,
      stageRect: stageRef.current.getBoundingClientRect(),
      moved: false,
    };
  };

  const handleOrnamentPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const drag = dragRef.current;
    if (!drag) return;

    const dx = e.clientX - drag.startClientX;
    const dy = e.clientY - drag.startClientY;

    if (!drag.moved && Math.hypot(dx, dy) > 5) {
      drag.moved = true;
      onSelectPlaced(drag.instanceId);
    }

    if (drag.moved && drag.stageRect.width > 0 && drag.stageRect.height > 0) {
      const nextX = clampPct(drag.startXPct + (dx / drag.stageRect.width) * 100);
      const nextY = clampPct(drag.startYPct + (dy / drag.stageRect.height) * 100);
      onMoveOrnament(drag.instanceId, nextX, nextY);
    }
  };

  const handleOrnamentPointerUp = (
    e: React.PointerEvent<HTMLDivElement>,
    item: PlacedOrnament,
  ) => {
    e.stopPropagation();
    const drag = dragRef.current;
    dragRef.current = null;

    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }

    if (!drag) return;

    suppressStageClickRef.current = true;
    window.setTimeout(() => {
      suppressStageClickRef.current = false;
    }, 80);

    if (!drag.moved) {
      const now = Date.now();
      const prev = lastTapRef.current;
      if (prev && prev.instanceId === item.instanceId && now - prev.time < DOUBLE_TAP_MS) {
        lastTapRef.current = null;
        onRemoveOrnament(item.instanceId);
        return;
      }
      lastTapRef.current = {instanceId: item.instanceId, time: now};
      onSelectPlaced(activePlacedId === item.instanceId ? null : item.instanceId);
    }
  };

  const handleOrnamentPointerCancel = (e: React.PointerEvent<HTMLDivElement>) => {
    dragRef.current = null;
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
  };

  const starPos = STAR_TOPPER_POSITIONS[treeVariant];

  return (
    <main className="flex-1 min-h-0 w-full flex items-center justify-center px-4 pt-5 pb-1.5 sm:pt-6 sm:pb-2.5">
      <div
        ref={stageRef}
        onClick={handleStageClick}
        role="region"
        aria-label="Christmas tree decorating canvas"
        className="relative h-full max-h-[550px] aspect-[675/1017] max-w-full flex items-center justify-center cursor-crosshair touch-manipulation">
        <AnimatePresence mode="wait">
          <motion.img
            key={treeVariant}
            initial={{opacity: 0}}
            animate={{opacity: 1}}
            exit={{opacity: 0}}
            transition={{duration: 0.18}}
            src={TREE_IMAGES[treeVariant]}
            alt={
              treeVariant === 'green'
                ? 'Hand-painted green pine Christmas tree'
                : 'Snow-covered white pine Christmas tree'
            }
            draggable={false}
            referrerPolicy="no-referrer"
            className="w-full h-full object-contain pointer-events-none select-none"
          />
        </AnimatePresence>

        {/* Default gold star crowning the top of the tree */}
        <motion.img
          key={`star-${treeVariant}`}
          initial={{scale: 0.85, opacity: 0}}
          animate={{scale: 1, opacity: 1}}
          transition={{duration: 0.2}}
          src={STAR_TOPPER_IMAGE_SRC}
          alt="Gold glitter star tree topper"
          draggable={false}
          referrerPolicy="no-referrer"
          style={{
            left: `${starPos.leftPct}%`,
            top: `${starPos.topPct}%`,
          }}
          className="absolute -translate-x-1/2 -translate-y-1/2 w-[16%] min-w-[40px] max-w-[70px] aspect-square object-contain pointer-events-none select-none z-10"
        />

        <AnimatePresence>
          {placedOrnaments.map((item) => {
            const def = ornamentsById[item.ornamentId];
            if (!def) return null;
            const isSelected = activePlacedId === item.instanceId;

            return (
              <motion.div
                key={item.instanceId}
                initial={{scale: 0.3, opacity: 0}}
                animate={{scale: 1, opacity: 1}}
                exit={{scale: 0.4, opacity: 0}}
                transition={{
                  type: 'spring',
                  stiffness: 420,
                  damping: 22,
                  mass: 0.75,
                }}
                onPointerDown={(e) => handleOrnamentPointerDown(e, item)}
                onPointerMove={handleOrnamentPointerMove}
                onPointerUp={(e) => handleOrnamentPointerUp(e, item)}
                onPointerCancel={handleOrnamentPointerCancel}
                onDoubleClick={(e) => {
                  e.stopPropagation();
                  onRemoveOrnament(item.instanceId);
                }}
                onClick={(e) => e.stopPropagation()}
                style={{
                  left: `${item.xPct}%`,
                  top: `${item.yPct}%`,
                  touchAction: 'none',
                }}
                className="group absolute -translate-x-1/2 -translate-y-1/2 w-[15%] min-w-[38px] max-w-[66px] aspect-square flex items-center justify-center cursor-grab active:cursor-grabbing z-10">
                <div
                  className={`relative w-full h-full flex items-center justify-center rounded-full transition-transform duration-150 ${
                    isSelected ? 'ring-1 ring-[#C59B5F]/80 bg-[#F7F3EB]/25' : ''
                  }`}>
                  <img
                    src={def.src}
                    alt={def.label}
                    draggable={false}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-contain pointer-events-none select-none"
                  />
                  <button
                    type="button"
                    aria-label={`Remove ${def.label}`}
                    onPointerDown={(e) => e.stopPropagation()}
                    onClick={(e) => {
                      e.stopPropagation();
                      onRemoveOrnament(item.instanceId);
                    }}
                    className={`absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full bg-[#F7F3EB] border border-[#2A2927]/25 text-[#2A2927] hover:text-[#8E2927] hover:border-[#8E2927]/50 flex items-center justify-center text-[12px] leading-none transition-opacity duration-150 cursor-pointer ${
                      isSelected
                        ? 'opacity-100 pointer-events-auto'
                        : 'opacity-0 pointer-events-none group-hover:opacity-100 group-hover:pointer-events-auto'
                    }`}>
                    ×
                  </button>
                </div>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>
    </main>
  );
}
