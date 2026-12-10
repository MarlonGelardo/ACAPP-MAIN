import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import PhoneShell from '../../components/PhoneShell';
import AdminBottomNav from '../../components/AdminBottomNav';
import { getAllUsers, getMyProfile, getUserActivity } from '../../services/authService';
import { getPendingSubjects } from '../../services/subjectService';
import { formatDisplayName } from '../../utils/displayName';
import DashboardNotifications from '../../components/DashboardNotifications';

/* =====================================================
   Styles (kept inside this file)
   ===================================================== */
const ADMIN_DASH_CSS = `
@import url('https://fonts.googleapis.com/css2?family=Bebas+Neue&family=Montserrat:wght@400;500;600;700;800&display=swap');

/* =====================================================
   ACAPP · Admin Dashboard
   Same navy / royal / sky + gold system as the Faculty pages
   ===================================================== */
.adm-dash-page {
  --ad-display: 'Bebas Neue', 'Oswald', Impact, sans-serif;
  --ad-text: 'Montserrat', system-ui, -apple-system, 'Segoe UI', sans-serif;
  --ad-ink: #0c2347;
  --ad-muted: #5b6b80;
  --ad-faint: #94a3b8;
  --ad-line: #dbe7f3;
  --ad-surface: #ffffff;
  --ad-blue: #2563eb;
  --ad-gold: #f2b544;
  --ad-radius: 16px;
  --ad-shadow-sm: 0 1px 3px rgba(15, 35, 71, 0.05), 0 1px 2px rgba(15, 35, 71, 0.03);
  --ad-shadow-md: 0 12px 24px -10px rgba(15, 35, 71, 0.16);
  --ad-ease: cubic-bezier(0.16, 1, 0.3, 1);

  position: relative;
  min-height: 100%;
  padding: 16px 16px 0;
  font-family: var(--ad-text);
  color: var(--ad-ink);
  background:
    radial-gradient(circle at 96% 2%, rgba(116, 188, 255, 0.22), transparent 24%),
    radial-gradient(circle at 0% 40%, rgba(29, 94, 171, 0.06), transparent 28%),
    linear-gradient(180deg, #eaf5ff 0%, #f5f9fd 40%, #edf6fa 100%);
}

.adm-dash-shell { max-width: none; margin: 0 auto; }

.adm-dash-page h1,
.adm-dash-page h2,
.adm-dash-page p { margin: 0; }

.adm-dash-page button { font-family: inherit; }

.adm-dash-block-title {
  color: var(--ad-ink);
  font-family: var(--ad-display);
  font-size: 26px;
  font-weight: 400;
  letter-spacing: 0.04em;
  line-height: 1;
}

/* =====================================================
   Hero
   ===================================================== */
.adm-dash-hero {
  position: relative;
  z-index: 20;
  margin-bottom: 18px;
  padding: 20px 22px 24px;
  border-radius: 24px;
  background: linear-gradient(128deg, #081f48 0%, #123b77 38%, #1d5eab 70%, #2f86cd 100%);
  box-shadow: 0 22px 40px -16px rgba(10, 42, 94, 0.6);
  animation: ad-rise 700ms var(--ad-ease) backwards;
}

.adm-dash-hero-bg {
  position: absolute;
  inset: 0;
  z-index: 0;
  overflow: hidden;
  border-radius: inherit;
  pointer-events: none;
}

.adm-dash-paper {
  position: absolute;
  inset: 0;
  background:
    linear-gradient(90deg, transparent 42px, rgba(255, 255, 255, 0.1) 42px, rgba(255, 255, 255, 0.1) 43px, transparent 43px),
    repeating-linear-gradient(180deg, transparent 0, transparent 29px, rgba(255, 255, 255, 0.06) 29px, rgba(255, 255, 255, 0.06) 30px);
  -webkit-mask-image: linear-gradient(100deg, #000 0%, rgba(0, 0, 0, 0.5) 50%, transparent 100%);
  mask-image: linear-gradient(100deg, #000 0%, rgba(0, 0, 0, 0.5) 50%, transparent 100%);
}

.adm-dash-blob { position: absolute; border-radius: 50%; filter: blur(36px); will-change: transform; }
.adm-dash-blob.is-a { top: -70px; right: -40px; width: 220px; height: 220px; background: rgba(116, 188, 255, 0.5); animation: ad-drift-a 14s ease-in-out infinite alternate; }
.adm-dash-blob.is-b { bottom: -90px; left: 20%; width: 200px; height: 200px; background: rgba(242, 181, 68, 0.2); animation: ad-drift-b 17s ease-in-out infinite alternate; }

.adm-dash-campus { position: absolute; right: 18px; bottom: 0; width: min(300px, 52%); height: auto; opacity: 0.2; }

.adm-dash-campus path,
.adm-dash-campus circle {
  stroke: #fff;
  stroke-width: 2.2;
  stroke-linecap: round;
  stroke-linejoin: round;
  stroke-dasharray: 1;
  stroke-dashoffset: 1;
  animation: ad-draw 1.6s var(--d, 0ms) var(--ad-ease) forwards;
}

.adm-dash-campus .is-column { stroke-width: 7; }

.adm-dash-float { position: absolute; color: #fff; opacity: 0.26; }
.adm-dash-float.is-shield { top: 16%; right: 34%; animation: ad-float-a 6s ease-in-out infinite; }
.adm-dash-float.is-cap { top: 54%; right: 46%; rotate: -12deg; animation: ad-float-b 7s 0.8s ease-in-out infinite; }
.adm-dash-float.is-lock { top: 30%; right: 8%; color: var(--ad-gold); opacity: 0.5; rotate: 8deg; animation: ad-float-b 6.5s 0.3s ease-in-out infinite; }

.adm-dash-hero-inner { position: relative; z-index: 1; display: flex; flex-direction: column; gap: 18px; }

.adm-dash-hero-top { display: flex; align-items: center; justify-content: space-between; gap: 12px; }

.adm-dash-badge {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 6px 12px 6px 10px;
  border: 1px solid rgba(255, 255, 255, 0.22);
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.12);
  backdrop-filter: blur(8px);
  color: #d4e8ff;
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  animation: ad-rise 700ms 100ms var(--ad-ease) both;
}

.adm-dash-badge svg { color: var(--ad-gold); }

.adm-dash-live-pill {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  padding: 7px 12px;
  border: 1px solid rgba(255, 255, 255, 0.24);
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.14);
  backdrop-filter: blur(8px);
  color: #fff;
  font-size: 11px;
  font-weight: 700;
  cursor: pointer;
  transition: background-color 180ms ease, transform 180ms ease;
}

.adm-dash-live-pill:hover { background: rgba(255, 255, 255, 0.26); }
.adm-dash-live-pill:active { transform: scale(0.96); }

.adm-dash-refresh-icon { transition: transform 500ms var(--ad-ease); }
.adm-dash-live-pill:hover .adm-dash-refresh-icon { transform: rotate(120deg); }
.adm-dash-live-pill.is-refreshing .adm-dash-refresh-icon { animation: ad-spin 800ms linear infinite; }

.adm-dash-hero-status { position: relative; z-index: 5; display: flex; align-items: center; gap: 9px; }
.adm-dash-notification-wrap { display: grid; width: 42px; height: 42px; place-items: center; border: 1px solid rgba(255, 255, 255, 0.24); border-radius: 12px; background: rgba(255, 255, 255, 0.14); backdrop-filter: blur(8px); }
.adm-dash-notification-wrap .dashboard-notification-button { width: 40px !important; height: 40px !important; }
.adm-dash-notification-wrap .dashboard-notification-button svg { stroke: #fff !important; }

.adm-dash-pulse-dot { width: 7px; height: 7px; border-radius: 50%; background: #34d399; animation: ad-pulse 2s infinite; }

.adm-dash-hero-body { display: flex; flex-direction: column; gap: 18px; }

.adm-dash-title {
  color: #fff;
  font-family: var(--ad-display);
  font-size: clamp(50px, 14vw, 80px);
  font-weight: 400;
  letter-spacing: 0.025em;
  line-height: 0.9;
  animation: ad-rise 800ms 120ms var(--ad-ease) both;
}

.adm-dash-greeting { margin-top: 12px !important; color: rgba(255, 255, 255, 0.88); font-size: 15px; font-weight: 500; animation: ad-rise 800ms 220ms var(--ad-ease) both; }
.adm-dash-greeting strong { color: #fff; font-weight: 800; }
.adm-dash-tagline { margin-top: 6px !important; color: rgba(255, 255, 255, 0.7); font-size: 12.5px; font-weight: 500; animation: ad-rise 800ms 300ms var(--ad-ease) both; }

.adm-dash-hero-side { display: flex; flex-direction: column; gap: 12px; animation: ad-rise 800ms 380ms var(--ad-ease) both; }

.adm-dash-date {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  align-self: flex-start;
  padding: 7px 12px;
  border-radius: 999px;
  background: rgba(8, 31, 72, 0.4);
  color: rgba(255, 255, 255, 0.9);
  font-size: 12px;
  font-weight: 600;
}

.adm-dash-date svg { color: var(--ad-gold); }

.adm-dash-primary-action {
  position: relative;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
  min-height: 52px;
  padding: 0 24px 0 14px;
  overflow: hidden;
  border: 0;
  border-radius: 16px;
  background: #fff;
  color: #123b77;
  font-size: 14px;
  font-weight: 800;
  cursor: pointer;
  box-shadow: 0 10px 22px rgba(0, 0, 0, 0.25), 0 0 0 3px rgba(242, 181, 68, 0);
  transition: transform 220ms var(--ad-ease), box-shadow 220ms ease;
}

.adm-dash-primary-action::after {
  position: absolute;
  inset: 0;
  background: linear-gradient(105deg, transparent 35%, rgba(116, 188, 255, 0.45) 50%, transparent 65%);
  content: '';
  transform: translateX(-120%);
  animation: ad-sheen 6s 2s ease-in-out infinite;
}

.adm-dash-plus { display: grid; width: 30px; height: 30px; place-items: center; border-radius: 10px; background: var(--ad-gold); color: #3a2a00; transition: transform 320ms var(--ad-ease); }

.adm-dash-primary-action:hover { transform: translateY(-3px); box-shadow: 0 16px 28px rgba(0, 0, 0, 0.3), 0 0 0 3px rgba(242, 181, 68, 0.55); }
.adm-dash-primary-action:hover .adm-dash-plus { transform: rotate(-10deg) scale(1.1); }
.adm-dash-primary-action:active { transform: scale(0.97); }

/* =====================================================
   Error + attention banner
   ===================================================== */
.adm-dash-error-card {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 18px;
  padding: 14px 16px;
  border: 1px solid #fecaca;
  border-radius: 14px;
  background: #fef2f2;
  color: #b91c1c;
  animation: ad-rise 400ms var(--ad-ease) both;
}

.adm-dash-error-card p { flex: 1; font-size: 12.5px; font-weight: 500; line-height: 1.5; overflow-wrap: anywhere; }
.adm-dash-error-icon { display: grid; width: 26px; height: 26px; flex: 0 0 26px; place-items: center; border-radius: 50%; background: #fee2e2; }

.adm-dash-error-card button {
  padding: 8px 12px;
  border: 0;
  border-radius: 999px;
  background: #dc2626;
  color: #fff;
  font-size: 11.5px;
  font-weight: 700;
  cursor: pointer;
  transition: transform 200ms var(--ad-ease), filter 160ms ease;
}

.adm-dash-error-card button:hover:not(:disabled) { transform: translateY(-1px); filter: brightness(1.1); }
.adm-dash-error-card button:disabled { opacity: 0.6; cursor: progress; }

.adm-dash-alert {
  position: relative;
  display: flex;
  align-items: center;
  gap: 14px;
  width: 100%;
  margin-bottom: 18px;
  padding: 14px 16px 14px 20px;
  overflow: hidden;
  border: 1px solid #f6d58f;
  border-radius: 16px;
  background: linear-gradient(100deg, #fff7e3, #fffdf6);
  color: inherit;
  text-align: left;
  cursor: pointer;
  box-shadow: var(--ad-shadow-sm);
  transition: transform 260ms var(--ad-ease), box-shadow 260ms ease;
  animation: ad-rise 600ms 350ms var(--ad-ease) both;
}

.adm-dash-alert::before { position: absolute; top: 0; bottom: 0; left: 0; width: 5px; background: var(--ad-gold); content: ''; }
.adm-dash-alert:hover { transform: translateY(-3px); box-shadow: 0 16px 26px -12px rgba(217, 119, 6, 0.4); }
.adm-dash-alert:active { transform: scale(0.99); }

.adm-dash-alert-icon { display: grid; width: 40px; height: 40px; flex: 0 0 40px; place-items: center; border-radius: 12px; background: #ffedcf; color: #d97706; animation: ad-bob 3s ease-in-out infinite; }
.adm-dash-alert-text { display: flex; min-width: 0; flex: 1; flex-direction: column; gap: 2px; }
.adm-dash-alert-text strong { color: var(--ad-ink); font-size: 13px; font-weight: 700; }
.adm-dash-alert-text small { color: var(--ad-muted); font-size: 11.5px; font-weight: 500; }
.adm-dash-alert-arrow { color: #d97706; transition: transform 260ms var(--ad-ease); }
.adm-dash-alert:hover .adm-dash-alert-arrow { transform: translateX(4px); }

/* =====================================================
   At a glance
   ===================================================== */
.adm-dash-glance { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 12px; margin-bottom: 26px; }

.adm-dash-insight {
  --i-color: #2563eb;
  --i-bg: #e1ecff;
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  min-width: 0;
  padding: 14px 14px 14px 16px;
  overflow: hidden;
  border: 1px solid var(--ad-line);
  border-radius: 18px;
  background: var(--ad-surface);
  color: inherit;
  text-align: left;
  cursor: pointer;
  box-shadow: var(--ad-shadow-sm);
  animation: ad-rise 650ms var(--ad-ease) both;
  animation-delay: var(--delay, 0ms);
}

.adm-dash-insight.is-violet { --i-color: #7c3aed; --i-bg: #efeaff; }
.adm-dash-insight.is-amber { --i-color: #d97706; --i-bg: #ffedcf; }

.adm-dash-insight::before { position: absolute; top: 0; bottom: 0; left: 0; width: 4px; background: var(--i-color); content: ''; }
.adm-dash-insight::after { position: absolute; right: -30px; bottom: -40px; width: 110px; height: 110px; border-radius: 50%; background: var(--i-bg); content: ''; opacity: 0.7; transition: transform 500ms var(--ad-ease); }
.adm-dash-insight > * { position: relative; z-index: 1; }


.adm-dash-insight-top { display: flex; width: 100%; align-items: center; justify-content: space-between; margin-bottom: 12px; }
.adm-dash-insight-icon { display: grid; width: 36px; height: 36px; place-items: center; border-radius: 11px; background: var(--i-bg); color: var(--i-color); transition: transform 320ms var(--ad-ease); }
.adm-dash-insight-arrow { color: #c3cfdd; transition: color 200ms ease, transform 300ms var(--ad-ease); }

.adm-dash-insight-value { color: var(--ad-ink); font-family: var(--ad-display); font-size: 54px; font-variant-numeric: tabular-nums; letter-spacing: 0.02em; line-height: 0.88; }
.adm-dash-insight-label { margin-top: 6px; color: var(--ad-ink); font-size: 12px; font-weight: 700; }

.adm-dash-insight-bar { display: block; width: 100%; height: 5px; margin-top: 10px; overflow: hidden; border-radius: 5px; background: #e7eff8; }
.adm-dash-insight-bar span { display: block; height: 100%; border-radius: inherit; background: var(--i-color); transform-origin: left; animation: ad-grow 900ms 600ms var(--ad-ease) both; }

.adm-dash-insight-chip { margin-top: 9px; padding: 3px 8px; border-radius: 6px; background: var(--i-bg); color: var(--i-color); font-size: 9px; font-weight: 800; letter-spacing: 0.04em; text-transform: uppercase; }

/* =====================================================
   Quick actions
   ===================================================== */
.adm-dash-quick { margin-bottom: 26px; }
.adm-dash-quick .adm-dash-block-title { margin-bottom: 10px; }

.adm-dash-quick-row { display: flex; gap: 10px; margin: 0 -16px; padding: 4px 16px 10px; overflow-x: auto; scroll-snap-type: x proximity; scrollbar-width: none; }
.adm-dash-quick-row::-webkit-scrollbar { display: none; }

.adm-dash-quick-card {
  display: flex;
  flex: 0 0 auto;
  align-items: center;
  gap: 10px;
  padding: 9px 16px 9px 9px;
  border: 1px solid var(--ad-line);
  border-radius: 999px;
  background: var(--ad-surface);
  color: var(--ad-ink);
  cursor: pointer;
  scroll-snap-align: start;
  box-shadow: var(--ad-shadow-sm);
  transition: transform 260ms var(--ad-ease), background-color 220ms ease, color 220ms ease, border-color 220ms ease;
  animation: ad-rise 600ms var(--ad-ease) both;
  animation-delay: var(--q-delay, 0ms);
}

.adm-dash-quick-icon { display: grid; width: 32px; height: 32px; place-items: center; border-radius: 50%; background: #e4efff; color: #2563eb; transition: transform 320ms var(--ad-ease), background-color 220ms ease, color 220ms ease; }
.adm-dash-quick-label { font-size: 12px; font-weight: 700; white-space: nowrap; }

.adm-dash-quick-card:hover { transform: translateY(-3px); border-color: #123b77; background: #123b77; color: #fff; }
.adm-dash-quick-card:hover .adm-dash-quick-icon { transform: rotate(-10deg) scale(1.08); background: rgba(255, 255, 255, 0.22); color: #fff; }
.adm-dash-quick-card:active { transform: scale(0.96); }

/* =====================================================
   Main grid
   ===================================================== */
.adm-dash-main { display: flex; flex-direction: column; gap: 30px; }
.adm-dash-col { display: contents; }
.adm-dash-section.is-chart { order: 1; }
.adm-dash-section.is-recent { order: 2; }
.adm-dash-section.is-services { order: 3; }

.adm-dash-reveal { opacity: 0; transform: translateY(22px); transition: opacity 650ms ease, transform 650ms var(--ad-ease); }
.adm-dash-reveal.is-in { opacity: 1; transform: none; }

.adm-dash-section-heading { display: flex; align-items: center; justify-content: space-between; gap: 10px; margin-bottom: 14px; }
.adm-dash-section-heading-main { display: flex; align-items: center; gap: 10px; min-width: 0; }
.adm-dash-section-heading h2 { color: var(--ad-ink); font-family: var(--ad-display); font-size: 26px; font-weight: 400; letter-spacing: 0.04em; line-height: 1; }

.adm-dash-section-icon { display: grid; width: 38px; height: 38px; flex: 0 0 38px; place-items: center; border-radius: 12px; }
.adm-dash-section-icon.is-blue { background: #e4efff; color: #2563eb; }
.adm-dash-section-icon.is-green { background: #dcf5ea; color: #059669; }
.adm-dash-section-icon.is-violet { background: #efeaff; color: #7c3aed; }

.adm-dash-section-count { display: inline-grid; min-width: 24px; height: 24px; padding: 0 7px; place-items: center; border-radius: 8px; font-size: 11px; font-weight: 700; animation: ad-pop 300ms var(--ad-ease) both; }
.adm-dash-section-count.is-blue { background: #e4efff; color: #1d4ed8; }
.adm-dash-section-count.is-green { background: #dcf5ea; color: #047857; }
.adm-dash-section-count.is-violet { background: #efeaff; color: #6d28d9; }

/* ---------- Chart card ---------- */
.adm-dash-card { padding: 16px 14px 14px; border: 1px solid var(--ad-line); border-radius: var(--ad-radius); background: var(--ad-surface); box-shadow: var(--ad-shadow-sm); }

.adm-dash-chart { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 8px; align-items: end; }

.adm-dash-bar-col {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: flex-end;
  gap: 4px;
  padding: 8px 0 10px;
  border: 0;
  border-radius: 14px;
  background: transparent;
  color: var(--ad-muted);
  cursor: pointer;
  transition: background-color 200ms ease, transform 220ms var(--ad-ease);
}

.adm-dash-bar-col:hover { background: #f1f7ff; transform: translateY(-2px); }
.adm-dash-bar-col:active { transform: scale(0.96); }
.adm-dash-bar-col.is-active { background: #e4efff; }

.adm-dash-bar-count { color: var(--ad-ink); font-family: var(--ad-display); font-size: 26px; line-height: 1; }

.adm-dash-bar {
  display: block;
  width: 44px;
  max-width: 70%;
  height: var(--bar-h, 6px);
  border-radius: 8px 8px 0 0;
  background: linear-gradient(180deg, #bddcf8, #79b4e8);
  transform: scaleY(0.08);
  transform-origin: bottom;
}

.adm-dash-reveal.is-in .adm-dash-bar { animation: ad-bar 720ms calc(var(--i, 0) * 90ms) var(--ad-ease) forwards; }
.adm-dash-bar-col.is-primary .adm-dash-bar { background: linear-gradient(180deg, #62a8f0, #2563eb); }
.adm-dash-bar-col.is-active .adm-dash-bar { background: linear-gradient(180deg, #f8cf7e, var(--ad-gold)); }

.adm-dash-bar-label { margin-top: 4px; color: var(--ad-ink); font-size: 11px; font-weight: 700; }

.adm-dash-chart-note { margin-top: 12px; padding-top: 12px; border-top: 1px dashed var(--ad-line); color: var(--ad-muted); font-size: 12px; font-weight: 600; text-align: center; animation: ad-rise 300ms var(--ad-ease) both; }

/* ---------- Services ---------- */
.adm-dash-service-grid { display: grid; grid-template-columns: 1fr; gap: 10px; }

.adm-dash-service {
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 14px 16px;
  border: 1px solid var(--ad-line);
  border-radius: 14px;
  background: var(--ad-surface);
  color: inherit;
  text-align: left;
  cursor: pointer;
  box-shadow: var(--ad-shadow-sm);
  transition: transform 260ms var(--ad-ease), box-shadow 260ms ease, border-color 260ms ease;
  animation: ad-rise 500ms var(--ad-ease) both;
  animation-delay: var(--item-delay, 0ms);
}

.adm-dash-service:hover { transform: translateX(4px); border-color: #b9d2ee; box-shadow: var(--ad-shadow-md); }
.adm-dash-service:active { transform: scale(0.98); }

.adm-dash-service-icon { display: grid; width: 42px; height: 42px; flex: 0 0 42px; place-items: center; border-radius: 12px; background: #efeaff; color: #7c3aed; transition: transform 300ms var(--ad-ease), background-color 200ms ease, color 200ms ease; }
.adm-dash-service:hover .adm-dash-service-icon { transform: scale(1.08) rotate(-6deg); background: #7c3aed; color: #fff; }

.adm-dash-service-text { display: flex; min-width: 0; flex: 1; flex-direction: column; gap: 2px; }
.adm-dash-service-text strong { color: var(--ad-ink); font-size: 13.5px; font-weight: 700; }
.adm-dash-service-text small { color: var(--ad-muted); font-size: 11.5px; font-weight: 500; }
.adm-dash-service-arrow { color: #c3cfdd; transition: transform 260ms var(--ad-ease), color 200ms ease; }
.adm-dash-service:hover .adm-dash-service-arrow { color: #7c3aed; transform: translateX(4px); }

/* ---------- Recent registrations ---------- */
.adm-dash-feed { display: flex; flex-direction: column; gap: 10px; margin: 0; padding: 0; list-style: none; }

.adm-dash-feed li {
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 12px 14px;
  border: 1px solid var(--ad-line);
  border-left: 4px solid var(--kind);
  border-radius: 14px;
  background: var(--ad-surface);
  box-shadow: var(--ad-shadow-sm);
  transition: transform 260ms var(--ad-ease), box-shadow 260ms ease;
  animation: ad-rise 500ms var(--ad-ease) both;
  animation-delay: var(--item-delay, 0ms);
}

.adm-dash-feed li:hover { transform: translateX(4px); box-shadow: var(--ad-shadow-md); }

.adm-dash-review-pending { flex: 0 0 auto; padding: 8px 11px; border: 1px solid #fed7aa; border-radius: 999px; background: #fff7ed; color: #b45309; font-size: 10px; font-weight: 800; cursor: pointer; }
.adm-dash-pending-accounts { margin-bottom: 12px; padding: 13px 14px; border: 1px solid #fed7aa; border-radius: 14px; background: linear-gradient(135deg, #fffaf3, #fff7ed); }
.adm-dash-pending-heading { display: flex; align-items: center; justify-content: space-between; gap: 8px; color: #92400e; font-size: 12px; }
.adm-dash-pending-heading span { display: grid; min-width: 22px; height: 22px; padding: 0 5px; place-items: center; border-radius: 7px; background: #ffedd5; color: #b45309; font-size: 11px; font-weight: 800; }
.adm-dash-pending-accounts ul { display: grid; gap: 8px; margin: 11px 0 0; padding: 0; list-style: none; }
.adm-dash-pending-accounts li { display: flex; align-items: center; justify-content: space-between; gap: 10px; color: var(--ad-ink); font-size: 11px; font-weight: 700; }
.adm-dash-pending-accounts li small { flex: 0 0 auto; color: #9a6a37; font-size: 10px; font-weight: 600; }
.adm-dash-pending-accounts > button { margin-top: 12px; padding: 0; border: 0; background: none; color: #b45309; font-size: 11px; font-weight: 800; cursor: pointer; }

.adm-dash-avatar { display: grid; width: 44px; height: 44px; flex: 0 0 44px; place-items: center; border-radius: 50%; background: linear-gradient(135deg, #1d5eab, #3187cc); color: #fff; font-family: var(--ad-display); font-size: 19px; letter-spacing: 0.05em; }

.adm-dash-feed-body { display: flex; min-width: 0; flex: 1; flex-direction: column; gap: 2px; }
.adm-dash-feed-title { overflow: hidden; color: var(--ad-ink); font-size: 13.5px; font-weight: 700; text-overflow: ellipsis; white-space: nowrap; }
.adm-dash-feed-time { color: var(--ad-faint); font-size: 11px; font-weight: 600; }

.adm-dash-role-chip { flex: 0 0 auto; padding: 3px 9px; border-radius: 6px; background: color-mix(in srgb, var(--kind), white 88%); color: var(--kind); font-size: 9.5px; font-weight: 800; letter-spacing: 0.04em; text-transform: uppercase; }

.adm-dash-link {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  margin-top: 12px;
  padding: 10px 16px;
  border: 0;
  border-radius: 999px;
  background: #123b77;
  color: #fff;
  font-size: 12px;
  font-weight: 700;
  cursor: pointer;
  transition: transform 200ms var(--ad-ease), filter 160ms ease;
}

.adm-dash-link svg { transition: transform 260ms var(--ad-ease); }
.adm-dash-link:hover { transform: translateY(-2px); filter: brightness(1.15); }
.adm-dash-link:hover svg { transform: translateX(3px); }

/* ---------- Empty + skeleton ---------- */
.adm-dash-skeleton-list { display: flex; flex-direction: column; gap: 10px; }
.adm-dash-skeleton { height: 70px; border-radius: 14px; background: linear-gradient(90deg, #e9f0f7 25%, #dbe6f1 50%, #e9f0f7 75%); background-size: 200% 100%; animation: ad-shimmer 1.5s infinite; }

.adm-dash-empty { display: flex; flex-direction: column; align-items: center; padding: 32px 20px; border: 2px dashed #cfdeee; border-radius: var(--ad-radius); background: rgba(255, 255, 255, 0.7); animation: ad-rise 400ms var(--ad-ease) both; }
.adm-dash-empty-icon { display: grid; width: 48px; height: 48px; margin-bottom: 12px; place-items: center; border-radius: 14px; background: #dcf5ea; color: #059669; animation: ad-bob 3s ease-in-out infinite; }
.adm-dash-empty-title { margin-bottom: 4px !important; color: var(--ad-ink); font-size: 14px; font-weight: 700; }
.adm-dash-empty-desc { color: var(--ad-muted); font-size: 12.5px; font-weight: 500; text-align: center; }

.adm-dash-footer-space { height: 24px; }

.adm-dash-page button:focus-visible { outline: 3px solid rgba(37, 99, 235, 0.45); outline-offset: 2px; }

/* =====================================================
   Keyframes
   ===================================================== */
@keyframes ad-rise { from { opacity: 0; transform: translateY(18px); } to { opacity: 1; transform: translateY(0); } }
@keyframes ad-pop { from { opacity: 0; transform: scale(0.6); } to { opacity: 1; transform: scale(1); } }
@keyframes ad-draw { to { stroke-dashoffset: 0; } }
@keyframes ad-bar { to { transform: scaleY(1); } }
@keyframes ad-grow { from { transform: scaleX(0); } to { transform: scaleX(1); } }
@keyframes ad-drift-a { to { transform: translate(-40px, 36px) scale(1.15); } }
@keyframes ad-drift-b { to { transform: translate(46px, -30px) scale(1.2); } }
@keyframes ad-float-a { 0%, 100% { translate: 0 0; } 50% { translate: 0 -10px; } }
@keyframes ad-float-b { 0%, 100% { translate: 0 0; } 50% { translate: 6px -8px; } }
@keyframes ad-bob { 0%, 100% { transform: translateY(0); } 50% { transform: translateY(-4px); } }
@keyframes ad-spin { to { transform: rotate(360deg); } }
@keyframes ad-shimmer { 0% { background-position: 200% 0; } 100% { background-position: -200% 0; } }
@keyframes ad-sheen { 0%, 70% { transform: translateX(-120%); } 100% { transform: translateX(120%); } }
@keyframes ad-pulse {
  0% { box-shadow: 0 0 0 0 rgba(52, 211, 153, 0.6); }
  70% { box-shadow: 0 0 0 7px rgba(52, 211, 153, 0); }
  100% { box-shadow: 0 0 0 0 rgba(52, 211, 153, 0); }
}

/* =====================================================
   Responsive
   ===================================================== */
@media (max-width: 560px) {
  .adm-dash-insight { padding: 12px 10px 12px 14px; }
  .adm-dash-insight-value { font-size: 44px; }
  .adm-dash-insight-chip { font-size: 8px; padding: 3px 6px; }
  .adm-dash-campus { opacity: 0.14; }
  .adm-dash-float.is-shield { right: 28%; }
  .adm-dash-primary-action { width: 100%; }
  .adm-dash-error-card { flex-wrap: wrap; }
}

@media (max-width: 380px) {
  .adm-dash-role-chip { display: none; }
}

@media (min-width: 640px) {
  .adm-dash-page { padding: 20px 24px 0; }
  .adm-dash-hero { padding: 26px 30px 30px; }
  .adm-dash-quick-row { margin: 0; padding: 4px 0 10px; flex-wrap: wrap; overflow: visible; }
  .adm-dash-insight { padding: 18px 18px 18px 20px; }
  .adm-dash-insight-value { font-size: 64px; }
  .adm-dash-service-grid { grid-template-columns: 1fr 1fr; }
}

@media (min-width: 900px) {
  .adm-dash-hero-body { flex-direction: row; align-items: flex-end; justify-content: space-between; }
  .adm-dash-hero-side { align-items: flex-end; }
  .adm-dash-date { align-self: flex-end; }
  .adm-dash-primary-action { min-width: 230px; }
  .adm-dash-campus { width: 340px; opacity: 0.18; }
  .adm-dash-float.is-shield { right: 30%; }

  .adm-dash-main { flex-direction: row; align-items: flex-start; gap: 24px; }
  .adm-dash-col { display: flex; min-width: 0; flex: 1; flex-direction: column; gap: 30px; }
  .adm-dash-section { order: 0 !important; }
  .adm-dash-service-grid { grid-template-columns: 1fr; }
}

@media (min-width: 1200px) {
  .adm-dash-page { padding: 28px 32px 0; }
}

/* Match the compact two-row header used in the student workspace. */
.adm-dash-hero { gap: 0; padding: 14px 14px 18px; border-radius: 18px; box-shadow: 0 6px 18px rgba(10, 42, 94, 0.14); }
.adm-dash-hero-inner { gap: 14px; }
.adm-dash-hero-body { flex-direction: row; align-items: flex-end; justify-content: space-between; }
.adm-dash-hero-side { align-items: flex-end; }
.adm-dash-date { align-self: flex-end; }
.adm-dash-badge { font-size: 11px; text-transform: none; }
.adm-dash-title { font-family: inherit; font-size: clamp(24px, 2vw, 28px); font-weight: 750; letter-spacing: -0.035em; line-height: 1.1; }
.adm-dash-greeting { margin-top: 10px !important; }
.adm-dash-tagline { max-width: 420px; }
.adm-dash-primary-action { min-height: 42px; padding: 0 16px 0 12px; border-radius: 12px; font-size: 12px; }

@media (max-width: 760px) {
  .adm-dash-hero { padding: 16px; }
  .adm-dash-hero-body { align-items: flex-start; flex-direction: column; }
  .adm-dash-hero-side { align-items: center; flex-direction: row; flex-wrap: wrap; justify-content: space-between; width: 100%; }
  .adm-dash-date { align-self: auto; }
  .adm-dash-primary-action { width: auto; min-width: 0; }
}

@media (prefers-reduced-motion: reduce) {
  .adm-dash-page *,
  .adm-dash-page *::before,
  .adm-dash-page *::after {
    animation-duration: 0.01ms !important;
    animation-iteration-count: 1 !important;
    animation-delay: 0ms !important;
    transition-duration: 0.01ms !important;
    transition-delay: 0ms !important;
  }

  .adm-dash-campus path,
  .adm-dash-campus circle { stroke-dashoffset: 0; }
  .adm-dash-reveal { opacity: 1; transform: none; }
  .adm-dash-bar { transform: none; }
}
`;

const quickActions = [
  { label: 'Add New User',    route: '/admin/users',    icon: 'userPlus' },
  { label: 'Generate Report', route: '/admin/logs',     icon: 'fileText' },
  { label: 'Database Backup', route: '/admin/database', icon: 'database' },
  { label: 'Config Security', route: '/admin/settings', icon: 'lock' },
];

const adminServices = [
  { label: 'User Management',      route: '/admin/users',    icon: 'users',     note: 'Accounts and access' },
  { label: 'Class Approvals',      route: '/admin/classes', icon: 'clipboard', note: 'Review class requests' },
  { label: 'Roles & Permissions',  route: '/admin/roles',    icon: 'shield',    note: 'Who can do what' },
  { label: 'Administration Tools', route: '/admin/tools',    icon: 'sliders',   note: 'System utilities' },
];

/* =====================================================
   Helpers + small reusable pieces
   ===================================================== */
const ICONS = {
  userPlus: <><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" /><path d="M19 8v6M22 11h-6" /></>,
  users: <><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" /><path d="M22 21v-2a4 4 0 0 0-3-3.9M16 3.1a4 4 0 0 1 0 7.8" /></>,
  fileText: <><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" /><path d="M14 2v6h6M8 13h8M8 17h8" /></>,
  database: <><ellipse cx="12" cy="5" rx="9" ry="3" /><path d="M3 5v14c0 1.7 4 3 9 3s9-1.3 9-3V5" /><path d="M3 12c0 1.7 4 3 9 3s9-1.3 9-3" /></>,
  lock: <><rect x="3" y="11" width="18" height="11" rx="2" /><path d="M7 11V7a5 5 0 0 1 10 0v4" /></>,
  shield: <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />,
  clipboard: <><rect x="8" y="2" width="8" height="4" rx="1" /><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2" /><path d="m9 14 2 2 4-4" /></>,
  sliders: <path d="M4 21v-7M4 10V3M12 21v-9M12 8V3M20 21v-5M20 12V3M1 14h6M9 8h6M17 16h6" />,
  activity: <path d="M22 12h-4l-3 9L9 3l-3 9H2" />,
  refresh: <><path d="M21 12a9 9 0 1 1-3-6.7L21 8" /><path d="M21 3v5h-5" /></>,
  arrowRight: <path d="M5 12h14M12 5l7 7-7 7" />,
  arrowUpRight: <path d="M7 17 17 7M7 7h10v10" />,
  alert: <><circle cx="12" cy="12" r="10" /><path d="M12 8v4M12 16h.01" /></>,
  cap: <><path d="M22 10 12 5 2 10l10 5z" /><path d="M6 12v5c3 2 9 2 12 0v-5" /><path d="M22 10v6" /></>,
  calendar: <><rect x="3" y="4" width="18" height="18" rx="2" /><path d="M16 2v4M8 2v4M3 10h18" /></>,
  chart: <><path d="M3 3v18h18" /><path d="M7 15v3M12 9v9M17 12v6" /></>,
  book: <><path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z" /><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z" /></>,
  pencil: <><path d="M12 20h9" /><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z" /></>,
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

function useCountUp(target, duration = 900) {
  const isNum = typeof target === 'number';
  const [display, setDisplay] = useState(0);
  const fromRef = useRef(0);

  useEffect(() => {
    if (!isNum) return undefined;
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
  }, [target, isNum, duration]);

  return isNum ? display : target;
}

function CountUp({ value }) {
  return <>{useCountUp(value)}</>;
}

/* Fades a section in the first time it scrolls into view. */
function Reveal({ className = '', children }) {
  const ref = useRef(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const node = ref.current;
    if (!node || typeof IntersectionObserver === 'undefined') {
      setVisible(true);
      return undefined;
    }
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.1 },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  return (
    <section ref={ref} className={`${className} adm-dash-reveal${visible ? ' is-in' : ''}`}>
      {children}
    </section>
  );
}

function SectionHeading({ icon, tone = 'blue', title, count, action }) {
  return (
    <div className="adm-dash-section-heading">
      <div className="adm-dash-section-heading-main">
        <span className={`adm-dash-section-icon is-${tone}`} aria-hidden="true"><Icon name={icon} /></span>
        <h2>{title}</h2>
        {count !== undefined && <span className={`adm-dash-section-count is-${tone}`}>{count}</span>}
      </div>
      {action}
    </div>
  );
}

function InsightCard({ tone, icon, label, value, bar, chip, delay, onClick }) {
  return (
    <button type="button" className={`adm-dash-insight is-${tone}`} style={{ '--delay': `${delay}ms` }} onClick={onClick}>
      <span className="adm-dash-insight-top">
        <span className="adm-dash-insight-icon"><Icon name={icon} size={20} /></span>
        <Icon name="arrowUpRight" size={18} className="adm-dash-insight-arrow" />
      </span>
      <span className="adm-dash-insight-value"><CountUp value={value} /></span>
      <span className="adm-dash-insight-label">{label}</span>
      {bar !== undefined ? (
        <span className="adm-dash-insight-bar" aria-hidden="true"><span style={{ width: `${bar}%` }} /></span>
      ) : (
        <span className="adm-dash-insight-chip">{chip}</span>
      )}
    </button>
  );
}

function timeAgo(value) {
  const time = new Date(value).getTime();
  const s = (Date.now() - time) / 1000;
  if (!value || !Number.isFinite(s)) return 'Registration date unavailable';
  if (s < 60) return 'Just now';
  const m = Math.floor(s / 60);
  if (m < 60) return `${m}m ago`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h}h ago`;
  const d = Math.floor(h / 24);
  if (d < 7) return `${d}d ago`;
  return new Date(value).toLocaleDateString([], { month: 'short', day: 'numeric', year: 'numeric' });
}

function initials(user) {
  return `${(user.firstName || '').charAt(0)}${(user.lastName || '').charAt(0)}`.toUpperCase() || 'U';
}

const ROLE_TONES = { Student: '#2563eb', Faculty: '#7c3aed', Admin: '#d97706' };

/* =====================================================
   Page
   ===================================================== */
export default function AdminDashboard() {
  const navigate = useNavigate();
  const [displayName, setDisplayName] = useState(() => {
    const fn = localStorage.getItem('firstName') || '';
    const ln = localStorage.getItem('lastName')  || '';
    const full = (fn + ' ' + ln).trim();
    return full || localStorage.getItem('name') || '';
  });
  const [users, setUsers] = useState([]);
  const [registrationActivities, setRegistrationActivities] = useState([]);
  const [pendingSubjects, setPendingSubjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [lastUpdated, setLastUpdated] = useState(null);
  const [dataError, setDataError] = useState('');
  const [selectedRole, setSelectedRole] = useState(null);

  const mountedRef = useRef(true);
  const busyRef = useRef(false);

  const syncOverview = useCallback(async () => {
    if (busyRef.current) return;
    busyRef.current = true;
    setRefreshing(true);
    try {
      const [accounts, proposals, profile, activities] = await Promise.all([
        getAllUsers(),
        getPendingSubjects(),
        getMyProfile(),
        getUserActivity(500),
      ]);
      if (!mountedRef.current) return;
      setUsers(accounts);
      setRegistrationActivities(activities.filter(activity =>
        activity.action === 'AccountRegistered' || activity.action === 'AccountCreated'));
      setPendingSubjects(proposals);
      const fullName = `${profile.firstName} ${profile.lastName}`.trim();
      setDisplayName(fullName);
      localStorage.setItem('firstName', profile.firstName);
      localStorage.setItem('lastName', profile.lastName);
      localStorage.setItem('name', fullName);
      localStorage.setItem('email', profile.email);
      localStorage.setItem('username', profile.username);
      setDataError('');
      setLastUpdated(new Date());
    } catch (error) {
      if (mountedRef.current) setDataError(error.message);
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
    syncOverview();
    const intervalId = window.setInterval(syncOverview, 30000);
    window.addEventListener('focus', syncOverview);
    return () => {
      mountedRef.current = false;
      window.clearInterval(intervalId);
      window.removeEventListener('focus', syncOverview);
    };
  }, [syncOverview]);

  const studentCount = users.filter(user => user.role === 'Student').length;
  const facultyCount = users.filter(user => user.role === 'Faculty').length;
  const adminCount = users.filter(user => user.role === 'Admin').length;
  const maxRoleCount = Math.max(studentCount, facultyCount, adminCount, 1);
  const totalUsers = users.length;
  const recentUsers = useMemo(
    () => [...registrationActivities]
      .sort((left, right) => new Date(right.occurredAtUtc) - new Date(left.occurredAtUtc))
      .slice(0, 3)
      .map(activity => {
        const account = users.find(user => Number(user.id) === Number(activity.targetUserId));
        const usernameParts = (activity.targetUsername || '').split(/[._-]+/).filter(Boolean);
        return {
          ...account,
          id: activity.targetUserId,
          firstName: account?.firstName || usernameParts[0] || activity.targetUsername || 'Unknown',
          lastName: account?.lastName || usernameParts.slice(1).join(' '),
          role: account?.role || activity.targetRole || 'User',
          targetUsername: activity.targetUsername,
          registrationAtUtc: activity.occurredAtUtc,
        };
      }),
    [registrationActivities, users],
  );
  const pendingApprovalUsers = useMemo(
    () => [...users]
      .filter(user => user.requiresApproval)
      .sort((left, right) => new Date(right.registrationAtUtc || right.createdAt) - new Date(left.registrationAtUtc || left.createdAt)),
    [users],
  );

  const roleBars = [
    { label: 'Students', count: studentCount },
    { label: 'Faculty', count: facultyCount },
    { label: 'Admins', count: adminCount },
  ];

  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';
  const updatedLabel = lastUpdated
    ? lastUpdated.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })
    : 'Connecting';
  const pendingCount = pendingSubjects.length;
  const notificationItems = [];
  const selected = selectedRole === null ? null : roleBars[selectedRole];

  return (
    <PhoneShell nav={<AdminBottomNav />}>
      <style>{ADMIN_DASH_CSS}</style>

      <div className="adm-dash-page">
        <div className="adm-dash-shell">
          {/* ================= HERO ================= */}
          <header className="adm-dash-hero">
            <div className="adm-dash-hero-bg" aria-hidden="true">
              <span className="adm-dash-paper" />
              <span className="adm-dash-blob is-a" />
              <span className="adm-dash-blob is-b" />

              <svg className="adm-dash-campus" viewBox="0 0 240 152" fill="none">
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

              <Icon name="shield" size={44} strokeWidth={1.6} className="adm-dash-float is-shield" />
              <Icon name="cap" size={34} strokeWidth={1.6} className="adm-dash-float is-cap" />
              <Icon name="lock" size={30} strokeWidth={1.6} className="adm-dash-float is-lock" />
            </div>

            <div className="adm-dash-hero-inner">
              <div className="adm-dash-hero-top">
                <span className="adm-dash-badge"><Icon name="shield" size={15} /> ADMINISTRATOR WORKSPACE</span>
                <div className="adm-dash-hero-status">
                  <button
                    type="button"
                    className={`adm-dash-live-pill${refreshing ? ' is-refreshing' : ''}`}
                    onClick={syncOverview}
                    aria-label={`Refresh data. Last updated ${updatedLabel}`}
                  >
                    <span className="adm-dash-pulse-dot" aria-hidden="true" />
                    <span>{refreshing ? 'Updating' : `Live · ${updatedLabel}`}</span>
                    <Icon name="refresh" size={13} strokeWidth={2.6} className="adm-dash-refresh-icon" />
                  </button>
                  <div className="adm-dash-notification-wrap">
                    <DashboardNotifications role="Admin" items={notificationItems} />
                  </div>
                </div>
              </div>

              <div className="adm-dash-hero-body">
                <div className="adm-dash-hero-copy">
                  <h1 className="adm-dash-title">Admin Overview</h1>
                  <p className="adm-dash-greeting">
                    {greeting}{displayName ? <>, <strong>{displayName}</strong></> : ''}
                  </p>
                  <p className="adm-dash-tagline">System status and quick insights</p>
                </div>

                <div className="adm-dash-hero-side">
                  <span className="adm-dash-date">
                    <Icon name="calendar" size={15} />
                    {new Date().toLocaleDateString([], { weekday: 'long', month: 'long', day: 'numeric' })}
                  </span>
                  <button type="button" className="adm-dash-primary-action" onClick={() => navigate('/admin/users')}>
                    <span className="adm-dash-plus" aria-hidden="true"><Icon name="userPlus" size={17} strokeWidth={2.4} /></span>
                    Add new user
                  </button>
                </div>
              </div>
            </div>
          </header>

          {/* ================= ERROR ================= */}
          {dataError && (
            <div className="adm-dash-error-card" role="alert">
              <span className="adm-dash-error-icon" aria-hidden="true"><Icon name="alert" size={16} /></span>
              <p>{dataError}</p>
              <button type="button" onClick={syncOverview} disabled={refreshing}>Try again</button>
            </div>
          )}

          {/* ================= NEEDS ATTENTION ================= */}
          {!loading && pendingCount > 0 && (
            <button type="button" className="adm-dash-alert" onClick={() => navigate('/admin/classes')}>
              <span className="adm-dash-alert-icon"><Icon name="clipboard" size={20} /></span>
              <span className="adm-dash-alert-text">
                <strong>{pendingCount} {pendingCount === 1 ? 'class request needs' : 'class requests need'} your review</strong>
                <small>Faculty are waiting for approval</small>
              </span>
              <Icon name="arrowRight" size={18} strokeWidth={2.5} className="adm-dash-alert-arrow" />
            </button>
          )}

          {/* ================= AT A GLANCE ================= */}
          <section className="adm-dash-glance" aria-label="System at a glance">
            <InsightCard
              tone="blue" icon="users" label="Students" delay={380}
              value={loading ? '—' : studentCount}
              bar={Math.round((studentCount / maxRoleCount) * 100)}
              onClick={() => navigate('/admin/users')}
            />
            <InsightCard
              tone="violet" icon="cap" label="Faculty" delay={450}
              value={loading ? '—' : facultyCount}
              bar={Math.round((facultyCount / maxRoleCount) * 100)}
              onClick={() => navigate('/admin/users')}
            />
            <InsightCard
              tone="amber" icon="clipboard" label="Pending classes" delay={520}
              value={loading ? '—' : pendingCount}
              chip="Awaiting review"
              onClick={() => navigate('/admin/classes')}
            />
          </section>

          {/* ================= QUICK ACTIONS ================= */}
          <section className="adm-dash-quick" aria-label="System quick actions">
            <h2 className="adm-dash-block-title">System quick actions</h2>
            <div className="adm-dash-quick-row">
              {quickActions.map((action, i) => (
                <button
                  type="button"
                  key={action.label}
                  className="adm-dash-quick-card"
                  style={{ '--q-delay': `${560 + i * 70}ms` }}
                  onClick={() => navigate(action.route)}
                >
                  <span className="adm-dash-quick-icon"><Icon name={action.icon} size={18} /></span>
                  <span className="adm-dash-quick-label">{action.label}</span>
                </button>
              ))}
            </div>
          </section>

          {/* ================= MAIN GRID ================= */}
          <div className="adm-dash-main">
            <div className="adm-dash-col">
              {/* Account distribution */}
              <Reveal className="adm-dash-section is-chart">
                <SectionHeading icon="chart" tone="blue" title="Account distribution" count={loading ? undefined : totalUsers} />
                <div className="adm-dash-card">
                  <div className="adm-dash-chart" role="group" aria-label="Accounts by role">
                    {roleBars.map((item, i) => {
                      const active = selectedRole === i;
                      return (
                        <button
                          type="button"
                          key={item.label}
                          aria-pressed={active}
                          className={`adm-dash-bar-col${active ? ' is-active' : ''}${i === 0 ? ' is-primary' : ''}`}
                          style={{ '--i': i, '--bar-h': `${Math.max(6, (item.count / maxRoleCount) * 84)}px` }}
                          onClick={() => setSelectedRole(active ? null : i)}
                        >
                          <span className="adm-dash-bar-count">{loading ? '—' : item.count.toLocaleString()}</span>
                          <span className="adm-dash-bar" />
                          <span className="adm-dash-bar-label">{item.label}</span>
                        </button>
                      );
                    })}
                  </div>

                  <p className="adm-dash-chart-note" role="status" key={selectedRole === null ? 'all' : selectedRole}>
                    {selected
                      ? `${selected.label}: ${selected.count.toLocaleString()} ${selected.count === 1 ? 'account' : 'accounts'} · ${totalUsers ? Math.round((selected.count / totalUsers) * 100) : 0}% of all`
                      : 'Tap a bar to see its share of all accounts.'}
                  </p>
                </div>
              </Reveal>

              {/* Services */}
              <Reveal className="adm-dash-section is-services">
                <SectionHeading icon="sliders" tone="violet" title="Administrative services" />
                <div className="adm-dash-service-grid">
                  {adminServices.map((a, i) => (
                    <button
                      type="button"
                      key={a.label}
                      className="adm-dash-service"
                      style={{ '--item-delay': `${i * 70}ms` }}
                      onClick={() => navigate(a.route)}
                    >
                      <span className="adm-dash-service-icon"><Icon name={a.icon} size={20} /></span>
                      <span className="adm-dash-service-text">
                        <strong>{a.label}</strong>
                        <small>{a.note}</small>
                      </span>
                      <Icon name="arrowRight" size={16} strokeWidth={2.5} className="adm-dash-service-arrow" />
                    </button>
                  ))}
                </div>
              </Reveal>
            </div>

            <div className="adm-dash-col">
              {/* Recent registrations */}
              <Reveal className="adm-dash-section is-recent">
                <SectionHeading
                  icon="activity"
                  tone="green"
                  title="Recent registrations"
                  count={loading ? undefined : registrationActivities.length}
                  action={(
                    <button type="button" className="adm-dash-review-pending" onClick={() => navigate('/admin/account-approvals')}>
                      Review accounts
                    </button>
                  )}
                />

                {!loading && pendingApprovalUsers.length > 0 && (
                  <div className="adm-dash-pending-accounts" role="status">
                    <div className="adm-dash-pending-heading">
                      <strong>Accounts awaiting your approval</strong>
                      <span>{pendingApprovalUsers.length}</span>
                    </div>
                    <ul>
                      {pendingApprovalUsers.slice(0, 5).map(user => (
                        <li key={user.id}>
                          <span>{formatDisplayName(user)}</span>
                          <small>{user.role} · {timeAgo(user.createdAt)}</small>
                        </li>
                      ))}
                    </ul>
                    {pendingApprovalUsers.length > 5 && (
                      <button type="button" onClick={() => navigate('/admin/account-approvals')}>
                        View all {pendingApprovalUsers.length} pending accounts
                      </button>
                    )}
                  </div>
                )}

                {loading ? (
                  <div className="adm-dash-skeleton-list">
                    {[1, 2, 3].map(i => <div key={i} className="adm-dash-skeleton" />)}
                  </div>
                ) : recentUsers.length === 0 ? (
                  <div className="adm-dash-empty">
                    <span className="adm-dash-empty-icon"><Icon name="inbox" size={24} /></span>
                    <p className="adm-dash-empty-title">No account records yet</p>
                    <p className="adm-dash-empty-desc">New registrations will appear here.</p>
                  </div>
                ) : (
                  <ol className="adm-dash-feed">
                    {recentUsers.map((user, i) => (
                      <li key={user.id ?? i} style={{ '--item-delay': `${i * 80}ms`, '--kind': ROLE_TONES[user.role] || '#2563eb' }}>
                        <span className="adm-dash-avatar" aria-hidden="true">{initials(user)}</span>
                        <span className="adm-dash-feed-body">
                          <span className="adm-dash-feed-title">{formatDisplayName(user)}</span>
                          <span className="adm-dash-feed-time">{timeAgo(user.registrationAtUtc)}</span>
                        </span>
                        <span className="adm-dash-role-chip">{user.role}</span>
                      </li>
                    ))}
                  </ol>
                )}

                <button type="button" className="adm-dash-link" onClick={() => navigate('/admin/activity')}>
                  View user activity <Icon name="arrowRight" size={15} strokeWidth={2.5} />
                </button>
              </Reveal>
            </div>
          </div>

          <div className="adm-dash-footer-space" />
        </div>
      </div>
    </PhoneShell>
  );
}
