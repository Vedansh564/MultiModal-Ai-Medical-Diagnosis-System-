import { Outlet, NavLink } from "react-router-dom";
import { Activity, LogOut } from "lucide-react";
import { useAuth } from "../contexts/AuthContext";
import { cn } from "@/lib/utils";

export default function Layout() {
  const { user, logout } = useAuth();

  return (
    <div className="flex flex-col h-screen w-full bg-slate-50 font-sans text-slate-800 antialiased overflow-hidden">
      <header className="flex items-center justify-between px-8 py-4 bg-white border-b border-slate-200 shadow-sm shrink-0 z-10">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-blue-600 rounded-xl flex items-center justify-center">
            <Activity className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className="text-xl font-bold tracking-tight text-slate-900">NeuroMed AI</h1>
            <p className="text-[10px] uppercase tracking-widest font-semibold text-slate-400">Multi-modal Diagnostic Engine</p>
          </div>
        </div>
        <nav className="flex items-center gap-8">
          <NavLink
            to="/diagnosis"
            className={({ isActive }) =>
              cn(
                "text-sm font-medium transition-colors",
                isActive ? "text-blue-600 border-b-2 border-blue-600 pb-1" : "text-slate-500 hover:text-slate-900"
              )
            }
          >
            Diagnostic Center
          </NavLink>
          <NavLink
            to="/history"
            className={({ isActive }) =>
              cn(
                "text-sm font-medium transition-colors",
                isActive ? "text-blue-600 border-b-2 border-blue-600 pb-1" : "text-slate-500 hover:text-slate-900"
              )
            }
          >
            Patient History
          </NavLink>
        </nav>
        <div className="flex items-center gap-4">
          <div className="flex flex-col items-end">
            <span className="text-sm font-semibold">{user?.displayName || 'Clinical User'}</span>
            <span className="text-xs text-slate-500">{user?.email}</span>
          </div>
          <button onClick={logout} className="relative group rounded-full" title="Sign Out">
             <img 
               src={user?.photoURL || "https://picsum.photos/seed/user/100/100"} 
               alt="Profile" 
               className="w-10 h-10 rounded-full bg-slate-200 border-2 border-white shadow-inner group-hover:opacity-80 transition-opacity"
               referrerPolicy="no-referrer"
             />
             <div className="absolute -bottom-1 -right-1 bg-white border border-slate-200 text-red-500 p-1 rounded-full opacity-0 group-hover:opacity-100 transition-opacity drop-shadow-md">
               <LogOut className="w-3 h-3" />
             </div>
          </button>
        </div>
      </header>

      <main className="flex-1 flex overflow-hidden w-full max-w-[1440px] mx-auto">
        <Outlet />
      </main>
    </div>
  );
}

