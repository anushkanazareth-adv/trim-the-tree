import {useEffect} from 'react';
import {motion, AnimatePresence} from 'motion/react';
import {X} from 'lucide-react';
import {CHRISTMAS_WISHES} from '../data/wishes';
import {GIFT_BOX_IMAGE_SRC} from '../data/ornaments';

interface ChristmasNoteModalProps {
  isOpen: boolean;
  wishIndex: number;
  onNextWish: () => void;
  onClose: () => void;
}

export function ChristmasNoteModal({
  isOpen,
  wishIndex,
  onNextWish,
  onClose,
}: ChristmasNoteModalProps) {
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  const wish = CHRISTMAS_WISHES[wishIndex % CHRISTMAS_WISHES.length];

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{opacity: 0}}
          animate={{opacity: 1}}
          exit={{opacity: 0}}
          transition={{duration: 0.18}}
          onClick={onClose}
          role="dialog"
          aria-modal="true"
          aria-label="Christmas wish note"
          className="fixed inset-0 z-50 bg-[#2A2927]/40 backdrop-blur-[2px] flex items-center justify-center p-4 sm:p-6">
          <motion.div
            initial={{opacity: 0, scale: 0.94, y: 12}}
            animate={{opacity: 1, scale: 1, y: 0}}
            exit={{opacity: 0, scale: 0.96, y: 8}}
            transition={{duration: 0.22, ease: [0.16, 1, 0.3, 1]}}
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-[350px] bg-[#F7F3EB] hairline-border rounded-2xl px-6 pt-5 pb-6 flex flex-col items-center text-center">
            <button
              type="button"
              onClick={onClose}
              aria-label="Close Christmas note"
              className="absolute top-2.5 right-2.5 min-h-[44px] min-w-[44px] flex items-center justify-center text-[#2A2927]/65 hover:text-[#2A2927] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#C59B5F] rounded-full">
              <X className="w-4 h-4" strokeWidth={1.6} />
            </button>

            <motion.img
              initial={{scale: 0.85, rotate: -3}}
              animate={{scale: 1, rotate: 0}}
              transition={{type: 'spring', stiffness: 320, damping: 20}}
              src={GIFT_BOX_IMAGE_SRC}
              alt="Wrapped holiday gift box"
              draggable={false}
              referrerPolicy="no-referrer"
              className="w-16 h-16 object-contain mt-1 mb-3 pointer-events-none select-none"
            />

            <div className="w-12 h-px bg-[#2A2927]/15 mb-4" aria-hidden="true" />

            <AnimatePresence mode="wait">
              <motion.div
                key={wishIndex}
                initial={{opacity: 0, y: 4}}
                animate={{opacity: 1, y: 0}}
                exit={{opacity: 0, y: -4}}
                transition={{duration: 0.16}}
                className="flex flex-col items-center">
                <p className="font-serif italic text-[22px] leading-snug text-[#8E2927]">
                  {wish.salutation}
                </p>
                <p className="mt-2.5 font-serif text-[20px] leading-[1.38] text-[#2A2927] max-w-[26ch]">
                  {wish.body}
                </p>
                <p className="mt-4 text-[12px] tracking-[0.04em] text-[#2A2927]/65 font-medium">
                  {wish.closing}
                </p>
              </motion.div>
            </AnimatePresence>

            <div className="w-12 h-px bg-[#2A2927]/15 my-5" aria-hidden="true" />

            <div className="w-full flex items-center justify-center gap-2.5">
              <button
                type="button"
                onClick={onNextWish}
                className="min-h-[44px] px-4 py-2 rounded-full hairline-border text-[#2A2927]/85 text-[13px] font-medium whitespace-nowrap shrink-0 hover:bg-[#2A2927]/[0.04] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#C59B5F]">
                Another Wish
              </button>
              <button
                type="button"
                onClick={onClose}
                className="min-h-[44px] px-6 py-2 rounded-full bg-[#1F3629] text-[#F7F3EB] text-[13px] font-medium whitespace-nowrap shrink-0 hover:bg-[#192c21] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C59B5F]">
                Close
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
