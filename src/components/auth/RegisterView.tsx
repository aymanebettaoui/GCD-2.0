/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useApplication } from '../../context/ApplicationContext';
import { ViewType, UserRole } from '../../types';
import {
  UserPlus,
  ScanLine,
  Mail,
  Lock,
  Eye,
  EyeOff,
  AlertCircle,
  CheckCircle2,
  Sparkles,
  ShieldCheck,
  User,
  ArrowRight,
  ArrowLeft,
  Info,
  GraduationCap,
  Microscope,
  Building2,
  ShieldAlert,
  FileText,
  Building,
  Briefcase,
  Check,
  Send,
} from 'lucide-react';

interface RegisterViewProps {
  onNavigate: (view: ViewType) => void;
}

export const RegisterView: React.FC<RegisterViewProps> = ({ onNavigate }) => {
  const { register, loading, error } = useAuth();
  const { submitInstitutionalRequest } = useApplication();

  // Wizard Step State
  const [currentStep, setCurrentStep] = useState<number>(1);
  const [selectedRole, setSelectedRole] = useState<UserRole>('candidat');

  // Candidate Registration Form State
  const [activeOption, setActiveOption] = useState<'manual' | 'ocr'>('manual');
  const [nom, setNom] = useState('');
  const [prenom, setPrenom] = useState('');
  const [email, setEmail] = useState('');
  const [cin, setCin] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  // OCR Assisted Prefill State
  const [ocrLoading, setOcrLoading] = useState(false);
  const [ocrApplied, setOcrApplied] = useState(false);

  // Institutional Access Request Form State
  const [etablissement, setEtablissement] = useState('Université Sidi Mohamed Ben Abdellah (USMBA)');
  const [laboratoireOuCedoc, setLaboratoireOuCedoc] = useState('Laboratoire d’Informatique & Systèmes Intelligents (LISI)');
  const [specialiteOuFonction, setSpecialiteOuFonction] = useState('Génie Logiciel & Intelligence Artificielle');
  const [identifiantPro, setIdentifiantPro] = useState('');
  const [departementService, setDepartementService] = useState('Pôle des Études Doctorales');
  const [perimetreSollicite, setPerimetreSollicite] = useState('Instruction administrative & Immatriculation');

  // Status & Feedback Messages
  const [formError, setFormError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [requestSubmitted, setRequestSubmitted] = useState(false);

  // Simulate CNIE Assisted OCR Prefill for Candidates
  const handleSimulateCNIE = () => {
    setOcrLoading(true);
    setFormError(null);
    setTimeout(() => {
      setNom('Bettaoui');
      setPrenom('Aymane');
      setCin('CD712903');
      setEmail('aymane.bettaoui@usmba.ac.ma');
      setOcrLoading(false);
      setOcrApplied(true);
      setActiveOption('ocr');
    }, 700);
  };

  // Candidate Submission
  const handleCandidateSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    setSuccessMsg(null);

    if (!nom.trim() || !prenom.trim()) {
      setFormError('Veuillez renseigner votre nom et prénom.');
      return;
    }

    if (!email.trim()) {
      setFormError('Veuillez renseigner une adresse e-mail valide.');
      return;
    }

    if (!password || password.length < 6) {
      setFormError('Le mot de passe doit contenir au moins 6 caractères.');
      return;
    }

    if (password !== confirmPassword) {
      setFormError('Les deux mots de passe ne correspondent pas.');
      return;
    }

    try {
      await register(email, password, nom, prenom, cin || 'CD712903');
      setSuccessMsg('Compte candidat créé avec succès ! Redirection vers votre espace...');
      setTimeout(() => {
        onNavigate('dashboard_candidat');
      }, 1200);
    } catch (err: any) {
      setFormError(err.message || 'Échec de la création de compte. L’adresse e-mail est peut-être déjà utilisée.');
    }
  };

  // Institutional Request Submission
  const handleInstitutionalSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (!nom.trim() || !prenom.trim()) {
      setFormError('Veuillez renseigner votre nom et prénom.');
      return;
    }

    if (!email.trim() || !email.includes('@')) {
      setFormError('Veuillez saisir votre adresse e-mail professionnelle.');
      return;
    }

    if (selectedRole === 'directeur_these') {
      submitInstitutionalRequest({
        nom,
        prenom,
        emailProfessionnel: email,
        roleSollicite: 'directeur_these',
        etablissementOuUniversite: etablissement,
        laboratoireOuCedoc,
        specialiteOuFonction,
        identifiantProfessionnel: identifiantPro || 'PPR-192083',
      });
    } else if (selectedRole === 'directeur') {
      submitInstitutionalRequest({
        nom,
        prenom,
        emailProfessionnel: email,
        roleSollicite: 'directeur',
        etablissementOuUniversite: etablissement,
        laboratoireOuCedoc: 'CEDoc Sciences & Technologies de l’Ingénieur',
        specialiteOuFonction: specialiteOuFonction || 'Directeur de CEDoc / PES',
      });
    } else if (selectedRole === 'administrateur') {
      submitInstitutionalRequest({
        nom,
        prenom,
        emailProfessionnel: email,
        roleSollicite: 'administrateur',
        etablissementOuUniversite: etablissement,
        departementOuService: departementService,
        perimetreAccesSollicite: perimetreSollicite,
      });
    }

    setRequestSubmitted(true);
  };

  const getRoleTitle = (r: UserRole) => {
    switch (r) {
      case 'candidat':
        return 'Candidat (Doctorant Postulant)';
      case 'directeur_these':
        return 'Directeur de Thèse (Encadrant)';
      case 'directeur':
        return 'Directeur du CEDoc';
      case 'administrateur':
        return 'Administrateur Doctoral';
    }
  };

  return (
    <div className="min-h-[85vh] flex flex-col items-center justify-center py-10 px-4 sm:px-6 lg:px-8 bg-slate-50">
      <div className="w-full max-w-3xl space-y-6">
        {/* Header Branding */}
        <div className="text-center space-y-2">
          <div className="inline-flex items-center justify-center w-12 h-12 rounded-2xl bg-blue-900 text-white shadow-md border border-blue-950/20 mb-1">
            <span className="text-emerald-400 font-extrabold text-xl tracking-tighter">G</span>
            <span className="text-white font-extrabold text-xl tracking-tighter">CD</span>
          </div>

          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900">
            {currentStep === 1 ? 'Quel est votre profil ?' : `Inscription — ${getRoleTitle(selectedRole)}`}
          </h1>
          <p className="text-xs text-slate-500 max-w-md mx-auto">
            {currentStep === 1
              ? 'Sélectionnez votre rôle pour accéder au formulaire adapté à vos démarches académiques.'
              : 'Complétez les informations requises pour finaliser votre demande de compte.'}
          </p>
        </div>

        {/* Progress Stepper Bar */}
        <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-2xs space-y-2">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-600">
            <span className="flex items-center gap-2">
              <span className={`w-2 h-2 rounded-full ${currentStep === 1 ? 'bg-blue-600 animate-pulse' : 'bg-emerald-500'}`}></span>
              <span>{currentStep === 1 ? 'Étape 1 sur 2 : Choix du profil' : `Étape 2 sur 2 : Saisie des données`}</span>
            </span>
            <span className="font-mono text-blue-700 font-bold">{currentStep === 1 ? '50%' : '100%'}</span>
          </div>

          <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden p-0.5 border border-slate-200/80">
            <div
              className="h-full bg-blue-700 rounded-full transition-all duration-500 ease-out"
              style={{ width: `${currentStep === 1 ? 50 : 100}%` }}
            ></div>
          </div>
        </div>

        {/* --- STEP 1: ROLE SELECTION CARDS --- */}
        {currentStep === 1 && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Card 1: Candidat */}
              <div
                onClick={() => {
                  setSelectedRole('candidat');
                  setCurrentStep(2);
                  setFormError(null);
                }}
                className="bg-white rounded-2xl border-2 border-slate-200 hover:border-blue-600 p-6 shadow-xs hover:shadow-md transition cursor-pointer group flex flex-col justify-between space-y-4"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-700 font-bold flex items-center justify-center border border-blue-200 group-hover:scale-105 transition">
                      <GraduationCap className="w-5 h-5" />
                    </div>
                    <span className="text-[10px] font-extrabold uppercase tracking-wider text-emerald-800 bg-emerald-50 px-2.5 py-1 rounded-full border border-emerald-200">
                      Auto-Inscription
                    </span>
                  </div>

                  <div>
                    <h3 className="text-base font-bold text-slate-900 group-hover:text-blue-700 transition">
                      Candidat (Doctorant)
                    </h3>
                    <p className="text-xs text-slate-600 leading-relaxed mt-1">
                      Pour les étudiants titulaires d'un Master ou Diplôme d'Ingénieur souhaitant candidater aux concours doctoraux.
                    </p>
                  </div>
                </div>

                <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-xs font-bold text-blue-700">
                  <span>Créer un compte candidat</span>
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </div>
              </div>

              {/* Card 2: Directeur de Thèse */}
              <div
                onClick={() => {
                  setSelectedRole('directeur_these');
                  setCurrentStep(2);
                  setFormError(null);
                }}
                className="bg-white rounded-2xl border-2 border-slate-200 hover:border-purple-600 p-6 shadow-xs hover:shadow-md transition cursor-pointer group flex flex-col justify-between space-y-4"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="w-10 h-10 rounded-xl bg-purple-50 text-purple-700 font-bold flex items-center justify-center border border-purple-200 group-hover:scale-105 transition">
                      <Microscope className="w-5 h-5" />
                    </div>
                    <span className="text-[10px] font-extrabold uppercase tracking-wider text-purple-800 bg-purple-50 px-2.5 py-1 rounded-full border border-purple-200">
                      Sur Habilitation
                    </span>
                  </div>

                  <div>
                    <h3 className="text-base font-bold text-slate-900 group-hover:text-purple-700 transition">
                      Directeur de Thèse (Encadrant)
                    </h3>
                    <p className="text-xs text-slate-600 leading-relaxed mt-1">
                      Pour les Enseignants-Chercheurs habilités (PES/PH) émettant un avis scientifique sur les sujets de thèse assignés.
                    </p>
                  </div>
                </div>

                <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-xs font-bold text-purple-700">
                  <span>Solliciter l'accès Encadrant</span>
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </div>
              </div>

              {/* Card 3: Directeur CEDoc */}
              <div
                onClick={() => {
                  setSelectedRole('directeur');
                  setCurrentStep(2);
                  setFormError(null);
                }}
                className="bg-white rounded-2xl border-2 border-slate-200 hover:border-blue-600 p-6 shadow-xs hover:shadow-md transition cursor-pointer group flex flex-col justify-between space-y-4"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-800 font-bold flex items-center justify-center border border-blue-200 group-hover:scale-105 transition">
                      <Building2 className="w-5 h-5" />
                    </div>
                    <span className="text-[10px] font-extrabold uppercase tracking-wider text-blue-800 bg-blue-50 px-2.5 py-1 rounded-full border border-blue-200">
                      Sur Habilitation
                    </span>
                  </div>

                  <div>
                    <h3 className="text-base font-bold text-slate-900 group-hover:text-blue-700 transition">
                      Directeur du CEDoc
                    </h3>
                    <p className="text-xs text-slate-600 leading-relaxed mt-1">
                      Pour les responsables de Centres d'Études Doctorales opérant les arbitrages et décisions d'admission officielles.
                    </p>
                  </div>
                </div>

                <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-xs font-bold text-blue-700">
                  <span>Solliciter l'accès Direction CEDoc</span>
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </div>
              </div>

              {/* Card 4: Administrateur */}
              <div
                onClick={() => {
                  setSelectedRole('administrateur');
                  setCurrentStep(2);
                  setFormError(null);
                }}
                className="bg-white rounded-2xl border-2 border-slate-200 hover:border-slate-800 p-6 shadow-xs hover:shadow-md transition cursor-pointer group flex flex-col justify-between space-y-4"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="w-10 h-10 rounded-xl bg-slate-100 text-slate-800 font-bold flex items-center justify-center border border-slate-300 group-hover:scale-105 transition">
                      <ShieldCheck className="w-5 h-5" />
                    </div>
                    <span className="text-[10px] font-extrabold uppercase tracking-wider text-slate-800 bg-slate-100 px-2.5 py-1 rounded-full border border-slate-300">
                      Sur Habilitation
                    </span>
                  </div>

                  <div>
                    <h3 className="text-base font-bold text-slate-900 group-hover:text-slate-800 transition">
                      Administrateur Doctoral
                    </h3>
                    <p className="text-xs text-slate-600 leading-relaxed mt-1">
                      Pour les agents du Pôle Doctoral et des services de scolarité gérant la conformité, l'immatriculation et l'audit.
                    </p>
                  </div>
                </div>

                <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-xs font-bold text-slate-800">
                  <span>Solliciter l'accès Administration</span>
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </div>
              </div>
            </div>

            {/* Back to Login Link */}
            <div className="text-center text-xs text-slate-600 pt-2">
              Déjà inscrit sur la plateforme ?{' '}
              <button
                type="button"
                onClick={() => onNavigate('connexion')}
                className="font-bold text-blue-700 hover:underline cursor-pointer"
              >
                Se connecter à mon espace
              </button>
            </div>
          </div>
        )}

        {/* --- STEP 2: ROLE-SPECIFIC FORM --- */}
        {currentStep === 2 && (
          <div className="space-y-6">
            {/* Top Navigation Back Button */}
            <div className="flex items-center justify-between">
              <button
                type="button"
                onClick={() => {
                  setCurrentStep(1);
                  setRequestSubmitted(false);
                  setFormError(null);
                }}
                className="px-3.5 py-2 text-xs font-semibold text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 rounded-xl flex items-center gap-1.5 transition cursor-pointer shadow-2xs"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>Changer de profil</span>
              </button>

              <span className="text-xs font-bold text-slate-800 bg-white px-3 py-1.5 rounded-xl border border-slate-200">
                Profil sélectionné : <span className="text-blue-700 uppercase">{selectedRole}</span>
              </span>
            </div>

            {/* FORM A: CANDIDAT REGISTRATION */}
            {selectedRole === 'candidat' && (
              <div className="bg-white rounded-2xl border border-slate-200 shadow-md p-6 sm:p-8 space-y-6">
                {(formError || error) && (
                  <div className="p-3.5 bg-rose-50 border border-rose-200 rounded-xl text-xs text-rose-800 flex items-start gap-2.5">
                    <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                    <div>
                      <span className="font-semibold block">Erreur d'inscription</span>
                      <span className="text-[11px] leading-relaxed block mt-0.5">{formError || error}</span>
                    </div>
                  </div>
                )}

                {successMsg && (
                  <div className="p-3.5 bg-emerald-50 border border-emerald-200 rounded-xl text-xs text-emerald-900 flex items-start gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                    <div>
                      <span className="font-semibold block">Compte créé !</span>
                      <span className="text-[11px] leading-relaxed block mt-0.5">{successMsg}</span>
                    </div>
                  </div>
                )}

                {/* Option Selection Banner (Manual vs CNIE Prefill) */}
                <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="text-xs font-bold text-slate-900 flex items-center gap-1.5">
                      <Sparkles className="w-4 h-4 text-blue-600" />
                      <span>Modalité de saisie des informations</span>
                    </div>
                    {ocrApplied && (
                      <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                        CNIE Détectée
                      </span>
                    )}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => setActiveOption('manual')}
                      className={`p-3 rounded-lg border text-left text-xs transition cursor-pointer ${
                        activeOption === 'manual'
                          ? 'bg-white border-blue-600 text-blue-900 shadow-xs font-semibold'
                          : 'bg-slate-100 border-slate-200 text-slate-600 hover:bg-white'
                      }`}
                    >
                      <div className="font-bold">Option A — Saisie Manuelle</div>
                      <div className="text-[10px] text-slate-500 font-normal mt-0.5">
                        Remplissez directement vos coordonnées
                      </div>
                    </button>

                    <button
                      type="button"
                      onClick={handleSimulateCNIE}
                      disabled={ocrLoading}
                      className={`p-3 rounded-lg border text-left text-xs transition cursor-pointer ${
                        activeOption === 'ocr'
                          ? 'bg-white border-blue-600 text-blue-900 shadow-xs font-semibold'
                          : 'bg-blue-50/60 border-blue-200 text-blue-900 hover:bg-blue-100/60'
                      }`}
                    >
                      <div className="font-bold flex items-center justify-between">
                        <span>Option B — Assistance CNIE</span>
                        <ScanLine className="w-3.5 h-3.5 text-blue-600" />
                      </div>
                      <div className="text-[10px] text-slate-500 font-normal mt-0.5">
                        {ocrLoading ? 'Extraction en cours...' : 'Préremplir via démonstration OCR'}
                      </div>
                    </button>
                  </div>
                </div>

                <form onSubmit={handleCandidateSubmit} className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label htmlFor="reg-nom" className="block text-xs font-semibold text-slate-700 mb-1">
                        Nom de famille *
                      </label>
                      <input
                        id="reg-nom"
                        type="text"
                        required
                        value={nom}
                        onChange={(e) => setNom(e.target.value)}
                        placeholder="El Idrissi"
                        className="w-full text-xs px-3 py-2.5 border border-slate-300 rounded-xl focus:ring-2 focus:ring-blue-600 focus:outline-hidden bg-slate-50/50 focus:bg-white transition"
                      />
                    </div>

                    <div>
                      <label htmlFor="reg-prenom" className="block text-xs font-semibold text-slate-700 mb-1">
                        Prénom *
                      </label>
                      <input
                        id="reg-prenom"
                        type="text"
                        required
                        value={prenom}
                        onChange={(e) => setPrenom(e.target.value)}
                        placeholder="Youssef"
                        className="w-full text-xs px-3 py-2.5 border border-slate-300 rounded-xl focus:ring-2 focus:ring-blue-600 focus:outline-hidden bg-slate-50/50 focus:bg-white transition"
                      />
                    </div>
                  </div>

                  <div>
                    <label htmlFor="reg-cin" className="block text-xs font-semibold text-slate-700 mb-1">
                      Numéro CNIE (Carte Nationale d'Identité)
                    </label>
                    <input
                      id="reg-cin"
                      type="text"
                      value={cin}
                      onChange={(e) => setCin(e.target.value.toUpperCase())}
                      placeholder="Ex: CD712903"
                      className="w-full text-xs px-3 py-2.5 border border-slate-300 rounded-xl font-mono uppercase focus:ring-2 focus:ring-blue-600 focus:outline-hidden bg-slate-50/50 focus:bg-white transition"
                    />
                  </div>

                  <div>
                    <label htmlFor="reg-email" className="block text-xs font-semibold text-slate-700 mb-1">
                      Adresse e-mail (universitaire ou personnelle) *
                    </label>
                    <div className="relative">
                      <input
                        id="reg-email"
                        type="email"
                        required
                        autoComplete="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="youssef.elidrissi@usmba.ac.ma"
                        className="w-full text-xs pl-9 pr-3 py-2.5 border border-slate-300 rounded-xl focus:ring-2 focus:ring-blue-600 focus:outline-hidden bg-slate-50/50 focus:bg-white transition"
                      />
                      <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label htmlFor="reg-password" className="block text-xs font-semibold text-slate-700 mb-1">
                        Mot de passe *
                      </label>
                      <div className="relative">
                        <input
                          id="reg-password"
                          type={showPassword ? 'text' : 'password'}
                          required
                          autoComplete="new-password"
                          value={password}
                          onChange={(e) => setPassword(e.target.value)}
                          placeholder="Min. 6 caractères"
                          className="w-full text-xs pl-9 pr-8 py-2.5 border border-slate-300 rounded-xl focus:ring-2 focus:ring-blue-600 focus:outline-hidden bg-slate-50/50 focus:bg-white transition font-mono"
                        />
                        <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                      </div>
                    </div>

                    <div>
                      <label htmlFor="reg-confirm" className="block text-xs font-semibold text-slate-700 mb-1">
                        Confirmation *
                      </label>
                      <div className="relative">
                        <input
                          id="reg-confirm"
                          type={showPassword ? 'text' : 'password'}
                          required
                          autoComplete="new-password"
                          value={confirmPassword}
                          onChange={(e) => setConfirmPassword(e.target.value)}
                          placeholder="Répéter mot de passe"
                          className="w-full text-xs pl-9 pr-8 py-2.5 border border-slate-300 rounded-xl focus:ring-2 focus:ring-blue-600 focus:outline-hidden bg-slate-50/50 focus:bg-white transition font-mono"
                        />
                        <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-3" />

                        <button
                          type="button"
                          onClick={() => setShowPassword(!showPassword)}
                          className="absolute right-2.5 top-2.5 p-1 text-slate-400 hover:text-slate-600 rounded-lg transition cursor-pointer"
                          title={showPassword ? 'Masquer' : 'Afficher'}
                        >
                          {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                        </button>
                      </div>
                    </div>
                  </div>

                  <div className="pt-2">
                    <button
                      type="submit"
                      disabled={loading}
                      className="w-full py-3 bg-blue-700 hover:bg-blue-800 text-white font-bold text-xs rounded-xl shadow-xs transition flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
                    >
                      {loading ? (
                        <span>Création du compte...</span>
                      ) : (
                        <>
                          <UserPlus className="w-4 h-4" />
                          <span>Créer mon compte candidat</span>
                        </>
                      )}
                    </button>
                  </div>
                </form>
              </div>
            )}

            {/* FORMS B, C, D: INSTITUTIONAL ACCESS REQUEST FORMS */}
            {selectedRole !== 'candidat' && (
              <div className="bg-white rounded-2xl border border-slate-200 shadow-md p-6 sm:p-8 space-y-6">
                {/* Security Governance Callout */}
                <div className="p-4 bg-amber-50 border border-amber-200 rounded-xl text-xs text-amber-950 flex items-start gap-3">
                  <ShieldAlert className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
                  <div className="space-y-0.5">
                    <strong className="font-bold block">Contrôle de Sécurité & Approbation Administrateur</strong>
                    <span className="text-[11px] text-amber-900 leading-relaxed block">
                      Cette saisie constitue une <strong>demande d'habilitation d'accès</strong>. Aucun profil privilège ne peut être auto-activé. Votre demande sera examinée et validée par un administrateur accrédité du Pôle Doctoral.
                    </span>
                  </div>
                </div>

                {requestSubmitted ? (
                  <div className="p-6 bg-emerald-50 border border-emerald-200 rounded-2xl space-y-4 text-emerald-950">
                    <div className="flex items-center gap-3">
                      <div className="p-2.5 bg-emerald-600 text-white rounded-xl">
                        <CheckCircle2 className="w-6 h-6" />
                      </div>
                      <div>
                        <h3 className="font-bold text-base text-emerald-900">Demande d'Accès Transmise avec Succès !</h3>
                        <p className="text-xs text-emerald-800 mt-0.5 font-mono">
                          Référence de suivi : REQ-INST-2026-{Math.floor(1000 + Math.random() * 9000)}
                        </p>
                      </div>
                    </div>

                    <p className="text-xs text-emerald-900 leading-relaxed pt-2 border-t border-emerald-200">
                      Un e-mail de confirmation a été envoyé à <strong>{email}</strong>. Un administrateur du Pôle Doctoral examinera vos informations sous 24h à 48h. Une fois votre demande approuvée, vous recevrez vos instructions d'activation.
                    </p>

                    <div className="pt-2 flex justify-end">
                      <button
                        type="button"
                        onClick={() => onNavigate('connexion')}
                        className="px-5 py-2.5 bg-blue-700 hover:bg-blue-800 text-white font-bold text-xs rounded-xl shadow-xs transition flex items-center gap-1.5 cursor-pointer"
                      >
                        <span>Retourner à la mire de connexion</span>
                        <ArrowRight className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ) : (
                  <form onSubmit={handleInstitutionalSubmit} className="space-y-4">
                    {formError && (
                      <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl text-xs text-rose-800 flex items-center gap-2">
                        <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
                        <span>{formError}</span>
                      </div>
                    )}

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1">
                          Nom *
                        </label>
                        <input
                          type="text"
                          required
                          value={nom}
                          onChange={(e) => setNom(e.target.value)}
                          placeholder="El Fassi"
                          className="w-full text-xs px-3 py-2.5 border border-slate-300 rounded-xl focus:ring-2 focus:ring-blue-600 focus:outline-hidden bg-slate-50/50 focus:bg-white transition"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1">
                          Prénom *
                        </label>
                        <input
                          type="text"
                          required
                          value={prenom}
                          onChange={(e) => setPrenom(e.target.value)}
                          placeholder="Mohammed"
                          className="w-full text-xs px-3 py-2.5 border border-slate-300 rounded-xl focus:ring-2 focus:ring-blue-600 focus:outline-hidden bg-slate-50/50 focus:bg-white transition"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        Adresse e-mail professionnelle (@usmba.ac.ma) *
                      </label>
                      <div className="relative">
                        <input
                          type="email"
                          required
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          placeholder="mohammed.elfassi@usmba.ac.ma"
                          className="w-full text-xs pl-9 pr-3 py-2.5 border border-slate-300 rounded-xl focus:ring-2 focus:ring-blue-600 focus:outline-hidden bg-slate-50/50 focus:bg-white transition"
                        />
                        <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        Université & Établissement de rattachement *
                      </label>
                      <input
                        type="text"
                        required
                        value={etablissement}
                        onChange={(e) => setEtablissement(e.target.value)}
                        placeholder="Ex: USMBA · Faculté des Sciences Dhar El Mahraz / FSA / FST"
                        className="w-full text-xs px-3 py-2.5 border border-slate-300 rounded-xl focus:ring-2 focus:ring-blue-600 focus:outline-hidden bg-slate-50/50 focus:bg-white transition"
                      />
                    </div>

                    {/* Specific fields for Supervising Professor */}
                    {selectedRole === 'directeur_these' && (
                      <>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          <div>
                            <label className="block text-xs font-semibold text-slate-700 mb-1">
                              Laboratoire de recherche d'accueil *
                            </label>
                            <input
                              type="text"
                              required
                              value={laboratoireOuCedoc}
                              onChange={(e) => setLaboratoireOuCedoc(e.target.value)}
                              placeholder="Ex: Laboratoire LISI"
                              className="w-full text-xs px-3 py-2.5 border border-slate-300 rounded-xl focus:ring-2 focus:ring-blue-600 focus:outline-hidden bg-slate-50/50 focus:bg-white transition"
                            />
                          </div>

                          <div>
                            <label className="block text-xs font-semibold text-slate-700 mb-1">
                              Spécialité / Discipline *
                            </label>
                            <input
                              type="text"
                              required
                              value={specialiteOuFonction}
                              onChange={(e) => setSpecialiteOuFonction(e.target.value)}
                              placeholder="Ex: Génie Logiciel & IA"
                              className="w-full text-xs px-3 py-2.5 border border-slate-300 rounded-xl focus:ring-2 focus:ring-blue-600 focus:outline-hidden bg-slate-50/50 focus:bg-white transition"
                            />
                          </div>
                        </div>

                        <div>
                          <label className="block text-xs font-semibold text-slate-700 mb-1">
                            Identifiant professionnel / Somme / PPR (optionnel)
                          </label>
                          <input
                            type="text"
                            value={identifiantPro}
                            onChange={(e) => setIdentifiantPro(e.target.value)}
                            placeholder="Ex: PPR-189234"
                            className="w-full text-xs px-3 py-2.5 border border-slate-300 rounded-xl font-mono focus:ring-2 focus:ring-blue-600 focus:outline-hidden bg-slate-50/50 focus:bg-white transition"
                          />
                        </div>
                      </>
                    )}

                    {/* Specific fields for CEDoc Director */}
                    {selectedRole === 'directeur' && (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div>
                          <label className="block text-xs font-semibold text-slate-700 mb-1">
                            CEDoc de rattachement *
                          </label>
                          <input
                            type="text"
                            required
                            value={laboratoireOuCedoc}
                            onChange={(e) => setLaboratoireOuCedoc(e.target.value)}
                            placeholder="Ex: CEDoc Sciences & Technologies de l’Ingénieur"
                            className="w-full text-xs px-3 py-2.5 border border-slate-300 rounded-xl focus:ring-2 focus:ring-blue-600 focus:outline-hidden bg-slate-50/50 focus:bg-white transition"
                          />
                        </div>

                        <div>
                          <label className="block text-xs font-semibold text-slate-700 mb-1">
                            Fonction officielle / Titre *
                          </label>
                          <input
                            type="text"
                            required
                            value={specialiteOuFonction}
                            onChange={(e) => setSpecialiteOuFonction(e.target.value)}
                            placeholder="Ex: Directrice de CEDoc / PES"
                            className="w-full text-xs px-3 py-2.5 border border-slate-300 rounded-xl focus:ring-2 focus:ring-blue-600 focus:outline-hidden bg-slate-50/50 focus:bg-white transition"
                          />
                        </div>
                      </div>
                    )}

                    {/* Specific fields for Administrator */}
                    {selectedRole === 'administrateur' && (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div>
                          <label className="block text-xs font-semibold text-slate-700 mb-1">
                            Département ou Service administratif *
                          </label>
                          <input
                            type="text"
                            required
                            value={departementService}
                            onChange={(e) => setDepartementService(e.target.value)}
                            placeholder="Ex: Pôle Doctoral & Service Scolarité"
                            className="w-full text-xs px-3 py-2.5 border border-slate-300 rounded-xl focus:ring-2 focus:ring-blue-600 focus:outline-hidden bg-slate-50/50 focus:bg-white transition"
                          />
                        </div>

                        <div>
                          <label className="block text-xs font-semibold text-slate-700 mb-1">
                            Périmètre d'accès sollicité *
                          </label>
                          <input
                            type="text"
                            required
                            value={perimetreSollicite}
                            onChange={(e) => setPerimetreSollicite(e.target.value)}
                            placeholder="Ex: Instruction administrative & Immatriculation"
                            className="w-full text-xs px-3 py-2.5 border border-slate-300 rounded-xl focus:ring-2 focus:ring-blue-600 focus:outline-hidden bg-slate-50/50 focus:bg-white transition"
                          />
                        </div>
                      </div>
                    )}

                    <div className="pt-2">
                      <button
                        type="submit"
                        className="w-full py-3 bg-blue-700 hover:bg-blue-800 text-white font-bold text-xs rounded-xl shadow-xs transition flex items-center justify-center gap-2 cursor-pointer"
                      >
                        <Send className="w-4 h-4" />
                        <span>Transmettre ma demande d'accès institutionnel</span>
                      </button>
                    </div>
                  </form>
                )}
              </div>
            )}
          </div>
        )}

        {/* Security Compliance Footer */}
        <div className="flex items-center justify-center gap-2 text-[11px] text-slate-500 pt-2">
          <ShieldCheck className="w-4 h-4 text-emerald-600" />
          <span>Gouvernance des accès · Conformité CNDP Loi 09-08</span>
        </div>
      </div>
    </div>
  );
};
