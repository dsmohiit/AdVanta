'use client';

import { Toaster } from 'react-hot-toast';
import { AuthProvider } from '@/lib/auth-context';

export default function Providers({ children }) {
  return (
    <AuthProvider>
      {children}
      <Toaster
        position="top-right"
        toastOptions={{
          style: {
            borderRadius: '16px',
            background: '#ffffff',
            color: '#0f172a',
            boxShadow: '0 12px 30px rgba(15, 23, 42, 0.12)',
          },
        }}
      />
    </AuthProvider>
  );
}

