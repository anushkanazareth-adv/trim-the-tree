import {useEffect} from 'react';
import {motion, AnimatePresence} from 'motion/react';
import {X} from 'lucide-react';

interface CaptureModalProps {
  imageUrl: string | null;
  onClose: () => void;
  onDownloadAgain: () => void;
}

export function CaptureModal({
  imageUrl,
  onClose,
  onDownloadAgain,
}: CaptureModalProps) {
  useEffect(() => {
    if (!imageUrl) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [imageUrl, onClose]);

  return (
    <AnimatePresence>
      {imageUrl && (
        <motion.div
          initial={{opacity: 0}}
          animate={{opacity: 1}}
          exit={{opacity: 0}}
          transition={{duration: 0.18}}
          onClick={onClose}
          role="dialog"
          aria-modal="true"
          aria-label="Keepsake postcard preview"
          className="fixed inset-0 z-50 bg-[#2A2927]/40 backdrop-blur-[2px] flex items-center justify-center p-4 sm:p-6">
          <motion.div
            initial={{opacity: 0, scale: 0.96, y: 8}}
            animate={{opacity: 1, scale: 1, y: 0}}
            exit={{opacity: 0, scale: 0.97, y: 6}}
            transition={{duration: 0.2, ease: [0.16, 1, 0.3, 1]}}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-[360px] bg-[#F7F3EB] hairline-border rounded-2xl p-4 sm:p-5 flex flex-col items-center">
            <div className="w-full flex items-center justify-between mb-3">
              <span className="font-serif italic text-[20px] text-[#2A2927] leading-none">
                Your Keepsake
              </span>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close preview"
                className="min-h-[44px] min-w-[44px] -mr-2 -my-2 flex items-center justify-center text-[#2A2927]/70 hover:text-[#2A2927] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#C59B5F] rounded-full">
                <X className="w-4 h-4" strokeWidth={1.6} />
              </button>
            </div>

            <div className="w-full hairline-border rounded-lg overflow-hidden bg-[#F7F3EB]">
              <img
                src={imageUrl}
                alt="Your trimmed Christmas tree keepsake postcard"
                style={{
                  userSelect: 'auto',
                  WebkitUserSelect: 'auto',
                  WebkitTouchCallout: 'default',
                }}
                className="w-full h-auto max-h-[55dvh] object-contain block"
              />
            </div>

            <p className="mt-3 text-center text-[13px] leading-snug text-[#2A2927]/75 max-w-[30ch]">
              Saved! Or press and hold the image to save to Photos
            </p>

            <div className="mt-4 w-full flex items-center justify-center gap-2.5">
              <button
                type="button"
                onClick={onDownloadAgain}
                className="min-h-[44px] px-5 py-2 rounded-full bg-[#1F3629] text-[#F7F3EB] text-[13px] font-medium whitespace-nowrap shrink-0 hover:bg-[#192c21] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C59B5F]">
                Download PNG
              </button>
              <button
                type="button"
                onClick={onClose}
                className="min-h-[44px] px-5 py-2 rounded-full hairline-border text-[#2A2927] text-[13px] font-medium whitespace-nowrap shrink-0 hover:bg-[#2A2927]/[0.04] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#C59B5F]">
                Keep Trimming
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
