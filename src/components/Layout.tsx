import { Outlet, Link, useLocation } from 'react-router';
import { Home, BookOpen, Mic, Trash2, ShieldCheck } from 'lucide-react';

export default function Layout() {
  const location = useLocation();

  const navItems = [
    { path: '/', label: 'Home', icon: Home, color: 'bg-sky-400' },
    { path: '/stories', label: 'Stories', icon: BookOpen, color: 'bg-amber-400' },
    { path: '/speak', label: 'Speak Out', icon: Mic, color: 'bg-red-400' },
    { path: '/game', label: 'Clean Up', icon: Trash2, color: 'bg-lime-400' },
  ];

  return (
    <div className="min-h-screen bg-sky-50 font-sans text-slate-800 flex flex-col selection:bg-sky-200">
      <header className="bg-white border-b-4 border-slate-800 sticky top-0 z-20 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-20 items-center">
            <Link to="/" className="flex items-center gap-3 group">
              <div className="bg-lime-400 p-2.5 rounded-2xl border-4 border-slate-800 shadow-[4px_4px_0px_0px_rgba(30,41,59,1)] group-hover:translate-y-1 group-hover:shadow-none transition-all">
                <Trash2 className="w-7 h-7 text-slate-800" />
              </div>
              <h1 className="text-2xl md:text-3xl font-black tracking-tight text-slate-800 drop-shadow-sm">
                Civic Sense Kids
              </h1>
            </Link>
            
            <nav className="hidden md:flex gap-3">
              {navItems.map((item) => {
                const Icon = item.icon;
                const isActive = location.pathname === item.path;
                return (
                  <Link
                    key={item.path}
                    to={item.path}
                    className={`flex items-center gap-2 px-4 py-2.5 rounded-2xl font-bold border-4 border-slate-800 transition-all ${
                      isActive
                        ? `${item.color} shadow-none translate-y-1`
                        : `bg-white hover:${item.color} shadow-[4px_4px_0px_0px_rgba(30,41,59,1)] hover:translate-y-1 hover:shadow-none`
                    }`}
                  >
                    <Icon className="w-5 h-5" />
                    <span className="hidden lg:inline">{item.label}</span>
                  </Link>
                );
              })}
            </nav>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-12">
        <Outlet />
      </main>

      <footer className="bg-white border-t-4 border-slate-800 py-6 text-center">
        <div className="flex items-center justify-center gap-2 text-slate-600 font-bold">
          <ShieldCheck className="w-5 h-5 text-green-500" />
          <p>Safe & Secure Learning Environment for Kids 🇮🇳</p>
        </div>
      </footer>
    </div>
  );
}
