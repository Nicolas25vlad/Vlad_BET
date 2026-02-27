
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

      // Define se o usuário deve ser admin baseado no e-mail
      const isAdminEmail = user.email === 'admin@vladbet.com';

      if (!userSnap.exists()) {
        // Criar perfil inicial para o novo usuário com saldo zerado para o lançamento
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

        // Se for admin, também adiciona na coleção de roles_admin para regras de segurança
        if (isAdminEmail) {
          const adminRoleRef = doc(db, 'roles_admin', user.uid);
          await setDoc(adminRoleRef, { adminId: user.uid, enabled: true });
        }
      } else {
        // Se o usuário já existe mas é o e-mail de admin e não tem nível admin, atualiza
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
