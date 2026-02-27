
'use client';

import { useEffect } from 'react';
import { useUser, useFirestore } from '@/firebase';
import { doc, getDoc, setDoc } from 'firebase/firestore';

/**
 * Componente responsável por garantir que o documento do usuário exista no Firestore.
 * No lançamento, o saldo inicial é definido como 0.00.
 */
export function SyncUser() {
  const { user } = useUser();
  const db = useFirestore();

  useEffect(() => {
    if (!user || !db) return;

    const syncProfile = async () => {
      const userRef = doc(db, 'users', user.uid);
      const userSnap = await getDoc(userRef);

      const isAdminEmail = user.email === 'admin@vladbet.com';

      if (!userSnap.exists()) {
        const initialProfile = {
          id: user.uid,
          username: user.displayName || `user_${user.uid.substring(0, 5)}`,
          email: user.email || '',
          firstName: user.displayName?.split(' ')[0] || 'Novo',
          lastName: user.displayName?.split(' ').slice(1).join(' ') || 'Jogador',
          registrationDate: new Date().toISOString(),
          mainBalance: 0.00, 
          bonusBalance: 0.00,
          accessLevel: isAdminEmail ? 'admin' : 'user',
          isBanned: false,
          profileImageUrl: user.photoURL || `https://picsum.photos/seed/${user.uid}/200/200`,
          timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
        };

        await setDoc(userRef, initialProfile);

        if (isAdminEmail) {
          const adminRoleRef = doc(db, 'roles_admin', user.uid);
          await setDoc(adminRoleRef, { adminId: user.uid, enabled: true });
        }
      } else {
        const currentData = userSnap.data();
        if (isAdminEmail && currentData.accessLevel !== 'admin') {
          await setDoc(userRef, { ...currentData, accessLevel: 'admin' }, { merge: true });
          const adminRoleRef = doc(db, 'roles_admin', user.uid);
          await setDoc(adminRoleRef, { adminId: user.uid, enabled: true });
        }
      }
    };

    syncProfile();
  }, [user, db]);

  return null;
}
