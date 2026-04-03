import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { entities } from '@/api/localStore';
import { useAuth } from '@/lib/AuthContext';
import { useQuery } from '@tanstack/react-query';
import { Button, Card, CardContent, Avatar, AvatarFallback, AvatarImage, Badge, Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/index';
import { Star, ShieldCheck, MapPin, Settings, LogOut, ClipboardList, Wrench, Loader2, Zap, Eye, EyeOff } from 'lucide-react';
import TaskCard from '@/components/tasks/TaskCard';
import ReviewCard from '@/components/reviews/ReviewCard';
import { toast } from 'sonner';

export default function Profile() {
  const { user, logout, updateUser } = useAuth();
  const [hideHelpedCount, setHideHelpedCount] = useState(false);

  useEffect(() => {
    setHideHelpedCount(!!user?.hide_helped);
  }, [user?.hide_helped]);

  const toggleHideHelped = async () => {
    const next = !hideHelpedCount;
    setHideHelpedCount(next);
    try {
      await updateUser({ hide_helped: next });
    } catch (error) {
      setHideHelpedCount(!next);
      toast.error(error.message || 'Einstellung konnte nicht gespeichert werden.');
    }
  };

  const { data: myTasks = [] } = useQuery({
    queryKey: ['myTasks', user?.email],
    queryFn: () => entities.Task.filter({ created_by: user.email }, '-created_date'),
    enabled: !!user,
  });
  const { data: myHelperTasks = [] } = useQuery({
    queryKey: ['myHelperTasks', user?.email],
    queryFn: () => entities.Task.filter({ assigned_to: user.email }, '-created_date'),
    enabled: !!user,
  });
  const { data: reviews = [] } = useQuery({
    queryKey: ['myReviews', user?.email],
    queryFn: () => entities.Review.filter({ reviewed_email: user.email }, '-created_date'),
    enabled: !!user,
  });

  if (!user) return <div className="flex items-center justify-center min-h-[50vh]"><Loader2 className="w-8 h-8 animate-spin text-primary" /></div>;

  const avgRating = reviews.length > 0
    ? (reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length).toFixed(1)
    : null;

  return (
    <div className="max-w-3xl mx-auto px-4 md:px-8 py-6">
      <Card className="mb-6">
        <CardContent className="p-6">
          <div className="flex items-start gap-4">
            <Avatar className="w-16 h-16">
              {user.profile_image ? <AvatarImage src={user.profile_image} /> : null}
              <AvatarFallback className="bg-primary/10 text-primary text-xl font-bold">
                {user.full_name?.[0] || 'U'}
              </AvatarFallback>
            </Avatar>
            <div className="flex-1">
              <div className="flex items-center gap-2 flex-wrap">
                <h1 className="text-xl font-bold text-foreground">{user.full_name}</h1>
                {user.is_verified && (
                  <Badge className="bg-primary/10 text-primary border-primary/20 gap-1">
                    <ShieldCheck className="w-3 h-3" /> Verifiziert
                  </Badge>
                )}
                {user.is_pro && (
                  <Badge className="bg-amber-100 text-amber-700 border-amber-200 gap-1">
                    <Star className="w-3 h-3" /> Pro
                  </Badge>
                )}
              </div>
              {user.bio && <p className="text-sm text-muted-foreground mt-1">{user.bio}</p>}
              <div className="flex items-center gap-4 mt-3 text-sm text-muted-foreground flex-wrap">
                {avgRating && (
                  <span className="flex items-center gap-1">
                    <Star className="w-4 h-4 fill-accent text-accent" />
                    {avgRating} ({reviews.length} Bewertungen)
                  </span>
                )}
                {user.location_district && (
                  <span className="flex items-center gap-1"><MapPin className="w-4 h-4" /> {user.location_district}</span>
                )}
              </div>
              {user.skills?.length > 0 && (
                <div className="flex flex-wrap gap-1.5 mt-3">
                  {user.skills.map(s => <Badge key={s} variant="secondary" className="text-xs">{s}</Badge>)}
                </div>
              )}
            </div>
          </div>
          <div className="flex gap-2 mt-5 flex-wrap">
            <Link to="/profil/bearbeiten" className="flex-1">
              <Button variant="outline" className="w-full rounded-xl h-11">
                <Settings className="w-4 h-4 mr-2" /> Profil bearbeiten
              </Button>
            </Link>
            <Link to="/einstellungen">
              <Button variant="outline" className="rounded-xl h-11 gap-2">
                <Settings className="w-4 h-4" /> Einstellungen
              </Button>
            </Link>
            {!user.is_pro && (
              <Link to="/preise">
                <Button variant="outline" className="rounded-xl h-11 gap-2 text-primary border-primary/30">
                  <Zap className="w-4 h-4" /> Pro werden
                </Button>
              </Link>
            )}
            <Button variant="ghost" className="rounded-xl h-11 text-destructive hover:text-destructive" onClick={logout}>
              <LogOut className="w-4 h-4 mr-2" /> Abmelden
            </Button>
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-3 gap-3 mb-6">
        {[
          { label: 'Erstellt', value: myTasks.length, icon: ClipboardList, privacy: false },
          { label: 'Geholfen', value: hideHelpedCount ? '–' : myHelperTasks.length, icon: Wrench, privacy: true },
          { label: 'Bewertungen', value: reviews.length, icon: Star, privacy: false },
        ].map((stat) => (
          <Card key={stat.label}>
            <CardContent className="p-4 text-center relative">
              <stat.icon className="w-5 h-5 mx-auto mb-1 text-primary" />
              <p className="text-2xl font-bold text-foreground">{stat.value}</p>
              <p className="text-xs text-muted-foreground">{stat.label}</p>
              {stat.privacy && (
                <button onClick={toggleHideHelped} className="absolute top-2 right-2 text-muted-foreground hover:text-foreground">
                  {hideHelpedCount ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                </button>
              )}
            </CardContent>
          </Card>
        ))}
      </div>

      <Tabs defaultValue="created">
        <TabsList className="w-full rounded-xl h-11 mb-4">
          <TabsTrigger value="created" className="flex-1 rounded-lg">Meine Aufträge</TabsTrigger>
          <TabsTrigger value="helped" className="flex-1 rounded-lg">Als Helfer</TabsTrigger>
          <TabsTrigger value="reviews" className="flex-1 rounded-lg">Bewertungen</TabsTrigger>
        </TabsList>
        <TabsContent value="created">
          {myTasks.length > 0 ? (
            <div className="grid gap-3">{myTasks.map(task => <TaskCard key={task.id} task={task} />)}</div>
          ) : <p className="text-center text-muted-foreground py-10">Noch keine Aufträge erstellt.</p>}
        </TabsContent>
        <TabsContent value="helped">
          {myHelperTasks.length > 0 ? (
            <div className="grid gap-3">{myHelperTasks.map(task => <TaskCard key={task.id} task={task} />)}</div>
          ) : <p className="text-center text-muted-foreground py-10">Noch keine Aufträge als Helfer.</p>}
        </TabsContent>
        <TabsContent value="reviews">
          {reviews.length > 0 ? (
            <div className="space-y-3">{reviews.map(r => <ReviewCard key={r.id} review={r} />)}</div>
          ) : <p className="text-center text-muted-foreground py-10">Noch keine Bewertungen erhalten.</p>}
        </TabsContent>
      </Tabs>
    </div>
  );
}
