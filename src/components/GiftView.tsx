import React, { useEffect, useRef, useState } from 'react';
import confetti from 'canvas-confetti';
import { ArrowDown, ArrowLeft, Gift, Music } from 'lucide-react';
import { THEME_PALETTES } from '../data/defaultGift';
import { GiftData } from '../types/gift';
import { BirthdayCake } from './BirthdayCake';
import { MemoryEnvelope } from './MemoryEnvelope';
import { MemoryGallery } from './MemoryGallery';

interface GiftViewProps {
  gift: GiftData;
  isFullScreenPreview?: boolean;
  onBackToStudio?: () => void;
}

export const GiftView: React.FC<GiftViewProps> = ({
  gift,
  isFullScreenPreview = false,
  onBackToStudio,
}) => {
  const palette = THEME_PALETTES[gift.theme];
  const [giftOpened, setGiftOpened] = useState(!isFullScreenPreview);
  const contentStartRef = useRef<HTMLDivElement>(null);

  // When switching into full-screen Gift Preview Mode, reset to dramatic hero reveal & fire subtle load confetti
  useEffect(() => {
    if (!isFullScreenPreview) {
      setGiftOpened(true);
      return;
    }

    setGiftOpened(false);
    const timer = window.setTimeout(() => {
      try {
        void confetti({
          particleCount: 70,
          spread: 75,
          origin: { y: 0.6 },
          colors: palette.confettiColors,
        });
      } catch {
        // Ignore if canvas unavailable
      }
    }, 350);

    return () => window.clearTimeout(timer);
  }, [isFullScreenPreview, palette.confettiColors]);

  const handleOpenGift = () => {
    setGiftOpened(true);
    try {
      void confetti({
        particleCount: 110,
        spread: 95,
        origin: { y: 0.55 },
        colors: palette.confettiColors,
      });
    } catch {
      // Ignore
    }
    window.setTimeout(() => {
      contentStartRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 100);
  };

  const displayName = gift.friendName.trim() || 'Friend';
  const displayNickname = gift.nickname.trim();
  const displayAge = gift.turningAge || 26;

  return (
    <div
      className="min-h-full relative transition-colors duration-300"
      style={{
        backgroundColor: palette.bgPage,
        color: palette.textPrimary,
      }}
    >
      {/* Discreet Floating Back Button (only in local Gift Preview Mode) */}
      {isFullScreenPreview && onBackToStudio && (
        <button
          type="button"
          onClick={onBackToStudio}
          className="fixed bottom-5 right-5 z-40 inline-flex items-center gap-2 px-4 py-2.5 rounded-full text-xs font-semibold shadow-xl border backdrop-blur-md transition-transform hover:scale-105 whitespace-nowrap shrink-0"
          style={{
            backgroundColor: palette.isDark
              ? 'rgba(18, 20, 30, 0.85)'
              : 'rgba(255, 255, 255, 0.9)',
            borderColor: palette.border,
            color: palette.textPrimary,
          }}
        >
          <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
          Back to Studio
        </button>
      )}

      {/* Animated Hero Opening */}
      <section
        className={`relative flex flex-col items-center justify-center text-center px-6 py-20 ${
          isFullScreenPreview ? 'min-h-screen' : 'min-h-[520px]'
        }`}
      >
        <div className="max-w-3xl mx-auto space-y-6">
          {/* Clean Unboxed Metadata Line */}
          <div
            className="flex items-center justify-center gap-2.5 text-xs sm:text-sm font-mono tracking-wide flex-wrap"
            style={{ color: palette.textSecondary }}
          >
            <span>{gift.birthDate || 'Today We Celebrate'}</span>
            {displayNickname && (
              <>
                <span aria-hidden="true">·</span>
                <span>For &ldquo;{displayNickname}&rdquo;</span>
              </>
            )}
            <span aria-hidden="true">·</span>
            <span className="tabular-nums">Turning {displayAge}</span>
          </div>

          <h1
            className="font-editorial font-semibold tracking-tight leading-[1.06]"
            style={{
              fontSize: isFullScreenPreview
                ? 'clamp(2.75rem, 6vw, 5.25rem)'
                : 'clamp(2.25rem, 4vw, 3.75rem)',
              textWrap: 'balance',
              color: palette.textPrimary,
            }}
          >
            Happy {displayAge}th Birthday,{' '}
            <span style={{ color: palette.accent }}>{displayName}</span>
          </h1>

          <p
            className="text-base sm:text-lg max-w-xl mx-auto leading-relaxed"
            style={{ color: palette.textSecondary }}
          >
            A curated collection of favorite memories, a personal letter, and one birthday wish crafted just for you.
          </p>

          <div className="pt-4">
            <button
              type="button"
              onClick={handleOpenGift}
              className="inline-flex items-center gap-2.5 px-7 py-3.5 rounded-xl text-sm sm:text-base font-semibold shadow-lg transition-transform hover:scale-[1.03] active:scale-[0.99] whitespace-nowrap shrink-0"
              style={{
                backgroundColor: palette.accent,
                color: palette.accentText,
              }}
            >
              <Gift className="w-4 h-4" aria-hidden="true" />
              {giftOpened ? 'Explore Your Gift' : 'Open Your Gift'}
              <ArrowDown className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      </section>

      {/* Revealed Gift Sections */}
      {giftOpened && (
        <div ref={contentStartRef} className="pb-24 space-y-24 sm:space-y-28 px-6 sm:px-10">
          {/* 1. Interactive Memory Gallery */}
          <section className="max-w-5xl mx-auto space-y-8">
            <div className="space-y-2 max-w-2xl">
              <p
                className="text-xs font-mono uppercase tracking-widest"
                style={{ color: palette.accent }}
              >
                01. The Archive
              </p>
              <h2
                className="font-editorial text-3xl sm:text-4xl font-semibold tracking-tight"
                style={{ textWrap: 'balance' }}
              >
                Moments Worth Keeping Forever
              </h2>
            </div>

            <MemoryGallery memories={gift.memories} palette={palette} />
          </section>

          {/* 2. Clickable Digital Envelope / Heartfelt Letter */}
          <section className="max-w-4xl mx-auto space-y-8">
            <div className="space-y-2 text-center max-w-xl mx-auto">
              <p
                className="text-xs font-mono uppercase tracking-widest"
                style={{ color: palette.accent }}
              >
                02. Written For You
              </p>
              <h2
                className="font-editorial text-3xl sm:text-4xl font-semibold tracking-tight"
                style={{ textWrap: 'balance' }}
              >
                Unseal Your Birthday Letter
              </h2>
            </div>

            <MemoryEnvelope
              friendName={displayName}
              nickname={displayNickname}
              letter={gift.letter}
              senderName={gift.senderName}
              palette={palette}
            />
          </section>

          {/* 3. Reasons You're Awesome */}
          <section className="max-w-5xl mx-auto space-y-10">
            <div className="space-y-2 max-w-2xl">
              <p
                className="text-xs font-mono uppercase tracking-widest"
                style={{ color: palette.accent }}
              >
                03. Three Reasons
              </p>
              <h2
                className="font-editorial text-3xl sm:text-4xl font-semibold tracking-tight"
                style={{ textWrap: 'balance' }}
              >
                Why Everyone Loves Having You Around
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {gift.reasons.map((reason, idx) => (
                <article
                  key={reason.id}
                  className="rounded-2xl p-7 border flex flex-col justify-between space-y-4 transition-transform duration-200 hover:-translate-y-0.5"
                  style={{
                    backgroundColor: palette.bgSurface,
                    borderColor: palette.border,
                  }}
                >
                  <div className="space-y-3">
                    <span
                      className="text-xs font-mono tabular-nums block"
                      style={{ color: palette.accent }}
                    >
                      0{idx + 1}
                    </span>
                    <h3
                      className="font-editorial text-xl font-semibold leading-snug"
                      style={{ color: palette.textPrimary }}
                    >
                      {reason.title || `Reason #${idx + 1}`}
                    </h3>
                    <p
                      className="text-sm leading-relaxed"
                      style={{ color: palette.textSecondary }}
                    >
                      {reason.description}
                    </p>
                  </div>
                </article>
              ))}
            </div>
          </section>

          {/* Optional Favorite Song / Vibe Note */}
          {gift.vibeNote.trim() && (
            <section className="max-w-3xl mx-auto">
              <div
                className="rounded-2xl px-6 py-5 border flex items-center gap-4"
                style={{
                  backgroundColor: palette.bgElevated,
                  borderColor: palette.border,
                }}
              >
                <div
                  className="w-11 h-11 rounded-full flex items-center justify-center shrink-0"
                  style={{
                    backgroundColor: palette.accent,
                    color: palette.accentText,
                  }}
                >
                  <Music className="w-5 h-5" aria-hidden="true" />
                </div>
                <div className="min-w-0">
                  <p
                    className="text-xs font-mono uppercase tracking-wider mb-0.5"
                    style={{ color: palette.textSecondary }}
                  >
                    Soundtrack &amp; Inside Vibe
                  </p>
                  <p
                    className="text-sm sm:text-base font-medium leading-snug"
                    style={{ color: palette.textPrimary }}
                  >
                    {gift.vibeNote}
                  </p>
                </div>
              </div>
            </section>
          )}

          {/* 4. Blow Out the Candles Cake */}
          <section className="max-w-4xl mx-auto">
            <BirthdayCake
              turningAge={displayAge}
              secretWish={gift.secretWish}
              palette={palette}
            />
          </section>

          {/* Clean Minimal Footer */}
          <footer
            className="max-w-4xl mx-auto pt-8 border-t text-center text-xs"
            style={{
              borderColor: palette.border,
              color: palette.textSecondary,
            }}
          >
            Made for {displayName}&apos;s {displayAge}th birthday · {gift.birthDate}
          </footer>
        </div>
      )}
    </div>
  );
};
