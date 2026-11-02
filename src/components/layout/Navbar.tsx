/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { useAuth } from '../../context/AuthContext';
import { ViewType } from '../../types';
import { NotificationDropdown } from '../common/NotificationDropdown';
import { LogOut, PlusCircle, Building2, UserPlus, LogIn } from 'lucide-react';

interface NavbarProps {
  currentView: ViewType;
  onNavigate: (view: ViewType) => void;
  onSelectCandidature: (id: string) => void;
}

export const Navbar: React.FC<NavbarProps> = ({ currentView, onNavigate, onSelectCandidature }) => {
  const { currentUser, currentRole, logout } = useAuth();

  const getRoleLabel = () => {
    switch (currentRole) {
      case 'candidat':
        return 'Candidat Doctorant';
      case 'directeur_these':
        return 'Directeur de Thèse';
      case 'directeur':
        return 'Directeur CEDoc';
      case 'administrateur':
        return 'Admin Doctoral';
      default:
        return 'Visiteur';
    }
  };

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200 shadow-2xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between gap-6 h-16">
          {/* Brand Logo & University Title */}
          <button
            onClick={() => onNavigate('accueil')}
            className="flex items-center gap-3 text-left focus:outline-hidden group cursor-pointer shrink-0"
          >
            <div className="w-10 h-10 rounded-xl bg-blue-900 text-white flex items-center justify-center font-bold text-lg shadow-xs border border-blue-950/20 group-hover:bg-blue-800 transition">
              <span className="text-emerald-400 font-extrabold tracking-tighter">G</span>
              <span className="text-white tracking-tighter">CD</span>
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="font-extrabold text-base tracking-tight text-slate-900">
                  GCD <span className="text-blue-700 font-bold">2.0</span>
                </span>
                <span className="text-[10px] font-bold uppercase tracking-wider text-blue-800 bg-blue-50 px-1.5 py-0.5 rounded border border-blue-200">
                  USMBA Fès
                </span>
              </div>
              <p className="text-[10px] text-slate-500 hidden sm:block font-medium">
                Portail des Candidatures Doctorales
              </p>
            </div>
          </button>

          {/* Navigation Links */}
          <nav className="hidden md:flex items-center gap-5 text-xs font-semibold text-slate-600">
            <button
              onClick={() => onNavigate('accueil')}
              className={`hover:text-blue-700 transition whitespace-nowrap cursor-pointer py-1.5 ${
                currentView === 'accueil'
                  ? 'text-blue-700 border-b-2 border-blue-600 font-bold'
                  : ''
              }`}
            >
              Accueil
            </button>

            <button
              onClick={() => {
                onNavigate('accueil');
                setTimeout(() => {
                  const el = document.getElementById('campagnes-section');
                  el?.scrollIntoView({ behavior: 'smooth' });
                }, 100);
              }}
              className="hover:text-blue-700 transition whitespace-nowrap cursor-pointer py-1.5"
            >
              Campagnes Doctorales
            </button>

            <button
              onClick={() => onNavigate('acces_institutionnel')}
              className={`hover:text-blue-700 transition whitespace-nowrap cursor-pointer py-1.5 flex items-center gap-1 ${
                currentView === 'acces_institutionnel'
                  ? 'text-blue-700 border-b-2 border-blue-600 font-bold'
                  : ''
              }`}
            >
              <Building2 className="w-3.5 h-3.5 text-slate-400" />
              <span>Accès Institutionnel</span>
            </button>

            {/* Role Specific Dashboard Navigation */}
            {currentUser && (
              <>
                {currentRole === 'candidat' && (
                  <>
                    <button
                      onClick={() => onNavigate('dashboard_candidat')}
                      className={`hover:text-blue-700 transition whitespace-nowrap cursor-pointer py-1.5 ${
                        currentView === 'dashboard_candidat'
                          ? 'text-blue-700 border-b-2 border-blue-600 font-bold'
                          : ''
                      }`}
                    >
                      Tableau de bord
                    </button>
                    <button
                      onClick={() => onNavigate('mes_candidatures')}
                      className={`hover:text-blue-700 transition whitespace-nowrap cursor-pointer py-1.5 ${
                        currentView === 'mes_candidatures'
                          ? 'text-blue-700 border-b-2 border-blue-600 font-bold'
                          : ''
                      }`}
                    >
                      Mes Candidatures
                    </button>
                  </>
                )}

                {currentRole === 'directeur_these' && (
                  <button
                    onClick={() => onNavigate('dashboard_directeur_these')}
                    className={`hover:text-purple-700 transition whitespace-nowrap cursor-pointer py-1.5 text-purple-900 font-bold ${
                      currentView === 'dashboard_directeur_these'
                        ? 'text-purple-700 border-b-2 border-purple-600'
                        : ''
                    }`}
                  >
                    Espace Encadrant (Avis Scientifiques)
                  </button>
                )}

                {currentRole === 'directeur' && (
                  <button
                    onClick={() => onNavigate('dashboard_directeur')}
                    className={`hover:text-blue-700 transition whitespace-nowrap cursor-pointer py-1.5 text-blue-900 font-bold ${
                      currentView === 'dashboard_directeur'
                        ? 'text-blue-700 border-b-2 border-blue-600'
                        : ''
                    }`}
                  >
                    Direction CEDoc (Arbitrage & Admissions)
                  </button>
                )}

                {currentRole === 'administrateur' && (
                  <button
                    onClick={() => onNavigate('dashboard_admin')}
                    className={`hover:text-blue-700 transition whitespace-nowrap cursor-pointer py-1.5 text-slate-900 font-bold ${
                      currentView === 'dashboard_admin'
                        ? 'text-blue-700 border-b-2 border-blue-600'
                        : ''
                    }`}
                  >
                    Pôle Doctoral & Audit
                  </button>
                )}
              </>
            )}
          </nav>

          {/* Right Action Controls */}
          <div className="flex items-center gap-3 shrink-0">
            {/* Notification Center */}
            <NotificationDropdown onSelectCandidature={onSelectCandidature} />

            {currentUser ? (
              <div className="flex items-center gap-3">
                {currentRole === 'candidat' && (
                  <button
                    onClick={() => onNavigate('nouvelle_candidature')}
                    className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-lg shadow-xs transition cursor-pointer"
                  >
                    <PlusCircle className="w-3.5 h-3.5" />
                    <span>Nouveau dossier</span>
                  </button>
                )}

                <div className="hidden lg:flex flex-col text-right">
                  <span className="text-xs font-bold text-slate-800">
                    {currentUser.prenom} {currentUser.nom}
                  </span>
                  <span className="text-[10px] text-slate-500">
                    {getRoleLabel()}
                  </span>
                </div>

                <div className="w-8 h-8 rounded-full bg-slate-100 border border-slate-300 flex items-center justify-center text-slate-700 font-bold text-xs">
                  {currentUser.prenom[0]}
                  {currentUser.nom[0]}
                </div>

                <button
                  onClick={() => {
                    logout();
                    onNavigate('connexion');
                  }}
                  title="Déconnexion"
                  className="p-1.5 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-lg transition cursor-pointer"
                  aria-label="Se déconnecter"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <button
                  onClick={() => onNavigate('connexion')}
                  className="px-3.5 py-1.5 text-xs font-medium text-slate-700 hover:text-blue-700 hover:bg-slate-100 rounded-lg transition cursor-pointer flex items-center gap-1"
                >
                  <LogIn className="w-3.5 h-3.5 text-slate-500" />
                  <span>Se connecter</span>
                </button>
                <button
                  onClick={() => onNavigate('inscription')}
                  className="px-3.5 py-1.5 text-xs font-bold text-white bg-blue-700 hover:bg-blue-800 rounded-lg transition shadow-xs cursor-pointer flex items-center gap-1"
                >
                  <UserPlus className="w-3.5 h-3.5" />
                  <span>S'inscrire</span>
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};
