/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { createContext, useContext, useState, useEffect } from 'react';
import { User, UserRole } from '../types';
import { DEMO_USERS } from '../data/mockData';
import { auth, useFirebaseMode } from '../services/firebase';
import {
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
  sendPasswordResetEmail,
  sendEmailVerification,
  updateProfile,
  getIdTokenResult,
} from 'firebase/auth';

interface AuthContextType {
  currentUser: User | null;
  currentRole: UserRole | null;
  isAuthenticated: boolean;
  isDemoAuth: boolean;
  login: (email: string, passwordOrRole?: string) => Promise<void> | void;
  register: (email: string, password: string, nom: string, prenom: string, cin: string) => Promise<void>;
  logout: () => Promise<void> | void;
  switchDemoRole: (role: UserRole) => void;
  resetPassword: (email: string) => Promise<void>;
  error: string | null;
  loading: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [currentUser, setCurrentUser] = useState<User | null>(() => {
    if (!useFirebaseMode) {
      const saved = localStorage.getItem('gcd_demo_user');
      if (saved) {
        try {
          const parsed = JSON.parse(saved);
          if (DEMO_USERS[parsed.role]) {
            return parsed;
          }
        } catch {
          return DEMO_USERS.candidat;
        }
      }
      return DEMO_USERS.candidat;
    }
    return null;
  });

  const [loading, setLoading] = useState<boolean>(useFirebaseMode);
  const [error, setError] = useState<string | null>(null);

  // Firebase Auth State Listener
  useEffect(() => {
    if (!useFirebaseMode) {
      setLoading(false);
      return;
    }

    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      if (firebaseUser) {
        // Fetch custom claims or default to 'candidat'
        let role: UserRole = 'candidat';
        try {
          const tokenResult = await getIdTokenResult(firebaseUser);
          if (tokenResult.claims.role && ['candidat', 'directeur_these', 'directeur', 'administrateur'].includes(tokenResult.claims.role as string)) {
            role = tokenResult.claims.role as UserRole;
          }
        } catch {
          role = 'candidat';
        }

        const user: User = {
          id: firebaseUser.uid,
          email: firebaseUser.email || '',
          nom: firebaseUser.displayName?.split(' ')[1] || 'Candidat',
          prenom: firebaseUser.displayName?.split(' ')[0] || 'Utilisateur',
          role: role,
          telephone: firebaseUser.phoneNumber || '+212 6 00 00 00 00',
          cin: 'AB123456',
          cne: 'N123456789',
          cedocRattachement: 'CEDoc Sciences & Technologies de l’Ingénieur',
          specialite: 'Informatique & Doctorat',
        };
        setCurrentUser(user);
      } else {
        setCurrentUser(null);
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  // Demo mode persistence
  useEffect(() => {
    if (!useFirebaseMode && currentUser) {
      localStorage.setItem('gcd_demo_user', JSON.stringify(currentUser));
    }
  }, [currentUser]);

  const login = async (email: string, passwordOrRole?: string) => {
    setError(null);
    if (!useFirebaseMode) {
      // Demo login
      const role = (passwordOrRole as UserRole) || 'candidat';
      const base = DEMO_USERS[role] || DEMO_USERS.candidat;
      const user: User = {
        ...base,
        email: email || base.email,
      };
      setCurrentUser(user);
      return;
    }

    // Real Firebase Login
    try {
      setLoading(true);
      const password = passwordOrRole || '';
      await signInWithEmailAndPassword(auth, email, password);
    } catch (err: any) {
      setError(err.message || 'Erreur lors de la connexion.');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const register = async (email: string, password: string, nom: string, prenom: string, cin: string) => {
    setError(null);
    if (!useFirebaseMode) {
      // Demo register
      const newUser: User = {
        id: 'usr_cand_' + Date.now(),
        email,
        nom,
        prenom,
        role: 'candidat', // Newly registered users ALWAYS get 'candidat' role by default
        telephone: '+212 6 00 00 00 00',
        cin: cin.toUpperCase(),
        cne: 'N13' + Math.floor(10000000 + Math.random() * 90000000),
        cedocRattachement: 'CEDoc Sciences & Technologies de l’Ingénieur',
        specialite: 'Doctorat en Sciences & Technologies',
      };
      setCurrentUser(newUser);
      return;
    }

    // Real Firebase Register (New users are strictly CANDIDAT by default)
    try {
      setLoading(true);
      const credential = await createUserWithEmailAndPassword(auth, email, password);
      await updateProfile(credential.user, {
        displayName: `${prenom} ${nom}`,
      });
      await sendEmailVerification(credential.user);
    } catch (err: any) {
      setError(err.message || 'Erreur lors de l’inscription.');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const logout = async () => {
    setError(null);
    if (!useFirebaseMode) {
      setCurrentUser(null);
      localStorage.removeItem('gcd_demo_user');
      return;
    }
    try {
      await signOut(auth);
    } catch (err: any) {
      setError(err.message);
    }
  };

  const switchDemoRole = (role: UserRole) => {
    if (useFirebaseMode) return; // Role switching is disabled in Firebase Mode
    const user = DEMO_USERS[role];
    if (user) {
      setCurrentUser(user);
    }
  };

  const resetPassword = async (email: string) => {
    setError(null);
    if (!useFirebaseMode) {
      alert(`Un e-mail de réinitialisation fictif a été envoyé à ${email}.`);
      return;
    }
    try {
      await sendPasswordResetEmail(auth, email);
    } catch (err: any) {
      setError(err.message);
      throw err;
    }
  };

  return (
    <AuthContext.Provider
      value={{
        currentUser,
        currentRole: currentUser?.role || null,
        isAuthenticated: !!currentUser,
        isDemoAuth: !useFirebaseMode,
        login,
        register,
        logout,
        switchDemoRole,
        resetPassword,
        error,
        loading,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
