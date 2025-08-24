'use client';

import { UserProfileProvider } from '@/hooks/useUserProfile';
import { MyListProvider } from '@/hooks/useMyList';
import { FavoritesProvider } from '@/hooks/useFavorites';
import { AuthModalProvider } from '@/hooks/useAuthModal';
import React from 'react';

export default function Providers({ children }: { children: React.ReactNode }) {
  return (
    <UserProfileProvider>
      <MyListProvider>
        <FavoritesProvider>
          <AuthModalProvider>
            {children}
          </AuthModalProvider>
        </FavoritesProvider>
      </MyListProvider>
    </UserProfileProvider>
  );
}