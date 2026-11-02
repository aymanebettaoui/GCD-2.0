/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Candidature, CompletenessCriterion, CompletenessReport, CompletenessStatus } from '../types';

/**
 * Évalue la complétude administrative, scientifique et décisionnelle d'un dossier doctoral.
 * Distingue strictement la présence matérielle des pièces, leur conformité administrative
 * et les approbations workflow.
 */
export function evaluateCompleteness(candidature: Candidature): CompletenessReport {
  const criteria: CompletenessCriterion[] = [];
  const blockersForDirector: string[] = [];
  const blockersForFinalEnrollment: string[] = [];

  // 1. Informations Personnelles & État Civil
  const hasCivilInfo = Boolean(
    candidature.cin?.trim() &&
    candidature.cne?.trim() &&
    candidature.candidatNom?.trim() &&
    candidature.candidatPrenom?.trim() &&
    candidature.candidatEmail?.trim() &&
    candidature.candidatTelephone?.trim() &&
    candidature.dateNaissance?.trim()
  );

  criteria.push({
    id: 'crit_candidat',
    category: 'candidat',
    label: 'Informations personnelles & État civil',
    description: 'Identité vérifiée (CNIE, CNE/Massar, coordonnées complètes)',
    status: hasCivilInfo ? 'complet' : 'manquant',
    bloquantPourDecisionDirection: true,
    bloquantPourInscriptionFinale: true,
    details: hasCivilInfo
      ? `CNIE ${candidature.cin} · CNE ${candidature.cne}`
      : 'Certains champs d’identité ou de contact obligatoires sont manquants.',
  });
  if (!hasCivilInfo) blockersForDirector.push('Identité ou coordonnées personnelles incomplètes.');

  // 2. Qualifications Académiques (Éligibilité Bac+5)
  const diplomeSup = candidature.parcoursAcademique?.diplomeSuperieur || '';
  const isBacPlus5Eligible =
    diplomeSup.toLowerCase().includes('master') ||
    diplomeSup.toLowerCase().includes('ingénieur') ||
    diplomeSup.toLowerCase().includes('ingenieur');
  
  let acadStatus: CompletenessStatus = 'complet';
  let acadDetails = `${candidature.parcoursAcademique.diplomeSuperieur} (${candidature.parcoursAcademique.moyenneSup}/20)`;
  if (!diplomeSup) {
    acadStatus = 'manquant';
    acadDetails = 'Aucun diplôme supérieur renseigné.';
    blockersForDirector.push('Diplôme d’accès au doctorat non renseigné.');
  } else if (!isBacPlus5Eligible) {
    acadStatus = 'invalide';
    acadDetails = `Diplôme non éligible au cycle doctoral (${diplomeSup} — Bac+5 requis).`;
    blockersForDirector.push('Diplôme non conforme aux prérequis du cycle doctoral (Master ou Ingénieur d’État requis).');
  }

  criteria.push({
    id: 'crit_academique',
    category: 'academique',
    label: 'Qualifications académiques (Cursus Bac+5)',
    description: 'Diplôme d’accès éligible (Master de Recherche ou Diplôme d’Ingénieur d’État)',
    status: acadStatus,
    bloquantPourDecisionDirection: true,
    bloquantPourInscriptionFinale: true,
    details: acadDetails,
  });

  // 3. Projet Doctoral & Laboratoire
  const sujet = candidature.projetThese?.sujet?.trim() || '';
  const resume = candidature.projetThese?.resumeProjet?.trim() || '';
  const labo = candidature.projetThese?.laboratoireAccueil?.trim() || '';
  const encadrant = candidature.projetThese?.directeurTheseNom?.trim() || '';
  const isProjetComplet = sujet.length >= 10 && resume.length >= 20 && labo.length > 0 && encadrant.length > 0;

  criteria.push({
    id: 'crit_projet',
    category: 'projet',
    label: 'Projet doctoral & Laboratoire d’accueil',
    description: 'Thématique de recherche, résumé scientifique, laboratoire et encadrant référent',
    status: isProjetComplet ? 'complet' : 'manquant',
    bloquantPourDecisionDirection: true,
    bloquantPourInscriptionFinale: true,
    details: isProjetComplet
      ? `Encadrant : ${encadrant} · ${labo}`
      : 'Projet de thèse incomplet (sujet ou laboratoire non spécifié).',
  });
  if (!isProjetComplet) blockersForDirector.push('Projet doctoral ou laboratoire d’accueil incomplet.');

  // 4. Pièces Justificatives Obligatoires
  const docs = candidature.justificatifs || [];
  const cinDoc = docs.find((d) => d.code === 'cin');
  const dipDoc = docs.find((d) => d.code === 'master_diplome');
  const projDoc = docs.find((d) => d.code === 'projet_these');

  const hasAllMandatoryDocs = Boolean(cinDoc && dipDoc && projDoc);
  const anyDocInvalid = docs.some((d) => d.statut === 'non_conforme');
  const anyDocPending = docs.some((d) => d.statut === 'en_attente');
  const allMandatoryConforme = hasAllMandatoryDocs && cinDoc?.statut === 'conforme' && dipDoc?.statut === 'conforme' && projDoc?.statut === 'conforme';

  let docsStatus: CompletenessStatus = 'complet';
  let docsDetails = 'Toutes les pièces obligatoires sont déposées et déclarées conformes.';
  if (!hasAllMandatoryDocs) {
    docsStatus = 'manquant';
    docsDetails = 'Pièces obligatoires manquantes (CNIE, diplôme ou projet de recherche).';
    blockersForDirector.push('Pièces justificatives obligatoires manquantes.');
  } else if (anyDocInvalid) {
    docsStatus = 'invalide';
    docsDetails = 'Une ou plusieurs pièces ont été déclarées non conformes.';
    blockersForDirector.push('Au moins une pièce justificative a été rejetée lors du contrôle.');
  } else if (anyDocPending || !allMandatoryConforme) {
    docsStatus = 'en_attente';
    docsDetails = 'Pièces déposées, vérification de conformité en attente.';
    blockersForDirector.push('Vérification administrative des pièces justificatives non finalisée.');
  }

  criteria.push({
    id: 'crit_justificatifs',
    category: 'justificatifs',
    label: 'Pièces justificatives obligatoires',
    description: 'Contrôle matériel des justificatifs (CNIE, Diplôme certifié, Projet détaillé)',
    status: docsStatus,
    bloquantPourDecisionDirection: true,
    bloquantPourInscriptionFinale: true,
    details: docsDetails,
  });

  // 5. Instruction Administrative
  let adminStatus: CompletenessStatus = 'en_attente';
  let adminDetails = 'Instruction administrative en cours.';
  if (candidature.statut === 'brouillon') {
    adminStatus = 'non_applicable';
    adminDetails = 'Dossier en cours d’élaboration par le candidat (non soumis).';
    blockersForDirector.push('Le dossier n’a pas encore été officiellement soumis par le candidat.');
  } else if (candidature.statut === 'soumis') {
    adminStatus = 'en_attente';
    adminDetails = 'Dossier soumis, en attente de validation administrative.';
    blockersForDirector.push('Instruction administrative préalable non encore effectuée.');
  } else if (candidature.statut === 'rejete' && !candidature.projetThese.avisDirecteurThese?.dateAvis) {
    adminStatus = 'invalide';
    adminDetails = 'Candidature rejetée lors du contrôle administratif.';
    blockersForDirector.push('Candidature rejetée administrativement.');
  } else {
    adminStatus = 'complet';
    adminDetails = 'Conformité administrative validée par le Pôle Doctoral.';
  }

  criteria.push({
    id: 'crit_admin',
    category: 'admin',
    label: 'Instruction administrative (Pôle Doctoral)',
    description: 'Vérification de l’éligibilité institutionnelle et transmission à l’encadrant',
    status: adminStatus,
    bloquantPourDecisionDirection: true,
    bloquantPourInscriptionFinale: true,
    details: adminDetails,
  });

  // 6. Avis Scientifique du Directeur de Thèse
  const avisObj = candidature.projetThese?.avisDirecteurThese;
  let sciStatus: CompletenessStatus = 'en_attente';
  let sciDetails = 'En attente de l’avis scientifique formel de l’encadrant.';

  if (!avisObj || avisObj.avis === 'en_attente' || !avisObj.dateAvis) {
    sciStatus = 'en_attente';
    sciDetails = avisObj?.commentaires
      ? `Avis toujours en attente formelle (Note préliminaire présente : "${avisObj.commentaires.substring(0, 50)}...", mais aucun avis officiel daté n’a été signé).`
      : 'Le directeur de thèse n’a pas encore consigné son avis scientifique officiel.';
    blockersForDirector.push('Avis scientifique du Directeur de Thèse obligatoire non encore émis ou non daté.');
  } else if (avisObj.avis === 'favorable_reserve') {
    const hasUnresolvedCorrection = candidature.corrections?.some((c) => !c.resolu);
    sciStatus = hasUnresolvedCorrection ? 'en_attente' : 'complet';
    sciDetails = hasUnresolvedCorrection
      ? 'Avis favorable sous réserve : des compléments scientifiques ont été demandés au candidat.'
      : 'Avis favorable sous réserve : compléments fournis et intégrés.';
    if (hasUnresolvedCorrection) {
      blockersForDirector.push('Avis favorable sous réserve : des corrections scientifiques sont en attente de résolution.');
    }
  } else if (avisObj.avis === 'defavorable') {
    sciStatus = 'invalide';
    sciDetails = `Avis défavorable émis par Pr. ${avisObj.nomDirecteur} le ${avisObj.dateAvis}.`;
    blockersForDirector.push('Avis scientifique défavorable émis par le Directeur de Thèse.');
  } else if (avisObj.avis === 'favorable') {
    sciStatus = 'complet';
    sciDetails = `Avis très favorable émis par Pr. ${avisObj.nomDirecteur} le ${avisObj.dateAvis}. Capacité d’encadrement confirmée.`;
  }

  criteria.push({
    id: 'crit_scientifique',
    category: 'scientifique',
    label: 'Avis scientifique du Directeur de Thèse',
    description: 'Évaluation académique formelle, datée et signée par l’enseignant-chercheur habilité',
    status: sciStatus,
    bloquantPourDecisionDirection: true,
    bloquantPourInscriptionFinale: true,
    details: sciDetails,
  });

  // 7. Décision Direction CEDoc (Admission au Doctorat)
  const decDirection = candidature.projetThese?.decisionDirection;
  let dirStatus: CompletenessStatus = 'en_attente';
  let dirDetails = 'En attente d’arbitrage par la Direction du CEDoc.';

  if (candidature.statut === 'admis' || candidature.statut === 'valide' || decDirection?.decision === 'admis' || decDirection?.decision === 'valide') {
    dirStatus = 'complet';
    dirDetails = `Admission prononcée par ${decDirection?.nomDirecteurCedoc || 'la Direction du CEDoc'} le ${decDirection?.dateDecision || 'récemment'}.`;
  } else if (candidature.statut === 'rejete') {
    dirStatus = 'invalide';
    dirDetails = `Candidature non retenue par la Direction du CEDoc. Motif : ${candidature.motifDecision || 'Décision de rejet'}.`;
    blockersForFinalEnrollment.push('Candidature rejetée par le CEDoc.');
  } else {
    dirStatus = 'en_attente';
    dirDetails = blockersForDirector.length > 0
      ? `Non prêt pour arbitrage (${blockersForDirector.length} prérequis insatisfait(s)).`
      : 'Tous les prérequis sont réunis. Prêt pour la décision d’admission.';
    blockersForFinalEnrollment.push('L’admission doit être prononcée par la Direction du CEDoc avant l’inscription finale.');
  }

  criteria.push({
    id: 'crit_direction',
    category: 'direction',
    label: 'Décision d’admission de la Direction du CEDoc',
    description: 'Validation institutionnelle d’admission au Centre d’Études Doctorales',
    status: dirStatus,
    bloquantPourDecisionDirection: false,
    bloquantPourInscriptionFinale: true,
    details: dirDetails,
  });

  // 8. Inscription Finale & Immatriculation Doctorale
  let inscStatus: CompletenessStatus = 'en_attente';
  let inscDetails = 'En attente de confirmation administrative et délivrance de l’immatriculation.';

  if (candidature.statut === 'valide' && decDirection?.numeroInscriptionDoctorale) {
    inscStatus = 'complet';
    inscDetails = `Immatriculation officielle : ${decDirection.numeroInscriptionDoctorale}`;
  } else if (candidature.statut === 'admis') {
    inscStatus = 'en_attente';
    inscDetails = 'Candidat admis. L’immatriculation administrative finale peut être validée par le Pôle.';
  } else if (candidature.statut === 'rejete') {
    inscStatus = 'invalide';
    inscDetails = 'Inscription non autorisée (dossier rejeté).';
  } else {
    inscStatus = 'en_attente';
    inscDetails = 'Étapes préalables non franchies.';
  }

  criteria.push({
    id: 'crit_inscription',
    category: 'inscription',
    label: 'Inscription administrative finale & Immatriculation',
    description: 'Génération du numéro d’étudiant chercheur et délivrance de l’attestation',
    status: inscStatus,
    bloquantPourDecisionDirection: false,
    bloquantPourInscriptionFinale: false,
    details: inscDetails,
  });

  // Calculations
  const applicableCriteria = criteria.filter((c) => c.status !== 'non_applicable');
  const satisfiedCriteria = applicableCriteria.filter((c) => c.status === 'complet');
  const percentage = applicableCriteria.length > 0
    ? Math.round((satisfiedCriteria.length / applicableCriteria.length) * 100)
    : 0;

  const isReadyForAdministrativeCheck =
    candidature.statut === 'soumis' && hasCivilInfo && hasAllMandatoryDocs;

  const isReadyForScientificReview =
    adminStatus === 'complet' && isProjetComplet;

  const isReadyForDirectorDecision =
    blockersForDirector.length === 0 &&
    adminStatus === 'complet' &&
    sciStatus === 'complet';

  const isReadyForFinalEnrollment =
    blockersForFinalEnrollment.length === 0 &&
    (candidature.statut === 'admis' || dirStatus === 'complet');

  return {
    candidatureId: candidature.id,
    criteria,
    totalApplicable: applicableCriteria.length,
    totalSatisfied: satisfiedCriteria.length,
    percentage,
    isReadyForAdministrativeCheck,
    isReadyForScientificReview,
    isReadyForDirectorDecision,
    isReadyForFinalEnrollment,
    blockersForDirector,
    blockersForFinalEnrollment,
  };
}
