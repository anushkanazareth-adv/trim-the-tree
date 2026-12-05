import {Volume2, VolumeX} from 'lucide-react';
import {AppTab, TreeVariant} from '../types/keepsake';

interface EditorialHeaderProps {
  activeTab: AppTab;
  onSelectTab: (tab: AppTab) => void;
  hasOrnaments: boolean;
  treeVariant: TreeVariant;
  onSelectTreeVariant: (variant: TreeVariant) => void;
  onReset: () => void;
  isMuted: boolean;
  isPlaying: boolean;
  onToggleMute: () => void;
}

export function EditorialHeader({
  activeTab,
  onSelectTab,
  hasOrnaments,
  treeVariant,
  onSelectTreeVariant,
  onReset,
  isMuted,
  isPlaying,
  onToggleMute,
}: EditorialHeaderProps) {
  return (
    <header className="w-full max-w-2xl mx-auto px-4 pt-2 sm:pt-3.5 pb-1 shrink-0">
      {/* Top row: music toggle left + centered editorial tabs + right-aligned Reset on Tree tab */}
      <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-2">
        <div className="flex items-center justify-start min-w-0">
          <button
            type="button"
            onClick={onToggleMute}
            aria-label={isMuted ? 'Unmute Christmas music' : 'Mute Christmas music'}
            title={isMuted ? 'Unmute music' : 'Mute music'}
            className="min-h-[40px] min-w-[44px] px-2 -ml-2 flex items-center justify-start gap-1.5 text-[#2A2927]/70 hover:text-[#1F3629] transition-colors duration-150 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#C59B5F] rounded-sm cursor-pointer">
            {isMuted ? (
              <VolumeX className="w-4 h-4 shrink-0" strokeWidth={1.6} />
            ) : (
              <Volume2 className="w-4 h-4 shrink-0" strokeWidth={1.6} />
            )}
            {!isMuted && !isPlaying && (
              <span className="hidden sm:inline text-[11px] font-serif italic text-[#2A2927]/60 whitespace-nowrap">
                Tap anywhere
              </span>
            )}
          </button>
        </div>

        <nav
          aria-label="Postcard sections"
          className="flex items-center justify-center gap-6">
          <button
            type="button"
            onClick={() => onSelectTab('tree')}
            aria-current={activeTab === 'tree' ? 'page' : undefined}
            className={`min-h-[40px] px-1 text-[13px] font-medium whitespace-nowrap shrink-0 border-b transition-colors duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#C59B5F] ${
              activeTab === 'tree'
                ? 'border-[#1F3629] text-[#2A2927]'
                : 'border-transparent text-[#2A2927]/55 hover:text-[#2A2927]'
            }`}>
            Trim the Tree
          </button>
          <button
            type="button"
            onClick={() => onSelectTab('note')}
            aria-current={activeTab === 'note' ? 'page' : undefined}
            className={`min-h-[40px] px-1 text-[13px] font-medium whitespace-nowrap shrink-0 border-b transition-colors duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#C59B5F] ${
              activeTab === 'note'
                ? 'border-[#8E2927] text-[#2A2927]'
                : 'border-transparent text-[#2A2927]/55 hover:text-[#2A2927]'
            }`}>
            Christmas Note
          </button>
        </nav>

        <div className="flex justify-end">
          {activeTab === 'tree' ? (
            <button
              type="button"
              onClick={onReset}
              disabled={!hasOrnaments}
              aria-label="Reset tree ornaments"
              className="min-h-[40px] min-w-[44px] px-2 -mr-2 flex items-center justify-end text-[13px] font-medium whitespace-nowrap shrink-0 text-[#2A2927]/75 hover:text-[#8E2927] disabled:text-[#2A2927]/30 disabled:cursor-default transition-colors duration-150 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#C59B5F] rounded-sm cursor-pointer">
              Reset
            </button>
          ) : (
            <div aria-hidden="true" className="min-h-[40px]" />
          )}
        </div>
      </div>

      {/* Editorial heading & contextual instruction */}
      <div className="mt-1 text-center flex flex-col items-center">
        <h1
          className="font-serif text-[34px] sm:text-[36px] leading-[1.05] tracking-[-0.01em] text-[#2A2927] font-normal"
          style={{textWrap: 'balance'}}>
          {activeTab === 'tree' ? 'Trim the Tree' : 'Christmas Note'}
        </h1>
        <p className="mt-1 text-[13px] sm:text-[14px] leading-snug text-[#2A2927]/70 max-w-[32ch] mx-auto">
          {activeTab === 'tree'
            ? 'Pick a keepsake below, then tap the branches to place it.'
            : 'Tap the gift box below to open a warm seasonal wish.'}
        </p>

        {activeTab === 'tree' && (
          <div
            role="radiogroup"
            aria-label="Tree style"
            className="mt-2 inline-flex items-center hairline-border rounded-full p-0.5 bg-[#F7F3EB]">
            <button
              type="button"
              role="radio"
              aria-checked={treeVariant === 'green'}
              onClick={() => onSelectTreeVariant('green')}
              className={`min-h-[30px] px-3.5 py-1 rounded-full text-[12px] font-medium whitespace-nowrap shrink-0 transition-colors duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#C59B5F] ${
                treeVariant === 'green'
                  ? 'bg-[#1F3629] text-[#F7F3EB]'
                  : 'text-[#2A2927]/70 hover:text-[#2A2927]'
              }`}>
              Green Tree
            </button>
            <button
              type="button"
              role="radio"
              aria-checked={treeVariant === 'white'}
              onClick={() => onSelectTreeVariant('white')}
              className={`min-h-[30px] px-3.5 py-1 rounded-full text-[12px] font-medium whitespace-nowrap shrink-0 transition-colors duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#C59B5F] ${
                treeVariant === 'white'
                  ? 'bg-[#1F3629] text-[#F7F3EB]'
                  : 'text-[#2A2927]/70 hover:text-[#2A2927]'
              }`}>
              White Tree
            </button>
          </div>
        )}
      </div>
    </header>
  );
}
