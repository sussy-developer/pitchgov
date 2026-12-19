import React, { useState, useEffect } from 'react';
import DashboardLayout from './components/layout/DashboardLayout';
import GovDashboardLayout from './components/government/GovDashboardLayout';
import PortalAuthGate from './components/auth/PortalAuthGate';
import {
  usePitchgovStore,
  switchActivePortalSession,
  logoutSession,
} from './services/pitchgovStore';
import './index.css';

export default function DashboardApp({ onBack, initialMode }) {
  const { session, activeStartup, activeGovtProfile, submissions, notifications } = usePitchgovStore();

  const [pendingRole] = useState(() => {
    return window.location.pathname.startsWith('/government') ? 'government' : 'startup';
  });

  const [pendingMode] = useState(() => {
    if (initialMode) return initialMode;
    return window.location.pathname.startsWith('/login') ? 'login' : 'register';
  });

  // Always show the auth/registration gate first when entering /register, /login, or Get Started
  const [showAuthGate, setShowAuthGate] = useState(() => {
    const p = window.location.pathname;
    if (p.startsWith('/register') || p.startsWith('/login')) return true;
    return !session?.isAuthenticated;
  });

  useEffect(() => {
    const handlePopState = () => {
      const p = window.location.pathname;
      if (p.startsWith('/register') || p.startsWith('/login')) {
        setShowAuthGate(true);
      } else if (p.startsWith('/government')) {
        if (session?.isAuthenticated) {
          switchActivePortalSession('government');
          setShowAuthGate(false);
        }
      } else if (p.startsWith('/dashboard') && session?.isAuthenticated) {
        setShowAuthGate(false);
      }
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, [session?.isAuthenticated]);

  const switchPortal = (portal) => {
    switchActivePortalSession(portal);
    const newPath = portal === 'government' ? '/government' : '/dashboard';
    window.history.pushState({}, '', newPath);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleAuthenticated = (role) => {
    setShowAuthGate(false);
    const newPath = role === 'government' ? '/government' : '/dashboard';
    window.history.pushState({}, '', newPath);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleResumeSession = () => {
    setShowAuthGate(false);
    const newPath = session?.role === 'government' ? '/government' : '/dashboard';
    window.history.pushState({}, '', newPath);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleLogout = () => {
    logoutSession();
    setShowAuthGate(true);
    window.history.pushState({}, '', '/login');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  if (showAuthGate || !session?.isAuthenticated) {
    return (
      <PortalAuthGate
        initialRole={pendingRole}
        initialMode={pendingMode}
        existingSession={session?.isAuthenticated ? session : null}
        onResumeSession={handleResumeSession}
        onBackToLanding={onBack}
        onAuthenticated={handleAuthenticated}
      />
    );
  }

  const activePortal = session.role === 'government' ? 'government' : 'startup';

  return (
    <div className="pitchgov-app">
      {/* Floating Global Portal Toggle Bar */}
      <div
        style={{
          position: 'fixed',
          top: '14px',
          right: '24px',
          zIndex: 150,
          display: 'flex',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '0.4rem',
          backgroundColor: 'var(--surface-card)',
          border: '1px solid var(--border-strong)',
          borderRadius: 'var(--radius-pill)',
          padding: '0.3rem 0.4rem',
          boxShadow: 'var(--shadow-hover)',
        }}
      >
        {onBack && (
          <button
            type="button"
            onClick={onBack}
            style={{
              background: 'transparent',
              color: 'var(--text-muted)',
              border: 'none',
              borderRadius: 'var(--radius-pill)',
              padding: '0.4rem 0.85rem',
              fontSize: '0.76rem',
              fontWeight: 700,
              fontFamily: 'var(--font-mono)',
              cursor: 'pointer',
              transition: 'all 0.2s ease',
            }}
          >
            ✕ LANDING
          </button>
        )}
        <button
          type="button"
          onClick={() => switchPortal('startup')}
          style={{
            background: activePortal === 'startup' ? 'var(--purple-deep)' : 'transparent',
            color: activePortal === 'startup' ? '#ffffff' : 'var(--text-muted)',
            border: 'none',
            borderRadius: 'var(--radius-pill)',
            padding: '0.4rem 0.95rem',
            fontSize: '0.76rem',
            fontWeight: 700,
            fontFamily: 'var(--font-mono)',
            cursor: 'pointer',
            transition: 'all 0.2s ease',
          }}
        >
          STARTUP DASHBOARD
        </button>

        <button
          type="button"
          onClick={() => switchPortal('government')}
          style={{
            background: activePortal === 'government' ? 'var(--purple-deep)' : 'transparent',
            color: activePortal === 'government' ? '#ffffff' : 'var(--text-muted)',
            border: 'none',
            borderRadius: 'var(--radius-pill)',
            padding: '0.4rem 0.95rem',
            fontSize: '0.76rem',
            fontWeight: 700,
            fontFamily: 'var(--font-mono)',
            cursor: 'pointer',
            transition: 'all 0.2s ease',
          }}
        >
          GOVERNMENT PORTAL
        </button>

        <button
          type="button"
          onClick={handleLogout}
          style={{
            background: 'rgba(188, 79, 79, 0.12)',
            color: 'var(--purple-deep)',
            border: 'none',
            borderRadius: 'var(--radius-pill)',
            padding: '0.4rem 0.85rem',
            fontSize: '0.75rem',
            fontWeight: 700,
            fontFamily: 'var(--font-mono)',
            cursor: 'pointer',
            transition: 'all 0.2s ease',
          }}
        >
          SWITCH ACCOUNT
        </button>
      </div>

      {activePortal === 'government' ? (
        <GovDashboardLayout
          govtProfile={activeGovtProfile}
          submissions={submissions}
          notifications={notifications}
          onSwitchToStartupView={() => switchPortal('startup')}
          onLogout={handleLogout}
        />
      ) : (
        <DashboardLayout
          activeStartup={activeStartup}
          submissions={submissions}
          notifications={notifications}
          onSwitchToGovernment={() => switchPortal('government')}
          onLogout={handleLogout}
        />
      )}
    </div>
  );
}
