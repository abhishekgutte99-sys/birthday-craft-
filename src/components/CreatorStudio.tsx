import React, { useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Check,
  Download,
  Eye,
  Heart,
  ImagePlus,
  Music,
  RotateCcw,
  Save,
  Sparkles,
  Trash2,
  User,
} from 'lucide-react';
import { THEME_PALETTES } from '../data/defaultGift';
import { GiftData, PhotoMemory, ThemeId } from '../types/gift';
import { fileToCompressedDataUrl } from '../utils/imageUtils';

interface CreatorStudioProps {
  gift: GiftData;
  onChange: (updated: GiftData) => void;
  onPreview: () => void;
  onSaveDraft: () => boolean;
  onResetSample: () => void;
  onDownloadHtml: () => Promise<void>;
  draftSavedAt: string | null;
  storageError: string | null;
  isExporting: boolean;
}

export const CreatorStudio: React.FC<CreatorStudioProps> = ({
  gift,
  onChange,
  onPreview,
  onSaveDraft,
  onResetSample,
  onDownloadHtml,
  draftSavedAt,
  storageError,
  isExporting,
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [isProcessingImages, setIsProcessingImages] = useState(false);
  const [justSaved, setJustSaved] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);

  const handleFieldChange = <K extends keyof GiftData>(key: K, value: GiftData[K]) => {
    onChange({ ...gift, [key]: value });
  };

  const handleFiles = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    setUploadError(null);
    setIsProcessingImages(true);

    try {
      const validFiles = Array.from(files).filter((file) =>
        file.type.startsWith('image/')
      );
      if (validFiles.length === 0) {
        setUploadError('Please select valid image files (JPG, PNG, or WebP).');
        return;
      }

      const newMemories: PhotoMemory[] = await Promise.all(
        validFiles.map(async (file, idx) => {
          const dataUrl = await fileToCompressedDataUrl(file);
          const cleanName = file.name.replace(/\.[^/.]+$/, '').replace(/[-_]+/g, ' ');
          return {
            id: `mem-${Date.now()}-${idx}-${Math.random().toString(36).slice(2, 6)}`,
            src: dataUrl,
            caption: cleanName || 'A favorite moment together',
            date: new Date().getFullYear().toString(),
          };
        })
      );

      onChange({
        ...gift,
        memories: [...gift.memories, ...newMemories],
      });
    } catch {
      setUploadError('Could not process one or more photos. Please try smaller images.');
    } finally {
      setIsProcessingImages(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const updateMemory = (id: string, patch: Partial<PhotoMemory>) => {
    onChange({
      ...gift,
      memories: gift.memories.map((m) => (m.id === id ? { ...m, ...patch } : m)),
    });
  };

  const removeMemory = (id: string) => {
    onChange({
      ...gift,
      memories: gift.memories.filter((m) => m.id !== id),
    });
  };

  const moveMemory = (index: number, direction: -1 | 1) => {
    const target = index + direction;
    if (target < 0 || target >= gift.memories.length) return;
    const next = [...gift.memories];
    const [item] = next.splice(index, 1);
    next.splice(target, 0, item);
    onChange({ ...gift, memories: next });
  };

  const updateReason = (index: 0 | 1 | 2, field: 'title' | 'description', value: string) => {
    const nextReasons = [...gift.reasons] as GiftData['reasons'];
    nextReasons[index] = { ...nextReasons[index], [field]: value };
    onChange({ ...gift, reasons: nextReasons });
  };

  const triggerSave = () => {
    const ok = onSaveDraft();
    if (ok) {
      setJustSaved(true);
      window.setTimeout(() => setJustSaved(false), 2200);
    }
  };

  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <aside
      aria-label="Creator Studio"
      className="flex flex-col h-full bg-[#0C0E14]/90 backdrop-blur-2xl border-r border-white/10 text-zinc-100"
    >
      {/* Studio Header & Quick Section Nav */}
      <div className="px-6 pt-5 pb-4 border-b border-white/10 shrink-0">
        <div className="flex items-center justify-between gap-3 mb-3">
          <div>
            <h2 className="text-lg font-semibold tracking-tight text-white">
              Gift Details Studio
            </h2>
            <p className="text-xs text-zinc-400 mt-0.5">
              Customize every memory, note, and aesthetic in real time
            </p>
          </div>
          <button
            type="button"
            onClick={onResetSample}
            title="Restore sample gift"
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-zinc-300 hover:text-white bg-white/[0.04] hover:bg-white/[0.08] border border-white/10 rounded-lg transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-amber-400"
          >
            <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
            Reset
          </button>
        </div>

        {/* Section Jump Tabs */}
        <nav aria-label="Studio sections" className="grid grid-cols-4 gap-1 p-1 rounded-xl bg-white/[0.04] border border-white/8">
          {[
            { id: 'studio-basics', label: 'Basics' },
            { id: 'studio-memories', label: 'Photos' },
            { id: 'studio-letter', label: 'Letter' },
            { id: 'studio-reasons', label: 'Reasons' },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => scrollToSection(tab.id)}
              className="py-1.5 px-2 text-xs font-medium text-zinc-300 hover:text-white hover:bg-white/[0.07] rounded-lg transition-colors whitespace-nowrap truncate focus-visible:outline-2 focus-visible:outline-amber-400"
            >
              {tab.label}
            </button>
          ))}
        </nav>
      </div>

      {/* Scrollable Editor Body */}
      <div className="flex-1 overflow-y-auto studio-scroll px-6 py-6 space-y-8">
        {/* Section 01: Recipient & Theme */}
        <section id="studio-basics" className="space-y-4">
          <div className="flex items-center gap-2 text-sm font-semibold text-white">
            <User className="w-4 h-4 text-amber-400 shrink-0" aria-hidden="true" />
            <h3>01. Recipient & Theme</h3>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label htmlFor="friendName" className="block text-xs font-medium text-zinc-300 mb-1.5">
                Friend&apos;s Name
              </label>
              <input
                id="friendName"
                type="text"
                value={gift.friendName}
                onChange={(e) => handleFieldChange('friendName', e.target.value)}
                placeholder="e.g., Rahul"
                className="w-full px-3.5 py-2.5 text-sm bg-white/[0.05] border border-white/12 rounded-xl text-white placeholder-zinc-500 focus:outline-none focus:border-amber-400/70 focus:bg-white/[0.07] transition-colors"
              />
            </div>

            <div>
              <label htmlFor="nickname" className="block text-xs font-medium text-zinc-300 mb-1.5">
                Nickname
              </label>
              <input
                id="nickname"
                type="text"
                value={gift.nickname}
                onChange={(e) => handleFieldChange('nickname', e.target.value)}
                placeholder="e.g., Champ"
                className="w-full px-3.5 py-2.5 text-sm bg-white/[0.05] border border-white/12 rounded-xl text-white placeholder-zinc-500 focus:outline-none focus:border-amber-400/70 focus:bg-white/[0.07] transition-colors"
              />
            </div>

            <div>
              <label htmlFor="turningAge" className="block text-xs font-medium text-zinc-300 mb-1.5">
                Turning Age
              </label>
              <input
                id="turningAge"
                type="number"
                min={1}
                max={120}
                value={gift.turningAge || ''}
                onChange={(e) =>
                  handleFieldChange('turningAge', Math.max(1, parseInt(e.target.value || '1', 10)))
                }
                className="w-full px-3.5 py-2.5 text-sm tabular-nums bg-white/[0.05] border border-white/12 rounded-xl text-white placeholder-zinc-500 focus:outline-none focus:border-amber-400/70 focus:bg-white/[0.07] transition-colors"
              />
            </div>

            <div>
              <label htmlFor="birthDate" className="block text-xs font-medium text-zinc-300 mb-1.5">
                Birth Date
              </label>
              <input
                id="birthDate"
                type="text"
                value={gift.birthDate}
                onChange={(e) => handleFieldChange('birthDate', e.target.value)}
                placeholder="e.g., December 17, 2000"
                className="w-full px-3.5 py-2.5 text-sm bg-white/[0.05] border border-white/12 rounded-xl text-white placeholder-zinc-500 focus:outline-none focus:border-amber-400/70 focus:bg-white/[0.07] transition-colors"
              />
            </div>
          </div>

          {/* Theme Selector */}
          <div className="pt-1">
            <span className="block text-xs font-medium text-zinc-300 mb-2">
              Aesthetic Vibe
            </span>
            <div className="grid grid-cols-1 gap-2.5">
              {(Object.keys(THEME_PALETTES) as ThemeId[]).map((themeId) => {
                const palette = THEME_PALETTES[themeId];
                const isSelected = gift.theme === themeId;
                return (
                  <button
                    key={themeId}
                    type="button"
                    onClick={() => handleFieldChange('theme', themeId)}
                    className={`flex items-center justify-between gap-3 w-full px-3.5 py-3 rounded-xl border text-left transition-all focus-visible:outline-2 focus-visible:outline-amber-400 ${
                      isSelected
                        ? 'bg-amber-400/12 border-amber-400/60 text-white'
                        : 'bg-white/[0.03] border-white/10 text-zinc-300 hover:bg-white/[0.06] hover:border-white/20'
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="text-sm font-medium text-white truncate">
                        {palette.name}
                      </div>
                      <div className="text-xs text-zinc-400 truncate mt-0.5">
                        {palette.tagline}
                      </div>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      {palette.swatchColors.map((hex, i) => (
                        <span
                          key={i}
                          className="w-4 h-4 rounded-full border border-white/25"
                          style={{ backgroundColor: hex }}
                          aria-hidden="true"
                        />
                      ))}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </section>

        <div className="h-px bg-white/10" />

        {/* Section 02: Photo Memory Uploader */}
        <section id="studio-memories" className="space-y-4">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-sm font-semibold text-white">
              <ImagePlus className="w-4 h-4 text-amber-400 shrink-0" aria-hidden="true" />
              <h3>02. Photo Memories</h3>
            </div>
            <span className="text-xs text-zinc-400 tabular-nums">
              {gift.memories.length} {gift.memories.length === 1 ? 'photo' : 'photos'}
            </span>
          </div>

          {/* Drag & Drop Uploader */}
          <div
            onDragOver={(e) => {
              e.preventDefault();
              setIsDragging(true);
            }}
            onDragLeave={() => setIsDragging(false)}
            onDrop={(e) => {
              e.preventDefault();
              setIsDragging(false);
              void handleFiles(e.dataTransfer.files);
            }}
            className={`relative rounded-xl border border-dashed p-5 text-center transition-colors ${
              isDragging
                ? 'border-amber-400 bg-amber-400/10'
                : 'border-white/20 bg-white/[0.03] hover:border-white/35'
            }`}
          >
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              multiple
              onChange={(e) => void handleFiles(e.target.files)}
              className="sr-only"
              id="memory-file-upload"
            />
            <div className="flex flex-col items-center gap-2">
              <ImagePlus className="w-6 h-6 text-amber-400/90" aria-hidden="true" />
              <p className="text-xs text-zinc-300">
                Drag photos here or{' '}
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="text-amber-300 hover:text-amber-200 underline underline-offset-2 font-medium focus-visible:outline-2 focus-visible:outline-amber-400"
                >
                  browse your device
                </button>
              </p>
              <p className="text-[11px] text-zinc-500">
                {isProcessingImages
                  ? 'Optimizing photos for instant preview...'
                  : 'Embedded safely into your draft & exported HTML'}
              </p>
            </div>
          </div>

          {uploadError && (
            <p role="alert" className="text-xs text-rose-400">
              {uploadError}
            </p>
          )}

          {/* Memory Item List */}
          <div className="space-y-3">
            {gift.memories.map((memory, index) => (
              <div
                key={memory.id}
                className="p-3 rounded-xl bg-white/[0.04] border border-white/10 space-y-2.5"
              >
                <div className="flex items-start gap-3">
                  <div className="w-16 h-16 rounded-lg overflow-hidden bg-zinc-900 border border-white/10 shrink-0">
                    <img
                      src={memory.src}
                      alt={memory.caption || `Memory ${index + 1}`}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="flex-1 min-w-0 space-y-2">
                    <input
                      type="text"
                      value={memory.date}
                      onChange={(e) => updateMemory(memory.id, { date: e.target.value })}
                      placeholder="Date or Year (e.g., Summer 2024)"
                      aria-label={`Memory ${index + 1} date`}
                      className="w-full px-2.5 py-1.5 text-xs bg-white/[0.05] border border-white/10 rounded-lg text-white placeholder-zinc-500 focus:outline-none focus:border-amber-400/70"
                    />
                    <div className="flex items-center justify-end gap-1">
                      <button
                        type="button"
                        onClick={() => moveMemory(index, -1)}
                        disabled={index === 0}
                        aria-label="Move memory up"
                        className="p-1.5 text-zinc-400 hover:text-white disabled:opacity-30 rounded-md hover:bg-white/10 transition-colors"
                      >
                        <ArrowUp className="w-3.5 h-3.5" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        onClick={() => moveMemory(index, 1)}
                        disabled={index === gift.memories.length - 1}
                        aria-label="Move memory down"
                        className="p-1.5 text-zinc-400 hover:text-white disabled:opacity-30 rounded-md hover:bg-white/10 transition-colors"
                      >
                        <ArrowDown className="w-3.5 h-3.5" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        onClick={() => removeMemory(memory.id)}
                        aria-label="Remove memory"
                        className="p-1.5 text-zinc-400 hover:text-rose-400 rounded-md hover:bg-rose-500/10 transition-colors"
                      >
                        <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                </div>
                <input
                  type="text"
                  value={memory.caption}
                  onChange={(e) => updateMemory(memory.id, { caption: e.target.value })}
                  placeholder="Write a short memory caption..."
                  aria-label={`Memory ${index + 1} caption`}
                  className="w-full px-3 py-2 text-xs bg-white/[0.05] border border-white/10 rounded-lg text-zinc-100 placeholder-zinc-500 focus:outline-none focus:border-amber-400/70"
                />
              </div>
            ))}
          </div>
        </section>

        <div className="h-px bg-white/10" />

        {/* Section 03: Personal Letter, Vibe & Wish */}
        <section id="studio-letter" className="space-y-4">
          <div className="flex items-center gap-2 text-sm font-semibold text-white">
            <Heart className="w-4 h-4 text-amber-400 shrink-0" aria-hidden="true" />
            <h3>03. Heartfelt Letter &amp; Vibe</h3>
          </div>

          <div>
            <label htmlFor="letter" className="block text-xs font-medium text-zinc-300 mb-1.5">
              Personal Message
            </label>
            <textarea
              id="letter"
              rows={5}
              value={gift.letter}
              onChange={(e) => handleFieldChange('letter', e.target.value)}
              placeholder="Write something memorable from the heart..."
              className="w-full px-3.5 py-2.5 text-sm leading-relaxed bg-white/[0.05] border border-white/12 rounded-xl text-white placeholder-zinc-500 focus:outline-none focus:border-amber-400/70 focus:bg-white/[0.07] transition-colors resize-y"
            />
          </div>

          <div>
            <label htmlFor="senderName" className="block text-xs font-medium text-zinc-300 mb-1.5">
              Signed By
            </label>
            <input
              id="senderName"
              type="text"
              value={gift.senderName}
              onChange={(e) => handleFieldChange('senderName', e.target.value)}
              placeholder="e.g., Alex & the Weekend Crew"
              className="w-full px-3.5 py-2.5 text-sm bg-white/[0.05] border border-white/12 rounded-xl text-white placeholder-zinc-500 focus:outline-none focus:border-amber-400/70 transition-colors"
            />
          </div>

          <div>
            <label
              htmlFor="vibeNote"
              className="flex items-center gap-1.5 text-xs font-medium text-zinc-300 mb-1.5"
            >
              <Music className="w-3.5 h-3.5 text-zinc-400" aria-hidden="true" />
              Favorite Song / Inside Joke (Optional)
            </label>
            <input
              id="vibeNote"
              type="text"
              value={gift.vibeNote}
              onChange={(e) => handleFieldChange('vibeNote', e.target.value)}
              placeholder="e.g., Midnight City — M83 · That 1 AM dosa run"
              className="w-full px-3.5 py-2.5 text-sm bg-white/[0.05] border border-white/12 rounded-xl text-white placeholder-zinc-500 focus:outline-none focus:border-amber-400/70 transition-colors"
            />
          </div>

          <div>
            <label
              htmlFor="secretWish"
              className="flex items-center gap-1.5 text-xs font-medium text-zinc-300 mb-1.5"
            >
              <Sparkles className="w-3.5 h-3.5 text-zinc-400" aria-hidden="true" />
              Secret Cake Wish (Revealed After Candles Blow Out)
            </label>
            <textarea
              id="secretWish"
              rows={2}
              value={gift.secretWish}
              onChange={(e) => handleFieldChange('secretWish', e.target.value)}
              placeholder="Secret final wish revealed when candles go out..."
              className="w-full px-3.5 py-2.5 text-sm bg-white/[0.05] border border-white/12 rounded-xl text-white placeholder-zinc-500 focus:outline-none focus:border-amber-400/70 transition-colors resize-none"
            />
          </div>
        </section>

        <div className="h-px bg-white/10" />

        {/* Section 04: 3 Reasons You're Awesome */}
        <section id="studio-reasons" className="space-y-4">
          <div className="flex items-center gap-2 text-sm font-semibold text-white">
            <Sparkles className="w-4 h-4 text-amber-400 shrink-0" aria-hidden="true" />
            <h3>04. 3 Reasons You&apos;re Awesome</h3>
          </div>

          <div className="space-y-3">
            {gift.reasons.map((reason, idx) => {
              const reasonIndex = idx as 0 | 1 | 2;
              return (
                <div
                  key={reason.id}
                  className="p-3.5 rounded-xl bg-white/[0.04] border border-white/10 space-y-2.5"
                >
                  <div className="text-xs font-mono text-amber-300/90 tabular-nums">
                    0{idx + 1}
                  </div>
                  <input
                    type="text"
                    value={reason.title}
                    onChange={(e) => updateReason(reasonIndex, 'title', e.target.value)}
                    placeholder={`Reason ${idx + 1} title`}
                    aria-label={`Reason ${idx + 1} title`}
                    className="w-full px-3 py-2 text-sm font-medium bg-white/[0.05] border border-white/10 rounded-lg text-white placeholder-zinc-500 focus:outline-none focus:border-amber-400/70"
                  />
                  <textarea
                    rows={2}
                    value={reason.description}
                    onChange={(e) => updateReason(reasonIndex, 'description', e.target.value)}
                    placeholder="Short description..."
                    aria-label={`Reason ${idx + 1} description`}
                    className="w-full px-3 py-2 text-xs leading-relaxed bg-white/[0.05] border border-white/10 rounded-lg text-zinc-200 placeholder-zinc-500 focus:outline-none focus:border-amber-400/70 resize-none"
                  />
                </div>
              );
            })}
          </div>
        </section>
      </div>

      {/* Sticky Studio Actions Footer */}
      <div className="px-6 py-4 border-t border-white/10 bg-[#0B0D13]/95 backdrop-blur-xl space-y-2.5 shrink-0">
        {(storageError || draftSavedAt) && (
          <div className="text-xs flex items-center justify-between gap-2">
            {storageError ? (
              <span className="text-rose-400">{storageError}</span>
            ) : (
              <span className="text-zinc-400">Draft saved locally · {draftSavedAt}</span>
            )}
          </div>
        )}

        <div className="grid grid-cols-2 gap-2.5">
          <button
            type="button"
            onClick={triggerSave}
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-medium rounded-xl bg-white/[0.06] hover:bg-white/[0.11] text-white border border-white/12 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-amber-400"
          >
            {justSaved ? (
              <>
                <Check className="w-4 h-4 text-emerald-400" aria-hidden="true" />
                Draft Saved
              </>
            ) : (
              <>
                <Save className="w-4 h-4" aria-hidden="true" />
                Save Draft
              </>
            )}
          </button>

          <button
            type="button"
            onClick={onPreview}
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-medium rounded-xl bg-white/[0.06] hover:bg-white/[0.11] text-white border border-white/12 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-amber-400"
          >
            <Eye className="w-4 h-4" aria-hidden="true" />
            Preview Gift
          </button>
        </div>

        <button
          type="button"
          onClick={() => void onDownloadHtml()}
          disabled={isExporting}
          className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 text-sm font-semibold rounded-xl bg-amber-400 hover:bg-amber-300 text-zinc-950 transition-colors disabled:opacity-60 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-white"
        >
          <Download className="w-4 h-4" aria-hidden="true" />
          {isExporting ? 'Packaging Standalone Gift...' : 'Download as Standalone HTML'}
        </button>
      </div>
    </aside>
  );
};
