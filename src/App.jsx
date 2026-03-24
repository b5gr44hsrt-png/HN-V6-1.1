import { Toaster } from 'sonner';
import { QueryClientProvider } from '@tanstack/react-query';
import { queryClientInstance } from '@/lib/query-client';
import { BrowserRouter as Router, Route, Routes, Navigate, Link } from 'react-router-dom';
import { AuthProvider, useAuth } from '@/lib/AuthContext';
import Layout from '@/components/Layout';
import LoginRegister from '@/pages/LoginRegister';
import Onboarding from '@/pages/Onboarding';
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
import FAQ from '@/pages/FAQ';
import Kontakt from '@/pages/Kontakt';
import Einstellungen from '@/pages/Einstellungen';
import { Loader2 } from 'lucide-react';

function ProtectedRoute({ children }) {
  const { user, isLoading } = useAuth();
  if (isLoading) return (
    <div className="fixed inset-0 flex items-center justify-center">
      <Loader2 className="w-8 h-8 animate-spin text-primary" />
    </div>
  );
  if (!user) return <Navigate to="/login" replace />;
  const hasSeenOnboarding = localStorage.getItem('hn_onboarded');
  if (!hasSeenOnboarding) {
    localStorage.setItem('hn_onboarded', '1');
    return <Onboarding />;
  }
  return children;
}

function AppRoutes() {
  const { user, isLoading } = useAuth();
  if (isLoading) return (
    <div className="fixed inset-0 flex items-center justify-center">
      <Loader2 className="w-8 h-8 animate-spin text-primary" />
    </div>
  );
  return (
    <Routes>
      <Route path="/login" element={user ? <Navigate to="/" replace /> : <LoginRegister />} />
      {/* Legal & public pages */}
      <Route path="/impressum" element={<Impressum />} />
      <Route path="/datenschutz" element={<Datenschutz />} />
      <Route path="/agb" element={<AGB />} />
      <Route path="/widerruf" element={<Widerruf />} />
      <Route path="/faq" element={<FAQ />} />
      <Route path="/kontakt" element={<Kontakt />} />
      {/* Protected app */}
      <Route element={<ProtectedRoute><Layout /></ProtectedRoute>}>
        <Route path="/" element={<Home />} />
        <Route path="/auftraege" element={<TaskList />} />
        <Route path="/auftrag-erstellen" element={<CreateTask />} />
        <Route path="/auftrag/:id" element={<TaskDetail />} />
        <Route path="/nachrichten" element={<Messages />} />
        <Route path="/chat/:taskId" element={<Chat />} />
        <Route path="/profil" element={<Profile />} />
        <Route path="/profil/bearbeiten" element={<EditProfile />} />
        <Route path="/preise" element={<Pricing />} />
        <Route path="/einstellungen" element={<Einstellungen />} />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

function App() {
  return (
    <AuthProvider>
      <QueryClientProvider client={queryClientInstance}>
        <Router>
          <div className="min-h-screen flex flex-col">
            <div className="flex-1">
              <AppRoutes />
            </div>
            {/* Legal footer */}
            <footer className="border-t border-border bg-background py-5 px-6">
              <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-4">
                <span className="text-xs text-muted-foreground font-medium">© {new Date().getFullYear()} HilfeNebenan</span>
                <nav className="flex flex-wrap gap-4 text-xs text-muted-foreground">
                  <Link to="/faq" className="hover:text-foreground transition-colors">FAQ</Link>
                  <Link to="/kontakt" className="hover:text-foreground transition-colors">Kontakt</Link>
                  <Link to="/impressum" className="hover:text-foreground transition-colors">Impressum</Link>
                  <Link to="/datenschutz" className="hover:text-foreground transition-colors">Datenschutz</Link>
                  <Link to="/agb" className="hover:text-foreground transition-colors">AGB</Link>
                  <Link to="/widerruf" className="hover:text-foreground transition-colors">Widerruf</Link>
                </nav>
              </div>
            </footer>
          </div>
        </Router>
        <Toaster richColors position="top-center" />
      </QueryClientProvider>
    </AuthProvider>
  );
}

export default App;
