import { Link } from 'react-router-dom';
import { entities } from '@/api/localStore';
import { useAuth } from '@/lib/AuthContext';
import { useQuery } from '@tanstack/react-query';
import { Button } from '@/components/ui/index';
import { ArrowRight, PlusCircle, Shield, MapPin, Star, Zap } from 'lucide-react';
import CategoryGrid from '@/components/tasks/CategoryGrid';
import TaskCard from '@/components/tasks/TaskCard';

export default function Home() {
  const { user } = useAuth();

  const { data: recentTasks = [], isLoading } = useQuery({
    queryKey: ['recentTasks'],
    queryFn: () => entities.Task.filter({ status: 'offen' }, '-created_date', 6),
  });

  return (
    <div className="max-w-7xl mx-auto px-4 md:px-8">
      {/* Hero */}
      <section className="py-10 md:py-16">
        <div className="max-w-2xl">
          <h1 className="text-3xl md:text-5xl font-extrabold tracking-tight text-foreground leading-tight mb-4">
            Nachbarschaftshilfe,{' '}<span className="text-primary">einfach gemacht.</span>
          </h1>
          <p className="text-lg md:text-xl text-muted-foreground mb-8 leading-relaxed">
            Finde Hilfe für Alltagsaufgaben in deiner Nähe – oder verdiene dir etwas dazu, indem du anderen hilfst.
            {user?.location_lat && <span className="text-primary font-medium"> Aufträge in deiner Region warten auf dich.</span>}
          </p>
          <div className="flex flex-wrap gap-3">
            <Link to="/auftrag-erstellen">
              <Button size="lg" className="text-base px-6 py-6 rounded-xl gap-2">
                <PlusCircle className="w-5 h-5" /> Auftrag erstellen
              </Button>
            </Link>
            <Link to="/auftraege">
              <Button size="lg" variant="outline" className="text-base px-6 py-6 rounded-xl gap-2">
                Aufträge durchsuchen <ArrowRight className="w-5 h-5" />
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Trust Badges */}
      <section className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-12">
        {[
          { icon: Shield, title: 'Sicher & Vertrauensvoll', desc: 'Verifizierte Profile und Bewertungssystem' },
          { icon: MapPin, title: 'Lokal & Nah', desc: 'Hilfe aus deiner direkten Nachbarschaft' },
          { icon: Star, title: 'Faire Preise', desc: 'Festpreis, Stundenlohn oder Verhandlungsbasis' },
        ].map((item, i) => (
          <div key={i} className="flex items-start gap-3 p-5 rounded-2xl bg-card border border-border">
            <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center shrink-0">
              <item.icon className="w-5 h-5 text-primary" />
            </div>
            <div>
              <h3 className="font-semibold text-sm text-foreground">{item.title}</h3>
              <p className="text-xs text-muted-foreground mt-0.5">{item.desc}</p>
            </div>
          </div>
        ))}
      </section>

      {/* Categories */}
      <section className="mb-12">
        <h2 className="text-xl font-bold text-foreground mb-5">Kategorien</h2>
        <CategoryGrid />
      </section>

      {/* Recent Tasks */}
      <section className="mb-12">
        <div className="flex items-center justify-between mb-5">
          <h2 className="text-xl font-bold text-foreground">Aktuelle Aufträge</h2>
          <Link to="/auftraege" className="text-sm text-primary font-medium flex items-center gap-1 hover:underline">
            Alle anzeigen <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {[1,2,3].map(i => <div key={i} className="h-48 rounded-2xl bg-muted animate-pulse" />)}
          </div>
        ) : recentTasks.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {recentTasks.map(task => <TaskCard key={task.id} task={task} />)}
          </div>
        ) : (
          <div className="text-center py-16 bg-card rounded-2xl border border-border">
            <p className="text-muted-foreground mb-4">Noch keine Aufträge vorhanden. Sei der Erste!</p>
            <Link to="/auftrag-erstellen"><Button>Ersten Auftrag erstellen</Button></Link>
          </div>
        )}
      </section>

      {/* Monetization Banner */}
      <section className="mb-8">
        <div className="bg-gradient-to-r from-primary/10 to-accent/10 border border-primary/20 rounded-2xl p-6 flex items-center justify-between gap-4 flex-wrap">
          <div>
            <p className="font-bold text-foreground flex items-center gap-2">
              <Zap className="w-5 h-5 text-accent" /> Auftrag dringend? Boost it!
            </p>
            <p className="text-sm text-muted-foreground mt-1">Hebe deinen Auftrag hervor und erreiche 3× mehr Helfer – ab 1,99 €</p>
          </div>
          <Link to="/preise">
            <Button size="sm" className="rounded-xl shrink-0">Mehr erfahren</Button>
          </Link>
        </div>
      </section>

      {/* Help Links */}
      <section className="mb-12">
        <div className="grid grid-cols-2 gap-3">
          <Link to="/faq" className="flex items-center gap-3 p-4 rounded-2xl border border-border bg-card hover:border-primary/40 transition-colors">
            <span className="text-2xl">❓</span>
            <div>
              <p className="font-semibold text-sm">FAQ</p>
              <p className="text-xs text-muted-foreground">Häufige Fragen</p>
            </div>
          </Link>
          <Link to="/kontakt" className="flex items-center gap-3 p-4 rounded-2xl border border-border bg-card hover:border-primary/40 transition-colors">
            <span className="text-2xl">💬</span>
            <div>
              <p className="font-semibold text-sm">Support</p>
              <p className="text-xs text-muted-foreground">Kontakt & Hilfe</p>
            </div>
          </Link>
        </div>
      </section>
    </div>
  );
}
