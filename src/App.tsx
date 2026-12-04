import { useState } from 'react';
import { AppProvider, useApp } from './context/AppContext';
import Layout from './components/Layout';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import OnboardingPage from './pages/OnboardingPage';
import FamilyDashboardPage from './pages/FamilyDashboardPage';

function Routes() {
  const { status } = useApp();
  const [authScreen, setAuthScreen] = useState<'login' | 'register'>('login');

  // While the session and family data are being restored, show a neutral
  // loading screen — this prevents protected pages from flashing the wrong UI.
  if (status === 'loading') {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <div className="flex items-center gap-3 text-charcoal/70">
          <span className="h-5 w-5 animate-spin rounded-full border-2 border-sage border-t-transparent" aria-hidden />
          <span>Loading FamCart…</span>
        </div>
      </div>
    );
  }

  if (status === 'unauthenticated') {
    return authScreen === 'login' ? (
      <LoginPage onSwitchToRegister={() => setAuthScreen('register')} />
    ) : (
      <RegisterPage onSwitchToLogin={() => setAuthScreen('login')} />
    );
  }

  if (status === 'onboarding') {
    return <OnboardingPage />;
  }

  return <FamilyDashboardPage />;
}

export default function App() {
  return (
    <AppProvider>
      <Layout>
        <Routes />
      </Layout>
    </AppProvider>
  );
}
