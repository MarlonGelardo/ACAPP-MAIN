import { useNavigate } from 'react-router-dom';
import logo from '../assets/logo.png';

const css = `
@import url('https://fonts.googleapis.com/css2?family=Bebas+Neue&family=Montserrat:wght@400;600;700;800&display=swap');

* { box-sizing: border-box; }

.welcome {
  position: relative;
  height: 100vh;
  height: 100dvh;
  min-height: 100vh;
  min-height: 100dvh;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: flex-start;
  padding: clamp(24px, 5vh, 56px) clamp(16px, 6vw, 80px);
  overflow-x: hidden;
  overflow-y: auto;
  font-family: 'Montserrat', 'Segoe UI', system-ui, -apple-system, sans-serif;
  background: #0B1430;
}

/* ============ BACKGROUND ============ */
.welcome__bg {
  position: absolute;
  inset: 0;
  z-index: 0;
  overflow: hidden;
  filter: blur(2.5px);
  transform: scale(1.02);
}

.welcome__bg::before {
  content: '';
  position: absolute;
  inset: 0;
  background:
    radial-gradient(ellipse 80% 40% at 50% 100%, rgba(255, 246, 232, 0.4), transparent 70%),
    linear-gradient(180deg, #0B1430 0%, #1F3570 40%, #3E64B0 75%, #7FA6E0 100%);
}

/* ============ MOVING LIGHT BEAMS ============ */
.welcome__beams {
  position: absolute;
  inset: 0;
  overflow: hidden;
  opacity: 0.6; 
}
.welcome__beam {
  position: absolute;
  top: -20%;
  height: 140%;
  width: 300px; 
  background: linear-gradient(180deg, rgba(255, 246, 232, 0.15), rgba(255, 246, 232, 0) 80%);
  transform: skewX(-15deg);
  animation: sweep 18s ease-in-out infinite alternate;
}
.welcome__beam--a { left: 5%;  animation-delay: 0s; }
.welcome__beam--b { left: 40%; animation-delay: 4s; opacity: 0.7; width: 400px; }
.welcome__beam--c { left: 75%; animation-delay: 8s; opacity: 0.5; }

@keyframes sweep {
  0% { transform: skewX(-15deg) translateX(-10vw); }
  100% { transform: skewX(-15deg) translateX(20vw); }
}

/* ============ CAMPUS SKYLINE ============ */
.welcome__skyline {
  position: absolute;
  left: 0;
  right: 0;
  bottom: 0;
  height: clamp(140px, 35vh, 380px);
  z-index: 0;
}
.welcome__skyline svg {
  width: 100%;
  height: 100%;
  display: block;
}

/* ============ CONTENT CONTAINER ============ */
.welcome__inner {
  position: relative;
  z-index: 2;
  width: 100%;
  max-width: 850px;
  margin-block: auto;
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  animation: welcome-fade-up 0.8s ease-out both;
}

@keyframes welcome-fade-up {
  from { opacity: 0; transform: translateY(30px); }
  to   { opacity: 1; transform: translateY(0); }
}

/* ============ LOGO ============ */
.welcome__logo-wrap {
  width: clamp(76px, 16vh, 140px);
  height: clamp(76px, 16vh, 140px);
  border-radius: 50%;
  display: grid;
  place-items: center;
  background: radial-gradient(circle, #FFF6E8 0%, #C9DDF5 100%);
  box-shadow:
    0 0 0 8px rgba(31, 53, 112, 0.4),
    0 0 60px rgba(201, 221, 245, 0.6),
    0 0 120px rgba(62, 100, 176, 0.4);
  margin-bottom: clamp(12px, 3vh, 24px);
  transition: transform 0.4s ease, box-shadow 0.4s ease;
}
.welcome__logo-wrap:hover {
  transform: scale(1.05);
  box-shadow:
    0 0 0 10px rgba(31, 53, 112, 0.5),
    0 0 80px rgba(255, 246, 232, 0.7),
    0 0 150px rgba(127, 166, 224, 0.5);
}
.welcome__logo { width: 72%; height: 72%; object-fit: contain; }

/* ============ TEXT BLOCK ============ */
.welcome__text-content {
  display: flex;
  flex-direction: column;
  align-items: center;
  width: 100%;
}

/* Display Font: Bebas Neue */
.welcome__heading {
  margin: 0 0 8px;
  font-family: 'Bebas Neue', sans-serif;
  font-size: clamp(38px, 8vw, 90px);
  font-weight: 400;
  line-height: 1.05;
  letter-spacing: 0.04em;
  color: #FFF6E8; 
  text-shadow: 0 4px 32px rgba(11, 20, 48, 0.9);
}

/* Display Font: Bebas Neue */
.welcome__tagline {
  margin: 0 0 clamp(14px, 3vh, 28px);
  font-family: 'Bebas Neue', sans-serif;
  font-size: clamp(20px, 3.5vw, 32px);
  font-weight: 400;
  letter-spacing: 0.08em;
  color: #C9DDF5; 
  text-shadow: 0 2px 20px rgba(11, 20, 48, 0.8);
}

/* Text Font: Montserrat - NO BOX/PADDING */
.welcome__description {
  margin: 0 0 clamp(20px, 4vh, 40px);
  max-width: 650px;
  font-family: 'Montserrat', sans-serif; 
  font-size: clamp(14px, 1.8vw, 18px);
  font-weight: 500;
  line-height: 1.7;
  color: #E2EAF8; 
  text-shadow: 0 2px 16px rgba(11, 20, 48, 0.9);
}

/* ============ ACTIONS ============ */
.welcome__actions {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: clamp(10px, 2vw, 20px);
  flex-wrap: wrap;
  max-width: 100%;
}

.welcome__btn {
  padding: clamp(12px, 2vh, 18px) clamp(18px, 4vw, 40px);
  border-radius: 8px;
  font-size: clamp(14px, 1.25vw, 16px);
  font-weight: 700;
  font-family: 'Montserrat', sans-serif;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
  letter-spacing: 0.04em;
  text-transform: uppercase;
  transition: transform 0.2s ease, background 0.2s ease, box-shadow 0.2s ease, border-color 0.2s ease;
}
.welcome__btn:active { transform: scale(0.98); }
.welcome__btn:focus-visible {
  outline: 3px solid #FFF6E8;
  outline-offset: 4px;
}
.welcome__btn svg {
  width: 20px;
  height: 20px;
  transition: transform 0.25s ease;
}
.welcome__btn:hover svg { transform: translateX(4px); }

.welcome__btn--primary {
  position: relative;
  overflow: hidden;
  color: #0B1430; 
  border: none;
  background: #7FA6E0; 
  box-shadow: 0 8px 24px rgba(11, 20, 48, 0.5); 
}
.welcome__btn--primary::before {
  content: '';
  position: absolute;
  top: 0;
  left: -60%;
  width: 40%;
  height: 100%;
  background: linear-gradient(100deg, transparent, rgba(255, 255, 255, 0.6), transparent);
  transform: skewX(-20deg);
  transition: left 0.6s ease;
}
.welcome__btn--primary:hover::before { left: 130%; }
.welcome__btn--primary:hover {
  background: #C9DDF5; 
  box-shadow: 0 12px 32px rgba(127, 166, 224, 0.6);
  transform: translateY(-3px);
}

.welcome__btn--secondary {
  color: #FFF6E8;
  background: #1F3570; 
  border: 2px solid #3E64B0;
  box-shadow: 0 8px 24px rgba(11, 20, 48, 0.4);
}
.welcome__btn--secondary:hover {
  background: #3E64B0;
  border-color: #7FA6E0;
  transform: translateY(-3px);
  box-shadow: 0 12px 32px rgba(62, 100, 176, 0.6);
}

/* ============ RESPONSIVE ============ */
@media (max-width: 768px) {
  .welcome {
    padding: clamp(20px, 4vh, 40px) 20px;
    justify-content: flex-start;
  }
  .welcome__logo-wrap {
    width: clamp(76px, 16vh, 110px);
    height: clamp(76px, 16vh, 110px);
  }
  .welcome__actions {
    flex-direction: column;
    width: 100%;
    max-width: 360px;
  }
  .welcome__btn {
    width: 100%;
  }
  .welcome__skyline { height: clamp(100px, 28vh, 220px); }
}

@media (max-height: 640px) {
  .welcome {
    justify-content: flex-start;
    padding-top: clamp(16px, 3vh, 24px);
    padding-bottom: clamp(16px, 3vh, 24px);
  }
  .welcome__logo-wrap {
    width: clamp(64px, 15vh, 96px);
    height: clamp(64px, 15vh, 96px);
    margin-bottom: 12px;
  }
  .welcome__heading {
    font-size: clamp(34px, 7vw, 72px);
  }
  .welcome__tagline {
    margin-bottom: 14px;
  }
  .welcome__description {
    margin-bottom: 18px;
  }
  .welcome__btn {
    padding: 12px 20px;
  }
}

@media (prefers-reduced-motion: reduce) {
  .welcome__beam, .welcome__inner,
  .welcome__logo-wrap, .welcome__btn, .welcome__btn::before {
    animation: none !important;
    transition: none !important;
  }
}
`;

function Welcome() {
  const navigate = useNavigate();

  return (
    <main className="welcome">
      <style>{css}</style>

      <div className="welcome__bg" aria-hidden="true">
        <div className="welcome__beams">
          <span className="welcome__beam welcome__beam--a" />
          <span className="welcome__beam welcome__beam--b" />
          <span className="welcome__beam welcome__beam--c" />
        </div>

        <div className="welcome__skyline">
          <svg viewBox="0 0 1440 320" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg">
            <defs>
              <linearGradient id="bldg" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#1F3570" />
                <stop offset="100%" stopColor="#0B1430" />
              </linearGradient>
              <linearGradient id="bldgLight" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#3E64B0" />
                <stop offset="100%" stopColor="#0B1430" />
              </linearGradient>
            </defs>

            <rect x="0" y="290" width="1440" height="30" fill="#0B1430" />
            <g fill="url(#bldgLight)">
              <rect x="60" y="190" width="360" height="100" />
              <rect x="60" y="178" width="360" height="12" />
            </g>
            <g fill="#FFF6E8" opacity="0.8">
              <rect x="80"  y="200" width="16" height="14" /><rect x="120" y="200" width="16" height="14" />
              <rect x="160" y="200" width="16" height="14" /><rect x="200" y="200" width="16" height="14" />
              <rect x="240" y="200" width="16" height="14" /><rect x="280" y="200" width="16" height="14" />
              <rect x="320" y="200" width="16" height="14" /><rect x="360" y="200" width="16" height="14" />
              <rect x="80"  y="240" width="16" height="14" /><rect x="120" y="240" width="16" height="14" />
              <rect x="160" y="240" width="16" height="14" /><rect x="200" y="240" width="16" height="14" />
              <rect x="240" y="240" width="16" height="14" /><rect x="280" y="240" width="16" height="14" />
              <rect x="320" y="240" width="16" height="14" /><rect x="360" y="240" width="16" height="14" />
            </g>
            <g fill="url(#bldgLight)">
              <rect x="1020" y="190" width="360" height="100" />
              <rect x="1020" y="178" width="360" height="12" />
            </g>
            <g fill="#FFF6E8" opacity="0.8">
              <rect x="1040" y="200" width="16" height="14" /><rect x="1080" y="200" width="16" height="14" />
              <rect x="1120" y="200" width="16" height="14" /><rect x="1160" y="200" width="16" height="14" />
              <rect x="1200" y="200" width="16" height="14" /><rect x="1240" y="200" width="16" height="14" />
              <rect x="1280" y="200" width="16" height="14" /><rect x="1320" y="200" width="16" height="14" />
              <rect x="1040" y="240" width="16" height="14" /><rect x="1080" y="240" width="16" height="14" />
              <rect x="1120" y="240" width="16" height="14" /><rect x="1160" y="240" width="16" height="14" />
              <rect x="1200" y="240" width="16" height="14" /><rect x="1240" y="240" width="16" height="14" />
              <rect x="1280" y="240" width="16" height="14" /><rect x="1320" y="240" width="16" height="14" />
            </g>
            <g fill="url(#bldg)">
              <rect x="520" y="150" width="400" height="140" />
              <rect x="640" y="120" width="160" height="170" />
              <polygon points="620,120 720,70 820,120" />
              <rect x="700" y="20" width="40" height="55" />
              <polygon points="690,20 720,0 750,20" />
            </g>
            <circle cx="720" cy="42" r="12" fill="#FFF6E8" opacity="0.95" />
            <circle cx="720" cy="42" r="12" fill="none" stroke="#3E64B0" strokeWidth="2" />
            <line x1="720" y1="42" x2="720" y2="34" stroke="#0B1430" strokeWidth="2" strokeLinecap="round" />
            <line x1="720" y1="42" x2="727" y2="46" stroke="#0B1430" strokeWidth="2" strokeLinecap="round" />
            <g fill="#0B1430">
              <rect x="650" y="150" width="10" height="140" />
              <rect x="672" y="150" width="10" height="140" />
              <rect x="758" y="150" width="10" height="140" />
              <rect x="780" y="150" width="10" height="140" />
            </g>
            <rect x="700" y="200" width="40" height="90" fill="#FFF6E8" opacity="0.7" />
            <rect x="700" y="200" width="40" height="90" fill="none" stroke="#C9DDF5" strokeWidth="1.5" opacity="0.8" />
            <g fill="#FFF6E8" opacity="0.8">
              <rect x="550" y="180" width="22" height="26" /><rect x="590" y="180" width="22" height="26" />
              <rect x="828" y="180" width="22" height="26" /><rect x="868" y="180" width="22" height="26" />
              <rect x="550" y="230" width="22" height="26" /><rect x="590" y="230" width="22" height="26" />
              <rect x="828" y="230" width="22" height="26" /><rect x="868" y="230" width="22" height="26" />
            </g>
            <rect x="470" y="120" width="4" height="170" fill="#0B1430" />
            <path d="M474,124 L516,136 L474,148 Z" fill="#C9DDF5" opacity="0.9" />
            <g fill="#1F3570">
              <circle cx="430" cy="278" r="22" /><rect x="427" y="278" width="6" height="20" />
              <circle cx="1000" cy="278" r="22" /><rect x="997" y="278" width="6" height="20" />
              <circle cx="120" cy="282" r="16" /><rect x="118" y="282" width="4" height="16" />
              <circle cx="1330" cy="282" r="16" /><rect x="1328" y="282" width="4" height="16" />
            </g>
            <rect x="680" y="290" width="80" height="6" fill="#1F3570" />
            <rect x="660" y="296" width="120" height="6" fill="#0B1430" />
            <rect x="640" y="302" width="160" height="6" fill="#0B1430" />
          </svg>
        </div>
      </div>

      <div className="welcome__inner">
        <div className="welcome__logo-wrap">
          <img src={logo} alt="ACAPP logo" className="welcome__logo" />
        </div>

        <div className="welcome__text-content">
          <h1 className="welcome__heading">Welcome to ACAPP!</h1>
          <p className="welcome__tagline">Your Campus. Your Community. Your ACAPP.</p>

          <p className="welcome__description">
            Welcome to the <strong>Academic Centralize</strong> platform. Your academic life, all in one place. 
            ACAPP brings campus announcements, class schedules, resources, events, and communication 
            into a single platform to keep you informed and connected.
          </p>

          <div className="welcome__actions">
            <button
              className="welcome__btn welcome__btn--primary"
              onClick={() => navigate('/login')}
            >
              Log In
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <line x1="5" y1="12" x2="19" y2="12" />
                <polyline points="12 5 19 12 12 19" />
              </svg>
            </button>

            <button
              className="welcome__btn welcome__btn--secondary"
              onClick={() => navigate('/register')}
            >
              Create Account
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <line x1="12" y1="5" x2="12" y2="19" />
                <line x1="5" y1="12" x2="19" y2="12" />
              </svg>
            </button>
          </div>
        </div>
      </div>
    </main>
  );
}

export default Welcome;