/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { ViewType } from '../../types';
import {
  Building2,
  ShieldAlert,
  UserCheck,
  Lock,
  Mail,
  ArrowRight,
  ShieldCheck,
  HelpCircle,
  GraduationCap,
  Key,
} from 'lucide-react';

interface InstitutionalAccessViewProps {
  onNavigate: (view: ViewType) => void;
}

export const InstitutionalAccessView: React.FC<InstitutionalAccessViewProps> = ({ onNavigate }) => {
  return (
    <div className="max-w-4xl mx-auto py-12 px-4 sm:px-6 lg:px-8 space-y-8">
      {/* Header Banner */}
      <div className="bg-slate-900 text-white rounded-3xl p-8 sm:p-10 border border-slate-800 shadow-xl space-y-4">
        <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-blue-500/10 border border-blue-400/20 text-xs font-semibold text-blue-300">
          <Building2 className="w-4 h-4 text-blue-400" />
          <span>Université Sidi Mohamed Ben Abdellah · USMBA Fès</span>
        </div>

        <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight text-white leading-tight">
          Espace Institutionnel & Rôles Habilités
        </h1>

        <p className="text-sm sm:text-base text-slate-300 max-w-2xl leading-relaxed">
          Information destinée aux <strong>Directeurs de Thèse</strong>, <strong>Directeurs de CEDoc</strong> et <strong>Administrateurs du Pôle Doctoral</strong>.
        </p>
      </div>

      {/* Security Rule Card */}
      <div className="p-6 bg-amber-50/80 border border-amber-200 rounded-2xl flex items-start gap-4 text-amber-950">
        <ShieldAlert className="w-6 h-6 text-amber-600 shrink-0 mt-0.5" />
        <div className="space-y-1 text-xs sm:text-sm">
          <strong className="font-bold block text-slate-900">
            Règle de Sécurité Institutionnelle — Provisionnement Centralisé
          </strong>
          <p className="text-slate-800 leading-relaxed text-xs">
            Les rôles à privilèges (Directeur de Thèse, Directeur CEDoc, Admin Doctoral) <strong>ne peuvent en aucun cas être auto-attribués</strong> lors d'une inscription en ligne. Tous les comptes institutionnels sont provisionnés et certifiés par la Présidence et la DSI de l'USMBA.
          </p>
        </div>
      </div>

      {/* Grid of Institutional Roles */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Role 1: Supervisor */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-3">
          <div className="w-10 h-10 rounded-xl bg-purple-50 text-purple-700 flex items-center justify-center font-bold">
            <GraduationCap className="w-5 h-5" />
          </div>
          <h3 className="text-sm font-bold text-slate-900">1. Directeur de Thèse</h3>
          <p className="text-xs text-slate-600 leading-relaxed">
            Professeurs de l'Enseignement Supérieur et Habilités à Diriger des Recherches (PES/PH) rattachés à un laboratoire de l'USMBA.
          </p>
          <div className="text-[11px] font-semibold text-purple-800 bg-purple-50 px-2.5 py-1 rounded border border-purple-200 inline-block">
            Mission : Avis Scientifique
          </div>
        </div>

        {/* Role 2: CEDoc Director */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-3">
          <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-700 flex items-center justify-center font-bold">
            <Building2 className="w-5 h-5" />
          </div>
          <h3 className="text-sm font-bold text-slate-900">2. Directeur du CEDoc</h3>
          <p className="text-xs text-slate-600 leading-relaxed">
            Responsables de Centres d'Études Doctorales (CEDoc Sciences & Technologies, CEDoc SHS, etc.).
          </p>
          <div className="text-[11px] font-semibold text-blue-800 bg-blue-50 px-2.5 py-1 rounded border border-blue-200 inline-block">
            Mission : Arbitrage & Admission CEDoc
          </div>
        </div>

        {/* Role 3: Administrator */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-3">
          <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center font-bold">
            <UserCheck className="w-5 h-5" />
          </div>
          <h3 className="text-sm font-bold text-slate-900">3. Administrateur Doctoral</h3>
          <p className="text-xs text-slate-600 leading-relaxed">
            Agents des services de scolarité doctorale et vice-présidence à la recherche.
          </p>
          <div className="text-[11px] font-semibold text-emerald-800 bg-emerald-50 px-2.5 py-1 rounded border border-emerald-200 inline-block">
            Mission : Instruction & Immatriculation
          </div>
        </div>
      </div>

      {/* Procedure Steps */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 space-y-6 shadow-xs">
        <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
          <Key className="w-5 h-5 text-blue-700" />
          <span>Procédure de Demande de Compte Institutionnel</span>
        </h2>

        <div className="space-y-4 text-xs text-slate-700">
          <div className="flex items-start gap-3 p-3 bg-slate-50 rounded-xl border border-slate-200">
            <div className="w-6 h-6 rounded-full bg-blue-700 text-white font-bold flex items-center justify-center shrink-0">1</div>
            <div>
              <strong className="font-bold text-slate-900 block">Vérification de votre compte professionnel @usmba.ac.ma</strong>
              <span>Assurez-vous de posséder une adresse e-mail professionnelle active sous le domaine de l'université.</span>
            </div>
          </div>

          <div className="flex items-start gap-3 p-3 bg-slate-50 rounded-xl border border-slate-200">
            <div className="w-6 h-6 rounded-full bg-blue-700 text-white font-bold flex items-center justify-center shrink-0">2</div>
            <div>
              <strong className="font-bold text-slate-900 block">Transmission de la demande d'habilitation</strong>
              <span>Renseignez votre nom, prénom, PPR/Somme, établissement et laboratoire de rattachement auprès de la DSI.</span>
            </div>
          </div>

          <div className="flex items-start gap-3 p-3 bg-slate-50 rounded-xl border border-slate-200">
            <div className="w-6 h-6 rounded-full bg-blue-700 text-white font-bold flex items-center justify-center shrink-0">3</div>
            <div>
              <strong className="font-bold text-slate-900 block">Connexion directe avec vos identifiants récurrents</strong>
              <span>Une fois votre compte activé par le Pôle Doctoral, connectez-vous directement sur la mire principale.</span>
            </div>
          </div>
        </div>

        {/* Action CTAs */}
        <div className="pt-4 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="text-xs text-slate-500">
            Contact DSI Pôle Doctoral : <strong className="text-slate-800 font-mono">pole-doctoral@usmba.ac.ma</strong>
          </div>

          <button
            onClick={() => onNavigate('connexion')}
            className="px-6 py-3 bg-blue-700 hover:bg-blue-800 text-white font-bold text-xs rounded-xl shadow-xs transition flex items-center gap-2 cursor-pointer"
          >
            <span>Accéder à la mire de connexion</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};
