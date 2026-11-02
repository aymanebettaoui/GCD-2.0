/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { createContext, useContext, useState, useEffect } from 'react';
import {
  Campagne,
  Candidature,
  ApplicationStatus,
  AuditLog,
  CorrectionRequest,
  Justificatif,
  UserRole,
  AppNotification,
  AvisDirecteurThese,
  DecisionDirection,
  InstitutionalAccessRequest,
} from '../types';
import {
  INITIAL_CAMPAIGNS,
  INITIAL_CANDIDATURES,
  INITIAL_NOTIFICATIONS,
  SYSTEM_AUDIT_LOGS,
} from '../data/mockData';
import { evaluateCompleteness } from '../utils/completeness';
import {
  fetchCampagnes,
  submitApplicationViaApi,
  verifyAdministrativeViaApi,
  submitScientificOpinionViaApi,
  recordDirectorDecisionViaApi,
  completeCandidateFormalitiesViaApi,
  confirmFinalEnrollmentViaApi,
} from '../services/firestoreRepo';
import { auth, useFirebaseMode, isFirebaseConfigured } from '../services/firebase';

export interface ToastMessage {
  id: string;
  type: 'success' | 'info' | 'warning' | 'error';
  title: string;
  description?: string;
}

interface ApplicationContextType {
  candidatures: Candidature[];
  campagnes: Campagne[];
  notifications: AppNotification[];
  institutionalRequests: InstitutionalAccessRequest[];
  systemAuditLogs: typeof SYSTEM_AUDIT_LOGS;
  toasts: ToastMessage[];
  unreadNotificationCount: (role: UserRole, userId?: string) => number;
  addToast: (type: ToastMessage['type'], title: string, description?: string) => void;
  removeToast: (id: string) => void;
  markNotificationAsRead: (id: string) => void;
  markAllNotificationsAsRead: (role: UserRole, userId?: string) => void;
  submitInstitutionalRequest: (
    req: Omit<InstitutionalAccessRequest, 'id' | 'dateDemande' | 'statut'>
  ) => void;
  processInstitutionalRequest: (
    id: string,
    decision: 'approuve' | 'rejete',
    adminNom: string,
    motif?: string
  ) => void;
  createCandidature: (
    nouvelle: Omit<Candidature, 'id' | 'dateCreation' | 'dateDerniereModification' | 'auditTrail' | 'corrections'>,
    soumettreDirectement?: boolean
  ) => Candidature;
  updateCandidature: (id: string, updates: Partial<Candidature>) => void;
  submitCandidature: (id: string, auteurNom: string) => void;
  validateAdministrativeCheck: (
    id: string,
    auteurNom: string,
    passerDirectementDirecteurThese?: boolean
  ) => void;
  submitScientificOpinion: (
    candidatureId: string,
    avis: AvisDirecteurThese['avis'],
    auteurNom: string,
    commentaires?: string,
    demanderCorrection?: boolean
  ) => void;
  recordDirectorDecision: (
    candidatureId: string,
    decision: 'admis' | 'valide' | 'rejete',
    auteurNom: string,
    motifOuCommentaire?: string
  ) => boolean;
  confirmFinalEnrollment: (
    candidatureId: string,
    auteurNom: string,
    customNum?: string
  ) => boolean;
  requestCorrection: (
    id: string,
    motif: string,
    champs: string[],
    auteurNom: string,
    auteurRole: UserRole,
    typeCorrection: 'administrative' | 'scientifique'
  ) => void;
  resolveCorrection: (
    candidatureId: string,
    reponseCandidat: string,
    nouvellesPieces?: Justificatif[]
  ) => void;
  updateJustificatifStatut: (
    candidatureId: string,
    justificatifId: string,
    nouveauStatut: Justificatif['statut'],
    motifRejet?: string
  ) => void;
  completeCandidateFormalites: (candidatureId: string, auteurNom: string) => void;
  createCampagne: (campagne: Omit<Campagne, 'id'>) => void;
  toggleCampagneStatut: (campagneId: string) => void;
  resetAllDemoData: () => void;
}

const sanitizeAndMigrateCandidatures = (cands: Candidature[]): Candidature[] => {
  return cands.map((cand) => {
    const avis = cand.projetThese?.avisDirecteurThese;
    const isPendingOpinion = !avis || avis.avis === 'en_attente' || !avis.dateAvis;

    // Self-healing: if an application was marked 'valide' or 'admis' while scientific opinion was pending or missing date, revert it!
    if ((cand.statut === 'valide' || cand.statut === 'admis') && isPendingOpinion) {
      const timestamp = new Date().toISOString().replace('T', ' ').substring(0, 16);
      const repairAudit: AuditLog = {
        id: 'aud_repair_' + Math.random().toString(36).substring(2, 8),
        candidatureId: cand.id,
        date: timestamp,
        auteurNom: 'Système d’Intégrité GCD 2.0',
        auteurRole: 'systeme',
        action: 'Régularisation automatique d’intégrité du workflow',
        details:
          'Incohérence détectée et corrigée : Le dossier avait été validé alors que l’avis scientifique obligatoire de l’encadrant était en attente sans date de validation. Rétablissement au statut « Évaluation scientifique » conformément aux règles institutionnelles.',
        statutPrecedent: cand.statut,
        statutNouveau: 'evaluation_scientifique',
      };
      return {
        ...cand,
        statut: 'evaluation_scientifique',
        dateDerniereModification: timestamp,
        projetThese: {
          ...cand.projetThese,
          decisionDirection: undefined,
        },
        auditTrail: [repairAudit, ...(cand.auditTrail || [])],
      };
    }
    return cand;
  });
};

const ApplicationContext = createContext<ApplicationContextType | undefined>(undefined);

export const ApplicationProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [candidatures, setCandidatures] = useState<Candidature[]>(() => {
    const saved = localStorage.getItem('gcd_candidatures_v2');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        return sanitizeAndMigrateCandidatures(parsed);
      } catch {
        return sanitizeAndMigrateCandidatures(INITIAL_CANDIDATURES);
      }
    }
    return sanitizeAndMigrateCandidatures(INITIAL_CANDIDATURES);
  });

  const [campagnes, setCampagnes] = useState<Campagne[]>(() => {
    const saved = localStorage.getItem('gcd_campagnes_v2');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch {
        return INITIAL_CAMPAIGNS;
      }
    }
    return INITIAL_CAMPAIGNS;
  });

  const [notifications, setNotifications] = useState<AppNotification[]>(() => {
    const saved = localStorage.getItem('gcd_notifications_v2');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch {
        return INITIAL_NOTIFICATIONS;
      }
    }
    return INITIAL_NOTIFICATIONS;
  });

  const [systemAuditLogs, setSystemAuditLogs] = useState(() => SYSTEM_AUDIT_LOGS);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  useEffect(() => {
    localStorage.setItem('gcd_candidatures_v2', JSON.stringify(candidatures));
  }, [candidatures]);

  useEffect(() => {
    localStorage.setItem('gcd_campagnes_v2', JSON.stringify(campagnes));
  }, [campagnes]);

  useEffect(() => {
    localStorage.setItem('gcd_notifications_v2', JSON.stringify(notifications));
  }, [notifications]);

  const [institutionalRequests, setInstitutionalRequests] = useState<InstitutionalAccessRequest[]>(() => {
    const saved = localStorage.getItem('gcd_inst_requests_v1');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch {
        return [
          {
            id: 'req_01',
            dateDemande: '2026-10-28 10:15',
            nom: 'Chraibi',
            prenom: 'Anass',
            emailProfessionnel: 'anass.chraibi@usmba.ac.ma',
            roleSollicite: 'directeur_these',
            etablissementOuUniversite: 'USMBA · Faculté des Sciences Dhar El Mahraz',
            laboratoireOuCedoc: 'Laboratoire de Physico-Chimie des Matériaux',
            specialiteOuFonction: 'Chimie des Matériaux',
            identifiantProfessionnel: 'PPR-891023',
            statut: 'en_attente',
          },
          {
            id: 'req_02',
            dateDemande: '2026-10-29 14:30',
            nom: 'Tazi',
            prenom: 'Fatima-Zohra',
            emailProfessionnel: 'fatimazohra.tazi@usmba.ac.ma',
            roleSollicite: 'administrateur',
            etablissementOuUniversite: 'Présidence USMBA · Service Scolarité Central',
            departementOuService: 'Pôle Doctoral & Vice-Présidence Recherche',
            perimetreAccesSollicite: 'Instruction administrative & Immatriculation',
            statut: 'en_attente',
          },
        ];
      }
    }
    return [
      {
        id: 'req_01',
        dateDemande: '2026-10-28 10:15',
        nom: 'Chraibi',
        prenom: 'Anass',
        emailProfessionnel: 'anass.chraibi@usmba.ac.ma',
        roleSollicite: 'directeur_these',
        etablissementOuUniversite: 'USMBA · Faculté des Sciences Dhar El Mahraz',
        laboratoireOuCedoc: 'Laboratoire de Physico-Chimie des Matériaux',
        specialiteOuFonction: 'Chimie des Matériaux',
        identifiantProfessionnel: 'PPR-891023',
        statut: 'en_attente',
      },
      {
        id: 'req_02',
        dateDemande: '2026-10-29 14:30',
        nom: 'Tazi',
        prenom: 'Fatima-Zohra',
        emailProfessionnel: 'fatimazohra.tazi@usmba.ac.ma',
        roleSollicite: 'administrateur',
        etablissementOuUniversite: 'Présidence USMBA · Service Scolarité Central',
        departementOuService: 'Pôle Doctoral & Vice-Présidence Recherche',
        perimetreAccesSollicite: 'Instruction administrative & Immatriculation',
        statut: 'en_attente',
      },
    ];
  });

  useEffect(() => {
    localStorage.setItem('gcd_inst_requests_v1', JSON.stringify(institutionalRequests));
  }, [institutionalRequests]);

  const submitInstitutionalRequest = (
    req: Omit<InstitutionalAccessRequest, 'id' | 'dateDemande' | 'statut'>
  ) => {
    const timestamp = new Date().toISOString().replace('T', ' ').substring(0, 16);
    const newReq: InstitutionalAccessRequest = {
      ...req,
      id: 'req_' + Date.now(),
      dateDemande: timestamp,
      statut: 'en_attente',
    };
    setInstitutionalRequests((prev) => [newReq, ...prev]);

    recordSystemLog(
      'INSTITUTIONAL_ACCESS_REQUESTED',
      `Demande d'accès sollicitée pour le rôle ${req.roleSollicite} par Pr. ${req.prenom} ${req.nom} (${req.emailProfessionnel}).`,
      `${req.prenom} ${req.nom}`
    );

    addAppNotification({
      destinataireRole: 'administrateur',
      type: 'verification_admin',
      titre: `Nouvelle demande d'accès institutionnel (${req.roleSollicite})`,
      message: `${req.prenom} ${req.nom} (${req.emailProfessionnel}) sollicite le profil ${req.roleSollicite}. Examen requis dans la console d'administration.`,
    });

    addToast(
      'info',
      'Demande d’accès enregistrée',
      `Votre demande d’habilitation pour le profil ${req.roleSollicite} a été transmise au Pôle Doctoral.`
    );
  };

  const processInstitutionalRequest = (
    id: string,
    decision: 'approuve' | 'rejete',
    adminNom: string,
    motif?: string
  ) => {
    const timestamp = new Date().toISOString().replace('T', ' ').substring(0, 16);
    let targetReq: InstitutionalAccessRequest | undefined;

    setInstitutionalRequests((prev) =>
      prev.map((r) => {
        if (r.id !== id) return r;
        targetReq = {
          ...r,
          statut: decision,
          dateTraitement: timestamp,
          traitePar: adminNom,
          motifOuNote: motif,
        };
        return targetReq;
      })
    );

    if (targetReq) {
      recordSystemLog(
        decision === 'approuve' ? 'INSTITUTIONAL_ACCESS_APPROVED' : 'INSTITUTIONAL_ACCESS_REJECTED',
        `Demande d'accès ${id} (${targetReq.roleSollicite}) ${decision === 'approuve' ? 'approuvée' : 'rejetée'} par ${adminNom}.`,
        `${adminNom} (administrateur)`
      );

      addToast(
        decision === 'approuve' ? 'success' : 'warning',
        decision === 'approuve' ? 'Demande d’accès approuvée' : 'Demande d’accès rejetée',
        `Profil ${targetReq.roleSollicite} pour ${targetReq.prenom} ${targetReq.nom}`
      );
    }
  };

  // Read-only Firestore data flow for campagnes
  useEffect(() => {
    fetchCampagnes().then((res) => {
      if (res && res.length > 0) {
        setCampagnes(res);
      }
    }).catch((err) => {
      console.warn('Chargement des campagnes Firestore en mode dégradé :', err);
    });
  }, []);

  const addToast = (type: ToastMessage['type'], title: string, description?: string) => {
    const id = 'toast_' + Date.now() + Math.random().toString(36).substring(2, 5);
    setToasts((prev) => [...prev, { id, type, title, description }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4500);
  };

  const removeToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  const addAppNotification = (notif: Omit<AppNotification, 'id' | 'date' | 'lu'>) => {
    const timestamp = new Date().toISOString().replace('T', ' ').substring(0, 16);
    const newNotif: AppNotification = {
      ...notif,
      id: 'notif_' + Date.now() + Math.random().toString(36).substring(2, 5),
      date: timestamp,
      lu: false,
    };
    setNotifications((prev) => [newNotif, ...prev]);
  };

  const markNotificationAsRead = (id: string) => {
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, lu: true } : n))
    );
  };

  const markAllNotificationsAsRead = (role: UserRole, userId?: string) => {
    setNotifications((prev) =>
      prev.map((n) => {
        const isTarget =
          n.destinataireRole === 'all' ||
          n.destinataireRole === role ||
          (userId && n.destinataireId === userId);
        return isTarget ? { ...n, lu: true } : n;
      })
    );
    addToast('info', 'Notifications lues', 'Toutes vos notifications ont été marquées comme lues.');
  };

  const unreadNotificationCount = (role: UserRole, userId?: string) => {
    return notifications.filter((n) => {
      if (n.lu) return false;
      if (n.destinataireRole === 'all') return true;
      if (n.destinataireRole === role) return true;
      if (userId && n.destinataireId === userId) return true;
      return false;
    }).length;
  };

  // Helper for audit logs
  const recordSystemLog = (
    type: string,
    description: string,
    acteur: string
  ) => {
    const timestamp = new Date().toISOString().replace('T', ' ').substring(0, 19);
    const newLog = {
      id: 'log_sys_' + Date.now(),
      horodatage: timestamp,
      acteur,
      type,
      description,
      adresseIp: '196.200.144.' + Math.floor(10 + Math.random() * 80),
      statut: 'SUCCÈS',
    };
    setSystemAuditLogs((prev) => [newLog, ...prev]);
  };

  // 1. Create Application
  const createCandidature = (
    data: Omit<Candidature, 'id' | 'dateCreation' | 'dateDerniereModification' | 'auditTrail' | 'corrections'>,
    soumettreDirectement = false
  ): Candidature => {
    const timestamp = new Date().toISOString().replace('T', ' ').substring(0, 16);
    const newId = `DOC-2026-${Math.floor(10000 + Math.random() * 90000)}`;

    const initialAudit: AuditLog[] = [
      {
        id: 'aud_' + Date.now(),
        candidatureId: newId,
        date: timestamp,
        auteurNom: `${data.candidatPrenom} ${data.candidatNom}`,
        auteurRole: 'candidat',
        action: soumettreDirectement
          ? 'Création et soumission directe du dossier doctoral'
          : 'Création du brouillon de candidature doctorale',
        details: soumettreDirectement
          ? `Projet doctoral "${data.projetThese.sujet}" soumis pour instruction administrative.`
          : 'Projet doctoral initialisé en mode brouillon.',
        statutNouveau: soumettreDirectement ? 'soumis' : 'brouillon',
      },
    ];

    const nouvelleCandidature: Candidature = {
      ...data,
      id: newId,
      statut: soumettreDirectement ? 'soumis' : 'brouillon',
      dateCreation: timestamp,
      dateDerniereModification: timestamp,
      dateSoumission: soumettreDirectement ? timestamp : undefined,
      auditTrail: initialAudit,
      corrections: [],
    };

    setCandidatures((prev) => [nouvelleCandidature, ...prev]);

    recordSystemLog(
      soumettreDirectement ? 'APPLICATION_SUBMIT' : 'DRAFT_CREATE',
      `Dossier doctoral ${newId} créé (${data.filiereChoisieTitre} - ${data.projetThese.laboratoireAccueil}).`,
      `${data.candidatNom} ${data.candidatPrenom} (candidat)`
    );

    if (soumettreDirectement) {
      // Trigger in-app notifications
      addAppNotification({
        destinataireRole: 'candidat',
        destinataireId: data.candidatId,
        candidatureId: newId,
        type: 'soumission',
        titre: 'Candidature doctorale soumise',
        message: `Votre dossier ${newId} ("${data.projetThese.sujet.substring(0, 50)}...") a été transmis au Pôle Doctoral.`,
      });

      addAppNotification({
        destinataireRole: 'administrateur',
        candidatureId: newId,
        type: 'soumission',
        titre: 'Nouveau dossier doctoral à instruire',
        message: `Dossier ${newId} soumis par ${data.candidatNom} ${data.candidatPrenom} (${data.projetThese.laboratoireAccueil}).`,
      });
    }

    addToast(
      'success',
      soumettreDirectement ? 'Candidature doctorale soumise' : 'Brouillon de thèse enregistré',
      `Numéro officiel : ${newId}`
    );

    return nouvelleCandidature;
  };

  const updateCandidature = (id: string, updates: Partial<Candidature>) => {
    const timestamp = new Date().toISOString().replace('T', ' ').substring(0, 16);
    setCandidatures((prev) =>
      prev.map((cand) =>
        cand.id === id
          ? {
              ...cand,
              ...updates,
              dateDerniereModification: timestamp,
            }
          : cand
      )
    );
    addToast('info', 'Mise à jour enregistrée', `Dossier ${id}`);
  };

  // 2. Submit Application (from Draft)
  const submitCandidature = (id: string, auteurNom: string) => {
    const timestamp = new Date().toISOString().replace('T', ' ').substring(0, 16);

    let updatedCand: Candidature | undefined;

    setCandidatures((prev) =>
      prev.map((cand) => {
        if (cand.id !== id) return cand;
        const newAudit: AuditLog = {
          id: 'aud_' + Date.now(),
          candidatureId: id,
          date: timestamp,
          auteurNom,
          auteurRole: 'candidat',
          action: 'Soumission officielle de la candidature doctorale',
          details: 'Dossier transmis au Pôle Doctoral pour vérification administrative.',
          statutPrecedent: cand.statut,
          statutNouveau: 'soumis',
        };
        const res: Candidature = {
          ...cand,
          statut: 'soumis',
          dateSoumission: timestamp,
          dateDerniereModification: timestamp,
          auditTrail: [newAudit, ...cand.auditTrail],
        };
        updatedCand = res;
        return res;
      })
    );

    if (updatedCand) {
      if (useFirebaseMode && isFirebaseConfigured) {
        auth.currentUser?.getIdToken().then(token => {
          if (token) submitApplicationViaApi(id, token).catch(console.warn);
        });
      }

      addAppNotification({
        destinataireRole: 'candidat',
        destinataireId: updatedCand.candidatId,
        candidatureId: id,
        type: 'soumission',
        titre: 'Dossier doctoral soumis pour instruction',
        message: `Votre dossier ${id} est désormais pris en charge par l'administration doctorale.`,
      });

      addAppNotification({
        destinataireRole: 'administrateur',
        candidatureId: id,
        type: 'soumission',
        titre: 'Nouveau dossier soumis',
        message: `${updatedCand.candidatNom} ${updatedCand.candidatPrenom} a soumis son projet doctoral (${id}).`,
      });

      recordSystemLog(
        'APPLICATION_SUBMIT',
        `Dossier doctoral ${id} soumis officiellement.`,
        `${auteurNom} (candidat)`
      );
    }

    addToast('success', 'Dossier soumis', `Votre dossier ${id} est transmis au Pôle Doctoral.`);
  };

  // 3. Administrative Verification (Admin action)
  const validateAdministrativeCheck = (
    id: string,
    auteurNom: string,
    passerDirectementDirecteurThese = true
  ) => {
    const timestamp = new Date().toISOString().replace('T', ' ').substring(0, 16);
    const nextStatus: ApplicationStatus = passerDirectementDirecteurThese
      ? 'evaluation_scientifique'
      : 'verification_administrative';

    let targetCand: Candidature | undefined;

    setCandidatures((prev) =>
      prev.map((cand) => {
        if (cand.id !== id) return cand;
        const newAudit: AuditLog = {
          id: 'aud_' + Date.now(),
          candidatureId: id,
          date: timestamp,
          auteurNom,
          auteurRole: 'administrateur',
          action: passerDirectementDirecteurThese
            ? 'Vérification administrative validée & transmission au Directeur de Thèse'
            : 'Validation administrative de conformité des diplômes',
          details: `Diplôme de Master/Ingénieur conforme. Dossier assigné à ${cand.projetThese.directeurTheseNom} (${cand.projetThese.laboratoireAccueil}).`,
          statutPrecedent: cand.statut,
          statutNouveau: nextStatus,
        };
        const res: Candidature = {
          ...cand,
          statut: nextStatus,
          dateDerniereModification: timestamp,
          auditTrail: [newAudit, ...cand.auditTrail],
        };
        targetCand = res;
        return res;
      })
    );

    if (targetCand) {
      if (useFirebaseMode && isFirebaseConfigured) {
        auth.currentUser?.getIdToken().then(token => {
          if (token) verifyAdministrativeViaApi(id, passerDirectementDirecteurThese, token).catch(console.warn);
        });
      }

      // Notify candidate
      addAppNotification({
        destinataireRole: 'candidat',
        destinataireId: targetCand.candidatId,
        candidatureId: id,
        type: 'assignation_these',
        titre: 'Dossier conforme — Transmis au Directeur de Thèse',
        message: `Votre dossier ${id} a validé l'étape administrative et est transmis à ${targetCand.projetThese.directeurTheseNom} pour évaluation scientifique.`,
      });

      // Notify Thesis Supervisor
      addAppNotification({
        destinataireRole: 'directeur_these',
        destinataireId: targetCand.projetThese.directeurTheseId,
        candidatureId: id,
        type: 'assignation_these',
        titre: 'Nouveau projet doctoral assigné pour avis',
        message: `Le candidat ${targetCand.candidatNom} ${targetCand.candidatPrenom} sollicite votre encadrement : "${targetCand.projetThese.sujet}".`,
      });

      recordSystemLog(
        'VERIFICATION_ADMINISTRATIVE_VALIDE',
        `Dossier ${id} validé administrativement et transmis à ${targetCand.projetThese.directeurTheseNom}.`,
        `${auteurNom} (administrateur)`
      );
    }

    addToast('success', 'Conformité administrative validée', `Dossier ${id} transmis au directeur de thèse.`);
  };

  // 4. Thesis Supervisor Scientific Assessment
  const submitScientificOpinion = (
    candidatureId: string,
    avis: AvisDirecteurThese['avis'],
    auteurNom: string,
    commentaires?: string,
    demanderCorrection = false
  ) => {
    const timestamp = new Date().toISOString().replace('T', ' ').substring(0, 16);

    let nextStatus: ApplicationStatus;
    let actionLabel = '';

    if (demanderCorrection || avis === 'favorable_reserve') {
      nextStatus = 'correction_demandee';
      actionLabel = 'Émission d’un avis scientifique sous réserve (correction demandée)';
    } else if (avis === 'favorable') {
      nextStatus = 'decision_direction';
      actionLabel = 'Avis scientifique très favorable émis par le Directeur de Thèse';
    } else {
      nextStatus = 'decision_direction'; // Transmitted to director for confirmation of rejection or review
      actionLabel = 'Avis scientifique défavorable émis par le Directeur de Thèse';
    }

    let targetCand: Candidature | undefined;

    setCandidatures((prev) =>
      prev.map((cand) => {
        if (cand.id !== candidatureId) return cand;

        const updatedProjet = {
          ...cand.projetThese,
          avisDirecteurThese: {
            avis,
            dateAvis: timestamp,
            nomDirecteur: auteurNom,
            laboratoire: cand.projetThese.laboratoireAccueil,
            commentaires,
            capaciteEncadrementValidee: avis === 'favorable',
          },
        };

        const newAudit: AuditLog = {
          id: 'aud_' + Date.now(),
          candidatureId,
          date: timestamp,
          auteurNom,
          auteurRole: 'directeur_these',
          action: actionLabel,
          details: commentaires || `Avis : ${avis}`,
          statutPrecedent: cand.statut,
          statutNouveau: nextStatus,
        };

        let newCorrections = cand.corrections;
        if (demanderCorrection || avis === 'favorable_reserve') {
          const newCorr: CorrectionRequest = {
            id: 'corr_' + Date.now(),
            date: timestamp,
            auteurNom,
            auteurRole: 'directeur_these',
            typeCorrection: 'scientifique',
            motif: commentaires || 'Veuillez clarifier et enrichir la proposition de recherche.',
            champsConcernes: ['Projet de thèse doctoral (Méthodologie & Objectifs)'],
            resolu: false,
          };
          newCorrections = [newCorr, ...cand.corrections];
        }

        const res: Candidature = {
          ...cand,
          statut: nextStatus,
          projetThese: updatedProjet,
          dateDerniereModification: timestamp,
          motifDecision: commentaires,
          corrections: newCorrections,
          auditTrail: [newAudit, ...cand.auditTrail],
        };
        targetCand = res;
        return res;
      })
    );

    if (targetCand) {
      if (useFirebaseMode && isFirebaseConfigured) {
        auth.currentUser?.getIdToken().then(token => {
          if (token) submitScientificOpinionViaApi(candidatureId, avis, commentaires || '', demanderCorrection, token).catch(console.warn);
        });
      }

      if (nextStatus === 'correction_demandee') {
        addAppNotification({
          destinataireRole: 'candidat',
          destinataireId: targetCand.candidatId,
          candidatureId,
          type: 'correction',
          titre: 'Complément scientifique demandé par l’encadrant',
          message: `${auteurNom} demande des ajustements sur votre projet de thèse : "${commentaires || 'Voir détails'}".`,
        });
      } else {
        // Notify Candidate
        addAppNotification({
          destinataireRole: 'candidat',
          destinataireId: targetCand.candidatId,
          candidatureId,
          type: 'avis_scientifique',
          titre: avis === 'favorable' ? 'Avis scientifique favorable émis' : 'Avis scientifique enregistré',
          message: `Pr. ${auteurNom} a émis son évaluation scientifique. Le dossier est transmis à la Direction du CEDoc.`,
        });

        // Notify CEDoc Director
        addAppNotification({
          destinataireRole: 'directeur',
          candidatureId,
          type: 'avis_scientifique',
          titre: `Avis scientifique reçu (${avis})`,
          message: `${auteurNom} a émis un avis ${avis} pour le candidat ${targetCand.candidatNom} ${targetCand.candidatPrenom}. En attente de votre décision.`,
        });
      }

      recordSystemLog(
        'AVIS_SCIENTIFIQUE_EMIS',
        `Avis ${avis} émis pour ${candidatureId} par ${auteurNom}.`,
        `${auteurNom} (directeur_these)`
      );
    }

    addToast(
      avis === 'favorable' ? 'success' : 'warning',
      'Avis scientifique enregistré',
      `Dossier ${candidatureId} passé en ${nextStatus}`
    );
  };

  // 5. Director Decision (CEDoc Director) - Strict business rules enforcement
  const recordDirectorDecision = (
    candidatureId: string,
    decision: 'admis' | 'valide' | 'rejete',
    auteurNom: string,
    motifOuCommentaire?: string
  ): boolean => {
    const timestamp = new Date().toISOString().replace('T', ' ').substring(0, 16);
    const target = candidatures.find((c) => c.id === candidatureId);
    if (!target) return false;

    // Strict business rule enforcement:
    // A Director cannot approve admission or validate a candidature if mandatory prerequisites are missing
    if (decision === 'admis' || decision === 'valide') {
      const report = evaluateCompleteness(target);
      if (!report.isReadyForDirectorDecision) {
        const primaryReason =
          report.blockersForDirector[0] ||
          'L’avis scientifique du Directeur de Thèse est obligatoire et doit être formellement validé et daté.';

        addToast(
          'error',
          'Décision d’admission bloquée',
          primaryReason
        );

        recordSystemLog(
          'DECISION_CEDOC_BLOQUEE_INCOMPLETE',
          `Tentative de validation bloquée pour ${candidatureId} : ${report.blockersForDirector.join(' ; ')}.`,
          `${auteurNom} (directeur)`
        );

        return false;
      }
    }

    const nextStatut: ApplicationStatus = decision === 'rejete' ? 'rejete' : 'admis';

    let targetCand: Candidature | undefined;

    setCandidatures((prev) =>
      prev.map((cand) => {
        if (cand.id !== candidatureId) return cand;

        const updatedProjet: typeof cand.projetThese = {
          ...cand.projetThese,
          decisionDirection: {
            decision: nextStatut === 'admis' ? 'admis' : 'rejete',
            dateDecision: timestamp,
            nomDirecteurCedoc: auteurNom,
            motifOuCommentaire:
              motifOuCommentaire ||
              (nextStatut === 'admis'
                ? 'Admission formelle au cycle doctoral prononcée par la Direction du CEDoc suite à l’avis scientifique très favorable. Dossier transmis pour confirmation finale d’inscription.'
                : 'Candidature doctorale non retenue par la Direction du CEDoc.'),
            numeroInscriptionDoctorale: cand.projetThese.decisionDirection?.numeroInscriptionDoctorale,
          },
        };

        const newAudit: AuditLog = {
          id: 'aud_' + Date.now(),
          candidatureId,
          date: timestamp,
          auteurNom,
          auteurRole: 'directeur',
          action:
            nextStatut === 'admis'
              ? 'Décision d’admission au doctorat prononcée par la Direction du CEDoc'
              : 'Rejet officiel de la candidature par la Direction du CEDoc',
          details:
            motifOuCommentaire ||
            (nextStatut === 'admis'
              ? 'Admission validée par le CEDoc suite à l’avis scientifique favorable. En attente de délivrance du numéro d’immatriculation officiel.'
              : 'Candidature non retenue.'),
          statutPrecedent: cand.statut,
          statutNouveau: nextStatut,
        };

        const res: Candidature = {
          ...cand,
          statut: nextStatut,
          motifDecision: motifOuCommentaire,
          projetThese: updatedProjet,
          dateDerniereModification: timestamp,
          auditTrail: [newAudit, ...cand.auditTrail],
        };
        targetCand = res;
        return res;
      })
    );

    if (targetCand) {
      if (useFirebaseMode && isFirebaseConfigured) {
        auth.currentUser?.getIdToken().then(token => {
          if (token) recordDirectorDecisionViaApi(candidatureId, nextStatut === 'admis' ? 'admis' : 'rejete', motifOuCommentaire || '', token).catch(console.warn);
        });
      }

      if (nextStatut === 'admis') {
        addAppNotification({
          destinataireRole: 'candidat',
          destinataireId: targetCand.candidatId,
          candidatureId,
          type: 'decision_direction',
          titre: 'Admission au Doctorat prononcée !',
          message: `Félicitations ! La Direction du CEDoc a prononcé votre admission en doctorat. L’immatriculation administrative finale est en cours de traitement.`,
        });

        addAppNotification({
          destinataireRole: 'directeur_these',
          destinataireId: targetCand.projetThese.directeurTheseId,
          candidatureId,
          type: 'decision_direction',
          titre: 'Doctorant Admis au CEDoc',
          message: `La Direction du CEDoc a validé l’admission de votre doctorant pressenti ${targetCand.candidatNom} ${targetCand.candidatPrenom}.`,
        });

        addAppNotification({
          destinataireRole: 'administrateur',
          candidatureId,
          type: 'decision_direction',
          titre: 'Candidat admis : Immatriculation à délivrer',
          message: `Dossier ${candidatureId} admis par le CEDoc. Procédez à la confirmation de l’inscription administrative finale.`,
        });

        recordSystemLog(
          'DECISION_CEDOC_ADMISSION',
          `Admission prononcée pour ${candidatureId} par ${auteurNom}.`,
          `${auteurNom} (directeur)`
        );

        addToast(
          'success',
          'Admission prononcée par le CEDoc',
          `Dossier ${candidatureId} admis au cycle doctoral.`
        );
      } else {
        addAppNotification({
          destinataireRole: 'candidat',
          destinataireId: targetCand.candidatId,
          candidatureId,
          type: 'decision_direction',
          titre: 'Décision officielle de la Direction du CEDoc',
          message: `Votre dossier n'a pas été retenu : "${motifOuCommentaire || 'Candidature non retenue'}".`,
        });

        addAppNotification({
          destinataireRole: 'directeur_these',
          destinataireId: targetCand.projetThese.directeurTheseId,
          candidatureId,
          type: 'decision_direction',
          titre: 'Candidature doctorale non retenue',
          message: `La Direction du CEDoc n'a pas retenu la candidature de ${targetCand.candidatNom} ${targetCand.candidatPrenom}.`,
        });

        recordSystemLog(
          'DECISION_CEDOC_REJET',
          `Rejet prononcé pour ${candidatureId} par ${auteurNom}.`,
          `${auteurNom} (directeur)`
        );

        addToast('error', 'Rejet enregistré', `Dossier ${candidatureId}`);
      }
    }

    return true;
  };

  // 5b. Confirm Final Enrollment (Administrative confirmation & Registration number issuance)
  const confirmFinalEnrollment = (
    candidatureId: string,
    auteurNom: string,
    customNum?: string
  ): boolean => {
    const target = candidatures.find((c) => c.id === candidatureId);
    if (!target) return false;

    // Must be admitted by Director (or already in valid flow)
    if (target.statut !== 'admis' && target.statut !== 'decision_direction' && target.statut !== 'valide') {
      addToast(
        'error',
        'Action non autorisée',
        'L’inscription finale ne peut être confirmée que pour un candidat formellement admis par la Direction du CEDoc.'
      );
      return false;
    }

    const timestamp = new Date().toISOString().replace('T', ' ').substring(0, 16);
    const officialNum =
      customNum ||
      target.projetThese.decisionDirection?.numeroInscriptionDoctorale ||
      `DOC-STI-USMBA-2026-${Math.floor(1000 + Math.random() * 9000)}`;

    let targetCand: Candidature | undefined;

    setCandidatures((prev) =>
      prev.map((cand) => {
        if (cand.id !== candidatureId) return cand;

        const updatedProjet = {
          ...cand.projetThese,
          decisionDirection: {
            ...cand.projetThese.decisionDirection,
            decision: 'valide' as const,
            dateDecision: cand.projetThese.decisionDirection?.dateDecision || timestamp,
            nomDirecteurCedoc: cand.projetThese.decisionDirection?.nomDirecteurCedoc || 'Direction CEDoc',
            numeroInscriptionDoctorale: officialNum,
          },
        };

        const newAudit: AuditLog = {
          id: 'aud_' + Date.now(),
          candidatureId,
          date: timestamp,
          auteurNom,
          auteurRole: 'administrateur',
          action: 'Confirmation administrative finale & Délivrance de l’immatriculation doctorale',
          details: `Numéro officiel d’immatriculation doctorale attribué : ${officialNum}. Dossier d’inscription clos et conforme.`,
          statutPrecedent: cand.statut,
          statutNouveau: 'valide',
        };

        const res: Candidature = {
          ...cand,
          statut: 'valide',
          projetThese: updatedProjet,
          dateDerniereModification: timestamp,
          auditTrail: [newAudit, ...cand.auditTrail],
        };
        targetCand = res;
        return res;
      })
    );

    if (targetCand) {
      if (useFirebaseMode && isFirebaseConfigured) {
        auth.currentUser?.getIdToken().then(token => {
          if (token) confirmFinalEnrollmentViaApi(candidatureId, officialNum, token).catch(console.warn);
        });
      }

      addAppNotification({
        destinataireRole: 'candidat',
        destinataireId: targetCand.candidatId,
        candidatureId,
        type: 'admission_finale',
        titre: 'Félicitations ! Inscription doctorale officialisée',
        message: `Votre inscription en Doctorat est définitivement finalisée. N° d’immatriculation officiel : ${officialNum}.`,
      });

      addAppNotification({
        destinataireRole: 'directeur_these',
        destinataireId: targetCand.projetThese.directeurTheseId,
        candidatureId,
        type: 'admission_finale',
        titre: 'Immatriculation doctorale délivrée',
        message: `Votre doctorant ${targetCand.candidatNom} ${targetCand.candidatPrenom} est officiellement immatriculé sous le N° ${officialNum}.`,
      });

      recordSystemLog(
        'INSCRIPTION_DOCTORALE_FINALISEE',
        `Inscription doctorale finalisée pour ${candidatureId} avec immatriculation ${officialNum}.`,
        `${auteurNom} (administrateur)`
      );

      addToast(
        'success',
        'Inscription doctorale officialisée',
        `Numéro officiel attribué : ${officialNum}`
      );
    }

    return true;
  };

  // 5c. Complete Candidate Enrollment Formalities (Step 5 in official workflow)
  const completeCandidateFormalites = (candidatureId: string, auteurNom: string) => {
    const timestamp = new Date().toISOString().replace('T', ' ').substring(0, 16);
    let targetCand: Candidature | undefined;

    setCandidatures((prev) =>
      prev.map((cand) => {
        if (cand.id !== candidatureId) return cand;

        const newAudit: AuditLog = {
          id: 'aud_' + Date.now(),
          candidatureId,
          date: timestamp,
          auteurNom,
          auteurRole: 'candidat',
          action: 'Étape 5 : Formalités d’inscription doctorale complétées par le candidat',
          details: 'Charte des thèses de l’USMBA signée numériquement, engagement déontologique et attestation validés.',
          statutPrecedent: cand.statut,
          statutNouveau: cand.statut,
        };

        const res: Candidature = {
          ...cand,
          formalitesInscription: {
            charteTheseSignee: true,
            engagementEthiqueSigne: true,
            attestationAssuranceFournie: true,
            dateValidationFormalites: timestamp,
          },
          dateDerniereModification: timestamp,
          auditTrail: [newAudit, ...cand.auditTrail],
        };
        targetCand = res;
        return res;
      })
    );

    if (targetCand) {
      if (useFirebaseMode && isFirebaseConfigured) {
        auth.currentUser?.getIdToken().then(token => {
          if (token) completeCandidateFormalitiesViaApi(candidatureId, true, true, true, token).catch(console.warn);
        });
      }

      addAppNotification({
        destinataireRole: 'administrateur',
        candidatureId,
        type: 'admission_finale',
        titre: 'Formalités d’inscription complétées (Étape 5)',
        message: `${auteurNom} a complété les formalités post-admission. Le dossier est prêt pour l’inscription définitive et l’immatriculation (Étape 6).`,
      });

      recordSystemLog(
        'FORMALITES_INSCRIPTION_VALIDEES',
        `Formalités d’inscription validées pour ${candidatureId} par ${auteurNom}.`,
        `${auteurNom} (candidat)`
      );

      addToast(
        'success',
        'Formalités d’inscription validées',
        'Charte des thèses signée et engagements validés. Transmission à l’Administration.'
      );
    }
  };

  // 6. Request Corrections (Admin or Thesis Supervisor)
  const requestCorrection = (
    id: string,
    motif: string,
    champs: string[],
    auteurNom: string,
    auteurRole: UserRole,
    typeCorrection: 'administrative' | 'scientifique'
  ) => {
    const timestamp = new Date().toISOString().replace('T', ' ').substring(0, 16);

    let targetCand: Candidature | undefined;

    setCandidatures((prev) =>
      prev.map((cand) => {
        if (cand.id !== id) return cand;

        const newCorrection: CorrectionRequest = {
          id: 'corr_' + Date.now(),
          date: timestamp,
          auteurNom,
          auteurRole,
          typeCorrection,
          motif,
          champsConcernes: champs,
          resolu: false,
        };

        const newAudit: AuditLog = {
          id: 'aud_' + Date.now(),
          candidatureId: id,
          date: timestamp,
          auteurNom,
          auteurRole,
          action: `Demande de correction ${typeCorrection}`,
          details: motif,
          statutPrecedent: cand.statut,
          statutNouveau: 'correction_demandee',
        };

        const res: Candidature = {
          ...cand,
          statut: 'correction_demandee',
          motifDecision: motif,
          dateDerniereModification: timestamp,
          corrections: [newCorrection, ...cand.corrections],
          auditTrail: [newAudit, ...cand.auditTrail],
        };
        targetCand = res;
        return res;
      })
    );

    if (targetCand) {
      addAppNotification({
        destinataireRole: 'candidat',
        destinataireId: targetCand.candidatId,
        candidatureId: id,
        type: 'correction',
        titre: `Correction ${typeCorrection} requise sur votre dossier`,
        message: `${auteurNom} vous a notifié : "${motif}". Veuillez fournir les compléments requis.`,
      });

      recordSystemLog(
        'CORRECTION_DEMANDEE',
        `Correction demandée pour ${id} par ${auteurNom} (${typeCorrection}).`,
        `${auteurNom} (${auteurRole})`
      );
    }

    addToast('warning', 'Demande de correction transmise', `Notification envoyée au candidat pour ${id}`);
  };

  // 7. Resolve Correction (Candidate action)
  const resolveCorrection = (
    candidatureId: string,
    reponseCandidat: string,
    nouvellesPieces?: Justificatif[]
  ) => {
    const timestamp = new Date().toISOString().replace('T', ' ').substring(0, 16);

    let targetCand: Candidature | undefined;

    setCandidatures((prev) =>
      prev.map((cand) => {
        if (cand.id !== candidatureId) return cand;

        const lastCorrection = cand.corrections[0];
        const updatedCorrections = cand.corrections.map((c, i) =>
          i === 0
            ? { ...c, resolu: true, reponseCandidat, dateReponse: timestamp }
            : c
        );

        let updatedDocs = cand.justificatifs;
        if (nouvellesPieces && nouvellesPieces.length > 0) {
          updatedDocs = cand.justificatifs.map((doc) => {
            const remplace = nouvellesPieces.find((p) => p.code === doc.code);
            return remplace ? remplace : doc;
          });
        }

        // Return to the reviewer that requested it
        const returnStatus: ApplicationStatus =
          lastCorrection?.typeCorrection === 'scientifique'
            ? 'evaluation_scientifique'
            : 'verification_administrative';

        const newAudit: AuditLog = {
          id: 'aud_' + Date.now(),
          candidatureId,
          date: timestamp,
          auteurNom: `${cand.candidatPrenom} ${cand.candidatNom}`,
          auteurRole: 'candidat',
          action: 'Réponse à la demande de correction et ré-expédition',
          details: reponseCandidat,
          statutPrecedent: 'correction_demandee',
          statutNouveau: returnStatus,
        };

        const res: Candidature = {
          ...cand,
          statut: returnStatus,
          dateDerniereModification: timestamp,
          corrections: updatedCorrections,
          justificatifs: updatedDocs,
          auditTrail: [newAudit, ...cand.auditTrail],
        };
        targetCand = res;
        return res;
      })
    );

    if (targetCand) {
      addAppNotification({
        destinataireRole: 'directeur_these',
        destinataireId: targetCand.projetThese.directeurTheseId,
        candidatureId,
        type: 'correction',
        titre: 'Corrections transmises par le candidat',
        message: `${targetCand.candidatNom} ${targetCand.candidatPrenom} a répondu à votre demande de correction : "${reponseCandidat.substring(0, 50)}...".`,
      });

      addAppNotification({
        destinataireRole: 'candidat',
        destinataireId: targetCand.candidatId,
        candidatureId,
        type: 'correction',
        titre: 'Dossier ré-expédié avec succès',
        message: 'Vos corrections ont été transmises. Votre dossier est réintégré dans le circuit d’évaluation.',
      });

      recordSystemLog(
        'CORRECTION_RESOLUE',
        `Dossier ${candidatureId} renvoyé avec corrections par le candidat.`,
        `${targetCand.candidatNom} ${targetCand.candidatPrenom} (candidat)`
      );
    }

    addToast('success', 'Corrections transmises', 'Votre dossier est de nouveau en cours d’évaluation.');
  };

  const updateJustificatifStatut = (
    candidatureId: string,
    justificatifId: string,
    nouveauStatut: Justificatif['statut'],
    motifRejet?: string
  ) => {
    setCandidatures((prev) =>
      prev.map((cand) => {
        if (cand.id !== candidatureId) return cand;

        const updatedDocs = cand.justificatifs.map((doc) =>
          doc.id === justificatifId
            ? { ...doc, statut: nouveauStatut, motifRejet }
            : doc
        );

        return {
          ...cand,
          justificatifs: updatedDocs,
        };
      })
    );

    addToast(
      nouveauStatut === 'conforme' ? 'success' : 'warning',
      `Pièce marquée comme ${nouveauStatut === 'conforme' ? 'conforme' : 'non-conforme'}`
    );
  };

  const createCampagne = (campagneData: Omit<Campagne, 'id'>) => {
    const newId = 'camp_' + Date.now();
    const newCampagne: Campagne = {
      ...campagneData,
      id: newId,
    };
    setCampagnes((prev) => [newCampagne, ...prev]);
    recordSystemLog('CAMPAGNE_CREATE', `Création de la campagne doctorale ${campagneData.code}.`, 'Admin');
    addToast('success', 'Nouvelle campagne doctorale créée', campagneData.titre);
  };

  const toggleCampagneStatut = (campagneId: string) => {
    setCampagnes((prev) =>
      prev.map((camp) => {
        if (camp.id !== campagneId) return camp;
        const nextStatut = camp.statut === 'ouverte' ? 'fermee' : 'ouverte';
        return { ...camp, statut: nextStatut };
      })
    );
    addToast('info', 'Statut de campagne modifié');
  };

  const resetAllDemoData = () => {
    localStorage.removeItem('gcd_candidatures_v2');
    localStorage.removeItem('gcd_campagnes_v2');
    localStorage.removeItem('gcd_notifications_v2');
    setCandidatures(INITIAL_CANDIDATURES);
    setCampagnes(INITIAL_CAMPAIGNS);
    setNotifications(INITIAL_NOTIFICATIONS);
    setSystemAuditLogs(SYSTEM_AUDIT_LOGS);
    addToast('info', 'Données de démonstration réinitialisées');
  };

  return (
    <ApplicationContext.Provider
      value={{
        candidatures,
        campagnes,
        notifications,
        institutionalRequests,
        systemAuditLogs,
        toasts,
        unreadNotificationCount,
        addToast,
        removeToast,
        markNotificationAsRead,
        markAllNotificationsAsRead,
        submitInstitutionalRequest,
        processInstitutionalRequest,
        createCandidature,
        updateCandidature,
        submitCandidature,
        validateAdministrativeCheck,
        submitScientificOpinion,
        recordDirectorDecision,
        confirmFinalEnrollment,
        completeCandidateFormalites,
        requestCorrection,
        resolveCorrection,
        updateJustificatifStatut,
        createCampagne,
        toggleCampagneStatut,
        resetAllDemoData,
      }}
    >
      {children}
    </ApplicationContext.Provider>
  );
};

export const useApplication = () => {
  const context = useContext(ApplicationContext);
  if (!context) {
    throw new Error('useApplication must be used within an ApplicationProvider');
  }
  return context;
};
