import ChatInbox from '../../components/ChatInbox';
import FacultyBottomNav from '../../components/FacultyBottomNav';

export default function FacultyInbox() {
  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Bebas+Neue&family=Montserrat:wght@400;500;600;700;800&display=swap');

        /* =====================================================
           ACAPP · Faculty Inbox
           Same navy / royal / sky + gold system as the dashboard
           ===================================================== */

        .chat-inbox-container {
          --inbox-navy: #0a2a5e;
          --inbox-royal: #1d5eab;
          --inbox-sky: #74bcff;
          --inbox-gold: #f2b544;
          --inbox-ink: #0c2347;
          --inbox-muted: #5b6b80;
          --inbox-faint: #94a3b8;
          --inbox-line: #dbe7f3;
          --inbox-ease: cubic-bezier(0.16, 1, 0.3, 1);
        }

        /* 1. Montserrat everywhere (unchanged) */
        .chat-inbox-container,
        .chat-sidebar,
        .chat-main-panel,
        .chat-message-list,
        .chat-input-area,
        input,
        textarea,
        button {
          font-family: 'Montserrat', -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif !important;
        }

        /* 2. Bebas Neue for main headers only (unchanged list, bigger sizing) */
        .chat-inbox-container h1,
        .chat-inbox-container h2,
        .chat-header-title,
        .chat-contact-name,
        .chat-message-sender,
        .chat-sidebar-title {
          font-family: 'Bebas Neue', sans-serif !important;
          letter-spacing: 1px !important;
          font-weight: 400 !important;
        }

        .chat-sidebar-title,
        .chat-inbox-container h1 {
          font-size: 34px !important;
          line-height: 1 !important;
          letter-spacing: 1.5px !important;
          color: var(--inbox-ink) !important;
        }

        /* gold underline that draws in under the sidebar title */
        .chat-sidebar-title {
          position: relative;
          display: inline-block;
          padding-bottom: 8px;
        }

        .chat-sidebar-title::after {
          content: '';
          position: absolute;
          left: 0;
          bottom: 0;
          width: 44px;
          height: 4px;
          border-radius: 4px;
          background: linear-gradient(90deg, var(--inbox-gold), #f8d58a);
          transform-origin: left;
          animation: inbox-grow 700ms 200ms var(--inbox-ease) both;
        }

        .chat-contact-name {
          font-size: 20px !important;
          letter-spacing: 0.8px !important;
          color: var(--inbox-ink) !important;
        }

        /* page background: soft academic gradient */
        .chat-inbox-container {
          background:
            radial-gradient(circle at 96% 2%, rgba(116, 188, 255, 0.22), transparent 26%),
            radial-gradient(circle at 0% 60%, rgba(29, 94, 171, 0.06), transparent 30%),
            linear-gradient(180deg, #eaf5ff 0%, #f5f9fd 45%, #edf6fa 100%) !important;
          background-color: #f8fafc !important;
          animation: inbox-fade 500ms ease both;
        }

        /* 3. Active menu state (unchanged) */
        .chat-sidebar a.active,
        .chat-sidebar .active,
        .chat-sidebar [aria-current="page"],
        .chat-sidebar .nav-item.active,
        .chat-sidebar .menu-item.active {
          background-color: rgba(59, 130, 246, 0.2) !important;
          border: 1px solid rgba(147, 197, 253, 0.6) !important;
          border-radius: 12px !important;
        }

        .chat-sidebar a.active svg,
        .chat-sidebar a.active svg path,
        .chat-sidebar .active svg,
        .chat-sidebar .active svg path {
          fill: transparent !important;
          fill-opacity: 0 !important;
          stroke: #ffffff !important;
          stroke-width: 2 !important;
        }

        /* =====================================================
           Sidebar / conversation list
           ===================================================== */
        .chat-sidebar {
          background: rgba(255, 255, 255, 0.92) !important;
          border-right: 1px solid var(--inbox-line) !important;
          animation: inbox-slide-in 600ms var(--inbox-ease) both;
        }

        /* search field in the sidebar */
        .chat-sidebar input {
          padding: 12px 16px !important;
          border: 1.5px solid var(--inbox-line) !important;
          border-radius: 14px !important;
          background: #f4f8fd !important;
          color: var(--inbox-ink) !important;
          font-size: 13px !important;
          font-weight: 500 !important;
          outline: none !important;
          transition: border-color 200ms ease, box-shadow 200ms ease, background-color 200ms ease !important;
        }

        .chat-sidebar input::placeholder {
          color: var(--inbox-faint) !important;
          font-weight: 400 !important;
        }

        .chat-sidebar input:focus {
          border-color: #2563eb !important;
          background: #ffffff !important;
          box-shadow: 0 0 0 4px rgba(37, 99, 235, 0.14) !important;
        }

        /* conversation rows */
        .chat-contact,
        .chat-contact-item,
        .chat-list-item,
        .chat-conversation,
        .chat-thread,
        .contact-item {
          position: relative;
          border-radius: 16px !important;
          transition: transform 260ms var(--inbox-ease), background-color 200ms ease, box-shadow 260ms ease !important;
          animation: inbox-rise 500ms var(--inbox-ease) both;
        }

        .chat-contact:nth-child(1), .chat-contact-item:nth-child(1), .chat-list-item:nth-child(1), .chat-conversation:nth-child(1), .chat-thread:nth-child(1), .contact-item:nth-child(1) { animation-delay: 80ms; }
        .chat-contact:nth-child(2), .chat-contact-item:nth-child(2), .chat-list-item:nth-child(2), .chat-conversation:nth-child(2), .chat-thread:nth-child(2), .contact-item:nth-child(2) { animation-delay: 140ms; }
        .chat-contact:nth-child(3), .chat-contact-item:nth-child(3), .chat-list-item:nth-child(3), .chat-conversation:nth-child(3), .chat-thread:nth-child(3), .contact-item:nth-child(3) { animation-delay: 200ms; }
        .chat-contact:nth-child(4), .chat-contact-item:nth-child(4), .chat-list-item:nth-child(4), .chat-conversation:nth-child(4), .chat-thread:nth-child(4), .contact-item:nth-child(4) { animation-delay: 260ms; }
        .chat-contact:nth-child(n+5), .chat-contact-item:nth-child(n+5), .chat-list-item:nth-child(n+5), .chat-conversation:nth-child(n+5), .chat-thread:nth-child(n+5), .contact-item:nth-child(n+5) { animation-delay: 320ms; }

        .chat-contact:hover,
        .chat-contact-item:hover,
        .chat-list-item:hover,
        .chat-conversation:hover,
        .chat-thread:hover,
        .contact-item:hover {
          background: #eef5fd !important;
          transform: translateX(4px);
          box-shadow: 0 8px 18px -10px rgba(30, 78, 127, 0.35);
        }

        .chat-contact:active,
        .chat-contact-item:active,
        .chat-list-item:active,
        .chat-conversation:active,
        .chat-thread:active,
        .contact-item:active {
          transform: scale(0.98);
        }

        /* selected conversation: gold accent bar */
        .chat-contact.active,
        .chat-contact.selected,
        .chat-contact-item.active,
        .chat-contact-item.selected,
        .chat-list-item.active,
        .chat-list-item.selected,
        .chat-conversation.active,
        .chat-conversation.selected,
        .chat-thread.active,
        .chat-thread.selected,
        .contact-item.active,
        .contact-item.selected {
          background: #e4efff !important;
          box-shadow: inset 0 0 0 1.5px #b9d2ee !important;
        }

        .chat-contact.active::before,
        .chat-contact.selected::before,
        .chat-contact-item.active::before,
        .chat-contact-item.selected::before,
        .chat-list-item.active::before,
        .chat-list-item.selected::before,
        .chat-conversation.active::before,
        .chat-conversation.selected::before,
        .chat-thread.active::before,
        .chat-thread.selected::before,
        .contact-item.active::before,
        .contact-item.selected::before {
          content: '';
          position: absolute;
          top: 14px;
          bottom: 14px;
          left: 0;
          width: 4px;
          border-radius: 0 4px 4px 0;
          background: var(--inbox-gold);
          animation: inbox-grow-y 380ms var(--inbox-ease) both;
        }

        /* unread badge */
        .chat-unread,
        .chat-unread-badge,
        .unread-badge {
          min-width: 22px !important;
          padding: 2px 7px !important;
          border-radius: 999px !important;
          background: var(--inbox-gold) !important;
          color: #3a2a00 !important;
          font-size: 11px !important;
          font-weight: 800 !important;
          animation: inbox-pulse 2.4s infinite;
        }

        /* 4. LEFT-SIDE LIST AVATAR (keep as SA) */
        .chat-avatar,
        .avatar,
        .contact-avatar,
        .chat-list-avatar {
          width: 48px !important;
          height: 48px !important;
          min-width: 48px !important;
          min-height: 48px !important;
          border-radius: 14px !important;
          background: linear-gradient(135deg, #eff6ff 0%, #dbeafe 100%) !important;
          color: #1e3a8a !important;
          display: flex !important;
          align-items: center !important;
          justify-content: center !important;
          text-align: center !important;
          font-family: 'Montserrat', sans-serif !important;
          font-size: 16px !important;
          font-weight: 800 !important;
          letter-spacing: 0 !important;
          line-height: 1 !important;
          padding: 0 !important;
          margin: 0 !important;
          border: 2px solid #ffffff !important;
          box-shadow: 0 2px 6px rgba(0, 0, 0, 0.06) !important;
          text-transform: uppercase !important;
          transition: transform 300ms var(--inbox-ease), box-shadow 300ms ease !important;
        }

        .chat-contact:hover .chat-avatar,
        .chat-contact:hover .contact-avatar,
        .chat-contact:hover .chat-list-avatar,
        .chat-contact-item:hover .chat-avatar,
        .chat-contact-item:hover .contact-avatar,
        .chat-list-item:hover .chat-avatar,
        .chat-list-item:hover .chat-list-avatar,
        .contact-item:hover .avatar,
        .contact-item:hover .contact-avatar {
          transform: scale(1.08) rotate(-4deg);
          box-shadow: 0 8px 16px -6px rgba(30, 78, 127, 0.4) !important;
        }

        /* =====================================================
           Chat panel
           ===================================================== */
        .chat-main-panel {
          background: transparent !important;
          animation: inbox-fade 600ms 100ms ease both;
        }

        /* header: navy gradient with notebook lines */
        .chat-main-header,
        .chat-header {
          position: relative;
          background:
            linear-gradient(90deg, transparent 42px, rgba(255, 255, 255, 0.1) 42px, rgba(255, 255, 255, 0.1) 43px, transparent 43px),
            repeating-linear-gradient(180deg, transparent 0, transparent 23px, rgba(255, 255, 255, 0.05) 23px, rgba(255, 255, 255, 0.05) 24px),
            linear-gradient(128deg, #081f48 0%, #123b77 45%, #1d5eab 100%) !important;
          border-bottom: 3px solid var(--inbox-gold) !important;
          box-shadow: 0 10px 24px -14px rgba(10, 42, 94, 0.7) !important;
          color: #ffffff !important;
          animation: inbox-drop 600ms var(--inbox-ease) both;
        }

        .chat-main-header *,
        .chat-header * {
          color: inherit;
        }

        .chat-header-title {
          font-size: 28px !important;
          letter-spacing: 1.2px !important;
          color: #ffffff !important;
        }

        /* 5. RIGHT-SIDE CHAT HEADER AVATAR -> back button (unchanged behaviour) */
        .chat-header-avatar,
        .chat-profile-avatar,
        .chat-main-header .avatar,
        .chat-header .avatar {
          width: 44px !important;
          height: 44px !important;
          min-width: 44px !important;
          min-height: 44px !important;
          border-radius: 50% !important;
          background: #ffffff !important;
          border: 1px solid #e2e8f0 !important;
          box-shadow: 0 2px 4px rgba(0, 0, 0, 0.05) !important;
          cursor: pointer !important;
          position: relative !important;
          display: flex !important;
          align-items: center !important;
          justify-content: center !important;
          color: transparent !important;
          transition: transform 260ms var(--inbox-ease), box-shadow 260ms ease !important;
        }

        .chat-header-avatar:hover,
        .chat-profile-avatar:hover,
        .chat-main-header .avatar:hover,
        .chat-header .avatar:hover {
          transform: translateX(-3px) scale(1.05);
          box-shadow: 0 8px 16px rgba(0, 0, 0, 0.25) !important;
        }

        .chat-header-avatar:active,
        .chat-profile-avatar:active,
        .chat-main-header .avatar:active,
        .chat-header .avatar:active {
          transform: scale(0.94);
        }

        .chat-header-avatar span, .chat-header-avatar div,
        .chat-profile-avatar span, .chat-profile-avatar div,
        .chat-main-header .avatar span, .chat-main-header .avatar div,
        .chat-header .avatar span, .chat-header .avatar div {
          display: none !important;
        }

        .chat-header-avatar::before,
        .chat-profile-avatar::before,
        .chat-main-header .avatar::before,
        .chat-header .avatar::before {
          content: '' !important;
          position: absolute !important;
          top: 0; left: 0; right: 0; bottom: 0;
          background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='24' height='24' viewBox='0 0 24 24' fill='none' stroke='%230f172a' stroke-width='2.5' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M19 12H5M12 5l-7 7 7 7'/%3E%3C/svg%3E") !important;
          background-position: center !important;
          background-repeat: no-repeat !important;
          background-size: 20px !important;
        }

        /* message area: faint school doodles (caps, books, pencils) */
        .chat-message-list {
          background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='180' height='180' viewBox='0 0 180 180' fill='none' stroke='%231d5eab' stroke-opacity='0.07' stroke-width='1.6' stroke-linecap='round' stroke-linejoin='round'%3E%3Cg transform='translate(20 24) scale(1.5)'%3E%3Cpath d='M22 10 12 5 2 10l10 5z'/%3E%3Cpath d='M6 12v5c3 2 9 2 12 0v-5'/%3E%3Cpath d='M22 10v6'/%3E%3C/g%3E%3Cg transform='translate(112 100) scale(1.4)'%3E%3Cpath d='M12 20h9'/%3E%3Cpath d='M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z'/%3E%3C/g%3E%3Cg transform='translate(108 16) scale(1.3)'%3E%3Cpath d='M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z'/%3E%3Cpath d='M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z'/%3E%3C/g%3E%3Cg transform='translate(24 112) scale(1.3)'%3E%3Ccircle cx='12' cy='12' r='9'/%3E%3Cpath d='M12 7v5l3 2'/%3E%3C/g%3E%3C/svg%3E") !important;
          background-size: 180px 180px !important;
          scroll-behavior: smooth;
        }

        /* message bubbles */
        .chat-message,
        .message-item {
          animation: inbox-rise 420ms var(--inbox-ease) both;
        }

        .chat-bubble,
        .message-bubble,
        .bubble {
          padding: 11px 16px !important;
          border: 1px solid var(--inbox-line) !important;
          border-radius: 18px 18px 18px 6px !important;
          background: #ffffff !important;
          color: var(--inbox-ink) !important;
          font-size: 13px !important;
          font-weight: 500 !important;
          line-height: 1.55 !important;
          box-shadow: 0 6px 14px -8px rgba(15, 35, 71, 0.2) !important;
          transition: transform 220ms var(--inbox-ease), box-shadow 220ms ease !important;
        }

        .chat-bubble:hover,
        .message-bubble:hover,
        .bubble:hover {
          transform: translateY(-2px);
          box-shadow: 0 12px 20px -10px rgba(15, 35, 71, 0.3) !important;
        }

        .chat-message.sent .chat-bubble, .chat-message.own .chat-bubble, .chat-message.mine .chat-bubble, .chat-message.outgoing .chat-bubble,
        .message-item.sent .message-bubble, .message-item.own .message-bubble, .message-item.mine .message-bubble, .message-item.outgoing .message-bubble,
        .chat-message.sent .bubble, .chat-message.own .bubble, .chat-message.mine .bubble,
        .chat-bubble.sent, .chat-bubble.own, .chat-bubble.mine, .chat-bubble.outgoing,
        .message-bubble.sent, .message-bubble.own, .message-bubble.mine, .message-bubble.outgoing,
        .bubble.sent, .bubble.own, .bubble.mine, .bubble.outgoing {
          border-color: transparent !important;
          border-radius: 18px 18px 6px 18px !important;
          background: linear-gradient(135deg, #123b77 0%, #2468b0 100%) !important;
          color: #ffffff !important;
          box-shadow: 0 10px 18px -8px rgba(18, 59, 119, 0.5) !important;
        }

        .chat-message-sender {
          font-size: 16px !important;
          letter-spacing: 0.8px !important;
          color: var(--inbox-royal) !important;
        }

        /* =====================================================
           Composer
           ===================================================== */
        .chat-input-area {
          background: rgba(255, 255, 255, 0.95) !important;
          border-top: 1px solid var(--inbox-line) !important;
          backdrop-filter: blur(10px);
        }

        .chat-input-area input,
        .chat-input-area textarea {
          padding: 13px 18px !important;
          border: 1.5px solid var(--inbox-line) !important;
          border-radius: 999px !important;
          background: #f4f8fd !important;
          color: var(--inbox-ink) !important;
          font-size: 13px !important;
          font-weight: 500 !important;
          outline: none !important;
          transition: border-color 200ms ease, box-shadow 200ms ease, background-color 200ms ease !important;
        }

        .chat-input-area textarea { border-radius: 20px !important; }

        .chat-input-area input::placeholder,
        .chat-input-area textarea::placeholder {
          color: var(--inbox-faint) !important;
          font-weight: 400 !important;
        }

        .chat-input-area input:focus,
        .chat-input-area textarea:focus {
          border-color: #2563eb !important;
          background: #ffffff !important;
          box-shadow: 0 0 0 4px rgba(37, 99, 235, 0.14) !important;
        }

        /* send button */
        .chat-input-area button {
          border: 0 !important;
          border-radius: 50% !important;
          background: linear-gradient(135deg, #123b77, #2468b0) !important;
          color: #ffffff !important;
          cursor: pointer !important;
          box-shadow: 0 8px 16px -6px rgba(18, 59, 119, 0.55) !important;
          transition: transform 240ms var(--inbox-ease), box-shadow 240ms ease, filter 160ms ease, opacity 160ms ease !important;
        }

        .chat-input-area button:hover:not(:disabled) {
          transform: translateY(-2px) rotate(-8deg);
          filter: brightness(1.12);
          box-shadow: 0 0 0 3px rgba(242, 181, 68, 0.55), 0 12px 20px -8px rgba(18, 59, 119, 0.6) !important;
        }

        .chat-input-area button:active:not(:disabled) { transform: scale(0.92); }
        .chat-input-area button:disabled { opacity: 0.45 !important; cursor: not-allowed !important; box-shadow: none !important; }

        /* =====================================================
           Empty state, scrollbars, focus
           ===================================================== */
        .chat-empty,
        .chat-empty-state,
        .chat-no-messages {
          color: var(--inbox-muted) !important;
          animation: inbox-rise 500ms var(--inbox-ease) both;
        }

        .chat-empty svg,
        .chat-empty-state svg,
        .chat-no-messages svg {
          color: var(--inbox-royal);
          animation: inbox-bob 3s ease-in-out infinite;
        }

        .chat-sidebar *::-webkit-scrollbar,
        .chat-message-list::-webkit-scrollbar,
        .chat-sidebar::-webkit-scrollbar { width: 6px; }

        .chat-sidebar *::-webkit-scrollbar-thumb,
        .chat-message-list::-webkit-scrollbar-thumb,
        .chat-sidebar::-webkit-scrollbar-thumb { border-radius: 6px; background: #c3d4e8; }

        .chat-sidebar *::-webkit-scrollbar-thumb:hover,
        .chat-message-list::-webkit-scrollbar-thumb:hover { background: #9db6d3; }

        .chat-inbox-container button:focus-visible,
        .chat-inbox-container a:focus-visible {
          outline: 3px solid rgba(37, 99, 235, 0.45) !important;
          outline-offset: 2px;
        }

        /* =====================================================
           Keyframes
           ===================================================== */
        @keyframes inbox-fade { from { opacity: 0; } to { opacity: 1; } }
        @keyframes inbox-rise { from { opacity: 0; transform: translateY(14px); } to { opacity: 1; transform: translateY(0); } }
        @keyframes inbox-drop { from { opacity: 0; transform: translateY(-14px); } to { opacity: 1; transform: translateY(0); } }
        @keyframes inbox-slide-in { from { opacity: 0; transform: translateX(-18px); } to { opacity: 1; transform: translateX(0); } }
        @keyframes inbox-grow { from { transform: scaleX(0); } to { transform: scaleX(1); } }
        @keyframes inbox-grow-y { from { transform: scaleY(0); } to { transform: scaleY(1); } }
        @keyframes inbox-bob { 0%, 100% { transform: translateY(0); } 50% { transform: translateY(-5px); } }
        @keyframes inbox-pulse {
          0% { box-shadow: 0 0 0 0 rgba(242, 181, 68, 0.6); }
          70% { box-shadow: 0 0 0 7px rgba(242, 181, 68, 0); }
          100% { box-shadow: 0 0 0 0 rgba(242, 181, 68, 0); }
        }

        @media (max-width: 600px) {
          .chat-sidebar-title,
          .chat-inbox-container h1 { font-size: 30px !important; }
          .chat-header-title { font-size: 24px !important; }
          .chat-bubble, .message-bubble, .bubble { font-size: 12.5px !important; }
        }

        @media (prefers-reduced-motion: reduce) {
          .chat-inbox-container *,
          .chat-inbox-container *::before,
          .chat-inbox-container *::after,
          .chat-sidebar,
          .chat-main-panel {
            animation-duration: 0.01ms !important;
            animation-iteration-count: 1 !important;
            animation-delay: 0ms !important;
            transition-duration: 0.01ms !important;
          }
        }
      `}</style>

      <ChatInbox role="Faculty" nav={<FacultyBottomNav />} />
    </>
  );
}