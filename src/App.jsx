import { useEffect } from 'react';
import { Routes, Route, Navigate, useLocation } from 'react-router-dom';
import Header from './components/Header.jsx';
import AiDock from './components/AiDock.jsx';
import Home from './pages/Home.jsx';
import Search from './pages/Search.jsx';
import Explain from './pages/Explain.jsx';
import Tools from './pages/Tools.jsx';
import XrayTool from './pages/XrayTool.jsx';
import ChatTool from './pages/ChatTool.jsx';
import TrialsTool from './pages/TrialsTool.jsx';
import DrugTool from './pages/DrugTool.jsx';
import SourceTool from './pages/SourceTool.jsx';
import SystemsTool from './pages/SystemsTool.jsx';
import Study from './pages/Study.jsx';
import { About } from './pages/Info.jsx';
import Paywall from './components/Paywall.jsx';
import Auth from './pages/Auth.jsx';
import Account from './pages/Account.jsx';
import Premium from './pages/Premium.jsx';
import Admin from './pages/Admin.jsx';
import { Protected } from './context/AuthContext.jsx';
import { useLang } from './i18n/LanguageContext.jsx';

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => { window.scrollTo({ top: 0, behavior: 'instant' }); }, [pathname]);
  return null;
}

export default function App() {
  const { t } = useLang();
  return (
    <div className="app">
      <a className="skip-link" href="#main">{t('Skip to content')}</a>
      <ScrollToTop />
      <Header />
      <main id="main" className="app__main" tabIndex={-1}>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/search" element={<Search />} />
          <Route path="/research" element={<Navigate to="/search?type=research" replace />} />
          <Route path="/explain" element={<Protected premium><Explain /></Protected>} />
          <Route path="/study" element={<Study />} />
          <Route path="/tools" element={<Tools />} />
          <Route path="/tools/xray" element={<Protected premium><XrayTool /></Protected>} />
          <Route path="/tools/chat" element={<Protected premium><ChatTool /></Protected>} />
          <Route path="/tools/trials" element={<TrialsTool />} />
          <Route path="/tools/drugs" element={<DrugTool />} />
          <Route path="/tools/terms" element={<SourceTool type="terms" />} />
          <Route path="/tools/research" element={<SourceTool type="research" />} />
          <Route path="/tools/health" element={<SourceTool type="health" />} />
          <Route path="/tools/systems" element={<SystemsTool />} />
          <Route path="/systems" element={<Navigate to="/tools/systems" replace />} />
          <Route path="/chat" element={<Navigate to="/tools/chat" replace />} />
          <Route path="/sources" element={<Navigate to="/about#sources" replace />} />
          <Route path="/about" element={<About />} />
          <Route path="/login" element={<Auth key="login" mode="login" />} />
          <Route path="/register" element={<Auth key="register" mode="register" />} />
          <Route path="/account" element={<Protected><Account /></Protected>} />
          <Route path="/premium" element={<Premium />} />
          <Route path="/admin" element={<Protected admin><Admin /></Protected>} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
      <AiDock />
      <Paywall />
    </div>
  );
}
