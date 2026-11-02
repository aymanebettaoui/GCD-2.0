/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { useApplication } from '../../context/ApplicationContext';
import { useAuth } from '../../context/AuthContext';
import { Campagne, Candidature } from '../../types';
import { StatCard } from '../common/StatCard';
import { StatusBadge } from '../common/Badge';
import { DEMO_USERS } from '../../data/mockData';
import {
  Building2,
  Calendar,
  PlusCircle,
  ShieldAlert,
  Users,
  Activity,
  ToggleLeft,
  ToggleRight,
  Settings,
  Database,
  Lock,
  Search,
  CheckCircle2,
  AlertCircle,
  FileSearch,
  ExternalLink,
  UserCheck,
  UserX,
  Clock,
  ShieldCheck,
  Award,
} from 'lucide-react';

export const AdminDashboard: React.FC = () => {
  const {
    campagnes,
    candidatures,
    systemAuditLogs,
    createCampagne,
    toggleCampagneStatut,
    validateAdministrativeCheck,
    confirmFinalEnrollment,
    institutionalRequests,
    processInstitutionalRequest,
  } = useApplication();
  const { currentUser } = useAuth();

  const [activeTab, setActiveTab] = useState<'statistiques' | 'dossiers_admin' | 'campagnes' | 'habilitations' | 'audit'>('statistiques');
  const [showNewCampaignModal, setShowNewCampaignModal] = useState(false);
  const [auditSearch, setAuditSearch] = useState('');
  const [dossierSearch, setDossierSearch] = useState('');

  // Form for new doctoral campaign
  const [newCampagne, setNewCampagne] = useState({
    code: 'DOC-STI-2027',
    titre: 'Campagne Doctorale — Sciences & Technologies 2026/2027',
    session: 'Automne 2026/2027',
    etablissement: 'Université Sidi Mohamed Ben Abdellah (USMBA)',
    cedoc: 'CEDoc Sciences & Technologies de l’Ingénieur',
    dateOuverture: '2026-06-15',
    dateFermeture: '2026-07-25',
    description: 'Recherche doctorale en IA, cybersécurité, biotechnologies et systèmes embarqués.',
    placesDisponibles: 40,
    noteMinimale: 13.0,
    ageMax: 35,
    serieBac: 'Sciences Mathématiques, Sciences Expérimentales',
    diplomes: 'Master de Recherche, Diplôme d’Ingénieur d’État',
  });

  // Global calculations
  const totalDossiers = candidatures.length;
  const dossiersInscrits = candidatures.filter((c) => c.statut === 'valide').length;
  const dossiersRejetes = candidatures.filter((c) => c.statut === 'rejete').length;
  const dossiersEnAttenteAdmin = candidatures.filter((c) => c.statut === 'soumis').length;
  const dossiersEnEvaluationThese = candidatures.filter(
    (c) => c.statut === 'evaluation_scientifique' || c.statut === 'verification_administrative'
  ).length;

  const handleCreateCampaignSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    createCampagne({
      code: newCampagne.code,
      titre: newCampagne.titre,
      session: newCampagne.session,
      etablissement: newCampagne.etablissement,
      cedoc: newCampagne.cedoc,
      dateOuverture: newCampagne.dateOuverture,
      dateFermeture: newCampagne.dateFermeture,
      statut: 'ouverte',
      description: newCampagne.description,
      placesDisponibles: Number(newCampagne.placesDisponibles),
      filieres: [
        {
          id: 'fil_' + Date.now(),
          intitule: 'Doctorat en Sciences de l’Ingénieur & Modélisation',
          sigle: 'DOC-SIM',
          description: 'Thèses de recherche appliquée en partenariat avec les laboratoires habilités.',
          places: Number(newCampagne.placesDisponibles),
        },
      ],
      conditions: {
        noteMinimale: Number(newCampagne.noteMinimale),
        ageMax: Number(newCampagne.ageMax),
        seriesBacAutorisees: newCampagne.serieBac.split(',').map((s) => s.trim()),
        diplomesRequis: newCampagne.diplomes.split(',').map((d) => d.trim()),
      },
    });
    setShowNewCampaignModal(false);
  };

  const filteredAudit = systemAuditLogs.filter(
    (l) =>
      l.description.toLowerCase().includes(auditSearch.toLowerCase()) ||
      l.acteur.toLowerCase().includes(auditSearch.toLowerCase()) ||
      l.type.toLowerCase().includes(auditSearch.toLowerCase())
  );

  const filteredDossiers = candidatures.filter(
    (c) =>
      c.id.toLowerCase().includes(dossierSearch.toLowerCase()) ||
      c.candidatNom.toLowerCase().includes(dossierSearch.toLowerCase()) ||
      c.candidatPrenom.toLowerCase().includes(dossierSearch.toLowerCase()) ||
      c.projetThese.sujet.toLowerCase().includes(dossierSearch.toLowerCase())
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Title & Central Direction Identification */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold uppercase tracking-wider text-blue-700 bg-blue-50 px-2 py-0.5 rounded border border-blue-200">
              Pôle des Études Doctorales
            </span>
            <span className="text-xs text-slate-500">
              Administration Centrale & Supervision des CEDoc (GCD 2.0)
            </span>
          </div>
          <h1 className="text-2xl font-bold text-slate-900 mt-1">
            Console d'Administration & Pilotage Doctoral
          </h1>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setShowNewCampaignModal(true)}
            className="px-4 py-2 bg-blue-700 hover:bg-blue-800 text-white rounded-lg text-xs font-semibold shadow-xs flex items-center gap-1.5 transition cursor-pointer"
          >
            <PlusCircle className="w-4 h-4" />
            <span>Nouvelle Campagne Doctorale</span>
          </button>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="flex border-b border-slate-200 text-xs font-semibold">
        <button
          onClick={() => setActiveTab('statistiques')}
          className={`pb-3 px-4 transition cursor-pointer ${
            activeTab === 'statistiques'
              ? 'text-blue-700 border-b-2 border-blue-600'
              : 'text-slate-500 hover:text-slate-800'
          }`}
        >
          Tableau de Bord & KPIs
        </button>
        <button
          onClick={() => setActiveTab('dossiers_admin')}
          className={`pb-3 px-4 transition cursor-pointer flex items-center gap-1.5 ${
            activeTab === 'dossiers_admin'
              ? 'text-blue-700 border-b-2 border-blue-600'
              : 'text-slate-500 hover:text-slate-800'
          }`}
        >
          <span>Instruction Administrative</span>
          {dossiersEnAttenteAdmin > 0 && (
            <span className="bg-amber-100 text-amber-900 px-1.5 py-0.2 rounded font-mono text-[10px] font-bold">
              {dossiersEnAttenteAdmin}
            </span>
          )}
        </button>
        <button
          onClick={() => setActiveTab('campagnes')}
          className={`pb-3 px-4 transition cursor-pointer flex items-center gap-1.5 ${
            activeTab === 'campagnes'
              ? 'text-blue-700 border-b-2 border-blue-600'
              : 'text-slate-500 hover:text-slate-800'
          }`}
        >
          <span>Gestion des Campagnes</span>
          <span className="bg-slate-100 px-1.5 py-0.2 rounded font-mono text-[10px]">
            {campagnes.length}
          </span>
        </button>
        <button
          onClick={() => setActiveTab('habilitations')}
          className={`pb-3 px-4 transition cursor-pointer flex items-center gap-1.5 ${
            activeTab === 'habilitations'
              ? 'text-blue-700 border-b-2 border-blue-600'
              : 'text-slate-500 hover:text-slate-800'
          }`}
        >
          <span>Habilitations & Demandes d'Accès</span>
          {institutionalRequests.filter((r) => r.statut === 'en_attente').length > 0 && (
            <span className="bg-amber-100 text-amber-900 border border-amber-300 px-1.5 py-0.2 rounded font-mono text-[10px] font-bold">
              {institutionalRequests.filter((r) => r.statut === 'en_attente').length}
            </span>
          )}
        </button>
        <button
          onClick={() => setActiveTab('audit')}
          className={`pb-3 px-4 transition cursor-pointer flex items-center gap-1.5 ${
            activeTab === 'audit'
              ? 'text-blue-700 border-b-2 border-blue-600'
              : 'text-slate-500 hover:text-slate-800'
          }`}
        >
          <span>Journal d'Audit Central</span>
          <span className="bg-slate-100 px-1.5 py-0.2 rounded font-mono text-[10px]">
            {systemAuditLogs.length}
          </span>
        </button>
      </div>

      {/* Tab 1: KPIs & Statistiques */}
      {activeTab === 'statistiques' && (
        <div className="space-y-6">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <StatCard
              label="Total Candidatures"
              value={totalDossiers}
              sublabel="Projets de thèse déposés"
              icon={<Database className="w-4 h-4 text-blue-600" />}
            />
            <StatCard
              label="À Vérifier Administrativement"
              value={dossiersEnAttenteAdmin}
              sublabel="Dossiers fraîchement soumis"
              icon={<FileSearch className="w-4 h-4 text-amber-600" />}
            />
            <StatCard
              label="Inscriptions Doctorales Validées"
              value={dossiersInscrits}
              sublabel={`${Math.round((dossiersInscrits / (totalDossiers || 1)) * 100)}% d'admission`}
              icon={<Users className="w-4 h-4 text-emerald-600" />}
            />
            <StatCard
              label="Candidatures Non Retenues"
              value={dossiersRejetes}
              sublabel="Non conformes aux critères"
              icon={<ShieldAlert className="w-4 h-4 text-rose-600" />}
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-4">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                Répartition des Doctorants par CEDoc & Formation
              </h3>
              <div className="space-y-3">
                {campagnes.map((camp) => {
                  const count = candidatures.filter((c) => c.campagneId === camp.id).length;
                  const pct = totalDossiers > 0 ? Math.round((count / totalDossiers) * 100) : 0;
                  return (
                    <div key={camp.id} className="space-y-1">
                      <div className="flex justify-between text-xs font-medium text-slate-700">
                        <span className="truncate max-w-xs">{camp.titre}</span>
                        <span className="font-mono">{count} dossiers ({pct}%)</span>
                      </div>
                      <div className="h-2 rounded-full bg-slate-100 overflow-hidden">
                        <div
                          className="h-full bg-blue-600 rounded-full"
                          style={{ width: `${pct}%` }}
                        ></div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-4">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                Gouvernance Doctorale & Conformité CNDP
              </h3>
              <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-xl space-y-2 text-xs text-emerald-950">
                <div className="font-bold flex items-center gap-1.5 text-emerald-900">
                  <ShieldCheck className="w-4 h-4 text-emerald-700" />
                  <span>Cadre Réglementaire des Thèses au Maroc</span>
                </div>
                <p className="text-[11px] leading-relaxed text-emerald-800">
                  Les 4 rôles opérationnels cloisonnent strictement l'accès aux projets scientifiques. L'avis scientifique de l'encadrant est obligatoire préalablement à toute décision d'inscription prise par la Direction du CEDoc.
                </p>
              </div>

              <div className="grid grid-cols-2 gap-3 text-xs pt-2">
                <div className="p-3 bg-slate-50 rounded-lg border border-slate-100">
                  <div className="text-slate-500 text-[10px]">Délai moyen d'instruction</div>
                  <div className="text-lg font-bold text-slate-800 tabular-numbers">3.1 jours</div>
                </div>
                <div className="p-3 bg-slate-50 rounded-lg border border-slate-100">
                  <div className="text-slate-500 text-[10px]">Taux d'avis scientifiques émis</div>
                  <div className="text-lg font-bold text-slate-800 tabular-numbers">87.5%</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Tab 2: Instruction Administrative (Admin checks degrees and sends to Thesis Supervisor) */}
      {activeTab === 'dossiers_admin' && (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden space-y-4 p-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h3 className="text-base font-bold text-slate-900">
                Contrôle Administratif des Pièces & Transmission à l'Encadrant
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Validez la conformité du Master / Diplôme d'ingénieur avant transmission au Directeur de Thèse.
              </p>
            </div>

            <div className="relative w-full sm:w-64">
              <input
                type="text"
                value={dossierSearch}
                onChange={(e) => setDossierSearch(e.target.value)}
                placeholder="Filtrer par candidat ou sujet..."
                className="w-full text-xs pl-8 pr-3 py-2 border border-slate-300 rounded-lg focus:ring-1 focus:ring-blue-600 focus:outline-hidden"
              />
              <Search className="w-4 h-4 text-slate-400 absolute left-2.5 top-2.5" />
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-600 uppercase text-[10px] border-b border-slate-200">
                <tr>
                  <th className="p-3">N° Dossier</th>
                  <th className="p-3">Candidat</th>
                  <th className="p-3">Diplôme Déclaré</th>
                  <th className="p-3">Directeur de Thèse & Labo</th>
                  <th className="p-3">Statut Actuel</th>
                  <th className="p-3 text-right">Action Administrative</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredDossiers.map((c) => (
                  <tr key={c.id} className="hover:bg-slate-50">
                    <td className="p-3 font-mono font-bold text-slate-900 whitespace-nowrap">{c.id}</td>
                    <td className="p-3 font-semibold text-slate-800">
                      <div>{c.candidatNom} {c.candidatPrenom}</div>
                      <div className="text-[10px] text-slate-500 font-normal">CIN: {c.cin}</div>
                    </td>
                    <td className="p-3">
                      <div className="truncate max-w-xs font-medium text-slate-800">
                        {c.parcoursAcademique.diplomeSuperieur}
                      </div>
                      <div className="text-[10px] text-slate-500 font-mono">
                        Note: {c.parcoursAcademique.moyenneSup}/20
                      </div>
                    </td>
                    <td className="p-3">
                      <div className="font-semibold text-slate-800">{c.projetThese.directeurTheseNom}</div>
                      <div className="text-[10px] text-slate-500 truncate max-w-xs">{c.projetThese.laboratoireAccueil}</div>
                    </td>
                    <td className="p-3 whitespace-nowrap">
                      <StatusBadge status={c.statut} size="sm" />
                    </td>
                    <td className="p-3 text-right whitespace-nowrap">
                      {c.statut === 'soumis' ? (
                        <button
                          onClick={() => validateAdministrativeCheck(c.id, currentUser?.nom || 'Tariq Bennani', true)}
                          className="px-3 py-1.5 bg-blue-700 hover:bg-blue-800 text-white rounded text-xs font-semibold shadow-xs transition flex items-center gap-1.5 ml-auto cursor-pointer"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>Valider & Transmettre au Dir. Thèse</span>
                        </button>
                      ) : c.statut === 'admis' ? (
                        <div className="flex items-center justify-end gap-2">
                          {c.formalitesInscription?.charteTheseSignee ? (
                            <span className="text-[10px] bg-emerald-50 text-emerald-800 border border-emerald-200 px-2 py-0.5 rounded font-medium">
                              Formalités candidat signées
                            </span>
                          ) : (
                            <span className="text-[10px] bg-amber-50 text-amber-800 border border-amber-200 px-2 py-0.5 rounded font-medium">
                              En attente formalités candidat
                            </span>
                          )}
                          <button
                            onClick={() => confirmFinalEnrollment(c.id, currentUser?.nom || 'Tariq Bennani')}
                            className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded text-xs font-semibold shadow-xs transition flex items-center gap-1.5 cursor-pointer"
                            title="Confirmer la vérification finale et attribuer le numéro officiel d'étudiant chercheur (Étape 6)"
                          >
                            <Award className="w-3.5 h-3.5" />
                            <span>6. Inscription définitive</span>
                          </button>
                        </div>
                      ) : c.statut === 'valide' ? (
                        <span className="text-emerald-700 font-mono text-[11px] font-semibold flex items-center justify-end gap-1">
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                          <span>N° {c.projetThese.decisionDirection?.numeroInscriptionDoctorale || 'Inscrit'}</span>
                        </span>
                      ) : (
                        <span className="text-slate-400 italic text-[11px]">Étape administrative validée</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Tab 3: Gestion des Campagnes */}
      {activeTab === 'campagnes' && (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
          <div className="p-4 border-b border-slate-200 flex items-center justify-between">
            <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
              Campagnes d'Inscription Doctorales & CEDoc
            </h3>
            <span className="text-xs text-slate-500">
              Activez ou clôturez les périodes de dépôt
            </span>
          </div>

          <div className="divide-y divide-slate-100">
            {campagnes.map((camp) => (
              <div
                key={camp.id}
                className="p-5 flex flex-col md:flex-row md:items-center justify-between gap-4 hover:bg-slate-50 transition"
              >
                <div className="space-y-1.5 flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs font-bold text-slate-900 bg-slate-100 px-2 py-0.5 rounded">
                      {camp.code}
                    </span>
                    <span
                      className={`text-xs font-semibold px-2 py-0.5 rounded-full ${
                        camp.statut === 'ouverte'
                          ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                          : 'bg-slate-100 text-slate-600'
                      }`}
                    >
                      {camp.statut === 'ouverte' ? 'Dépôts Ouverts' : 'Clôturée'}
                    </span>
                  </div>

                  <h4 className="text-sm font-bold text-slate-900">{camp.titre}</h4>
                  <div className="text-xs text-purple-700 font-semibold">{camp.cedoc} · {camp.etablissement}</div>

                  <div className="flex flex-wrap items-center gap-4 text-xs text-slate-600 pt-1 font-mono">
                    <span>Places : {camp.placesDisponibles}</span>
                    <span>·</span>
                    <span>Seuil Master : ≥ {camp.conditions.noteMinimale}/20</span>
                    <span>·</span>
                    <span>Âge max : {camp.conditions.ageMax} ans</span>
                    <span>·</span>
                    <span>Période : {camp.dateOuverture} au {camp.dateFermeture}</span>
                  </div>
                </div>

                <div className="flex items-center gap-3 shrink-0 self-end md:self-center">
                  <button
                    onClick={() => toggleCampagneStatut(camp.id)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold border flex items-center gap-1.5 transition cursor-pointer ${
                      camp.statut === 'ouverte'
                        ? 'bg-rose-50 text-rose-700 border-rose-200 hover:bg-rose-100'
                        : 'bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100'
                    }`}
                  >
                    {camp.statut === 'ouverte' ? (
                      <>
                        <ToggleRight className="w-4 h-4" />
                        <span>Clôturer les dépôts</span>
                      </>
                    ) : (
                      <>
                        <ToggleLeft className="w-4 h-4" />
                        <span>Ouvrir les dépôts</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Tab 4: Rôles & Affectations (Les 4 rôles + Demandes institutionnelles) */}
      {activeTab === 'habilitations' && (
        <div className="space-y-6">
          {/* Institutional Access Requests Queue */}
          <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4 shadow-xs">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-4">
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="text-base font-bold text-slate-900">
                    Demandes d'Accès Institutionnel (Gouvernance & Habilitations)
                  </h3>
                  <span className="text-xs bg-amber-50 text-amber-900 border border-amber-200 px-2 py-0.5 rounded font-medium">
                    {institutionalRequests.filter((r) => r.statut === 'en_attente').length} en attente
                  </span>
                </div>
                <p className="text-xs text-slate-500 mt-0.5">
                  Conformément au modèle de sécurité GCD 2.0, l'attribution des rôles privilégiés (Directeur de Thèse, Directeur CEDoc, Administrateur) exige la validation préalable par l'administration centrale.
                </p>
              </div>
            </div>

            {institutionalRequests.length === 0 ? (
              <p className="text-xs text-slate-500 italic py-4">Aucune demande d'accès enregistrée.</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50 text-slate-600 uppercase text-[10px] border-b border-slate-200 font-semibold">
                    <tr>
                      <th className="p-3">Demandeur</th>
                      <th className="p-3">Rôle Sollicité</th>
                      <th className="p-3">Établissement / Université</th>
                      <th className="p-3">Laboratoire / Service</th>
                      <th className="p-3">Identifiant / Spécialité</th>
                      <th className="p-3">Date Demande</th>
                      <th className="p-3 text-right">Décision Habilitation</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {institutionalRequests.map((req) => (
                      <tr key={req.id} className="hover:bg-slate-50">
                        <td className="p-3 font-semibold text-slate-900">
                          <div>Pr. {req.prenom} {req.nom}</div>
                          <div className="text-[10px] text-slate-500 font-normal font-mono">{req.emailProfessionnel}</div>
                        </td>
                        <td className="p-3 whitespace-nowrap">
                          <span
                            className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded uppercase ${
                              req.roleSollicite === 'directeur_these'
                                ? 'bg-purple-50 text-purple-800 border border-purple-200'
                                : req.roleSollicite === 'directeur'
                                ? 'bg-indigo-50 text-indigo-800 border border-indigo-200'
                                : 'bg-blue-50 text-blue-800 border border-blue-200'
                            }`}
                          >
                            {req.roleSollicite}
                          </span>
                        </td>
                        <td className="p-3 text-slate-700">{req.etablissementOuUniversite}</td>
                        <td className="p-3 text-slate-700">
                          {req.laboratoireOuCedoc || req.departementOuService || '—'}
                        </td>
                        <td className="p-3 text-slate-600 font-mono text-[11px]">
                          {req.identifiantProfessionnel || req.specialiteOuFonction || req.perimetreAccesSollicite || '—'}
                        </td>
                        <td className="p-3 text-slate-500 font-mono whitespace-nowrap">{req.dateDemande}</td>
                        <td className="p-3 text-right whitespace-nowrap">
                          {req.statut === 'en_attente' ? (
                            <div className="flex items-center justify-end gap-2">
                              <button
                                onClick={() =>
                                  processInstitutionalRequest(
                                    req.id,
                                    'approuve',
                                    currentUser?.nom || 'Tariq Bennani'
                                  )
                                }
                                className="px-2.5 py-1 bg-emerald-600 hover:bg-emerald-700 text-white rounded text-[11px] font-semibold transition cursor-pointer flex items-center gap-1 shadow-xs"
                              >
                                <UserCheck className="w-3.5 h-3.5" />
                                <span>Approuver</span>
                              </button>
                              <button
                                onClick={() =>
                                  processInstitutionalRequest(
                                    req.id,
                                    'rejete',
                                    currentUser?.nom || 'Tariq Bennani',
                                    'Incompatibilité des justificatifs institutionnels.'
                                  )
                                }
                                className="px-2.5 py-1 bg-rose-50 text-rose-700 hover:bg-rose-100 border border-rose-200 rounded text-[11px] font-semibold transition cursor-pointer flex items-center gap-1"
                              >
                                <UserX className="w-3.5 h-3.5" />
                                <span>Rejeter</span>
                              </button>
                            </div>
                          ) : req.statut === 'approuve' ? (
                            <span className="text-[11px] font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded flex items-center gap-1 justify-end">
                              <UserCheck className="w-3.5 h-3.5" />
                              <span>Habilitation Approuvée</span>
                            </span>
                          ) : (
                            <span className="text-[11px] font-semibold text-rose-700 bg-rose-50 border border-rose-200 px-2 py-0.5 rounded flex items-center gap-1 justify-end">
                              <UserX className="w-3.5 h-3.5" />
                              <span>Demande Rejetée</span>
                            </span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-6 shadow-xs">
          <div className="border-b border-slate-100 pb-4">
            <h3 className="text-base font-bold text-slate-900">
              Matrice RBAC des 4 Rôles Métier Doctoraux
            </h3>
            <p className="text-xs text-slate-600 mt-0.5">
              Cloisonnement strict et habilitations selon les prérogatives réglementaires du CEDoc.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {Object.entries(DEMO_USERS).map(([key, u]) => (
              <div key={key} className="p-4 bg-slate-50 border border-slate-200 rounded-xl space-y-2 text-xs">
                <div className="font-bold text-slate-900 text-sm">{u.prenom} {u.nom}</div>
                <div className="text-[11px] font-mono uppercase bg-white border border-slate-200 px-2 py-0.5 rounded w-fit font-bold text-blue-700">
                  {u.role}
                </div>
                <div className="text-slate-600 text-[11px] leading-tight pt-1">
                  {u.departement || u.specialite}
                </div>
                <div className="text-[10px] text-slate-400 font-mono truncate">{u.email}</div>
              </div>
            ))}
          </div>

          <div className="overflow-x-auto pt-4">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-600 font-semibold uppercase text-[10px] border-b border-slate-200">
                <tr>
                  <th className="p-3">Prérogative Fonctionnelle</th>
                  <th className="p-3 text-center">CANDIDAT</th>
                  <th className="p-3 text-center">DIRECTEUR_THESE</th>
                  <th className="p-3 text-center">DIRECTEUR (CEDoc)</th>
                  <th className="p-3 text-center">ADMINISTRATEUR</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                <tr>
                  <td className="p-3 font-medium text-slate-800">Dépôt et suivi de son projet doctoral</td>
                  <td className="p-3 text-center text-emerald-600 font-bold">✓ Propre dossier</td>
                  <td className="p-3 text-center text-slate-400">—</td>
                  <td className="p-3 text-center text-slate-400">—</td>
                  <td className="p-3 text-center text-slate-400">—</td>
                </tr>
                <tr>
                  <td className="p-3 font-medium text-slate-800">Évaluation scientifique du sujet de thèse</td>
                  <td className="p-3 text-center text-slate-400">—</td>
                  <td className="p-3 text-center text-emerald-600 font-bold">✓ Projets assignés</td>
                  <td className="p-3 text-center text-slate-400">Consultation</td>
                  <td className="p-3 text-center text-slate-400">—</td>
                </tr>
                <tr>
                  <td className="p-3 font-medium text-slate-800">Demande de compléments scientifiques</td>
                  <td className="p-3 text-center text-slate-400">—</td>
                  <td className="p-3 text-center text-emerald-600 font-bold">✓</td>
                  <td className="p-3 text-center text-emerald-600 font-bold">✓</td>
                  <td className="p-3 text-center text-emerald-600 font-bold">✓ (Admin)</td>
                </tr>
                <tr>
                  <td className="p-3 font-medium text-slate-800">Décision d’inscription doctorale définitive</td>
                  <td className="p-3 text-center text-slate-400">—</td>
                  <td className="p-3 text-center text-slate-400">—</td>
                  <td className="p-3 text-center text-emerald-600 font-bold">✓ Décisionnaire final</td>
                  <td className="p-3 text-center text-slate-400">Supervision</td>
                </tr>
                <tr>
                  <td className="p-3 font-medium text-slate-800">Configuration des campagnes & quotas</td>
                  <td className="p-3 text-center text-slate-400">—</td>
                  <td className="p-3 text-center text-slate-400">—</td>
                  <td className="p-3 text-center text-slate-400">—</td>
                  <td className="p-3 text-center text-emerald-600 font-bold">✓ Exclusif</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>
      )}

      {/* Tab 5: Journal d'Audit Central */}
      {activeTab === 'audit' && (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-xs space-y-4 p-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h3 className="text-base font-bold text-slate-900">
                Journal Centralisé des Événements & Accès Doctoraux
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Chaque action sensible (soumission, conformité, avis de thèse, décision CEDoc) est consignée.
              </p>
            </div>

            <div className="relative w-full sm:w-64">
              <input
                type="text"
                value={auditSearch}
                onChange={(e) => setAuditSearch(e.target.value)}
                placeholder="Filtrer les logs..."
                className="w-full text-xs pl-8 pr-3 py-2 border border-slate-300 rounded-lg focus:ring-1 focus:ring-blue-600 focus:outline-hidden"
              />
              <Search className="w-4 h-4 text-slate-400 absolute left-2.5 top-2.5" />
            </div>
          </div>

          {/* Security Disclaimer as requested by prompt */}
          <div className="p-3.5 bg-amber-50 border border-amber-200 rounded-xl text-xs text-amber-900 flex items-start gap-3">
            <ShieldAlert className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
            <div>
              <strong className="font-semibold block text-amber-950">
                Mention d'intégrité de la journalisation (Phase 1)
              </strong>
              <p className="text-[11px] text-amber-800 mt-0.5 leading-relaxed">
                Ce journal local d'audit est géré en mémoire et stockage local pour les besoins de démonstration. Il n'est pas encore infalsifiable. L'inviolabilité juridique, le chaînage cryptographique et l'horodatage certifié seront assurés lors de la Phase 2 avec Firestore et Cloud KMS. Les utilisateurs ordinaires ne peuvent ni modifier ni supprimer ces entrées.
              </p>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs font-mono">
              <thead className="bg-slate-50 text-slate-500 text-[10px] uppercase border-b border-slate-200 font-sans">
                <tr>
                  <th className="p-3">Horodatage</th>
                  <th className="p-3">Type Événement</th>
                  <th className="p-3">Acteur Identifié</th>
                  <th className="p-3">Description Opération</th>
                  <th className="p-3">IP Source</th>
                  <th className="p-3">Statut</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-[11px]">
                {filteredAudit.map((log) => (
                  <tr key={log.id} className="hover:bg-slate-50">
                    <td className="p-3 text-slate-500 whitespace-nowrap">{log.horodatage}</td>
                    <td className="p-3 font-semibold text-blue-700 whitespace-nowrap">{log.type}</td>
                    <td className="p-3 text-slate-800 whitespace-nowrap">{log.acteur}</td>
                    <td className="p-3 text-slate-700 max-w-sm truncate">{log.description}</td>
                    <td className="p-3 text-slate-500">{log.adresseIp}</td>
                    <td className="p-3">
                      <span className="text-[10px] bg-emerald-50 text-emerald-700 px-1.5 py-0.5 rounded border border-emerald-200 font-bold">
                        {log.statut}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* New Campaign Creation Modal */}
      {showNewCampaignModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 space-y-4 shadow-2xl border border-slate-200 animate-in zoom-in-95 duration-150">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-base font-bold text-slate-900">
                Créer une Nouvelle Campagne Doctorale
              </h3>
              <button
                onClick={() => setShowNewCampaignModal(false)}
                className="text-slate-400 hover:text-slate-600 text-sm cursor-pointer"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleCreateCampaignSubmit} className="space-y-3 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-medium text-slate-700 mb-1">Code Campagne *</label>
                  <input
                    type="text"
                    required
                    value={newCampagne.code}
                    onChange={(e) => setNewCampagne({ ...newCampagne, code: e.target.value })}
                    className="w-full p-2 border border-slate-300 rounded-lg font-mono"
                  />
                </div>
                <div>
                  <label className="block font-medium text-slate-700 mb-1">Session *</label>
                  <input
                    type="text"
                    required
                    value={newCampagne.session}
                    onChange={(e) => setNewCampagne({ ...newCampagne, session: e.target.value })}
                    className="w-full p-2 border border-slate-300 rounded-lg"
                  />
                </div>
              </div>

              <div>
                <label className="block font-medium text-slate-700 mb-1">Intitulé Officiel de la Campagne *</label>
                <input
                  type="text"
                  required
                  value={newCampagne.titre}
                  onChange={(e) => setNewCampagne({ ...newCampagne, titre: e.target.value })}
                  className="w-full p-2 border border-slate-300 rounded-lg"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-medium text-slate-700 mb-1">Centre d'Études Doctorales (CEDoc) *</label>
                  <input
                    type="text"
                    required
                    value={newCampagne.cedoc}
                    onChange={(e) => setNewCampagne({ ...newCampagne, cedoc: e.target.value })}
                    className="w-full p-2 border border-slate-300 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block font-medium text-slate-700 mb-1">Établissement Universitaire *</label>
                  <input
                    type="text"
                    required
                    value={newCampagne.etablissement}
                    onChange={(e) => setNewCampagne({ ...newCampagne, etablissement: e.target.value })}
                    className="w-full p-2 border border-slate-300 rounded-lg"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-medium text-slate-700 mb-1">Seuil minimal Master (/20)</label>
                  <input
                    type="number"
                    step="0.1"
                    required
                    value={newCampagne.noteMinimale}
                    onChange={(e) => setNewCampagne({ ...newCampagne, noteMinimale: parseFloat(e.target.value) || 13 })}
                    className="w-full p-2 border border-slate-300 rounded-lg font-mono"
                  />
                </div>
                <div>
                  <label className="block font-medium text-slate-700 mb-1">Âge maximum admis</label>
                  <input
                    type="number"
                    required
                    value={newCampagne.ageMax}
                    onChange={(e) => setNewCampagne({ ...newCampagne, ageMax: parseInt(e.target.value) || 35 })}
                    className="w-full p-2 border border-slate-300 rounded-lg font-mono"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-medium text-slate-700 mb-1">Date d'ouverture</label>
                  <input
                    type="date"
                    required
                    value={newCampagne.dateOuverture}
                    onChange={(e) => setNewCampagne({ ...newCampagne, dateOuverture: e.target.value })}
                    className="w-full p-2 border border-slate-300 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block font-medium text-slate-700 mb-1">Date limite de dépôt</label>
                  <input
                    type="date"
                    required
                    value={newCampagne.dateFermeture}
                    onChange={(e) => setNewCampagne({ ...newCampagne, dateFermeture: e.target.value })}
                    className="w-full p-2 border border-slate-300 rounded-lg"
                  />
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowNewCampaignModal(false)}
                  className="px-4 py-2 text-xs font-medium text-slate-600 hover:bg-slate-100 rounded-lg cursor-pointer"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 text-xs font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-lg shadow-xs cursor-pointer"
                >
                  Créer et publier la campagne doctorale
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
