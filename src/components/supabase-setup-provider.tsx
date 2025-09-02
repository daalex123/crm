'use client';

import { useEffect, useState } from 'react';
import { usePathname, useRouter } from 'next/navigation';

interface SupabaseSetupProviderProps {
  children: React.ReactNode;
}

export function SupabaseSetupProvider({ children }: SupabaseSetupProviderProps) {
  const [isConfigured, setIsConfigured] = useState<boolean | null>(null);
  const pathname = usePathname();
  const router = useRouter();

  useEffect(() => {
    // Check if Supabase environment variables are configured
    const checkConfiguration = () => {
      const hasUrl = !!process.env.NEXT_PUBLIC_SUPABASE_URL;
      const hasKey = !!process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
      
      const configured = hasUrl && hasKey;
      setIsConfigured(configured);

      // If not configured and not already on setup page, redirect to setup
      if (!configured && pathname !== '/setup') {
        router.push('/setup');
      }
    };

    checkConfiguration();
  }, [pathname, router]);

  // Show loading while checking configuration
  if (isConfigured === null) {
    return (
      <div style={{ 
        display: 'flex', 
        justifyContent: 'center', 
        alignItems: 'center', 
        height: '100vh' 
      }}>
        <div>Checking configuration...</div>
      </div>
    );
  }

  // If not configured and on setup page, show children (setup page)
  if (!isConfigured && pathname === '/setup') {
    return <>{children}</>;
  }

  // If not configured and not on setup page, don't render children
  if (!isConfigured) {
    return null;
  }

  // If configured, show children normally
  return <>{children}</>;
}
