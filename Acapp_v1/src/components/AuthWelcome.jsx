function AuthWelcome({ mode }) {
  const isRegister = mode === 'register';

  return (
    <aside className="auth-promo">
      <div className="auth-promo-copy">
        <p className="auth-promo-eyebrow">ACAPP</p>
        <h2>Academic Centralized App</h2>
        <p>
          {isRegister
            ? 'Create your account to keep your academic world connected.'
            : 'Everything You Need for Your Academic Journey, All in One Place.'}
        </p>
      </div>

      <svg className="auth-promo-art" viewBox="0 0 440 320" role="img" aria-label="Illustration of students learning together">
        <ellipse cx="221" cy="286" rx="157" ry="15" fill="rgba(8, 30, 58, .25)" />
        <rect x="133" y="52" width="174" height="208" rx="15" fill="#f1f6ff" />
        <rect x="151" y="72" width="76" height="10" rx="5" fill="#79a8e8" />
        <circle cx="163" cy="112" r="8" fill="#4d8edc" />
        <rect x="180" y="107" width="93" height="7" rx="3.5" fill="#bdcfe8" />
        <rect x="180" y="119" width="70" height="5" rx="2.5" fill="#d3dfef" />
        <circle cx="163" cy="150" r="8" fill="#d8a85f" />
        <rect x="180" y="145" width="93" height="7" rx="3.5" fill="#bdcfe8" />
        <rect x="180" y="157" width="58" height="5" rx="2.5" fill="#d3dfef" />
        <circle cx="163" cy="188" r="8" fill="#7fb5a2" />
        <rect x="180" y="183" width="93" height="7" rx="3.5" fill="#bdcfe8" />
        <rect x="180" y="195" width="73" height="5" rx="2.5" fill="#d3dfef" />
        <path d="M92 271c2-46 16-69 42-69 20 0 31 16 34 47l-3 22H92z" fill="#eaa154" />
        <circle cx="132" cy="173" r="20" fill="#f4cba7" />
        <path d="M112 172c0-22 13-34 31-31 12 2 17 10 18 20-10-4-18-8-27-15-4 9-11 17-22 22z" fill="#3c2954" />
        <path d="M108 248l-14 37m53-34 11 34" stroke="#f4cba7" strokeWidth="10" strokeLinecap="round" />
        <path d="M324 271c-1-40-10-60-30-60-19 0-30 20-31 60h61z" fill="#79a8e8" />
        <circle cx="293" cy="184" r="19" fill="#d99d75" />
        <path d="M274 182c0-19 11-31 25-29 12 1 18 10 17 21-9-1-16-5-23-12-4 9-10 15-19 20z" fill="#312342" />
        <path d="M277 264l-8 21m35-21 8 21" stroke="#d99d75" strokeWidth="9" strokeLinecap="round" />
        <rect x="236" y="218" width="80" height="47" rx="5" fill="#2d66b3" />
        <path d="M228 266h97l-8 8h-80z" fill="#dbe8f9" />
        <path d="M255 231h41" stroke="#a9c8ef" strokeWidth="4" strokeLinecap="round" />
        <path d="M255 242h29" stroke="#a9c8ef" strokeWidth="4" strokeLinecap="round" />
        <circle cx="92" cy="94" r="5" fill="#c6e0ff" />
        <circle cx="347" cy="117" r="7" fill="#f1d49a" />
        <path d="M343 77v14m-7-7h14" stroke="#c6e0ff" strokeWidth="3" strokeLinecap="round" />
      </svg>

    </aside>
  );
}

export default AuthWelcome;
