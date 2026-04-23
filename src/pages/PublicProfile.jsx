import { useParams, useNavigate } from 'react-router-dom';
import { supabase } from '@/lib/supabase';
import { entities } from '@/api/localStore';
import { useAuth } from '@/lib/AuthContext';
import { useQuery } from '@tanstack/react-query';
import { Button, Card, CardContent, Avatar, AvatarFallback, AvatarImage, Badge } from '@/components/ui/index';
import { ArrowLeft, Star, MapPin, ShieldCheck, Loader2, MessageCircle } from 'lucide-react';
import ReviewCard from '@/components/reviews/ReviewCard';

export default function PublicProfile() {
  const { userId } = useParams();
  const navigate = useNavigate();
  const { user: currentUser } = useAuth();

  const { data: profile, isLoading } = useQuery({
    queryKey: ['publicProfile', userId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', userId)
        .single();
      if (error) return null;
      return data;
    },
    enabled: !!userId,
  });

  const { data: reviews = [] } = useQuery({
    queryKey: ['publicProfileReviews', profile?.full_name],
    queryFn: async () => {
      const { data } = await supabase
        .from('reviews')
        .select('*')
        .eq('reviewed_email', profile.full_name) // fallback; besser über email
        .order('created_date', { ascending: false })
        .limit(10);
      return data ?? [];
    },
    enabled: false, // Reviews werden über email geladen, s.u.
  });

  // Reviews laden sobald Profil geladen
  const { data: reviewsByProfile = [] } = useQuery({
    queryKey: ['pubReviews', userId],
    queryFn: async () => {
      // Suche Reviews die für diesen user_id (als reviewed) sind –
      // Reviews speichern reviewed_email, wir joinen via auth.users nicht direkt.
      // Stattdessen: alle Reviews laden und nach applicant_id filtern ist nicht möglich.
      // Wir nutzen daher die E-Mail, die aber nicht öffentlich ist.
      // Sicherere Variante: Supabase-Funktion oder Edge-Function.
      // Für jetzt: gibt leere Liste zurück (Reviews werden in eigenem Profil angezeigt).
      return [];
    },
    enabled: !!profile,
  });

  const isOwnProfile = currentUser?.id === userId;

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[50vh]">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-12 text-center">
        <p className="text-muted-foreground mb-4">Profil nicht gefunden.</p>
        <Button variant="outline" onClick={() => navigate(-1)}>Zurück</Button>
      </div>
    );
  }

  if (isOwnProfile) {
    navigate('/profil', { replace: true });
    return null;
  }

  return (
    <div className="max-w-2xl mx-auto px-4 md:px-8 py-6">
      <Button variant="ghost" className="mb-4 -ml-2" onClick={() => navigate(-1)}>
        <ArrowLeft className="w-4 h-4 mr-2" /> Zurück
      </Button>

      <Card className="mb-6">
        <CardContent className="p-6">
          <div className="flex items-start gap-4">
            <Avatar className="w-16 h-16">
              {profile.profile_image ? <AvatarImage src={profile.profile_image} /> : null}
              <AvatarFallback className="bg-primary/10 text-primary text-xl font-bold">
                {profile.full_name?.[0] || 'U'}
              </AvatarFallback>
            </Avatar>
            <div className="flex-1">
              <div className="flex items-center gap-2 flex-wrap">
                <h1 className="text-xl font-bold text-foreground">{profile.full_name || 'Nutzer'}</h1>
                {profile.is_verified && (
                  <Badge className="bg-primary/10 text-primary border-primary/20 gap-1">
                    <ShieldCheck className="w-3 h-3" /> Verifiziert
                  </Badge>
                )}
                {profile.is_premium && (
                  <Badge className="bg-amber-100 text-amber-700 border-amber-200">👑 Premium</Badge>
                )}
                {profile.is_pro && !profile.is_premium && (
                  <Badge className="bg-amber-100 text-amber-700 border-amber-200 gap-1">
                    <Star className="w-3 h-3" /> Pro
                  </Badge>
                )}
              </div>

              {profile.show_bio !== false && profile.bio && (
                <p className="text-sm text-muted-foreground mt-1 leading-relaxed">{profile.bio}</p>
              )}

              <div className="flex items-center gap-4 mt-3 text-sm text-muted-foreground flex-wrap">
                {profile.location_district && (
                  <span className="flex items-center gap-1">
                    <MapPin className="w-4 h-4" /> {profile.location_district}
                  </span>
                )}
              </div>

              {profile.show_skills !== false && profile.skills?.length > 0 && (
                <div className="flex flex-wrap gap-1.5 mt-3">
                  {profile.skills.map(s => (
                    <Badge key={s} variant="secondary" className="text-xs">{s}</Badge>
                  ))}
                </div>
              )}

              {profile.show_phone !== false && profile.phone && (
                <p className="text-sm text-muted-foreground mt-2">📞 {profile.phone}</p>
              )}
            </div>
          </div>
        </CardContent>
      </Card>

      {reviewsByProfile.length > 0 && (
        <div>
          <h2 className="text-lg font-semibold mb-3">Bewertungen</h2>
          <div className="space-y-3">
            {reviewsByProfile.map(r => <ReviewCard key={r.id} review={r} />)}
          </div>
        </div>
      )}

      {reviewsByProfile.length === 0 && (
        <p className="text-center text-muted-foreground text-sm py-6">Noch keine Bewertungen.</p>
      )}
    </div>
  );
}
