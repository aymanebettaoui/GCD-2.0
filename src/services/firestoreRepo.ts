/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import {
  collection,
  doc,
  getDocs,
  getDoc,
  setDoc,
  updateDoc,
  query,
  where,
  orderBy,
  Timestamp,
} from 'firebase/firestore';
import { db, useFirebaseMode, isFirebaseConfigured } from './firebase';
import { Campagne, Candidature, AppNotification, Justificatif } from '../types';
import { INITIAL_CAMPAIGNS } from '../data/mockData';

/**
 * Modular Firestore Repository with typed mapping and graceful fallback for Demo Mode.
 */

// --- 1. Campagnes Repository ---
export async function fetchCampagnes(): Promise<Campagne[]> {
  if (!useFirebaseMode || !isFirebaseConfigured) {
    return INITIAL_CAMPAIGNS;
  }

  try {
    const q = query(collection(db, 'campagnes'));
    const snapshot = await getDocs(q);
    if (snapshot.empty) {
      return INITIAL_CAMPAIGNS;
    }

    return snapshot.docs.map((docSnap) => {
      const data = docSnap.data();
      return {
        id: docSnap.id,
        code: data.code || 'DOC-2026',
        titre: data.titre || '',
        session: data.session || '',
        etablissement: data.etablissement || '',
        cedoc: data.cedoc || '',
        filieres: data.filieres || [],
        dateOuverture: data.dateOuverture || '',
        dateFermeture: data.dateFermeture || '',
        statut: data.statut || 'ouverte',
        description: data.description || '',
        placesDisponibles: data.placesDisponibles || 50,
        conditions: data.conditions || { noteMinimale: 13, ageMax: 35, seriesBacAutorisees: [], diplomesRequis: [] },
      };
    });
  } catch (error) {
    console.warn('Erreur lecture Firestore des campagnes, bascule sur les données de démonstration :', error);
    return INITIAL_CAMPAIGNS;
  }
}

// --- 2. Candidatures Repository ---
export async function fetchCandidaturesForUser(userId: string, role: string): Promise<Candidature[]> {
  if (!useFirebaseMode || !isFirebaseConfigured) {
    return [];
  }

  try {
    const candidaturesRef = collection(db, 'candidatures');
    let q;

    if (role === 'candidat') {
      q = query(candidaturesRef, where('candidatId', '==', userId));
    } else if (role === 'directeur_these') {
      q = query(candidaturesRef, where('projetThese.directeurTheseId', '==', userId));
    } else {
      q = query(candidaturesRef);
    }

    const snapshot = await getDocs(q);
    return snapshot.docs.map((docSnap) => {
      const d = docSnap.data();
      return {
        id: docSnap.id,
        candidatId: d.candidatId || '',
        candidatNom: d.candidatNom || '',
        candidatPrenom: d.candidatPrenom || '',
        candidatEmail: d.candidatEmail || '',
        candidatTelephone: d.candidatTelephone || '',
        cin: d.cin || '',
        cne: d.cne || '',
        dateNaissance: d.dateNaissance || '',
        lieuNaissance: d.lieuNaissance || '',
        nationalite: d.nationalite || 'Marocaine',
        genre: d.genre || 'M',
        adresse: d.adresse || '',
        ville: d.ville || '',
        parcoursAcademique: d.parcoursAcademique || {
          typeBac: '',
          serieBac: '',
          anneeBac: 2018,
          moyenneBac: 14,
          mentionBac: 'Bien',
          etablissementOrigine: '',
          villeOrigine: '',
          diplomeSuperieur: '',
          specialiteSup: '',
          anneeObtentionSup: 2023,
          moyenneSup: 14,
          statutVerificationDiplome: 'verification_manuelle',
        },
        projetThese: d.projetThese || {
          sujet: '',
          laboratoireAccueil: '',
          directeurTheseNom: '',
          directeurTheseId: '',
          cedocRattachement: '',
          resumeProjet: '',
          motsCles: [],
        },
        campagneId: d.campagneId || '',
        campagneTitre: d.campagneTitre || '',
        filiereChoisieId: d.filiereChoisieId || '',
        filiereChoisieTitre: d.filiereChoisieTitre || '',
        statut: d.statut || 'brouillon',
        dateCreation: d.dateCreation || new Date().toISOString(),
        dateDerniereModification: d.dateDerniereModification || new Date().toISOString(),
        justificatifs: d.justificatifs || [],
        auditTrail: d.auditTrail || [],
        corrections: d.corrections || [],
      };
    });
  } catch (error) {
    console.error('Erreur lecture candidatures Firestore:', error);
    return [];
  }
}

export async function saveDraftApplicationToFirestore(candidature: Candidature): Promise<void> {
  if (!useFirebaseMode || !isFirebaseConfigured) return;
  const docRef = doc(db, 'candidatures', candidature.id);
  await setDoc(docRef, {
    ...candidature,
    etatWorkflow: 'BROUILLON',
    dateDerniereModification: new Date().toISOString(),
  }, { merge: true });
}

export async function submitApplicationViaApi(candidatureId: string, idToken: string): Promise<any> {
  const response = await fetch(`/api/candidatures/${candidatureId}/soumettre`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${idToken}`,
    },
  });
  if (!response.ok) {
    const errData = await response.json();
    throw new Error(errData.error || 'Erreur lors de la soumission de la candidature.');
  }
  return await response.json();
}

export async function verifyAdministrativeViaApi(
  candidatureId: string,
  passerDirectement: boolean,
  idToken: string
): Promise<any> {
  const response = await fetch(`/api/candidatures/${candidatureId}/verification-administrative`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${idToken}`,
    },
    body: JSON.stringify({ passerDirectementDirecteurThese: passerDirectement }),
  });
  if (!response.ok) {
    const errData = await response.json();
    throw new Error(errData.error || 'Erreur lors de la vérification administrative.');
  }
  return await response.json();
}

export async function submitScientificOpinionViaApi(
  candidatureId: string,
  avis: string,
  commentaires: string,
  demanderCorrection: boolean,
  idToken: string
): Promise<any> {
  const response = await fetch(`/api/candidatures/${candidatureId}/avis-scientifique`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${idToken}`,
    },
    body: JSON.stringify({ avis, commentaires, demanderCorrection }),
  });
  if (!response.ok) {
    const errData = await response.json();
    throw new Error(errData.error || 'Erreur lors de l’enregistrement de l’avis scientifique.');
  }
  return await response.json();
}

export async function recordDirectorDecisionViaApi(
  candidatureId: string,
  decision: string,
  motifOuCommentaire: string,
  idToken: string
): Promise<any> {
  const response = await fetch(`/api/candidatures/${candidatureId}/decision-cedoc`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${idToken}`,
    },
    body: JSON.stringify({ decision, motifOuCommentaire }),
  });
  if (!response.ok) {
    const errData = await response.json();
    throw new Error(errData.error || 'Erreur lors de la décision d’admission CEDoc.');
  }
  return await response.json();
}

export async function completeCandidateFormalitiesViaApi(
  candidatureId: string,
  charte: boolean,
  engagement: boolean,
  assurance: boolean,
  idToken: string
): Promise<any> {
  const response = await fetch(`/api/candidatures/${candidatureId}/formalites`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${idToken}`,
    },
    body: JSON.stringify({
      charteTheseSignee: charte,
      engagementEthiqueSigne: engagement,
      attestationAssuranceFournie: assurance,
    }),
  });
  if (!response.ok) {
    const errData = await response.json();
    throw new Error(errData.error || 'Erreur lors de la validation des formalités d’inscription.');
  }
  return await response.json();
}

export async function confirmFinalEnrollmentViaApi(
  candidatureId: string,
  customNum: string,
  idToken: string
): Promise<any> {
  const response = await fetch(`/api/candidatures/${candidatureId}/immatriculation`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${idToken}`,
    },
    body: JSON.stringify({ customNum }),
  });
  if (!response.ok) {
    const errData = await response.json();
    throw new Error(errData.error || 'Erreur lors de l’immatriculation doctorale finale.');
  }
  return await response.json();
}

// --- 3. Notifications Repository ---
export async function fetchNotificationsForUser(userId: string, role: string): Promise<AppNotification[]> {
  if (!useFirebaseMode || !isFirebaseConfigured) {
    return [];
  }

  try {
    const notifsRef = collection(db, 'notifications');
    const q = query(notifsRef, where('destinataireId', '==', userId));
    const snapshot = await getDocs(q);
    return snapshot.docs.map((docSnap) => {
      const d = docSnap.data();
      return {
        id: docSnap.id,
        destinataireRole: d.destinataireRole || role,
        destinataireId: d.destinataireId || userId,
        candidatureId: d.candidatureId,
        titre: d.titre || '',
        message: d.message || '',
        date: d.date || '',
        lu: d.lu || false,
        type: d.type || 'info',
      };
    });
  } catch (error) {
    console.error('Erreur lecture notifications Firestore:', error);
    return [];
  }
}

export async function markNotificationReadInFirestore(notifId: string): Promise<void> {
  if (!useFirebaseMode || !isFirebaseConfigured) return;
  try {
    const notifRef = doc(db, 'notifications', notifId);
    await updateDoc(notifRef, { lu: true });
  } catch (error) {
    console.error('Erreur mise à jour notification Firestore:', error);
  }
}
