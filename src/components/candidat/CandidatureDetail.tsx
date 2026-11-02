/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { useApplication } from '../../context/ApplicationContext';
import { useAuth } from '../../context/AuthContext';
import { Candidature, Justificatif, ViewType, ApplicationStatus } from '../../types';
import { StatusBadge } from '../common/Badge';
import { DocumentViewerModal } from '../common/DocumentViewerModal';
import { CompletenessChecklist } from '../common/CompletenessChecklist';
import {
  ArrowLeft,
  Calendar,
  Clock,
  ShieldCheck,
  FileText,
  AlertCircle,
  CheckCircle2,
  Send,
  UploadCloud,
  User,
  GraduationCap,
  History,
  Printer,
  Microscope,
  Award,
  Sparkles,
  FileCheck,
} from 'lucide-react';

interface CandidatureDetailProps {
  candidatureId: string;
  onBack: () => void;
  onNavigate: (view: ViewType) => void;
}

export const CandidatureDetail: React.FC<CandidatureDetailProps> = ({
  candidatureId,
  onBack,
  onNavigate,
}) => {
  const {
    candidatures,
    submitCandidature,
    resolveCorrection,
    completeCandidateFormalites,
  } = useApplication();
  const { currentUser, currentRole } = useAuth();

  const [selectedDoc, setSelectedDoc] = useState<Justificatif | null>(null);
  const [reponseCorrection, setReponseCorrection] = useState('');
  const [uploadedReplacement, setUploadedReplacement] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'projet' | 'dossier' | 'justificatifs' | 'historique'>('projet');
  const [showReceiptModal, setShowReceiptModal] = useState(false);
  const [charteChecked, setCharteChecked] = useState(false);
  const [ethiqueChecked, setEthiqueChecked] = useState(false);

  const candidature = candidatures.find((c) => c.id === candidatureId);

  if (!candidature) {
    return (
      <div className="max-w-4xl mx-auto py-12 px-4 text-center">
        <p className="text-slate-600 text-sm">Dossier de candidature doctorale introuvable.</p>
        <button
          onClick={onBack}
          className="mt-4 px-4 py-2 bg-blue-700 text-white rounded-lg text-xs font-semibold cursor-pointer"
        >
          Retour aux candidatures
        </button>
      </div>
    );
  }

  // 6 Structured Chronological Doctoral Workflow Stages strictly matching the official process:
  // 1. Candidat — Soumission du dossier
  // 2. Administrateur — Vérification administrative (Si incomplet : correction demandée)
  // 3. Directeur de thèse — Évaluation scientifique (Avis favorable, sous réserve ou défavorable)
  // 4. Directeur du CEDoc — Décision d'admission (Admission favorable ou rejet)
  // 5. Candidat — Formalités d'inscription (Complète les éventuelles formalités finales après son admission)
  // 6. Administration — Inscription définitive (Vérification finale, confirmation et notification au doctorant)
  const workflowStages = [
    {
      num: 1,
      id: 'soumission',
      actor: 'Candidat',
      title: 'Soumission du dossier',
      label: '1. Candidat — Soumission',
      sublabel: 'Dépôt du projet de thèse et des pièces justificatives.',
      isCompleted: candidature.statut !== 'brouillon',
      isCurrent: candidature.statut === 'brouillon',
    },
    {
      num: 2,
      id: 'verification_administrative',
      actor: 'Administrateur',
      title: 'Vérification administrative',
      label: '2. Administrateur — Vérification',
      sublabel: 'Contrôle des diplômes, pièces et conditions d’éligibilité.',
      badgeNote: 'Si incomplet : correction demandée',
      isCompleted:
        candidature.statut !== 'brouillon' &&
        candidature.statut !== 'soumis' &&
        !(candidature.statut === 'correction_demandee' && candidature.corrections[0]?.typeCorrection === 'administrative'),
      isCurrent:
        candidature.statut === 'soumis' ||
        (candidature.statut === 'correction_demandee' && candidature.corrections[0]?.typeCorrection === 'administrative'),
      hasAlert: candidature.statut === 'correction_demandee' && candidature.corrections[0]?.typeCorrection === 'administrative',
    },
    {
      num: 3,
      id: 'evaluation_scientifique',
      actor: 'Dir. de thèse',
      title: 'Évaluation scientifique',
      label: '3. Directeur de thèse — Évaluation',
      sublabel: 'Examen de faisabilité et capacité d’encadrement.',
      badgeNote: 'Avis : fav. / réserve / défav.',
      isCompleted:
        Boolean(candidature.projetThese.avisDirecteurThese?.dateAvis && candidature.projetThese.avisDirecteurThese.avis !== 'en_attente') &&
        (candidature.statut === 'decision_direction' ||
          candidature.statut === 'admis' ||
          candidature.statut === 'valide' ||
          (candidature.statut === 'rejete' && Boolean(candidature.projetThese.decisionDirection?.dateDecision))),
      isCurrent:
        candidature.statut === 'evaluation_scientifique' ||
        (candidature.statut === 'correction_demandee' && candidature.corrections[0]?.typeCorrection === 'scientifique'),
      hasAlert: candidature.statut === 'correction_demandee' && candidature.corrections[0]?.typeCorrection === 'scientifique',
    },
    {
      num: 4,
      id: 'decision_direction',
      actor: 'Dir. CEDoc',
      title: 'Décision d’admission',
      label: '4. Directeur CEDoc — Décision',
      sublabel: 'Examen de conformité et décision autorisée.',
      badgeNote: 'Admission favorable ou rejet',
      isCompleted:
        candidature.statut === 'admis' ||
        candidature.statut === 'valide' ||
        (candidature.statut === 'rejete' && Boolean(candidature.projetThese.decisionDirection?.dateDecision)),
      isCurrent: candidature.statut === 'decision_direction',
      isFailure: candidature.statut === 'rejete' && Boolean(candidature.projetThese.decisionDirection?.dateDecision),
    },
    {
      num: 5,
      id: 'formalites_inscription',
      actor: 'Candidat',
      title: 'Formalités d’inscription',
      label: '5. Candidat — Formalités',
      sublabel: 'Charte des thèses et engagements éthiques.',
      badgeNote: 'Post-admission CEDoc',
      isCompleted:
        Boolean(candidature.formalitesInscription?.charteTheseSignee) ||
        candidature.statut === 'valide',
      isCurrent:
        candidature.statut === 'admis' &&
        !candidature.formalitesInscription?.charteTheseSignee,
    },
    {
      num: 6,
      id: 'inscription_definitive',
      actor: 'Administration',
      title: 'Inscription définitive',
      label: '6. Administration — Inscription',
      sublabel:
        candidature.statut === 'valide'
          ? `N° ${candidature.projetThese.decisionDirection?.numeroInscriptionDoctorale || 'Attribué'}`
          : 'Vérification finale & immatriculation officielle.',
      isCompleted: candidature.statut === 'valide',
      isCurrent:
        candidature.statut === 'admis' &&
        Boolean(candidature.formalitesInscription?.charteTheseSignee),
      isSuccess: candidature.statut === 'valide',
    },
  ];

  const handleSendCorrection = () => {
    if (!reponseCorrection.trim()) return;

    let nouvellesPieces: Justificatif[] | undefined = undefined;
    if (uploadedReplacement) {
      nouvellesPieces = [
        {
          id: 'doc_rep_' + Date.now(),
          label: 'Justificatif / Projet de thèse révisé',
          code: 'projet_these',
          nomFichier: uploadedReplacement,
          taille: '2.4 Mo',
          dateUpload: new Date().toISOString().replace('T', ' ').substring(0, 16),
          statut: 'en_attente',
        },
      ];
    }

    resolveCorrection(candidature.id, reponseCorrection, nouvellesPieces);
    setReponseCorrection('');
    setUploadedReplacement(null);
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Top Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200">
        <div className="flex items-center gap-3">
          <button
            onClick={onBack}
            className="p-2 text-slate-500 hover:text-slate-800 hover:bg-slate-100 rounded-lg transition cursor-pointer"
            aria-label="Retour"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-mono text-xs font-bold text-slate-900 bg-slate-100 px-2.5 py-0.5 rounded border border-slate-200">
                {candidature.id}
              </span>
              <StatusBadge status={candidature.statut} />
              {candidature.statut === 'correction_demandee' && (
                <span className="bg-amber-100 text-amber-900 border border-amber-300 font-bold text-[11px] px-2 py-0.5 rounded-full animate-pulse flex items-center gap-1">
                  <AlertCircle className="w-3 h-3 text-amber-700" />
                  Action Requise du Candidat
                </span>
              )}
            </div>
            <h1 className="text-xl font-bold text-slate-900 mt-1">
              {candidature.projetThese.sujet}
            </h1>
          </div>
        </div>

        <div className="flex items-center gap-2 self-start sm:self-auto">
          {candidature.statut !== 'brouillon' && (
            <button
              onClick={() => setShowReceiptModal(true)}
              className="px-3.5 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 rounded-lg shadow-xs flex items-center gap-1.5 transition cursor-pointer"
            >
              <Printer className="w-4 h-4 text-slate-500" />
              <span>
                {candidature.statut === 'valide'
                  ? 'Attestation d’inscription doctorale'
                  : 'Récépissé de dépôt'}
              </span>
            </button>
          )}

          {candidature.statut === 'brouillon' && (
            <button
              onClick={() =>
                submitCandidature(
                  candidature.id,
                  `${currentUser?.prenom || 'Aymane'} ${currentUser?.nom || 'Bettaoui'}`
                )
              }
              className="px-4 py-2 text-xs font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-lg shadow-xs flex items-center gap-1.5 transition cursor-pointer"
            >
              <Send className="w-4 h-4" />
              <span>Soumettre définitivement</span>
            </button>
          )}
        </div>
      </div>

      {/* Structured Visual Progress Stepper Bar strictly adhering to the 6 official chronological stages */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-3">
          <div>
            <h2 className="text-xs font-bold uppercase tracking-wider text-slate-800">
              Ordre chronologique des étapes post-soumission (Processus officiel)
            </h2>
            <p className="text-[11px] text-slate-500">
              1. Soumission (Candidat) → 2. Vérification administrative (Admin) → 3. Évaluation scientifique (Dir. thèse) → 4. Décision d'admission (CEDoc) → 5. Formalités (Candidat) → 6. Inscription définitive (Admin).
            </p>
          </div>
          <div className="text-xs font-medium text-slate-600 font-mono">
            Soumis le : {candidature.dateSoumission || 'Non soumis'}
          </div>
        </div>

        {/* Multi-stage Progress Grid */}
        <div className="grid grid-cols-2 md:grid-cols-6 gap-3">
          {workflowStages.map((stage) => {
            let containerBg = 'bg-slate-50 border-slate-200 text-slate-600';
            let icon = <Clock className="w-4 h-4 text-slate-400" />;

            if (stage.isSuccess) {
              containerBg = 'bg-emerald-50 border-emerald-300 text-emerald-900';
              icon = <Award className="w-4 h-4 text-emerald-600" />;
            } else if (stage.isFailure) {
              containerBg = 'bg-rose-50 border-rose-300 text-rose-900';
              icon = <AlertCircle className="w-4 h-4 text-rose-600" />;
            } else if (stage.hasAlert) {
              containerBg = 'bg-amber-50 border-amber-300 text-amber-900';
              icon = <AlertCircle className="w-4 h-4 text-amber-600" />;
            } else if (stage.isCurrent) {
              containerBg = 'bg-blue-50 border-blue-400 text-blue-900 ring-2 ring-blue-500/20';
              icon = <Clock className="w-4 h-4 text-blue-600 animate-spin" />;
            } else if (stage.isCompleted) {
              containerBg = 'bg-slate-100/80 border-slate-300 text-slate-800';
              icon = <CheckCircle2 className="w-4 h-4 text-emerald-600" />;
            }

            return (
              <div
                key={stage.id}
                className={`p-3 rounded-xl border flex flex-col justify-between transition ${containerBg}`}
              >
                <div>
                  <div className="flex items-center justify-between gap-1">
                    <span className="text-[10px] font-mono font-bold uppercase opacity-75">
                      Étape {stage.num}
                    </span>
                    {icon}
                  </div>
                  <div className="mt-1 text-[10px] font-semibold text-blue-800 bg-white/70 px-1.5 py-0.5 rounded w-fit border border-slate-200/50">
                    {stage.actor}
                  </div>
                </div>

                <div className="mt-2.5">
                  <div className="text-xs font-bold leading-tight">{stage.title}</div>
                  <div className="text-[10px] mt-1 opacity-80 leading-snug line-clamp-2">{stage.sublabel}</div>
                  {stage.badgeNote && (
                    <div className="mt-1.5">
                      <span className="text-[9px] font-semibold px-1.5 py-0.5 rounded bg-slate-200/60 text-slate-700 block truncate">
                        {stage.badgeNote}
                      </span>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Candidate Admission Banner when in 'admis' */}
      {candidature.statut === 'admis' && (
        <div className="bg-teal-50 border-2 border-teal-300 rounded-2xl p-6 shadow-xs space-y-4">
          <div className="flex items-start gap-3">
            <div className="p-2.5 bg-teal-100 rounded-xl text-teal-800 shrink-0">
              <Award className="w-6 h-6" />
            </div>
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <h3 className="text-base font-bold text-teal-950">
                  Admission au Doctorat Prononcée par la Direction du CEDoc (Étape 4 validée)
                </h3>
                <span className="text-[10px] bg-teal-200 text-teal-900 font-bold px-2 py-0.5 rounded-full uppercase">
                  Admis au CEDoc
                </span>
              </div>
              <p className="text-xs text-teal-900 leading-relaxed font-medium">
                {candidature.projetThese.decisionDirection?.motifOuCommentaire ||
                  'Félicitations ! Votre dossier a reçu un avis scientifique favorable et votre admission a été validée par la Direction du CEDoc.'}
              </p>
            </div>
          </div>

          {/* Étape 5 : Formalités d’inscription du candidat */}
          <div className="bg-white rounded-xl border border-teal-200 p-5 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2">
                <FileCheck className="w-5 h-5 text-teal-700" />
                <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
                  5. Candidat — Formalités d’inscription
                </h4>
              </div>
              {candidature.formalitesInscription?.charteTheseSignee ? (
                <span className="text-[11px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 rounded-full flex items-center gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5" /> Formalités complétées
                </span>
              ) : (
                <span className="text-[11px] font-bold text-amber-700 bg-amber-50 border border-amber-200 px-2.5 py-0.5 rounded-full flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5" /> Action requise de votre part
                </span>
              )}
            </div>

            {!candidature.formalitesInscription?.charteTheseSignee ? (
              <div className="space-y-4">
                <p className="text-xs text-slate-600 leading-relaxed">
                  Avant la délivrance de votre immatriculation définitive par l'Administration (Étape 6), veuillez valider vos engagements réglementaires et signer la charte des thèses :
                </p>

                <div className="space-y-3 bg-slate-50 p-4 rounded-xl border border-slate-200">
                  <label className="flex items-start gap-3 text-xs text-slate-700 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={charteChecked}
                      onChange={(e) => setCharteChecked(e.target.checked)}
                      className="mt-0.5 h-4 w-4 rounded border-slate-300 text-teal-600 focus:ring-teal-500"
                    />
                    <span>
                      <strong>Charte des Thèses de l’USMBA :</strong> J'atteste avoir pris connaissance des règles académiques du CEDoc, des devoirs du doctorant et des engagements de mon directeur de thèse, et je les accepte sans réserve.
                    </span>
                  </label>

                  <label className="flex items-start gap-3 text-xs text-slate-700 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={ethiqueChecked}
                      onChange={(e) => setEthiqueChecked(e.target.checked)}
                      className="mt-0.5 h-4 w-4 rounded border-slate-300 text-teal-600 focus:ring-teal-500"
                    />
                    <span>
                      <strong>Engagement Déontologique & Intégrité Scientifique :</strong> Je certifie sur l’honneur l’authenticité des travaux présentés et m’engage à respecter la charte de recherche de l’université.
                    </span>
                  </label>
                </div>

                <div className="flex justify-end pt-1">
                  <button
                    disabled={!charteChecked || !ethiqueChecked}
                    onClick={() => {
                      completeCandidateFormalites(
                        candidature.id,
                        `${candidature.candidatNom} ${candidature.candidatPrenom}`
                      );
                    }}
                    className={`px-5 py-2.5 rounded-xl text-xs font-bold flex items-center gap-2 transition cursor-pointer ${
                      charteChecked && ethiqueChecked
                        ? 'bg-teal-700 hover:bg-teal-800 text-white shadow-xs'
                        : 'bg-slate-200 text-slate-400 cursor-not-allowed'
                    }`}
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    <span>Valider mes formalités d’inscription (Passer à l’Étape 6)</span>
                  </button>
                </div>
              </div>
            ) : (
              <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-lg text-xs text-emerald-900 flex items-center justify-between">
                <div>
                  <div className="font-semibold">Charte des thèses et engagement signés le {candidature.formalitesInscription.dateValidationFormalites}</div>
                  <div className="text-[11px] text-emerald-800 mt-0.5">
                    Vos formalités post-admission sont validées. Le dossier est entre les mains de l'Administration pour l'immatriculation finale (Étape 6).
                  </div>
                </div>
                <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 ml-3" />
              </div>
            )}
          </div>
        </div>
      )}

      {/* Completeness Checklist Panel */}
      <CompletenessChecklist
        candidature={candidature}
        defaultExpanded={false}
      />
      {candidature.statut === 'correction_demandee' && (
        <div className="bg-amber-50 border-2 border-amber-300 rounded-2xl p-6 shadow-sm space-y-4">
          <div className="flex items-start gap-3">
            <div className="p-2.5 bg-amber-100 rounded-xl text-amber-800 shrink-0">
              <AlertCircle className="w-6 h-6" />
            </div>
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <h3 className="text-base font-bold text-amber-950">
                  Action Requise : Demande de Régularisation sur votre Projet Doctoral
                </h3>
                <span className="text-[10px] bg-amber-200 text-amber-900 font-bold px-2 py-0.5 rounded-full uppercase">
                  {candidature.corrections[0]?.typeCorrection === 'scientifique'
                    ? 'Complément Scientifique'
                    : 'Pièce Administrative'}
                </span>
              </div>
              <p className="text-xs text-amber-900 leading-relaxed font-medium">
                {candidature.motifDecision ||
                  candidature.corrections[0]?.motif ||
                  'Des compléments sont nécessaires pour permettre la finalisation de l’évaluation de votre dossier.'}
              </p>
            </div>
          </div>

          <div className="bg-white p-5 rounded-xl border border-amber-200 space-y-4">
            <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
              Votre réponse & ré-expédition du dossier :
            </h4>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Note d’explication détaillée pour l'encadrant et la commission :
              </label>
              <textarea
                rows={3}
                value={reponseCorrection}
                onChange={(e) => setReponseCorrection(e.target.value)}
                placeholder="Exemple : J’ai révisé le document de projet doctoral en explicitant le protocole de simulation et les jeux de données..."
                className="w-full text-xs p-3 border border-slate-300 rounded-lg focus:ring-1 focus:ring-blue-600 focus:outline-hidden"
              />
            </div>

            <div className="space-y-2">
              <label className="block text-xs font-medium text-slate-700">
                Téléverser le projet de thèse révisé ou justificatif complémentaire
              </label>
              <div className="border border-dashed border-slate-300 rounded-lg p-4 bg-slate-50 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <UploadCloud className="w-5 h-5 text-slate-400" />
                  <span className="text-xs text-slate-600">
                    {uploadedReplacement || 'Aucun fichier sélectionné (PDF, max 5 Mo)'}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    setUploadedReplacement('Projet_These_Doctorale_Revisé_V2.pdf')
                  }
                  className="px-3 py-1.5 bg-slate-200 hover:bg-slate-300 text-slate-700 text-xs font-medium rounded-md cursor-pointer transition"
                >
                  {uploadedReplacement ? 'Fichier prêt' : 'Simuler sélection PDF'}
                </button>
              </div>
            </div>

            <div className="pt-2 flex items-center justify-end">
              <button
                type="button"
                onClick={handleSendCorrection}
                disabled={!reponseCorrection.trim()}
                className="px-5 py-2.5 bg-blue-700 hover:bg-blue-800 disabled:opacity-50 text-white rounded-lg text-xs font-semibold shadow-xs flex items-center gap-2 transition cursor-pointer"
              >
                <Send className="w-4 h-4" />
                <span>Renvoyer mon dossier corrigé pour réexamen</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Tabs Menu */}
      <div className="flex border-b border-slate-200 text-xs font-semibold">
        <button
          onClick={() => setActiveTab('projet')}
          className={`pb-3 px-4 transition cursor-pointer ${
            activeTab === 'projet'
              ? 'text-blue-700 border-b-2 border-blue-600'
              : 'text-slate-500 hover:text-slate-800'
          }`}
        >
          Projet Doctoral & Avis Scientifique
        </button>
        <button
          onClick={() => setActiveTab('dossier')}
          className={`pb-3 px-4 transition cursor-pointer ${
            activeTab === 'dossier'
              ? 'text-blue-700 border-b-2 border-blue-600'
              : 'text-slate-500 hover:text-slate-800'
          }`}
        >
          État civil & Cursus Master
        </button>
        <button
          onClick={() => setActiveTab('justificatifs')}
          className={`pb-3 px-4 transition cursor-pointer flex items-center gap-1.5 ${
            activeTab === 'justificatifs'
              ? 'text-blue-700 border-b-2 border-blue-600'
              : 'text-slate-500 hover:text-slate-800'
          }`}
        >
          <span>Pièces justificatives</span>
          <span className="bg-slate-100 text-slate-700 px-1.5 py-0.2 rounded font-mono text-[10px]">
            {candidature.justificatifs.length}
          </span>
        </button>
        <button
          onClick={() => setActiveTab('historique')}
          className={`pb-3 px-4 transition cursor-pointer flex items-center gap-1.5 ${
            activeTab === 'historique'
              ? 'text-blue-700 border-b-2 border-blue-600'
              : 'text-slate-500 hover:text-slate-800'
          }`}
        >
          <span>Historique des Événements</span>
          <span className="bg-slate-100 text-slate-700 px-1.5 py-0.2 rounded font-mono text-[10px]">
            {candidature.auditTrail.length}
          </span>
        </button>
      </div>

      {/* Tab 1: Projet Doctoral & Avis Scientifique */}
      {activeTab === 'projet' && (
        <div className="space-y-6">
          <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4 shadow-xs">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700 flex items-center gap-2">
                <Microscope className="w-4 h-4 text-purple-600" />
                Sujet & Laboratoire de Rattachement
              </h3>
              <span className="text-xs font-mono text-purple-800 bg-purple-50 px-2 py-0.5 rounded border border-purple-200">
                {candidature.projetThese.cedocRattachement}
              </span>
            </div>

            <div className="space-y-3 text-xs">
              <div>
                <span className="text-slate-500">Sujet de recherche doctoral :</span>
                <p className="font-bold text-slate-900 text-sm mt-0.5">
                  {candidature.projetThese.sujet}
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                <div>
                  <span className="text-slate-500">Directeur de Thèse pressenti :</span>
                  <p className="font-bold text-slate-900 mt-0.5">
                    {candidature.projetThese.directeurTheseNom}
                  </p>
                </div>
                <div>
                  <span className="text-slate-500">Laboratoire d’accueil :</span>
                  <p className="font-bold text-slate-900 mt-0.5">
                    {candidature.projetThese.laboratoireAccueil}
                  </p>
                </div>
              </div>

              <div className="pt-2">
                <span className="text-slate-500">Résumé scientifique du projet :</span>
                <p className="mt-1 text-slate-700 leading-relaxed bg-slate-50 p-3.5 rounded-xl border border-slate-200 text-xs">
                  {candidature.projetThese.resumeProjet}
                </p>
              </div>
            </div>
          </div>

          {/* Scientific Opinion & CEDoc Decision Panels */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-3 shadow-xs">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-700 flex items-center gap-2">
                <Microscope className="w-4 h-4 text-purple-600" />
                Avis du Directeur de Thèse
              </h4>

              {candidature.projetThese.avisDirecteurThese ? (
                <div className="space-y-2 text-xs">
                  <div className="flex items-center justify-between">
                    <span>Statut de l’avis :</span>
                    <strong className="uppercase font-semibold text-purple-800">
                      {candidature.projetThese.avisDirecteurThese.avis}
                    </strong>
                  </div>
                  <div className="flex items-center justify-between text-slate-500 font-mono text-[11px]">
                    <span>Date de l’avis :</span>
                    <span>{candidature.projetThese.avisDirecteurThese.dateAvis || '—'}</span>
                  </div>
                  {candidature.projetThese.avisDirecteurThese.commentaires && (
                    <p className="p-3 bg-purple-50/60 rounded-lg border border-purple-100 text-purple-950 text-xs italic">
                      « {candidature.projetThese.avisDirecteurThese.commentaires} »
                    </p>
                  )}
                </div>
              ) : (
                <p className="text-xs text-slate-500 italic py-2">
                  En attente de l’évaluation scientifique par l’encadrant.
                </p>
              )}
            </div>

            <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-3 shadow-xs">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-700 flex items-center gap-2">
                <Award className="w-4 h-4 text-blue-600" />
                Décision de la Direction du CEDoc
              </h4>

              {candidature.projetThese.decisionDirection ? (
                <div className="space-y-2 text-xs">
                  <div className="flex items-center justify-between">
                    <span>Décision finale :</span>
                    <strong className="uppercase font-semibold text-blue-800">
                      {candidature.projetThese.decisionDirection.decision}
                    </strong>
                  </div>
                  {candidature.projetThese.decisionDirection.numeroInscriptionDoctorale && (
                    <div className="flex items-center justify-between text-[11px] font-mono text-emerald-800 bg-emerald-50 p-2 rounded border border-emerald-200 font-bold">
                      <span>N° Inscription :</span>
                      <span>{candidature.projetThese.decisionDirection.numeroInscriptionDoctorale}</span>
                    </div>
                  )}
                  {candidature.projetThese.decisionDirection.motifOuCommentaire && (
                    <p className="p-3 bg-blue-50/60 rounded-lg border border-blue-100 text-blue-950 text-xs">
                      {candidature.projetThese.decisionDirection.motifOuCommentaire}
                    </p>
                  )}
                </div>
              ) : (
                <p className="text-xs text-slate-500 italic py-2">
                  La décision finale sera enregistrée par la Direction du CEDoc après émission des avis de recherche.
                </p>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Tab 2: État civil & Cursus Master */}
      {activeTab === 'dossier' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4 shadow-xs">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700 flex items-center gap-2">
              <User className="w-4 h-4 text-blue-600" />
              État Civil & Coordonnées du Doctorant
            </h3>

            <div className="grid grid-cols-2 gap-4 text-xs">
              <div>
                <span className="text-slate-500">Nom & Prénom :</span>
                <p className="font-bold text-slate-900 mt-0.5">
                  {candidature.candidatNom} {candidature.candidatPrenom}
                </p>
              </div>
              <div>
                <span className="text-slate-500">N° CNIE :</span>
                <p className="font-mono font-bold text-slate-900 mt-0.5">{candidature.cin}</p>
              </div>
              <div>
                <span className="text-slate-500">Code CNE / Massar :</span>
                <p className="font-mono font-bold text-slate-900 mt-0.5">{candidature.cne}</p>
              </div>
              <div>
                <span className="text-slate-500">Date & Lieu de naissance :</span>
                <p className="font-medium text-slate-800 mt-0.5">
                  {candidature.dateNaissance} à {candidature.lieuNaissance}
                </p>
              </div>
              <div>
                <span className="text-slate-500">E-mail :</span>
                <p className="font-medium text-slate-800 mt-0.5">{candidature.candidatEmail}</p>
              </div>
              <div>
                <span className="text-slate-500">Téléphone :</span>
                <p className="font-medium text-slate-800 mt-0.5">{candidature.candidatTelephone}</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4 shadow-xs">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700 flex items-center gap-2">
              <GraduationCap className="w-4 h-4 text-blue-600" />
              Diplôme Universitaire Requis pour le Doctorat
            </h3>

            <div className="space-y-3 text-xs">
              <div className="p-3 bg-slate-50 rounded-lg space-y-1 border border-slate-100">
                <div className="font-bold text-slate-900">
                  {candidature.parcoursAcademique.diplomeSuperieur}
                </div>
                <div className="flex items-center gap-3 text-slate-600">
                  <span>Moyenne générale : <strong className="font-mono text-slate-900">{candidature.parcoursAcademique.moyenneSup}/20</strong></span>
                  <span>·</span>
                  <span>Année d'obtention : <strong>{candidature.parcoursAcademique.anneeObtentionSup}</strong></span>
                </div>
                {candidature.parcoursAcademique.intitulePfe && (
                  <div className="text-[11px] text-slate-600 pt-1">
                    Mémoire PFE : <em>{candidature.parcoursAcademique.intitulePfe}</em>
                  </div>
                )}
              </div>

              {/* Explicit Legal Notice */}
              <div className="p-2.5 bg-amber-50/70 border border-amber-200 rounded-lg flex items-center justify-between text-[11px] text-amber-900">
                <span className="flex items-center gap-1.5 font-medium">
                  <ShieldCheck className="w-3.5 h-3.5 text-amber-700" />
                  Statut de contrôle des diplômes :
                </span>
                <span className="font-mono uppercase font-semibold text-amber-800">
                  Vérification manuelle requise
                </span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Tab 3: Justificatifs */}
      {activeTab === 'justificatifs' && (
        <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4 shadow-xs">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-slate-900">
              Documents et Pièces Justificatives Jointes ({candidature.justificatifs.length})
            </h3>
            <span className="text-xs text-slate-500">
              Cliquez pour prévisualiser les documents
            </span>
          </div>

          <div className="divide-y divide-slate-100">
            {candidature.justificatifs.map((doc) => (
              <div
                key={doc.id}
                onClick={() => setSelectedDoc(doc)}
                className="py-3.5 flex items-center justify-between gap-4 hover:bg-slate-50 px-3 rounded-lg transition cursor-pointer"
              >
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-blue-50 text-blue-700 rounded-lg">
                    <FileText className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="text-xs font-bold text-slate-900">{doc.label}</div>
                    <div className="text-[11px] text-slate-500 flex items-center gap-2 mt-0.5 font-mono">
                      <span>{doc.nomFichier}</span>
                      <span>·</span>
                      <span>{doc.taille}</span>
                      <span>·</span>
                      <span>Ajouté le {doc.dateUpload}</span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  {doc.statut === 'conforme' && (
                    <span className="text-xs text-emerald-700 font-semibold flex items-center gap-1 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                      <CheckCircle2 className="w-3.5 h-3.5" /> Conforme
                    </span>
                  )}
                  {doc.statut === 'non_conforme' && (
                    <span className="text-xs text-rose-700 font-semibold flex items-center gap-1 bg-rose-50 px-2 py-0.5 rounded border border-rose-200">
                      <AlertCircle className="w-3.5 h-3.5" /> Non conforme
                    </span>
                  )}
                  {doc.statut === 'en_attente' && (
                    <span className="text-xs text-slate-600 flex items-center gap-1 bg-slate-100 px-2 py-0.5 rounded">
                      <Clock className="w-3.5 h-3.5 text-slate-400" /> En attente de contrôle
                    </span>
                  )}
                  <span className="text-xs text-blue-700 hover:underline font-medium">
                    Consulter
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Tab 4: Historique des Événements */}
      {activeTab === 'historique' && (
        <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4 shadow-xs">
          <div>
            <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <History className="w-4 h-4 text-blue-600" />
              Chronologie des Événements & Traçabilité Officielle
            </h3>
            <p className="text-xs text-slate-500 mt-1">
              Historique complet et chronologique de toutes les étapes et décisions administratives et scientifiques.
            </p>
          </div>

          <div className="relative border-l-2 border-slate-200 ml-4 pl-6 space-y-6 pt-2">
            {candidature.auditTrail.map((log) => (
              <div key={log.id} className="relative">
                <span className="absolute -left-[31px] top-1 w-3.5 h-3.5 rounded-full bg-blue-600 border-2 border-white ring-2 ring-slate-100"></span>
                <div className="flex flex-wrap items-center gap-2 text-xs">
                  <span className="font-bold text-slate-900">{log.action}</span>
                  <span>·</span>
                  <span className="text-slate-500 font-mono">{log.date}</span>
                </div>
                <div className="text-xs text-slate-600 mt-1">
                  Par : <strong className="text-slate-800">{log.auteurNom}</strong>{' '}
                  <span className="text-slate-400">({log.auteurRole})</span>
                </div>
                {log.details && (
                  <p className="text-xs text-slate-600 bg-slate-50 p-2.5 rounded-lg border border-slate-100 mt-2 leading-relaxed">
                    {log.details}
                  </p>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Document Viewer Modal */}
      <DocumentViewerModal
        document={selectedDoc}
        onClose={() => setSelectedDoc(null)}
      />

      {/* Official Receipt / Registration Certificate Modal */}
      {showReceiptModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
          <div className="bg-white rounded-2xl max-w-xl w-full p-6 space-y-6 shadow-2xl border border-slate-200">
            <div className="flex items-center justify-between border-b border-slate-200 pb-4">
              <div className="flex items-center gap-2">
                <span className="w-6 h-6 rounded bg-emerald-600 text-white flex items-center justify-center text-xs font-bold">
                  🇲🇦
                </span>
                <div>
                  <h3 className="text-sm font-bold text-slate-900">
                    Royaume du Maroc — {candidature.statut === 'valide' ? 'Attestation d’Inscription Doctorale' : 'Récépissé de Dépôt de Dossier Doctoral'}
                  </h3>
                  <p className="text-[11px] text-slate-500">
                    Plateforme Nationale GCD 2.0 — {candidature.projetThese.cedocRattachement}
                  </p>
                </div>
              </div>
              <button
                onClick={() => setShowReceiptModal(false)}
                className="text-slate-400 hover:text-slate-600 p-1 rounded-md cursor-pointer"
              >
                ✕
              </button>
            </div>

            <div className="space-y-3 text-xs bg-slate-50 p-4 rounded-xl border border-slate-200 font-mono">
              <div className="flex justify-between">
                <span className="text-slate-500">N° de Dossier :</span>
                <strong className="text-slate-900">{candidature.id}</strong>
              </div>
              {candidature.projetThese.decisionDirection?.numeroInscriptionDoctorale && (
                <div className="flex justify-between text-emerald-800 font-bold bg-emerald-50 p-1.5 rounded">
                  <span>N° Inscription Doctorat :</span>
                  <span>{candidature.projetThese.decisionDirection.numeroInscriptionDoctorale}</span>
                </div>
              )}
              <div className="flex justify-between">
                <span className="text-slate-500">Doctorant :</span>
                <strong>{candidature.candidatNom} {candidature.candidatPrenom}</strong>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">CNIE / Massar :</span>
                <span>{candidature.cin} / {candidature.cne}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Directeur de Thèse :</span>
                <span>{candidature.projetThese.directeurTheseNom}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Laboratoire :</span>
                <span>{candidature.projetThese.laboratoireAccueil}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Date d’enregistrement :</span>
                <span>{candidature.dateSoumission || candidature.dateCreation}</span>
              </div>
            </div>

            <div className="flex justify-end gap-2">
              <button
                onClick={() => window.print()}
                className="px-4 py-2 bg-slate-800 text-white rounded-lg text-xs font-semibold hover:bg-slate-700 transition cursor-pointer"
              >
                Imprimer le document
              </button>
              <button
                onClick={() => setShowReceiptModal(false)}
                className="px-4 py-2 bg-slate-100 text-slate-700 rounded-lg text-xs font-medium hover:bg-slate-200 transition cursor-pointer"
              >
                Fermer
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
