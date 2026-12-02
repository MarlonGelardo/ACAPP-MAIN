import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import PhoneShell from '../../components/PhoneShell';
import FacultyBottomNav from '../../components/FacultyBottomNav';
import PasswordInput from '../../components/PasswordInput';
import { useConfirm } from '../../components/useConfirm';
import { getMyProfile, updateMyProfile } from '../../services/authService';
import { confirmDiscardChanges } from '../../utils/confirmations';
import { clearSessionPreservingNotifications } from '../../utils/session';

const PROFILE_CSS = `
  @import url('https://fonts.googleapis.com/css2?family=Bebas+Neue&family=Montserrat:wght@400;500;600;700;800&display=swap');

  .fac-prof-page {
    --prof-navy: #0a2a5e;
    --prof-royal: #1d5eab;
    --prof-sky: #74bcff;
    --prof-gold: #f2b544;
    --prof-ink: #0c2347;
    --prof-muted: #5b6b80;
    --prof-faint: #94a3b8;
    --prof-border: #dbe7f3;
    --prof-surface: #ffffff;
    --prof-primary: #2563eb;
    --prof-danger: #dc2626;
    --prof-radius: 18px;
    --prof-radius-sm: 12px;
    --prof-shadow-sm: 0 1px 3px rgba(15, 35, 71, 0.05), 0 1px 2px rgba(15, 35, 71, 0.03);
    --prof-shadow-md: 0 12px 26px -14px rgba(15, 35, 71, 0.2);
    --prof-ease: cubic-bezier(0.16, 1, 0.3, 1);

    position: relative;
    min-height: 100vh;
    padding: 16px 16px 0;
    font-family: 'Montserrat', system-ui, -apple-system, 'Segoe UI', sans-serif;
    color: var(--prof-ink);
    background:
      radial-gradient(circle at 96% 2%, rgba(116, 188, 255, 0.22), transparent 24%),
      radial-gradient(circle at 0% 50%, rgba(29, 94, 171, 0.06), transparent 28%),
      linear-gradient(180deg, #eaf5ff 0%, #f5f9fd 40%, #edf6fa 100%);
    animation: profFade 0.4s ease-out both;
  }

  .fac-prof-shell { max-width: 760px; margin: 0 auto; }

  .fac-prof-page h1,
  .fac-prof-page h2,
  .fac-prof-page h3,
  .fac-prof-page p { margin: 0; }

  .fac-prof-page button,
  .fac-prof-page input { font-family: inherit; }

  /* ---------- Top bar ---------- */
  .fac-prof-topbar {
    display: flex;
    align-items: center;
    gap: 12px;
    margin-bottom: 18px;
    animation: profRise 600ms var(--prof-ease) both;
  }

  .fac-prof-header-title {
    flex: 1;
    color: var(--prof-ink);
    font-family: 'Bebas Neue', sans-serif;
    font-size: 38px;
    font-weight: 400;
    letter-spacing: 1.5px;
    line-height: 1;
  }

  .fac-prof-icon-btn {
    display: grid;
    width: 42px;
    height: 42px;
    flex: 0 0 42px;
    place-items: center;
    padding: 0;
    border: 1px solid var(--prof-border);
    border-radius: 50%;
    background: var(--prof-surface);
    color: var(--prof-ink);
    cursor: pointer;
    box-shadow: var(--prof-shadow-sm);
    transition: transform 260ms var(--prof-ease), background-color 200ms ease, box-shadow 260ms ease;
  }

  .fac-prof-icon-btn:hover { background: #eef5fd; transform: translateX(-3px); box-shadow: 0 8px 16px -8px rgba(30, 78, 127, 0.4); }
  .fac-prof-icon-btn:active { transform: scale(0.93); }

  /* ---------- Hero / faculty ID card ---------- */
  .fac-prof-hero {
    position: relative;
    isolation: isolate;
    display: flex;
    flex-direction: column;
    gap: 20px;
    margin-bottom: 24px;
    padding: 30px 22px 18px;
    overflow: hidden;
    border-radius: 24px;
    background: linear-gradient(128deg, #081f48 0%, #123b77 40%, #1d5eab 72%, #2f86cd 100%);
    box-shadow: 0 22px 40px -16px rgba(10, 42, 94, 0.6);
    color: #fff;
    animation: profRise 700ms 80ms var(--prof-ease) both;
  }

  /* lanyard slot */
  .fac-prof-hero::before {
    position: absolute;
    top: 10px;
    left: 50%;
    z-index: 2;
    width: 54px;
    height: 8px;
    border-radius: 8px;
    background: rgba(8, 31, 72, 0.55);
    box-shadow: inset 0 1px 2px rgba(0, 0, 0, 0.4);
    content: '';
    transform: translateX(-50%);
  }

  .fac-prof-hero-bg { position: absolute; inset: 0; z-index: -1; pointer-events: none; }

  .fac-prof-paper {
    position: absolute;
    inset: 0;
    background:
      linear-gradient(90deg, transparent 42px, rgba(255, 255, 255, 0.1) 42px, rgba(255, 255, 255, 0.1) 43px, transparent 43px),
      repeating-linear-gradient(180deg, transparent 0, transparent 29px, rgba(255, 255, 255, 0.06) 29px, rgba(255, 255, 255, 0.06) 30px);
    -webkit-mask-image: linear-gradient(100deg, #000 0%, rgba(0, 0, 0, 0.45) 55%, transparent 100%);
    mask-image: linear-gradient(100deg, #000 0%, rgba(0, 0, 0, 0.45) 55%, transparent 100%);
  }

  .fac-prof-blob {
    position: absolute;
    top: -70px;
    right: -40px;
    width: 220px;
    height: 220px;
    border-radius: 50%;
    background: rgba(116, 188, 255, 0.5);
    filter: blur(36px);
    animation: profDrift 14s ease-in-out infinite alternate;
  }

  .fac-prof-doodle { position: absolute; color: #fff; opacity: 0.22; }
  .fac-prof-doodle.is-cap { top: 18%; right: 8%; animation: profFloatA 6s ease-in-out infinite; }
  .fac-prof-doodle.is-book { bottom: 28%; right: 26%; color: var(--prof-gold); opacity: 0.35; rotate: 10deg; animation: profFloatB 7s 0.6s ease-in-out infinite; }

  .fac-prof-hero-main { display: flex; align-items: center; gap: 18px; }

  .fac-prof-avatar {
    position: relative;
    display: grid;
    width: 84px;
    height: 84px;
    flex: 0 0 84px;
    place-items: center;
    border: 3px solid var(--prof-gold);
    border-radius: 50%;
    background: rgba(255, 255, 255, 0.16);
    backdrop-filter: blur(10px);
    box-shadow: 0 0 0 5px rgba(242, 181, 68, 0.2), 0 10px 20px rgba(0, 0, 0, 0.25);
    color: #fff;
    font-family: 'Bebas Neue', sans-serif;
    font-size: 38px;
    letter-spacing: 2px;
    transition: transform 400ms var(--prof-ease), box-shadow 400ms ease;
    animation: profPop 700ms 200ms var(--prof-ease) both;
  }

  .fac-prof-avatar:hover { transform: scale(1.06) rotate(-4deg); box-shadow: 0 0 0 8px rgba(242, 181, 68, 0.3), 0 14px 26px rgba(0, 0, 0, 0.3); }

  .fac-prof-hero-copy { min-width: 0; flex: 1; }

  .fac-prof-kicker {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    margin-bottom: 6px;
    color: #c4e0ff;
    font-size: 10.5px;
    font-weight: 700;
    letter-spacing: 0.1em;
  }

  .fac-prof-kicker svg { color: var(--prof-gold); }

  .fac-prof-name {
    margin-bottom: 4px;
    overflow: hidden;
    color: #fff;
    font-family: 'Bebas Neue', sans-serif;
    font-size: 38px;
    font-weight: 400;
    letter-spacing: 1.5px;
    line-height: 1;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .fac-prof-email {
    overflow: hidden;
    color: rgba(255, 255, 255, 0.8);
    font-size: 12px;
    font-weight: 500;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .fac-prof-idstrip {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    padding: 12px 14px;
    border: 1px solid rgba(255, 255, 255, 0.2);
    border-radius: 14px;
    background: rgba(8, 31, 72, 0.4);
    backdrop-filter: blur(8px);
  }

  .fac-prof-idstrip span.label {
    display: block;
    color: rgba(255, 255, 255, 0.65);
    font-size: 9.5px;
    font-weight: 700;
    letter-spacing: 0.1em;
  }

  .fac-prof-idstrip strong {
    display: block;
    margin-top: 2px;
    font-family: 'Bebas Neue', sans-serif;
    font-size: 24px;
    font-weight: 400;
    letter-spacing: 2px;
    line-height: 1;
  }

  .fac-prof-role-chip {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    padding: 7px 14px;
    border-radius: 999px;
    background: var(--prof-gold);
    color: #3a2a00;
    font-size: 11px;
    font-weight: 800;
    letter-spacing: 0.08em;
    text-transform: uppercase;
    box-shadow: 0 6px 14px -6px rgba(242, 181, 68, 0.8);
  }

  /* ---------- Sections / cards ---------- */
  .fac-prof-grid { display: block; }

  .fac-prof-section { margin-bottom: 24px; animation: profRise 650ms var(--prof-ease) both; }
  .fac-prof-section.is-details { animation-delay: 200ms; }
  .fac-prof-section.is-settings { animation-delay: 280ms; }

  .fac-prof-section-title {
    display: flex;
    align-items: center;
    gap: 10px;
    margin: 0 0 12px 4px;
    color: var(--prof-ink);
    font-family: 'Bebas Neue', sans-serif;
    font-size: 26px;
    font-weight: 400;
    letter-spacing: 1.2px;
  }

  .fac-prof-section-title::after {
    flex: 1;
    height: 2px;
    border-radius: 2px;
    background: linear-gradient(90deg, var(--prof-border), transparent);
    content: '';
  }

  .fac-prof-card {
    margin-bottom: 20px;
    padding: 8px 20px;
    border: 1px solid var(--prof-border);
    border-radius: var(--prof-radius);
    background: var(--prof-surface);
    box-shadow: var(--prof-shadow-md);
  }

  .fac-prof-card.is-form { padding: 22px; }
  .fac-prof-section .fac-prof-card { margin-bottom: 0; }

  /* detail rows */
  .fac-prof-row {
    display: flex;
    align-items: center;
    gap: 12px;
    padding: 13px 0;
    border-top: 1px solid var(--prof-border);
    animation: profRise 500ms var(--prof-ease) both;
    animation-delay: calc(var(--i, 0) * 50ms + 260ms);
  }

  .fac-prof-row:first-child { border-top: 0; }

  .fac-prof-row-icon {
    display: grid;
    width: 34px;
    height: 34px;
    flex: 0 0 34px;
    place-items: center;
    border-radius: 10px;
    background: #e4efff;
    color: var(--prof-primary);
    transition: transform 300ms var(--prof-ease);
  }

  .fac-prof-row:hover .fac-prof-row-icon { transform: scale(1.1) rotate(-6deg); }

  .fac-prof-row-label { flex: 0 0 auto; color: var(--prof-muted); font-size: 12.5px; font-weight: 500; }

  .fac-prof-row-value {
    min-width: 0;
    flex: 1;
    color: var(--prof-ink);
    font-size: 13px;
    font-weight: 700;
    text-align: right;
    word-break: break-word;
  }

  .fac-prof-copy {
    display: grid;
    width: 30px;
    height: 30px;
    flex: 0 0 30px;
    place-items: center;
    padding: 0;
    border: 0;
    border-radius: 9px;
    background: transparent;
    color: var(--prof-faint);
    cursor: pointer;
    transition: background-color 180ms ease, color 180ms ease, transform 200ms var(--prof-ease);
  }

  .fac-prof-copy:hover { background: #e4efff; color: var(--prof-primary); transform: scale(1.1); }
  .fac-prof-copy:active { transform: scale(0.9); }

  .fac-prof-skeleton {
    display: inline-block;
    width: 90px;
    height: 14px;
    border-radius: 6px;
    background: linear-gradient(90deg, #e9f0f7 25%, #dbe6f1 50%, #e9f0f7 75%);
    background-size: 200% 100%;
    animation: profShimmer 1.5s infinite;
    vertical-align: middle;
  }

  /* settings buttons */
  .fac-prof-setting-btn {
    display: flex;
    align-items: center;
    gap: 14px;
    width: 100%;
    padding: 15px 0;
    border: 0;
    border-top: 1px solid var(--prof-border);
    background: transparent;
    color: inherit;
    text-align: left;
    cursor: pointer;
    transition: padding 260ms var(--prof-ease);
  }

  .fac-prof-setting-btn:first-child { border-top: 0; }
  .fac-prof-setting-btn:hover { padding-left: 6px; }

  .fac-prof-setting-icon {
    display: grid;
    width: 38px;
    height: 38px;
    flex: 0 0 38px;
    place-items: center;
    border-radius: 12px;
    background: #eef2f7;
    color: var(--prof-muted);
    transition: background-color 200ms ease, color 200ms ease, transform 300ms var(--prof-ease);
  }

  .fac-prof-setting-btn:hover .fac-prof-setting-icon { background: #e4efff; color: var(--prof-primary); transform: rotate(-8deg) scale(1.08); }

  .fac-prof-setting-text { flex: 1; }
  .fac-prof-setting-text strong { display: block; color: var(--prof-ink); font-size: 14px; font-weight: 700; transition: color 200ms ease; }
  .fac-prof-setting-text small { display: block; margin-top: 2px; color: var(--prof-faint); font-size: 11px; font-weight: 500; }
  .fac-prof-setting-btn:hover .fac-prof-setting-text strong { color: var(--prof-primary); }

  .fac-prof-chevron { color: #c3cfdd; transition: transform 260ms var(--prof-ease), color 200ms ease; }
  .fac-prof-setting-btn:hover .fac-prof-chevron { color: var(--prof-primary); transform: translateX(4px); }

  /* ---------- Buttons ---------- */
  .fac-prof-actions { display: flex; flex-direction: column; gap: 12px; margin-top: 8px; animation: profRise 650ms 360ms var(--prof-ease) both; }

  .fac-prof-btn-primary,
  .fac-prof-btn-secondary,
  .fac-prof-btn-danger {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 10px;
    width: 100%;
    margin-bottom: 12px;
    padding: 15px;
    border-radius: 14px;
    font-size: 14px;
    font-weight: 700;
    cursor: pointer;
    transition: transform 240ms var(--prof-ease), box-shadow 240ms ease, background-color 200ms ease, filter 160ms ease, opacity 160ms ease;
  }

  .fac-prof-actions .fac-prof-btn-primary,
  .fac-prof-actions .fac-prof-btn-danger { margin-bottom: 0; }

  .fac-prof-btn-primary {
    border: 0;
    background: linear-gradient(118deg, #123b77, #1d5eab);
    color: #fff;
    box-shadow: 0 10px 20px -8px rgba(18, 59, 119, 0.6);
  }

  .fac-prof-btn-primary:hover:not(:disabled) { transform: translateY(-2px); filter: brightness(1.1); box-shadow: 0 0 0 3px rgba(242, 181, 68, 0.5), 0 14px 24px -10px rgba(18, 59, 119, 0.65); }
  .fac-prof-btn-primary:active:not(:disabled) { transform: scale(0.97); }

  .fac-prof-btn-secondary { border: 1.5px solid var(--prof-border); background: #fff; color: var(--prof-ink); }
  .fac-prof-btn-secondary:hover:not(:disabled) { background: #f1f7ff; border-color: #a9c8ea; }
  .fac-prof-btn-secondary:active:not(:disabled) { transform: scale(0.97); }

  .fac-prof-btn-danger { border: 1px solid #fecaca; background: #fef2f2; color: var(--prof-danger); }
  .fac-prof-btn-danger:hover { background: #fee2e2; transform: translateY(-1px); }
  .fac-prof-btn-danger:active { transform: scale(0.97); }

  .fac-prof-btn-primary:disabled,
  .fac-prof-btn-secondary:disabled { opacity: 0.6; cursor: not-allowed; }

  .fac-prof-spinner {
    width: 16px;
    height: 16px;
    border: 2.5px solid rgba(255, 255, 255, 0.4);
    border-top-color: #fff;
    border-radius: 50%;
    animation: profSpin 700ms linear infinite;
  }

  /* ---------- Forms ---------- */
  .fac-prof-edit-head { display: flex; align-items: center; gap: 16px; margin-bottom: 22px; padding-bottom: 18px; border-bottom: 1px dashed var(--prof-border); }

  .fac-prof-edit-head .fac-prof-avatar {
    width: 64px;
    height: 64px;
    flex-basis: 64px;
    background: linear-gradient(135deg, #123b77, #2468b0);
    font-size: 28px;
    box-shadow: 0 0 0 4px rgba(242, 181, 68, 0.2), 0 8px 16px -6px rgba(18, 59, 119, 0.5);
    animation: none;
  }

  .fac-prof-edit-head strong { display: block; font-family: 'Bebas Neue', sans-serif; font-size: 24px; font-weight: 400; letter-spacing: 1px; }
  .fac-prof-edit-head small { display: block; margin-top: 2px; color: var(--prof-muted); font-size: 11.5px; font-weight: 500; }

  .fac-prof-field { display: block; margin-bottom: 16px; }

  .fac-prof-field > span {
    display: block;
    margin-bottom: 6px;
    color: #475569;
    font-size: 11px;
    font-weight: 700;
    letter-spacing: 0.05em;
    text-transform: uppercase;
  }

  .fac-prof-field > span i { color: var(--prof-danger); font-style: normal; }

  .fac-prof-input-wrap { position: relative; }

  .fac-prof-input-wrap > svg {
    position: absolute;
    top: 50%;
    left: 15px;
    color: var(--prof-faint);
    pointer-events: none;
    transform: translateY(-50%);
    transition: color 200ms ease;
  }

  .fac-prof-input-wrap:focus-within > svg { color: var(--prof-primary); }

  .fac-prof-input,
  .fac-prof-input-wrapper input {
    width: 100%;
    box-sizing: border-box;
    padding: 14px 16px;
    border: 1.5px solid var(--prof-border);
    border-radius: var(--prof-radius-sm);
    background: #f4f8fd;
    color: var(--prof-ink);
    font-size: 14px;
    font-weight: 500;
    transition: border-color 200ms ease, box-shadow 200ms ease, background-color 200ms ease;
  }

  .fac-prof-input-wrap .fac-prof-input { padding-left: 44px; }

  .fac-prof-input:focus,
  .fac-prof-input-wrapper input:focus {
    outline: none;
    border-color: var(--prof-primary);
    background: #fff;
    box-shadow: 0 0 0 4px rgba(37, 99, 235, 0.14);
  }

  .fac-prof-input.capitalize { text-transform: capitalize; }

  .fac-prof-alert {
    display: flex;
    align-items: flex-start;
    gap: 10px;
    margin-bottom: 16px;
    padding: 14px 16px;
    border-radius: var(--prof-radius-sm);
    font-size: 13px;
    font-weight: 500;
    line-height: 1.5;
    animation: profRise 350ms var(--prof-ease) both;
  }

  .fac-prof-alert.is-error { border: 1px solid #fecaca; border-left: 4px solid var(--prof-danger); background: #fef2f2; color: #991b1b; }

  /* password strength */
  .fac-prof-meter { display: grid; grid-template-columns: repeat(4, 1fr); gap: 5px; margin-top: 10px; }
  .fac-prof-meter span { height: 5px; border-radius: 5px; background: #e7eff8; transition: background-color 300ms ease, transform 300ms var(--prof-ease); }
  .fac-prof-meter span.is-on { transform: scaleY(1.3); }
  .fac-prof-meter.is-1 span.is-on { background: #ef4444; }
  .fac-prof-meter.is-2 span.is-on { background: #f59e0b; }
  .fac-prof-meter.is-3 span.is-on { background: #2563eb; }
  .fac-prof-meter.is-4 span.is-on { background: #059669; }

  .fac-prof-hint { margin-top: 8px; color: var(--prof-muted); font-size: 11.5px; font-weight: 600; animation: profRise 300ms var(--prof-ease) both; }
  .fac-prof-hint.is-good { color: #059669; }
  .fac-prof-hint.is-bad { color: var(--prof-danger); }

  /* ---------- Notification toggles ---------- */
  .fac-prof-summary {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-bottom: 14px;
    padding: 12px 16px;
    border: 1px solid var(--prof-border);
    border-radius: 14px;
    background: #fff;
    box-shadow: var(--prof-shadow-sm);
    font-size: 12px;
    font-weight: 700;
    color: var(--prof-muted);
  }

  .fac-prof-summary strong { color: var(--prof-ink); font-family: 'Bebas Neue', sans-serif; font-size: 26px; font-weight: 400; letter-spacing: 1px; }

  .fac-prof-setting-row {
    display: flex;
    align-items: center;
    gap: 14px;
    padding: 15px 0;
    border-top: 1px solid var(--prof-border);
    animation: profRise 500ms var(--prof-ease) both;
    animation-delay: calc(var(--i, 0) * 60ms + 150ms);
  }

  .fac-prof-setting-row:first-child { border-top: 0; }

  .fac-prof-setting-label { display: block; color: var(--prof-ink); font-size: 14px; font-weight: 700; }
  .fac-prof-setting-desc { display: block; margin-top: 2px; color: var(--prof-faint); font-size: 11px; font-weight: 500; }
  .fac-prof-setting-row .fac-prof-setting-text { flex: 1; }

  .fac-prof-toggle {
    position: relative;
    width: 52px;
    height: 30px;
    flex: 0 0 52px;
    padding: 0;
    border: 0;
    border-radius: 15px;
    background: #cbd7e5;
    cursor: pointer;
    transition: background-color 300ms ease;
  }

  .fac-prof-toggle.is-active { background: var(--prof-primary); }

  .fac-prof-toggle-thumb {
    position: absolute;
    top: 3px;
    left: 3px;
    width: 24px;
    height: 24px;
    border-radius: 50%;
    background: #fff;
    box-shadow: 0 2px 5px rgba(0, 0, 0, 0.25);
    transition: transform 320ms var(--prof-ease);
  }

  .fac-prof-toggle.is-active .fac-prof-toggle-thumb { transform: translateX(22px); }
  .fac-prof-toggle:active .fac-prof-toggle-thumb { width: 28px; }
  .fac-prof-toggle.is-active:active .fac-prof-toggle-thumb { transform: translateX(18px); }

  /* ---------- Toast ---------- */
  .fac-prof-toast {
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
    animation: profToast 450ms var(--prof-ease) both;
  }

  .fac-prof-toast-icon { display: grid; width: 24px; height: 24px; place-items: center; border-radius: 50%; background: var(--prof-gold); color: #3a2a00; }

  .fac-prof-page button:focus-visible { outline: 3px solid rgba(37, 99, 235, 0.45); outline-offset: 2px; }

  /* ---------- Keyframes ---------- */
  @keyframes profFade { from { opacity: 0; } to { opacity: 1; } }
  @keyframes profRise { from { opacity: 0; transform: translateY(16px); } to { opacity: 1; transform: translateY(0); } }
  @keyframes profPop { from { opacity: 0; transform: scale(0.6); } to { opacity: 1; transform: scale(1); } }
  @keyframes profToast { from { opacity: 0; transform: translate(-50%, -22px); } to { opacity: 1; transform: translate(-50%, 0); } }
  @keyframes profDrift { to { transform: translate(-40px, 36px) scale(1.15); } }
  @keyframes profFloatA { 0%, 100% { translate: 0 0; } 50% { translate: 0 -9px; } }
  @keyframes profFloatB { 0%, 100% { translate: 0 0; } 50% { translate: 6px -7px; } }
  @keyframes profSpin { to { transform: rotate(360deg); } }
  @keyframes profShimmer { 0% { background-position: 200% 0; } 100% { background-position: -200% 0; } }

  /* ---------- Responsive ---------- */
  @media (max-width: 420px) {
    .fac-prof-avatar { width: 72px; height: 72px; flex-basis: 72px; font-size: 32px; }
    .fac-prof-name { font-size: 32px; }
    .fac-prof-row-label { display: none; }
    .fac-prof-row-value { text-align: left; }
  }

  @media (min-width: 820px) {
    .fac-prof-page { padding: 24px 28px 0; }
    .fac-prof-shell { max-width: 960px; }
    .fac-prof-grid { display: grid; grid-template-columns: 1.15fr 1fr; gap: 24px; align-items: start; }
    .fac-prof-hero { padding: 34px 32px 20px; }
    .fac-prof-name { font-size: 46px; }
    .fac-prof-avatar { width: 96px; height: 96px; flex-basis: 96px; font-size: 44px; }
    .fac-prof-row-label { display: block; }
  }

  @media (prefers-reduced-motion: reduce) {
    .fac-prof-page *,
    .fac-prof-page *::before,
    .fac-prof-page *::after,
    .fac-prof-toast {
      animation-duration: 0.01ms !important;
      animation-iteration-count: 1 !important;
      animation-delay: 0ms !important;
      transition-duration: 0.01ms !important;
    }
  }
`;

/* =====================================================
   Small reusable pieces
   ===================================================== */
const ICONS = {
  arrowLeft: <path d="M19 12H5M12 5l-7 7 7 7" />,
  chevronRight: <path d="m9 18 6-6-6-6" />,
  user: <><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" /><circle cx="12" cy="7" r="4" /></>,
  mail: <><rect x="2" y="4" width="20" height="16" rx="2" /><path d="m22 7-10 6L2 7" /></>,
  phone: <path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 1.9.7 2.8a2 2 0 0 1-.5 2.1L8 9.9a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.8.7a2 2 0 0 1 1.7 2z" />,
  id: <><rect x="2" y="5" width="20" height="14" rx="2" /><circle cx="8" cy="12" r="2.2" /><path d="M13 10h5M13 14h4" /></>,
  at: <><circle cx="12" cy="12" r="4" /><path d="M16 8v5a3 3 0 0 0 6 0v-1a10 10 0 1 0-4 8" /></>,
  shield: <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />,
  bell: <><path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9" /><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0" /></>,
  lock: <><rect x="3" y="11" width="18" height="11" rx="2" /><path d="M7 11V7a5 5 0 0 1 10 0v4" /></>,
  copy: <><rect x="9" y="9" width="13" height="13" rx="2" /><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" /></>,
  check: <path d="M20 6 9 17l-5-5" />,
  cap: <><path d="M22 10 12 5 2 10l10 5z" /><path d="M6 12v5c3 2 9 2 12 0v-5" /><path d="M22 10v6" /></>,
  book: <><path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z" /><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z" /></>,
  pencil: <><path d="M12 20h9" /><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z" /></>,
  logout: <><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" /><path d="m16 17 5-5-5-5M21 12H9" /></>,
  megaphone: <><path d="m3 11 18-5v12L3 14v-3z" /><path d="M11.6 16.8a3 3 0 1 1-5.8-1.6" /></>,
  clipboard: <><rect x="8" y="2" width="8" height="4" rx="1" /><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2" /><path d="m9 14 2 2 4-4" /></>,
  inbox: <><path d="M22 12h-6l-2 3h-4l-2-3H2" /><path d="M5.45 5.11 2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11z" /></>,
  alert: <><circle cx="12" cy="12" r="10" /><path d="M12 8v4M12 16h.01" /></>,
};

function Icon({ name, size = 18, strokeWidth = 2, className = '' }) {
  return (
    <svg className={className} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {ICONS[name]}
    </svg>
  );
}

function TopBar({ title, onBack }) {
  return (
    <div className="fac-prof-topbar">
      <button type="button" className="fac-prof-icon-btn" onClick={onBack} aria-label="Go back">
        <Icon name="arrowLeft" size={22} strokeWidth={2.5} />
      </button>
      <h1 className="fac-prof-header-title">{title}</h1>
    </div>
  );
}

const NOTIF_META = {
  'Class announcements': { icon: 'megaphone', desc: 'Updates posted to your classes' },
  'Grade sync reminders': { icon: 'clipboard', desc: 'Reminders to sync pending grades' },
  'Student submissions': { icon: 'inbox', desc: 'Alerts when students submit work' },
  'System alerts': { icon: 'alert', desc: 'Maintenance and account notices' },
};

function passwordChecks(value) {
  return [
    value.length >= 8,
    /[a-z]/.test(value) && /[A-Z]/.test(value),
    /\d/.test(value),
    /[^A-Za-z0-9]/.test(value),
  ];
}


export default function FacultyProfile() {
  const navigate = useNavigate();
  const confirm = useConfirm();

  const [firstName, setFirstName] = useState('');
  const [lastName,  setLastName]  = useState('');
  const [email,     setEmail]     = useState('');
  const [username,  setUsername]  = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [accountId, setAccountId] = useState('');
  const [role, setRole] = useState('Faculty');
  const [profileLoading, setProfileLoading] = useState(true);
  const initials = [firstName, lastName].map(name => name.trim().charAt(0)).join('').toUpperCase() || 'F';

  const [view, setView] = useState('profile'); // 'profile' | 'edit' | 'notifications' | 'password'
  const [toast, setToast] = useState('');
  const [profileError, setProfileError] = useState('');
  const [profileSaving, setProfileSaving] = useState(false);
  const editBaseline = useRef(null);
  const toastTimer = useRef(null);

  const [notifPrefs, setNotifPrefs] = useState({
    'Class announcements': true,
    'Grade sync reminders': true,
    'Student submissions':  false,
    'System alerts':        true,
  });
  const [notifBaseline, setNotifBaseline] = useState(notifPrefs);
  const [passwordFields, setPasswordFields] = useState({ current: '', next: '', confirm: '' });

  useEffect(() => {
    if (view === 'edit') return undefined;
    let active = true;
    let refreshing = false;
    const syncProfile = async () => {
      if (refreshing) return;
      refreshing = true;
      try {
        const account = await getMyProfile();
        if (!active) return;
        setFirstName(account.firstName);
        setLastName(account.lastName);
        setEmail(account.email);
        setUsername(account.username);
        setPhoneNumber(account.phoneNumber || '');
        setAccountId(String(account.id));
        setRole(account.role || 'Faculty');
        localStorage.setItem('firstName', account.firstName);
        localStorage.setItem('lastName', account.lastName);
        localStorage.setItem('email', account.email);
        localStorage.setItem('username', account.username);
        localStorage.setItem('phoneNumber', account.phoneNumber || '');
        localStorage.setItem('role', account.role || 'Faculty');
        localStorage.setItem('name', `${account.firstName} ${account.lastName}`.trim());
        setProfileError('');
      } catch (error) {
        if (active) setProfileError(error.message);
      } finally {
        refreshing = false;
        if (active) setProfileLoading(false);
      }
    };

    syncProfile();
    const intervalId = window.setInterval(syncProfile, 30000);
    window.addEventListener('focus', syncProfile);
    return () => {
      active = false;
      window.clearInterval(intervalId);
      window.removeEventListener('focus', syncProfile);
    };
  }, [view]);

  useEffect(() => () => window.clearTimeout(toastTimer.current), []);

  function showToast(msg) {
    window.clearTimeout(toastTimer.current);
    setToast(msg);
    toastTimer.current = window.setTimeout(() => setToast(''), 2500);
  }

  async function copyValue(label, value) {
    if (!value) return;
    try {
      await navigator.clipboard.writeText(value);
      showToast(`${label} copied.`);
    } catch {
      showToast('Copy is not available in this browser.');
    }
  }

  function openEditProfile() {
    editBaseline.current = { firstName, lastName, username, email, phoneNumber };
    setProfileError('');
    setView('edit');
  }

  async function cancelEditProfile() {
    const baseline = editBaseline.current;
    const isDirty = !baseline
      || firstName !== baseline.firstName
      || lastName !== baseline.lastName
      || username !== baseline.username
      || email !== baseline.email
      || phoneNumber !== baseline.phoneNumber;
    if (!await confirmDiscardChanges(isDirty, confirm)) return;
    if (baseline) {
      setFirstName(baseline.firstName);
      setLastName(baseline.lastName);
      setUsername(baseline.username);
      setEmail(baseline.email);
      setPhoneNumber(baseline.phoneNumber);
    }
    setView('profile');
  }

  async function saveProfile() {
    if (!firstName.trim() || !lastName.trim() || !username.trim() || !email.trim()) {
      setProfileError('First name, last name, username, and email are required.');
      return;
    }

    const confirmed = await confirm({
      title: 'Save profile changes?',
      message: 'Save these changes to your profile?',
      confirmLabel: 'Save changes',
    });
    if (!confirmed) return;

    setProfileSaving(true);
    setProfileError('');
    try {
      const account = await updateMyProfile({
        firstName: firstName.trim(),
        lastName: lastName.trim(),
        username: username.trim(),
        email: email.trim(),
        phoneNumber: phoneNumber.trim(),
      });
      setFirstName(account.firstName);
      setLastName(account.lastName);
      setEmail(account.email);
      setUsername(account.username);
      setPhoneNumber(account.phoneNumber || '');
      setAccountId(String(account.id));
      setRole(account.role || 'Faculty');
      localStorage.setItem('firstName', account.firstName);
      localStorage.setItem('lastName', account.lastName);
      localStorage.setItem('name', `${account.firstName} ${account.lastName}`.trim());
      localStorage.setItem('email', account.email);
      localStorage.setItem('username', account.username);
      localStorage.setItem('phoneNumber', account.phoneNumber || '');
      localStorage.setItem('role', account.role || 'Faculty');
      setView('profile');
      showToast('Profile updated successfully.');
    } catch (error) {
      setProfileError(error.message);
    } finally {
      setProfileSaving(false);
    }
  }

  function openNotifications() {
    setNotifBaseline({ ...notifPrefs });
    setView('notifications');
  }

  async function closeNotifications() {
    const isDirty = Object.keys(notifBaseline).some(key => notifPrefs[key] !== notifBaseline[key]);
    if (!await confirmDiscardChanges(isDirty, confirm)) return;
    setNotifPrefs({ ...notifBaseline });
    setView('profile');
  }

  function saveNotifications() {
    setNotifBaseline({ ...notifPrefs });
    setView('profile');
    showToast('Notification preferences saved.');
  }

  function openPasswordForm() {
    setPasswordFields({ current: '', next: '', confirm: '' });
    setView('password');
  }

  async function closePasswordForm() {
    const isDirty = Object.values(passwordFields).some(Boolean);
    if (!await confirmDiscardChanges(isDirty, confirm)) return;
    setPasswordFields({ current: '', next: '', confirm: '' });
    setView('profile');
  }

  function savePasswordForm() {
    setPasswordFields({ current: '', next: '', confirm: '' });
    setView('profile');
    showToast('Password changed successfully.');
  }

  async function handleLogout() {
    const confirmed = await confirm({
      title: 'Log out?',
      message: 'Are you sure you want to log out of your account?',
      confirmLabel: 'Log out',
      confirmVariant: 'danger',
    });
    if (!confirmed) return;
    clearSessionPreservingNotifications();
    navigate('/login');
  }


  if (view === 'edit') {
    const fields = [
      { label: 'First name', val: firstName, set: setFirstName, placeholder: 'e.g. Gabriel', isName: true, icon: 'user', required: true },
      { label: 'Last name', val: lastName, set: setLastName, placeholder: 'e.g. Santos', isName: true, icon: 'user', required: true },
      { label: 'Username', val: username, set: setUsername, placeholder: 'e.g. gabriel.santos', icon: 'at', required: true },
      { label: 'Email', val: email, set: setEmail, placeholder: 'e.g. gabriel@academic.edu', type: 'email', icon: 'mail', required: true },
      { label: 'Contact number', val: phoneNumber, set: setPhoneNumber, placeholder: 'e.g. +63 917 000 0000', type: 'tel', icon: 'phone' },
    ];

    return (
      <PhoneShell nav={<FacultyBottomNav />}>
        <style>{PROFILE_CSS}</style>

        <div className="fac-prof-page">
          <div className="fac-prof-shell">
            <TopBar title="Edit Profile" onBack={cancelEditProfile} />

            <div className="fac-prof-card is-form">
              <div className="fac-prof-edit-head">
                <div className="fac-prof-avatar" aria-hidden="true">{initials}</div>
                <div>
                  <strong>{`${firstName} ${lastName}`.trim() || 'Your name'}</strong>
                  <small>Update how you appear to students and colleagues.</small>
                </div>
              </div>

              {fields.map((f) => (
                <label key={f.label} className="fac-prof-field">
                  <span>{f.label} {f.required && <i>*</i>}</span>
                  <div className="fac-prof-input-wrap">
                    <Icon name={f.icon} size={17} />
                    <input
                      className={`fac-prof-input${f.isName ? ' capitalize' : ''}`}
                      type={f.type || 'text'}
                      value={f.val}
                      placeholder={f.placeholder}
                      onChange={e => f.set(e.target.value)}
                    />
                  </div>
                </label>
              ))}
            </div>

            {profileError && (
              <div role="alert" className="fac-prof-alert is-error">
                <Icon name="alert" size={18} /> <span>{profileError}</span>
              </div>
            )}

            <button type="button" className="fac-prof-btn-primary" onClick={saveProfile} disabled={profileSaving}>
              {profileSaving ? <><span className="fac-prof-spinner" /> Saving...</> : <><Icon name="check" size={17} strokeWidth={2.6} /> Save Changes</>}
            </button>
            <button type="button" className="fac-prof-btn-secondary" onClick={cancelEditProfile} disabled={profileSaving}>
              Cancel
            </button>
            <div style={{ height: '24px' }} />
          </div>
        </div>
      </PhoneShell>
    );
  }

  // ==========================================
  // NOTIFICATIONS VIEW
  // ==========================================
  if (view === 'notifications') {
    const enabledCount = Object.values(notifPrefs).filter(Boolean).length;
    const totalCount = Object.keys(notifPrefs).length;

    return (
      <PhoneShell nav={<FacultyBottomNav />}>
        <style>{PROFILE_CSS}</style>

        <div className="fac-prof-page">
          <div className="fac-prof-shell">
            <TopBar title="Notifications" onBack={closeNotifications} />

            <div className="fac-prof-summary" role="status">
              <span>Alerts turned on</span>
              <strong>{enabledCount} / {totalCount}</strong>
            </div>

            <div className="fac-prof-card" style={{ marginBottom: 24 }}>
              {Object.entries(notifPrefs).map(([label, on], i) => {
                const meta = NOTIF_META[label];
                return (
                  <div key={label} className="fac-prof-setting-row" style={{ '--i': i }}>
                    <span className="fac-prof-setting-icon"><Icon name={meta ? meta.icon : 'bell'} size={18} /></span>
                    <span className="fac-prof-setting-text">
                      <span className="fac-prof-setting-label">{label}</span>
                      {meta && <span className="fac-prof-setting-desc">{meta.desc}</span>}
                    </span>
                    <button
                      type="button"
                      role="switch"
                      aria-checked={on}
                      onClick={() => setNotifPrefs(p => ({ ...p, [label]: !p[label] }))}
                      className={`fac-prof-toggle${on ? ' is-active' : ''}`}
                      aria-label={`Toggle ${label}`}
                    >
                      <span className="fac-prof-toggle-thumb" />
                    </button>
                  </div>
                );
              })}
            </div>

            <button type="button" className="fac-prof-btn-primary" onClick={saveNotifications}>
              <Icon name="check" size={17} strokeWidth={2.6} /> Save Preferences
            </button>
            <div style={{ height: '24px' }} />
          </div>
        </div>
      </PhoneShell>
    );
  }

  // ==========================================
  // PASSWORD VIEW
  // ==========================================
  if (view === 'password') {
    const checks = passwordChecks(passwordFields.next);
    const score = checks.filter(Boolean).length;
    const strengthLabel = ['', 'Weak', 'Fair', 'Good', 'Strong'][score];
    const showMatch = passwordFields.confirm.length > 0;
    const matches = passwordFields.confirm === passwordFields.next;

    return (
      <PhoneShell nav={<FacultyBottomNav />}>
        <style>{PROFILE_CSS}</style>

        <div className="fac-prof-page">
          <div className="fac-prof-shell">
            <TopBar title="Change Password" onBack={closePasswordForm} />

            <div className="fac-prof-card is-form">
              {[
                { label: 'Current password', key: 'current' },
                { label: 'New password', key: 'next' },
                { label: 'Confirm new password', key: 'confirm' },
              ].map((field) => (
                <label key={field.key} className="fac-prof-field">
                  <span>{field.label}</span>
                  <div className="fac-prof-input-wrapper">
                    <PasswordInput
                      placeholder="••••••••••••"
                      value={passwordFields[field.key]}
                      onChange={event => setPasswordFields(current => ({ ...current, [field.key]: event.target.value }))}
                    />
                  </div>

                  {field.key === 'next' && passwordFields.next && (
                    <>
                      <div className={`fac-prof-meter is-${score}`} aria-hidden="true">
                        {[0, 1, 2, 3].map(i => <span key={i} className={i < score ? 'is-on' : ''} />)}
                      </div>
                      <p className={`fac-prof-hint${score >= 3 ? ' is-good' : ''}`}>
                        {strengthLabel} · use 8+ characters, mixed case, a number and a symbol
                      </p>
                    </>
                  )}

                  {field.key === 'confirm' && showMatch && (
                    <p className={`fac-prof-hint ${matches ? 'is-good' : 'is-bad'}`} role="status">
                      {matches ? 'Passwords match' : 'Passwords do not match yet'}
                    </p>
                  )}
                </label>
              ))}
            </div>

            <button type="button" className="fac-prof-btn-primary" onClick={savePasswordForm}>
              <Icon name="lock" size={17} /> Update Password
            </button>
            <button type="button" className="fac-prof-btn-secondary" onClick={closePasswordForm}>Cancel</button>
            <div style={{ height: '24px' }} />
          </div>
        </div>
      </PhoneShell>
    );
  }

  // ==========================================
  // MAIN PROFILE VIEW
  // ==========================================
  const loadingValue = <span className="fac-prof-skeleton" />;
  const detailRows = [
    { icon: 'id', label: 'Account ID', value: accountId || '—', copy: !!accountId },
    { icon: 'user', label: 'First name', value: firstName || '—' },
    { icon: 'user', label: 'Last name', value: lastName || '—' },
    { icon: 'at', label: 'Username', value: username || '—', copy: !!username },
    { icon: 'phone', label: 'Contact', value: phoneNumber || '—', copy: !!phoneNumber },
    { icon: 'mail', label: 'Email', value: email || '—', copy: !!email },
    { icon: 'shield', label: 'Role', value: role },
  ];

  return (
    <PhoneShell nav={<FacultyBottomNav />}>
      <style>{PROFILE_CSS}</style>

      <div className="fac-prof-page">
        {toast !== '' && (
          <div className="fac-prof-toast" role="status">
            <span className="fac-prof-toast-icon"><Icon name="check" size={14} strokeWidth={3} /></span>
            {toast}
          </div>
        )}

        <div className="fac-prof-shell">
          <TopBar title="My Profile" onBack={() => navigate(-1)} />

          <div className="fac-prof-hero">
            <div className="fac-prof-hero-bg" aria-hidden="true">
              <span className="fac-prof-paper" />
              <span className="fac-prof-blob" />
              <Icon name="cap" size={44} strokeWidth={1.6} className="fac-prof-doodle is-cap" />
              <Icon name="book" size={32} strokeWidth={1.6} className="fac-prof-doodle is-book" />
            </div>

            <div className="fac-prof-hero-main">
              <div className="fac-prof-avatar">
                <span>{initials}</span>
              </div>
              <div className="fac-prof-hero-copy">
                <p className="fac-prof-kicker"><Icon name="cap" size={14} /> FACULTY WORKSPACE</p>
                <h2 className="fac-prof-name">{`${firstName} ${lastName}`.trim() || (profileLoading ? 'Loading...' : 'Faculty')}</h2>
                <p className="fac-prof-email">{profileLoading ? 'Fetching...' : email || 'Email not available'}</p>
              </div>
            </div>

            <div className="fac-prof-idstrip">
              <div>
                <span className="label">ACCOUNT ID</span>
                <strong>{profileLoading ? '···' : accountId || '—'}</strong>
              </div>
              <span className="fac-prof-role-chip"><Icon name="shield" size={13} strokeWidth={2.4} /> {role}</span>
            </div>
          </div>

          {profileError && (
            <div role="alert" className="fac-prof-alert is-error">
              <Icon name="alert" size={18} /> <span>{profileError}</span>
            </div>
          )}

          <div className="fac-prof-grid">
            <div className="fac-prof-section is-details">
              <h3 className="fac-prof-section-title">Faculty Details</h3>
              <div className="fac-prof-card">
                {detailRows.map((row, i) => (
                  <div className="fac-prof-row" key={row.label} style={{ '--i': i }}>
                    <span className="fac-prof-row-icon"><Icon name={row.icon} size={17} /></span>
                    <span className="fac-prof-row-label">{row.label}</span>
                    <span className="fac-prof-row-value">{profileLoading ? loadingValue : row.value}</span>
                    {row.copy && !profileLoading && (
                      <button type="button" className="fac-prof-copy" onClick={() => copyValue(row.label, row.value)} aria-label={`Copy ${row.label}`}>
                        <Icon name="copy" size={15} />
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>

            <div>
              <div className="fac-prof-section is-settings">
                <h3 className="fac-prof-section-title">Account Settings</h3>
                <div className="fac-prof-card">
                  <button type="button" className="fac-prof-setting-btn" onClick={openNotifications}>
                    <span className="fac-prof-setting-icon"><Icon name="bell" size={18} /></span>
                    <span className="fac-prof-setting-text">
                      <strong>Notification Settings</strong>
                      <small>{Object.values(notifPrefs).filter(Boolean).length} of {Object.keys(notifPrefs).length} alerts on</small>
                    </span>
                    <Icon name="chevronRight" size={17} strokeWidth={2.5} className="fac-prof-chevron" />
                  </button>

                  <button type="button" className="fac-prof-setting-btn" onClick={openPasswordForm}>
                    <span className="fac-prof-setting-icon"><Icon name="lock" size={18} /></span>
                    <span className="fac-prof-setting-text">
                      <strong>Change Password</strong>
                      <small>Keep your account secure</small>
                    </span>
                    <Icon name="chevronRight" size={17} strokeWidth={2.5} className="fac-prof-chevron" />
                  </button>
                </div>
              </div>

              <div className="fac-prof-actions">
                <button type="button" className="fac-prof-btn-primary" onClick={openEditProfile}>
                  <Icon name="pencil" size={17} /> Edit Profile
                </button>
                <button type="button" className="fac-prof-btn-danger" onClick={handleLogout}>
                  <Icon name="logout" size={17} /> Log Out
                </button>
              </div>
            </div>
          </div>

          <div style={{ height: '24px' }} />
        </div>
      </div>
    </PhoneShell>
  );
}