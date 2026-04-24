import { Toaster } from 'sonner';
import { QueryClientProvider } from '@tanstack/react-query';
import { queryClientInstance } from '@/lib/query-client';
import { BrowserRouter as Router, Route, Routes, Navigate, Outlet, Link } from 'react-router-dom';
import { AuthProvider, useAuth } from '@/lib/AuthContext';
import Layout from '@/components/Layout';
import CookieBanner from '@/components/CookieBanner';
import Home from '@/pages/Home';
import TaskList from '@/pages/TaskList';
import CreateTask from '@/pages/CreateTask';
import TaskDetail from '@/pages/TaskDetail';
import Messages from '@/pages/Messages';
import Chat from '@/pages/Chat';
import Profile from '@/pages/Profile';
import EditProfile from '@/pages/EditProfile';
import Pricing from '@/pages/Pricing';
import Impressum from '@/pages/Impressum';
import Datenschutz from '@/pages/Datenschutz';
import AGB from '@/pages/AGB';
import Widerruf from '@/pages/Widerruf';
import Cookies from '@/pages/Cookies';
import FAQ from '@/pages/FAQ';
import Kontakt from '@/pages/Kontakt';
import Einstellungen from '@/pages/Einstellungen';
import LoginRegister from '@/pages/LoginRegister';
import ResetPassword from '@/pages/ResetPassword';
import PublicProfile from '@/pages/PublicProfile';

function ProtectedRoute() {
  const { user, isLoading } = useAuth();
  if (isLoading) return null;
  if (!user) return <Navigate to="/login" replace />;
  return <Outlet />;
}

function App() {
  return (
    <AuthProvider>
      <QueryClientProvider client={queryClientInstance}>
        <Router>
          <div className="min-h-screen flex flex-col">
            <div className="flex-1">
              <Routes>
                {/* Auth */}
                <Route path="/login" element={<LoginRegister />} />
                <Route path="/passwort-reset" element={<ResetPassword />} />
                {/* Legal & public pages (no layout) */}
                <Route path="/impressum" element={<Impressum />} />
                <Route path="/datenschutz" element={<Datenschutz />} />
                <Route path="/agb" element={<AGB />} />
                <Route path="/widerruf" element={<Widerruf />} />
                <Route path="/cookies" element={<Cookies />} />
                <Route path="/faq" element={<FAQ />} />
                <Route path="/kontakt" element={<Kontakt />} />
                {/* Main app with layout */}
                <Route element={<Layout />}>
                  <Route path="/" element={<Home />} />
                  <Route path="/auftraege" element={<TaskList />} />
                  <Route path="/auftrag/:id" element={<TaskDetail />} />
                  <Route path="/profil/:userId" element={<PublicProfile />} />
                  <Route path="/preise" element={<Pricing />} />
                  {/* Protected routes — require login */}
                  <Route element={<ProtectedRoute />}>
                    <Route path="/auftrag-erstellen" element={<CreateTask />} />
                    <Route path="/nachrichten" element={<Messages />} />
                    <Route path="/chat/:taskId" element={<Chat />} />
                    <Route path="/profil" element={<Profile />} />
                    <Route path="/profil/bearbeiten" element={<EditProfile />} />
                    <Route path="/einstellungen" element={<Einstellungen />} />
                  </Route>
                </Route>
                <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
            </div>
            {/* Legal footer */}
            <footer className="border-t border-border bg-background py-5 px-6">
              <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-4">
                <span className="text-xs text-muted-foreground font-medium">© {new Date().getFullYear()} HilfeNebenan</span>
                <nav className="flex flex-wrap gap-4 text-xs text-muted-foreground" aria-label="Footer-Navigation">
                  <Link to="/faq" className="hover:text-foreground transition-colors">FAQ</Link>
                  <Link to="/kontakt" className="hover:text-foreground transition-colors">Kontakt</Link>
                  <Link to="/impressum" className="hover:text-foreground transition-colors">Impressum</Link>
                  <Link to="/datenschutz" className="hover:text-foreground transition-colors">Datenschutz</Link>
                  <Link to="/cookies" className="hover:text-foreground transition-colors">Cookies</Link>
                  <Link to="/agb" className="hover:text-foreground transition-colors">AGB</Link>
                  <Link to="/widerruf" className="hover:text-foreground transition-colors">Widerruf</Link>
                </nav>
              </div>
            </footer>
          </div>
          <CookieBanner />
          <Toaster richColors position="top-center" />
        </Router>
      </QueryClientProvider>
    </AuthProvider>
  );
}

export default App;
