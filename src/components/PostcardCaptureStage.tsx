import React from 'react';
import {OrnamentDefinition, PlacedOrnament, TreeVariant} from '../types/keepsake';
import {
  STAR_TOPPER_IMAGE_SRC,
  STAR_TOPPER_POSITIONS,
  TREE_IMAGES,
} from '../data/ornaments';

interface PostcardCaptureStageProps {
  captureRef: React.RefObject<HTMLDivElement | null>;
  treeVariant: TreeVariant;
  ornamentsById: Record<string, OrnamentDefinition>;
  placedOrnaments: PlacedOrnament[];
  grainDataUrl: string;
}

/**
 * Offscreen clean postcard stage rendered solely for 2x html2canvas export.
 * Uses explicit hex/rgba values only so html2canvas never encounters unsupported CSS color functions.
 */
export function PostcardCaptureStage({
  captureRef,
  treeVariant,
  ornamentsById,
  placedOrnaments,
  grainDataUrl,
}: PostcardCaptureStageProps) {
  const starPos = STAR_TOPPER_POSITIONS[treeVariant];

  return (
    <div
      aria-hidden="true"
      style={{
        position: 'fixed',
        left: '-9999px',
        top: 0,
        pointerEvents: 'none',
        zIndex: -1,
      }}>
      <div
        ref={captureRef}
        style={{
          width: '600px',
          height: '840px',
          backgroundColor: '#F7F3EB',
          position: 'relative',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '54px 44px 34px 44px',
          boxSizing: 'border-box',
          overflow: 'hidden',
        }}>
        {grainDataUrl && (
          <div
            style={{
              position: 'absolute',
              inset: 0,
              backgroundImage: `url(${grainDataUrl})`,
              backgroundRepeat: 'repeat',
              backgroundSize: '160px 160px',
              pointerEvents: 'none',
            }}
          />
        )}

        <div
          style={{
            position: 'relative',
            width: '446px',
            height: '672px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            marginTop: '10px',
          }}>
          <img
            src={TREE_IMAGES[treeVariant]}
            alt=""
            style={{
              width: '100%',
              height: '100%',
              objectFit: 'contain',
              display: 'block',
            }}
          />

          <div
            style={{
              position: 'absolute',
              left: `${starPos.leftPct}%`,
              top: `${starPos.topPct}%`,
              width: '16%',
              aspectRatio: '1 / 1',
              transform: 'translate(-50%, -50%)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}>
            <img
              src={STAR_TOPPER_IMAGE_SRC}
              alt=""
              style={{
                width: '100%',
                height: '100%',
                objectFit: 'contain',
                display: 'block',
              }}
            />
          </div>

          {placedOrnaments.map((item) => {
            const def = ornamentsById[item.ornamentId];
            if (!def) return null;
            return (
              <div
                key={item.instanceId}
                style={{
                  position: 'absolute',
                  left: `${item.xPct}%`,
                  top: `${item.yPct}%`,
                  width: '15%',
                  aspectRatio: '1 / 1',
                  transform: 'translate(-50%, -50%)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}>
                <img
                  src={def.src}
                  alt=""
                  style={{
                    width: '100%',
                    height: '100%',
                    objectFit: 'contain',
                    display: 'block',
                  }}
                />
              </div>
            );
          })}
        </div>

        <p
          style={{
            position: 'relative',
            margin: 0,
            fontFamily: '"Instrument Serif", Georgia, serif',
            fontStyle: 'italic',
            fontSize: '17px',
            lineHeight: 1.2,
            letterSpacing: '0.02em',
            color: 'rgba(42, 41, 39, 0.78)',
            textAlign: 'center',
          }}>
          Trimmed &amp; Kept • Christmas 2026
        </p>
      </div>
    </div>
  );
}
