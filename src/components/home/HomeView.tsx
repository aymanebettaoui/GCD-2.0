/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { useApplication } from '../../context/ApplicationContext';
import { useAuth } from '../../context/AuthContext';
import { ViewType } from '../../types';
import {
  FileCheck2,
  ScanLine,
  History,
  ShieldCheck,
  ArrowRight,
  Sparkles,
  Calendar,
  Building2,
  Users,
  CheckCircle2,
  HelpCircle,
  UserPlus,
  LogIn,
  GraduationCap,
  Award,
  BookOpen,
  Send,
  CheckCircle,
  ChevronDown,
} from 'lucide-react';

interface HomeViewProps {
  onNavigate: (view: ViewType) => void;
  onSelectCampagneForApply?: (campagneId: string) => void;
}

export const HomeView: React.FC<HomeViewProps> = ({ onNavigate, onSelectCampagneForApply }) => {
  const { campagnes } = useApplication();
  const { isAuthenticated, currentRole } = useAuth();

  const [openFaq, setOpenFaq] = useState<number | null>(0);

  const openCampaigns = campagnes.filter((c) => c.statut === 'ouverte');

  const toggleFaq = (index: number) => {
    setOpenFaq(openFaq === index ? null : index);
  };

  return (
    <div className="space-y-16 py-8">
      {/* 1. Hero Section - Premium Institutional Banner */}
      <section className="relative overflow-hidden bg-slate-950 text-white rounded-3xl mx-4 sm:mx-6 lg:mx-8 p-8 sm:p-12 lg:p-16 border border-slate-800 shadow-2xl">
        {/* Subtle Background Glow */}
        <div className="absolute top-0 right-0 w-96 h-96 bg-blue-600/10 rounded-full blur-3xl pointer-events-none"></div>
        <div className="absolute bottom-0 left-0 w-96 h-96 bg-indigo-600/10 rounded-full blur-3xl pointer-events-none"></div>

        <div className="max-w-4xl space-y-6 relative z-10">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-blue-500/10 border border-blue-400/20 text-xs font-semibold text-blue-300">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
            <span>Université Sidi Mohamed Ben Abdellah · USMBA Fès</span>
          </div>

          <h1 className="text-3xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight leading-tight text-white">
            Votre parcours doctoral <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 via-sky-300 to-indigo-300">commence ici</span>
          </h1>

          <p className="text-base sm:text-lg text-slate-300 leading-relaxed max-w-2xl">
            <strong>GCD 2.0</strong> est la plateforme nationale unifiée de dépôt, d'évaluation scientifique et de suivi en temps réel des candidatures aux Formations Doctorales de l'Université Sidi Mohamed Ben Abdellah.
          </p>

          {/* Prominent CTAs */}
          <div className="flex flex-wrap items-center gap-4 pt-3">
            {!isAuthenticated ? (
              <>
                <button
                  onClick={() => onNavigate('inscription')}
                  className="px-6 py-3.5 bg-blue-700 hover:bg-blue-600 text-white font-bold text-xs sm:text-sm rounded-xl shadow-lg shadow-blue-900/40 transition flex items-center gap-2 cursor-pointer group"
                >
                  <UserPlus className="w-4 h-4" />
                  <span>S'inscrire</span>
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </button>

                <button
                  onClick={() => onNavigate('connexion')}
                  className="px-5 py-3.5 bg-slate-800/90 hover:bg-slate-700 text-slate-100 font-semibold text-xs sm:text-sm rounded-xl border border-slate-700 transition flex items-center gap-2 cursor-pointer"
                >
                  <LogIn className="w-4 h-4 text-blue-400" />
                  <span>Se connecter</span>
                </button>
              </>
            ) : (
              <button
                onClick={() => {
                  if (currentRole === 'candidat') {
                    onNavigate('dashboard_candidat');
                  } else if (currentRole === 'directeur_these') {
                    onNavigate('dashboard_directeur_these');
                  } else if (currentRole === 'directeur') {
                    onNavigate('dashboard_directeur');
                  } else {
                    onNavigate('dashboard_admin');
                  }
                }}
                className="px-6 py-3.5 bg-blue-700 hover:bg-blue-600 text-white font-bold text-xs sm:text-sm rounded-xl shadow-lg shadow-blue-900/40 transition flex items-center gap-2 cursor-pointer group"
              >
                <span>Accéder à mon tableau de bord</span>
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </button>
            )}

            <button
              onClick={() => onNavigate('acces_institutionnel')}
              className="px-4 py-3.5 text-xs text-slate-300 hover:text-white font-medium underline-offset-4 hover:underline transition cursor-pointer flex items-center gap-1.5"
            >
              <Building2 className="w-4 h-4 text-slate-400" />
              <span>Accès Enseignants / Administration</span>
            </button>
          </div>
        </div>

        {/* Floating Metrics Strip */}
        <div className="mt-12 pt-8 border-t border-slate-800/80 grid grid-cols-2 md:grid-cols-4 gap-6 text-slate-300">
          <div>
            <div className="text-2xl sm:text-3xl font-extrabold text-white tabular-numbers">100%</div>
            <div className="text-xs text-slate-400 mt-1">Dématérialisation certifiée</div>
          </div>
          <div>
            <div className="text-2xl sm:text-3xl font-extrabold text-white tabular-numbers">
              {openCampaigns.length}
            </div>
            <div className="text-xs text-slate-400 mt-1">Campagnes ouvertes 2026/2027</div>
          </div>
          <div>
            <div className="text-2xl sm:text-3xl font-extrabold text-white tabular-numbers">
              6 Étapes
            </div>
            <div className="text-xs text-slate-400 mt-1">Workflow de validation transparent</div>
          </div>
          <div>
            <div className="text-2xl sm:text-3xl font-extrabold text-emerald-400 tabular-numbers">
              Loi 09-08
            </div>
            <div className="text-xs text-slate-400 mt-1">Conformité CNDP & Traçabilité</div>
          </div>
        </div>
      </section>

      {/* 2. How it works (Comment ça marche - 4 É tapes claires) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        <div className="text-center max-w-2xl mx-auto">
          <h2 className="text-2xl font-bold text-slate-900 sm:text-3xl">
            Comment ça marche ?
          </h2>
          <p className="text-xs sm:text-sm text-slate-600 mt-2">
            Un processus unifié en 4 étapes simples pour candidater et finaliser votre inscription en Doctorat.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          {/* Step 1 */}
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-3 relative">
            <div className="w-9 h-9 rounded-xl bg-blue-50 text-blue-700 font-bold text-xs flex items-center justify-center border border-blue-200">
              01
            </div>
            <h3 className="text-sm font-bold text-slate-900">Création de Compte</h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              Inscrivez-vous avec votre adresse e-mail. Bénéficiez du préremplissage assisté via votre CNIE.
            </p>
          </div>

          {/* Step 2 */}
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-3 relative">
            <div className="w-9 h-9 rounded-xl bg-blue-50 text-blue-700 font-bold text-xs flex items-center justify-center border border-blue-200">
              02
            </div>
            <h3 className="text-sm font-bold text-slate-900">Dépôt du Vœu Doctoral</h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              Sélectionnez votre campagne, renseignez votre projet de thèse, le laboratoire et le directeur pressenti.
            </p>
          </div>

          {/* Step 3 */}
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-3 relative">
            <div className="w-9 h-9 rounded-xl bg-purple-50 text-purple-700 font-bold text-xs flex items-center justify-center border border-purple-200">
              03
            </div>
            <h3 className="text-sm font-bold text-slate-900">Évaluation Scientifique</h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              L'encadrant examine votre projet et rend son avis (favorable, réserve avec complément, ou défavorable).
            </p>
          </div>

          {/* Step 4 */}
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-3 relative">
            <div className="w-9 h-9 rounded-xl bg-emerald-50 text-emerald-700 font-bold text-xs flex items-center justify-center border border-emerald-200">
              04
            </div>
            <h3 className="text-sm font-bold text-slate-900">Admission & Immatriculation</h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              Le CEDoc prononce l'admission, vous signez la charte des thèses et recevez votre immatriculation.
            </p>
          </div>
        </div>
      </section>

      {/* 3. Open Campaigns Section */}
      <section id="campagnes-section" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <h2 className="text-2xl font-bold text-slate-900">
              Campagnes Doctorales 2026/2027 Ouvertes
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 mt-1">
              Consultez les conditions d'accès, le nombre de places et déposez votre candidature officielle.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {campagnes.map((campagne) => {
            const isOuverte = campagne.statut === 'ouverte';

            return (
              <div
                key={campagne.id}
                className="bg-white rounded-2xl border border-slate-200 shadow-xs hover:border-slate-300 transition flex flex-col justify-between overflow-hidden"
              >
                <div className="p-6 space-y-4">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-mono text-slate-500 font-semibold">{campagne.code}</span>
                    <span
                      className={`px-2.5 py-0.5 rounded-full font-semibold text-xs ${
                        isOuverte
                          ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                          : 'bg-slate-100 text-slate-600 border border-slate-200'
                      }`}
                    >
                      {isOuverte ? 'Dépôts ouverts' : 'À venir'}
                    </span>
                  </div>

                  <div>
                    <h3 className="text-base font-bold text-slate-900 leading-snug">
                      {campagne.titre}
                    </h3>
                    <div className="flex items-center gap-1.5 text-xs text-slate-500 mt-2">
                      <Building2 className="w-3.5 h-3.5 shrink-0 text-slate-400" />
                      <span>{campagne.etablissement}</span>
                    </div>
                  </div>

                  <p className="text-xs text-slate-600 line-clamp-3 leading-relaxed">
                    {campagne.description}
                  </p>

                  <div className="space-y-2 pt-2 border-t border-slate-100 text-xs">
                    <div className="flex items-center justify-between text-slate-600">
                      <span className="flex items-center gap-1">
                        <Users className="w-3.5 h-3.5 text-slate-400" /> Places ouvertes :
                      </span>
                      <strong className="text-slate-800 font-mono">{campagne.placesDisponibles}</strong>
                    </div>
                    <div className="flex items-center justify-between text-slate-600">
                      <span className="flex items-center gap-1">
                        <Calendar className="w-3.5 h-3.5 text-slate-400" /> Date limite :
                      </span>
                      <strong className="text-slate-800 font-mono">{campagne.dateFermeture}</strong>
                    </div>
                  </div>

                  <div className="bg-slate-50 p-3 rounded-lg text-[11px] text-slate-600 space-y-1">
                    <div className="font-semibold text-slate-700">Filières / Formations doctorales :</div>
                    <div className="flex flex-wrap gap-1">
                      {campagne.filieres.map((f) => (
                        <span key={f.id} className="bg-white border border-slate-200 px-2 py-0.5 rounded text-[10px] font-medium text-slate-700">
                          {f.sigle}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="p-4 bg-slate-50 border-t border-slate-100 flex items-center justify-between">
                  <div className="text-[11px] text-slate-500">
                    Moyenne mini : <span className="font-semibold text-slate-800 font-mono">{campagne.conditions.noteMinimale}/20</span>
                  </div>
                  {isOuverte ? (
                    <button
                      onClick={() => {
                        if (!isAuthenticated) {
                          onNavigate('inscription');
                        } else {
                          if (onSelectCampagneForApply) {
                            onSelectCampagneForApply(campagne.id);
                          }
                          onNavigate('nouvelle_candidature');
                        }
                      }}
                      className="px-3.5 py-1.5 bg-blue-700 hover:bg-blue-800 text-white rounded-lg text-xs font-semibold shadow-xs flex items-center gap-1.5 transition cursor-pointer"
                    >
                      <span>Postuler</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  ) : (
                    <span className="text-xs text-slate-400 italic">Ouverture imminente</span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* 4. Interactive FAQ Section */}
      <section className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-slate-900">Questions Fréquentes (FAQ)</h2>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">Tout ce que vous devez savoir avant de candidater au Doctorat</p>
        </div>

        <div className="space-y-3">
          {[
            {
              q: "Qui peut créer un compte sur la plateforme GCD 2.0 ?",
              a: "Seuls les candidats (postulants aux Formations Doctorales) créent leur compte en ligne. Les comptes pour les Directeurs de Thèse, Directeurs de CEDoc et Administrateurs sont directement provisionnés par la Présidence et la DSI de l'USMBA.",
            },
            {
              q: "Comment fonctionne le préremplissage par la CNIE ?",
              a: "Si vous le souhaitez, vous pouvez cliquer sur « Préremplir avec ma CNIE » lors de l'inscription ou de la saisie de candidature pour extraire automatiquement vos données d'état civil. Vous conservez le contrôle total pour vérifier et corriger chaque donnée.",
            },
            {
              q: "Puis-je modifier ma candidature après la soumission ?",
              a: "Après la soumission, votre dossier entre en instruction officielle. Si une pièce est jugée illisible ou non conforme par la commission administrative ou scientifique, le statut passe en « Correction demandée », vous permettant alors de la remplacer sans annuler votre dossier.",
            },
            {
              q: "Quelles sont les étapes après l'avis favorable du Directeur de Thèse ?",
              a: "Une fois l'avis scientifique favorable émis, le dossier est transmis au Directeur du CEDoc pour décision d'admission. Si le dossier est admis, le candidat valide les formalités (charte des thèses et engagement éthique) pour recevoir son immatriculation finale.",
            },
          ].map((faq, idx) => (
            <div
              key={idx}
              className="bg-white rounded-2xl border border-slate-200 overflow-hidden transition"
            >
              <button
                onClick={() => toggleFaq(idx)}
                className="w-full text-left p-4 sm:p-5 flex items-center justify-between gap-4 font-semibold text-xs sm:text-sm text-slate-900 cursor-pointer hover:bg-slate-50/80 transition"
              >
                <span className="flex items-center gap-2">
                  <HelpCircle className="w-4 h-4 text-blue-600 shrink-0" />
                  <span>{faq.q}</span>
                </span>
                <ChevronDown
                  className={`w-4 h-4 text-slate-400 transition-transform ${
                    openFaq === idx ? 'rotate-180 text-blue-600' : ''
                  }`}
                />
              </button>

              {openFaq === idx && (
                <div className="px-5 pb-5 text-xs text-slate-600 leading-relaxed border-t border-slate-100 pt-3">
                  {faq.a}
                </div>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* 5. Institutional Support & Compliance Banner */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="p-6 bg-slate-900 text-slate-300 rounded-2xl flex flex-col md:flex-row items-start md:items-center justify-between gap-4 border border-slate-800">
          <div className="flex items-start gap-4">
            <div className="p-2.5 bg-blue-900/60 border border-blue-800 rounded-xl text-blue-400 shrink-0">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <div>
              <h4 className="text-sm font-bold text-white">
                Assistance & Conformité Réglementaire CNDP (Loi 09-08)
              </h4>
              <p className="text-xs text-slate-400 mt-1 max-w-3xl leading-relaxed">
                Toutes les données à caractère personnel traitées sur GCD 2.0 le sont dans le respect strict des réglementations nationales. Pour toute question administrative ou technique : <span className="font-mono text-white font-semibold">pole-doctoral@usmba.ac.ma</span>
              </p>
            </div>
          </div>
          <button
            onClick={() => onNavigate('acces_institutionnel')}
            className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-white rounded-xl text-xs font-semibold border border-slate-700 transition cursor-pointer shrink-0"
          >
            Accès Institutionnel
          </button>
        </div>
      </section>
    </div>
  );
};
