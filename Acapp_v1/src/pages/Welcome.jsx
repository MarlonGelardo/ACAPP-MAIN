import { useNavigate } from 'react-router-dom';
import logo from '../assets/logo.png';

const css = `
@import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700;800&family=Space+Grotesk:wght@400;500;600;700&display=swap');
.welcome,.welcome *{box-sizing:border-box}.welcome{--blue:#3546d8;--deep:#202b91;--lav:#e9ebff;--ink:#171a35;min-height:100vh;min-height:100dvh;background:#f7f8ff;color:var(--ink);font-family:'DM Sans',sans-serif;overflow:hidden}
.welcome__top{height:82px;padding:0 clamp(22px,6vw,86px);display:flex;align-items:center;justify-content:space-between;border-bottom:1px solid #e7e9f5;background:#fff;position:relative;z-index:2}.welcome__brand{display:flex;align-items:center;gap:11px;text-decoration:none;color:var(--ink)}.welcome__brand img{width:43px;height:43px;object-fit:contain}.welcome__brand span{font:700 19px 'Space Grotesk',sans-serif;letter-spacing:.1em}.welcome__top-links{display:flex;align-items:center;gap:28px}.welcome__top-links button{border:0;background:none;color:#565b78;font:600 13px 'DM Sans',sans-serif;cursor:pointer}.welcome__top-links button:hover{color:var(--blue)}.welcome__top-links .welcome__top-cta{padding:12px 19px;background:var(--blue);border-radius:8px;color:white}.welcome__top-links .welcome__top-cta:hover{background:var(--deep);color:white}
.welcome__main{max-width:1480px;min-height:calc(100vh - 82px);min-height:calc(100dvh - 82px);margin:auto;padding:clamp(40px,7vh,86px) clamp(22px,7vw,100px);display:grid;grid-template-columns:minmax(310px,.85fr) minmax(440px,1.15fr);align-items:center;gap:clamp(45px,8vw,120px);position:relative}.welcome__main:before{content:'AC';position:absolute;right:4%;top:-.18em;font:700 clamp(230px,36vw,500px)/1 'Space Grotesk',sans-serif;letter-spacing:-.12em;color:#eef0ff;z-index:0;pointer-events:none}.welcome__intro{position:relative;z-index:1;max-width:530px}.welcome__kicker{display:flex;align-items:center;gap:10px;margin:0 0 22px;color:var(--blue);font-size:11px;font-weight:800;letter-spacing:.16em;text-transform:uppercase}.welcome__kicker i{width:8px;height:8px;border-radius:50%;background:#6d79f3;box-shadow:0 0 0 5px #e4e7ff}.welcome__title{margin:0;font:700 clamp(54px,7.2vw,94px)/.99 'Space Grotesk',sans-serif;letter-spacing:-.075em}.welcome__title span{display:block;color:var(--blue)}.welcome__description{max-width:450px;margin:22px 0 28px;color:#656a84;font-size:16px;line-height:1.75}.welcome__buttons{display:flex;align-items:center;gap:19px;flex-wrap:wrap}.welcome__button{min-height:51px;padding:0 21px;display:inline-flex;align-items:center;justify-content:center;gap:12px;border:0;border-radius:8px;font:700 13px 'DM Sans',sans-serif;cursor:pointer;transition:transform .18s,background .18s}.welcome__button:hover{transform:translateY(-2px)}.welcome__button--primary{background:var(--blue);color:white;box-shadow:0 8px 19px #3546d833}.welcome__button--primary:hover{background:var(--deep)}.welcome__button--secondary{padding-inline:4px;background:transparent;color:#515673}.welcome__button--secondary:hover{color:var(--blue)}
.welcome__preview{position:relative;z-index:1;min-height:510px;display:flex;align-items:center;justify-content:center}.welcome__halo{position:absolute;width:min(42vw,510px);height:min(42vw,510px);border:1px solid #dfe2ff;border-radius:50%;background:radial-gradient(circle,#eef0ff 0 48%,#f6f7ff 49% 68%,transparent 69%)}.welcome__app{position:relative;width:min(100%,510px);padding:24px;background:#fff;border:1px solid #e6e8f7;border-radius:20px;box-shadow:0 24px 70px #29358c20;transform:rotate(-2deg)}.welcome__app-head{display:flex;align-items:center;justify-content:space-between;padding-bottom:17px;border-bottom:1px solid #eff0f8}.welcome__app-title{display:flex;align-items:center;gap:10px;font:700 15px 'Space Grotesk',sans-serif}.welcome__app-mark{width:34px;height:34px;border-radius:10px;background:#eceeff;display:grid;place-items:center}.welcome__app-mark img{width:25px;height:25px;object-fit:contain}.welcome__avatar{width:30px;height:30px;border-radius:50%;background:linear-gradient(135deg,#aeb5ff,#5969e8);border:3px solid #f0f1ff}.welcome__app-greeting{margin:20px 0 14px;color:#797e98;font-size:11px}.welcome__app-greeting strong{display:block;margin-top:4px;color:var(--ink);font:600 20px 'Space Grotesk',sans-serif}.welcome__cards{display:grid;grid-template-columns:1.12fr .88fr;gap:12px}.welcome__card{padding:15px;border-radius:13px;background:#f7f8ff;border:1px solid #eff0fa;min-height:118px}.welcome__card-label{display:flex;justify-content:space-between;align-items:center;color:#717692;font-size:10px;font-weight:700}.welcome__card-label b{width:25px;height:25px;display:grid;place-items:center;border-radius:8px;background:#e7eaff;color:var(--blue);font-size:13px}.welcome__event{margin-top:14px;display:flex;gap:10px;align-items:center}.welcome__date{width:36px;height:39px;border-radius:8px;background:#fff;text-align:center;padding-top:5px;color:var(--blue);font-size:9px;font-weight:800}.welcome__date strong{display:block;font-size:15px}.welcome__event-copy strong{display:block;font-size:11px}.welcome__event-copy small{color:#8589a0;font-size:9px}.welcome__schedule{margin-top:10px;display:grid;gap:8px}.welcome__schedule span{height:7px;background:#e7e9f8;border-radius:6px}.welcome__schedule span:nth-child(2){width:74%;background:#cdd2ff}.welcome__schedule span:nth-child(3){width:88%}.welcome__wide{grid-column:1/-1;min-height:96px;display:flex;align-items:center;gap:13px;background:#3546d8;color:white;border:0;position:relative;overflow:hidden}.welcome__wide:after{content:'';position:absolute;width:130px;height:130px;border:1px solid #ffffff35;border-radius:50%;right:20px;top:-55px;box-shadow:0 0 0 16px #ffffff12,0 0 0 32px #ffffff0b}.welcome__wide .welcome__card-label{color:#e1e4ff}.welcome__wide .welcome__card-label b{background:#ffffff24;color:white}.welcome__resource-icon{flex:0 0 38px;height:38px;display:grid;place-items:center;border-radius:11px;background:#ffffff22;font-size:17px}.welcome__resource-text strong{display:block;font-size:12px}.welcome__resource-text small{color:#d8dcff;font-size:10px}.welcome__stamp{position:absolute;right:-7px;bottom:15%;z-index:2;width:99px;height:99px;border-radius:50%;background:#f2c96c;color:#292044;display:grid;place-items:center;text-align:center;font-size:9px;font-weight:800;letter-spacing:.1em;transform:rotate(10deg);box-shadow:0 8px 20px #1c26652b}.welcome__stamp span{font-size:21px;line-height:1}
@media(max-width:850px){.welcome__main{grid-template-columns:1fr;gap:35px;padding-top:56px}.welcome__intro{max-width:650px}.welcome__main:before{right:-5%;top:5%;font-size:350px}.welcome__preview{min-height:440px}.welcome__halo{width:380px;height:380px}}
@media(max-width:560px){.welcome__top{height:70px;padding-inline:16px}.welcome__brand img{width:38px;height:38px}.welcome__top-links{gap:12px}.welcome__top-links button{font-size:12px}.welcome__top-links .welcome__top-cta{padding:10px 12px}.welcome__top-links button:first-child{display:none}.welcome__main{min-height:calc(100dvh - 70px);padding:48px 20px 28px;gap:22px}.welcome__title{font-size:clamp(50px,14vw,72px)}.welcome__description{font-size:14px}.welcome__preview{min-height:360px}.welcome__app{padding:17px;border-radius:16px}.welcome__halo{width:300px;height:300px}.welcome__stamp{width:75px;height:75px;right:-5px;bottom:5%;font-size:7px}.welcome__stamp span{font-size:17px}}
@media(prefers-reduced-motion:reduce){.welcome__button{transition:none}}
`;

function Welcome() {
  const navigate = useNavigate();
  return (
    <main className="welcome">
      <style>{css}</style>
      <header className="welcome__top">
        <a className="welcome__brand" href="#home" aria-label="ACAPP home"><img src={logo} alt=""/><span>ACAPP</span></a>
        <nav className="welcome__top-links" aria-label="Main navigation">
          <button type="button" onClick={() => document.getElementById('preview')?.scrollIntoView({ behavior: 'smooth' })}>Explore</button>
          <button type="button" onClick={() => navigate('/login')}>Log in</button>
          <button type="button" className="welcome__top-cta" onClick={() => navigate('/register')}>Create account <span aria-hidden="true">↗</span></button>
        </nav>
      </header>
      <section className="welcome__main" id="home">
        <div className="welcome__intro">
          <p className="welcome__kicker"><i/>Your academic home base</p>
          <h1 className="welcome__title">Less searching.<span>More learning.</span></h1>
          <p className="welcome__description">ACAPP brings the everyday essentials of campus life into one clear, connected space. Keep up with classes, find your resources, and stay in the loop.</p>
          <div className="welcome__buttons">
            <button className="welcome__button welcome__button--primary" onClick={() => navigate('/register')}>Join ACAPP <span aria-hidden="true">→</span></button>
            <button className="welcome__button welcome__button--secondary" onClick={() => navigate('/login')}>I have an account</button>
          </div>
        </div>
        <div className="welcome__preview" id="preview" aria-label="Preview of the ACAPP student dashboard">
          <div className="welcome__halo"/>
          <div className="welcome__app">
            <div className="welcome__app-head"><div className="welcome__app-title"><span className="welcome__app-mark"><img src={logo} alt=""/></span> ACAPP <span style={{color:'#8c91a9',fontWeight:500}}> / My campus</span></div><span className="welcome__avatar"/></div>
            <p className="welcome__app-greeting">YOUR DAY AT A GLANCE<strong>Welcome back, Alex</strong></p>
            <div className="welcome__cards">
              <div className="welcome__card"><div className="welcome__card-label">UP NEXT <b>◷</b></div><div className="welcome__event"><div className="welcome__date">TODAY<strong>10</strong></div><div className="welcome__event-copy"><strong>Campus announcements</strong><small>Stay up to date</small></div></div></div>
              <div className="welcome__card"><div className="welcome__card-label">MY SCHEDULE <b>▦</b></div><div className="welcome__schedule"><span/><span/><span/></div></div>
              <div className="welcome__card welcome__wide"><span className="welcome__resource-icon">✧</span><div className="welcome__resource-text"><strong>Everything you need for class</strong><small>Learning materials, organized in one place</small></div><div className="welcome__card-label"><b>→</b></div></div>
            </div>
          </div>
          <div className="welcome__stamp">CAMPUS<br/><span>✳</span><br/>CONNECTED</div>
        </div>
      </section>
    </main>
  );
}

export default Welcome;
