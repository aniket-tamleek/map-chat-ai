import { Home, Filter } from 'lucide-react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';

interface HeaderProps {
  onFilterClick: () => void;
}

export function Header({ onFilterClick }: HeaderProps) {
  return (
    <header className="flex items-center shrink-0 justify-between p-4 border-b bg-card shadow-sm">
      <Link href="/" className="flex items-center gap-3">
        <div className="bg-primary rounded-lg p-2">
            <Home className="h-6 w-6 text-primary-foreground" />
        </div>
        <h1 className="text-2xl font-headline font-bold text-foreground tracking-tight">
          Tamleek Plus
        </h1>
      </Link>
      <Button variant="outline" onClick={onFilterClick}>
        <Filter className="h-4 w-4 mr-2" />
        Filter
      </Button>
    </header>
  );
}
