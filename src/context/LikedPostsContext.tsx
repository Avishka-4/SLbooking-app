import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { api } from '../lib/mobileApi';
import { useAuth } from './AuthContext';

interface LikedPostsContextType {
  likedIds: Set<string>;
  toggleLike: (id: string) => Promise<void>;
  isLiked: (id: string) => boolean;
  refresh: () => Promise<void>;
}

const LikedPostsContext = createContext<LikedPostsContextType | null>(null);

export function LikedPostsProvider({ children }: { children: React.ReactNode }) {
  const { user } = useAuth();
  const [likedIds, setLikedIds] = useState<Set<string>>(new Set());

  const refresh = useCallback(async () => {
    if (!user) { setLikedIds(new Set()); return; }
    try {
      const listings = await api.likes.getAll();
      setLikedIds(new Set(listings.map((l) => l.id)));
    } catch {
      // silent fail
    }
  }, [user]);

  useEffect(() => { refresh(); }, [refresh]);

  const toggleLike = async (id: string) => {
    const wasLiked = likedIds.has(id);
    setLikedIds((prev) => {
      const next = new Set(prev);
      wasLiked ? next.delete(id) : next.add(id);
      return next;
    });
    try {
      await api.likes.toggle(id);
    } catch {
      // revert
      setLikedIds((prev) => {
        const next = new Set(prev);
        wasLiked ? next.add(id) : next.delete(id);
        return next;
      });
    }
  };

  const isLiked = (id: string) => likedIds.has(id);

  return (
    <LikedPostsContext.Provider value={{ likedIds, toggleLike, isLiked, refresh }}>
      {children}
    </LikedPostsContext.Provider>
  );
}

export function useLikedPosts() {
  const ctx = useContext(LikedPostsContext);
  if (!ctx) throw new Error('useLikedPosts must be used within LikedPostsProvider');
  return ctx;
}
