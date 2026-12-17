import { useCallback, useEffect, useState } from 'react';
import { Download, Eye, PenLine } from 'lucide-react';
import { CreatorStudio } from './components/CreatorStudio';
import { GiftView } from './components/GiftView';
import { DEFAULT_GIFT_DATA } from './data/defaultGift';
import { GiftData } from './types/gift';
import { buildStandaloneHtml } from './utils/exportHtml';

const STORAGE_KEY = 'birthdaycraft_draft_v1';

type AppMode = 'studio' | 'preview';

export default function App() {
  const [mode, setMode] = useState<AppMode>('studio');
  const [gift, setGift] = useState<GiftData>(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as Partial<GiftData>;
        return {
          ...DEFAULT_GIFT_DATA,
          ...parsed,
          reasons:
            Array.isArray(parsed.reasons) && parsed.reasons.length === 3
              ? (parsed.reasons as GiftData['reasons'])
              : DEFAULT_GIFT_DATA.reasons,
          memories: Array.isArray(parsed.memories)
            ? parsed.memories
            : DEFAULT_GIFT_DATA.memories,
        };
      }
    } catch {
      // Fallback to sample data if localStorage is unavailable or malformed
    }
    return DEFAULT_GIFT_DATA;
  });

  const [draftSavedAt, setDraftSavedAt] = useState<string | null>(null);
  const [storageError, setStorageError] = useState<string | null>(null);
  const [isExporting, setIsExporting] = useState(false);

  // Keyboard shortcut: Escape in preview returns to studio if not inside lightbox
  useEffect(() => {
    if (mode !== 'preview') return;
    document.title = `Happy ${gift.turningAge || 26}th Birthday, ${gift.friendName || 'Friend'}!`;
    return () => {
      document.title = 'BirthdayCraft — Personalized Interactive Birthday Gift Studio';
    };
  }, [mode, gift.friendName, gift.turningAge]);

  const handleSaveDraft = useCallback((): boolean => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(gift));
      setStorageError(null);
      setDraftSavedAt(
        new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      );
      return true;
    } catch {
      setStorageError(
        'Draft too large for browser storage. Try fewer or smaller photos, or export HTML directly.'
      );
      return false;
    }
  }, [gift]);

  const handleResetSample = useCallback(() => {
    setGift(DEFAULT_GIFT_DATA);
    setStorageError(null);
    setDraftSavedAt(null);
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignore
    }
  }, []);

  const handleDownloadHtml = useCallback(async () => {
    setIsExporting(true);
    try {
      const html = await buildStandaloneHtml(gift);
      const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const slug = (gift.friendName || 'friend')
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, '');
      const link = document.createElement('a');
      link.href = url;
      link.download = `happy-birthday-${slug || 'gift'}.html`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
    } finally {
      setIsExporting(false);
    }
  }, [gift]);

  if (mode === 'preview') {
    return (
      <main className="min-h-screen w-full">
        <GiftView
          gift={gift}
          isFullScreenPreview
          onBackToStudio={() => setMode('studio')}
        />
      </main>
    );
  }

  return (
    <div className="min-h-screen lg:h-screen flex flex-col bg-[#08090E] text-zinc-100 lg:overflow-hidden">
      {/* Clean 3-Zone Top Bar (Hidden in Gift Preview Mode) */}
      <header className="flex items-center justify-between gap-4 sm:gap-8 px-5 sm:px-6 py-3.5 border-b border-white/10 bg-[#0B0D13]/95 backdrop-blur-xl shrink-0">
        {/* Zone 1: Brand Wordmark */}
        <span className="font-editorial text-xl font-semibold tracking-tight text-white whitespace-nowrap shrink-0">
          BirthdayCraft
        </span>

        {/* Zone 2: Clean Two-Mode Toggle */}
        <div
          role="tablist"
          aria-label="Workspace mode"
          className="inline-flex items-center gap-1 p-1 rounded-xl bg-white/[0.05] border border-white/10 shrink-0"
        >
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'studio'}
            onClick={() => setMode('studio')}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-medium rounded-lg bg-white text-zinc-950 shadow-sm whitespace-nowrap shrink-0"
          >
            <PenLine className="w-3.5 h-3.5" aria-hidden="true" />
            Creator Studio
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={false}
            onClick={() => setMode('preview')}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-medium rounded-lg text-zinc-300 hover:text-white transition-colors whitespace-nowrap shrink-0"
          >
            <Eye className="w-3.5 h-3.5" aria-hidden="true" />
            Gift Preview
          </button>
        </div>

        {/* Zone 3: Single Primary Action */}
        <div className="hidden sm:flex items-center shrink-0">
          <button
            type="button"
            onClick={() => void handleDownloadHtml()}
            disabled={isExporting}
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold rounded-lg bg-amber-400 hover:bg-amber-300 text-zinc-950 transition-colors disabled:opacity-60 whitespace-nowrap shrink-0"
          >
            <Download className="w-3.5 h-3.5" aria-hidden="true" />
            {isExporting ? 'Exporting...' : 'Export HTML'}
          </button>
        </div>
      </header>

      {/* Studio Split Workspace: Dark Glassmorphism Editor + Live Gift Canvas */}
      <div className="flex-1 grid grid-cols-1 lg:grid-cols-[440px_1fr] xl:grid-cols-[470px_1fr] min-h-0">
        <div className="lg:h-full min-h-0">
          <CreatorStudio
            gift={gift}
            onChange={setGift}
            onPreview={() => setMode('preview')}
            onSaveDraft={handleSaveDraft}
            onResetSample={handleResetSample}
            onDownloadHtml={handleDownloadHtml}
            draftSavedAt={draftSavedAt}
            storageError={storageError}
            isExporting={isExporting}
          />
        </div>

        {/* Live Gift Preview Canvas on Desktop */}
        <section
          aria-label="Live gift preview"
          className="hidden lg:block h-full overflow-y-auto bg-[#07080C] p-6 xl:p-8"
        >
          <div className="max-w-5xl mx-auto rounded-2xl overflow-hidden border border-white/10 shadow-2xl">
            <GiftView gift={gift} isFullScreenPreview={false} />
          </div>
        </section>
      </div>
    </div>
  );
}
