import React, { useState } from 'react';
import { Mail, MailOpen } from 'lucide-react';
import { ThemePalette } from '../types/gift';

interface MemoryEnvelopeProps {
  friendName: string;
  nickname: string;
  letter: string;
  senderName: string;
  palette: ThemePalette;
}

export const MemoryEnvelope: React.FC<MemoryEnvelopeProps> = ({
  friendName,
  nickname,
  letter,
  senderName,
  palette,
}) => {
  const [isOpen, setIsOpen] = useState(false);

  const initials = (friendName.trim()[0] || 'B').toUpperCase();

  return (
    <div className="max-w-2xl mx-auto">
      {!isOpen ? (
        /* Closed Tactile Envelope */
        <button
          type="button"
          onClick={() => setIsOpen(true)}
          className="group relative w-full text-left rounded-2xl p-8 sm:p-12 border transition-all duration-300 hover:-translate-y-1 focus-visible:outline-2 focus-visible:outline-offset-4 overflow-hidden"
          style={{
            backgroundColor: palette.envelopeBody,
            borderColor: palette.border,
            boxShadow: palette.isDark
              ? '0 24px 50px -15px rgba(0,0,0,0.65)'
              : '0 22px 44px -16px rgba(31,27,24,0.16)',
          }}
        >
          {/* Decorative Envelope Flap Triangle */}
          <div
            aria-hidden="true"
            className="absolute inset-x-0 top-0 h-32 opacity-75 transition-transform duration-300 group-hover:scale-y-95 origin-top"
            style={{
              backgroundColor: palette.envelopeFlap,
              clipPath: 'polygon(0 0, 100% 0, 50% 100%)',
            }}
          />

          <div className="relative z-10 flex flex-col items-center text-center pt-14 pb-2 space-y-5">
            {/* Wax Monogram Seal */}
            <div
              className="w-16 h-16 rounded-full flex items-center justify-center shadow-lg transition-transform duration-300 group-hover:scale-110"
              style={{
                backgroundColor: palette.envelopeSeal,
                color: palette.accentText,
              }}
            >
              <span className="font-editorial text-2xl font-bold">{initials}</span>
            </div>

            <div className="space-y-1.5">
              <p className="text-xs font-medium tracking-wider uppercase" style={{ color: palette.textSecondary }}>
                For {friendName || 'You'} {nickname ? `· "${nickname}"` : ''}
              </p>
              <h3
                className="font-editorial text-2xl sm:text-3xl font-semibold"
                style={{ color: palette.textPrimary }}
              >
                A Personal Note Awaits
              </h3>
            </div>

            <span
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold transition-colors"
              style={{
                backgroundColor: palette.accent,
                color: palette.accentText,
              }}
            >
              <Mail className="w-4 h-4" aria-hidden="true" />
              Tap to Open Envelope
            </span>
          </div>
        </button>
      ) : (
        /* Opened Letter Paper */
        <div
          className="rounded-2xl p-7 sm:p-12 border transition-all duration-500"
          style={{
            backgroundColor: palette.letterBg,
            color: palette.letterText,
            borderColor: palette.border,
            boxShadow: palette.isDark
              ? '0 28px 60px -16px rgba(0,0,0,0.75)'
              : '0 24px 48px -18px rgba(31,27,24,0.18)',
          }}
        >
          <div className="flex items-center justify-between gap-4 pb-5 mb-6 border-b border-black/10">
            <div className="flex items-center gap-2.5 text-xs font-medium opacity-70">
              <MailOpen className="w-4 h-4" aria-hidden="true" />
              <span>Birthday Letter for {friendName || 'You'}</span>
            </div>
            <button
              type="button"
              onClick={() => setIsOpen(false)}
              className="text-xs font-medium underline underline-offset-4 opacity-70 hover:opacity-100 transition-opacity whitespace-nowrap shrink-0"
            >
              Fold Envelope
            </button>
          </div>

          <div className="font-editorial text-base sm:text-lg leading-relaxed whitespace-pre-line">
            {letter || 'Wishing you the happiest birthday filled with laughter and unforgettable moments.'}
          </div>

          {senderName && (
            <div className="mt-8 pt-6 border-t border-black/10 flex items-center justify-between">
              <span className="text-xs opacity-60">With warmest wishes,</span>
              <span className="font-editorial text-lg font-semibold italic">
                {senderName}
              </span>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
