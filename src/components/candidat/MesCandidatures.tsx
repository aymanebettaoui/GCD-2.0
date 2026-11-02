/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { useApplication } from '../../context/ApplicationContext';
import { useAuth } from '../../context/AuthContext';
import { ViewType, ApplicationStatus } from '../../types';
import { StatusBadge } from '../common/Badge';
import { Search, PlusCircle, Calendar, ArrowRight, FileText, AlertCircle } from 'lucide-react';

interface MesCandidaturesProps {
  onNavigate: (view: ViewType) => void;
  onSelectCandidature: (id: string) => void;
}

export const MesCandidatures: React.FC<MesCandidaturesProps> = ({
  onNavigate,
  onSelectCandidature,
}) => {
  const { candidatures } = useApplication();
  const { currentUser } = useAuth();
  const [filter, setFilter] = useState<string>('all');
  const [search, setSearch] = useState<string>('');

  // Filter for candidate
  const myApplications = candidatures.filter(
    (c) => c.candidatEmail === currentUser?.email || c.candidatNom === currentUser?.nom
  );
  const displayList = myApplications.length > 0 ? myApplications : candidatures;

  const filtered = displayList.filter((c) => {
    const matchesSearch =
      c.id.toLowerCase().includes(search.toLowerCase()) ||
      c.filiereChoisieTitre.toLowerCase().includes(search.toLowerCase()) ||
      c.campagneTitre.toLowerCase().includes(search.toLowerCase());

    if (!matchesSearch) return false;

    if (filter === 'all') return true;
    if (filter === 'en_cours') {
      return (
        c.statut === 'soumis' ||
        c.statut === 'verification_administrative' ||
        c.statut === 'evaluation_scientifique' ||
        c.statut === 'decision_direction'
      );
    }
    if (filter === 'correction') return c.statut === 'correction_demandee';
    if (filter === 'valide') return c.statut === 'valide' || c.statut === 'admis';
    if (filter === 'brouillon') return c.statut === 'brouillon';
    return true;
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Mes Candidatures</h1>
          <p className="text-xs sm:text-sm text-slate-600 mt-1">
            Consultez le statut d'instruction de l'ensemble de vos vœux et téléversez vos pièces complémentaires.
          </p>
        </div>

        <button
          onClick={() => onNavigate('nouvelle_candidature')}
          className="px-4 py-2.5 bg-blue-700 hover:bg-blue-800 text-white rounded-xl text-xs font-semibold shadow-xs flex items-center gap-2 transition cursor-pointer self-start sm:self-auto"
        >
          <PlusCircle className="w-4 h-4" />
          <span>Nouvelle candidature</span>
        </button>
      </div>

      {/* Filter and Search Bar */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        {/* Segmented Filter Buttons */}
        <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg overflow-x-auto">
          {[
            { id: 'all', label: 'Toutes' },
            { id: 'en_cours', label: 'En instruction' },
            { id: 'correction', label: 'Correction demandée' },
            { id: 'valide', label: 'Validées' },
            { id: 'brouillon', label: 'Brouillons' },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setFilter(tab.id)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition whitespace-nowrap cursor-pointer ${
                filter === tab.id
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Search */}
        <div className="relative w-full sm:w-72">
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Rechercher par N° ou filière..."
            className="w-full text-xs pl-8 pr-3 py-2 border border-slate-300 rounded-lg focus:ring-1 focus:ring-blue-600 focus:outline-hidden bg-white"
          />
          <Search className="w-4 h-4 text-slate-400 absolute left-2.5 top-2.5" />
        </div>
      </div>

      {/* Applications List */}
      {filtered.length === 0 ? (
        <div className="bg-white rounded-xl border border-slate-200 p-12 text-center space-y-3">
          <FileText className="w-10 h-10 text-slate-300 mx-auto" />
          <h3 className="text-sm font-semibold text-slate-800">Aucune candidature trouvée</h3>
          <p className="text-xs text-slate-500 max-w-sm mx-auto">
            Aucun dossier ne correspond à vos critères de recherche. Vous pouvez initier un nouveau dossier d'inscription dès maintenant.
          </p>
          <button
            onClick={() => onNavigate('nouvelle_candidature')}
            className="mt-2 px-4 py-2 bg-blue-700 text-white rounded-lg text-xs font-semibold hover:bg-blue-800 transition"
          >
            Déposer une candidature
          </button>
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((cand) => (
            <div
              key={cand.id}
              onClick={() => onSelectCandidature(cand.id)}
              className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs hover:border-blue-400 hover:shadow-sm transition cursor-pointer flex flex-col md:flex-row md:items-center justify-between gap-4"
            >
              <div className="space-y-2 min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-mono text-xs font-bold text-slate-900 bg-slate-50 px-2 py-0.5 rounded border border-slate-200">
                    {cand.id}
                  </span>
                  <StatusBadge status={cand.statut} />
                  {cand.statut === 'correction_demandee' && (
                    <span className="text-[11px] text-orange-700 font-semibold flex items-center gap-1">
                      <AlertCircle className="w-3.5 h-3.5" /> Action requise
                    </span>
                  )}
                </div>

                <div>
                  <h3 className="text-base font-bold text-slate-900 hover:text-blue-700 transition">
                    {cand.filiereChoisieTitre}
                  </h3>
                  <p className="text-xs text-slate-600 mt-0.5">{cand.campagneTitre}</p>
                </div>

                <div className="flex flex-wrap items-center gap-4 text-xs text-slate-500 pt-1">
                  <span className="flex items-center gap-1">
                    <Calendar className="w-3.5 h-3.5 text-slate-400" />
                    Créé le : <strong className="text-slate-700 font-mono">{cand.dateCreation}</strong>
                  </span>
                  <span>·</span>
                  <span>
                    Dernière modification : <strong className="text-slate-700 font-mono">{cand.dateDerniereModification}</strong>
                  </span>
                  <span>·</span>
                  <span>
                    Pièces jointes : <strong className="text-slate-700 font-mono">{cand.justificatifs.length}</strong>
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-3 shrink-0 self-end md:self-center">
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    onSelectCandidature(cand.id);
                  }}
                  className="px-4 py-2 bg-blue-50 hover:bg-blue-100 text-blue-700 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition"
                >
                  <span>Suivre le dossier</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
