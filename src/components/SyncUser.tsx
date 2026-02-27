'use client';

import { useEffect } from 'react';
import { useUser, useFirestore } from '@/firebase';
import { doc, getDoc, setDoc, serverTimestamp } from 'firebase/firestore';

/**
 * Componente responsável por garantir que o documento do usuário exista no Firestore.
 * Se não existir, cria um perfil padrão com saldo inicial.
 */
export function SyncUser() {
  const { user } = useUser();
  const db = useFirestore();

  useEffect(() => {
    if (!user || !db) return;

    const syncProfile = async () => {
      const userRef = doc(db, 'users', user.uid);
      const userSnap = await getDoc(userRef);

      if (!userSnap.exists()) {
        // Criar perfil inicial para o novo usuário
        const initialProfile = {
          id: user.uid,
          username: user.displayName || `user_${user.uid.substring(0, 5)}`,
          email: user.email || '',
          firstName: user.displayName?.split(' ')[0] || 'Novo',
          lastName: user.displayName?.split(' ').slice(1).join(' ') || 'Jogador',
          registrationDate: new Date().toISOString(),
          mainBalance: 1000.00, // Saldo inicial de boas-vindas
          bonusBalance: 500.00,
          accessLevel: 'user',
          isBanned: false,
          profileImageUrl: user.photoURL || `https://picsum.photos/seed/${user.uid}/200/200`,
          timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
        };

        setDoc(userRef, initialProfile);
      }
    };

    syncProfile();
  }, [user, db]);

  return null;
}
