'use client';
import { useEffect, useState } from 'react';
import { useRouter, usePathname } from 'next/navigation';

export default function AuthGuard({ children }) {
  const router = useRouter();
  const pathname = usePathname();
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const token = sessionStorage.getItem('token');
    const publicPaths = ['/login', '/auth/callback'];
    
    if (!token && !publicPaths.includes(pathname)) {
      router.push('/login');
    } else {
      setIsAuthenticated(true);
    }
    setIsLoading(false);
  }, [pathname, router]);

  if (isLoading) {
    return <div className="h-screen w-screen flex items-center justify-center bg-stone-50"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-stone-900"></div></div>;
  }

  const isPublicPath = ['/login', '/auth/callback'].includes(pathname);

  if (isPublicPath) {
    return <>{children}</>;
  }

  return (
    <>
      {isAuthenticated && children}
    </>
  );
}
