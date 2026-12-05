import {motion} from 'motion/react';
import {GIFT_BOX_IMAGE_SRC} from '../data/ornaments';

interface GiftNoteStageProps {
  onOpenGiftNote: () => void;
}

export function GiftNoteStage({onOpenGiftNote}: GiftNoteStageProps) {
  return (
    <div className="flex-1 min-h-0 w-full flex flex-col items-center justify-between px-4 py-3 sm:py-6">
      <div className="flex-1 min-h-0 w-full flex items-center justify-center">
        <motion.button
          type="button"
          onClick={onOpenGiftNote}
          initial={{opacity: 0, scale: 0.94}}
          animate={{opacity: 1, scale: 1}}
          whileHover={{scale: 1.03, y: -3}}
          whileTap={{scale: 0.96}}
          transition={{type: 'spring', stiffness: 320, damping: 22}}
          aria-label="Tap gift box to open Christmas note"
          className="relative w-[220px] sm:w-[280px] max-w-[70vw] max-h-[42dvh] aspect-square flex items-center justify-center p-3 rounded-2xl cursor-pointer focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#C59B5F]">
          <img
            src={GIFT_BOX_IMAGE_SRC}
            alt="Watercolor Christmas gift box tied with a crimson ribbon"
            draggable={false}
            referrerPolicy="no-referrer"
            className="w-full h-full object-contain pointer-events-none select-none"
          />
        </motion.button>
      </div>

      <footer className="w-full max-w-lg mx-auto pb-2 sm:pb-3 pt-2 shrink-0 flex flex-col items-center gap-2.5">
        <p className="font-serif italic text-[15px] text-[#2A2927]/70 text-center">
          Wrapped with warmth for the season
        </p>
        <button
          type="button"
          onClick={onOpenGiftNote}
          className="min-h-[44px] px-9 py-2.5 rounded-full bg-[#1F3629] text-[#F7F3EB] text-[14px] font-medium tracking-[0.02em] whitespace-nowrap shrink-0 hover:bg-[#192c21] active:scale-[0.98] transition-all duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C59B5F] focus-visible:ring-offset-2 focus-visible:ring-offset-[#F7F3EB]">
          Open Note
        </button>
      </footer>
    </div>
  );
}
