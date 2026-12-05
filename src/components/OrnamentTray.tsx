import {OrnamentDefinition} from '../types/keepsake';

interface OrnamentTrayProps {
  ornaments: OrnamentDefinition[];
  selectedOrnamentId: string | null;
  onSelectOrnament: (id: string) => void;
  onCapture: () => void;
  isCapturing: boolean;
}

export function OrnamentTray({
  ornaments,
  selectedOrnamentId,
  onSelectOrnament,
  onCapture,
  isCapturing,
}: OrnamentTrayProps) {
  return (
    <footer className="w-full max-w-lg mx-auto px-4 pb-2 sm:pb-3 pt-1 shrink-0 flex flex-col items-center gap-2.5">
      <div
        role="radiogroup"
        aria-label="Keepsake ornament box"
        className="w-full hairline-border rounded-xl bg-[#F7F3EB]/90 px-2.5 py-2 flex items-center justify-between gap-1.5 sm:gap-3">
        {ornaments.map((ornament) => {
          const isSelected = selectedOrnamentId === ornament.id;
          return (
            <button
              key={ornament.id}
              type="button"
              role="radio"
              aria-checked={isSelected}
              aria-label={ornament.label}
              onClick={() => onSelectOrnament(ornament.id)}
              className={`relative flex-1 min-w-[48px] min-h-[52px] sm:min-h-[60px] max-w-[78px] aspect-square rounded-lg p-1.5 flex items-center justify-center transition-all duration-150 ease-out cursor-pointer focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#C59B5F] ${
                isSelected
                  ? 'ring-1 ring-[#C59B5F] bg-[#C59B5F]/[0.08] scale-[1.06]'
                  : 'ring-1 ring-transparent hover:bg-[#2A2927]/[0.03] active:scale-[0.97]'
              }`}>
              <img
                src={ornament.src}
                alt={ornament.label}
                draggable={false}
                referrerPolicy="no-referrer"
                className="w-full h-full object-contain pointer-events-none select-none"
              />
            </button>
          );
        })}
      </div>

      <button
        type="button"
        onClick={onCapture}
        disabled={isCapturing}
        className="min-h-[44px] px-9 py-2.5 rounded-full bg-[#1F3629] text-[#F7F3EB] text-[14px] font-medium tracking-[0.02em] whitespace-nowrap shrink-0 hover:bg-[#192c21] active:scale-[0.98] disabled:opacity-60 transition-all duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C59B5F] focus-visible:ring-offset-2 focus-visible:ring-offset-[#F7F3EB]">
        {isCapturing ? 'Capturing…' : 'Capture'}
      </button>
    </footer>
  );
}
