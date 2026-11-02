/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { useApplication } from '../../context/ApplicationContext';
import { useAuth } from '../../context/AuthContext';
import { Candidature, Justificatif, AvisDirecteurThese } from '../../types';
import { StatusBadge } from '../common/Badge';
import { StatCard } from '../common/StatCard';
import { DocumentViewerModal } from '../common/DocumentViewerModal';
import { CompletenessChecklist } from '../common/CompletenessChecklist';
import {
  Search,
  CheckCircle2,
  AlertCircle,
  XCircle,
  FileText,
  Microscope,
  Eye,
  Building,
  UserCheck,
  Send,
  HelpCircle,
  Clock,
  Sparkles,
} from 'lucide-react';

export const DirecteurTheseDashboard: React.FC = () => {
  const { candidatures, submitScientificOpinion, updateJustificatifStatut } = useApplication();
  const { currentUser } = useAuth();

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [selectedCandidature, setSelectedCandidature] = useState<Candidature | null>(null);
  const [selectedDoc, setSelectedDoc] = useState<Justificatif | null>(null);

  // Scientific Decision Modal State
  const [showOpinionModal, setShowOpinionModal] = useState(false);
  const [opinionType, setOpinionType] = useState<AvisDirecteurThese['avis']>('favorable');
  const [opinionComment, setOpinionComment] = useState('');

  // Assigned applications to this supervisor
  const myAssignedDossiers = candidatures.filter(
    (c) =>
      c.projetThese.directeurTheseId === currentUser?.id ||
      c.projetThese.directeurTheseNom.toLowerCase().includes(currentUser?.nom.toLowerCase() || '')
  );

  const displayList = myAssignedDossiers.length > 0 ? myAssignedDossiers : candidatures;

  const filtered = displayList.filter((c) => {
    const matchesSearch =
      c.id.toLowerCase().includes(search.toLowerCase()) ||
      c.candidatNom.toLowerCase().includes(search.toLowerCase()) ||
      c.candidatPrenom.toLowerCase().includes(search.toLowerCase()) ||
      c.projetThese.sujet.toLowerCase().includes(search.toLowerCase()) ||
      c.cin.toLowerCase().includes(search.toLowerCase());

    if (!matchesSearch) return false;
    if (statusFilter === 'all') return true;
    return c.statut === statusFilter;
  });

  const toEvaluateCount = displayList.filter(
    (c) => c.statut === 'evaluation_scientifique'
  ).length;
  const correctionCount = displayList.filter(
    (c) => c.statut === 'correction_demandee'
  ).length;
  const favorableCount = displayList.filter(
    (c) => c.projetThese.avisDirecteurThese?.avis === 'favorable' || c.statut === 'valide'
  ).length;

  const handleOpenOpinion = (c: Candidature, type: AvisDirecteurThese['avis']) => {
    setSelectedCandidature(c);
    setOpinionType(type);
    setOpinionComment('');
    setShowOpinionModal(true);
  };

  const handleConfirmOpinion = () => {
    if (!selectedCandidature) return;

    const authorName = `${currentUser?.prenom || 'Mohammed (Pr.)'} ${currentUser?.nom || 'El Fassi'}`;
    const isReserve = opinionType === 'favorable_reserve';

    submitScientificOpinion(
      selectedCandidature.id,
      opinionType,
      authorName,
      opinionComment || (opinionType === 'favorable' ? 'Avis scientifique favorable confirmé.' : 'Avis défavorable motivé.'),
      isReserve
    );

    setShowOpinionModal(false);
    setSelectedCandidature(null);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Title & Laboratory banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold uppercase tracking-wider text-purple-700 bg-purple-50 px-2 py-0.5 rounded border border-purple-200">
              Espace Directeur de Thèse
            </span>
            <span className="text-xs text-slate-500">
              {currentUser?.departement || 'Laboratoire d’Informatique & Systèmes Intelligents (LISI)'}
            </span>
          </div>
          <h1 className="text-2xl font-bold text-slate-900 mt-1">
            Évaluation Scientifique des Projets Doctoraux
          </h1>
        </div>

        <div className="flex items-center gap-2 text-xs font-mono bg-slate-100 px-3 py-1.5 rounded-lg text-slate-700">
          <UserCheck className="w-4 h-4 text-purple-600" />
          <span>Encadrant : {currentUser?.prenom} {currentUser?.nom}</span>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <StatCard
          label="À Évaluer Scientifiquement"
          value={toEvaluateCount}
          sublabel="En attente de votre avis"
          icon={<Microscope className="w-4 h-4 text-purple-600" />}
        />
        <StatCard
          label="Compléments Demandés"
          value={correctionCount}
          sublabel="Chez le candidat"
          icon={<AlertCircle className="w-4 h-4 text-amber-600" />}
        />
        <StatCard
          label="Avis Favorables Émis"
          value={favorableCount}
          sublabel="Capacité d’encadrement validée"
          icon={<CheckCircle2 className="w-4 h-4 text-emerald-600" />}
        />
      </div>

      {/* Search and Filters */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4">
        <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg overflow-x-auto">
          {[
            { id: 'all', label: 'Tous les projets assignés' },
            { id: 'evaluation_scientifique', label: 'À évaluer' },
            { id: 'correction_demandee', label: 'Correction demandée' },
            { id: 'decision_direction', label: 'Transmis au CEDoc' },
            { id: 'valide', label: 'Admis' },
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
            placeholder="Rechercher par candidat, sujet, CIN..."
            className="w-full text-xs pl-8 pr-3 py-2 border border-slate-300 rounded-lg focus:ring-1 focus:ring-blue-600 focus:outline-hidden bg-white"
          />
          <Search className="w-4 h-4 text-slate-400 absolute left-2.5 top-2.5" />
        </div>
      </div>

      {/* Doctoral Projects Table */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 font-semibold uppercase tracking-wider text-[10px]">
              <tr>
                <th className="px-4 py-3.5">N° Dossier</th>
                <th className="px-4 py-3.5">Candidat</th>
                <th className="px-4 py-3.5">Diplôme & Cursus Requis</th>
                <th className="px-4 py-3.5">Sujet de Recherche Doctoral</th>
                <th className="px-4 py-3.5">Statut Workflow</th>
                <th className="px-4 py-3.5 text-right">Avis Scientifique</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-6 py-12 text-center text-slate-500 text-xs">
                    Aucun projet doctoral ne correspond à vos critères de recherche.
                  </td>
                </tr>
              ) : (
                filtered.map((c) => (
                  <tr key={c.id} className="hover:bg-slate-50/80 transition">
                    <td className="px-4 py-3 font-mono font-bold text-slate-900 whitespace-nowrap">
                      {c.id}
                    </td>

                    <td className="px-4 py-3 font-semibold text-slate-800">
                      <div>{c.candidatNom} {c.candidatPrenom}</div>
                      <div className="text-[11px] text-slate-500 font-normal">{c.candidatEmail}</div>
                      <div className="text-[10px] text-slate-400 font-mono">CIN : {c.cin}</div>
                    </td>

                    <td className="px-4 py-3">
                      <div className="font-semibold text-slate-800 truncate max-w-xs">
                        {c.parcoursAcademique.diplomeSuperieur}
                      </div>
                      <div className="text-[11px] text-slate-500">
                        Moyenne : <strong className="font-mono text-slate-800">{c.parcoursAcademique.moyenneSup}/20</strong>
                      </div>
                    </td>

                    <td className="px-4 py-3 max-w-xs">
                      <div className="font-semibold text-slate-900 line-clamp-2">
                        {c.projetThese.sujet}
                      </div>
                      <div className="text-[10px] text-slate-500 mt-0.5 truncate">
                        Labo : {c.projetThese.laboratoireAccueil}
                      </div>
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
                          <span>Examiner le projet</span>
                        </button>

                        {c.statut === 'evaluation_scientifique' && (
                          <>
                            <button
                              onClick={() => handleOpenOpinion(c, 'favorable')}
                              title="Émettre un avis favorable (capacité validée)"
                              className="px-2 py-1.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 rounded text-xs font-semibold flex items-center gap-1 transition cursor-pointer"
                            >
                              <CheckCircle2 className="w-3.5 h-3.5" />
                              <span className="hidden lg:inline">Avis Favorable</span>
                            </button>

                            <button
                              onClick={() => handleOpenOpinion(c, 'favorable_reserve')}
                              title="Avis sous réserve de compléments méthodologiques"
                              className="p-1.5 bg-orange-50 hover:bg-orange-100 text-orange-700 rounded transition cursor-pointer"
                            >
                              <AlertCircle className="w-4 h-4" />
                            </button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Review Drawer / Modal */}
      {selectedCandidature && !showOpinionModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-end bg-slate-900/40 backdrop-blur-xs">
          <div className="bg-white w-full max-w-2xl h-full shadow-2xl flex flex-col overflow-hidden animate-in slide-in-from-right duration-200">
            {/* Drawer Header */}
            <div className="p-5 border-b border-slate-200 flex items-center justify-between bg-slate-50">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-purple-100 text-purple-700 rounded-lg">
                  <Microscope className="w-5 h-5" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs font-bold text-slate-900">
                      {selectedCandidature.id}
                    </span>
                    <StatusBadge status={selectedCandidature.statut} size="sm" />
                  </div>
                  <h3 className="text-sm font-bold text-slate-900 mt-0.5">
                    Projet de thèse : {selectedCandidature.candidatNom} {selectedCandidature.candidatPrenom}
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
                className="border border-purple-200 bg-purple-50/20"
                defaultExpanded={false}
              />

              {/* Research Proposal Card */}
              <div className="bg-purple-50/60 p-5 rounded-xl border border-purple-200 space-y-3">
                <div className="font-bold text-purple-950 uppercase tracking-wider text-[11px] flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-purple-700" />
                  Détails du Projet de Recherche Doctoral
                </div>
                <div>
                  <span className="text-slate-500">Intitulé du Sujet :</span>
                  <p className="font-bold text-slate-900 text-sm mt-0.5">
                    {selectedCandidature.projetThese.sujet}
                  </p>
                </div>
                <div>
                  <span className="text-slate-500">Laboratoire d’Accueil :</span>
                  <p className="font-semibold text-slate-800">
                    {selectedCandidature.projetThese.laboratoireAccueil}
                  </p>
                </div>
                <div>
                  <span className="text-slate-500">Résumé Scientifique & Objectifs :</span>
                  <p className="text-slate-700 mt-1 leading-relaxed bg-white p-3 rounded-lg border border-purple-100">
                    {selectedCandidature.projetThese.resumeProjet}
                  </p>
                </div>
                {selectedCandidature.projetThese.motsCles?.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {selectedCandidature.projetThese.motsCles.map((kw, i) => (
                      <span
                        key={i}
                        className="bg-purple-100/80 text-purple-900 px-2 py-0.5 rounded text-[11px] font-medium"
                      >
                        #{kw}
                      </span>
                    ))}
                  </div>
                )}
              </div>

              {/* Master Degree Highlights */}
              <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 space-y-2">
                <div className="font-bold text-slate-800 uppercase tracking-wider text-[11px]">
                  Prérequis Universitaires du Candidat
                </div>
                <div className="grid grid-cols-2 gap-3 text-slate-700">
                  <div>Diplôme : <strong>{selectedCandidature.parcoursAcademique.diplomeSuperieur}</strong></div>
                  <div>Moyenne : <strong className="font-mono">{selectedCandidature.parcoursAcademique.moyenneSup}/20</strong></div>
                  <div>Spécialité : <strong>{selectedCandidature.parcoursAcademique.specialiteSup}</strong></div>
                  <div>Établissement : <strong>{selectedCandidature.parcoursAcademique.etablissementOrigine}</strong></div>
                </div>
                {selectedCandidature.parcoursAcademique.intitulePfe && (
                  <div className="pt-1 text-[11px] text-slate-600">
                    Intitulé PFE / Mémoire : <em>{selectedCandidature.parcoursAcademique.intitulePfe}</em>
                  </div>
                )}
              </div>

              {/* Documents attached */}
              <div className="space-y-3">
                <div className="font-bold text-slate-800 uppercase tracking-wider text-[11px]">
                  Documents du Dossier ({selectedCandidature.justificatifs.length})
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
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => setSelectedDoc(doc)}
                          className="px-2.5 py-1 bg-slate-100 hover:bg-slate-200 rounded text-slate-700 font-medium cursor-pointer"
                        >
                          Consulter
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Drawer Actions */}
            <div className="p-4 border-t border-slate-200 bg-slate-50 flex items-center justify-between gap-2">
              <button
                onClick={() => setSelectedCandidature(null)}
                className="px-3.5 py-2 text-xs font-medium text-slate-600 hover:bg-slate-200 rounded-lg cursor-pointer"
              >
                Fermer
              </button>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => handleOpenOpinion(selectedCandidature, 'favorable_reserve')}
                  className="px-3 py-2 text-xs font-semibold text-orange-800 bg-orange-100 hover:bg-orange-200 rounded-lg flex items-center gap-1.5 cursor-pointer"
                >
                  <AlertCircle className="w-3.5 h-3.5" />
                  <span>Demander compléments</span>
                </button>

                <button
                  onClick={() => handleOpenOpinion(selectedCandidature, 'defavorable')}
                  className="px-3 py-2 text-xs font-semibold text-rose-800 bg-rose-100 hover:bg-rose-200 rounded-lg flex items-center gap-1.5 cursor-pointer"
                >
                  <XCircle className="w-3.5 h-3.5" />
                  <span>Avis Défavorable</span>
                </button>

                <button
                  onClick={() => handleOpenOpinion(selectedCandidature, 'favorable')}
                  className="px-4 py-2 text-xs font-semibold text-white bg-emerald-600 hover:bg-emerald-700 rounded-lg shadow-xs flex items-center gap-1.5 cursor-pointer"
                >
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>Émettre Avis Favorable</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Scientific Assessment Modal */}
      {showOpinionModal && selectedCandidature && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 space-y-5 shadow-2xl border border-slate-200 animate-in zoom-in-95 duration-150">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                <Microscope className="w-5 h-5 text-purple-700" />
                <span>Évaluation Scientifique du Projet Doctoral</span>
              </h3>
              <button
                onClick={() => setShowOpinionModal(false)}
                className="text-slate-400 hover:text-slate-600 text-sm cursor-pointer"
              >
                ✕
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 space-y-1">
                <div>Dossier : <strong className="font-mono text-slate-900">{selectedCandidature.id}</strong></div>
                <div>Candidat : <strong>{selectedCandidature.candidatNom} {selectedCandidature.candidatPrenom}</strong></div>
                <div>Sujet : <em>{selectedCandidature.projetThese.sujet}</em></div>
              </div>

              <div>
                <label className="block font-medium text-slate-700 mb-1">
                  Nature de l'avis scientifique :
                </label>
                <div className="grid grid-cols-3 gap-2">
                  <button
                    type="button"
                    onClick={() => setOpinionType('favorable')}
                    className={`p-2.5 rounded-lg border text-xs font-semibold text-center cursor-pointer transition ${
                      opinionType === 'favorable'
                        ? 'bg-emerald-50 border-emerald-500 text-emerald-800 ring-1 ring-emerald-500'
                        : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    Avis Favorable
                  </button>
                  <button
                    type="button"
                    onClick={() => setOpinionType('favorable_reserve')}
                    className={`p-2.5 rounded-lg border text-xs font-semibold text-center cursor-pointer transition ${
                      opinionType === 'favorable_reserve'
                        ? 'bg-orange-50 border-orange-500 text-orange-800 ring-1 ring-orange-500'
                        : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    Sous réserve
                  </button>
                  <button
                    type="button"
                    onClick={() => setOpinionType('defavorable')}
                    className={`p-2.5 rounded-lg border text-xs font-semibold text-center cursor-pointer transition ${
                      opinionType === 'defavorable'
                        ? 'bg-rose-50 border-rose-500 text-rose-800 ring-1 ring-rose-500'
                        : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    Défavorable
                  </button>
                </div>
              </div>

              <div>
                <label className="block font-medium text-slate-700 mb-1">
                  Commentaires scientifiques / Recommandations de recherche :
                </label>
                <textarea
                  rows={4}
                  value={opinionComment}
                  onChange={(e) => setOpinionComment(e.target.value)}
                  placeholder={
                    opinionType === 'favorable'
                      ? 'Ex: Projet de thèse rigoureux et innovant. Capacité d’accueil du laboratoire LISI confirmée.'
                      : opinionType === 'favorable_reserve'
                      ? 'Ex: Le candidat doit enrichir la méthodologie d’expérimentation et préciser la revue de l’état de l’art...'
                      : 'Ex: Sujet hors périmètre des axes prioritaires du laboratoire ou niveau de prérequis insuffisant.'
                  }
                  className="w-full p-2.5 border border-slate-300 rounded-lg focus:ring-1 focus:ring-blue-600 focus:outline-hidden"
                />
              </div>

              {opinionType === 'favorable' && (
                <div className="p-3 bg-emerald-50/70 border border-emerald-200 rounded-lg text-emerald-900 text-[11px] flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" />
                  <span>
                    En validant, vous confirmez que votre quota d’encadrement doctoral autorise l’accueil de ce chercheur.
                  </span>
                </div>
              )}
            </div>

            <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setShowOpinionModal(false)}
                className="px-4 py-2 text-xs font-medium text-slate-600 hover:bg-slate-100 rounded-lg cursor-pointer"
              >
                Annuler
              </button>

              <button
                type="button"
                onClick={handleConfirmOpinion}
                className="px-5 py-2 text-xs font-semibold text-white bg-purple-700 hover:bg-purple-800 rounded-lg shadow-xs transition cursor-pointer"
              >
                Valider et transmettre au CEDoc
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
