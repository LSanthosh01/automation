'use client';
import { useEffect } from 'react';
import { useRouter } from 'next/navigation';

export default function AuthCallback() {
  const router = useRouter();

  useEffect(() => {
    // Extract token from URL
    const urlParams = new URLSearchParams(window.location.search);
    const token = urlParams.get('token');

    if (token) {
      sessionStorage.setItem('token', token);
      
      // Force a hard reload to ensure all contexts/layouts re-evaluate with the token
      setTimeout(() => {
        window.location.href = '/';
      }, 100);
    } else {
      router.push('/login');
    }
  }, [router]);

  return (
    <div className="min-h-screen bg-stone-50 flex items-center justify-center">
      <div className="text-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-stone-900 mx-auto"></div>
        <p className="mt-4 text-stone-600 font-medium">Authenticating...</p>
      </div>
    </div>
  );
}
