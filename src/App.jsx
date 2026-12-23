import { useEffect } from 'react';
import { Routes, Route, Navigate, useLocation } from 'react-router-dom';
import Navbar from './components/Navbar.jsx';
import Footer from './components/Footer.jsx';
import ChatWidget from './components/ChatWidget.jsx';
import Dashboard from './routes/Dashboard.jsx';
import Replay from './routes/Replay.jsx';
import Partners from './routes/Partners.jsx';

export default function App() {
  const { pathname } = useLocation();
  // Each page opens at its top. (In braces: scrollTo returns a promise in newer browsers, which an effect must not.)
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  return (
    <div className="app">
      <Navbar />
      <main className="app-main">
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/replay" element={<Replay />} />
          <Route path="/partners" element={<Partners />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
      <Footer />
      <ChatWidget />
    </div>
  );
}
