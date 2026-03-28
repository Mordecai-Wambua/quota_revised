'use client';

import { useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { AlertCircle, RefreshCw } from 'lucide-react';

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    // Log the error to an error reporting service
    console.error(error);
  }, [error]);

  return (
    <div className="flex flex-col items-center justify-center min-h-[70vh] px-4 text-center">
      <div className="w-20 h-20 bg-destructive/10 rounded-full flex items-center justify-center mb-6">
        <AlertCircle className="h-10 w-10 text-destructive" />
      </div>
      <h1 className="text-4xl font-serif font-bold mb-4">Something went wrong!</h1>
      <p className="text-muted-foreground max-w-md mb-8">
        An unexpected error occurred. We've been notified and are working on a fix.
      </p>
      <div className="flex gap-4">
        <Button onClick={() => reset()} size="lg" variant="outline">
          <RefreshCw className="mr-2 h-4 w-4" />
          Try again
        </Button>
        <Button asChild size="lg">
          <a href="/">
            Go back home
          </a>
        </Button>
      </div>
    </div>
  );
}
