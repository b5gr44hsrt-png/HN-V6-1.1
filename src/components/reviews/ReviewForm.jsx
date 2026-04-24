import { useState } from 'react';
import { entities } from '@/api/localStore';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Button, Textarea, Label } from '@/components/ui/index';
import { Star, X, Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';

function StarRating({ value, onChange, label }) {
  return (
    <div>
      <Label className="text-sm mb-1.5 block">{label}</Label>
      <div className="flex gap-1">
        {[1,2,3,4,5].map(star => (
          <button key={star} type="button" onClick={() => onChange(star)} className="p-0.5">
            <Star className={cn("w-7 h-7 transition-colors", star <= value ? "fill-accent text-accent" : "text-border")} />
          </button>
        ))}
      </div>
    </div>
  );
}

export default function ReviewForm({ task, currentUser, onClose }) {
  const queryClient = useQueryClient();
  const isOwner = currentUser?.email === task.created_by;
  const [form, setForm] = useState({ rating: 0, reliability_rating: 0, friendliness_rating: 0, quality_rating: 0, comment: '' });

  const createReview = useMutation({
    mutationFn: (data) => entities.Review.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['pubReviews'] });
      queryClient.invalidateQueries({ queryKey: ['publicProfileReviews'] });
      toast.success('Bewertung abgegeben!');
      onClose();
    },
  });

  const handleSubmit = async () => {
    if (form.rating === 0) { toast.error('Bitte gib mindestens eine Gesamtbewertung ab.'); return; }
    if (form.rating < 1 || form.rating > 5) { toast.error('Ungültige Bewertung.'); return; }
    const existingReviews = await entities.Review.filter({ task_id: task.id, reviewer_email: currentUser.email });
    if (existingReviews.length > 0) {
      toast.error('Du hast diesen Auftrag bereits bewertet.');
      onClose();
      return;
    }
    createReview.mutate({
      task_id: task.id,
      reviewer_email: currentUser.email,
      reviewer_name: currentUser.full_name,
      reviewed_email: isOwner ? task.assigned_to : task.created_by,
      reviewed_name: isOwner ? task.assigned_to_name : task.creator_name,
      role: isOwner ? 'auftraggeber' : 'helfer',
      rating: Math.min(5, Math.max(1, form.rating)),
      reliability_rating: form.reliability_rating ? Math.min(5, Math.max(1, form.reliability_rating)) : 0,
      friendliness_rating: form.friendliness_rating ? Math.min(5, Math.max(1, form.friendliness_rating)) : 0,
      quality_rating: form.quality_rating ? Math.min(5, Math.max(1, form.quality_rating)) : 0,
      comment: form.comment.slice(0, 1000),
    });
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/50 flex items-end md:items-center justify-center">
      <div className="bg-card w-full max-w-lg rounded-t-3xl md:rounded-3xl p-6 max-h-[80vh] overflow-y-auto">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-bold">Bewertung abgeben</h2>
          <Button variant="ghost" size="icon" onClick={onClose}><X className="w-5 h-5" /></Button>
        </div>
        <p className="text-sm text-muted-foreground mb-6">
          Bewerte {isOwner ? task.assigned_to_name : task.creator_name} für den Auftrag "{task.title}"
        </p>
        <div className="space-y-5">
          <StarRating label="Gesamtbewertung *" value={form.rating} onChange={(v) => setForm(p => ({ ...p, rating: v }))} />
          <StarRating label="Zuverlässigkeit" value={form.reliability_rating} onChange={(v) => setForm(p => ({ ...p, reliability_rating: v }))} />
          <StarRating label="Freundlichkeit" value={form.friendliness_rating} onChange={(v) => setForm(p => ({ ...p, friendliness_rating: v }))} />
          <StarRating label="Arbeitsqualität" value={form.quality_rating} onChange={(v) => setForm(p => ({ ...p, quality_rating: v }))} />
          <div>
            <Label className="text-sm mb-1.5 block">Kommentar (optional)</Label>
            <Textarea placeholder="Wie war deine Erfahrung?" value={form.comment}
              onChange={(e) => setForm(p => ({ ...p, comment: e.target.value.slice(0, 1000) }))}
              className="rounded-xl min-h-[100px]" maxLength={1000} />
          </div>
          <Button className="w-full h-12 rounded-xl" onClick={handleSubmit} disabled={createReview.isPending}>
            {createReview.isPending && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
            Bewertung absenden
          </Button>
        </div>
      </div>
    </div>
  );
}
