/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { useAuth } from '../../context/AuthContext';
import { useApplication } from '../../context/ApplicationContext';
import { ShieldAlert, RotateCcw, UserCheck, Terminal } from 'lucide-react';
import { UserRole } from '../../types';

export const DemoBanner: React.FC = () => {
  const { currentRole, switchDemoRole, isDemoAuth } = useAuth();
  const { resetAllDemoData } = useApplication();

  if (!isDemoAuth) {
    return null; // Do not render demo banner when real Firebase Auth is active
  }

  const rolesConfig: { role: UserRole; label: string; desc: string }[] = [
    { role: 'candidat', label: 'Candidat', desc: 'A. Bettaoui' },
    { role: 'directeur_these', label: 'Dir. Thèse', desc: 'Pr. El Fassi (Labo LISI)' },
    { role: 'directeur', label: 'Directeur CEDoc', desc: 'Pr. El Amrani' },
    { role: 'administrateur', label: 'Admin', desc: 'T. Bennani' },
  ];

  return (
    <aside aria-label="Avertissement bac à sable de développement" className="bg-slate-950 text-slate-200 border-b border-slate-800 text-xs py-2 px-4 shadow-inner">
      <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <Terminal className="w-4 h-4 text-amber-400 shrink-0" />
          <span className="font-bold text-amber-400 uppercase tracking-wider text-[11px]">
            Bac à Sable de Démonstration (Dev Only)
          </span>
          <span className="hidden lg:inline text-slate-500">·</span>
          <span className="hidden lg:inline text-slate-400 text-[11px]">
            Changement de profil de test pour évaluation des 4 workflows académiques.
          </span>
        </div>

        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1.5 bg-slate-900 rounded-lg p-1 border border-slate-800">
            <span className="text-[11px] text-slate-400 px-2 flex items-center gap-1">
              <UserCheck className="w-3.5 h-3.5 text-sky-400" /> Profil de test :
            </span>
            {rolesConfig.map((item) => (
              <button
                key={item.role}
                onClick={() => switchDemoRole(item.role)}
                title={item.desc}
                className={`px-2.5 py-1 rounded-md text-xs font-semibold transition cursor-pointer ${
                  currentRole === item.role
                    ? 'bg-blue-600 text-white shadow-xs'
                    : 'text-slate-300 hover:text-white hover:bg-slate-800'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>

          <button
            onClick={() => {
              if (
                window.confirm(
                  'Voulez-vous réinitialiser les candidatures doctorales, campagnes et notifications fictives ?'
                )
              ) {
                resetAllDemoData();
              }
            }}
            title="Réinitialiser l'état initial des dossiers démo"
            className="flex items-center gap-1 text-[11px] text-slate-400 hover:text-amber-300 py-1 px-2 rounded hover:bg-slate-800 transition cursor-pointer"
          >
            <RotateCcw className="w-3 h-3" />
            <span className="hidden sm:inline">Réinitialiser</span>
          </button>
        </div>
      </div>
    </aside>
  );
};
