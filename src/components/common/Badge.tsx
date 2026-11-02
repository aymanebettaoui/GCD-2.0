/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { ApplicationStatus } from '../../types';
import {
  Clock,
  CheckCircle2,
  XCircle,
  AlertCircle,
  FileEdit,
  Send,
  FileSearch,
  Microscope,
  Award,
} from 'lucide-react';

interface StatusBadgeProps {
  status: ApplicationStatus;
  size?: 'sm' | 'md';
}

export const StatusBadge: React.FC<StatusBadgeProps> = ({ status, size = 'md' }) => {
  const configs: Record<
    ApplicationStatus,
    { label: string; bg: string; text: string; border: string; icon: React.ReactNode }
  > = {
    brouillon: {
      label: 'Brouillon',
      bg: 'bg-slate-100',
      text: 'text-slate-700',
      border: 'border-slate-300',
      icon: <FileEdit className="w-3.5 h-3.5 shrink-0 text-slate-500" />,
    },
    soumis: {
      label: 'Soumis',
      bg: 'bg-sky-50',
      text: 'text-sky-800',
      border: 'border-sky-200',
      icon: <Send className="w-3.5 h-3.5 shrink-0 text-sky-600" />,
    },
    verification_administrative: {
      label: 'Vérification Administrative',
      bg: 'bg-indigo-50',
      text: 'text-indigo-800',
      border: 'border-indigo-200',
      icon: <FileSearch className="w-3.5 h-3.5 shrink-0 text-indigo-600" />,
    },
    evaluation_scientifique: {
      label: 'Évaluation Scientifique (Thèse)',
      bg: 'bg-purple-50',
      text: 'text-purple-800',
      border: 'border-purple-200',
      icon: <Microscope className="w-3.5 h-3.5 shrink-0 text-purple-600" />,
    },
    correction_demandee: {
      label: 'Correction demandée',
      bg: 'bg-amber-50',
      text: 'text-amber-900',
      border: 'border-amber-300',
      icon: <AlertCircle className="w-3.5 h-3.5 shrink-0 text-amber-600" />,
    },
    decision_direction: {
      label: 'Arbitrage CEDoc en cours',
      bg: 'bg-blue-50',
      text: 'text-blue-800',
      border: 'border-blue-200',
      icon: <Clock className="w-3.5 h-3.5 shrink-0 text-blue-600" />,
    },
    admis: {
      label: 'Admis au Doctorat (CEDoc)',
      bg: 'bg-teal-50',
      text: 'text-teal-900',
      border: 'border-teal-300',
      icon: <Award className="w-3.5 h-3.5 shrink-0 text-teal-700" />,
    },
    valide: {
      label: 'Inscription Finale Validée',
      bg: 'bg-emerald-50',
      text: 'text-emerald-800',
      border: 'border-emerald-200',
      icon: <CheckCircle2 className="w-3.5 h-3.5 shrink-0 text-emerald-600" />,
    },
    rejete: {
      label: 'Non retenu',
      bg: 'bg-rose-50',
      text: 'text-rose-800',
      border: 'border-rose-200',
      icon: <XCircle className="w-3.5 h-3.5 shrink-0 text-rose-600" />,
    },
  };

  const c = configs[status] || configs.brouillon;
  const padding = size === 'sm' ? 'px-2 py-0.5 text-xs' : 'px-2.5 py-1 text-xs';

  return (
    <span
      className={`inline-flex items-center gap-1.5 font-medium rounded-md border ${c.bg} ${c.text} ${c.border} ${padding} whitespace-nowrap`}
    >
      {c.icon}
      <span>{c.label}</span>
    </span>
  );
};
