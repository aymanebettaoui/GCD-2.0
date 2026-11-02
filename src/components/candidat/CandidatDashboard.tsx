/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { useApplication } from '../../context/ApplicationContext';
import { useAuth } from '../../context/AuthContext';
import { ViewType } from '../../types';
import { StatCard } from '../common/StatCard';
import { StatusBadge } from '../common/Badge';
import {
  FileText,
  AlertCircle,
  CheckCircle2,
  Clock,
  PlusCircle,
  ArrowRight,
  GraduationCap,
  Calendar,
  Sparkles,
} from 'lucide-react';

interface CandidatDashboardProps {
  onNavigate: (view: ViewType) => void;
  onSelectCandidature: (id: string) => void;
}

export const CandidatDashboard: React.FC<CandidatDashboardProps> = ({
  onNavigate,
  onSelectCandidature,
}) => {
  const { candidatures, campagnes } = useApplication();
  const { currentUser } = useAuth();

  // Filter candidatures belonging to current candidate (or all if demo testing)
  const myApplications = candidatures.filter(
    (c) => c.candidatEmail === currentUser?.email || c.candidatNom === currentUser?.nom
  );

  // If user has no applications in list, fallback to show demo applications
  const displayList = myApplications.length > 0 ? myApplications : candidatures.slice(0, 3);

  const pendingCount = displayList.filter(
    (c) =>
      c.statut === 'soumis' ||
      c.statut === 'verification_administrative' ||
      c.statut === 'evaluation_scientifique' ||
      c.statut === 'decision_direction'
  ).length;
  const correctionCount = displayList.filter((c) => c.statut === 'correction_demandee').length;
  const validatedCount = displayList.filter(
    (c) => c.statut === 'valide' || c.statut === 'admis'
  ).length;
  const draftCount = displayList.filter((c) => c.statut === 'brouillon').length;

  const urgentCorrection = displayList.find((c) => c.statut === 'correction_demandee');

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Welcome & Profile header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-200">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
            Espace Doctorant — Bonjour, {currentUser?.prenom || 'Aymane'}
          </h1>
          <p className="text-xs sm:text-sm text-slate-600 mt-1">
            Gérez vos projets doctoraux, suivez les avis scientifiques de votre directeur de thèse et les décisions d’inscription du CEDoc.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => onNavigate('nouvelle_candidature')}
            className="px-4 py-2.5 bg-blue-700 hover:bg-blue-800 text-white rounded-xl text-xs font-semibold shadow-xs flex items-center gap-2 transition cursor-pointer"
          >
            <PlusCircle className="w-4 h-4" />
            <span>Nouveau projet doctoral</span>
          </button>
        </div>
      </div>

      {/* Urgent Alert Banner if correction is requested */}
      {urgentCorrection && (
        <div className="p-4 bg-orange-50 border border-orange-200 rounded-xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 shadow-xs">
          <div className="flex items-start gap-3">
            <div className="p-2 bg-orange-100 rounded-lg text-orange-700 shrink-0">
              <AlertCircle className="w-5 h-5" />
            </div>
            <div>
              <div className="text-xs font-bold text-orange-950 uppercase tracking-wide">
                Action requise sur votre dossier {urgentCorrection.id}
              </div>
              <p className="text-xs text-orange-800 mt-0.5 leading-relaxed">
                L'administration a demandé une correction : « {urgentCorrection.motifDecision} »
              </p>
            </div>
          </div>
          <button
            onClick={() => onSelectCandidature(urgentCorrection.id)}
            className="px-4 py-2 bg-orange-600 hover:bg-orange-700 text-white text-xs font-semibold rounded-lg shrink-0 transition shadow-xs cursor-pointer"
          >
            Fournir les corrections
          </button>
        </div>
      )}

      {/* Key Metric cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          label="Dossiers en cours"
          value={pendingCount}
          sublabel="En attente d'instruction"
          icon={<Clock className="w-4 h-4 text-blue-600" />}
        />
        <StatCard
          label="Dossiers Validés"
          value={validatedCount}
          sublabel="Avis favorable commission"
          icon={<CheckCircle2 className="w-4 h-4 text-emerald-600" />}
        />
        <StatCard
          label="Corrections en attente"
          value={correctionCount}
          sublabel="À régulariser par vous"
          icon={<AlertCircle className="w-4 h-4 text-orange-600" />}
        />
        <StatCard
          label="Brouillons sauvegardés"
          value={draftCount}
          sublabel="Non encore soumis"
          icon={<FileText className="w-4 h-4 text-slate-500" />}
        />
      </div>

      {/* Main Two-Column Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left 2 Cols: My Active Applications */}
        <div className="lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-slate-900">
              Mes candidatures récentes ({displayList.length})
            </h2>
            <button
              onClick={() => onNavigate('mes_candidatures')}
              className="text-xs font-semibold text-blue-700 hover:text-blue-800 flex items-center gap-1 cursor-pointer"
            >
              <span>Voir tout l'historique</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="space-y-3">
            {displayList.map((cand) => (
              <div
                key={cand.id}
                onClick={() => onSelectCandidature(cand.id)}
                className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs hover:border-blue-300 hover:shadow-sm transition cursor-pointer flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="space-y-1.5 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs font-bold text-slate-900">{cand.id}</span>
                    <StatusBadge status={cand.statut} size="sm" />
                  </div>
                  <h3 className="text-sm font-bold text-slate-800 truncate">
                    {cand.filiereChoisieTitre}
                  </h3>
                  <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                    <span>{cand.campagneTitre}</span>
                    <span>·</span>
                    <span>Modifié le {cand.dateDerniereModification}</span>
                  </div>
                </div>

                <div className="flex items-center gap-3 shrink-0 self-end sm:self-center">
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      onSelectCandidature(cand.id);
                    }}
                    className="px-3.5 py-1.5 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition"
                  >
                    Détails & Suivi
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Right 1 Col: Open Admission Campaigns & Useful Info */}
        <div className="space-y-6">
          <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider flex items-center gap-2">
                <GraduationCap className="w-4 h-4 text-blue-600" />
                Campagnes à ne pas manquer
              </h3>
            </div>

            <div className="space-y-3">
              {campagnes.slice(0, 2).map((camp) => (
                <div key={camp.id} className="p-3 bg-slate-50 rounded-lg space-y-2 border border-slate-100">
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="font-mono font-semibold text-slate-500">{camp.code}</span>
                    <span className="text-emerald-700 font-medium">Clôture : {camp.dateFermeture}</span>
                  </div>
                  <h4 className="text-xs font-bold text-slate-800 leading-snug">{camp.titre}</h4>
                  <div className="flex items-center justify-between text-xs pt-1">
                    <span className="text-slate-500 text-[11px]">{camp.placesDisponibles} places</span>
                    <button
                      onClick={() => onNavigate('nouvelle_candidature')}
                      className="text-xs font-semibold text-blue-700 hover:underline flex items-center gap-1"
                    >
                      Postuler <ArrowRight className="w-3 h-3" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Quick Help Card */}
          <div className="bg-blue-50/70 p-5 rounded-xl border border-blue-100 text-xs text-blue-950 space-y-2">
            <h4 className="font-bold flex items-center gap-1.5">
              <Sparkles className="w-4 h-4 text-blue-600" />
              Assistance Optique & Contrôles
            </h4>
            <p className="text-blue-900/80 leading-relaxed text-[11px]">
              Lors de votre saisie, utilisez le module d'OCR assisté pour votre CNIE. Veillez à ce que les scans de relevés de notes soient intégrals pour éviter toute demande de régularisation.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
