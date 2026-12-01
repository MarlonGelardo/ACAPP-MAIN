import { useNavigate } from 'react-router-dom';
import logo from '../assets/logo.png';

const css = `
.acapp-welcome {
  min-height: 100vh;
  min-height: 100dvh;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 32px 24px;
  box-sizing: border-box;
  color: #ffffff;
  font-family: Inter, 'Segoe UI', system-ui, -apple-system, sans-serif;
  background:
    radial-gradient(1.5px 1.5px at 12% 18%, rgba(255,255,255,.85), transparent),
    radial-gradient(1px 1px at 28% 72%, rgba(255,255,255,.6), transparent),
    radial-gradient(2px 2px at 44% 30%, rgba(125,211,252,.9), transparent),
    radial-gradient(1px 1px at 63% 12%, rgba(255,255,255,.7), transparent),
    radial-gradient(1.5px 1.5px at 78% 58%, rgba(255,255,255,.7), transparent),
    radial-gradient(2px 2px at 90% 24%, rgba(125,211,252,.8), transparent),
    radial-gradient(1px 1px at 86% 86%, rgba(255,255,255,.6), transparent),
    radial-gradient(1px 1px at 8% 90%, rgba(255,255,255,.6), transparent),
    radial-gradient(ellipse at 50% 0%, #03284d 0%, #01152c 55%, #011026 100%);
}
.acapp-welcome__inner {
  width: 100%;
  max-width: 400px;
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
}
.acapp-welcome__logo-wrap {
  width: 148px;
  height: 148px;
  border-radius: 50%;
  display: grid;
  place-items: center;
  background: radial-gradient(circle, rgba(255,255,255,.96) 0%, rgba(224,242,254,.92) 100%);
  box-shadow: 0 0 0 10px rgba(39,118,208,.18), 0 0 60px rgba(39,118,208,.5);
  margin-bottom: 36px;
}
.acapp-welcome__logo { width: 92px; height: 92px; object-fit: contain; }
.acapp-welcome__title {
  margin: 0 0 12px;
  font-size: clamp(30px, 6vw, 40px);
  font-weight: 800;
  line-height: 1.15;
  letter-spacing: -0.01em;
}
.acapp-welcome__subtitle {
  margin: 0 0 20px;
  max-width: 32ch;
  font-size: 16px;
  line-height: 1.6;
  color: #cfe3f7;
}
.acapp-welcome__roles {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
  justify-content: center;
  margin: 0 0 40px;
  padding: 0;
  list-style: none;
}
.acapp-welcome__roles li {
  padding: 6px 14px;
  border-radius: 999px;
  font-size: 13px;
  font-weight: 600;
  color: #bae6fd;
  background: #0d325e;
  border: 1px solid #123b67;
}
.acapp-welcome__actions {
  width: 100%;
  display: flex;
  flex-direction: column;
  gap: 12px;
}
.acapp-welcome__btn {
  width: 100%;
  padding: 16px;
  border-radius: 14px;
  font-size: 16px;
  font-weight: 700;
  font-family: inherit;
  cursor: pointer;
  transition: transform .15s ease, background-color .15s ease, box-shadow .15s ease;
}
.acapp-welcome__btn:active { transform: scale(.98); }
.acapp-welcome__btn:focus-visible { outline: 3px solid #7dd3fc; outline-offset: 3px; }
.acapp-welcome__btn--primary {
  color: #fff;
  border: none;
  background: linear-gradient(90deg, #1e50d8 0%, #2776d0 100%);
  box-shadow: 0 8px 24px rgba(30,80,216,.4);
}
.acapp-welcome__btn--primary:hover { background: linear-gradient(90deg, #1a47c2 0%, #2268b8 100%); }
.acapp-welcome__btn--secondary {
  color: #fff;
  background: #0d325e;
  border: 1.5px solid #2776d0;
}
.acapp-welcome__btn--secondary:hover { background: #123b67; }

/* One entrance moment: the logo glow breathes once on load */
@keyframes acapp-glow {
  from { box-shadow: 0 0 0 0 rgba(125,211,252,0), 0 0 0 rgba(56,189,248,0); }
}
.acapp-welcome__logo-wrap { animation: acapp-glow 1.2s ease-out; }
@media (prefers-reduced-motion: reduce) {
  .acapp-welcome__logo-wrap { animation: none; }
  .acapp-welcome__btn { transition: none; }
}
`;

function Welcome() {
  const navigate = useNavigate();

  return (
    <main className="acapp-welcome">
      <style>{css}</style>

      <div className="acapp-welcome__inner">
        <div className="acapp-welcome__logo-wrap">
          <img src={logo} alt="ACAPP logo" className="acapp-welcome__logo" />
        </div>

        <h1 className="acapp-welcome__title">Welcome to ACAPP</h1>
        <p className="acapp-welcome__subtitle">
          Everything you need for your academic journey, all in one place.
        </p>

        <ul className="acapp-welcome__roles" aria-label="Available for">
          <li>Students</li>
          <li>Faculty</li>
          <li>Admins</li>
        </ul>

        <div className="acapp-welcome__actions">
          <button
            className="acapp-welcome__btn acapp-welcome__btn--primary"
            onClick={() => navigate('/login')}
          >
            Log in
          </button>
          <button
            className="acapp-welcome__btn acapp-welcome__btn--secondary"
            onClick={() => navigate('/register')}
          >
            Create account
          </button>
        </div>
      </div>
    </main>
  );
}

export default Welcome;