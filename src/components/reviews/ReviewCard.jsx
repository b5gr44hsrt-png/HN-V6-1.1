import { Card, CardContent, Avatar, AvatarFallback } from '@/components/ui/index';
import { Star } from 'lucide-react';
import { cn } from '@/lib/utils';
import { format } from 'date-fns';
import { de } from 'date-fns/locale';

export default function ReviewCard({ review }) {
  return (
    <Card>
      <CardContent className="p-4">
        <div className="flex items-start gap-3">
          <Avatar className="w-9 h-9">
            <AvatarFallback className="bg-primary/10 text-primary text-sm font-semibold">
              {review.reviewer_name?.[0] || '?'}
            </AvatarFallback>
          </Avatar>
          <div className="flex-1 min-w-0">
            <div className="flex items-center justify-between">
              <p className="font-medium text-sm">{review.reviewer_name}</p>
              <span className="text-xs text-muted-foreground">
                {review.created_date ? format(new Date(review.created_date), 'd. MMM yyyy', { locale: de }) : ''}
              </span>
            </div>
            <div className="flex items-center gap-0.5 mt-1">
              {[1,2,3,4,5].map(star => (
                <Star key={star} className={cn("w-3.5 h-3.5", star <= review.rating ? "fill-accent text-accent" : "text-border")} />
              ))}
            </div>
            {review.comment && (
              <p className="text-sm text-muted-foreground mt-2 leading-relaxed">{review.comment}</p>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
