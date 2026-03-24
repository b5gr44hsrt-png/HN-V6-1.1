import { Link } from 'react-router-dom';
import { CATEGORIES } from '@/lib/constants';
import { cn } from '@/lib/utils';

export default function CategoryGrid() {
  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3">
      {CATEGORIES.map((cat) => (
        <Link key={cat.value} to={`/auftraege?kategorie=${cat.value}`}
          className={cn(
            "flex flex-col items-center gap-2 p-4 rounded-2xl border border-border",
            "bg-card hover:shadow-md hover:border-primary/30 transition-all duration-300",
            "cursor-pointer group"
          )}>
          <span className="text-3xl group-hover:scale-110 transition-transform duration-300">{cat.icon}</span>
          <span className="text-xs font-medium text-center text-foreground">{cat.label}</span>
        </Link>
      ))}
    </div>
  );
}
