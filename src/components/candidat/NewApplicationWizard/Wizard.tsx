/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { useApplication } from '../../../context/ApplicationContext';
import { useAuth } from '../../../context/AuthContext';
import { ViewType, Justificatif, AcademicRecord, ProjetThese } from '../../../types';
import {
  ScanLine,
  CheckCircle2,
  AlertTriangle,
  ArrowRight,
  ArrowLeft,
  UploadCloud,
  FileText,
  ShieldCheck,
  Save,
  Send,
  Building,
  GraduationCap,
  Microscope,
  Sparkles,
  Check,
} from 'lucide-react';

interface WizardProps {
  initialCampagneId?: string;
  onNavigate: (view: ViewType) => void;
  onApplicationCreated: (id: string) => void;
}

export const NewApplicationWizard: React.FC<WizardProps> = ({
  initialCampagneId,
  onNavigate,
  onApplicationCreated,
}) => {
  const { campagnes, createCandidature } = useApplication();
  const { currentUser } = useAuth();

  const [currentStep, setCurrentStep] = useState<number>(1);
  const [direction, setDirection] = useState<'next' | 'prev'>('next');
  const [isDraftSavedToast, setIsDraftSavedToast] = useState(false);
  const [ocrLoading, setOcrLoading] = useState(false);
  const [ocrConfirmed, setOcrConfirmed] = useState(false);

  const STEP_CONFIG = [
    { step: 1, label: 'Identification', title: '1. Identification Officielle du Postulant', subtitle: 'Identité & CNIE' },
    { step: 2, label: 'Diplôme', title: '2. Diplôme Supérieur Requis (Bac+5)', subtitle: 'Master / Ingénieur' },
    { step: 3, label: 'Projet doctoral', title: '3. Projet de Recherche Doctoral', subtitle: 'Thèse & Encadrant' },
    { step: 4, label: 'Justificatifs', title: '4. Pièces Justificatives Obligatoires', subtitle: 'Documents du dossier' },
    { step: 5, label: 'Vérification & dépôt', title: '5. Contrôle d’Éligibilité & Dépôt', subtitle: 'Éligibilité & Validation' },
  ];

  const progressPercentage = Math.round((currentStep / 5) * 100);

  const goToStep = (targetStep: number) => {
    if (targetStep < 1 || targetStep > 5) return;
    setDirection(targetStep > currentStep ? 'next' : 'prev');
    setCurrentStep(targetStep);

    setIsDraftSavedToast(true);
    setTimeout(() => setIsDraftSavedToast(false), 2200);

    window.scrollTo({ top: 100, behavior: 'smooth' });
  };

  // Form State
  const [formData, setFormData] = useState({
    // Step 1: Identité
    nom: currentUser?.nom || 'Bettaoui',
    prenom: currentUser?.prenom || 'Aymane',
    email: currentUser?.email || 'aymane.bettaoui@usmba.ac.ma',
    telephone: currentUser?.telephone || '+212 6 61 23 45 67',
    cin: currentUser?.cin || 'CD712903',
    cne: currentUser?.cne || 'N134098231',
    dateNaissance: '2001-04-14',
    lieuNaissance: 'Fès',
    nationalite: 'Marocaine',
    genre: 'M' as 'M' | 'F',
    adresse: 'Hay Narjiss, Rue 14, Imm. 8',
    ville: 'Fès',

    // Step 2: Cursus Bac & Master / Ingénieur
    typeBac: 'Baccalauréat Marocain',
    serieBac: 'Sciences Mathématiques B',
    anneeBac: 2019,
    moyenneBac: 16.75,
    mentionBac: 'Très Bien',
    etablissementOrigine: 'Lycée Qualifiant Moulay Slimane',
    villeOrigine: 'Fès',
    diplomeSuperieur: 'Diplôme d’Ingénieur d’État en Génie Logiciel & Systèmes Distribués',
    specialiteSup: 'Systèmes Informatiques & Cloud',
    anneeObtentionSup: 2024,
    moyenneSup: 15.82,
    intitulePfe: 'Architectures d’apprentissage fédéré adaptatif pour les environnements distribués',

    // Step 3: Projet Doctoral & Encadrement
    campagneId: initialCampagneId || campagnes[0]?.id || '',
    filiereChoisieId: campagnes[0]?.filieres[0]?.id || '',
    sujetThese: 'Optimisation des Modèles de Fondations Distribués et Souveraineté Numérique dans les Environnements Edge-Cloud',
    laboratoireAccueil: 'Laboratoire d’Informatique & Systèmes Intelligents (LISI)',
    directeurTheseNom: 'Mohammed El Fassi (Pr.)',
    directeurTheseId: 'usr_dir_these_01',
    cedocRattachement: 'CEDoc Sciences & Technologies de l’Ingénieur',
    resumeProjet:
      'Ce projet de recherche doctorale a pour objet la conception de mécanismes distribués d’optimisation et d’inférence pour grands modèles de langage sur infrastructures décentralisées, garantissant une faible empreinte énergétique et la protection stricte des données personnelles conformément à la Loi 09-08 (CNDP).',
    motsCles: 'Edge Computing, Apprentissage Fédéré, LLMs, Systèmes Distribués, Confidentialité',
  });

  // Attached files
  const [uploadedFiles] = useState<Justificatif[]>([
    {
      id: 'doc_up_cin',
      label: 'Carte Nationale d’Identité Électronique (CNIE)',
      code: 'cin',
      nomFichier: 'CNIE_Scan_Certifie.pdf',
      taille: '1.2 Mo',
      dateUpload: new Date().toISOString().replace('T', ' ').substring(0, 16),
      statut: 'en_attente',
      ocrExtrait: {
        cinDetecte: 'CD712903',
        nomDetecte: 'BETTAOUI',
        prenomDetecte: 'AYMANE',
        dateNaissanceDetecte: '14/04/2001',
        fiabiliteScore: 0.98,
      },
    },
    {
      id: 'doc_up_master',
      label: 'Diplôme de Master de Recherche ou d’Ingénieur d’État',
      code: 'master_diplome',
      nomFichier: 'Diplome_Ingenieur_ENSA_Certifie.pdf',
      taille: '1.4 Mo',
      dateUpload: new Date().toISOString().replace('T', ' ').substring(0, 16),
      statut: 'en_attente',
    },
    {
      id: 'doc_up_releves',
      label: 'Relevés de notes universitaires complets (Bac+1 à Bac+5)',
      code: 'releve_notes',
      nomFichier: 'Releves_Notes_Complets_Cycle_Ingenieur.pdf',
      taille: '2.8 Mo',
      dateUpload: new Date().toISOString().replace('T', ' ').substring(0, 16),
      statut: 'en_attente',
    },
    {
      id: 'doc_up_projet',
      label: 'Projet de thèse rédigé et calendrier prévisionnel',
      code: 'projet_these',
      nomFichier: 'Projet_These_Doctorat_Bettaoui.pdf',
      taille: '2.1 Mo',
      dateUpload: new Date().toISOString().replace('T', ' ').substring(0, 16),
      statut: 'en_attente',
    },
    {
      id: 'doc_up_cv',
      label: 'Curriculum Vitae académique détaillé',
      code: 'cv',
      nomFichier: 'CV_Academique_Bettaoui.pdf',
      taille: '620 Ko',
      dateUpload: new Date().toISOString().replace('T', ' ').substring(0, 16),
      statut: 'en_attente',
    },
  ]);

  const selectedCampagne = campagnes.find((c) => c.id === formData.campagneId) || campagnes[0];
  const selectedFiliere =
    selectedCampagne?.filieres.find((f) => f.id === formData.filiereChoisieId) ||
    selectedCampagne?.filieres[0];

  // OCR Simulator
  const handleSimulateOCR = () => {
    setOcrLoading(true);
    setTimeout(() => {
      setFormData((prev) => ({
        ...prev,
        cin: 'CD712903',
        nom: 'Bettaoui',
        prenom: 'Aymane',
        dateNaissance: '2001-04-14',
        lieuNaissance: 'Fès',
        nationalite: 'Marocaine',
      }));
      setOcrLoading(false);
      setOcrConfirmed(true);
    }, 800);
  };

  // Eligibility Evaluation
  const calculateAge = (birthDateString: string) => {
    const today = new Date(2026, 8, 1);
    const birthDate = new Date(birthDateString);
    let age = today.getFullYear() - birthDate.getFullYear();
    const m = today.getMonth() - birthDate.getMonth();
    if (m < 0 || (m === 0 && today.getDate() < birthDate.getDate())) {
      age--;
    }
    return age;
  };

  const candidateAge = calculateAge(formData.dateNaissance);
  const maxAge = selectedCampagne?.conditions.ageMax || 35;
  const isAgeValid = candidateAge <= maxAge;

  const minGrade = selectedCampagne?.conditions.noteMinimale || 13.0;
  const isGradeValid = formData.moyenneSup >= minGrade;

  const hasMasterDegree =
    formData.diplomeSuperieur.toLowerCase().includes('master') ||
    formData.diplomeSuperieur.toLowerCase().includes('ingénieur') ||
    formData.diplomeSuperieur.toLowerCase().includes('ingenieur');

  const isEligible = isAgeValid && isGradeValid && hasMasterDegree;

  const handleSaveOrSubmit = (soumettre: boolean) => {
    const academic: AcademicRecord = {
      typeBac: formData.typeBac,
      serieBac: formData.serieBac,
      anneeBac: Number(formData.anneeBac),
      moyenneBac: Number(formData.moyenneBac),
      mentionBac: formData.mentionBac,
      etablissementOrigine: formData.etablissementOrigine,
      villeOrigine: formData.villeOrigine,
      diplomeSuperieur: formData.diplomeSuperieur,
      specialiteSup: formData.specialiteSup,
      anneeObtentionSup: Number(formData.anneeObtentionSup),
      moyenneSup: Number(formData.moyenneSup),
      intitulePfe: formData.intitulePfe,
      statutVerificationDiplome: 'verification_manuelle',
    };

    const projet: ProjetThese = {
      sujet: formData.sujetThese,
      laboratoireAccueil: formData.laboratoireAccueil,
      directeurTheseNom: formData.directeurTheseNom,
      directeurTheseId: formData.directeurTheseId,
      cedocRattachement: selectedCampagne?.cedoc || formData.cedocRattachement,
      resumeProjet: formData.resumeProjet,
      motsCles: formData.motsCles.split(',').map((k) => k.trim()),
    };

    const newApp = createCandidature(
      {
        candidatId: currentUser?.id || 'usr_candidat_01',
        candidatNom: formData.nom,
        candidatPrenom: formData.prenom,
        candidatEmail: formData.email,
        candidatTelephone: formData.telephone,
        cin: formData.cin,
        cne: formData.cne,
        dateNaissance: formData.dateNaissance,
        lieuNaissance: formData.lieuNaissance,
        nationalite: formData.nationalite,
        genre: formData.genre,
        adresse: formData.adresse,
        ville: formData.ville,
        parcoursAcademique: academic,
        projetThese: projet,
        campagneId: selectedCampagne?.id || '',
        campagneTitre: selectedCampagne?.titre || '',
        filiereChoisieId: selectedFiliere?.id || '',
        filiereChoisieTitre: selectedFiliere?.intitule || '',
        statut: soumettre ? 'soumis' : 'brouillon',
        justificatifs: uploadedFiles,
        scoreDossier: isEligible ? Math.round(formData.moyenneSup * 5.5) : 35,
      },
      soumettre
    );

    onApplicationCreated(newApp.id);
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8 space-y-8">
      {/* Enhanced Stepper Header */}
      <div className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 shadow-xs space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-100">
          <div>
            <div className="flex items-center gap-2 text-xs font-semibold text-blue-700 uppercase tracking-wider">
              <span className="w-2 h-2 rounded-full bg-blue-600 animate-pulse"></span>
              <span>Candidature Doctorale USMBA 2026</span>
            </div>
            <h1 className="text-xl font-bold text-slate-900 mt-0.5">
              Étape {currentStep} sur 5 : {STEP_CONFIG[currentStep - 1].label}
            </h1>
            <p className="text-xs text-slate-500">
              {STEP_CONFIG[currentStep - 1].subtitle}
            </p>
          </div>

          <div className="flex items-center gap-2.5">
            {/* Draft Auto-Saved Feedback Toast */}
            {isDraftSavedToast && (
              <div className="flex items-center gap-1.5 px-3 py-1 bg-emerald-50 text-emerald-700 text-xs font-medium rounded-full border border-emerald-200 animate-fadeIn">
                <Check className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                <span>Brouillon enregistré</span>
              </div>
            )}

            {/* Percentage Pill */}
            <div className="px-3.5 py-1.5 bg-blue-50 border border-blue-200 text-blue-800 text-xs font-bold font-mono rounded-full flex items-center gap-1.5 shrink-0 shadow-2xs">
              <Sparkles className="w-3.5 h-3.5 text-blue-600 shrink-0" />
              <span>{progressPercentage}% complété</span>
            </div>
          </div>
        </div>

        {/* Progress Bar Track */}
        <div className="space-y-1.5">
          <div className="w-full bg-slate-100 h-2.5 rounded-full overflow-hidden p-0.5 border border-slate-200/60 relative">
            <div
              className="h-full bg-gradient-to-r from-blue-600 via-indigo-600 to-blue-700 rounded-full transition-all duration-500 ease-out shadow-xs relative"
              style={{ width: `${progressPercentage}%` }}
            >
              <div className="absolute inset-0 bg-white/25 animate-pulse rounded-full"></div>
            </div>
          </div>
        </div>

        {/* Stepper Steps (Desktop & Mobile) */}
        <div className="relative pt-2">
          {/* Connecting Line between steps (Desktop) */}
          <div className="hidden md:block absolute top-6 left-[10%] right-[10%] h-0.5 bg-slate-200 z-0">
            <div
              className="h-full bg-blue-600 transition-all duration-500 ease-out"
              style={{ width: `${((currentStep - 1) / 4) * 100}%` }}
            ></div>
          </div>

          <div className="grid grid-cols-5 gap-1.5 sm:gap-2 relative z-10">
            {STEP_CONFIG.map((s) => {
              const isCompleted = s.step < currentStep;
              const isCurrent = s.step === currentStep;
              const isUpcoming = s.step > currentStep;

              return (
                <button
                  key={s.step}
                  type="button"
                  disabled={isUpcoming}
                  onClick={() => isCompleted && goToStep(s.step)}
                  className={`flex flex-col items-center text-center group transition-all ${
                    isCompleted ? 'cursor-pointer' : 'cursor-default'
                  }`}
                >
                  {/* Circle badge */}
                  <div
                    className={`w-8 h-8 sm:w-9 sm:h-9 rounded-full flex items-center justify-center font-bold text-xs transition-all duration-300 ${
                      isCompleted
                        ? 'bg-emerald-600 text-white shadow-sm hover:scale-105'
                        : isCurrent
                        ? 'bg-blue-600 text-white ring-4 ring-blue-100 shadow-md scale-105'
                        : 'bg-slate-100 text-slate-400 border border-slate-200'
                    }`}
                  >
                    {isCompleted ? (
                      <Check className="w-4 h-4 stroke-[3]" />
                    ) : (
                      <span>{s.step}</span>
                    )}
                  </div>

                  {/* Label */}
                  <div className="mt-2 text-center">
                    <span
                      className={`block text-[10px] sm:text-[11px] font-semibold leading-tight transition-colors ${
                        isCompleted
                          ? 'text-emerald-700 group-hover:text-emerald-800'
                          : isCurrent
                          ? 'text-blue-700 font-bold'
                          : 'text-slate-400'
                      }`}
                    >
                      {s.step}. {s.label}
                    </span>
                    <span className="hidden lg:block text-[10px] text-slate-400 mt-0.5">
                      {isCompleted ? 'Validé' : isCurrent ? 'En cours' : 'À venir'}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Step Content Container with Smooth Animation & Stable Layout */}
      <div
        key={currentStep}
        className={`min-h-[480px] ${
          direction === 'next' ? 'animate-step-next' : 'animate-step-prev'
        }`}
      >
        {/* Step 1: Identité & CNIE */}
        {currentStep === 1 && (
        <div className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 space-y-6 shadow-xs">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 pb-4">
            <div>
              <h2 className="text-lg font-bold text-slate-900">
                1. Identification Officielle du Postulant
              </h2>
              <p className="text-xs text-slate-600 mt-0.5">
                Renseignez vos coordonnées exactes telles qu'elles figurent sur votre carte nationale d'identité.
              </p>
            </div>

            <button
              type="button"
              onClick={handleSimulateOCR}
              disabled={ocrLoading}
              className="px-3.5 py-2 bg-blue-50 hover:bg-blue-100 text-blue-700 rounded-lg text-xs font-semibold border border-blue-200 flex items-center gap-2 transition cursor-pointer self-start sm:self-auto"
            >
              <ScanLine className="w-4 h-4 text-blue-600" />
              <span>{ocrLoading ? 'Extraction en cours...' : 'Pré-remplir via OCR CNIE'}</span>
            </button>
          </div>

          {ocrConfirmed && (
            <div className="p-3.5 bg-blue-50/70 border border-blue-200 rounded-xl text-xs text-blue-900 flex items-start gap-2.5">
              <Sparkles className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
              <div>
                <span className="font-semibold block">Données extraites par l'OCR assisté</span>
                <span className="text-[11px] text-blue-800 leading-relaxed block mt-0.5">
                  Vérifiez attentivement les champs ci-dessous. Vous pouvez corriger manuellement toute mention avant enregistrement.
                </span>
              </div>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Numéro CNIE *
              </label>
              <input
                type="text"
                required
                value={formData.cin}
                onChange={(e) => setFormData({ ...formData, cin: e.target.value.toUpperCase() })}
                placeholder="Ex: CD712903"
                className="w-full text-xs font-mono uppercase px-3 py-2 border border-slate-300 rounded-lg focus:ring-1 focus:ring-blue-600 focus:outline-hidden"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Code Massar / CNE *
              </label>
              <input
                type="text"
                required
                value={formData.cne}
                onChange={(e) => setFormData({ ...formData, cne: e.target.value.toUpperCase() })}
                placeholder="Ex: N134098231"
                className="w-full text-xs font-mono uppercase px-3 py-2 border border-slate-300 rounded-lg focus:ring-1 focus:ring-blue-600 focus:outline-hidden"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Nom *</label>
              <input
                type="text"
                required
                value={formData.nom}
                onChange={(e) => setFormData({ ...formData, nom: e.target.value })}
                className="w-full text-xs px-3 py-2 border border-slate-300 rounded-lg focus:ring-1 focus:ring-blue-600 focus:outline-hidden"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Prénom *</label>
              <input
                type="text"
                required
                value={formData.prenom}
                onChange={(e) => setFormData({ ...formData, prenom: e.target.value })}
                className="w-full text-xs px-3 py-2 border border-slate-300 rounded-lg focus:ring-1 focus:ring-blue-600 focus:outline-hidden"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Date de naissance *</label>
              <input
                type="date"
                required
                value={formData.dateNaissance}
                onChange={(e) => setFormData({ ...formData, dateNaissance: e.target.value })}
                className="w-full text-xs px-3 py-2 border border-slate-300 rounded-lg focus:ring-1 focus:ring-blue-600 focus:outline-hidden"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Lieu de naissance *</label>
              <input
                type="text"
                required
                value={formData.lieuNaissance}
                onChange={(e) => setFormData({ ...formData, lieuNaissance: e.target.value })}
                className="w-full text-xs px-3 py-2 border border-slate-300 rounded-lg focus:ring-1 focus:ring-blue-600 focus:outline-hidden"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Téléphone mobile *</label>
              <input
                type="tel"
                required
                value={formData.telephone}
                onChange={(e) => setFormData({ ...formData, telephone: e.target.value })}
                className="w-full text-xs px-3 py-2 border border-slate-300 rounded-lg focus:ring-1 focus:ring-blue-600 focus:outline-hidden"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Email universitaire *</label>
              <input
                type="email"
                required
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                className="w-full text-xs px-3 py-2 border border-slate-300 rounded-lg focus:ring-1 focus:ring-blue-600 focus:outline-hidden"
              />
            </div>
          </div>
        </div>
      )}

      {/* Step 2: Cursus Universitaire Requis pour le Doctorat */}
      {currentStep === 2 && (
        <div className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 space-y-6 shadow-xs">
          <div className="border-b border-slate-100 pb-4">
            <h2 className="text-lg font-bold text-slate-900">
              2. Diplôme Supérieur Requis (Bac+5 : Master / Ingénieur)
            </h2>
            <p className="text-xs text-slate-600 mt-0.5">
              L'admission au doctorat requiert la justification d'un diplôme conférant le grade de Master ou d'Ingénieur d'État.
            </p>
          </div>

          {/* Legal Notice */}
          <div className="p-3 bg-amber-50 border border-amber-200 rounded-xl flex items-center justify-between text-xs text-amber-900">
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-amber-700 shrink-0" />
              <span>
                Statut de validation académique : <strong>Vérification manuelle requise</strong> par le Pôle Doctoral.
              </span>
            </div>
          </div>

          <div className="space-y-4">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Intitulé officiel du diplôme Bac+5 obtenu *
              </label>
              <input
                type="text"
                required
                value={formData.diplomeSuperieur}
                onChange={(e) => setFormData({ ...formData, diplomeSuperieur: e.target.value })}
                placeholder="Ex: Master de Recherche en Informatique, Diplôme d'Ingénieur d'État en Génie Logiciel..."
                className="w-full text-xs p-2.5 border border-slate-300 rounded-lg focus:ring-1 focus:ring-blue-600 focus:outline-hidden"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Spécialité *</label>
                <input
                  type="text"
                  required
                  value={formData.specialiteSup}
                  onChange={(e) => setFormData({ ...formData, specialiteSup: e.target.value })}
                  placeholder="Intelligence Artificielle, Réseaux..."
                  className="w-full text-xs px-3 py-2 border border-slate-300 rounded-lg focus:ring-1 focus:ring-blue-600 focus:outline-hidden"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Année d'obtention *</label>
                <input
                  type="number"
                  required
                  value={formData.anneeObtentionSup}
                  onChange={(e) => setFormData({ ...formData, anneeObtentionSup: parseInt(e.target.value) || 2024 })}
                  className="w-full text-xs px-3 py-2 border border-slate-300 rounded-lg font-mono focus:ring-1 focus:ring-blue-600 focus:outline-hidden"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Moyenne générale (/20) *</label>
                <input
                  type="number"
                  step="0.01"
                  required
                  value={formData.moyenneSup}
                  onChange={(e) => setFormData({ ...formData, moyenneSup: parseFloat(e.target.value) || 0 })}
                  className="w-full text-xs px-3 py-2 border border-slate-300 rounded-lg font-mono focus:ring-1 focus:ring-blue-600 focus:outline-hidden"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Sujet du Projet de Fin d’Études (PFE) ou Mémoire de Master
              </label>
              <input
                type="text"
                value={formData.intitulePfe}
                onChange={(e) => setFormData({ ...formData, intitulePfe: e.target.value })}
                placeholder="Ex: Architectures d'apprentissage fédéré pour environnements hétérogènes"
                className="w-full text-xs px-3 py-2 border border-slate-300 rounded-lg focus:ring-1 focus:ring-blue-600 focus:outline-hidden"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Établissement d'obtention *</label>
                <input
                  type="text"
                  required
                  value={formData.etablissementOrigine}
                  onChange={(e) => setFormData({ ...formData, etablissementOrigine: e.target.value })}
                  placeholder="ENSA, Faculté des Sciences, FST..."
                  className="w-full text-xs px-3 py-2 border border-slate-300 rounded-lg focus:ring-1 focus:ring-blue-600 focus:outline-hidden"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Ville de l'établissement *</label>
                <input
                  type="text"
                  required
                  value={formData.villeOrigine}
                  onChange={(e) => setFormData({ ...formData, villeOrigine: e.target.value })}
                  placeholder="Fès, Casablanca, Rabat..."
                  className="w-full text-xs px-3 py-2 border border-slate-300 rounded-lg focus:ring-1 focus:ring-blue-600 focus:outline-hidden"
                />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Step 3: Projet Doctoral & Encadrant */}
      {currentStep === 3 && (
        <div className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 space-y-6 shadow-xs">
          <div className="border-b border-slate-100 pb-4">
            <h2 className="text-lg font-bold text-slate-900">
              3. Projet de Recherche Doctoral & Laboratoire d'Accueil
            </h2>
            <p className="text-xs text-slate-600 mt-0.5">
              Précisez le laboratoire de rattachement et le professeur habilité pressenti pour diriger vos travaux.
            </p>
          </div>

          <div className="space-y-4">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Campagne Doctorale Sélectionnée *
              </label>
              <select
                value={formData.campagneId}
                onChange={(e) => {
                  const camp = campagnes.find((c) => c.id === e.target.value);
                  setFormData({
                    ...formData,
                    campagneId: e.target.value,
                    filiereChoisieId: camp?.filieres[0]?.id || '',
                  });
                }}
                className="w-full text-xs p-2.5 border border-slate-300 rounded-lg bg-white focus:ring-1 focus:ring-blue-600 focus:outline-hidden"
              >
                {campagnes.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.code} — {c.titre} ({c.cedoc})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Discipline / Formation Doctorale Prioritaire *
              </label>
              <select
                value={formData.filiereChoisieId}
                onChange={(e) => setFormData({ ...formData, filiereChoisieId: e.target.value })}
                className="w-full text-xs p-2.5 border border-slate-300 rounded-lg bg-white focus:ring-1 focus:ring-blue-600 focus:outline-hidden"
              >
                {selectedCampagne?.filieres.map((f) => (
                  <option key={f.id} value={f.id}>
                    {f.intitule} ({f.places} places ouvertes)
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Laboratoire de Recherche d'Accueil *
                </label>
                <select
                  value={formData.laboratoireAccueil}
                  onChange={(e) => setFormData({ ...formData, laboratoireAccueil: e.target.value })}
                  className="w-full text-xs p-2.5 border border-slate-300 rounded-lg bg-white focus:ring-1 focus:ring-blue-600 focus:outline-hidden"
                >
                  <option value="Laboratoire d’Informatique & Systèmes Intelligents (LISI)">
                    Laboratoire d’Informatique & Systèmes Intelligents (LISI)
                  </option>
                  <option value="Laboratoire Signaux, Systèmes & Informatique (LSSI)">
                    Laboratoire Signaux, Systèmes & Informatique (LSSI)
                  </option>
                  <option value="Laboratoire d’Ingénierie des Matériaux & Procédés">
                    Laboratoire d’Ingénierie des Matériaux & Procédés
                  </option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Directeur de Thèse pressenti (Professeur Habilité) *
                </label>
                <select
                  value={formData.directeurTheseNom}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      directeurTheseNom: e.target.value,
                      directeurTheseId: 'usr_dir_these_01',
                    })
                  }
                  className="w-full text-xs p-2.5 border border-slate-300 rounded-lg bg-white focus:ring-1 focus:ring-blue-600 focus:outline-hidden"
                >
                  <option value="Mohammed El Fassi (Pr.)">
                    Pr. Mohammed El Fassi (Labo LISI / Génie Logiciel & IA)
                  </option>
                  <option value="Karim Bennani (Pr.)">
                    Pr. Karim Bennani (Labo LSSI / Systèmes Embarqués)
                  </option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Intitulé précis du sujet de recherche doctoral *
              </label>
              <input
                type="text"
                required
                value={formData.sujetThese}
                onChange={(e) => setFormData({ ...formData, sujetThese: e.target.value })}
                className="w-full text-xs p-2.5 border border-slate-300 rounded-lg focus:ring-1 focus:ring-blue-600 focus:outline-hidden font-semibold"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Résumé scientifique du projet & Problématique (minimum 100 mots) *
              </label>
              <textarea
                rows={4}
                required
                value={formData.resumeProjet}
                onChange={(e) => setFormData({ ...formData, resumeProjet: e.target.value })}
                className="w-full text-xs p-3 border border-slate-300 rounded-lg focus:ring-1 focus:ring-blue-600 focus:outline-hidden leading-relaxed"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Mots-clés scientifiques (séparés par des virgules) *
              </label>
              <input
                type="text"
                required
                value={formData.motsCles}
                onChange={(e) => setFormData({ ...formData, motsCles: e.target.value })}
                className="w-full text-xs px-3 py-2 border border-slate-300 rounded-lg focus:ring-1 focus:ring-blue-600 focus:outline-hidden"
              />
            </div>
          </div>
        </div>
      )}

      {/* Step 4: Justificatifs */}
      {currentStep === 4 && (
        <div className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 space-y-6 shadow-xs">
          <div className="border-b border-slate-100 pb-4">
            <h2 className="text-lg font-bold text-slate-900">
              4. Pièces Justificatives Obligatoires du Dossier Doctoral
            </h2>
            <p className="text-xs text-slate-600 mt-0.5">
              Formats acceptés : PDF ou JPEG (taille max 5 Mo par document).
            </p>
          </div>

          <div className="space-y-3">
            {uploadedFiles.map((doc) => (
              <div
                key={doc.id}
                className="p-4 border border-slate-200 rounded-xl bg-slate-50 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-blue-100 text-blue-700 rounded-lg shrink-0">
                    <FileText className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="text-xs font-bold text-slate-900">{doc.label}</div>
                    <div className="text-[11px] text-slate-500 flex items-center gap-2 mt-0.5 font-mono">
                      <span>{doc.nomFichier}</span>
                      <span>·</span>
                      <span>{doc.taille}</span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2 self-end sm:self-center">
                  <span className="text-xs text-emerald-700 font-medium flex items-center gap-1 bg-emerald-50 px-2.5 py-0.5 rounded border border-emerald-200">
                    <CheckCircle2 className="w-3.5 h-3.5" /> Prêt pour instruction
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Step 5: Éligibilité & Dépôt */}
      {currentStep === 5 && (
        <div className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 space-y-6 shadow-xs">
          <div className="border-b border-slate-100 pb-4">
            <h2 className="text-lg font-bold text-slate-900">
              5. Contrôle Automatique d'Éligibilité Doctorale & Dépôt
            </h2>
            <p className="text-xs text-slate-600 mt-0.5">
              Vérification des critères académiques définis par le Centre d'Études Doctorales.
            </p>
          </div>

          {/* Real-time Eligibility Rule Breakdown */}
          <div className="p-5 rounded-2xl border space-y-4 bg-slate-50 border-slate-200">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-600">
                Résultat de l'analyse préliminaire d'éligibilité
              </h3>
              <span
                className={`text-xs font-bold px-2.5 py-1 rounded-md border ${
                  isEligible
                    ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                    : 'bg-rose-50 text-rose-800 border-rose-200'
                }`}
              >
                {isEligible ? 'Critères d’éligibilité satisfaits' : 'Incompatibilité détectée'}
              </span>
            </div>

            <div className="space-y-2.5 text-xs">
              <div className="flex items-center justify-between p-2.5 bg-white rounded-lg border border-slate-200">
                <span className="flex items-center gap-2">
                  {hasMasterDegree ? (
                    <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  ) : (
                    <AlertTriangle className="w-4 h-4 text-rose-600" />
                  )}
                  <span>Diplôme Bac+5 éligible (Master Recherche ou Ingénieur d’État)</span>
                </span>
                <span className="font-semibold text-slate-800">
                  {hasMasterDegree ? 'Conforme (Grade Master)' : 'Diplôme non éligible au Doctorat'}
                </span>
              </div>

              <div className="flex items-center justify-between p-2.5 bg-white rounded-lg border border-slate-200">
                <span className="flex items-center gap-2">
                  {isGradeValid ? (
                    <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  ) : (
                    <AlertTriangle className="w-4 h-4 text-rose-600" />
                  )}
                  <span>Moyenne générale minimale du Master (requis : ≥ {minGrade}/20)</span>
                </span>
                <span className="font-mono font-semibold text-slate-800">
                  {formData.moyenneSup}/20 — {isGradeValid ? 'Conforme' : 'Note sous le seuil'}
                </span>
              </div>

              <div className="flex items-center justify-between p-2.5 bg-white rounded-lg border border-slate-200">
                <span className="flex items-center gap-2">
                  {isAgeValid ? (
                    <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  ) : (
                    <AlertTriangle className="w-4 h-4 text-rose-600" />
                  )}
                  <span>Condition d'âge (requis : ≤ {maxAge} ans)</span>
                </span>
                <span className="font-mono font-semibold text-slate-800">
                  {candidateAge} ans — {isAgeValid ? 'Conforme' : 'Dépassement d’âge'}
                </span>
              </div>
            </div>
          </div>

          {/* Dossier Summary Preview */}
          <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 space-y-2 text-xs">
            <div className="font-bold text-slate-800">Récapitulatif du vœu doctoral :</div>
            <div className="grid grid-cols-2 gap-2 text-[11px]">
              <div>Doctorant : <strong>{formData.nom} {formData.prenom}</strong> ({formData.cin})</div>
              <div>Directeur de Thèse : <strong>{formData.directeurTheseNom}</strong></div>
              <div>Laboratoire : <strong>{formData.laboratoireAccueil}</strong></div>
              <div>CEDoc : <strong>{selectedCampagne?.cedoc}</strong></div>
            </div>
          </div>
        </div>
      )}
      </div>

      {/* Navigation Footer */}
      <div className="sticky bottom-4 z-20 bg-white/95 backdrop-blur-md p-4 rounded-2xl border border-slate-200/80 shadow-md flex items-center justify-between">
        <div>
          {currentStep > 1 && (
            <button
              type="button"
              onClick={() => goToStep(currentStep - 1)}
              className="px-4 py-2.5 text-xs font-semibold text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 rounded-xl flex items-center gap-1.5 transition cursor-pointer shadow-2xs"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Précédent</span>
            </button>
          )}
        </div>

        <div className="flex items-center gap-3">
          {currentStep < 5 ? (
            <button
              type="button"
              onClick={() => goToStep(currentStep + 1)}
              className="px-5 py-2.5 text-xs font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-xl shadow-sm flex items-center gap-1.5 transition cursor-pointer"
            >
              <span>Continuer</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          ) : (
            <>
              <button
                type="button"
                onClick={() => handleSaveOrSubmit(false)}
                className="px-4 py-2.5 text-xs font-medium text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 rounded-xl flex items-center gap-1.5 transition cursor-pointer shadow-2xs"
              >
                <Save className="w-4 h-4 text-slate-600" />
                <span>Sauvegarder en brouillon</span>
              </button>

              <button
                type="button"
                onClick={() => handleSaveOrSubmit(true)}
                className="px-5 py-2.5 text-xs font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-xl shadow-sm flex items-center gap-2 transition cursor-pointer"
              >
                <Send className="w-4 h-4" />
                <span>Valider et soumettre officiellement</span>
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
};
