import React, { useState } from 'react';
import Sidebar from './Sidebar.jsx';
import Header from './Header.jsx';

const Layout = ({ children }) => {
  const [isDesktopCollapsed, setIsDesktopCollapsed] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  return (
    // Admin app shell: soft light in light mode, preserve dark in dark mode
    <div className="flex min-h-screen w-full bg-[#F5F5F5] dark:bg-[#0b0b0b] text-[#2C2C2C] dark:text-white">
      <Sidebar 
        isDesktopCollapsed={isDesktopCollapsed} 
        isMobileMenuOpen={isMobileMenuOpen}
        setIsMobileMenuOpen={setIsMobileMenuOpen} 
      />
      
      <div
        className={`flex-1 transition-all duration-300 ease-in-out ${isDesktopCollapsed ? 'md:ml-[70px]' : 'md:ml-[256px]'}`}
      >
        <Header 
          isDesktopCollapsed={isDesktopCollapsed}
          setIsDesktopCollapsed={setIsDesktopCollapsed}
          isMobileMenuOpen={isMobileMenuOpen}
          setIsMobileMenuOpen={setIsMobileMenuOpen}
        />
        <main className="flex-1 w-full overflow-y-auto overflow-x-hidden px-3 md:px-8 py-3 md:py-8">
          {children}
        </main>
      </div>
    </div>
  );
};

export default Layout;

