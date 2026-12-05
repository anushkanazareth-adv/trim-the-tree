import {useCallback, useMemo, useRef, useState} from 'react';
import html2canvas from 'html2canvas';
import {ORNAMENTS} from './data/ornaments';
import {CHRISTMAS_WISHES} from './data/wishes';
import {
  AppTab,
  OrnamentDefinition,
  PlacedOrnament,
  TreeVariant,
} from './types/keepsake';
import {getPaperGrainDataUrl} from './utils/paperGrain';
import {EditorialHeader} from './components/EditorialHeader';
import {TreeStage} from './components/TreeStage';
import {OrnamentTray} from './components/OrnamentTray';
import {GiftNoteStage} from './components/GiftNoteStage';
import {PostcardCaptureStage} from './components/PostcardCaptureStage';
import {CaptureModal} from './components/CaptureModal';
import {ChristmasNoteModal} from './components/ChristmasNoteModal';
import {SoftSnowfall} from './components/SoftSnowfall';
import {useSeamlessChristmasMusic} from './hooks/useSeamlessChristmasMusic';
import {useTrimmedCounter} from './hooks/useTrimmedCounter';

const MUSIC_SRC = '/assets/curated/christmas-tune.mp3';

function triggerPngDownload(dataUrl: string) {
  const link = document.createElement('a');
  link.href = dataUrl;
  link.download = 'trimmed-tree-christmas-2026.png';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

export default function App() {
  const [activeTab, setActiveTab] = useState<AppTab>('tree');
  const [treeVariant, setTreeVariant] = useState<TreeVariant>('green');
  const [selectedOrnamentId, setSelectedOrnamentId] = useState<string | null>(
    ORNAMENTS[0].id,
  );
  const [placedOrnaments, setPlacedOrnaments] = useState<PlacedOrnament[]>([]);
  const [activePlacedId, setActivePlacedId] = useState<string | null>(null);
  const [isCapturing, setIsCapturing] = useState(false);
  const [capturedDataUrl, setCapturedDataUrl] = useState<string | null>(null);
  const [isNoteOpen, setIsNoteOpen] = useState(false);
  const [wishIndex, setWishIndex] = useState(0);

  const captureRef = useRef<HTMLDivElement>(null);
  const grainDataUrl = useMemo(() => getPaperGrainDataUrl(), []);
  const {isMuted, isPlaying, toggleMute} = useSeamlessChristmasMusic(MUSIC_SRC);
  const trimmedCount = useTrimmedCounter();

  const ornamentsById = useMemo(() => {
    const map: Record<string, OrnamentDefinition> = {};
    for (const item of ORNAMENTS) {
      map[item.id] = item;
    }
    return map;
  }, []);

  const handleSelectOrnament = useCallback((id: string) => {
    setSelectedOrnamentId(id);
    setActivePlacedId(null);
  }, []);

  const handlePlaceOrnament = useCallback(
    (xPct: number, yPct: number) => {
      if (!selectedOrnamentId) return;
      const instanceId =
        typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
          ? crypto.randomUUID()
          : `${selectedOrnamentId}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;

      setPlacedOrnaments((prev) => [
        ...prev,
        {
          instanceId,
          ornamentId: selectedOrnamentId,
          xPct,
          yPct,
        },
      ]);
      setActivePlacedId(null);
    },
    [selectedOrnamentId],
  );

  const handleMoveOrnament = useCallback(
    (instanceId: string, xPct: number, yPct: number) => {
      setPlacedOrnaments((prev) =>
        prev.map((item) =>
          item.instanceId === instanceId ? {...item, xPct, yPct} : item,
        ),
      );
    },
    [],
  );

  const handleRemoveOrnament = useCallback((instanceId: string) => {
    setPlacedOrnaments((prev) =>
      prev.filter((item) => item.instanceId !== instanceId),
    );
    setActivePlacedId((prev) => (prev === instanceId ? null : prev));
  }, []);

  const handleReset = useCallback(() => {
    setPlacedOrnaments([]);
    setActivePlacedId(null);
  }, []);

  const handleCapture = useCallback(async () => {
    if (!captureRef.current || isCapturing) return;
    setIsCapturing(true);
    setActivePlacedId(null);

    try {
      if (document.fonts && document.fonts.ready) {
        await document.fonts.ready;
      }

      const imgs = Array.from(captureRef.current.querySelectorAll('img'));
      await Promise.all(
        imgs.map((img) => {
          if (img.complete) return Promise.resolve();
          return new Promise<void>((resolve) => {
            img.onload = () => resolve();
            img.onerror = () => resolve();
          });
        }),
      );

      const canvas = await html2canvas(captureRef.current, {
        scale: 2,
        backgroundColor: '#F7F3EB',
        useCORS: true,
        logging: false,
      });

      const dataUrl = canvas.toDataURL('image/png');
      setCapturedDataUrl(dataUrl);

      try {
        triggerPngDownload(dataUrl);
      } catch {
        // Fallback modal allows press-and-hold save on iOS Safari
      }
    } finally {
      setIsCapturing(false);
    }
  }, [isCapturing]);

  const handleDownloadAgain = useCallback(() => {
    if (capturedDataUrl) {
      triggerPngDownload(capturedDataUrl);
    }
  }, [capturedDataUrl]);

  const handleNextWish = useCallback(() => {
    setWishIndex((prev) => (prev + 1) % CHRISTMAS_WISHES.length);
  }, []);

  return (
    <div className="relative h-dvh w-full overflow-hidden bg-[#F7F3EB] text-[#2A2927] flex flex-col justify-between">
      {/* Soft continuous snowfall across the full viewport */}
      <SoftSnowfall />

      {/* Archival fine paper-grain overlay */}
      {grainDataUrl && (
        <div
          aria-hidden="true"
          style={{
            backgroundImage: `url(${grainDataUrl})`,
            backgroundRepeat: 'repeat',
            backgroundSize: '160px 160px',
          }}
          className="pointer-events-none fixed inset-0 z-30 opacity-90"
        />
      )}

      <div className="relative z-10 h-dvh w-full flex flex-col justify-between">
        <EditorialHeader
          activeTab={activeTab}
          onSelectTab={setActiveTab}
          hasOrnaments={placedOrnaments.length > 0}
          treeVariant={treeVariant}
          onSelectTreeVariant={setTreeVariant}
          onReset={handleReset}
          isMuted={isMuted}
          isPlaying={isPlaying}
          onToggleMute={toggleMute}
        />

        {activeTab === 'tree' ? (
          <>
            <TreeStage
              treeVariant={treeVariant}
              ornamentsById={ornamentsById}
              placedOrnaments={placedOrnaments}
              selectedOrnamentId={selectedOrnamentId}
              activePlacedId={activePlacedId}
              onPlaceOrnament={handlePlaceOrnament}
              onMoveOrnament={handleMoveOrnament}
              onSelectPlaced={setActivePlacedId}
              onRemoveOrnament={handleRemoveOrnament}
            />

            <OrnamentTray
              ornaments={ORNAMENTS}
              selectedOrnamentId={selectedOrnamentId}
              onSelectOrnament={handleSelectOrnament}
              onCapture={handleCapture}
              isCapturing={isCapturing}
            />
          </>
        ) : (
          <GiftNoteStage onOpenGiftNote={() => setIsNoteOpen(true)} />
        )}

        <footer className="pb-2.5 sm:pb-4 px-4 flex flex-wrap items-center justify-center gap-x-2 gap-y-0.5 text-center text-[#2A2927]/55 shrink-0">
          <span className="font-serif italic text-[13px] tracking-[0.01em]">
            Designed by Anushka Nazareth with love
          </span>
          <span aria-hidden="true" className="text-[11px] opacity-60">
            ·
          </span>
          <span className="text-[12px] font-sans tabular-nums tracking-[0.01em]">
            {trimmedCount} {trimmedCount === 1 ? 'tree' : 'trees'} trimmed
          </span>
        </footer>
      </div>

      <PostcardCaptureStage
        captureRef={captureRef}
        treeVariant={treeVariant}
        ornamentsById={ornamentsById}
        placedOrnaments={placedOrnaments}
        grainDataUrl={grainDataUrl}
      />

      <CaptureModal
        imageUrl={capturedDataUrl}
        onClose={() => setCapturedDataUrl(null)}
        onDownloadAgain={handleDownloadAgain}
      />

      <ChristmasNoteModal
        isOpen={isNoteOpen}
        wishIndex={wishIndex}
        onNextWish={handleNextWish}
        onClose={() => setIsNoteOpen(false)}
      />
    </div>
  );
}
