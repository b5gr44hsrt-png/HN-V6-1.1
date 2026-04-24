import { Link } from 'react-router-dom';
import { Card, CardContent, Badge } from '@/components/ui/index';
import { MapPin, Clock, Zap } from 'lucide-react';
import { format, isValid } from 'date-fns';
import { de } from 'date-fns/locale';
import { CATEGORIES, STATUS_CONFIG, PRICE_TYPES } from '@/lib/constants';
import { cn } from '@/lib/utils';

export default function TaskCard({ task }) {
  const category = CATEGORIES.find(c => c.value === task.category);
  const status = STATUS_CONFIG[task.status] || STATUS_CONFIG.offen;
  const priceType = PRICE_TYPES.find(p => p.value === task.price_type);

  const formatPrice = () => {
    if (task.price_type === 'verhandlungsbasis') return 'VB';
    if (!task.price_amount) return 'VB';
    const suffix = task.price_type === 'stundenlohn' ? '/Std.' : '';
    return `${task.price_amount}€${suffix}`;
  };

  return (
    <Link to={`/auftrag/${task.id}`}>
      <Card className={cn("group hover:shadow-lg transition-all duration-300 cursor-pointer border overflow-hidden", task.is_urgent && "ring-2 ring-accent")}>
        {task.is_urgent && (
          <div className="bg-accent text-accent-foreground px-3 py-1 text-xs font-semibold flex items-center gap-1">
            <Zap className="w-3 h-3" /> Express / Sofort-Hilfe
          </div>
        )}
        {task.image_urls?.length > 0 && (
          <div className="h-40 overflow-hidden">
            <img src={task.image_urls[0]} alt={task.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
          </div>
        )}
        <CardContent className="p-4">
          <div className="flex items-start justify-between gap-3 mb-2">
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 mb-1.5">
                {category && (
                  <span className={cn("text-xs px-2 py-0.5 rounded-full font-medium", category.color)}>
                    {category.icon} {category.label}
                  </span>
                )}
              </div>
              <h3 className="font-semibold text-base text-foreground truncate group-hover:text-primary transition-colors">
                {task.title}
              </h3>
            </div>
            <div className="text-right shrink-0">
              <p className="font-bold text-lg text-primary">{formatPrice()}</p>
              {priceType && task.price_type !== 'verhandlungsbasis' && (
                <p className="text-[10px] text-muted-foreground">{priceType.label}</p>
              )}
            </div>
          </div>
          {task.description && (
            <p className="text-sm text-muted-foreground line-clamp-2 mb-3">{task.description}</p>
          )}
          <div className="flex items-center gap-3 text-xs text-muted-foreground flex-wrap">
            <span className="flex items-center gap-1">
              <MapPin className="w-3.5 h-3.5" /> {task.location_district}
            </span>
            {task.date_needed && isValid(new Date(task.date_needed)) && (
              <span className="flex items-center gap-1">
                <Clock className="w-3.5 h-3.5" />
                {format(new Date(task.date_needed), 'd. MMM yyyy', { locale: de })}
              </span>
            )}
            <Badge variant="outline" className={cn("text-[10px] ml-auto", status.color)}>
              {status.label}
            </Badge>
          </div>
        </CardContent>
      </Card>
    </Link>
  );
}
