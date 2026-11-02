/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { ShieldCheck, HelpCircle, Lock } from 'lucide-react';

export const Footer: React.FC = () => {
  return (
    <footer className="bg-slate-900 text-slate-400 text-xs border-t border-slate-800 mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Col 1 */}
          <div className="space-y-3">
            <div className="flex items-center gap-2 text-white font-bold text-sm">
              <span className="w-6 h-6 rounded bg-emerald-600 flex items-center justify-center text-xs">🇲🇦</span>
              <span>GCD 2.0 Maroc</span>
            </div>
            <p className="text-slate-400 text-xs leading-relaxed">
              Plateforme nationale unifiée de simplification et dématérialisation des candidatures et démarches d’inscription académique.
            </p>
            <div className="flex items-center gap-2 text-[11px] text-emerald-400 font-medium">
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>Conforme CNDP — Loi 09-08</span>
            </div>
          </div>

          {/* Col 2 */}
          <div className="space-y-2">
            <h4 className="text-slate-200 font-semibold text-xs uppercase tracking-wider">Démarches</h4>
            <ul className="space-y-1.5 text-xs">
              <li><span className="hover:text-white cursor-pointer transition">Guide de candidature en ligne</span></li>
              <li><span className="hover:text-white cursor-pointer transition">Normes des justificatifs requis</span></li>
              <li><span className="hover:text-white cursor-pointer transition">Calendrier officiel des concours</span></li>
              <li><span className="hover:text-white cursor-pointer transition">Recours & réclamations</span></li>
            </ul>
          </div>

          {/* Col 3 */}
          <div className="space-y-2">
            <h4 className="text-slate-200 font-semibold text-xs uppercase tracking-wider">Sécurité & Cadre Légal</h4>
            <ul className="space-y-1.5 text-xs">
              <li><span className="hover:text-white cursor-pointer transition">Protection des données à caractère personnel</span></li>
              <li><span className="hover:text-white cursor-pointer transition">Authentification et signature numérique</span></li>
              <li><span className="hover:text-white cursor-pointer transition">Conditions Générales d’Utilisation (CGU)</span></li>
              <li><span className="hover:text-white cursor-pointer transition">Charte de transparence administrative</span></li>
            </ul>
          </div>

          {/* Col 4 */}
          <div className="space-y-2">
            <h4 className="text-slate-200 font-semibold text-xs uppercase tracking-wider">Assistance Candidats</h4>
            <p className="text-xs text-slate-400 leading-relaxed">
              Un problème avec votre dossier ou un document ?
            </p>
            <div className="pt-1 text-slate-300 font-mono text-xs">
              support-gcd@ensup.gov.ma
            </div>
            <div className="text-[11px] text-slate-500">
              Du lundi au vendredi : 08h30 - 16h30
            </div>
          </div>
        </div>

        <div className="mt-8 pt-6 border-t border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-4 text-[11px] text-slate-400">
          <p>© 2026 GCD 2.0 — Direction des Systèmes d’Information et Admissions. Tous droits réservés.</p>
          <div className="flex items-center gap-4 text-slate-400">
            <span>Version 2.0-Phase 1</span>
            <span>·</span>
            <span>Royaume du Maroc</span>
          </div>
        </div>
      </div>
    </footer>
  );
};
