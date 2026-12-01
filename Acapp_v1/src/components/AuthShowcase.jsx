export default function AuthShowcase({ mode }) {
  const isRegister = mode === 'register';

  return (
    <aside className="auth-showcase" aria-label="About ACAPP">
      <div className="auth-showcase-kicker">
        <span className="auth-showcase-live-dot" />
        ACADEMIC LIFE, IN SYNC
      </div>
      <h2>
        {isRegister ? 'Start your next' : 'Welcome back to'}
        <span>{isRegister ? ' chapter.' : ' your campus.'}</span>
      </h2>
      <p className="auth-showcase-description">
        {isRegister
          ? 'Create your account and bring classes, campus updates, and your academic progress together.'
          : 'A calmer way to keep up with classes, campus updates, and the work ahead.'}
      </p>

      <div className="auth-showcase-features">
        <div className="auth-showcase-feature">
          <span className="auth-showcase-feature-mark">01</span>
          <span>
            <strong>Stay organized</strong>
            <small>Schedules, deadlines, and classes</small>
          </span>
        </div>
        <div className="auth-showcase-feature">
          <span className="auth-showcase-feature-mark is-green">02</span>
          <span>
            <strong>Stay connected</strong>
            <small>Updates and resources in one place</small>
          </span>
        </div>
        <div className="auth-showcase-feature">
          <span className="auth-showcase-feature-mark is-violet">03</span>
          <span>
            <strong>Keep making progress</strong>
            <small>Your academic journey, at a glance</small>
          </span>
        </div>
      </div>

      <p className="auth-showcase-note">
        <span aria-hidden="true">✦</span> One connected campus community
      </p>
    </aside>
  );
}
