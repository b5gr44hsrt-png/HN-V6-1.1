import { useState, useMemo, useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { entities, haversineKm, requestLocation } from '@/api/localStore';
import { useAuth } from '@/lib/AuthContext';
import { Input, Button, Switch, Label, NativeSelect, Skeleton } from '@/components/ui/index';
import { Search, SlidersHorizontal, MapPin, Map as MapIcon, List, LocateFixed } from 'lucide-react';
import TaskCard from '@/components/tasks/TaskCard';
import NearbyMap from '@/components/tasks/NearbyMap';
import { CATEGORIES } from '@/lib/constants';
import { toast } from 'sonner';

const RADIUS_OPTIONS = [2, 5, 10, 25, 50];

export default function TaskList() {
  const { user, updateUser } = useAuth();
  const urlParams = new URLSearchParams(window.location.search);
  const initialCategory = urlParams.get('kategorie') || 'all';

  const [searchQuery, setSearchQuery]         = useState('');
  const [selectedCategory, setSelectedCategory] = useState(initialCategory);
  const [showUrgentOnly, setShowUrgentOnly]   = useState(false);
  const [showFilters, setShowFilters]         = useState(false);
  const [viewMode, setViewMode]               = useState('list');
  const [radius, setRadius]                   = useState(10);
  const [locating, setLocating]               = useState(false);

  const { data: tasks = [], isLoading } = useQuery({
    queryKey: ['tasks'],
    queryFn: () => entities.Task.filter({ status: 'offen' }, '-created_date', 200),
  });

  const handleLocate = async () => {
    setLocating(true);
    try {
      const loc = await requestLocation();
      await updateUser({ location_lat: loc.lat, location_lng: loc.lng });
      toast.success('Standort aktualisiert!');
    } catch { toast.error('Standort konnte nicht ermittelt werden.'); }
    finally { setLocating(false); }
  };

  const userLat = user?.location_lat;
  const userLng = user?.location_lng;

  const filteredTasks = useMemo(() => {
    return tasks.filter(task => {
      const q = searchQuery.toLowerCase();
      const matchSearch = !q || task.title?.toLowerCase().includes(q) || task.description?.toLowerCase().includes(q) || task.location_district?.toLowerCase().includes(q);
      const matchCat    = selectedCategory === 'all' || task.category === selectedCategory;
      const matchUrgent = !showUrgentOnly || task.is_urgent;
      // radius filter only if user has location AND task has location
      let matchRadius = true;
      if (userLat && userLng && task.location_lat && task.location_lng) {
        matchRadius = haversineKm(userLat, userLng, task.location_lat, task.location_lng) <= radius;
      }
      return matchSearch && matchCat && matchUrgent && matchRadius;
    }).map(task => {
      if (userLat && userLng && task.location_lat && task.location_lng) {
        return { ...task, _distKm: haversineKm(userLat, userLng, task.location_lat, task.location_lng) };
      }
      return task;
    }).sort((a, b) => (a._distKm ?? 999) - (b._distKm ?? 999));
  }, [tasks, searchQuery, selectedCategory, showUrgentOnly, radius, userLat, userLng]);

  return (
    <div className="max-w-7xl mx-auto px-4 md:px-8 py-6">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-foreground">Aufträge in deiner Nähe</h1>
        {!userLat && (
          <Button variant="outline" size="sm" className="gap-2 rounded-xl" onClick={handleLocate} disabled={locating}>
            <LocateFixed className="w-4 h-4" />
            {locating ? 'Ortung...' : 'Standort'}
          </Button>
        )}
      </div>

      {/* Radius Chips */}
      {userLat && (
        <div className="flex gap-2 mb-4 flex-wrap">
          <span className="text-xs text-muted-foreground self-center">Umkreis:</span>
          {RADIUS_OPTIONS.map(r => (
            <button key={r} onClick={() => setRadius(r)}
              className={`px-3 py-1 rounded-full text-xs font-medium border transition-all ${radius === r ? 'bg-primary text-primary-foreground border-primary' : 'border-border text-muted-foreground hover:border-primary/50'}`}>
              {r} km
            </button>
          ))}
          <button onClick={handleLocate} className="px-3 py-1 rounded-full text-xs font-medium border border-border text-muted-foreground hover:border-primary/50 flex items-center gap-1">
            <LocateFixed className="w-3 h-3" /> Neu orten
          </button>
        </div>
      )}

      {/* Search & Filter Bar */}
      <div className="flex gap-3 mb-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input placeholder="Suche nach Aufträgen, Orten..." value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)} className="pl-10 h-12 rounded-xl text-base" />
        </div>
        <Button variant="outline" size="icon" className="h-12 w-12 rounded-xl shrink-0" onClick={() => setShowFilters(!showFilters)}>
          <SlidersHorizontal className="w-5 h-5" />
        </Button>
        <div className="flex gap-1 border rounded-xl p-1">
          {[['list', List], ['map', MapIcon]].map(([mode, Icon]) => (
            <Button key={mode} variant={viewMode === mode ? 'default' : 'ghost'} size="icon"
              className="h-10 w-10 rounded-lg" onClick={() => setViewMode(mode)}>
              <Icon className="w-4 h-4" />
            </Button>
          ))}
        </div>
      </div>

      {showFilters && (
        <div className="flex flex-wrap gap-4 p-4 bg-card border rounded-xl mb-4">
          <div className="flex-1 min-w-[180px]">
            <Label className="text-xs text-muted-foreground mb-1.5 block">Kategorie</Label>
            <NativeSelect value={selectedCategory} onValueChange={setSelectedCategory} className="rounded-xl">
              <option value="all">Alle Kategorien</option>
              {CATEGORIES.map(cat => <option key={cat.value} value={cat.value}>{cat.icon} {cat.label}</option>)}
            </NativeSelect>
          </div>
          <div className="flex items-center gap-2 pt-5">
            <Switch checked={showUrgentOnly} onCheckedChange={setShowUrgentOnly} />
            <Label className="text-sm">Nur dringende Aufträge</Label>
          </div>
        </div>
      )}

      <p className="text-sm text-muted-foreground mb-4">{filteredTasks.length} Aufträge gefunden</p>

      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {[1,2,3,4,5,6].map(i => <Skeleton key={i} className="h-48 rounded-2xl" />)}
        </div>
      ) : viewMode === 'map' ? (
        <div className="relative">
          <NearbyMap tasks={filteredTasks} userLat={userLat} userLng={userLng} radius={radius} />
        </div>
      ) : filteredTasks.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredTasks.map(task => <TaskCard key={task.id} task={task} />)}
        </div>
      ) : (
        <div className="text-center py-16 bg-card rounded-2xl border border-border">
          <MapPin className="w-12 h-12 text-muted-foreground mx-auto mb-3" />
          <p className="text-muted-foreground">Keine Aufträge in diesem Umkreis.</p>
          {userLat && <p className="text-sm text-muted-foreground mt-1">Versuche einen größeren Umkreis.</p>}
          {!userLat && <p className="text-sm text-muted-foreground mt-1">Aktiviere deinen Standort für Umkreisfilter.</p>}
        </div>
      )}
    </div>
  );
}
