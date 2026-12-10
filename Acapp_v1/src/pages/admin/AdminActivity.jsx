import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import PhoneShell from '../../components/PhoneShell';
import AdminBottomNav from '../../components/AdminBottomNav';
import { getUserActivity } from '../../services/authService';

/* =====================================================
   Styles (kept inside this file)
   ===================================================== */
const ADMIN_ACTIVITY_CSS = `
  @import url('https://fonts.googleapis.com/css2?family=Bebas+Neue&family=Montserrat:wght@400;500;600;700;800&display=swap');

  .adm-act-page {
    --ac-display: 'Bebas Neue', 'Oswald', Impact, sans-serif;
    --ac-text: 'Montserrat', system-ui, -apple-system, 'Segoe UI', sans-serif;
    --ac-ink: #0c2347;
    --ac-muted: #5b6b80;
    --ac-faint: #94a3b8;
    --ac-line: #dbe7f3;
    --ac-surface: #ffffff;
    --ac-blue: #2563eb;
    --ac-gold: #f2b544;
    --ac-radius: 16px;
    --ac-shadow-sm: 0 1px 3px rgba(15, 35, 71, 0.05), 0 1px 2px rgba(15, 35, 71, 0.03);
    --ac-shadow-md: 0 12px 24px -10px rgba(15, 35, 71, 0.16);
    --ac-ease: cubic-bezier(0.16, 1, 0.3, 1);

    position: relative;
    min-height: 100%;
    padding: 16px 16px 0;
    font-family: var(--ac-text);
    color: var(--ac-ink);
    background:
      radial-gradient(circle at 96% 2%, rgba(116, 188, 255, 0.22), transparent 24%),
      radial-gradient(circle at 0% 45%, rgba(29, 94, 171, 0.06), transparent 28%),
      linear-gradient(180deg, #eaf5ff 0%, #f5f9fd 40%, #edf6fa 100%);
  }

  .adm-act-shell { width: 100%; max-width: none; margin: 0 auto; }

  .adm-act-page h1,
  .adm-act-page h2,
  .adm-act-page h3,
  .adm-act-page p { margin: 0; }

  .adm-act-page button,
  .adm-act-page input { font-family: inherit; }

  /* ---------- Hero ---------- */
  .adm-act-hero {
    position: relative;
    isolation: isolate;
    margin-bottom: 18px;
    padding: 18px 22px 22px;
    overflow: hidden;
    border-radius: 24px;
    background: linear-gradient(128deg, #081f48 0%, #123b77 38%, #1d5eab 70%, #2f86cd 100%);
    box-shadow: 0 22px 40px -16px rgba(10, 42, 94, 0.6);
    color: #fff;
    animation: acRise 700ms var(--ac-ease) both;
  }

  .adm-act-hero-bg { position: absolute; inset: 0; z-index: -1; pointer-events: none; }

  .adm-act-paper {
    position: absolute;
    inset: 0;
    background:
      linear-gradient(90deg, transparent 42px, rgba(255, 255, 255, 0.1) 42px, rgba(255, 255, 255, 0.1) 43px, transparent 43px),
      repeating-linear-gradient(180deg, transparent 0, transparent 29px, rgba(255, 255, 255, 0.06) 29px, rgba(255, 255, 255, 0.06) 30px);
    -webkit-mask-image: linear-gradient(100deg, #000 0%, rgba(0, 0, 0, 0.5) 50%, transparent 100%);
    mask-image: linear-gradient(100deg, #000 0%, rgba(0, 0, 0, 0.5) 50%, transparent 100%);
  }

  .adm-act-blob { position: absolute; top: -70px; right: -40px; width: 220px; height: 220px; border-radius: 50%; background: rgba(116, 188, 255, 0.5); filter: blur(36px); animation: acDrift 14s ease-in-out infinite alternate; }

  .adm-act-campus { position: absolute; right: 16px; bottom: 0; width: min(260px, 46%); height: auto; opacity: 0.18; }

  .adm-act-campus path,
  .adm-act-campus circle {
    stroke: #fff;
    stroke-width: 2.2;
    stroke-linecap: round;
    stroke-linejoin: round;
    stroke-dasharray: 1;
    stroke-dashoffset: 1;
    animation: acDraw 1.6s var(--d, 0ms) var(--ac-ease) forwards;
  }

  .adm-act-campus .is-column { stroke-width: 7; }

  .adm-act-float { position: absolute; color: #fff; opacity: 0.26; }
  .adm-act-float.is-clock { top: 16%; right: 34%; animation: acFloatA 6s ease-in-out infinite; }
  .adm-act-float.is-shield { top: 52%; right: 46%; rotate: -10deg; animation: acFloatB 7s 0.8s ease-in-out infinite; }

  .adm-act-hero-top { display: flex; align-items: center; justify-content: space-between; gap: 12px; }
  .adm-act-leading { display: flex; align-items: center; gap: 12px; min-width: 0; }

  .adm-act-back,
  .adm-act-refresh {
    display: grid;
    width: 42px;
    height: 42px;
    flex: 0 0 42px;
    place-items: center;
    padding: 0;
    border: 1px solid rgba(255, 255, 255, 0.24);
    border-radius: 50%;
    background: rgba(255, 255, 255, 0.14);
    backdrop-filter: blur(8px);
    color: #fff;
    cursor: pointer;
    transition: transform 260ms var(--ac-ease), background-color 200ms ease;
  }

  .adm-act-back:hover { background: rgba(255, 255, 255, 0.26); transform: translateX(-3px); }
  .adm-act-refresh:hover { background: rgba(255, 255, 255, 0.26); }
  .adm-act-back:active,
  .adm-act-refresh:active { transform: scale(0.92); }
  .adm-act-refresh svg { transition: transform 500ms var(--ac-ease); }
  .adm-act-refresh:hover svg { transform: rotate(120deg); }
  .adm-act-refresh.is-spinning svg { animation: acSpin 800ms linear infinite; }

  .adm-act-badge {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    padding: 6px 12px 6px 10px;
    border: 1px solid rgba(255, 255, 255, 0.22);
    border-radius: 999px;
    background: rgba(255, 255, 255, 0.12);
    color: #d4e8ff;
    font-size: 10.5px;
    font-weight: 700;
    letter-spacing: 0.06em;
    text-transform: uppercase;
  }

  .adm-act-badge svg { color: var(--ac-gold); }

  .adm-act-title {
    margin-top: 16px !important;
    color: #fff;
    font-family: var(--ac-display);
    font-size: clamp(50px, 13vw, 74px);
    font-weight: 400;
    letter-spacing: 0.025em;
    line-height: 0.9;
    animation: acRise 800ms 120ms var(--ac-ease) both;
  }

  .adm-act-subtitle { margin-top: 10px !important; color: rgba(255, 255, 255, 0.82); font-size: 13px; font-weight: 500; animation: acRise 800ms 220ms var(--ac-ease) both; }

  .adm-act-updated { display: inline-flex; align-items: center; gap: 7px; margin-top: 14px; padding: 6px 12px; border-radius: 999px; background: rgba(8, 31, 72, 0.4); color: rgba(255, 255, 255, 0.88); font-size: 11px; font-weight: 600; animation: acRise 800ms 300ms var(--ac-ease) both; }
  .adm-act-dot { width: 7px; height: 7px; border-radius: 50%; background: #34d399; animation: acPulse 2s infinite; }

  /* ---------- Summary stats ---------- */
  .adm-act-stats { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 12px; margin-bottom: 20px; }

  .adm-act-stat {
    position: relative;
    padding: 14px 14px 14px 18px;
    overflow: hidden;
    border: 1px solid var(--ac-line);
    border-radius: 18px;
    background: var(--ac-surface);
    box-shadow: var(--ac-shadow-sm);
    animation: acRise 650ms var(--ac-ease) both;
    animation-delay: var(--delay, 0ms);
  }

  .adm-act-stat::before { position: absolute; top: 0; bottom: 0; left: 0; width: 4px; background: var(--s-color); content: ''; }
  .adm-act-stat::after { position: absolute; right: -28px; bottom: -36px; width: 100px; height: 100px; border-radius: 50%; background: var(--s-bg); content: ''; opacity: 0.7; }
  .adm-act-stat > * { position: relative; z-index: 1; }

  .adm-act-stat-value { display: block; font-family: var(--ac-display); font-size: 50px; font-variant-numeric: tabular-nums; letter-spacing: 0.02em; line-height: 0.9; }
  .adm-act-stat-label { display: block; margin-top: 6px; font-size: 11.5px; font-weight: 700; }

  /* ---------- Toolbar ---------- */
  .adm-act-search {
    display: flex;
    align-items: center;
    gap: 12px;
    margin-bottom: 12px;
    padding: 12px 18px;
    border: 1.5px solid transparent;
    border-radius: 14px;
    background: var(--ac-surface);
    box-shadow: var(--ac-shadow-sm);
    transition: border-color 200ms ease, box-shadow 200ms ease;
    animation: acRise 600ms 350ms var(--ac-ease) both;
  }

  .adm-act-search > svg { flex: 0 0 auto; color: var(--ac-faint); transition: color 200ms ease; }
  .adm-act-search:focus-within { border-color: var(--ac-blue); box-shadow: 0 0 0 4px rgba(37, 99, 235, 0.14); }
  .adm-act-search:focus-within > svg { color: var(--ac-blue); }

  .adm-act-search input { width: 100%; min-width: 0; border: 0; outline: 0; background: transparent; color: var(--ac-ink); font-size: 13px; font-weight: 500; }
  .adm-act-search input::placeholder { color: var(--ac-faint); font-weight: 400; }

  .adm-act-clear { display: grid; width: 24px; height: 24px; flex: 0 0 24px; place-items: center; padding: 0; border: 0; border-radius: 50%; background: #eef2f7; color: var(--ac-muted); cursor: pointer; animation: acPop 220ms var(--ac-ease) both; }
  .adm-act-clear:hover { background: #dde5ef; color: var(--ac-ink); }

  .adm-act-chips { display: flex; gap: 8px; margin: 0 -16px 18px; padding: 2px 16px 6px; overflow-x: auto; scrollbar-width: none; animation: acRise 600ms 400ms var(--ac-ease) both; }
  .adm-act-chips::-webkit-scrollbar { display: none; }

  .adm-act-chip {
    display: inline-flex;
    flex: 0 0 auto;
    align-items: center;
    gap: 8px;
    padding: 8px 14px;
    border: 1px solid var(--ac-line);
    border-radius: 999px;
    background: var(--ac-surface);
    color: var(--ac-muted);
    font-size: 12px;
    font-weight: 700;
    cursor: pointer;
    transition: background-color 200ms ease, color 200ms ease, border-color 200ms ease, transform 160ms ease;
  }

  .adm-act-chip span { min-width: 20px; padding: 1px 6px; border-radius: 999px; background: #eef2f7; color: var(--ac-muted); font-size: 10.5px; text-align: center; }
  .adm-act-chip:hover { border-color: #a9c8ea; }
  .adm-act-chip:active { transform: scale(0.95); }
  .adm-act-chip.is-active { border-color: #123b77; background: #123b77; color: #fff; }
  .adm-act-chip.is-active span { background: rgba(255, 255, 255, 0.2); color: #fff; }

  /* ---------- Card + timeline ---------- */
  .adm-act-card { padding: 16px; border: 1px solid var(--ac-line); border-radius: 22px; background: rgba(255, 255, 255, 0.92); box-shadow: 0 14px 28px -14px rgba(37, 61, 90, 0.18); animation: acRise 650ms 450ms var(--ac-ease) both; }

  .adm-act-card-head { display: flex; align-items: center; justify-content: space-between; gap: 10px; margin-bottom: 4px; }
  .adm-act-card-title { font-family: var(--ac-display); font-size: 28px; font-weight: 400; letter-spacing: 0.04em; line-height: 1; }
  .adm-act-card-sub { margin-top: 4px !important; color: var(--ac-muted); font-size: 11.5px; font-weight: 500; }

  .adm-act-count { display: inline-grid; min-width: 30px; height: 30px; flex: 0 0 auto; padding: 0 9px; place-items: center; border-radius: 10px; background: #e4efff; color: #1d4ed8; font-size: 12px; font-weight: 800; }

  .adm-act-day { margin: 18px 0 8px; display: flex; align-items: center; gap: 10px; color: var(--ac-ink); font-family: var(--ac-display); font-size: 20px; letter-spacing: 0.06em; }
  .adm-act-day::after { flex: 1; height: 2px; border-radius: 2px; background: linear-gradient(90deg, var(--ac-line), transparent); content: ''; }

  .adm-act-list { position: relative; margin: 0; padding: 0; list-style: none; }

  .adm-act-event {
    --k: #2563eb;
    --k-bg: #e4efff;
    position: relative;
    margin-bottom: 10px;
    overflow: hidden;
    border: 1px solid var(--ac-line);
    border-radius: 14px;
    background: var(--ac-surface);
    box-shadow: var(--ac-shadow-sm);
    transition: box-shadow 260ms ease, border-color 260ms ease;
    animation: acRise 500ms var(--ac-ease) both;
    animation-delay: var(--item-delay, 0ms);
  }

  .adm-act-event.is-signin { --k: #2563eb; --k-bg: #e4efff; }
  .adm-act-event.is-create { --k: #059669; --k-bg: #dcf5ea; }
  .adm-act-event.is-update { --k: #7c3aed; --k-bg: #efeaff; }
  .adm-act-event.is-status { --k: #d97706; --k-bg: #ffedcf; }
  .adm-act-event.is-danger { --k: #dc2626; --k-bg: #fee8e8; }

  .adm-act-event::before { position: absolute; top: 0; bottom: 0; left: 0; width: 4px; background: var(--k); content: ''; transform: scaleY(0); transform-origin: top; transition: transform 300ms var(--ac-ease); }
  .adm-act-event:hover,
  .adm-act-event.is-open { border-color: #b9d2ee; }
  .adm-act-event.is-open { box-shadow: var(--ac-shadow-md); }
  .adm-act-event:hover::before,
  .adm-act-event.is-open::before { transform: scaleY(1); }

  .adm-act-event-main { display: flex; align-items: flex-start; gap: 14px; width: 100%; padding: 14px 16px; border: 0; background: transparent; color: inherit; text-align: left; cursor: pointer; }

  .adm-act-icon { display: grid; width: 42px; height: 42px; flex: 0 0 42px; place-items: center; border-radius: 12px; background: var(--k-bg); color: var(--k); transition: transform 300ms var(--ac-ease); }
  .adm-act-event:hover .adm-act-icon { transform: scale(1.08) rotate(-5deg); }

  .adm-act-body { display: flex; min-width: 0; flex: 1; flex-direction: column; gap: 3px; }
  .adm-act-top { display: flex; align-items: flex-start; justify-content: space-between; gap: 10px; }
  .adm-act-event-title { color: var(--ac-ink); font-size: 13px; font-weight: 700; line-height: 1.4; overflow-wrap: anywhere; }
  .adm-act-time { flex: 0 0 auto; color: var(--ac-faint); font-size: 10.5px; font-weight: 700; text-align: right; white-space: nowrap; }
  .adm-act-details { color: var(--ac-muted); font-size: 12px; font-weight: 500; line-height: 1.5; overflow-wrap: anywhere; }

  .adm-act-tags { display: flex; flex-wrap: wrap; gap: 6px; margin-top: 4px; }
  .adm-act-tag { padding: 2px 8px; border-radius: 6px; background: var(--k-bg); color: var(--k); font-size: 9.5px; font-weight: 800; letter-spacing: 0.04em; text-transform: uppercase; }
  .adm-act-tag.is-plain { background: #eef2f7; color: var(--ac-muted); }

  .adm-act-chevron { flex: 0 0 auto; margin-top: 3px; color: #a9b8ca; transition: transform 320ms var(--ac-ease), color 200ms ease; }
  .adm-act-event.is-open .adm-act-chevron { color: var(--ac-blue); transform: rotate(180deg); }

  .adm-act-expand { display: grid; grid-template-rows: 0fr; transition: grid-template-rows 340ms var(--ac-ease); }
  .adm-act-event.is-open .adm-act-expand { grid-template-rows: 1fr; }
  .adm-act-expand-inner { min-height: 0; padding: 0 16px 0 72px; overflow: hidden; opacity: 0; transition: opacity 260ms ease, padding 340ms var(--ac-ease); }
  .adm-act-event.is-open .adm-act-expand-inner { padding: 0 16px 16px 72px; opacity: 1; transition-delay: 60ms, 0ms; }

  .adm-act-meta { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; padding-top: 12px; border-top: 1px dashed var(--ac-line); }
  .adm-act-meta dt { color: var(--ac-faint); font-size: 10px; font-weight: 600; }
  .adm-act-meta dd { margin: 2px 0 0; color: var(--ac-ink); font-size: 12px; font-weight: 600; overflow-wrap: anywhere; }
  .adm-act-meta .is-wide { grid-column: 1 / -1; }

  .adm-act-more { display: flex; justify-content: center; margin-top: 8px; }

  .adm-act-btn {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    padding: 10px 18px;
    border: 0;
    border-radius: 999px;
    background: #123b77;
    color: #fff;
    font-size: 12px;
    font-weight: 700;
    cursor: pointer;
    transition: transform 200ms var(--ac-ease), filter 160ms ease;
  }

  .adm-act-btn:hover { transform: translateY(-2px); filter: brightness(1.15); }
  .adm-act-btn:active { transform: scale(0.96); }

  /* ---------- States ---------- */
  .adm-act-error { display: flex; align-items: center; gap: 12px; margin: 14px 0; padding: 14px 16px; border: 1px solid #fecaca; border-radius: 14px; background: #fef2f2; color: #b91c1c; animation: acRise 400ms var(--ac-ease) both; }
  .adm-act-error p { flex: 1; font-size: 12.5px; font-weight: 500; line-height: 1.5; overflow-wrap: anywhere; }
  .adm-act-error-icon { display: grid; width: 26px; height: 26px; flex: 0 0 26px; place-items: center; border-radius: 50%; background: #fee2e2; }
  .adm-act-error button { padding: 8px 12px; border: 0; border-radius: 999px; background: #dc2626; color: #fff; font-size: 11.5px; font-weight: 700; cursor: pointer; }
  .adm-act-error button:hover { filter: brightness(1.1); }

  .adm-act-skeleton-list { display: flex; flex-direction: column; gap: 10px; margin-top: 14px; }
  .adm-act-skeleton { height: 78px; border-radius: 14px; background: linear-gradient(90deg, #e9f0f7 25%, #dbe6f1 50%, #e9f0f7 75%); background-size: 200% 100%; animation: acShimmer 1.5s infinite; }

  .adm-act-empty { display: flex; flex-direction: column; align-items: center; margin-top: 14px; padding: 34px 20px; border: 2px dashed #cfdeee; border-radius: var(--ac-radius); background: rgba(255, 255, 255, 0.7); animation: acRise 400ms var(--ac-ease) both; }
  .adm-act-empty-icon { display: grid; width: 52px; height: 52px; margin-bottom: 12px; place-items: center; border-radius: 16px; background: #e4efff; color: #2563eb; animation: acBob 3s ease-in-out infinite; }
  .adm-act-empty-title { margin-bottom: 4px !important; font-family: var(--ac-display); font-size: 26px; font-weight: 400; letter-spacing: 0.04em; }
  .adm-act-empty-desc { color: var(--ac-muted); font-size: 12.5px; font-weight: 500; text-align: center; }

  .adm-act-footer-space { height: 24px; }

  .adm-act-page button:focus-visible { outline: 3px solid rgba(37, 99, 235, 0.45); outline-offset: 2px; }

  /* ---------- Keyframes ---------- */
  @keyframes acRise { from { opacity: 0; transform: translateY(18px); } to { opacity: 1; transform: translateY(0); } }
  @keyframes acPop { from { opacity: 0; transform: scale(0.6); } to { opacity: 1; transform: scale(1); } }
  @keyframes acDraw { to { stroke-dashoffset: 0; } }
  @keyframes acDrift { to { transform: translate(-40px, 36px) scale(1.15); } }
  @keyframes acFloatA { 0%, 100% { translate: 0 0; } 50% { translate: 0 -10px; } }
  @keyframes acFloatB { 0%, 100% { translate: 0 0; } 50% { translate: 6px -8px; } }
  @keyframes acBob { 0%, 100% { transform: translateY(0); } 50% { transform: translateY(-4px); } }
  @keyframes acSpin { to { transform: rotate(360deg); } }
  @keyframes acShimmer { 0% { background-position: 200% 0; } 100% { background-position: -200% 0; } }
  @keyframes acPulse {
    0% { box-shadow: 0 0 0 0 rgba(52, 211, 153, 0.6); }
    70% { box-shadow: 0 0 0 7px rgba(52, 211, 153, 0); }
    100% { box-shadow: 0 0 0 0 rgba(52, 211, 153, 0); }
  }

  /* ---------- Responsive ---------- */
  @media (max-width: 520px) {
    .adm-act-stat { padding: 12px 10px 12px 14px; }
    .adm-act-stat-value { font-size: 42px; }
    .adm-act-campus { opacity: 0.12; }
    .adm-act-leading { gap: 8px; }
    .adm-act-badge { gap: 6px; padding: 6px 8px; font-size: 9px; }
    .adm-act-top { flex-direction: column; gap: 2px; }
    .adm-act-time { text-align: left; }
    .adm-act-expand-inner,
    .adm-act-event.is-open .adm-act-expand-inner { padding-left: 16px; }
    .adm-act-error { flex-wrap: wrap; }
  }

  @media (min-width: 640px) {
    .adm-act-page { padding: 20px 24px 0; }
    .adm-act-hero { padding: 22px 30px 28px; }
    .adm-act-chips { margin: 0 0 18px; padding: 2px 0 6px; flex-wrap: wrap; overflow: visible; }
    .adm-act-stat-value { font-size: 60px; }
    .adm-act-card { padding: 22px; }
  }

  .adm-act-hero { padding: 14px 14px 16px; border-radius: 18px; box-shadow: 0 6px 18px rgba(10, 42, 94, 0.14); }
  .adm-act-back, .adm-act-refresh { width: 38px; height: 38px; flex-basis: 38px; }
  .adm-act-title { margin-top: 10px !important; font-family: inherit; font-size: clamp(24px, 2vw, 28px); font-weight: 750; letter-spacing: -0.035em; line-height: 1.1; }
  .adm-act-subtitle { margin-top: 6px !important; font-size: 12.5px; }
  .adm-act-updated { margin-top: 8px; }
  @media (max-width: 760px) { .adm-act-hero { padding: 16px; } }
  @media (max-width: 360px) { .adm-act-hero { padding: 14px; } }

  @media (prefers-reduced-motion: reduce) {
    .adm-act-page *,
    .adm-act-page *::before,
    .adm-act-page *::after {
      animation-duration: 0.01ms !important;
      animation-iteration-count: 1 !important;
      animation-delay: 0ms !important;
      transition-duration: 0.01ms !important;
      transition-delay: 0ms !important;
    }

    .adm-act-campus path,
    .adm-act-campus circle { stroke-dashoffset: 0; }
  }
`;

/* =====================================================
   Activity labels (unchanged logic)
   ===================================================== */
const ACTION_LABELS = {
  SignedIn: 'Signed in',
  AccountRegistered: 'Account registered',
  ProfileUpdated: 'Profile updated',
  AccountCreated: 'Account created',
  AccountUpdated: 'Account updated',
  AccountApproved: 'Account approved',
  AccountRejected: 'Registration rejected',
  AccountReactivated: 'Account reactivated',
  AccountDeactivated: 'Account deactivated',
  AccountDeleted: 'Account deleted',
  RoleChanged: 'Role changed',
};

function getActivityTitle(activity) {
  const actor = activity.actorUsername || 'Unknown user';
  const target = activity.targetUsername || 'unknown account';
  const action = activity.action;

  if (activity.actorUserId === activity.targetUserId) {
    return `${actor} - ${ACTION_LABELS[action] || action}`;
  }

  const verbs = {
    AccountCreated: 'created an account for',
    AccountUpdated: 'updated',
    AccountApproved: 'approved',
    AccountRejected: 'rejected the registration for',
    AccountReactivated: 'reactivated',
    AccountDeactivated: 'deactivated',
    AccountDeleted: 'deleted',
    RoleChanged: 'changed the role for',
  };
  return `${actor} ${verbs[action] || ACTION_LABELS[action]?.toLowerCase() || action} ${target}`;
}

/* category + look for each action */
const CATEGORY = {
  SignedIn: 'signin',
  AccountRegistered: 'create',
  AccountCreated: 'create',
  ProfileUpdated: 'update',
  AccountUpdated: 'update',
  AccountApproved: 'status',
  AccountRejected: 'status',
  RoleChanged: 'update',
  AccountReactivated: 'status',
  AccountDeactivated: 'status',
  AccountDeleted: 'status',
};

const ACTION_ICON = {
  SignedIn: 'login',
  AccountRegistered: 'userPlus',
  AccountCreated: 'userPlus',
  ProfileUpdated: 'pencil',
  AccountUpdated: 'pencil',
  AccountApproved: 'userCheck',
  AccountRejected: 'ban',
  RoleChanged: 'shield',
  AccountReactivated: 'userCheck',
  AccountDeactivated: 'ban',
  AccountDeleted: 'trash',
};

const FILTERS = [
  { key: 'all', label: 'All' },
  { key: 'signin', label: 'Sign-ins' },
  { key: 'create', label: 'New accounts' },
  { key: 'update', label: 'Updates' },
  { key: 'status', label: 'Status changes' },
];

const PAGE_SIZE = 20;

/* =====================================================
   Small reusable pieces
   ===================================================== */
const ICONS = {
  arrowLeft: <path d="M19 12H5M12 5l-7 7 7 7" />,
  refresh: <><path d="M21 12a9 9 0 1 1-3-6.7L21 8" /><path d="M21 3v5h-5" /></>,
  search: <><circle cx="11" cy="11" r="8" /><path d="m21 21-4.3-4.3" /></>,
  x: <path d="M18 6 6 18M6 6l12 12" />,
  chevron: <path d="m6 9 6 6 6-6" />,
  shield: <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />,
  clock: <><circle cx="12" cy="12" r="10" /><path d="M12 6v6l4 2" /></>,
  activity: <path d="M22 12h-4l-3 9L9 3l-3 9H2" />,
  login: <><path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4" /><path d="m10 17 5-5-5-5M15 12H3" /></>,
  userPlus: <><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" /><path d="M19 8v6M22 11h-6" /></>,
  userCheck: <><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" /><path d="m16 11 2 2 4-4" /></>,
  pencil: <><path d="M12 20h9" /><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z" /></>,
  ban: <><circle cx="12" cy="12" r="10" /><path d="m4.9 4.9 14.2 14.2" /></>,
  trash: <><path d="M3 6h18M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" /><path d="M10 11v6M14 11v6" /></>,
  alert: <><circle cx="12" cy="12" r="10" /><path d="M12 8v4M12 16h.01" /></>,
  inbox: <><path d="M22 12h-6l-2 3h-4l-2-3H2" /><path d="M5.45 5.11 2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11z" /></>,
};

function Icon({ name, size = 20, strokeWidth = 2, className = '' }) {
  return (
    <svg className={className} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {ICONS[name]}
    </svg>
  );
}

const prefersReducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

function useCountUp(target, duration = 800) {
  const [display, setDisplay] = useState(0);
  const fromRef = useRef(0);

  useEffect(() => {
    if (prefersReducedMotion()) {
      fromRef.current = target;
      setDisplay(target);
      return undefined;
    }
    const from = fromRef.current;
    const start = performance.now();
    let raf;
    const tick = (now) => {
      const t = Math.min(1, (now - start) / duration);
      const value = Math.round(from + (target - from) * (1 - Math.pow(1 - t, 3)));
      fromRef.current = value;
      setDisplay(value);
      if (t < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [target, duration]);

  return display;
}

function CountUp({ value }) {
  return <>{useCountUp(value)}</>;
}

const startOfDay = (d) => {
  const x = new Date(d);
  x.setHours(0, 0, 0, 0);
  return x;
};

function dayLabel(value) {
  const date = new Date(value);
  if (!value || Number.isNaN(date.getTime())) return 'Time unavailable';
  const diff = Math.round((startOfDay(new Date()) - startOfDay(date)) / 86400000);
  if (diff === 0) return 'Today';
  if (diff === 1) return 'Yesterday';
  return date.toLocaleDateString([], { weekday: 'long', month: 'short', day: 'numeric' });
}

function timeAgo(value) {
  const time = new Date(value).getTime();
  const s = (Date.now() - time) / 1000;
  if (!value || !Number.isFinite(s)) return 'Time unavailable';
  if (s < 60) return 'Just now';
  const m = Math.floor(s / 60);
  if (m < 60) return `${m}m ago`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h}h ago`;
  const d = Math.floor(h / 24);
  if (d < 7) return `${d}d ago`;
  return new Date(value).toLocaleDateString([], { month: 'short', day: 'numeric' });
}

function toneFor(activity) {
  if (activity.action === 'AccountDeleted') return 'is-danger';
  return `is-${CATEGORY[activity.action] || 'signin'}`;
}

/* =====================================================
   Page
   ===================================================== */
function AdminActivity() {
  const navigate = useNavigate();
  const [activities, setActivities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');
  const [refreshKey, setRefreshKey] = useState(0);
  const [lastUpdated, setLastUpdated] = useState(null);
  const [filter, setFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [openId, setOpenId] = useState(null);
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);

  const mountedRef = useRef(true);
  const busyRef = useRef(false);

  const syncActivity = useCallback(async () => {
    if (busyRef.current) return;
    busyRef.current = true;
    setRefreshing(true);
    try {
      const events = await getUserActivity();
      if (mountedRef.current) {
        setActivities(events);
        setError('');
        setLastUpdated(new Date());
      }
    } catch (requestError) {
      if (mountedRef.current) setError(requestError.message);
    } finally {
      busyRef.current = false;
      if (mountedRef.current) {
        setLoading(false);
        setRefreshing(false);
      }
    }
  }, []);

  useEffect(() => {
    mountedRef.current = true;
    syncActivity();
    // Activity is a live admin feed; poll frequently while this page is open.
    const intervalId = window.setInterval(syncActivity, 5000);
    window.addEventListener('focus', syncActivity);
    return () => {
      mountedRef.current = false;
      window.clearInterval(intervalId);
      window.removeEventListener('focus', syncActivity);
    };
  }, [refreshKey, syncActivity]);

  const term = search.trim().toLowerCase();

  const searched = useMemo(
    () =>
      activities.filter((a) =>
        !term ||
        `${getActivityTitle(a)} ${a.details || ''} ${a.actorUsername || ''} ${a.targetUsername || ''} ${a.actorRole || ''} ${a.targetRole || ''}`
          .toLowerCase()
          .includes(term),
      ),
    [activities, term],
  );

  const counts = useMemo(() => {
    const base = { all: searched.length, signin: 0, create: 0, update: 0, status: 0 };
    searched.forEach((a) => {
      const key = CATEGORY[a.action];
      if (key) base[key] += 1;
    });
    return base;
  }, [searched]);

  const filtered = useMemo(
    () => (filter === 'all' ? searched : searched.filter((a) => CATEGORY[a.action] === filter)),
    [searched, filter],
  );

  const todayCount = activities.filter((a) => dayLabel(a.occurredAtUtc) === 'Today').length;
  const signInCount = activities.filter((a) => a.action === 'SignedIn').length;
  const changeCount = activities.length - signInCount;

  const shown = filtered.slice(0, visibleCount);
  const groups = useMemo(() => {
    const map = new Map();
    shown.forEach((a) => {
      const label = dayLabel(a.occurredAtUtc);
      if (!map.has(label)) map.set(label, []);
      map.get(label).push(a);
    });
    return [...map.entries()];
  }, [shown]);

  const updatedLabel = lastUpdated
    ? lastUpdated.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })
    : 'Connecting';

  const pickFilter = (key) => {
    setFilter(key);
    setVisibleCount(PAGE_SIZE);
    setOpenId(null);
  };

  let eventIndex = 0;

  return (
    <PhoneShell nav={<AdminBottomNav />}>
      <style>{ADMIN_ACTIVITY_CSS}</style>

      <div className="adm-act-page">
        <div className="adm-act-shell">
          {/* ================= HERO ================= */}
          <header className="adm-act-hero">
            <div className="adm-act-hero-bg" aria-hidden="true">
              <span className="adm-act-paper" />
              <span className="adm-act-blob" />
              <svg className="adm-act-campus" viewBox="0 0 240 152" fill="none">
                <path pathLength="1" d="M20 54 120 8l100 46z" style={{ '--d': '0ms' }} />
                <circle pathLength="1" cx="120" cy="36" r="8" style={{ '--d': '250ms' }} />
                <path pathLength="1" d="M28 64h184" style={{ '--d': '200ms' }} />
                {[44, 80, 116, 152, 188].map((x, i) => (
                  <path key={x} className="is-column" pathLength="1" d={`M${x} 74v48`} style={{ '--d': `${320 + i * 90}ms` }} />
                ))}
                <path pathLength="1" d="M28 130h184" style={{ '--d': '800ms' }} />
                <path pathLength="1" d="M16 141h208" style={{ '--d': '900ms' }} />
                <path pathLength="1" d="M6 152h228" style={{ '--d': '1000ms' }} />
              </svg>
              <Icon name="clock" size={40} strokeWidth={1.6} className="adm-act-float is-clock" />
              <Icon name="shield" size={34} strokeWidth={1.6} className="adm-act-float is-shield" />
            </div>

            <div className="adm-act-hero-top">
              <div className="adm-act-leading">
                <button type="button" className="adm-act-back" aria-label="Go back" onClick={() => navigate(-1)}>
                  <Icon name="arrowLeft" size={20} strokeWidth={2.5} />
                </button>
                <span className="adm-act-badge"><Icon name="shield" size={15} /> Administrator workspace</span>
              </div>
              <button
                type="button"
                className={`adm-act-refresh${refreshing ? ' is-spinning' : ''}`}
                onClick={() => setRefreshKey(key => key + 1)}
                aria-label="Refresh user activity"
              >
                <Icon name="refresh" size={18} strokeWidth={2.4} />
              </button>
            </div>

            <h1 className="adm-act-title">User Activity</h1>
            <p className="adm-act-subtitle">Successful sign-ins and account changes</p>
            <span className="adm-act-updated"><span className="adm-act-dot" aria-hidden="true" /> {refreshing ? 'Updating…' : `Live · updated ${updatedLabel}`}</span>
          </header>

          {/* ================= SUMMARY ================= */}
          <section className="adm-act-stats" aria-label="Activity summary">
            <div className="adm-act-stat" style={{ '--s-color': '#2563eb', '--s-bg': '#e1ecff', '--delay': '300ms' }}>
              <span className="adm-act-stat-value"><CountUp value={loading ? 0 : todayCount} /></span>
              <span className="adm-act-stat-label">Events today</span>
            </div>
            <div className="adm-act-stat" style={{ '--s-color': '#059669', '--s-bg': '#dcf5ea', '--delay': '370ms' }}>
              <span className="adm-act-stat-value"><CountUp value={loading ? 0 : signInCount} /></span>
              <span className="adm-act-stat-label">Sign-ins</span>
            </div>
            <div className="adm-act-stat" style={{ '--s-color': '#7c3aed', '--s-bg': '#efeaff', '--delay': '440ms' }}>
              <span className="adm-act-stat-value"><CountUp value={loading ? 0 : changeCount} /></span>
              <span className="adm-act-stat-label">Account changes</span>
            </div>
          </section>

          {/* ================= TOOLBAR ================= */}
          <div className="adm-act-search">
            <Icon name="search" size={18} strokeWidth={2.5} />
            <input
              placeholder="Search by user, role, or details..."
              aria-label="Search user activity"
              value={search}
              onChange={(e) => { setSearch(e.target.value); setVisibleCount(PAGE_SIZE); }}
            />
            {search && (
              <button type="button" className="adm-act-clear" aria-label="Clear search" onClick={() => setSearch('')}>
                <Icon name="x" size={14} strokeWidth={2.8} />
              </button>
            )}
          </div>

          <div className="adm-act-chips" role="tablist" aria-label="Filter activity">
            {FILTERS.map((f) => (
              <button
                key={f.key}
                type="button"
                role="tab"
                aria-selected={filter === f.key}
                className={`adm-act-chip${filter === f.key ? ' is-active' : ''}`}
                onClick={() => pickFilter(f.key)}
              >
                {f.label} <span>{counts[f.key]}</span>
              </button>
            ))}
          </div>

          {/* ================= EVENTS ================= */}
          <section className="adm-act-card">
            <div className="adm-act-card-head">
              <div>
                <h2 className="adm-act-card-title">Recent events</h2>
                <p className="adm-act-card-sub">Showing the latest {activities.length.toLocaleString()} of up to 200 events</p>
              </div>
              <span className="adm-act-count">{activities.length}</span>
            </div>

            {error && (
              <div className="adm-act-error" role="alert">
                <span className="adm-act-error-icon" aria-hidden="true"><Icon name="alert" size={15} /></span>
                <p>{error}</p>
                <button type="button" onClick={() => setRefreshKey(key => key + 1)}>Try again</button>
              </div>
            )}

            {loading && !error && (
              <div className="adm-act-skeleton-list" role="status">
                {[1, 2, 3, 4].map(i => <div key={i} className="adm-act-skeleton" />)}
              </div>
            )}

            {!loading && !error && filtered.length === 0 && (
              <div className="adm-act-empty">
                <span className="adm-act-empty-icon"><Icon name="inbox" size={26} /></span>
                <p className="adm-act-empty-title">{activities.length === 0 ? 'No activity yet' : 'No matching events'}</p>
                <p className="adm-act-empty-desc">
                  {activities.length === 0 ? 'No activity has been recorded yet.' : 'Try a different search or filter.'}
                </p>
              </div>
            )}

            {groups.map(([label, items]) => (
              <div key={label}>
                <h3 className="adm-act-day">{label}</h3>
                <ol className="adm-act-list">
                  {items.map((activity) => {
                    const open = openId === activity.id;
                    const sameUser = activity.actorUserId === activity.targetUserId;
                    const index = eventIndex;
                    eventIndex += 1;
                    return (
                      <li
                        key={activity.id}
                        className={`adm-act-event ${toneFor(activity)}${open ? ' is-open' : ''}`}
                        style={{ '--item-delay': `${Math.min(index, 8) * 55}ms` }}
                      >
                        <button type="button" className="adm-act-event-main" aria-expanded={open} onClick={() => setOpenId(open ? null : activity.id)}>
                          <span className="adm-act-icon"><Icon name={ACTION_ICON[activity.action] || 'activity'} size={20} /></span>
                          <span className="adm-act-body">
                            <span className="adm-act-top">
                              <span className="adm-act-event-title">{getActivityTitle(activity)}</span>
                              <time className="adm-act-time" dateTime={activity.occurredAtUtc}>{timeAgo(activity.occurredAtUtc)}</time>
                            </span>
                            {activity.details && <span className="adm-act-details">{activity.details}</span>}
                            <span className="adm-act-tags">
                              <span className="adm-act-tag">{ACTION_LABELS[activity.action] || activity.action}</span>
                              <span className="adm-act-tag is-plain">
                                {activity.actorRole} - {activity.actorUsername}
                                {!sameUser && activity.targetRole ? ` / ${activity.targetRole}` : ''}
                              </span>
                            </span>
                          </span>
                          <Icon name="chevron" size={18} strokeWidth={2.5} className="adm-act-chevron" />
                        </button>

                        <div className="adm-act-expand">
                          <div className="adm-act-expand-inner">
                            <dl className="adm-act-meta">
                              <div className="is-wide">
                                <dt>When</dt>
                                <dd>{activity.occurredAtUtc ? new Date(activity.occurredAtUtc).toLocaleString() : 'Time unavailable'}</dd>
                              </div>
                              <div>
                                <dt>Performed by</dt>
                                <dd>{activity.actorUsername || 'Unknown user'}{activity.actorRole ? ` (${activity.actorRole})` : ''}</dd>
                              </div>
                              <div>
                                <dt>Affected account</dt>
                                <dd>{sameUser ? 'Same account' : `${activity.targetUsername || 'unknown account'}${activity.targetRole ? ` (${activity.targetRole})` : ''}`}</dd>
                              </div>
                            </dl>
                          </div>
                        </div>
                      </li>
                    );
                  })}
                </ol>
              </div>
            ))}

            {filtered.length > visibleCount && (
              <div className="adm-act-more">
                <button type="button" className="adm-act-btn" onClick={() => setVisibleCount(count => count + PAGE_SIZE)}>
                  Show more ({filtered.length - visibleCount} left) <Icon name="chevron" size={15} strokeWidth={2.5} />
                </button>
              </div>
            )}
          </section>

          <div className="adm-act-footer-space" />
        </div>
      </div>
    </PhoneShell>
  );
}

export default AdminActivity;
