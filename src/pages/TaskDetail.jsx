import { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { entities } from '@/api/localStore';
import { useAuth } from '@/lib/AuthContext';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Button, Badge, Card, CardContent, Avatar, AvatarFallback } from '@/components/ui/index';
import { ArrowLeft, MapPin, Clock, Zap, MessageCircle, Loader2, Heart, HeartOff } from 'lucide-react';
import { format } from 'date-fns';
import { de } from 'date-fns/locale';
import { CATEGORIES, STATUS_CONFIG, PRICE_TYPES } from '@/lib/constants';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';
import ReviewForm from '@/components/reviews/ReviewForm';

export default function TaskDetail() {
  const { id: taskId } = useParams();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { user: currentUser, isGuest } = useAuth();
  const [showReviewForm, setShowReviewForm] = useState(false);

  const { data: task, isLoading } = useQuery({
    queryKey: ['task', taskId],
    queryFn: async () => {
      const items = await entities.Task.filter({ id: taskId });
      return items[0] || null;
    },
  });

  // Eigene Bewerbung laden
  const { data: myApplication } = useQuery({
    queryKey: ['myApplication', taskId, currentUser?.email],
    queryFn: async () => {
      const items = await entities.TaskApplication.filter({
        task_id: taskId,
        applicant_email: currentUser.email,
      });
      return items[0] || null;
    },
    enabled: !!currentUser && !isGuest,
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }) => entities.Task.update(id, data),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['task', taskId] }),
  });

  const applyMutation = useMutation({
    mutationFn: () => entities.TaskApplication.create({
      task_id: taskId,
      applicant_email: currentUser.email,
      applicant_name: currentUser.full_name || currentUser.email,
      applicant_id: currentUser.id,
      status: 'pending',
    }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['myApplication', taskId, currentUser?.email] });
      toast.success('Interesse gesendet! Der Auftraggeber wird benachrichtigt.');
    },
    onError: (err) => toast.error(err.message || 'Fehler beim Senden.'),
  });

  const withdrawMutation = useMutation({
    mutationFn: () => entities.TaskApplication.delete(myApplication.id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['myApplication', taskId, currentUser?.email] });
      toast.success('Interesse zurückgezogen.');
    },
  });

  const handleMarkComplete = () => {
    if (task.status !== 'in_bearbeitung') { toast.error('Der Auftrag muss zuerst in Bearbeitung sein.'); return; }
    updateMutation.mutate({ id: task.id, data: { status: 'erledigt' } });
    toast.success('Auftrag als erledigt markiert!');
  };
  const handleStartWork = () => {
    if (task.status !== 'angenommen') { toast.error('Der Auftrag muss zuerst angenommen sein.'); return; }
    updateMutation.mutate({ id: task.id, data: { status: 'in_bearbeitung' } });
    toast.success('Status aktualisiert!');
  };

  if (isLoading) return (
    <div className="flex items-center justify-center min-h-[50vh]">
      <Loader2 className="w-8 h-8 animate-spin text-primary" />
    </div>
  );
  if (!task) return (
    <div className="text-center py-20">
      <p className="text-muted-foreground">Auftrag nicht gefunden.</p>
      <Button variant="outline" className="mt-4" onClick={() => navigate('/auftraege')}>Zurück zur Übersicht</Button>
    </div>
  );

  const category = CATEGORIES.find(c => c.value === task.category);
  const status = STATUS_CONFIG[task.status] || STATUS_CONFIG.offen;
  const priceType = PRICE_TYPES.find(p => p.value === task.price_type);
  const isOwner = currentUser?.email === task.created_by;
  const isAssigned = currentUser?.email === task.assigned_to;
  const canSeeContact = isOwner || isAssigned;
  const hasApplied = !!myApplication && myApplication.status === 'pending';
  const isAccepted = myApplication?.status === 'accepted';

  const formatPrice = () => {
    if (task.price_type === 'verhandlungsbasis') return 'Verhandlungsbasis';
    if (!task.price_amount) return 'VB';
    return `${task.price_amount}€${task.price_type === 'stundenlohn' ? ' / Stunde' : ''}`;
  };

  return (
    <div className="max-w-3xl mx-auto px-4 md:px-8 py-6">
      <Button variant="ghost" className="mb-4 -ml-2" onClick={() => navigate(-1)}>
        <ArrowLeft className="w-4 h-4 mr-2" /> Zurück
      </Button>

      {task.is_urgent && (
        <div className="bg-accent text-accent-foreground px-4 py-2.5 rounded-xl mb-4 flex items-center gap-2 font-semibold text-sm">
          <Zap className="w-4 h-4" /> Express / Sofort-Hilfe gesucht!
        </div>
      )}

      {task.image_urls?.length > 0 && (
        <div className="flex gap-3 overflow-x-auto pb-3 mb-6 -mx-4 px-4">
          {task.image_urls.map((url, i) => (
            <img key={i} src={url} alt="" className="h-56 rounded-2xl object-cover shrink-0" />
          ))}
        </div>
      )}

      <div className="mb-6">
        <div className="flex items-center gap-2 mb-2 flex-wrap">
          {category && (
            <span className={cn("text-xs px-2.5 py-1 rounded-full font-medium", category.color)}>
              {category.icon} {category.label}
            </span>
          )}
          <Badge variant="outline" className={cn("text-xs", status.color)}>{status.label}</Badge>
        </div>
        <h1 className="text-2xl md:text-3xl font-bold text-foreground mb-2">{task.title}</h1>
        <div className="flex items-center gap-4 text-sm text-muted-foreground flex-wrap">
          <span className="flex items-center gap-1.5"><MapPin className="w-4 h-4" /> {task.location_district}</span>
          {task.date_needed && (
            <span className="flex items-center gap-1.5">
              <Clock className="w-4 h-4" />
              {format(new Date(task.date_needed), 'd. MMMM yyyy', { locale: de })}
              {task.time_slot && ` · ${task.time_slot}`}
            </span>
          )}
        </div>
      </div>

      <Card className="mb-6">
        <CardContent className="p-5 flex items-center justify-between flex-wrap gap-4">
          <div>
            <p className="text-sm text-muted-foreground">{priceType?.label || 'Preis'}</p>
            <p className="text-2xl font-bold text-primary">{formatPrice()}</p>
            <p className="text-xs text-muted-foreground mt-1">🤝 Zahlungsart nach Vereinbarung</p>
          </div>

          {/* Helfer: Interesse zeigen / zurückziehen */}
          {task.status === 'offen' && !isOwner && !isAssigned && (
            <>
              {!myApplication ? (
                <Button
                  size="lg"
                  className="rounded-xl h-12 px-6"
                  onClick={() => {
                    if (isGuest) { navigate('/login', { state: { from: `/auftrag/${taskId}` } }); return; }
                    applyMutation.mutate();
                  }}
                  disabled={applyMutation.isPending}>
                  {applyMutation.isPending
                    ? <Loader2 className="w-4 h-4 animate-spin mr-2" />
                    : <Heart className="w-5 h-5 mr-2" />}
                  Interesse zeigen
                </Button>
              ) : hasApplied ? (
                <div className="flex flex-col items-end gap-1.5">
                  <span className="text-sm text-emerald-600 font-semibold">✓ Interesse gesendet</span>
                  <Button
                    size="sm"
                    variant="ghost"
                    className="text-muted-foreground h-8 rounded-xl"
                    onClick={() => withdrawMutation.mutate()}
                    disabled={withdrawMutation.isPending}>
                    <HeartOff className="w-4 h-4 mr-1" /> Zurückziehen
                  </Button>
                </div>
              ) : isAccepted ? (
                <Button
                  size="lg"
                  className="rounded-xl h-12 px-6"
                  onClick={() => navigate(`/chat/${task.id}`)}>
                  <MessageCircle className="w-5 h-5 mr-2" /> Chat öffnen
                </Button>
              ) : null}
            </>
          )}

          {/* Helfer: Arbeit starten */}
          {task.status === 'angenommen' && isAssigned && (
            <Button size="lg" className="rounded-xl h-12 px-6" onClick={handleStartWork} disabled={updateMutation.isPending}>
              Arbeit starten
            </Button>
          )}

          {/* Auftraggeber: Erledigt markieren */}
          {task.status === 'in_bearbeitung' && isOwner && (
            <Button size="lg" className="rounded-xl h-12 px-6" onClick={handleMarkComplete} disabled={updateMutation.isPending}>
              Als erledigt markieren
            </Button>
          )}

          {/* Bewertung */}
          {task.status === 'erledigt' && (isOwner || isAssigned) && (
            <Button size="lg" variant="outline" className="rounded-xl h-12 px-6" onClick={() => setShowReviewForm(true)}>
              Bewertung abgeben
            </Button>
          )}
        </CardContent>
      </Card>

      {task.description && (
        <Card className="mb-6">
          <CardContent className="p-5">
            <h3 className="font-semibold mb-2">Beschreibung</h3>
            <p className="text-muted-foreground whitespace-pre-wrap leading-relaxed">{task.description}</p>
          </CardContent>
        </Card>
      )}

      {task.location_address && canSeeContact && task.status !== 'offen' && (
        <Card className="mb-6">
          <CardContent className="p-5">
            <h3 className="font-semibold mb-2">📍 Genaue Adresse</h3>
            <p className="text-muted-foreground">{task.location_address}</p>
          </CardContent>
        </Card>
      )}
      {!canSeeContact && task.location_address && (
        <Card className="mb-6 border-dashed">
          <CardContent className="p-5">
            <p className="text-sm text-muted-foreground">🔒 Genaue Adresse wird nach Annahme des Auftrags sichtbar</p>
          </CardContent>
        </Card>
      )}

      <Card className="mb-6">
        <CardContent className="p-5 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Avatar className="w-10 h-10">
              <AvatarFallback className="bg-primary/10 text-primary font-semibold">
                {task.creator_name?.[0] || 'A'}
              </AvatarFallback>
            </Avatar>
            <div>
              <p className="font-medium text-sm">{task.creator_name || 'Auftraggeber'}</p>
              <p className="text-xs text-muted-foreground">Auftraggeber</p>
            </div>
          </div>
          {isAssigned && task.status !== 'offen' && (
            <Button variant="outline" className="rounded-xl" onClick={() => navigate(`/chat/${task.id}`)}>
              <MessageCircle className="w-4 h-4 mr-2" /> Nachricht
            </Button>
          )}
        </CardContent>
      </Card>

      {task.assigned_to_name && (
        <Card className="mb-6">
          <CardContent className="p-5 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Avatar className="w-10 h-10">
                <AvatarFallback className="bg-accent/20 text-accent font-semibold">
                  {task.assigned_to_name?.[0] || 'H'}
                </AvatarFallback>
              </Avatar>
              <div>
                <p className="font-medium text-sm">{task.assigned_to_name}</p>
                <p className="text-xs text-muted-foreground">Helfer</p>
              </div>
            </div>
            {isOwner && (
              <Button variant="outline" className="rounded-xl" onClick={() => navigate(`/chat/${task.id}`)}>
                <MessageCircle className="w-4 h-4 mr-2" /> Nachricht
              </Button>
            )}
          </CardContent>
        </Card>
      )}

      {showReviewForm && (
        <ReviewForm task={task} currentUser={currentUser} onClose={() => setShowReviewForm(false)} />
      )}
    </div>
  );
}
