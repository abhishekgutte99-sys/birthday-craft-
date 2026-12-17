import React, { useState } from 'react';
import confetti from 'canvas-confetti';
import { Flame, RotateCcw, Sparkles, Wind } from 'lucide-react';
import { ThemePalette } from '../types/gift';

interface BirthdayCakeProps {
  turningAge: number;
  secretWish: string;
  palette: ThemePalette;
}

const TOTAL_CANDLES = 5;

export const BirthdayCake: React.FC<BirthdayCakeProps> = ({
  turningAge,
  secretWish,
  palette,
}) => {
  const [litCandles, setLitCandles] = useState<boolean[]>(
    Array(TOTAL_CANDLES).fill(true)
  );
  const [puffingCandles, setPuffingCandles] = useState<boolean[]>(
    Array(TOTAL_CANDLES).fill(false)
  );

  const allExtinguished = litCandles.every((lit) => !lit);
  const remainingCount = litCandles.filter(Boolean).length;

  const fireWishConfetti = () => {
    try {
      void confetti({
        particleCount: 95,
        spread: 80,
        origin: { y: 0.65 },
        colors: palette.confettiColors,
      });
    } catch {
      // Gracefully ignore in non-canvas environments
    }
  };

  const extinguishCandle = (index: number) => {
    if (!litCandles[index]) return;

    const nextLit = [...litCandles];
    nextLit[index] = false;
    setLitCandles(nextLit);

    setPuffingCandles((prev) => {
      const next = [...prev];
      next[index] = true;
      return next;
    });

    window.setTimeout(() => {
      setPuffingCandles((prev) => {
        const next = [...prev];
        next[index] = false;
        return next;
      });
    }, 1200);

    if (nextLit.every((lit) => !lit)) {
      fireWishConfetti();
    }
  };

  const blowAllOut = () => {
    if (allExtinguished) return;
    setPuffingCandles(litCandles.map((lit) => lit));
    setLitCandles(Array(TOTAL_CANDLES).fill(false));
    fireWishConfetti();
    window.setTimeout(() => {
      setPuffingCandles(Array(TOTAL_CANDLES).fill(false));
    }, 1200);
  };

  const relightAll = () => {
    setLitCandles(Array(TOTAL_CANDLES).fill(true));
    setPuffingCandles(Array(TOTAL_CANDLES).fill(false));
  };

  return (
    <div
      className="rounded-3xl p-8 sm:p-12 border text-center max-w-2xl mx-auto"
      style={{
        backgroundColor: palette.bgSurface,
        borderColor: palette.border,
      }}
    >
      <div className="space-y-2 mb-8">
        <p
          className="text-xs font-mono uppercase tracking-widest"
          style={{ color: palette.accent }}
        >
          Interactive Wish Moment
        </p>
        <h3
          className="font-editorial text-2xl sm:text-3xl font-semibold"
          style={{ color: palette.textPrimary }}
        >
          {allExtinguished
            ? 'Your Birthday Wish Is Sent!'
            : 'Make a Wish & Blow Out the Candles'}
        </h3>
        <p className="text-sm" style={{ color: palette.textSecondary }}>
          {allExtinguished
            ? 'Every candle is out — read your secret birthday wish below.'
            : `Click each flame individually (${remainingCount} left) or blow them all out together.`}
        </p>
      </div>

      {/* Virtual Cake Graphic */}
      <div className="relative mx-auto w-64 sm:w-72 pt-10 pb-4 select-none">
        {/* Candles Row */}
        <div className="flex items-end justify-center gap-5 sm:gap-6 px-6 relative z-10">
          {litCandles.map((isLit, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => extinguishCandle(idx)}
              aria-label={isLit ? `Blow out candle ${idx + 1}` : `Candle ${idx + 1} extinguished`}
              className="group relative flex flex-col items-center focus-visible:outline-2 focus-visible:outline-offset-4 rounded-md"
            >
              {/* Flame or Smoke Puff */}
              <div className="h-9 flex items-end justify-center mb-0.5 relative">
                {isLit ? (
                  <div className="relative animate-flame">
                    <div
                      className="w-4 h-7 rounded-full blur-[2px] opacity-70 absolute -inset-0.5"
                      style={{ backgroundColor: '#FBBF24' }}
                    />
                    <svg
                      width="16"
                      height="26"
                      viewBox="0 0 16 26"
                      fill="none"
                      aria-hidden="true"
                      className="relative"
                    >
                      <path
                        d="M8 1C8 1 15 9.5 15 16.5C15 21.1944 11.866 25 8 25C4.13401 25 1 21.1944 1 16.5C1 9.5 8 1 8 1Z"
                        fill="#F59E0B"
                      />
                      <path
                        d="M8 8C8 8 12 13.2 12 17.5C12 20.5376 10.2091 23 8 23C5.79086 23 4 20.5376 4 17.5C4 13.2 8 8 8 8Z"
                        fill="#FEF3C7"
                      />
                    </svg>
                  </div>
                ) : puffingCandles[idx] ? (
                  <div className="animate-smoke flex flex-col items-center" aria-hidden="true">
                    <div className="w-3.5 h-3.5 rounded-full bg-zinc-400/60 blur-[1px]" />
                    <div className="w-2 h-2 rounded-full bg-zinc-300/50 -mt-1 ml-1.5" />
                  </div>
                ) : (
                  <div className="w-0.5 h-3 bg-zinc-500/70 rounded-full" aria-hidden="true" />
                )}
              </div>

              {/* Candle Body */}
              <div
                className="w-3.5 h-12 rounded-t-sm border-b border-black/15 transition-transform group-hover:-translate-y-0.5"
                style={{
                  background:
                    idx % 2 === 0
                      ? `linear-gradient(180deg, ${palette.accent} 0%, ${palette.accentHover} 100%)`
                      : 'linear-gradient(180deg, #F8FAFC 0%, #E2E8F0 100%)',
                }}
              />
            </button>
          ))}
        </div>

        {/* Top Frosting Tier */}
        <div
          className="relative h-14 mx-6 rounded-t-2xl border-b border-black/10 overflow-hidden shadow-inner"
          style={{
            backgroundColor: palette.isDark ? '#272B3F' : '#FBEAE7',
          }}
        >
          {/* Scalloped Icing Drip */}
          <div
            className="h-5 w-full flex justify-around"
            style={{ backgroundColor: palette.accent }}
          >
            {[0, 1, 2, 3, 4, 5].map((i) => (
              <div
                key={i}
                className="w-7 h-6 rounded-b-full -mt-1"
                style={{ backgroundColor: palette.accent }}
              />
            ))}
          </div>
          <div className="flex items-center justify-center h-9">
            <span
              className="font-editorial text-sm font-bold tracking-wide tabular-nums"
              style={{ color: palette.isDark ? '#F7F3EA' : '#1F1B18' }}
            >
              CHAPTER {turningAge || 26}
            </span>
          </div>
        </div>

        {/* Base Cake Tier */}
        <div
          className="relative h-16 mx-2 rounded-t-xl rounded-b-md shadow-md border-b-4"
          style={{
            backgroundColor: palette.isDark ? '#1B1F30' : '#F3D9D4',
            borderColor: palette.accent,
          }}
        >
          <div className="h-full flex items-center justify-center gap-3 px-4">
            <span className="h-px flex-1 opacity-30" style={{ backgroundColor: palette.textPrimary }} />
            <Flame className="w-4 h-4 opacity-50" style={{ color: palette.accent }} aria-hidden="true" />
            <span className="h-px flex-1 opacity-30" style={{ backgroundColor: palette.textPrimary }} />
          </div>
        </div>

        {/* Cake Stand Plate */}
        <div
          className="h-3 w-full rounded-full mt-0.5 opacity-80"
          style={{ backgroundColor: palette.isDark ? '#34394F' : '#D6CFC5' }}
        />
      </div>

      {/* Action Buttons */}
      <div className="mt-6 flex items-center justify-center gap-3 flex-wrap">
        {!allExtinguished ? (
          <button
            type="button"
            onClick={blowAllOut}
            className="inline-flex items-center gap-2 px-6 py-3 rounded-xl text-sm font-semibold transition-transform hover:scale-[1.02] whitespace-nowrap shrink-0"
            style={{
              backgroundColor: palette.accent,
              color: palette.accentText,
            }}
          >
            <Wind className="w-4 h-4" aria-hidden="true" />
            Blow Out All Candles
          </button>
        ) : (
          <button
            type="button"
            onClick={relightAll}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-medium border transition-colors whitespace-nowrap shrink-0"
            style={{
              borderColor: palette.border,
              color: palette.textSecondary,
              backgroundColor: palette.bgElevated,
            }}
          >
            <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
            Relight Candles
          </button>
        )}
      </div>

      {/* Revealed Secret Final Wish */}
      {allExtinguished && (
        <div
          className="mt-8 p-6 rounded-2xl border transition-all duration-500"
          style={{
            backgroundColor: palette.bgElevated,
            borderColor: palette.accent,
          }}
        >
          <div className="flex items-center justify-center gap-2 mb-2" style={{ color: palette.accent }}>
            <Sparkles className="w-4 h-4" aria-hidden="true" />
            <span className="text-xs font-mono uppercase tracking-wider font-semibold">
              Secret Wish Unlocked
            </span>
          </div>
          <p
            className="font-editorial text-lg sm:text-xl leading-relaxed"
            style={{ color: palette.textPrimary }}
          >
            {secretWish ||
              'Wishing you a year filled with bold leaps, unforgettable laughter, and everything you deserve.'}
          </p>
        </div>
      )}
    </div>
  );
};
