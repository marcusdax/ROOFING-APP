import { useState, useEffect } from 'react';
import { Outlet } from 'react-router';
import Sidebar from './Sidebar';
import TopBar from './TopBar';
import Footer from './Footer';
import NetworkBackground from './NetworkBackground';

export default function Layout() {
  const [sidebarWidth, setSidebarWidth] = useState(260);
  const isDashboard = location.pathname === '/dashboard' || location.pathname === '/';

  useEffect(() => {
    const sidebar = document.querySelector('aside');
    if (!sidebar) return;

    const updateWidth = () => {
      const w = sidebar.getBoundingClientRect().width;
      setSidebarWidth(w);
    };

    updateWidth();
    const observer = new MutationObserver(updateWidth);
    observer.observe(sidebar, { attributes: true, attributeFilter: ['class'] });
    return () => observer.disconnect();
  }, []);

  return (
    <div className="min-h-[100dvh] relative">
      <NetworkBackground opacity={isDashboard ? 0.4 : 0.15} particleCount={isDashboard ? 100 : 60} />

      {/* Sidebar - fixed */}
      <Sidebar />

      {/* Top Bar - fixed with left offset for sidebar */}
      <div style={{ left: sidebarWidth }} className="fixed top-0 right-0 z-40">
        <TopBar />
      </div>

      {/* Main Content */}
      <main
        className="min-h-[100dvh] pt-16 flex flex-col transition-all duration-300 ease-smooth"
        style={{ marginLeft: sidebarWidth }}
      >
        <div className="flex-1 p-6 lg:p-8 relative z-10">
          <Outlet />
        </div>
        <div className="relative z-10">
          <Footer />
        </div>
      </main>
    </div>
  );
}
