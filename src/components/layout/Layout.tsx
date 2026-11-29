import React, { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { Navbar } from './Navbar';
import { Footer } from './Footer';
import { ReadingProgressBar } from '../common/ReadingProgressBar';
import { PublicChatbot } from '../common/PublicChatbot';

interface LayoutProps {
  children: React.ReactNode;
  showReadingProgress?: boolean;
}

export const Layout: React.FC<LayoutProps> = ({ children, showReadingProgress = false }) => {
  const { pathname } = useLocation();
  const isAdminRoute = pathname.startsWith('/admin');

  // Scroll to top on route change
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF7F2] text-editorial-dark font-sans selection:bg-editorial-dark selection:text-parchment-50">
      {showReadingProgress && <ReadingProgressBar />}
      <Navbar />
      <main className="flex-1">
        {children}
      </main>
      <Footer />
      {/* Public Floating AI Editorial Companion (Restricted from Admin route) */}
      {!isAdminRoute && <PublicChatbot />}
    </div>
  );
};
