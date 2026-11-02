/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type UserRole = 'candidat' | 'directeur_these' | 'directeur' | 'administrateur';

export interface User {
  id: string;
  email: string;
  nom: string;
  prenom: string;
  role: UserRole;
  telephone?: string;
  cin?: string;
  cne?: string;
  departement?: string; // ex: Laboratoire LISI, Direction CEDoc
  cedocRattachement?: string;
  specialite?: string;
  avatarUrl?: string;
}

export interface InstitutionalAccessRequest {
  id: string;
  dateDemande: string;
  nom: string;
  prenom: string;
  emailProfessionnel: string;
  roleSollicite: 'directeur_these' | 'directeur' | 'administrateur';
  etablissementOuUniversite: string;
  laboratoireOuCedoc?: string;
  specialiteOuFonction?: string;
  identifiantProfessionnel?: string;
  departementOuService?: string;
  perimetreAccesSollicite?: string;
  statut: 'en_attente' | 'approuve' | 'rejete';
  dateTraitement?: string;
  traitePar?: string;
  motifOuNote?: string;
}

export type ApplicationStatus =
  | 'brouillon'
  | 'soumis'
  | 'verification_administrative'
  | 'evaluation_scientifique'
  | 'correction_demandee'
  | 'decision_direction'
  | 'admis'
  | 'valide'
  | 'rejete';

export interface AuditLog {
  id: string;
  candidatureId?: string;
  date: string;
  auteurNom: string;
  auteurRole: UserRole | 'systeme';
  action: string;
  details?: string;
  statutPrecedent?: ApplicationStatus;
  statutNouveau?: ApplicationStatus;
}

export interface CorrectionRequest {
  id: string;
  date: string;
  auteurNom: string;
  auteurRole: UserRole;
  motif: string;
  typeCorrection: 'administrative' | 'scientifique';
  champsConcernes: string[];
  resolu: boolean;
  reponseCandidat?: string;
  dateReponse?: string;
}

export interface Justificatif {
  id: string;
  label: string;
  code: 'cin' | 'bac' | 'master_diplome' | 'releve_notes' | 'photo' | 'projet_these' | 'cv';
  nomFichier: string;
  taille: string;
  dateUpload: string;
  statut: 'en_attente' | 'conforme' | 'non_conforme' | 'non_fourni';
  motifRejet?: string;
  ocrExtrait?: {
    cinDetecte?: string;
    nomDetecte?: string;
    prenomDetecte?: string;
    dateNaissanceDetecte?: string;
    fiabiliteScore?: number;
  };
}

export interface FiliereOption {
  id: string;
  intitule: string;
  sigle: string;
  description: string;
  places: number;
}

export interface Campagne {
  id: string;
  code: string;
  titre: string;
  session: string;
  etablissement: string;
  cedoc: string;
  filieres: FiliereOption[];
  dateOuverture: string;
  dateFermeture: string;
  statut: 'ouverte' | 'a_venir' | 'fermee';
  description: string;
  placesDisponibles: number;
  conditions: {
    noteMinimale: number;
    ageMax: number;
    seriesBacAutorisees: string[];
    diplomesRequis: string[];
  };
}

export interface AcademicRecord {
  typeBac: string;
  serieBac: string;
  anneeBac: number;
  moyenneBac: number;
  mentionBac: string;
  etablissementOrigine: string;
  villeOrigine: string;
  diplomeSuperieur: string; // Ex: Master de Recherche en Informatique, Diplôme d'Ingénieur d'État
  specialiteSup: string;
  anneeObtentionSup: number;
  moyenneSup: number;
  intitulePfe?: string;
  statutVerificationDiplome: 'verification_manuelle' | 'verifie_officiel';
}

export interface AvisDirecteurThese {
  avis: 'favorable' | 'favorable_reserve' | 'defavorable' | 'en_attente';
  dateAvis?: string;
  nomDirecteur: string;
  laboratoire: string;
  commentaires?: string;
  capaciteEncadrementValidee: boolean;
}

export interface DecisionDirection {
  decision: 'admis' | 'valide' | 'rejete' | 'en_attente';
  dateDecision?: string;
  nomDirecteurCedoc: string;
  motifOuCommentaire?: string;
  numeroInscriptionDoctorale?: string;
}

export interface ProjetThese {
  sujet: string;
  laboratoireAccueil: string;
  directeurTheseNom: string;
  directeurTheseId: string;
  cedocRattachement: string;
  resumeProjet: string;
  motsCles: string[];
  avisDirecteurThese?: AvisDirecteurThese;
  decisionDirection?: DecisionDirection;
}

export interface FormalitesInscription {
  charteTheseSignee: boolean;
  engagementEthiqueSigne: boolean;
  attestationAssuranceFournie: boolean;
  dateValidationFormalites?: string;
}

export interface Candidature {
  id: string;
  formalitesInscription?: FormalitesInscription;
  candidatId: string;
  candidatNom: string;
  candidatPrenom: string;
  candidatEmail: string;
  candidatTelephone: string;
  cin: string;
  cne: string;
  dateNaissance: string;
  lieuNaissance: string;
  nationalite: string;
  genre: 'M' | 'F';
  adresse: string;
  ville: string;
  parcoursAcademique: AcademicRecord;
  projetThese: ProjetThese;
  campagneId: string;
  campagneTitre: string;
  filiereChoisieId: string;
  filiereChoisieTitre: string;
  statut: ApplicationStatus;
  dateCreation: string;
  dateDerniereModification: string;
  dateSoumission?: string;
  justificatifs: Justificatif[];
  auditTrail: AuditLog[];
  corrections: CorrectionRequest[];
  scoreDossier?: number;
  motifDecision?: string;
  observationsInternes?: string;
}

export interface AppNotification {
  id: string;
  destinataireRole: UserRole | 'all';
  destinataireId?: string; // e.g. 'usr_candidat_01'
  titre: string;
  message: string;
  date: string;
  lu: boolean;
  candidatureId?: string;
  type:
    | 'soumission'
    | 'verification_admin'
    | 'assignation_these'
    | 'avis_scientifique'
    | 'decision_direction'
    | 'correction'
    | 'admission_finale';
}

export type ViewType =
  | 'accueil'
  | 'connexion'
  | 'inscription'
  | 'acces_institutionnel'
  | 'campagnes_doctorales'
  | 'dashboard_candidat'
  | 'mes_candidatures'
  | 'nouvelle_candidature'
  | 'detail_candidature'
  | 'dashboard_directeur_these'
  | 'dashboard_directeur'
  | 'dashboard_admin'
  | 'notifications';

export type CompletenessStatus =
  | 'complet'
  | 'manquant'
  | 'en_attente'
  | 'invalide'
  | 'non_applicable';

export interface CompletenessCriterion {
  id: string;
  category:
    | 'candidat'
    | 'academique'
    | 'projet'
    | 'justificatifs'
    | 'admin'
    | 'scientifique'
    | 'direction'
    | 'inscription';
  label: string;
  description: string;
  status: CompletenessStatus;
  bloquantPourDecisionDirection: boolean;
  bloquantPourInscriptionFinale: boolean;
  details?: string;
}

export interface CompletenessReport {
  candidatureId: string;
  criteria: CompletenessCriterion[];
  totalApplicable: number;
  totalSatisfied: number;
  percentage: number;
  isReadyForAdministrativeCheck: boolean;
  isReadyForScientificReview: boolean;
  isReadyForDirectorDecision: boolean;
  isReadyForFinalEnrollment: boolean;
  blockersForDirector: string[];
  blockersForFinalEnrollment: string[];
}

