import { THEME_PALETTES } from '../data/defaultGift';
import { GiftData } from '../types/gift';
import { ensureBase64DataUrl } from './imageUtils';

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

function safeJsonForScript(data: unknown): string {
  return JSON.stringify(data)
    .replace(/</g, '\\u003c')
    .replace(/>/g, '\\u003e')
    .replace(/&/g, '\\u0026');
}

export async function buildStandaloneHtml(gift: GiftData): Promise<string> {
  const palette = THEME_PALETTES[gift.theme];
  const embeddedMemories = await Promise.all(
    gift.memories.map(async (memory) => ({
      ...memory,
      src: await ensureBase64DataUrl(memory.src),
    }))
  );

  const displayName = gift.friendName.trim() || 'Friend';
  const displayNickname = gift.nickname.trim();
  const displayAge = gift.turningAge || 26;
  const initials = (displayName[0] || 'B').toUpperCase();

  const rotations = ['-1.5deg', '1.2deg', '-0.8deg', '1.6deg', '-1.1deg', '0.9deg'];

  const memoriesJson = safeJsonForScript(
    embeddedMemories.map((m) => ({
      src: m.src,
      caption: m.caption,
      date: m.date,
    }))
  );
  const confettiColorsJson = safeJsonForScript(palette.confettiColors);

  const memoryCardsHtml = embeddedMemories
    .map((mem, idx) => {
      const rot = rotations[idx % rotations.length];
      return `
        <button type="button" class="polaroid-card" style="transform: rotate(${rot})" onclick="openLightbox(${idx})">
          <div class="polaroid-img-wrap">
            <img src="${escapeHtml(mem.src)}" alt="${escapeHtml(mem.caption)}" />
          </div>
          <div class="polaroid-meta">
            <p class="polaroid-caption">${escapeHtml(mem.caption)}</p>
            <p class="polaroid-date">${escapeHtml(mem.date)}</p>
          </div>
        </button>
      `;
    })
    .join('');

  const reasonsHtml = gift.reasons
    .map(
      (reason, idx) => `
      <article class="reason-card">
        <span class="reason-num">0${idx + 1}</span>
        <h3 class="reason-title">${escapeHtml(reason.title || `Reason #${idx + 1}`)}</h3>
        <p class="reason-desc">${escapeHtml(reason.description)}</p>
      </article>
    `
    )
    .join('');

  const vibeSectionHtml = gift.vibeNote.trim()
    ? `
      <section class="vibe-section">
        <div class="vibe-card">
          <div class="vibe-icon" aria-hidden="true">♪</div>
          <div>
            <p class="vibe-label">Soundtrack &amp; Inside Vibe</p>
            <p class="vibe-text">${escapeHtml(gift.vibeNote)}</p>
          </div>
        </div>
      </section>
    `
    : '';

  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Happy ${displayAge}th Birthday, ${escapeHtml(displayName)}!</title>
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=Fraunces:ital,opsz,wght@0,9..144,400..700;1,9..144,400..600&family=JetBrains+Mono:wght@400;500&family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap" rel="stylesheet" />
  <style>
    :root {
      --bg-page: ${palette.bgPage};
      --bg-surface: ${palette.bgSurface};
      --bg-elevated: ${palette.bgElevated};
      --text-primary: ${palette.textPrimary};
      --text-secondary: ${palette.textSecondary};
      --accent: ${palette.accent};
      --accent-hover: ${palette.accentHover};
      --accent-text: ${palette.accentText};
      --border: ${palette.border};
      --polaroid-bg: ${palette.polaroidBg};
      --polaroid-text: ${palette.polaroidText};
      --env-body: ${palette.envelopeBody};
      --env-flap: ${palette.envelopeFlap};
      --env-seal: ${palette.envelopeSeal};
      --letter-bg: ${palette.letterBg};
      --letter-text: ${palette.letterText};
      --cake-top: ${palette.isDark ? '#272B3F' : '#FBEAE7'};
      --cake-base: ${palette.isDark ? '#1B1F30' : '#F3D9D4'};
      --cake-stand: ${palette.isDark ? '#34394F' : '#D6CFC5'};
    }
    *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
    html { scroll-behavior: smooth; font-family: 'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, sans-serif; }
    body {
      background-color: var(--bg-page);
      color: var(--text-primary);
      line-height: 1.6;
      -webkit-font-smoothing: antialiased;
      overflow-x: hidden;
    }
    .font-editorial { font-family: 'Fraunces', Georgia, serif; }
    .font-mono { font-family: 'JetBrains Mono', ui-monospace, monospace; font-variant-numeric: tabular-nums; }
    button { font-family: inherit; cursor: pointer; border: none; background: none; color: inherit; }

    #confetti-canvas {
      position: fixed; inset: 0; width: 100%; height: 100%;
      pointer-events: none; z-index: 9999;
    }

    /* Hero */
    .hero {
      min-height: 100vh;
      display: flex; flex-direction: column; align-items: center; justify-content: center;
      text-align: center; padding: 48px 24px;
    }
    .hero-inner { max-width: 780px; margin: 0 auto; }
    .hero-meta {
      display: flex; align-items: center; justify-content: center; flex-wrap: wrap; gap: 10px;
      font-size: 13px; color: var(--text-secondary); margin-bottom: 24px;
    }
    .hero-title {
      font-family: 'Fraunces', Georgia, serif;
      font-size: clamp(2.6rem, 6vw, 5rem);
      font-weight: 600; line-height: 1.06; letter-spacing: -0.02em;
      text-wrap: balance; margin-bottom: 20px;
    }
    .hero-title span { color: var(--accent); }
    .hero-sub {
      font-size: 17px; color: var(--text-secondary);
      max-width: 560px; margin: 0 auto 32px;
    }
    .btn-primary {
      display: inline-flex; align-items: center; gap: 10px;
      background: var(--accent); color: var(--accent-text);
      padding: 14px 28px; border-radius: 12px; font-size: 15px; font-weight: 600;
      box-shadow: 0 12px 30px -10px rgba(0,0,0,0.35);
      transition: transform 0.2s cubic-bezier(0.16, 1, 0.3, 1);
    }
    .btn-primary:hover { transform: scale(1.03); }

    /* Revealed Main Content */
    .gift-content {
      display: none;
      padding: 20px 24px 96px;
      max-width: 1040px;
      margin: 0 auto;
    }
    .gift-content.is-open { display: block; }
    .section { margin-bottom: 96px; }
    .section-kicker {
      font-size: 12px; text-transform: uppercase; letter-spacing: 0.14em;
      color: var(--accent); margin-bottom: 8px;
    }
    .section-heading {
      font-family: 'Fraunces', Georgia, serif;
      font-size: clamp(1.85rem, 3.5vw, 2.5rem);
      font-weight: 600; letter-spacing: -0.01em; line-height: 1.15;
      margin-bottom: 28px;
    }

    /* Polaroid Gallery */
    .gallery-toolbar {
      display: flex; align-items: center; justify-content: space-between;
      flex-wrap: wrap; gap: 12px; margin-bottom: 28px;
    }
    .gallery-hint { font-size: 14px; color: var(--text-secondary); }
    .segmented {
      display: inline-flex; gap: 4px; padding: 4px;
      background: var(--bg-surface); border: 1px solid var(--border); border-radius: 12px;
    }
    .seg-btn {
      padding: 6px 12px; border-radius: 8px; font-size: 12px; font-weight: 500;
      color: var(--text-secondary);
    }
    .seg-btn.active { background: var(--accent); color: var(--accent-text); }

    .polaroid-grid {
      display: grid; grid-template-columns: repeat(auto-fill, minmax(270px, 1fr)); gap: 28px;
    }
    .polaroid-card {
      background: var(--polaroid-bg); color: var(--polaroid-text);
      padding: 14px 14px 20px; border-radius: 2px; text-align: left;
      box-shadow: 0 18px 38px -14px rgba(0,0,0,0.45);
      transition: transform 0.3s cubic-bezier(0.16, 1, 0.3, 1);
    }
    .polaroid-card:hover { transform: rotate(0deg) scale(1.02) !important; }
    .polaroid-img-wrap { aspect-ratio: 4 / 3; width: 100%; overflow: hidden; background: #e4e4e7; margin-bottom: 14px; }
    .polaroid-img-wrap img { width: 100%; height: 100%; object-fit: cover; display: block; }
    .polaroid-caption { font-family: 'Fraunces', Georgia, serif; font-size: 15px; font-weight: 500; line-height: 1.35; margin-bottom: 4px; }
    .polaroid-date { font-family: 'JetBrains Mono', monospace; font-size: 12px; opacity: 0.65; }

    /* Deck Carousel */
    .deck-wrap { max-width: 540px; margin: 0 auto; display: none; }
    .deck-wrap.active { display: block; }
    .polaroid-grid.hidden { display: none; }
    .deck-controls {
      display: flex; align-items: center; justify-content: space-between; margin-top: 18px;
    }
    .btn-outline {
      padding: 8px 16px; border-radius: 10px; font-size: 12px; font-weight: 500;
      background: var(--bg-surface); border: 1px solid var(--border); color: var(--text-primary);
    }

    /* Lightbox */
    .lightbox {
      position: fixed; inset: 0; z-index: 100; display: none;
      align-items: center; justify-content: center; padding: 20px;
      background: rgba(0,0,0,0.86); backdrop-filter: blur(8px);
    }
    .lightbox.open { display: flex; }
    .lightbox-box {
      position: relative; max-width: 720px; width: 100%;
      background: var(--polaroid-bg); color: var(--polaroid-text);
      padding: 20px; border-radius: 3px;
    }
    .lightbox-close {
      position: absolute; top: -14px; right: -14px; width: 40px; height: 40px;
      border-radius: 999px; background: var(--accent); color: var(--accent-text);
      font-size: 18px; font-weight: 700; display: flex; align-items: center; justify-content: center;
      box-shadow: 0 8px 20px rgba(0,0,0,0.35);
    }
    .lightbox-img { width: 100%; max-height: 65vh; object-fit: contain; background: rgba(0,0,0,0.06); margin-bottom: 16px; display: block; }
    .lightbox-footer { display: flex; align-items: flex-end; justify-content: space-between; gap: 16px; flex-wrap: wrap; }

    /* Envelope */
    .envelope-wrap { max-width: 680px; margin: 0 auto; }
    .envelope-closed {
      position: relative; width: 100%; text-align: center;
      background: var(--env-body); border: 1px solid var(--border); border-radius: 18px;
      padding: 76px 28px 44px; overflow: hidden;
      box-shadow: 0 24px 48px -16px rgba(0,0,0,0.35);
      transition: transform 0.25s ease;
    }
    .envelope-closed:hover { transform: translateY(-3px); }
    .envelope-flap {
      position: absolute; top: 0; left: 0; right: 0; height: 120px;
      background: var(--env-flap); opacity: 0.8;
      clip-path: polygon(0 0, 100% 0, 50% 100%);
    }
    .wax-seal {
      position: relative; z-index: 2; width: 64px; height: 64px; margin: 0 auto 18px;
      border-radius: 999px; background: var(--env-seal); color: var(--accent-text);
      display: flex; align-items: center; justify-content: center;
      font-family: 'Fraunces', Georgia, serif; font-size: 26px; font-weight: 700;
      box-shadow: 0 8px 20px rgba(0,0,0,0.25);
    }
    .letter-paper {
      display: none; background: var(--letter-bg); color: var(--letter-text);
      border: 1px solid var(--border); border-radius: 18px; padding: 36px;
      box-shadow: 0 24px 54px -16px rgba(0,0,0,0.4);
    }
    .letter-paper.open { display: block; }
    .envelope-closed.hidden { display: none; }
    .letter-top {
      display: flex; justify-content: space-between; align-items: center;
      padding-bottom: 16px; margin-bottom: 24px; border-bottom: 1px solid rgba(0,0,0,0.1);
      font-size: 12px; opacity: 0.72;
    }
    .letter-body {
      font-family: 'Fraunces', Georgia, serif; font-size: 18px; line-height: 1.75;
      white-space: pre-line;
    }
    .letter-sign {
      margin-top: 28px; padding-top: 20px; border-top: 1px solid rgba(0,0,0,0.1);
      display: flex; justify-content: space-between; align-items: center;
    }

    /* Reasons */
    .reasons-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(250px, 1fr)); gap: 22px; }
    .reason-card {
      background: var(--bg-surface); border: 1px solid var(--border);
      border-radius: 18px; padding: 28px;
    }
    .reason-num { font-family: 'JetBrains Mono', monospace; font-size: 12px; color: var(--accent); display: block; margin-bottom: 12px; }
    .reason-title { font-family: 'Fraunces', Georgia, serif; font-size: 20px; font-weight: 600; margin-bottom: 10px; }
    .reason-desc { font-size: 14px; color: var(--text-secondary); line-height: 1.6; }

    /* Vibe Note */
    .vibe-section { max-width: 720px; margin: 0 auto 96px; }
    .vibe-card {
      display: flex; align-items: center; gap: 16px;
      background: var(--bg-elevated); border: 1px solid var(--border);
      border-radius: 16px; padding: 20px 24px;
    }
    .vibe-icon {
      width: 44px; height: 44px; border-radius: 999px; flex-shrink: 0;
      background: var(--accent); color: var(--accent-text);
      display: flex; align-items: center; justify-content: center; font-size: 20px; font-weight: 700;
    }
    .vibe-label { font-family: 'JetBrains Mono', monospace; font-size: 11px; text-transform: uppercase; letter-spacing: 0.08em; color: var(--text-secondary); margin-bottom: 3px; }
    .vibe-text { font-size: 15px; font-weight: 500; }

    /* Cake */
    .cake-card {
      max-width: 680px; margin: 0 auto; text-align: center;
      background: var(--bg-surface); border: 1px solid var(--border);
      border-radius: 24px; padding: 40px 24px;
    }
    .cake-stage { width: 270px; margin: 32px auto 20px; }
    .candles-row { display: flex; justify-content: center; gap: 22px; padding: 0 20px; }
    .candle-btn { display: flex; flex-direction: column; align-items: center; }
    .flame-box { height: 34px; display: flex; align-items: flex-end; justify-content: center; margin-bottom: 2px; }
    .flame {
      width: 14px; height: 24px; border-radius: 50% 50% 50% 50% / 65% 65% 35% 35%;
      background: radial-gradient(circle at 50% 70%, #FEF3C7 0%, #F59E0B 75%);
      box-shadow: 0 0 14px rgba(251, 191, 36, 0.75);
      animation: flicker 1.3s ease-in-out infinite;
    }
    .wick { width: 2px; height: 10px; background: #71717a; border-radius: 2px; display: none; }
    .smoke {
      width: 12px; height: 12px; border-radius: 999px; background: rgba(161,161,170,0.6);
      display: none; animation: smokeUp 1.1s ease-out forwards;
    }
    .candle-stick { width: 14px; height: 48px; border-radius: 3px 3px 0 0; background: var(--accent); }
    .candle-stick.alt { background: #e2e8f0; }
    .cake-top {
      height: 54px; margin: 0 20px; border-radius: 16px 16px 0 0;
      background: var(--cake-top); overflow: hidden;
    }
    .cake-icing { height: 16px; background: var(--accent); border-radius: 0 0 8px 8px; }
    .cake-label { font-family: 'Fraunces', Georgia, serif; font-size: 13px; font-weight: 700; margin-top: 8px; }
    .cake-base {
      height: 62px; margin: 0 6px; border-radius: 12px 12px 6px 6px;
      background: var(--cake-base); border-bottom: 4px solid var(--accent);
    }
    .cake-stand { height: 10px; border-radius: 999px; background: var(--cake-stand); margin-top: 3px; }
    .wish-box {
      display: none; margin-top: 28px; padding: 24px; border-radius: 16px;
      background: var(--bg-elevated); border: 1px solid var(--accent);
    }
    .wish-box.visible { display: block; }
    @keyframes flicker {
      0%, 100% { transform: scaleY(1) rotate(-1deg); }
      50% { transform: scaleY(1.08) rotate(2deg); }
    }
    @keyframes smokeUp {
      0% { transform: translateY(0) scale(0.7); opacity: 0.75; }
      100% { transform: translateY(-28px) scale(1.6); opacity: 0; }
    }
    .footer {
      max-width: 820px; margin: 40px auto 0; padding-top: 28px;
      border-top: 1px solid var(--border); text-align: center;
      font-size: 12px; color: var(--text-secondary);
    }
  </style>
</head>
<body>
  <canvas id="confetti-canvas"></canvas>

  <section class="hero">
    <div class="hero-inner">
      <div class="hero-meta font-mono">
        <span>${escapeHtml(gift.birthDate || 'Today We Celebrate')}</span>
        ${displayNickname ? `<span>·</span><span>For "${escapeHtml(displayNickname)}"</span>` : ''}
        <span>·</span>
        <span>Turning ${displayAge}</span>
      </div>
      <h1 class="hero-title">Happy ${displayAge}th Birthday, <span>${escapeHtml(displayName)}</span></h1>
      <p class="hero-sub">A curated collection of favorite memories, a personal letter, and one birthday wish crafted just for you.</p>
      <button type="button" class="btn-primary" onclick="openGift()">Open Your Gift ↓</button>
    </div>
  </section>

  <main id="gift-content" class="gift-content">
    <section class="section">
      <p class="section-kicker font-mono">01. The Archive</p>
      <h2 class="section-heading">Moments Worth Keeping Forever</h2>
      <div class="gallery-toolbar">
        <span class="gallery-hint">Click any Polaroid to inspect the full moment</span>
        <div class="segmented">
          <button type="button" id="btn-grid" class="seg-btn active" onclick="setGalleryMode('grid')">Polaroid Grid</button>
          <button type="button" id="btn-deck" class="seg-btn" onclick="setGalleryMode('deck')">Swipe Deck</button>
        </div>
      </div>

      <div id="polaroid-grid" class="polaroid-grid">
        ${memoryCardsHtml}
      </div>

      <div id="deck-wrap" class="deck-wrap">
        <button type="button" class="polaroid-card" style="width:100%; transform:none" onclick="openLightbox(deckIdx)">
          <div class="polaroid-img-wrap">
            <img id="deck-img" src="" alt="" />
          </div>
          <div class="polaroid-meta">
            <p id="deck-caption" class="polaroid-caption"></p>
            <p id="deck-date" class="polaroid-date"></p>
          </div>
        </button>
        <div class="deck-controls">
          <button type="button" class="btn-outline" onclick="stepDeck(-1)">← Prev</button>
          <span id="deck-counter" class="font-mono" style="font-size:12px; color:var(--text-secondary)"></span>
          <button type="button" class="btn-outline" onclick="stepDeck(1)">Next →</button>
        </div>
      </div>
    </section>

    <section class="section">
      <div style="text-align:center; margin-bottom:28px;">
        <p class="section-kicker font-mono">02. Written For You</p>
        <h2 class="section-heading" style="margin-bottom:0">Unseal Your Birthday Letter</h2>
      </div>
      <div class="envelope-wrap">
        <button type="button" id="env-closed" class="envelope-closed" onclick="toggleEnvelope(true)">
          <div class="envelope-flap"></div>
          <div class="wax-seal">${escapeHtml(initials)}</div>
          <p style="font-size:12px; letter-spacing:0.08em; text-transform:uppercase; color:var(--text-secondary); margin-bottom:6px;">
            For ${escapeHtml(displayName)}${displayNickname ? ` · "${escapeHtml(displayNickname)}"` : ''}
          </p>
          <h3 class="font-editorial" style="font-size:28px; font-weight:600; margin-bottom:18px;">A Personal Note Awaits</h3>
          <span class="btn-primary" style="padding:10px 20px; font-size:13px;">Tap to Open Envelope</span>
        </button>
        <div id="letter-paper" class="letter-paper">
          <div class="letter-top">
            <span>Birthday Letter for ${escapeHtml(displayName)}</span>
            <button type="button" onclick="toggleEnvelope(false)" style="text-decoration:underline;">Fold Envelope</button>
          </div>
          <div class="letter-body">${escapeHtml(gift.letter || 'Wishing you the happiest birthday!')}</div>
          ${
            gift.senderName
              ? `<div class="letter-sign"><span style="font-size:12px; opacity:0.65;">With warmest wishes,</span><span class="font-editorial" style="font-size:18px; font-weight:600; font-style:italic;">${escapeHtml(gift.senderName)}</span></div>`
              : ''
          }
        </div>
      </div>
    </section>

    <section class="section">
      <p class="section-kicker font-mono">03. Three Reasons</p>
      <h2 class="section-heading">Why Everyone Loves Having You Around</h2>
      <div class="reasons-grid">
        ${reasonsHtml}
      </div>
    </section>

    ${vibeSectionHtml}

    <section class="section">
      <div class="cake-card">
        <p class="section-kicker font-mono">Interactive Wish Moment</p>
        <h2 id="cake-heading" class="section-heading" style="margin-bottom:8px;">Make a Wish &amp; Blow Out the Candles</h2>
        <p id="cake-sub" style="font-size:14px; color:var(--text-secondary);">Click each flame individually or blow them all out together.</p>
        <div class="cake-stage">
          <div class="candles-row" id="candles-row"></div>
          <div class="cake-top">
            <div class="cake-icing"></div>
            <div class="cake-label">CHAPTER ${displayAge}</div>
          </div>
          <div class="cake-base"></div>
          <div class="cake-stand"></div>
        </div>
        <div style="margin-top:20px;">
          <button type="button" id="blow-btn" class="btn-primary" onclick="blowAll()">Blow Out All Candles</button>
          <button type="button" id="relight-btn" class="btn-outline" style="display:none;" onclick="relightAll()">Relight Candles</button>
        </div>
        <div id="wish-box" class="wish-box">
          <p class="section-kicker font-mono" style="margin-bottom:8px;">Secret Wish Unlocked</p>
          <p class="font-editorial" style="font-size:20px; line-height:1.5;">${escapeHtml(
            gift.secretWish ||
              'Wishing you a year filled with bold leaps, unforgettable laughter, and everything you deserve.'
          )}</p>
        </div>
      </div>
    </section>

    <footer class="footer">
      Made for ${escapeHtml(displayName)}'s ${displayAge}th birthday · ${escapeHtml(gift.birthDate)}
    </footer>
  </main>

  <div id="lightbox" class="lightbox" onclick="closeLightbox()">
    <div class="lightbox-box" onclick="event.stopPropagation()">
      <button type="button" class="lightbox-close" onclick="closeLightbox()" aria-label="Close">✕</button>
      <img id="lb-img" class="lightbox-img" src="" alt="" />
      <div class="lightbox-footer">
        <div>
          <p id="lb-caption" class="polaroid-caption" style="font-size:19px;"></p>
          <p id="lb-date" class="polaroid-date"></p>
        </div>
        <div style="display:flex; gap:8px;">
          <button type="button" class="btn-outline" style="background:transparent; color:var(--polaroid-text); border-color:rgba(0,0,0,0.2);" onclick="stepLightbox(-1)">←</button>
          <button type="button" class="btn-outline" style="background:transparent; color:var(--polaroid-text); border-color:rgba(0,0,0,0.2);" onclick="stepLightbox(1)">→</button>
        </div>
      </div>
    </div>
  </div>

  <script>
    var MEMORIES = ${memoriesJson};
    var CONFETTI_COLORS = ${confettiColorsJson};
    var deckIdx = 0;
    var lbIdx = 0;
    var lit = [true, true, true, true, true];

    // Lightweight built-in canvas confetti engine (zero external CDN dependency)
    function fireConfetti(count) {
      var canvas = document.getElementById('confetti-canvas');
      if (!canvas) return;
      var ctx = canvas.getContext('2d');
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
      var pieces = [];
      for (var i = 0; i < (count || 80); i++) {
        pieces.push({
          x: canvas.width * (0.2 + Math.random() * 0.6),
          y: canvas.height * 0.55,
          vx: (Math.random() - 0.5) * 14,
          vy: -Math.random() * 14 - 4,
          size: 5 + Math.random() * 6,
          color: CONFETTI_COLORS[i % CONFETTI_COLORS.length],
          rot: Math.random() * 360,
          vrot: (Math.random() - 0.5) * 12,
          life: 1
        });
      }
      function tick() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        var alive = false;
        for (var j = 0; j < pieces.length; j++) {
          var p = pieces[j];
          p.x += p.vx;
          p.y += p.vy;
          p.vy += 0.35;
          p.rot += p.vrot;
          p.life -= 0.012;
          if (p.life > 0 && p.y < canvas.height + 40) {
            alive = true;
            ctx.save();
            ctx.globalAlpha = Math.max(0, p.life);
            ctx.translate(p.x, p.y);
            ctx.rotate(p.rot * Math.PI / 180);
            ctx.fillStyle = p.color;
            ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size * 0.6);
            ctx.restore();
          }
        }
        if (alive) requestAnimationFrame(tick);
        else ctx.clearRect(0, 0, canvas.width, canvas.height);
      }
      requestAnimationFrame(tick);
    }

    window.addEventListener('load', function() {
      setTimeout(function() { fireConfetti(70); }, 300);
      renderCandles();
      renderDeck();
    });

    function openGift() {
      var el = document.getElementById('gift-content');
      el.classList.add('is-open');
      fireConfetti(110);
      setTimeout(function() { el.scrollIntoView({ behavior: 'smooth' }); }, 80);
    }

    function setGalleryMode(mode) {
      var grid = document.getElementById('polaroid-grid');
      var deck = document.getElementById('deck-wrap');
      document.getElementById('btn-grid').classList.toggle('active', mode === 'grid');
      document.getElementById('btn-deck').classList.toggle('active', mode === 'deck');
      grid.classList.toggle('hidden', mode !== 'grid');
      deck.classList.toggle('active', mode === 'deck');
    }

    function renderDeck() {
      if (!MEMORIES.length) return;
      var m = MEMORIES[deckIdx];
      document.getElementById('deck-img').src = m.src;
      document.getElementById('deck-caption').textContent = m.caption;
      document.getElementById('deck-date').textContent = m.date;
      document.getElementById('deck-counter').textContent = (deckIdx + 1) + ' / ' + MEMORIES.length;
    }

    function stepDeck(dir) {
      if (!MEMORIES.length) return;
      deckIdx = (deckIdx + dir + MEMORIES.length) % MEMORIES.length;
      renderDeck();
    }

    function openLightbox(idx) {
      if (!MEMORIES.length) return;
      lbIdx = idx;
      var m = MEMORIES[lbIdx];
      document.getElementById('lb-img').src = m.src;
      document.getElementById('lb-caption').textContent = m.caption;
      document.getElementById('lb-date').textContent = m.date + ' · Photo ' + (lbIdx + 1) + ' of ' + MEMORIES.length;
      document.getElementById('lightbox').classList.add('open');
    }

    function closeLightbox() {
      document.getElementById('lightbox').classList.remove('open');
    }

    function stepLightbox(dir) {
      openLightbox((lbIdx + dir + MEMORIES.length) % MEMORIES.length);
    }

    document.addEventListener('keydown', function(e) {
      var lb = document.getElementById('lightbox');
      if (!lb.classList.contains('open')) return;
      if (e.key === 'Escape') closeLightbox();
      if (e.key === 'ArrowRight') stepLightbox(1);
      if (e.key === 'ArrowLeft') stepLightbox(-1);
    });

    function toggleEnvelope(open) {
      document.getElementById('env-closed').classList.toggle('hidden', open);
      document.getElementById('letter-paper').classList.toggle('open', open);
    }

    function renderCandles() {
      var row = document.getElementById('candles-row');
      row.innerHTML = '';
      for (var i = 0; i < lit.length; i++) {
        (function(idx) {
          var btn = document.createElement('button');
          btn.type = 'button';
          btn.className = 'candle-btn';
          btn.onclick = function() { blowOne(idx); };
          btn.innerHTML =
            '<div class="flame-box">' +
              (lit[idx]
                ? '<div class="flame"></div>'
                : '<div class="smoke" style="display:block"></div><div class="wick" style="display:block"></div>') +
            '</div>' +
            '<div class="candle-stick ' + (idx % 2 === 1 ? 'alt' : '') + '"></div>';
          row.appendChild(btn);
        })(i);
      }
      var allOut = lit.every(function(v) { return !v; });
      document.getElementById('blow-btn').style.display = allOut ? 'none' : 'inline-flex';
      document.getElementById('relight-btn').style.display = allOut ? 'inline-flex' : 'none';
      document.getElementById('wish-box').classList.toggle('visible', allOut);
      document.getElementById('cake-heading').textContent = allOut
        ? 'Your Birthday Wish Is Sent!'
        : 'Make a Wish & Blow Out the Candles';
      document.getElementById('cake-sub').textContent = allOut
        ? 'Every candle is out — read your secret birthday wish below.'
        : 'Click each flame individually or blow them all out together.';
    }

    function blowOne(idx) {
      if (!lit[idx]) return;
      lit[idx] = false;
      renderCandles();
      if (lit.every(function(v) { return !v; })) fireConfetti(100);
    }

    function blowAll() {
      lit = [false, false, false, false, false];
      renderCandles();
      fireConfetti(100);
    }

    function relightAll() {
      lit = [true, true, true, true, true];
      renderCandles();
    }
  </script>
</body>
</html>`;
}
