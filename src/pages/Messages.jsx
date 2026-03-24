import { Link } from 'react-router-dom';
import { entities } from '@/api/localStore';
import { useAuth } from '@/lib/AuthContext';
import { useQuery } from '@tanstack/react-query';
import { Avatar, AvatarFallback } from '@/components/ui/index';
import { MessageCircle } from 'lucide-react';
import { format } from 'date-fns';
import { de } from 'date-fns/locale';

export default function Messages() {
  const { user } = useAuth();

  const { data: myCreatedTasks = [] } = useQuery({
    queryKey: ['myCreatedTasks', user?.email],
    queryFn: () => entities.Task.filter({ created_by: user.email }),
    enabled: !!user,
  });
  const { data: myAssignedTasks = [] } = useQuery({
    queryKey: ['myAssignedTasks', user?.email],
    queryFn: () => entities.Task.filter({ assigned_to: user.email }),
    enabled: !!user,
  });

  const chatTasks = [...myCreatedTasks, ...myAssignedTasks]
    .filter(t => t.assigned_to)
    .filter((t, i, arr) => arr.findIndex(x => x.id === t.id) === i);

  return (
    <div className="max-w-2xl mx-auto px-4 md:px-8 py-6">
      <h1 className="text-2xl font-bold text-foreground mb-6">Nachrichten</h1>
      {chatTasks.length === 0 ? (
        <div className="text-center py-20">
          <MessageCircle className="w-12 h-12 text-muted-foreground mx-auto mb-3" />
          <p className="text-muted-foreground">Noch keine Konversationen.</p>
          <p className="text-sm text-muted-foreground mt-1">Nimm einen Auftrag an, um einen Chat zu starten.</p>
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
                  <AvatarFallback className="bg-primary/10 text-primary font-semibold">{otherName?.[0] || '?'}</AvatarFallback>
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
    </div>
  );
}
