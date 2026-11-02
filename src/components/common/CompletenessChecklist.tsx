/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Candidature, CompletenessStatus } from '../../types';
import { evaluateCompleteness } from '../../utils/completeness';
import {
  CheckCircle2,
  AlertCircle,
  Clock,
  XCircle,
  HelpCircle,
  ShieldCheck,
  ShieldAlert,
  ChevronDown,
  ChevronUp,
  FileCheck,
  FileX,
  Layers,
  GraduationCap,
} from 'lucide-react';

interface CompletenessChecklistProps {
  candidature: Candidature;
  className?: string;
  showTitle?: boolean;
  defaultExpanded?: boolean;
}

export const CompletenessChecklist: React.FC<CompletenessChecklistProps> = ({
  candidature,
  className = '',
  showTitle = true,
  defaultExpanded = true,
}) => {
  const [expanded, setExpanded] = useState(defaultExpanded);
  const report = evaluateCompleteness(candidature);

  const getStatusBadge = (status: CompletenessStatus) => {
    switch (status) {
      case 'complet':
        return (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
            <CheckCircle2 className="w-3 h-3 text-emerald-600 shrink-0" />
            <span>Complet</span>
          </span>
        );
      case 'en_attente':
        return (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-semibold bg-amber-50 text-amber-800 border border-amber-200">
            <Clock className="w-3 h-3 text-amber-600 shrink-0" />
            <span>En attente de validation</span>
          </span>
        );
      case 'manquant':
        return (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-semibold bg-rose-50 text-rose-700 border border-rose-200">
            <AlertCircle className="w-3 h-3 text-rose-600 shrink-0" />
            <span>Manquant</span>
          </span>
        );
      case 'invalide':
        return (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-semibold bg-red-100 text-red-800 border border-red-300">
            <XCircle className="w-3 h-3 text-red-600 shrink-0" />
            <span>Non conforme</span>
          </span>
        );
      case 'non_applicable':
      default:
        return (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-medium bg-slate-100 text-slate-600 border border-slate-200">
            <HelpCircle className="w-3 h-3 text-slate-400 shrink-0" />
            <span>Non applicable</span>
          </span>
        );
    }
  };

  const getDimensionTypeBadge = (category: string) => {
    switch (category) {
      case 'justificatifs':
        return (
          <span className="text-[10px] uppercase font-bold tracking-wider text-purple-700 bg-purple-50 px-1.5 py-0.5 rounded">
            Pièce matérielle
          </span>
        );
      case 'academique':
      case 'admin':
        return (
          <span className="text-[10px] uppercase font-bold tracking-wider text-blue-700 bg-blue-50 px-1.5 py-0.5 rounded">
            Conformité administrative
          </span>
        );
      case 'scientifique':
      case 'direction':
      case 'inscription':
        return (
          <span className="text-[10px] uppercase font-bold tracking-wider text-emerald-700 bg-emerald-50 px-1.5 py-0.5 rounded">
            Approbation workflow
          </span>
        );
      default:
        return (
          <span className="text-[10px] uppercase font-bold tracking-wider text-slate-600 bg-slate-100 px-1.5 py-0.5 rounded">
            Données saisies
          </span>
        );
    }
  };

  return (
    <div className={`bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden ${className}`}>
      {/* Header bar */}
      <div className="p-4 bg-slate-50 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className="p-2 bg-blue-100 text-blue-700 rounded-lg">
            <ShieldCheck className="w-4 h-4" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-sm font-bold text-slate-900">
                Contrôle de Complétude & Prise de Décision
              </h3>
              <span className="text-[10px] font-mono bg-blue-50 text-blue-800 border border-blue-200 px-2 py-0.5 rounded-full font-semibold">
                GCD 2.0 Audit
              </span>
            </div>
            <p className="text-xs text-slate-500">
              Vérification des 8 critères réglementaires avant passage aux étapes d'arbitrage.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="text-right">
            <div className="text-xs font-bold text-slate-900 tabular-numbers">
              {report.totalSatisfied}/{report.totalApplicable} critères satisfaits
            </div>
            <div className="text-[11px] font-mono text-slate-500">
              Complétude : {report.percentage}%
            </div>
          </div>

          <button
            onClick={() => setExpanded(!expanded)}
            className="p-1.5 text-slate-500 hover:text-slate-800 hover:bg-slate-200 rounded-lg transition cursor-pointer"
            title={expanded ? 'Réduire' : 'Déplier'}
          >
            {expanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Progress Bar */}
      <div className="h-2 w-full bg-slate-100 overflow-hidden">
        <div
          className={`h-full transition-all duration-500 ${
            report.percentage === 100
              ? 'bg-emerald-500'
              : report.percentage >= 60
              ? 'bg-blue-600'
              : 'bg-amber-500'
          }`}
          style={{ width: `${report.percentage}%` }}
        />
      </div>

      {/* Blockers alert box if any blockers prevent Director decision or Final Enrollment */}
      {report.blockersForDirector.length > 0 && (
        <div className="m-4 p-3.5 bg-amber-50/90 border border-amber-300 rounded-xl space-y-1.5 text-xs">
          <div className="font-bold text-amber-900 flex items-center gap-1.5">
            <ShieldAlert className="w-4 h-4 text-amber-600 shrink-0" />
            <span>Prérequis non satisfaits pour l'admission CEDoc ({report.blockersForDirector.length}) :</span>
          </div>
          <ul className="list-disc list-inside text-amber-800 space-y-0.5 pl-1 text-[11.5px]">
            {report.blockersForDirector.map((blocker, idx) => (
              <li key={idx} className="leading-snug">{blocker}</li>
            ))}
          </ul>
          <div className="text-[11px] text-amber-700 italic pt-1">
            Règle stricte GCD 2.0 : La Direction du CEDoc ne peut valider une admission tant que ces prérequis ne sont pas intégralement conformes et signés.
          </div>
        </div>
      )}

      {/* Checklist items */}
      {expanded && (
        <div className="divide-y divide-slate-100">
          {report.criteria.map((crit) => (
            <div
              key={crit.id}
              className={`p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs transition ${
                crit.status === 'invalide'
                  ? 'bg-red-50/30'
                  : crit.status === 'manquant'
                  ? 'bg-rose-50/20'
                  : 'hover:bg-slate-50/60'
              }`}
            >
              <div className="space-y-1 flex-1 min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-bold text-slate-900">{crit.label}</span>
                  {getDimensionTypeBadge(crit.category)}
                  {crit.bloquantPourDecisionDirection && (
                    <span className="text-[9.5px] uppercase font-bold text-amber-700 bg-amber-50 border border-amber-200 px-1 rounded">
                      Bloquant Décision CEDoc
                    </span>
                  )}
                </div>
                <div className="text-slate-500 text-[11px]">{crit.description}</div>
                {crit.details && (
                  <div className="text-[11px] text-slate-700 font-mono bg-slate-50 px-2 py-1 rounded border border-slate-200/80 inline-block mt-0.5">
                    {crit.details}
                  </div>
                )}
              </div>

              <div className="sm:text-right shrink-0">
                {getStatusBadge(crit.status)}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
