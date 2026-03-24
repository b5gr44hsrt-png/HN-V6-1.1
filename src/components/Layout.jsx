import { Outlet, Link, useLocation } from 'react-router-dom';
import { Home, Search, PlusCircle, MessageCircle, User, Settings, HelpCircle } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useAuth } from '@/lib/AuthContext';

const navItems = [
  { path: '/', icon: Home, label: 'Start' },
  { path: '/auftraege', icon: Search, label: 'Suchen' },
  { path: '/auftrag-erstellen', icon: PlusCircle, label: 'Erstellen' },
  { path: '/nachrichten', icon: MessageCircle, label: 'Chat' },
  { path: '/profil', icon: User, label: 'Profil' },
];

export default function Layout() {
  const location = useLocation();
  const { user } = useAuth();

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <header className="sticky top-0 z-50 bg-card/80 backdrop-blur-xl border-b border-border px-4 py-3 md:px-8">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-primary flex items-center justify-center">
              <span className="text-primary-foreground font-bold text-lg">H</span>
            </div>
            <span className="font-bold text-xl tracking-tight text-foreground">HilfeNebenan</span>
          </Link>
          <nav className="hidden md:flex items-center gap-1">
            {navItems.map((item) => {
              const isActive = location.pathname === item.path;
              return (
                <Link key={item.path} to={item.path}
                  className={cn("flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all",
                    isActive ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:bg-secondary hover:text-foreground")}>
                  <item.icon className="w-4 h-4" />
                  {item.label}
                </Link>
              );
            })}
            <div className="ml-2 flex items-center gap-1 border-l border-border pl-2">
              <Link to="/faq" title="FAQ"
                className="p-2 rounded-lg text-muted-foreground hover:bg-secondary hover:text-foreground transition-all">
                <HelpCircle className="w-4 h-4" />
              </Link>
              <Link to="/einstellungen" title="Einstellungen"
                className="p-2 rounded-lg text-muted-foreground hover:bg-secondary hover:text-foreground transition-all">
                <Settings className="w-4 h-4" />
              </Link>
            </div>
            {user?.is_premium && (
              <span className="ml-1 px-2 py-0.5 bg-amber-100 text-amber-700 text-xs font-bold rounded-full">👑</span>
            )}
            {user?.is_pro && !user?.is_premium && (
              <span className="ml-1 px-2 py-0.5 bg-primary/10 text-primary text-xs font-bold rounded-full">PRO</span>
            )}
          </nav>
        </div>
      </header>
      <main className="flex-1 pb-24 md:pb-6">
        <Outlet />
      </main>
      {/* Mobile bottom nav */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 z-50 bg-card/90 backdrop-blur-xl border-t border-border">
        <div className="flex items-center justify-around py-2 px-1">
          {navItems.map((item) => {
            const isActive = location.pathname === item.path;
            return (
              <Link key={item.path} to={item.path}
                className={cn("flex flex-col items-center gap-0.5 px-3 py-1.5 rounded-xl transition-all min-w-[52px]",
                  isActive ? "text-primary" : "text-muted-foreground")}>
                <item.icon className={cn("w-6 h-6", isActive && "stroke-[2.5]")} />
                <span className="text-[10px] font-medium">{item.label}</span>
              </Link>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
