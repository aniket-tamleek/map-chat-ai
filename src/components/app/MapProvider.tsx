'use client';
import { APIProvider } from '@vis.gl/react-google-maps';
import { type ReactNode, useState, useEffect } from 'react';
import { Skeleton } from '../ui/skeleton';

export function MapProvider({ children }: { children: ReactNode }) {
  const [hasMounted, setHasMounted] = useState(false);
  const apiKey = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY;

  useEffect(() => {
    setHasMounted(true);
  }, []);

  if (!hasMounted) {
    return <Skeleton className="h-full w-full" />;
  }

  if (!apiKey) {
    return (
      <div className="flex items-center justify-center h-full bg-muted">
        <div className="text-center p-4">
            <p className="font-semibold text-destructive">Map Error</p>
            <p className="text-muted-foreground text-sm mt-1">
            Google Maps API key is missing. Please add it to your environment variables to display the map.
            </p>
        </div>
      </div>
    );
  }
  return <APIProvider apiKey={apiKey}>{children}</APIProvider>;
}
