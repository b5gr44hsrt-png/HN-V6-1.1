import { useState, useEffect, useRef } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { entities } from '@/api/localStore';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/lib/AuthContext';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Button, Input, Avatar, AvatarFallback } from '@/components/ui/index';
import { ArrowLeft, Send, Loader2, Flag, MoreVertical } from 'lucide-react';
import { cn } from '@/lib/utils';
import { format } from 'date-fns';
import { de } from 'date-fns/locale';
import { toast } from 'sonner';

export default function Chat() {
  const { taskId } = useParams();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const messagesEndRef = useRef(null);
  const { user } = useAuth();
  const [newMessage, setNewMessage] = useState('');
  const [showMenu, setShowMenu] = useState(false);

  const { data: task } = useQuery({
    queryKey: ['chatTask', taskId],
    queryFn: async () => { const items = await entities.Task.filter({ id: taskId }); return items[0]; },
  });

  const { data: messages = [], isLoading } = useQuery({
    queryKey: ['messages', taskId],
    queryFn: () => entities.ChatMessage.filter({ task_id: taskId }, 'created_date', 200),
  });

  // Realtime subscription: invalidate cache when a new message arrives
  useEffect(() => {
    if (!taskId) return;
    const channel = supabase
      .channel(`messages:${taskId}`)
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'messages', filter: `task_id=eq.${taskId}` },
        () => { queryClient.invalidateQueries({ queryKey: ['messages', taskId] }); }
      )
      .subscribe();
    return () => { supabase.removeChannel(channel); };
  }, [taskId, queryClient]);

  useEffect(() => { messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' }); }, [messages]);

  const sendMutation = useMutation({
    mutationFn: (data) => entities.ChatMessage.create(data),
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ['messages', taskId] }); setNewMessage(''); },
  });

  const handleSend = () => {
    if (!newMessage.trim() || !user || !task) return;
    if (newMessage.length > 1000) { toast.error('Nachricht ist zu lang (max. 1000 Zeichen).'); return; }
    const isParticipant = user.email === task.created_by || user.email === task.assigned_to;
    if (!isParticipant) { toast.error('Du bist kein Teilnehmer dieses Auftrags.'); return; }
    const receiverEmail = user.email === task.created_by ? task.assigned_to : task.created_by;
    if (!receiverEmail) { toast.error('Kein Chat-Partner verfügbar.'); return; }
    sendMutation.mutate({
      task_id: taskId,
      sender_email: user.email,
      sender_name: user.full_name,
      receiver_email: receiverEmail,
      content: newMessage.trim(),
    });
  };

  const handleReport = async () => {
    setShowMenu(false);
    try {
      await fetch('/api/report', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ taskId, reporterEmail: user?.email }),
      });
    } catch {
      // silent – Meldung trotzdem anzeigen
    }
    toast.info('Missbrauch gemeldet. Wir prüfen den Chat innerhalb von 24 Stunden.');
  };

  const otherName = task
    ? (user?.email === task.created_by ? task.assigned_to_name : task.creator_name)
    : 'Chat';

  return (
    <div className="max-w-2xl mx-auto flex flex-col h-[calc(100vh-64px)]">
      <div className="flex items-center gap-3 p-4 border-b bg-card sticky top-16 z-10">
        <Button variant="ghost" size="icon" onClick={() => navigate(-1)}>
          <ArrowLeft className="w-5 h-5" />
        </Button>
        <Avatar className="w-9 h-9">
          <AvatarFallback className="bg-primary/10 text-primary text-sm font-semibold">
            {otherName?.[0] || '?'}
          </AvatarFallback>
        </Avatar>
        <div className="flex-1 min-w-0">
          <p className="font-semibold text-sm truncate">{otherName || 'Chat'}</p>
          <p className="text-xs text-muted-foreground truncate">{task?.title}</p>
        </div>
        <div className="relative">
          <Button variant="ghost" size="icon" onClick={() => setShowMenu(p => !p)}>
            <MoreVertical className="w-5 h-5" />
          </Button>
          {showMenu && (
            <div className="absolute right-0 top-10 bg-card border border-border rounded-xl shadow-lg z-20 min-w-[160px]">
              <button
                className="flex items-center gap-2 w-full px-4 py-3 text-sm text-red-600 hover:bg-red-50 rounded-xl transition-colors"
                onClick={handleReport}>
                <Flag className="w-4 h-4" /> Chat melden
              </button>
            </div>
          )}
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-3">
        {isLoading
          ? <div className="flex items-center justify-center h-full"><Loader2 className="w-6 h-6 animate-spin text-primary" /></div>
          : messages.length === 0
          ? <div className="flex items-center justify-center h-full">
              <p className="text-muted-foreground text-sm">Noch keine Nachrichten. Schreib als Erste(r)!</p>
            </div>
          : messages.map(msg => {
              const isMine = msg.sender_email === user?.email;
              return (
                <div key={msg.id} className={cn('flex', isMine ? 'justify-end' : 'justify-start')}>
                  <div className={cn(
                    'max-w-[80%] rounded-2xl px-4 py-2.5',
                    isMine
                      ? 'bg-primary text-primary-foreground rounded-br-md'
                      : 'bg-secondary text-secondary-foreground rounded-bl-md'
                  )}>
                    {!isMine && <p className="text-xs font-medium mb-0.5 opacity-70">{msg.sender_name}</p>}
                    <p className="text-sm leading-relaxed break-words">{msg.content}</p>
                    <p className={cn('text-[10px] mt-1', isMine ? 'text-primary-foreground/60' : 'text-muted-foreground')}>
                      {format(new Date(msg.created_date), 'HH:mm', { locale: de })}
                    </p>
                  </div>
                </div>
              );
            })
        }
        <div ref={messagesEndRef} />
      </div>

      <div className="p-4 border-t bg-card">
        <div className="flex gap-2">
          <Input
            placeholder="Nachricht schreiben..."
            value={newMessage}
            onChange={e => setNewMessage(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && !e.shiftKey && handleSend()}
            className="rounded-xl h-12 text-base"
            maxLength={1000}
          />
          <Button
            size="icon"
            className="h-12 w-12 rounded-xl shrink-0"
            onClick={handleSend}
            disabled={!newMessage.trim() || sendMutation.isPending}>
            {sendMutation.isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-5 h-5" />}
          </Button>
        </div>
        {newMessage.length > 800 && (
          <p className="text-xs text-muted-foreground mt-1 text-right">{newMessage.length}/1000</p>
        )}
      </div>
    </div>
  );
}
