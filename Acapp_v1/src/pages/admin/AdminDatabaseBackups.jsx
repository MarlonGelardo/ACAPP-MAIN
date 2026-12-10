import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import PhoneShell from '../../components/PhoneShell';
import AdminBottomNav from '../../components/AdminBottomNav';
import { useConfirm } from '../../components/useConfirm';
import {
  createDatabaseBackup,
  deleteDatabaseBackup,
  downloadDatabaseBackup,
  getDatabaseBackups,
  restoreDatabaseBackup,
} from '../../services/databaseBackupService';

const ADMIN_DB_CSS = `
  @import url('https://fonts.googleapis.com/css2?family=Bebas+Neue&family=Montserrat:wght@400;500;600;700;800&display=swap');

  .adm-db-page {
    --db-display: 'Bebas Neue', 'Oswald', Impact, sans-serif;
    --db-text: 'Montserrat', system-ui, -apple-system, 'Segoe UI', sans-serif;
    --db-ink: #0c2347;
    --db-muted: #5b6b80;
    --db-faint: #94a3b8;
    --db-line: #dbe7f3;
    --db-surface: #ffffff;
    --db-blue: #2563eb;
    --db-gold: #f2b544;
    --db-radius: 16px;
    --db-shadow-sm: 0 1px 3px rgba(15, 35, 71, 0.05), 0 1px 2px rgba(15, 35, 71, 0.03);
    --db-shadow-md: 0 12px 24px -10px rgba(15, 35, 71, 0.16);
    --db-ease: cubic-bezier(0.16, 1, 0.3, 1);

    position: relative;
    min-height: 100%;
    padding: 16px 16px 0;
    font-family: var(--db-text);
    color: var(--db-ink);
    background:
      radial-gradient(circle at 96% 2%, rgba(116, 188, 255, 0.22), transparent 24%),
      radial-gradient(circle at 0% 45%, rgba(29, 94, 171, 0.06), transparent 28%),
      linear-gradient(180deg, #eaf5ff 0%, #f5f9fd 40%, #edf6fa 100%);
  }

  .adm-db-shell { width: 100%; max-width: none; margin: 0 auto; }

  .adm-db-page h1,
  .adm-db-page h2,
  .adm-db-page p { margin: 0; }

  .adm-db-page button { font-family: inherit; }

  /* ---------- Hero ---------- */
  .adm-db-hero {
    position: relative;
    isolation: isolate;
    margin-bottom: 18px;
    padding: 18px 22px 22px;
    overflow: hidden;
    border-radius: 24px;
    background: linear-gradient(128deg, #081f48 0%, #123b77 38%, #1d5eab 70%, #2f86cd 100%);
    box-shadow: 0 22px 40px -16px rgba(10, 42, 94, 0.6);
    color: #fff;
    animation: dbRise 700ms var(--db-ease) both;
  }

  .adm-db-hero-bg { position: absolute; inset: 0; z-index: -1; pointer-events: none; }

  .adm-db-paper {
    position: absolute;
    inset: 0;
    background:
      linear-gradient(90deg, transparent 42px, rgba(255, 255, 255, 0.1) 42px, rgba(255, 255, 255, 0.1) 43px, transparent 43px),
      repeating-linear-gradient(180deg, transparent 0, transparent 29px, rgba(255, 255, 255, 0.06) 29px, rgba(255, 255, 255, 0.06) 30px);
    -webkit-mask-image: linear-gradient(100deg, #000 0%, rgba(0, 0, 0, 0.5) 50%, transparent 100%);
    mask-image: linear-gradient(100deg, #000 0%, rgba(0, 0, 0, 0.5) 50%, transparent 100%);
  }

  .adm-db-blob { position: absolute; top: -70px; right: -40px; width: 220px; height: 220px; border-radius: 50%; background: rgba(116, 188, 255, 0.5); filter: blur(36px); animation: dbDrift 14s ease-in-out infinite alternate; }

  .adm-db-stack { position: absolute; right: 22px; bottom: 16px; width: min(170px, 36%); height: auto; opacity: 0.2; }

  .adm-db-stack ellipse,
  .adm-db-stack path {
    stroke: #fff;
    stroke-width: 2.2;
    stroke-linecap: round;
    stroke-linejoin: round;
    stroke-dasharray: 1;
    stroke-dashoffset: 1;
    animation: dbDraw 1.6s var(--d, 0ms) var(--db-ease) forwards;
  }

  .adm-db-float { position: absolute; color: #fff; opacity: 0.26; }
  .adm-db-float.is-cap { top: 16%; right: 40%; animation: dbFloatA 6s ease-in-out infinite; }
  .adm-db-float.is-lock { top: 56%; right: 52%; color: var(--db-gold); opacity: 0.45; rotate: -10deg; animation: dbFloatB 7s 0.8s ease-in-out infinite; }

  .adm-db-hero-top { display: flex; align-items: center; justify-content: space-between; gap: 12px; }

  .adm-db-back {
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
    transition: transform 260ms var(--db-ease), background-color 200ms ease;
  }

  .adm-db-back:hover { background: rgba(255, 255, 255, 0.26); transform: translateX(-3px); }
  .adm-db-back:active { transform: scale(0.92); }

  .adm-db-badge {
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

  .adm-db-badge svg { color: var(--db-gold); }

  .adm-db-shield {
    display: grid;
    width: 42px;
    height: 42px;
    flex: 0 0 42px;
    place-items: center;
    border: 1px solid rgba(255, 255, 255, 0.24);
    border-radius: 50%;
    background: rgba(255, 255, 255, 0.14);
    color: var(--db-gold);
    animation: dbBob 3s ease-in-out infinite;
  }

  .adm-db-title {
    margin-top: 16px !important;
    color: #fff;
    font-family: var(--db-display);
    font-size: clamp(46px, 12vw, 70px);
    font-weight: 400;
    letter-spacing: 0.025em;
    line-height: 0.92;
    animation: dbRise 800ms 120ms var(--db-ease) both;
  }

  .adm-db-subtitle { margin-top: 10px !important; color: rgba(255, 255, 255, 0.82); font-size: 13px; font-weight: 500; animation: dbRise 800ms 220ms var(--db-ease) both; }

  /* ---------- Summary stats ---------- */
  .adm-db-stats { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 12px; margin-bottom: 22px; }

  .adm-db-stat {
    position: relative;
    padding: 14px 14px 14px 18px;
    overflow: hidden;
    border: 1px solid var(--db-line);
    border-radius: 18px;
    background: var(--db-surface);
    box-shadow: var(--db-shadow-sm);
    animation: dbRise 650ms var(--db-ease) both;
    animation-delay: var(--delay, 0ms);
  }

  .adm-db-stat::before { position: absolute; top: 0; bottom: 0; left: 0; width: 4px; background: var(--s-color); content: ''; }
  .adm-db-stat::after { position: absolute; right: -28px; bottom: -36px; width: 100px; height: 100px; border-radius: 50%; background: var(--s-bg); content: ''; opacity: 0.7; }
  .adm-db-stat > * { position: relative; z-index: 1; }

  .adm-db-stat-value { display: block; font-family: var(--db-display); font-size: 46px; font-variant-numeric: tabular-nums; letter-spacing: 0.02em; line-height: 0.9; }
  .adm-db-stat-value small { margin-left: 4px; font-size: 20px; letter-spacing: 0.04em; }
  .adm-db-stat-value.is-date { font-size: 32px; padding-top: 8px; }
  .adm-db-stat-label { display: block; margin-top: 6px; font-size: 11.5px; font-weight: 700; }

  /* ---------- Sections ---------- */
  .adm-db-section { margin-bottom: 26px; animation: dbRise 650ms var(--db-ease) both; animation-delay: var(--delay, 0ms); }

  .adm-db-section-heading { display: flex; align-items: center; justify-content: space-between; gap: 10px; margin-bottom: 14px; }
  .adm-db-section-main { display: flex; align-items: center; gap: 10px; min-width: 0; }
  .adm-db-section-heading h2 { font-family: var(--db-display); font-size: 26px; font-weight: 400; letter-spacing: 0.04em; line-height: 1; }

  .adm-db-section-icon { display: grid; width: 38px; height: 38px; flex: 0 0 38px; place-items: center; border-radius: 12px; }
  .adm-db-section-icon.is-blue { background: #e4efff; color: #2563eb; }
  .adm-db-section-icon.is-violet { background: #efeaff; color: #7c3aed; }

  .adm-db-count { display: inline-grid; min-width: 24px; height: 24px; padding: 0 7px; place-items: center; border-radius: 8px; background: #e4efff; color: #1d4ed8; font-size: 11px; font-weight: 700; }

  /* ---------- Quick commands ---------- */
  .adm-db-cmd-grid { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 12px; }

  .adm-db-cmd {
    --c: #2563eb;
    --c-bg: #e4efff;
    position: relative;
    display: flex;
    min-width: 0;
    flex-direction: column;
    align-items: center;
    gap: 10px;
    padding: 18px 8px 16px;
    overflow: hidden;
    border: 1px solid var(--db-line);
    border-radius: 18px;
    background: var(--db-surface);
    color: inherit;
    cursor: pointer;
    box-shadow: var(--db-shadow-sm);
    transition: transform 260ms var(--db-ease), box-shadow 260ms ease, border-color 260ms ease;
    animation: dbRise 600ms var(--db-ease) both;
    animation-delay: var(--delay, 0ms);
  }

  .adm-db-cmd.is-green { --c: #059669; --c-bg: #dcf5ea; }
  .adm-db-cmd.is-amber { --c: #d97706; --c-bg: #ffedcf; }

  .adm-db-cmd::after { position: absolute; right: 18px; bottom: 0; left: 18px; height: 3px; border-radius: 3px 3px 0 0; background: var(--c); content: ''; transform: scaleX(0); transition: transform 380ms var(--db-ease); }

  .adm-db-cmd:hover { transform: translateY(-4px); border-color: color-mix(in srgb, var(--c), transparent 60%); box-shadow: 0 16px 26px -12px color-mix(in srgb, var(--c), transparent 50%); }
  .adm-db-cmd:hover::after { transform: scaleX(1); }
  .adm-db-cmd:active { transform: translateY(-1px) scale(0.97); }

  .adm-db-cmd-icon { display: grid; width: 48px; height: 48px; place-items: center; border-radius: 14px; background: var(--c-bg); color: var(--c); transition: transform 320ms var(--db-ease); }
  .adm-db-cmd:hover .adm-db-cmd-icon { transform: rotate(-8deg) scale(1.1); }

  .adm-db-cmd-label { color: var(--db-ink); font-size: 12px; font-weight: 700; line-height: 1.3; text-align: center; white-space: pre-line; }

  /* ---------- Storage breakdown ---------- */
  .adm-db-card { padding: 16px; border: 1px solid var(--db-line); border-radius: 22px; background: rgba(255, 255, 255, 0.92); box-shadow: 0 14px 28px -14px rgba(37, 61, 90, 0.18); }

  .adm-db-meter { display: flex; height: 12px; gap: 3px; overflow: hidden; border-radius: 12px; background: #e7eff8; }
  .adm-db-meter span { display: block; height: 100%; border-radius: 4px; background: var(--seg); transform-origin: left; animation: dbGrow 900ms calc(var(--i, 0) * 120ms + 500ms) var(--db-ease) both; transition: opacity 200ms ease, transform 200ms ease; }
  .adm-db-meter span.is-dim { opacity: 0.3; }

  .adm-db-legend { display: grid; gap: 8px; margin: 14px 0 0; padding: 0; list-style: none; }
  .adm-db-legend li { display: flex; align-items: center; gap: 10px; color: var(--db-muted); font-size: 11.5px; font-weight: 600; }
  .adm-db-legend i { width: 10px; height: 10px; flex: 0 0 10px; border-radius: 3px; background: var(--seg); }
  .adm-db-legend span { min-width: 0; flex: 1; overflow: hidden; color: var(--db-ink); text-overflow: ellipsis; white-space: nowrap; }
  .adm-db-legend strong { color: var(--db-ink); font-weight: 800; }

  /* ---------- Filter chips ---------- */
  .adm-db-chips { display: flex; gap: 8px; margin-bottom: 12px; }

  .adm-db-chip {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    padding: 8px 14px;
    border: 1px solid var(--db-line);
    border-radius: 999px;
    background: var(--db-surface);
    color: var(--db-muted);
    font-size: 12px;
    font-weight: 700;
    cursor: pointer;
    transition: background-color 200ms ease, color 200ms ease, border-color 200ms ease, transform 160ms ease;
  }

  .adm-db-chip span { min-width: 20px; padding: 1px 6px; border-radius: 999px; background: #eef2f7; color: var(--db-muted); font-size: 10.5px; text-align: center; }
  .adm-db-chip:hover { border-color: #a9c8ea; }
  .adm-db-chip:active { transform: scale(0.95); }
  .adm-db-chip.is-active { border-color: #123b77; background: #123b77; color: #fff; }
  .adm-db-chip.is-active span { background: rgba(255, 255, 255, 0.2); color: #fff; }

  /* ---------- Backup rows ---------- */
  .adm-db-list { display: flex; flex-direction: column; gap: 10px; margin: 0; padding: 0; list-style: none; }

  .adm-db-row {
    --k: #2563eb;
    --k-bg: #e4efff;
    position: relative;
    overflow: hidden;
    border: 1px solid var(--db-line);
    border-radius: 14px;
    background: var(--db-surface);
    box-shadow: var(--db-shadow-sm);
    transition: box-shadow 260ms ease, border-color 260ms ease;
    animation: dbRise 500ms var(--db-ease) both;
    animation-delay: var(--item-delay, 0ms);
  }

  .adm-db-row.is-manual { --k: #6b7280; --k-bg: #eef2f7; }

  .adm-db-row::before { position: absolute; top: 0; bottom: 0; left: 0; width: 4px; background: var(--k); content: ''; transform: scaleY(0); transform-origin: top; transition: transform 300ms var(--db-ease); }
  .adm-db-row:hover,
  .adm-db-row.is-open { border-color: #b9d2ee; }
  .adm-db-row.is-open { box-shadow: var(--db-shadow-md); }
  .adm-db-row:hover::before,
  .adm-db-row.is-open::before { transform: scaleY(1); }

  .adm-db-row-main { display: flex; align-items: center; gap: 14px; width: 100%; padding: 14px 16px; border: 0; background: transparent; color: inherit; text-align: left; cursor: pointer; }

  .adm-db-file-icon { display: grid; width: 44px; height: 44px; flex: 0 0 44px; place-items: center; border-radius: 12px; background: var(--k-bg); color: var(--k); transition: transform 300ms var(--db-ease); }
  .adm-db-row:hover .adm-db-file-icon { transform: scale(1.08) rotate(-5deg); }

  .adm-db-row-body { display: flex; min-width: 0; flex: 1; flex-direction: column; gap: 3px; }
  .adm-db-row-name { overflow: hidden; color: var(--db-ink); font-size: 13px; font-weight: 700; text-overflow: ellipsis; white-space: nowrap; }
  .adm-db-row-meta { color: var(--db-faint); font-size: 11px; font-weight: 600; }

  .adm-db-type { flex: 0 0 auto; padding: 4px 10px; border-radius: 999px; background: var(--k-bg); color: var(--k); font-size: 10.5px; font-weight: 800; letter-spacing: 0.03em; }

  .adm-db-chevron { flex: 0 0 auto; color: #a9b8ca; transition: transform 320ms var(--db-ease), color 200ms ease; }
  .adm-db-row.is-open .adm-db-chevron { color: var(--db-blue); transform: rotate(180deg); }

  .adm-db-expand { display: grid; grid-template-rows: 0fr; transition: grid-template-rows 340ms var(--db-ease); }
  .adm-db-row.is-open .adm-db-expand { grid-template-rows: 1fr; }
  .adm-db-expand-inner { min-height: 0; padding: 0 16px; overflow: hidden; opacity: 0; transition: opacity 260ms ease, padding 340ms var(--db-ease); }
  .adm-db-row.is-open .adm-db-expand-inner { padding: 2px 16px 16px; opacity: 1; transition-delay: 60ms, 0ms; }

  .adm-db-meta { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; margin: 0 0 14px; padding-top: 12px; border-top: 1px dashed var(--db-line); }
  .adm-db-meta dt { color: var(--db-faint); font-size: 10px; font-weight: 600; }
  .adm-db-meta dd { margin: 2px 0 0; color: var(--db-ink); font-size: 12.5px; font-weight: 600; overflow-wrap: anywhere; }
  .adm-db-meta .is-wide { grid-column: 1 / -1; }

  .adm-db-btn {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    padding: 9px 16px;
    border: 0;
    border-radius: 999px;
    background: #123b77;
    color: #fff;
    font-size: 11.5px;
    font-weight: 700;
    cursor: pointer;
    transition: transform 200ms var(--db-ease), filter 160ms ease;
  }

  .adm-db-btn:hover { transform: translateY(-2px); filter: brightness(1.15); }
  .adm-db-btn:active { transform: scale(0.96); }

  .adm-db-empty { display: flex; flex-direction: column; align-items: center; padding: 30px 20px; border: 2px dashed #cfdeee; border-radius: var(--db-radius); background: rgba(255, 255, 255, 0.7); color: var(--db-muted); font-size: 12.5px; font-weight: 600; animation: dbRise 400ms var(--db-ease) both; }

  /* ---------- Warning ---------- */
  .adm-db-warning {
    position: relative;
    padding: 18px 18px 18px 22px;
    overflow: hidden;
    border: 1px solid #f6d58f;
    border-radius: 18px;
    background: linear-gradient(100deg, #fff7e3, #fffdf6);
    box-shadow: var(--db-shadow-sm);
    animation: dbRise 650ms 650ms var(--db-ease) both;
  }

  .adm-db-warning::before { position: absolute; top: 0; bottom: 0; left: 0; width: 5px; background: var(--db-gold); content: ''; }

  .adm-db-warn-row { display: flex; align-items: center; gap: 12px; margin-bottom: 8px; }
  .adm-db-warn-icon { display: grid; width: 38px; height: 38px; flex: 0 0 38px; place-items: center; border-radius: 12px; background: #ffedcf; color: #d97706; animation: dbBob 3s ease-in-out infinite; }
  .adm-db-warn-title { color: #b45309; font-family: var(--db-display); font-size: 24px; letter-spacing: 0.04em; line-height: 1; }
  .adm-db-warn-text { color: #92400e; font-size: 12.5px; font-weight: 500; line-height: 1.6; }

  /* ---------- Toast ---------- */
  .adm-db-toast {
    position: fixed;
    top: 16px;
    left: 50%;
    z-index: 999;
    display: flex;
    align-items: center;
    gap: 10px;
    width: max-content;
    max-width: calc(100vw - 32px);
    padding: 13px 20px 13px 14px;
    border-radius: 14px;
    background: #0c2347;
    color: #fff;
    font-size: 13px;
    font-weight: 600;
    box-shadow: 0 16px 30px -10px rgba(0, 0, 0, 0.35);
    transform: translateX(-50%);
    animation: dbToast 450ms var(--db-ease) both;
  }

  .adm-db-toast-icon { display: grid; width: 26px; height: 26px; flex: 0 0 26px; place-items: center; border-radius: 50%; background: #34d399; color: #04301f; }
  .adm-db-toast.is-warn .adm-db-toast-icon { background: var(--db-gold); color: #3a2a00; }
  .adm-db-toast.is-info .adm-db-toast-icon { background: #74bcff; color: #08234d; }

  .adm-db-footer-space { height: 24px; }

  .adm-db-page button:focus-visible { outline: 3px solid rgba(37, 99, 235, 0.45); outline-offset: 2px; }

  /* ---------- Keyframes ---------- */
  @keyframes dbRise { from { opacity: 0; transform: translateY(18px); } to { opacity: 1; transform: translateY(0); } }
  @keyframes dbToast { from { opacity: 0; transform: translate(-50%, -22px); } to { opacity: 1; transform: translate(-50%, 0); } }
  @keyframes dbDraw { to { stroke-dashoffset: 0; } }
  @keyframes dbGrow { from { transform: scaleX(0); } to { transform: scaleX(1); } }
  @keyframes dbDrift { to { transform: translate(-40px, 36px) scale(1.15); } }
  @keyframes dbFloatA { 0%, 100% { translate: 0 0; } 50% { translate: 0 -10px; } }
  @keyframes dbFloatB { 0%, 100% { translate: 0 0; } 50% { translate: 6px -8px; } }
  @keyframes dbBob { 0%, 100% { transform: translateY(0); } 50% { transform: translateY(-4px); } }

  /* ---------- Responsive ---------- */
  @media (max-width: 520px) {
    .adm-db-stat { padding: 12px 10px 12px 14px; }
    .adm-db-stat-value { font-size: 38px; }
    .adm-db-stat-value.is-date { font-size: 24px; padding-top: 10px; }
    .adm-db-stack { opacity: 0.12; }
    .adm-db-cmd { padding: 16px 6px 14px; }
    .adm-db-type { display: none; }
  }

  @media (min-width: 640px) {
    .adm-db-page { padding: 20px 24px 0; }
    .adm-db-hero { padding: 22px 30px 28px; }
    .adm-db-stat-value { font-size: 58px; }
    .adm-db-stat-value.is-date { font-size: 40px; }
    .adm-db-card { padding: 22px; }
  }

  @media (prefers-reduced-motion: reduce) {
    .adm-db-page *,
    .adm-db-page *::before,
    .adm-db-page *::after,
    .adm-db-toast {
      animation-duration: 0.01ms !important;
      animation-iteration-count: 1 !important;
      animation-delay: 0ms !important;
      transition-duration: 0.01ms !important;
      transition-delay: 0ms !important;
    }

    .adm-db-stack ellipse,
    .adm-db-stack path { stroke-dashoffset: 0; }
  }
`;

const COMMANDS = [
  { id: 'create',  label: 'Create\nBackup',    icon: 'plusCircle', tone: 'is-blue' },
  { id: 'storage', label: 'Manage\nStorage',   icon: 'folder',     tone: 'is-green' },
  { id: 'restore', label: 'Restore\nDatabase', icon: 'restore',    tone: 'is-amber' },
];

const SEGMENT_COLORS = ['#2563eb', '#7c3aed', '#0d9488', '#d97706', '#db2777'];
const FILTERS = ['All', 'App Export', 'Manual'];

const megabytes = backup => (Number(backup.sizeBytes) || 0) / (1024 * 1024);
const formatSize = bytes => {
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  if (bytes < 1024 * 1024 * 1024) return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  return `${(bytes / (1024 * 1024 * 1024)).toFixed(2)} GB`;
};
const formatBackupDate = value => new Date(value).toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' });

/* =====================================================
   Small reusable pieces
   ===================================================== */
const ICONS = {
  arrowLeft: <path d="M19 12H5M12 5l-7 7 7 7" />,
  shield: <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />,
  database: <><ellipse cx="12" cy="5" rx="9" ry="3" /><path d="M3 5v14c0 1.7 4 3 9 3s9-1.3 9-3V5" /><path d="M3 12c0 1.7 4 3 9 3s9-1.3 9-3" /></>,
  plusCircle: <><circle cx="12" cy="12" r="10" /><path d="M12 8v8M8 12h8" /></>,
  folder: <path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z" />,
  restore: <><path d="M1 4v6h6" /><path d="M3.51 15a9 9 0 1 0 .49-4.95" /></>,
  chevron: <path d="m6 9 6 6 6-6" />,
  copy: <><rect x="9" y="9" width="13" height="13" rx="2" /><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" /></>,
  check: <path d="M20 6 9 17l-5-5" />,
  alert: <><path d="M10.29 3.86 1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" /><path d="M12 9v4M12 17h.01" /></>,
  info: <><circle cx="12" cy="12" r="10" /><path d="M12 16v-4M12 8h.01" /></>,
  cap: <><path d="M22 10 12 5 2 10l10 5z" /><path d="M6 12v5c3 2 9 2 12 0v-5" /><path d="M22 10v6" /></>,
  lock: <><rect x="3" y="11" width="18" height="11" rx="2" /><path d="M7 11V7a5 5 0 0 1 10 0v4" /></>,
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

function CountUp({ value }) {
  const [display, setDisplay] = useState(0);
  const fromRef = useRef(0);

  useEffect(() => {
    if (prefersReducedMotion()) {
      fromRef.current = value;
      setDisplay(value);
      return undefined;
    }
    const from = fromRef.current;
    const start = performance.now();
    let raf;
    const tick = (now) => {
      const t = Math.min(1, (now - start) / 900);
      const next = Math.round(from + (value - from) * (1 - Math.pow(1 - t, 3)));
      fromRef.current = next;
      setDisplay(next);
      if (t < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [value]);

  return <>{display}</>;
}

/* =====================================================
   Page
   ===================================================== */
function AdminDatabaseBackups() {
  const navigate = useNavigate();
  const confirm = useConfirm();
  const [cmdToast, setCmdToast] = useState(null); // { text, tone }
  const [filter, setFilter] = useState('All');
  const [openName, setOpenName] = useState(null);
  const [hoverSeg, setHoverSeg] = useState(null);
  const [backups, setBackups] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState(null);
  const [loadError, setLoadError] = useState('');
  const toastTimer = useRef(null);

  useEffect(() => () => window.clearTimeout(toastTimer.current), []);

  async function refreshBackups() {
    try {
      setBackups(await getDatabaseBackups());
      setLoadError('');
    } catch (error) {
      setLoadError(error.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { refreshBackups(); }, []);

  function showToast(text, tone = 'success') {
    window.clearTimeout(toastTimer.current);
    setCmdToast({ text, tone });
    toastTimer.current = window.setTimeout(() => setCmdToast(null), 3000);
  }

  async function runCmd(id, selectedBackupName = openName) {
    if (id === 'restore') {
      if (!selectedBackupName) {
        showToast('Expand a backup first to select it for restore.', 'warn');
        return;
      }
      if (!selectedBackupName.toLowerCase().endsWith('.bak')) {
        showToast('App exports are .bacpac files. Restore them through a SQL Server import workflow.', 'warn');
        return;
      }
      const confirmed = await confirm({
        title: 'Restore database?',
        message: `Restore ${selectedBackupName}? Current database contents will be overwritten.`,
        confirmLabel: 'Restore database',
        confirmVariant: 'danger',
      });
      if (!confirmed) return;
      setBusyId(selectedBackupName);
      try {
        const result = await restoreDatabaseBackup(selectedBackupName);
        showToast(result?.message || 'Database restored successfully.', 'success');
      } catch (error) {
        showToast(error.message, 'warn');
      } finally {
        setBusyId(null);
      }
      return;
    }
    if (id === 'storage') {
      document.getElementById('stored-database-images')?.scrollIntoView({ behavior: 'smooth' });
      return;
    }
    if (id === 'create') {
      setBusyId('create');
      try {
        const created = await createDatabaseBackup();
        setBackups(current => [created, ...current.filter(item => item.name !== created.name)]);
        showToast(`Backup created: ${created.name}`, 'success');
      } catch (error) {
        showToast(error.message, 'warn');
      } finally {
        setBusyId(null);
      }
    }
  }

  async function handleDelete(backup) {
    const confirmed = await confirm({
      title: 'Delete backup file?',
      message: `Permanently delete ${backup.name}?`,
      confirmLabel: 'Delete backup',
      confirmVariant: 'danger',
    });
    if (!confirmed) return;
    setBusyId(backup.name);
    try {
      await deleteDatabaseBackup(backup.name);
      setBackups(current => current.filter(item => item.name !== backup.name));
      if (openName === backup.name) setOpenName(null);
      showToast('Backup deleted.', 'success');
    } catch (error) {
      showToast(error.message, 'warn');
    } finally {
      setBusyId(null);
    }
  }

  async function copyName(name) {
    try {
      await navigator.clipboard.writeText(name);
      showToast('File name copied.', 'info');
    } catch {
      showToast('Copy is not available in this browser.', 'warn');
    }
  }

  const totalMb = useMemo(() => backups.reduce((sum, backup) => sum + megabytes(backup), 0), [backups]);
  const latestDate = useMemo(() => {
    const latest = backups.map(backup => new Date(backup.createdAt)).filter(d => !Number.isNaN(d.getTime())).sort((a, b) => b - a)[0];
    return latest ? latest.toLocaleDateString([], { month: 'short', day: 'numeric' }) : '—';
  }, [backups]);

  const counts = {
    All: backups.length,
    'App Export': backups.filter(backup => backup.type === 'App Export').length,
    Manual: backups.filter(backup => backup.type === 'Manual').length,
  };
  const visible = filter === 'All' ? backups : backups.filter(b => b.type === filter);

  return (
    <PhoneShell nav={<AdminBottomNav />}>
      <style>{ADMIN_DB_CSS}</style>

      <div className="adm-db-page">
        {loadError && <div className="adm-db-warning" role="alert">{loadError}</div>}
        {cmdToast && (
          <div className={`adm-db-toast is-${cmdToast.tone}`} role="status">
            <span className="adm-db-toast-icon">
              <Icon name={cmdToast.tone === 'warn' ? 'alert' : cmdToast.tone === 'info' ? 'info' : 'check'} size={15} strokeWidth={2.8} />
            </span>
            {cmdToast.text}
          </div>
        )}

        <div className="adm-db-shell">
          {/* ================= HERO ================= */}
          <header className="adm-db-hero">
            <div className="adm-db-hero-bg" aria-hidden="true">
              <span className="adm-db-paper" />
              <span className="adm-db-blob" />
              <svg className="adm-db-stack" viewBox="0 0 120 140" fill="none">
                <ellipse pathLength="1" cx="60" cy="24" rx="48" ry="14" style={{ '--d': '0ms' }} />
                <path pathLength="1" d="M12 24v26c0 8 21 14 48 14s48-6 48-14V24" style={{ '--d': '200ms' }} />
                <path pathLength="1" d="M12 50v26c0 8 21 14 48 14s48-6 48-14V50" style={{ '--d': '400ms' }} />
                <path pathLength="1" d="M12 76v26c0 8 21 14 48 14s48-6 48-14V76" style={{ '--d': '600ms' }} />
              </svg>
              <Icon name="cap" size={38} strokeWidth={1.6} className="adm-db-float is-cap" />
              <Icon name="lock" size={30} strokeWidth={1.6} className="adm-db-float is-lock" />
            </div>

            <div className="adm-db-hero-top">
              <button type="button" className="adm-db-back" aria-label="Go back" onClick={() => navigate(-1)}>
                <Icon name="arrowLeft" size={20} strokeWidth={2.5} />
              </button>
              <span className="adm-db-badge"><Icon name="database" size={15} /> Academic Centralized App</span>
              <span className="adm-db-shield" aria-hidden="true"><Icon name="shield" size={20} /></span>
            </div>

            <h1 className="adm-db-title">Database &amp; Backups</h1>
            <p className="adm-db-subtitle">Create, store, and download database exports</p>
          </header>

          {/* ================= SUMMARY ================= */}
          <section className="adm-db-stats" aria-label="Backup summary">
            <div className="adm-db-stat" style={{ '--s-color': '#2563eb', '--s-bg': '#e1ecff', '--delay': '300ms' }}>
              <span className="adm-db-stat-value"><CountUp value={backups.length} /></span>
              <span className="adm-db-stat-label">Stored images</span>
            </div>
            <div className="adm-db-stat" style={{ '--s-color': '#7c3aed', '--s-bg': '#efeaff', '--delay': '370ms' }}>
              <span className="adm-db-stat-value"><CountUp value={totalMb} /><small>MB</small></span>
              <span className="adm-db-stat-label">Total size</span>
            </div>
            <div className="adm-db-stat" style={{ '--s-color': '#059669', '--s-bg': '#dcf5ea', '--delay': '440ms' }}>
              <span className="adm-db-stat-value is-date">{latestDate}</span>
              <span className="adm-db-stat-label">Latest backup</span>
            </div>
          </section>

          {/* ================= QUICK COMMANDS ================= */}
          <section className="adm-db-section" style={{ '--delay': '500ms' }}>
            <div className="adm-db-section-heading">
              <div className="adm-db-section-main">
                <span className="adm-db-section-icon is-blue" aria-hidden="true"><Icon name="database" /></span>
                <h2>Quick commands</h2>
              </div>
            </div>
            <div className="adm-db-cmd-grid">
              {COMMANDS.map((cmd, i) => (
                <button
                  key={cmd.id}
                  type="button"
                  className={`adm-db-cmd ${cmd.tone}`}
                  style={{ '--delay': `${560 + i * 80}ms` }}
                  onClick={() => runCmd(cmd.id)}
                  disabled={busyId !== null}
                >
                  <span className="adm-db-cmd-icon"><Icon name={cmd.icon} size={24} /></span>
                  <span className="adm-db-cmd-label">{cmd.label}</span>
                </button>
              ))}
            </div>
          </section>

          {/* ================= STORAGE BREAKDOWN ================= */}
          <section className="adm-db-section" style={{ '--delay': '620ms' }}>
            <div className="adm-db-section-heading">
              <div className="adm-db-section-main">
                <span className="adm-db-section-icon is-violet" aria-hidden="true"><Icon name="folder" /></span>
                <h2>Storage breakdown</h2>
              </div>
            </div>
            <div className="adm-db-card">
              <div className="adm-db-meter" role="img" aria-label={`${totalMb.toFixed(1)} megabytes used across ${backups.length} backups`}>
                {backups.map((b, i) => (
                  <span
                    key={b.name}
                    className={hoverSeg !== null && hoverSeg !== i ? 'is-dim' : ''}
                    style={{ '--seg': SEGMENT_COLORS[i % SEGMENT_COLORS.length], '--i': i, width: `${totalMb ? (megabytes(b) / totalMb) * 100 : 0}%` }}
                  />
                ))}
              </div>
              <ul className="adm-db-legend">
                {backups.map((b, i) => (
                  <li
                    key={b.name}
                    style={{ '--seg': SEGMENT_COLORS[i % SEGMENT_COLORS.length] }}
                    onMouseEnter={() => setHoverSeg(i)}
                    onMouseLeave={() => setHoverSeg(null)}
                  >
                    <i /> <span>{b.name}</span> <strong>{formatSize(b.sizeBytes)}</strong>
                  </li>
                ))}
              </ul>
            </div>
          </section>

          {/* ================= STORED IMAGES ================= */}
          <section className="adm-db-section" id="stored-database-images" style={{ '--delay': '680ms' }}>
            <div className="adm-db-section-heading">
              <div className="adm-db-section-main">
                <span className="adm-db-section-icon is-blue" aria-hidden="true"><Icon name="database" /></span>
                <h2>Stored database images</h2>
                <span className="adm-db-count">{visible.length}</span>
              </div>
            </div>

            <div className="adm-db-chips" role="tablist" aria-label="Filter backups">
              {FILTERS.map(f => (
                <button
                  key={f}
                  type="button"
                  role="tab"
                  aria-selected={filter === f}
                  className={`adm-db-chip${filter === f ? ' is-active' : ''}`}
                  onClick={() => { setFilter(f); setOpenName(null); }}
                >
                  {f} <span>{counts[f]}</span>
                </button>
              ))}
            </div>

            {loading ? (
              <div className="adm-db-empty"><p>Loading backup files...</p></div>
            ) : visible.length === 0 ? (
              <div className="adm-db-empty">
                <Icon name="inbox" size={26} />
                <p style={{ marginTop: 8 }}>{loadError ? 'Backup list is unavailable.' : 'No backup files yet. Create a backup to get started.'}</p>
              </div>
            ) : (
              <ul className="adm-db-list">
                {visible.map((b, i) => {
                  const open = openName === b.name;
                  return (
                    <li
                      key={b.name}
                      className={`adm-db-row${b.type === 'Manual' ? ' is-manual' : ''}${open ? ' is-open' : ''}`}
                      style={{ '--item-delay': `${i * 70}ms` }}
                    >
                      <button type="button" className="adm-db-row-main" aria-expanded={open} onClick={() => setOpenName(open ? null : b.name)}>
                        <span className="adm-db-file-icon"><Icon name="database" size={20} /></span>
                        <span className="adm-db-row-body">
                          <span className="adm-db-row-name">{b.name}</span>
                          <span className="adm-db-row-meta">Size: {formatSize(b.sizeBytes)} · Date: {formatBackupDate(b.createdAt)}</span>
                        </span>
                        <span className="adm-db-type">{b.type}</span>
                        <Icon name="chevron" size={18} strokeWidth={2.5} className="adm-db-chevron" />
                      </button>

                      <div className="adm-db-expand">
                        <div className="adm-db-expand-inner">
                          <dl className="adm-db-meta">
                            <div className="is-wide"><dt>File name</dt><dd>{b.name}</dd></div>
                            <div><dt>Size</dt><dd>{formatSize(b.sizeBytes)}</dd></div>
                            <div><dt>Created</dt><dd>{formatBackupDate(b.createdAt)}</dd></div>
                            <div><dt>Type</dt><dd>{b.type}</dd></div>
                            <div><dt>Share of storage</dt><dd>{totalMb ? Math.round((megabytes(b) / totalMb) * 100) : 0}%</dd></div>
                          </dl>
                          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                            <button type="button" className="adm-db-btn" onClick={() => copyName(b.name)}><Icon name="copy" size={14} strokeWidth={2.4} /> Copy file name</button>
                            <button type="button" className="adm-db-btn" disabled={busyId !== null} onClick={async () => { setBusyId(b.name); try { await downloadDatabaseBackup(b.name); } catch (error) { showToast(error.message, 'warn'); } finally { setBusyId(null); } }}><Icon name="database" size={14} /> Download</button>
                            <button type="button" className="adm-db-btn" disabled={busyId !== null || !b.name.toLowerCase().endsWith('.bak')} title={b.name.toLowerCase().endsWith('.bacpac') ? 'BACPAC exports require a SQL Server import workflow.' : undefined} onClick={() => runCmd('restore', b.name)}>Restore this backup</button>
                            <button type="button" className="adm-db-btn" disabled={busyId !== null} onClick={() => handleDelete(b)}>Delete backup</button>
                          </div>
                        </div>
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
          </section>

          {/* ================= DISASTER RECOVERY NOTE ================= */}
          <div className="adm-db-warning" role="note">
            <div className="adm-db-warn-row">
              <span className="adm-db-warn-icon"><Icon name="alert" size={20} /></span>
              <p className="adm-db-warn-title">Disaster Recovery Note</p>
            </div>
            <p className="adm-db-warn-text">
              App-created BACPAC exports contain the database schema and data. The in-app restore action accepts SQL Server .bak files only; MonsterASP also requires .bak files for hosted restores.
            </p>
          </div>

          <div className="adm-db-footer-space" />
        </div>
      </div>
    </PhoneShell>
  );
}

export default AdminDatabaseBackups;
