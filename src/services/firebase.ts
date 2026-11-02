/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { initializeApp, getApps, getApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

const apiKey = import.meta.env.VITE_FIREBASE_API_KEY;
const projectId = import.meta.env.VITE_FIREBASE_PROJECT_ID;

export const useFirebaseMode = import.meta.env.VITE_USE_FIREBASE === 'true';

// Check if real configuration is provided
export const isFirebaseConfigured = Boolean(apiKey && projectId && apiKey !== 'demo-api-key');

if (useFirebaseMode && !isFirebaseConfigured) {
  console.error(
    'ERREUR CRITIQUE FIREBASE : VITE_USE_FIREBASE est activé mais les variables d’environnement Firebase (VITE_FIREBASE_API_KEY, VITE_FIREBASE_PROJECT_ID) sont manquantes ou incomplètes.'
  );
}

const firebaseConfig = {
  apiKey: apiKey || 'missing-api-key',
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || 'missing-project.firebaseapp.com',
  projectId: projectId || 'missing-project-id',
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || 'missing-project.appspot.com',
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || '000000000',
  appId: import.meta.env.VITE_FIREBASE_APP_ID || '1:000:web:000',
};

const app = !getApps().length ? initializeApp(firebaseConfig) : getApp();
export const auth = getAuth(app);
export const db = getFirestore(app);
