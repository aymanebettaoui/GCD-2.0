/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { useApplication } from '../../context/ApplicationContext';
import { useAuth } from '../../context/AuthContext';
import { Candidature, Justificatif } from '../../types';
import { StatusBadge } from '../common/Badge';
import { StatCard } from '../common/StatCard';
import { DocumentViewerModal } from '../common/DocumentViewerModal';
import { CompletenessChecklist } from '../common/CompletenessChecklist';
import { evaluateCompleteness } from '../../utils/completeness';
import {
  Search,
  CheckCircle2,
  AlertCircle,
  XCircle,
  Award,
  Eye,
  Building2,
  UserCheck,
  ShieldCheck,
  ShieldAlert,
  GraduationCap,
  Microscope,
  Send,
  BellRing,
} from 'lucide-react';

export const DirecteurDashboard: React.FC = () => {
  const { candidatures, recordDirectorDecision, updateJustificatifStatut, addToast } = useApplication();
  const { currentUser } = useAuth();

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [selectedCandidature, setSelectedCandidature] = useState<Candidature | null>(null);
  const [selectedDoc, setSelectedDoc] = useState<Justificatif | null>(null);

  // Decision Modal State
  const [showDecisionModal, setShowDecisionModal] = useState(false);
  const [decisionAction, setDecisionAction] = useState<'admis' | 'rejete'>('admis');
  const [decisionMotif, setDecisionMotif] = useState('');

  // CEDoc filter (can view all applications in this CEDoc)
  const filtered = candidatures.filter((c) => {
    const matchesSearch =
      c.id.toLowerCase().includes(search.toLowerCase()) ||
      c.candidatNom.toLowerCase().includes(search.toLowerCase()) ||
      c.candidatPrenom.toLowerCase().includes(search.toLowerCase()) ||
      c.projetThese.sujet.toLowerCase().includes(search.toLowerCase()) ||
      c.projetThese.laboratoireAccueil.toLowerCase().includes(search.toLowerCase()) ||
      c.cin.toLowerCase().includes(search.toLowerCase());

    if (!matchesSearch) return false;
    if (statusFilter === 'all') return true;
    return c.statut === statusFilter;
  });

  const readyForDecisionCount = candidatures.filter(
    (c) => c.statut === 'decision_direction'
  ).length;
  const admittedCount = candidatures.filter((c) => c.statut === 'admis').length;
  const validatedCount = candidatures.filter((c) => c.statut === 'valide').length;
  const inScientificReviewCount = candidatures.filter(
    (c) => c.statut === 'evaluation_scientifique'
  ).length;
  const rejectedCount = candidatures.filter((c) => c.statut === 'rejete').length;

  const handleOpenDecision = (c: Candidature, decision: 'admis' | 'rejete') => {
    if (decision === 'admis') {
      const report = evaluateCompleteness(c);
      if (!report.isReadyForDirectorDecision) {
        addToast(
          'error',
          'Action bloquée : Prérequis insatisfaits',
          report.blockersForDirector[0] || 'L’avis scientifique est obligatoire avant toute décision d’admission.'
        );
        return;
      }
    }

    setSelectedCandidature(c);
    setDecisionAction(decision);
    setDecisionMotif('');
    setShowDecisionModal(true);
  };

  const handleConfirmDecision = () => {
    if (!selectedCandidature) return;

    const authorName = `${currentUser?.prenom || 'Kawtar (Pr.)'} ${currentUser?.nom || 'El Amrani'}`;

    const success = recordDirectorDecision(
      selectedCandidature.id,
      decisionAction,
      authorName,
      decisionMotif ||
        (decisionAction === 'admis'
          ? 'Admission formelle au cycle doctoral validée avec avis favorable de la Direction du CEDoc.'
          : 'Candidature doctorale non retenue par la Direction du CEDoc.')
    );

    if (success) {
      setShowDecisionModal(false);
      setSelectedCandidature(null);
    }
  };

  const handleSendReminderToSupervisor = (c: Candidature) => {
    addToast(
      'info',
      'Rappel officiel transmis',
      `Notification transmise à l’encadrant ${c.projetThese.directeurTheseNom} pour statuer sur le dossier ${c.id}.`
    );
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Title & CEDoc Direction identity */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold uppercase tracking-wider text-blue-700 bg-blue-50 px-2 py-0.5 rounded border border-blue-200">
              Direction du CEDoc
            </span>
            <span className="text-xs text-slate-500">
              {currentUser?.departement || 'Centre d’Études Doctorales — Sciences & Technologies'}
            </span>
          </div>
          <h1 className="text-2xl font-bold text-slate-900 mt-1">
            Supervision du Centre d'Études Doctorales & Décisions d'Admission
          </h1>
        </div>

        <div className="flex items-center gap-2 text-xs font-mono bg-slate-100 px-3 py-1.5 rounded-lg text-slate-700">
          <UserCheck className="w-4 h-4 text-blue-600" />
          <span>Directrice CEDoc : {currentUser?.prenom} {currentUser?.nom}</span>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
        <StatCard
          label="En Arbitrage CEDoc"
          value={readyForDecisionCount}
          sublabel="Avis d’encadrant reçu"
          icon={<Award className="w-4 h-4 text-blue-600" />}
        />
        <StatCard
          label="Admis au Doctorat"
          value={admittedCount}
          sublabel="En attente immatriculation"
          icon={<ShieldCheck className="w-4 h-4 text-teal-600" />}
        />
        <StatCard
          label="Inscriptions Finalisées"
          value={validatedCount}
          sublabel="Doctorants immatriculés"
          icon={<CheckCircle2 className="w-4 h-4 text-emerald-600" />}
        />
        <StatCard
          label="En Évaluation Thèse"
          value={inScientificReviewCount}
          sublabel="Chez les directeurs de thèse"
          icon={<Microscope className="w-4 h-4 text-purple-600" />}
        />
        <StatCard
          label="Dossiers Non Retenus"
          value={rejectedCount}
          sublabel="Avis négatif ou non éligible"
          icon={<XCircle className="w-4 h-4 text-rose-600" />}
        />
      </div>

      {/* Search and Filters */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4">
        <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg overflow-x-auto">
          {[
            { id: 'all', label: 'Toutes les candidatures' },
            { id: 'decision_direction', label: 'En arbitrage CEDoc' },
            { id: 'admis', label: 'Admis (CEDoc)' },
            { id: 'evaluation_scientifique', label: 'Évaluation scientifique' },
            { id: 'valide', label: 'Inscriptions finalisées' },
            { id: 'rejete', label: 'Non retenues' },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setStatusFilter(tab.id)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition whitespace-nowrap cursor-pointer ${
                statusFilter === tab.id
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="relative w-full sm:w-80">
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Rechercher par candidat, sujet, labo..."
            className="w-full text-xs pl-8 pr-3 py-2 border border-slate-300 rounded-lg focus:ring-1 focus:ring-blue-600 focus:outline-hidden bg-white"
          />
          <Search className="w-4 h-4 text-slate-400 absolute left-2.5 top-2.5" />
        </div>
      </div>

      {/* Applications Table */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 font-semibold uppercase tracking-wider text-[10px]">
              <tr>
                <th className="px-4 py-3.5">N° Dossier</th>
                <th className="px-4 py-3.5">Doctorant Postulant</th>
                <th className="px-4 py-3.5">Directeur de Thèse & Laboratoire</th>
                <th className="px-4 py-3.5">Avis Scientifique Encadrant</th>
                <th className="px-4 py-3.5">Statut Workflow</th>
                <th className="px-4 py-3.5 text-right">Décision Direction CEDoc</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-6 py-12 text-center text-slate-500 text-xs">
                    Aucune candidature ne correspond à ce filtre.
                  </td>
                </tr>
              ) : (
                filtered.map((c) => {
                  const avis = c.projetThese.avisDirecteurThese?.avis;

                  return (
                    <tr key={c.id} className="hover:bg-slate-50/80 transition">
                      <td className="px-4 py-3 font-mono font-bold text-slate-900 whitespace-nowrap">
                        {c.id}
                      </td>

                      <td className="px-4 py-3 font-semibold text-slate-800">
                        <div>{c.candidatNom} {c.candidatPrenom}</div>
                        <div className="text-[10px] text-slate-400 font-mono">CIN: {c.cin} · CNE: {c.cne}</div>
                      </td>

                      <td className="px-4 py-3">
                        <div className="font-semibold text-slate-800">
                          {c.projetThese.directeurTheseNom}
                        </div>
                        <div className="text-[10px] text-slate-500 truncate max-w-xs">
                          {c.projetThese.laboratoireAccueil}
                        </div>
                      </td>

                      <td className="px-4 py-3 whitespace-nowrap">
                        {avis === 'favorable' ? (
                          <span className="text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded text-[11px] font-semibold flex items-center gap-1 w-fit">
                            <CheckCircle2 className="w-3.5 h-3.5" /> Favorable
                          </span>
                        ) : avis === 'favorable_reserve' ? (
                          <span className="text-orange-700 bg-orange-50 border border-orange-200 px-2 py-0.5 rounded text-[11px] font-semibold flex items-center gap-1 w-fit">
                            <AlertCircle className="w-3.5 h-3.5" /> Sous réserve
                          </span>
                        ) : avis === 'defavorable' ? (
                          <span className="text-rose-700 bg-rose-50 border border-rose-200 px-2 py-0.5 rounded text-[11px] font-semibold flex items-center gap-1 w-fit">
                            <XCircle className="w-3.5 h-3.5" /> Défavorable
                          </span>
                        ) : (
                          <span className="text-slate-500 bg-slate-100 px-2 py-0.5 rounded text-[11px]">
                            En attente
                          </span>
                        )}
                      </td>

                      <td className="px-4 py-3 whitespace-nowrap">
                        <StatusBadge status={c.statut} size="sm" />
                      </td>

                      <td className="px-4 py-3 text-right whitespace-nowrap">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            onClick={() => setSelectedCandidature(c)}
                            className="px-2.5 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded text-xs font-medium flex items-center gap-1 transition cursor-pointer"
                          >
                            <Eye className="w-3.5 h-3.5" />
                            <span>Dossier</span>
                          </button>

                          {(c.statut === 'decision_direction' || c.statut === 'evaluation_scientifique') && (
                            <>
                              {evaluateCompleteness(c).isReadyForDirectorDecision ? (
                                <button
                                  onClick={() => handleOpenDecision(c, 'admis')}
                                  className="px-2.5 py-1.5 bg-teal-600 hover:bg-teal-700 text-white rounded text-xs font-semibold flex items-center gap-1 shadow-xs transition cursor-pointer"
                                  title="Prononcer l’admission formelle au cycle doctoral"
                                >
                                  <Award className="w-3.5 h-3.5" />
                                  <span>Prononcer Admission</span>
                                </button>
                              ) : (
                                <button
                                  disabled
                                  className="px-2.5 py-1.5 bg-slate-100 text-slate-400 rounded text-xs font-medium flex items-center gap-1 cursor-not-allowed border border-slate-200"
                                  title={evaluateCompleteness(c).blockersForDirector[0] || 'Avis scientifique obligatoire en attente'}
                                >
                                  <AlertCircle className="w-3.5 h-3.5 text-amber-500 shrink-0" />
                                  <span>Admission bloquée</span>
                                </button>
                              )}

                              <button
                                onClick={() => handleOpenDecision(c, 'rejete')}
                                className="p-1.5 bg-rose-50 hover:bg-rose-100 text-rose-700 rounded transition cursor-pointer"
                                title="Rejeter la candidature"
                              >
                                <XCircle className="w-4 h-4" />
                              </button>
                            </>
                          )}

                          {c.statut === 'admis' && (
                            <span className="text-[11px] font-semibold text-teal-800 bg-teal-50 border border-teal-200 px-2 py-1 rounded">
                              Admis (En attente immatriculation)
                            </span>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Review Drawer */}
      {selectedCandidature && !showDecisionModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-end bg-slate-900/40 backdrop-blur-xs">
          <div className="bg-white w-full max-w-2xl h-full shadow-2xl flex flex-col overflow-hidden animate-in slide-in-from-right duration-200">
            {/* Drawer Header */}
            <div className="p-5 border-b border-slate-200 flex items-center justify-between bg-slate-50">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-blue-100 text-blue-700 rounded-lg">
                  <GraduationCap className="w-5 h-5" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs font-bold text-slate-900">
                      {selectedCandidature.id}
                    </span>
                    <StatusBadge status={selectedCandidature.statut} size="sm" />
                  </div>
                  <h3 className="text-sm font-bold text-slate-900 mt-0.5">
                    {selectedCandidature.candidatNom} {selectedCandidature.candidatPrenom}
                  </h3>
                </div>
              </div>

              <button
                onClick={() => setSelectedCandidature(null)}
                className="text-slate-400 hover:text-slate-600 p-1.5 rounded-lg hover:bg-slate-200 cursor-pointer"
              >
                ✕
              </button>
            </div>

            {/* Drawer Content */}
            <div className="flex-1 overflow-y-auto p-6 space-y-6 text-xs">
              {/* Completeness Verification Panel */}
              <CompletenessChecklist
                candidature={selectedCandidature}
                className="border border-blue-200 bg-blue-50/20"
                defaultExpanded={true}
              />

              {/* Thesis Supervisor Opinion Card */}
              <div className="bg-purple-50/70 p-5 rounded-xl border border-purple-200 space-y-2">
                <div className="font-bold text-purple-950 uppercase tracking-wider text-[11px] flex items-center gap-1.5">
                  <Microscope className="w-4 h-4 text-purple-700" />
                  Avis du Directeur de Thèse Référent
                </div>
                <div className="grid grid-cols-2 gap-2 text-slate-800 pt-1">
                  <div>Directeur de Thèse : <strong>{selectedCandidature.projetThese.directeurTheseNom}</strong></div>
                  <div>Laboratoire : <strong>{selectedCandidature.projetThese.laboratoireAccueil}</strong></div>
                  <div>Avis Scientifique : <strong className="uppercase">{selectedCandidature.projetThese.avisDirecteurThese?.avis || 'En attente'}</strong></div>
                  <div>Date d’avis : <span className="font-mono">{selectedCandidature.projetThese.avisDirecteurThese?.dateAvis || '— (non signé)'}</span></div>
                </div>
                {selectedCandidature.projetThese.avisDirecteurThese?.commentaires && (
                  <div className="mt-2 p-3 bg-white rounded-lg border border-purple-100 text-slate-700 leading-relaxed">
                    « {selectedCandidature.projetThese.avisDirecteurThese.commentaires} »
                  </div>
                )}
              </div>

              {/* Research Proposal Summary */}
              <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 space-y-2">
                <div className="font-bold text-slate-800 uppercase tracking-wider text-[11px]">
                  Projet de Thèse Déposé
                </div>
                <p className="font-bold text-slate-900 text-sm">{selectedCandidature.projetThese.sujet}</p>
                <p className="text-slate-600 leading-relaxed text-[11px] bg-white p-3 rounded-lg border border-slate-200">
                  {selectedCandidature.projetThese.resumeProjet}
                </p>
              </div>

              {/* Justificatifs */}
              <div className="space-y-3">
                <div className="font-bold text-slate-800 uppercase tracking-wider text-[11px]">
                  Justificatifs Obligatoires
                </div>
                <div className="space-y-2">
                  {selectedCandidature.justificatifs.map((doc) => (
                    <div
                      key={doc.id}
                      className="p-3 border border-slate-200 rounded-xl bg-white flex items-center justify-between gap-3"
                    >
                      <div>
                        <div className="font-semibold text-slate-800">{doc.label}</div>
                        <div className="text-[11px] text-slate-500 font-mono mt-0.5">
                          {doc.nomFichier} · {doc.taille}
                        </div>
                      </div>
                      <button
                        onClick={() => setSelectedDoc(doc)}
                        className="px-2.5 py-1 bg-slate-100 hover:bg-slate-200 rounded text-slate-700 font-medium cursor-pointer"
                      >
                        Consulter
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Drawer Actions */}
            <div className="p-4 border-t border-slate-200 bg-slate-50 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <button
                onClick={() => setSelectedCandidature(null)}
                className="px-3.5 py-2 text-xs font-medium text-slate-600 hover:bg-slate-200 rounded-lg cursor-pointer"
              >
                Fermer
              </button>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  onClick={() => handleOpenDecision(selectedCandidature, 'rejete')}
                  className="px-3.5 py-2 text-xs font-semibold text-rose-800 bg-rose-100 hover:bg-rose-200 rounded-lg flex items-center gap-1.5 cursor-pointer"
                >
                  <XCircle className="w-3.5 h-3.5" />
                  <span>Rejeter la candidature</span>
                </button>

                {evaluateCompleteness(selectedCandidature).isReadyForDirectorDecision ? (
                  <button
                    onClick={() => handleOpenDecision(selectedCandidature, 'admis')}
                    className="px-4 py-2 text-xs font-semibold text-white bg-teal-600 hover:bg-teal-700 rounded-lg shadow-xs flex items-center gap-1.5 cursor-pointer"
                  >
                    <Award className="w-3.5 h-3.5" />
                    <span>Prononcer l’Admission au Doctorat</span>
                  </button>
                ) : (
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => handleSendReminderToSupervisor(selectedCandidature)}
                      className="px-3 py-2 text-xs font-semibold text-blue-800 bg-blue-100 hover:bg-blue-200 rounded-lg flex items-center gap-1.5 cursor-pointer"
                      title="Envoyer une notification de rappel à l’encadrant"
                    >
                      <BellRing className="w-3.5 h-3.5" />
                      <span>Relancer l’encadrant</span>
                    </button>
                    <button
                      disabled
                      className="px-4 py-2 text-xs font-semibold text-slate-400 bg-slate-200 rounded-lg cursor-not-allowed flex items-center gap-1.5 border border-slate-300"
                      title={evaluateCompleteness(selectedCandidature).blockersForDirector[0] || 'Avis scientifique obligatoire en attente'}
                    >
                      <AlertCircle className="w-3.5 h-3.5 text-amber-500" />
                      <span>Admission bloquée (Prérequis manquants)</span>
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Decision Modal */}
      {showDecisionModal && selectedCandidature && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 space-y-5 shadow-2xl border border-slate-200 animate-in zoom-in-95 duration-150">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                <Award className="w-5 h-5 text-teal-700" />
                <span>
                  {decisionAction === 'admis'
                    ? 'Prononcer l’Admission au Cycle Doctoral'
                    : 'Rejet Officiel de la Candidature par le CEDoc'}
                </span>
              </h3>
              <button
                onClick={() => setShowDecisionModal(false)}
                className="text-slate-400 hover:text-slate-600 text-sm cursor-pointer"
              >
                ✕
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 space-y-1">
                <div>Dossier : <strong className="font-mono text-slate-900">{selectedCandidature.id}</strong></div>
                <div>Doctorant : <strong>{selectedCandidature.candidatNom} {selectedCandidature.candidatPrenom}</strong></div>
                <div>Directeur de Thèse : <strong>{selectedCandidature.projetThese.directeurTheseNom}</strong></div>
              </div>

              <div>
                <label className="block font-medium text-slate-700 mb-1">
                  Observations et motifs officiels de la Direction du CEDoc :
                </label>
                <textarea
                  rows={3}
                  value={decisionMotif}
                  onChange={(e) => setDecisionMotif(e.target.value)}
                  placeholder={
                    decisionAction === 'admis'
                      ? 'Ex: Admission formelle prononcée suite à l’avis très favorable du laboratoire. Candidat éligible pour allocation doctorale.'
                      : 'Ex: Projet doctoral non retenu par la commission arbitrale du CEDoc.'
                  }
                  className="w-full p-2.5 border border-slate-300 rounded-lg focus:ring-1 focus:ring-blue-600 focus:outline-hidden"
                />
              </div>

              {decisionAction === 'admis' && (
                <div className="p-3 bg-teal-50 border border-teal-200 rounded-lg text-teal-950 text-[11px] space-y-1">
                  <div className="font-bold flex items-center gap-1">
                    <ShieldCheck className="w-3.5 h-3.5 text-teal-700" />
                    <span>Effet réglementaire de l’admission :</span>
                  </div>
                  <p className="leading-relaxed text-teal-800">
                    Cette décision valide formellement l’admission académique du candidat au CEDoc STI.
                    L’immatriculation administrative finale (génération du numéro officiel d'étudiant chercheur)
                    sera confirmée dans une étape distincte par l’Administration Doctorale.
                  </p>
                </div>
              )}
            </div>

            <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
              <button
                onClick={() => setShowDecisionModal(false)}
                className="px-3.5 py-2 text-xs font-medium text-slate-600 hover:bg-slate-100 rounded-lg cursor-pointer"
              >
                Annuler
              </button>
              <button
                onClick={handleConfirmDecision}
                className={`px-4 py-2 text-xs font-semibold rounded-lg text-white shadow-xs cursor-pointer ${
                  decisionAction === 'admis'
                    ? 'bg-teal-600 hover:bg-teal-700'
                    : 'bg-rose-700 hover:bg-rose-800'
                }`}
              >
                {decisionAction === 'admis' ? 'Confirmer l’Admission' : 'Confirmer le Rejet'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Document Inspector Modal */}
      <DocumentViewerModal
        document={selectedDoc}
        onClose={() => setSelectedDoc(null)}
      />
    </div>
  );
};
