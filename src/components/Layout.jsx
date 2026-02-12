import React from "react"; 
import Sidebar from "./Sidebar";
import Header from "./Header";

export default function Layout({ children, handleLogout }) {
  return (

    <div className="flex h-screen bg-[#FAFAFA] dark:bg-[#1a1a1a] text-[#2C2C2C] dark:text-white overflow-hidden max-w-full">
      <Sidebar handleLogout={handleLogout} />
      <div className="flex-1 flex flex-col ml-0 md:ml-64 overflow-y-auto overflow-x-hidden pt-16 md:pt-0 max-w-full transition-[margin] duration-300">
        <Header />
        
        <div className="flex-1 flex flex-col w-full mt-0 md:mt-[72px] px-4 md:px-6 max-w-full overflow-x-hidden">
          {children}
        </div>
      </div>
    </div>
  );
}
