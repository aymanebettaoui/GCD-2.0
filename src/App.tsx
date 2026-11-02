/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ApplicationProvider } from './context/ApplicationContext';
import { ViewType } from './types';
import { DemoBanner } from './components/layout/DemoBanner';
import { Navbar } from './components/layout/Navbar';
import { Footer } from './components/layout/Footer';
import { ToastContainer } from './components/common/Toast';
import { HomeView } from './components/home/HomeView';
import { AuthView } from './components/auth/AuthView';
import { InstitutionalAccessView } from './components/auth/InstitutionalAccessView';
import { CandidatDashboard } from './components/candidat/CandidatDashboard';
import { MesCandidatures } from './components/candidat/MesCandidatures';
import { CandidatureDetail } from './components/candidat/CandidatureDetail';
import { NewApplicationWizard } from './components/candidat/NewApplicationWizard/Wizard';
import { DirecteurTheseDashboard } from './components/directeur_these/DirecteurTheseDashboard';
import { DirecteurDashboard } from './components/directeur/DirecteurDashboard';
import { AdminDashboard } from './components/admin/AdminDashboard';

const AppContent: React.FC = () => {
  const { currentRole, isAuthenticated } = useAuth();
  const [currentView, setCurrentView] = useState<ViewType>('accueil');
  const [selectedCandidatureId, setSelectedCandidatureId] = useState<string>('DOC-2026-08492');
  const [selectedCampagneId, setSelectedCampagneId] = useState<string | undefined>(undefined);

  // Auto-route to the appropriate role dashboard when the user switches role in Demo Mode
  useEffect(() => {
    if (currentRole === 'directeur_these' && (currentView === 'dashboard_candidat' || currentView === 'dashboard_directeur' || currentView === 'dashboard_admin')) {
      setCurrentView('dashboard_directeur_these');
    } else if (currentRole === 'directeur' && (currentView === 'dashboard_candidat' || currentView === 'dashboard_directeur_these' || currentView === 'dashboard_admin')) {
      setCurrentView('dashboard_directeur');
    } else if (currentRole === 'administrateur' && (currentView === 'dashboard_candidat' || currentView === 'dashboard_directeur_these' || currentView === 'dashboard_directeur')) {
      setCurrentView('dashboard_admin');
    } else if (currentRole === 'candidat' && (currentView === 'dashboard_directeur_these' || currentView === 'dashboard_directeur' || currentView === 'dashboard_admin')) {
      setCurrentView('dashboard_candidat');
    }
  }, [currentRole]);

  const handleNavigate = (view: ViewType) => {
    setCurrentView(view);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSelectCandidature = (id: string) => {
    setSelectedCandidatureId(id);
    setCurrentView('detail_candidature');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSelectCampagneForApply = (campagneId: string) => {
    setSelectedCampagneId(campagneId);
    setCurrentView('nouvelle_candidature');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900 selection:bg-blue-100 selection:text-blue-900">
      {/* Demo Sandbox Alert Header */}
      <DemoBanner />

      {/* Main Top Bar with Notification Center */}
      <Navbar
        currentView={currentView}
        onNavigate={handleNavigate}
        onSelectCandidature={handleSelectCandidature}
      />

      {/* Main Views Container */}
      <main className="flex-1">
        {currentView === 'accueil' && (
          <HomeView
            onNavigate={handleNavigate}
            onSelectCampagneForApply={handleSelectCampagneForApply}
          />
        )}

        {(currentView === 'connexion' || currentView === 'inscription') && (
          <AuthView
            initialMode={currentView === 'inscription' ? 'inscription' : 'connexion'}
            onNavigate={handleNavigate}
          />
        )}

        {currentView === 'acces_institutionnel' && (
          <InstitutionalAccessView onNavigate={handleNavigate} />
        )}

        {currentView === 'dashboard_candidat' && (
          <CandidatDashboard
            onNavigate={handleNavigate}
            onSelectCandidature={handleSelectCandidature}
          />
        )}

        {currentView === 'mes_candidatures' && (
          <MesCandidatures
            onNavigate={handleNavigate}
            onSelectCandidature={handleSelectCandidature}
          />
        )}

        {currentView === 'nouvelle_candidature' && (
          <NewApplicationWizard
            initialCampagneId={selectedCampagneId}
            onNavigate={handleNavigate}
            onApplicationCreated={(newId) => {
              handleSelectCandidature(newId);
            }}
          />
        )}

        {currentView === 'detail_candidature' && (
          <CandidatureDetail
            candidatureId={selectedCandidatureId}
            onBack={() => {
              if (currentRole === 'candidat') {
                handleNavigate('mes_candidatures');
              } else if (currentRole === 'directeur_these') {
                handleNavigate('dashboard_directeur_these');
              } else if (currentRole === 'directeur') {
                handleNavigate('dashboard_directeur');
              } else {
                handleNavigate('dashboard_admin');
              }
            }}
            onNavigate={handleNavigate}
          />
        )}

        {currentView === 'dashboard_directeur_these' && (
          <DirecteurTheseDashboard />
        )}

        {currentView === 'dashboard_directeur' && (
          <DirecteurDashboard />
        )}

        {currentView === 'dashboard_admin' && (
          <AdminDashboard />
        )}
      </main>

      {/* Institutional Footer */}
      <Footer />

      {/* Toast Notifications */}
      <ToastContainer />
    </div>
  );
};

export default function App() {
  return (
    <AuthProvider>
      <ApplicationProvider>
        <AppContent />
      </ApplicationProvider>
    </AuthProvider>
  );
}
