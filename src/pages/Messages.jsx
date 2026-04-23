import { Link, useNavigate } from 'react-router-dom';
import { entities } from '@/api/localStore';
import { useAuth } from '@/lib/AuthContext';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Avatar, AvatarFallback } from '@/components/ui/index';
import { Button, Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/index';
import { MessageCircle, Bell, CheckCircle, Loader2, User } from 'lucide-react';
import { format } from 'date-fns';
import { de } from 'date-fns/locale';
import { toast } from 'sonner';

export default function Messages() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  // Meine erstellten Aufträge (um eingehende Bewerbungen zu sehen)
  const { data: myCreatedTasks = [] } = useQuery({
    queryKey: ['myCreatedTasks', user?.email],
    queryFn: () => entities.Task.filter({ created_by: user.email }),
    enabled: !!user,
  });

  // Alle Tasks wo ich als Helfer zugewiesen bin (aktive Chats)
  const { data: myAssignedTasks = [] } = useQuery({
    queryKey: ['myAssignedTasks', user?.email],
    queryFn: () => entities.Task.filter({ assigned_to: user.email }),
    enabled: !!user,
  });

  // Pending Bewerbungen auf meine Aufträge laden
  const myTaskIds = myCreatedTasks.map(t => t.id);

  const { data: allApplications = [], isLoading: appsLoading } = useQuery({
    queryKey: ['incomingApplications', user?.email, myTaskIds.join(',')],
    queryFn: async () => {
      if (myTaskIds.length === 0) return [];
      // Alle pending Bewerbungen für alle meine Aufträge laden
      const results = await Promise.all(
        myTaskIds.map(tid =>
          entities.TaskApplication.filter({ task_id: tid, status: 'pending' })
        )
      );
      return results.flat();
    },
    enabled: !!user && myTaskIds.length > 0,
    refetchInterval: 10000,
  });

  // Chats: Tasks wo assigned_to gesetzt ist (ich bin Ersteller oder Helfer)
  const chatTasks = [
    ...myCreatedTasks.filter(t => t.assigned_to),
    ...myAssignedTasks,
  ].filter((t, i, arr) => arr.findIndex(x => x.id === t.id) === i);

  const acceptMutation = useMutation({
    mutationFn: async ({ application, task }) => {
      // Bewerbung annehmen
      await entities.TaskApplication.update(application.id, { status: 'accepted' });
      // Task zuweisen
      await entities.Task.update(task.id, {
        status: 'angenommen',
        assigned_to: application.applicant_email,
        assigned_to_name: application.applicant_name,
      });
      // Andere pending Bewerbungen ablehnen
      const otherApps = allApplications.filter(
        a => a.task_id === task.id && a.id !== application.id
      );
      await Promise.all(
        otherApps.map(a => entities.TaskApplication.update(a.id, { status: 'rejected' }))
      );
      return { taskId: task.id };
    },
    onSuccess: ({ taskId }) => {
      queryClient.invalidateQueries({ queryKey: ['myCreatedTasks'] });
      queryClient.invalidateQueries({ queryKey: ['incomingApplications'] });
      toast.success('Anfrage angenommen! Der Chat ist jetzt geöffnet.');
      navigate(`/chat/${taskId}`);
    },
    onError: () => toast.error('Fehler beim Annehmen der Anfrage.'),
  });

  const pendingCount = allApplications.length;

  return (
    <div className="max-w-2xl mx-auto px-4 md:px-8 py-6">
      <h1 className="text-2xl font-bold text-foreground mb-6">Nachrichten</h1>

      <Tabs defaultValue={pendingCount > 0 ? 'anfragen' : 'chats'}>
        <TabsList className="w-full rounded-xl h-11 mb-5">
          <TabsTrigger value="anfragen" className="flex-1 rounded-lg relative">
            Anfragen
            {pendingCount > 0 && (
              <span className="ml-1.5 bg-primary text-primary-foreground text-[10px] font-bold rounded-full w-4 h-4 inline-flex items-center justify-center">
                {pendingCount > 9 ? '9+' : pendingCount}
              </span>
            )}
          </TabsTrigger>
          <TabsTrigger value="chats" className="flex-1 rounded-lg">
            Chats {chatTasks.length > 0 && `(${chatTasks.length})`}
          </TabsTrigger>
        </TabsList>

        {/* ── Anfragen-Tab ── */}
        <TabsContent value="anfragen">
          {appsLoading ? (
            <div className="flex justify-center py-12">
              <Loader2 className="w-6 h-6 animate-spin text-primary" />
            </div>
          ) : allApplications.length === 0 ? (
            <div className="text-center py-20">
              <Bell className="w-12 h-12 text-muted-foreground mx-auto mb-3" />
              <p className="text-muted-foreground">Noch keine Anfragen.</p>
              <p className="text-sm text-muted-foreground mt-1">
                Wenn sich Helfer für deine Aufträge interessieren, erscheinen sie hier.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {allApplications.map(app => {
                const task = myCreatedTasks.find(t => t.id === app.task_id);
                if (!task) return null;
                return (
                  <div key={app.id}
                    className="rounded-2xl bg-card border border-border p-4 shadow-sm">
                    <div className="flex items-start gap-3">
                      <Avatar className="w-11 h-11 shrink-0">
                        <AvatarFallback className="bg-primary/10 text-primary font-semibold">
                          {app.applicant_name?.[0] || '?'}
                        </AvatarFallback>
                      </Avatar>
                      <div className="flex-1 min-w-0">
                        <p className="font-semibold text-sm">{app.applicant_name || 'Nutzer'}</p>
                        <p className="text-xs text-muted-foreground">
                          hat Interesse an: <span className="font-medium text-foreground">{task.title}</span>
                        </p>
                        <p className="text-xs text-muted-foreground mt-0.5">
                          {format(new Date(app.created_date), 'd. MMM · HH:mm', { locale: de })}
                        </p>
                      </div>
                      {app.applicant_id && (
                        <Link
                          to={`/profil/${app.applicant_id}`}
                          className="text-xs text-primary hover:underline shrink-0 flex items-center gap-1">
                          <User className="w-3 h-3" /> Profil
                        </Link>
                      )}
                    </div>
                    <div className="mt-3 flex gap-2">
                      <Button
                        size="sm"
                        className="flex-1 rounded-xl h-10 bg-emerald-500 hover:bg-emerald-600 text-white"
                        onClick={() => acceptMutation.mutate({ application: app, task })}
                        disabled={acceptMutation.isPending}>
                        {acceptMutation.isPending
                          ? <Loader2 className="w-4 h-4 animate-spin" />
                          : <><CheckCircle className="w-4 h-4 mr-1.5" /> Anfrage annehmen</>}
                      </Button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </TabsContent>

        {/* ── Chats-Tab ── */}
        <TabsContent value="chats">
          {chatTasks.length === 0 ? (
            <div className="text-center py-20">
              <MessageCircle className="w-12 h-12 text-muted-foreground mx-auto mb-3" />
              <p className="text-muted-foreground">Noch keine aktiven Chats.</p>
              <p className="text-sm text-muted-foreground mt-1">
                Wenn eine Anfrage angenommen wurde, erscheint hier der Chat.
              </p>
            </div>
          ) : (
            <div className="space-y-2">
              {chatTasks.map(task => {
                const isOwner = user?.email === task.created_by;
                const otherName = isOwner ? task.assigned_to_name : task.creator_name;
                return (
                  <Link key={task.id} to={`/chat/${task.id}`}
                    className="flex items-center gap-3 p-4 rounded-2xl bg-card border border-border hover:shadow-md transition-all">
                    <Avatar className="w-11 h-11 shrink-0">
                      <AvatarFallback className="bg-primary/10 text-primary font-semibold">
                        {otherName?.[0] || '?'}
                      </AvatarFallback>
                    </Avatar>
                    <div className="flex-1 min-w-0">
                      <p className="font-semibold text-sm truncate">{otherName || 'Nutzer'}</p>
                      <p className="text-xs text-muted-foreground truncate">{task.title}</p>
                    </div>
                    <div className="text-xs text-muted-foreground shrink-0">
                      {format(new Date(task.updated_date), 'd. MMM', { locale: de })}
                    </div>
                  </Link>
                );
              })}
            </div>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}
