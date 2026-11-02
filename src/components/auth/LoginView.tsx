/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { ViewType, UserRole } from '../../types';
import {
  LogIn,
  Mail,
  Lock,
  Eye,
  EyeOff,
  AlertCircle,
  CheckCircle2,
  ShieldCheck,
  ArrowRight,
  GraduationCap,
  Building2,
} from 'lucide-react';

interface LoginViewProps {
  onNavigate: (view: ViewType) => void;
}

export const LoginView: React.FC<LoginViewProps> = ({ onNavigate }) => {
  const { login, resetPassword, loading, error, isDemoAuth, currentUser } = useAuth();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [formError, setFormError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [resetSent, setResetSent] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    setSuccessMsg(null);

    if (!email.trim() || !password) {
      setFormError('Veuillez saisir votre adresse e-mail et votre mot de passe.');
      return;
    }

    try {
      await login(email, password);
      // Determine redirection based on current/new user role
      setSuccessMsg('Connexion réussie ! Redirection en cours...');
      setTimeout(() => {
        const userRole = currentUser?.role || 'candidat';
        if (userRole === 'directeur_these') {
          onNavigate('dashboard_directeur_these');
        } else if (userRole === 'directeur') {
          onNavigate('dashboard_directeur');
        } else if (userRole === 'administrateur') {
          onNavigate('dashboard_admin');
        } else {
          onNavigate('dashboard_candidat');
        }
      }, 600);
    } catch (err: any) {
      if (err.code === 'auth/invalid-credential' || err.code === 'auth/user-not-found' || err.code === 'auth/wrong-password') {
        setFormError('Adresse e-mail ou mot de passe incorrect.');
      } else {
        setFormError(err.message || 'Échec de la connexion. Vérifiez vos identifiants.');
      }
    }
  };

  const handleForgotPassword = async () => {
    if (!email.trim()) {
      setFormError('Veuillez saisir votre adresse e-mail ci-dessus pour recevoir le lien de réinitialisation.');
      return;
    }
    try {
      await resetPassword(email);
      setResetSent(true);
      setSuccessMsg(`Un e-mail de réinitialisation de mot de passe a été envoyé à : ${email}`);
    } catch (err: any) {
      setFormError(err.message || 'Impossible d’envoyer l’e-mail de réinitialisation.');
    }
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8 bg-slate-50">
      <div className="w-full max-w-md space-y-6">
        {/* Header Branding */}
        <div className="text-center space-y-2">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-blue-900 text-white shadow-md border border-blue-950/20 mb-2">
            <span className="text-emerald-400 font-extrabold text-2xl tracking-tighter">G</span>
            <span className="text-white font-extrabold text-2xl tracking-tighter">CD</span>
          </div>

          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
            Espace de Connexion
          </h1>
          <p className="text-xs text-slate-500 max-w-sm mx-auto">
            Portail Officiel des Candidatures Doctorales · USMBA Fès
          </p>
        </div>

        {/* Main Login Card */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-md p-6 sm:p-8 space-y-6">
          {/* Status Banners */}
          {(formError || error) && (
            <div className="p-3.5 bg-rose-50 border border-rose-200 rounded-xl text-xs text-rose-800 flex items-start gap-2.5">
              <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
              <div>
                <span className="font-semibold block">Erreur d'authentification</span>
                <span className="text-[11px] leading-relaxed block mt-0.5">{formError || error}</span>
              </div>
            </div>
          )}

          {successMsg && (
            <div className="p-3.5 bg-emerald-50 border border-emerald-200 rounded-xl text-xs text-emerald-900 flex items-start gap-2.5">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
              <div>
                <span className="font-semibold block">Opération réussie</span>
                <span className="text-[11px] leading-relaxed block mt-0.5">{successMsg}</span>
              </div>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Email Field */}
            <div>
              <label htmlFor="login-email" className="block text-xs font-semibold text-slate-700 mb-1.5">
                Adresse e-mail universitaire ou personnelle *
              </label>
              <div className="relative">
                <input
                  id="login-email"
                  type="email"
                  required
                  autoComplete="username"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="nom.prenom@usmba.ac.ma"
                  className="w-full text-xs pl-9 pr-3 py-2.5 border border-slate-300 rounded-xl focus:ring-2 focus:ring-blue-600 focus:border-blue-600 focus:outline-hidden bg-slate-50/50 focus:bg-white transition"
                />
                <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
              </div>
            </div>

            {/* Password Field */}
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label htmlFor="login-password" className="block text-xs font-semibold text-slate-700">
                  Mot de passe *
                </label>
                <button
                  type="button"
                  onClick={handleForgotPassword}
                  className="text-[11px] font-medium text-blue-700 hover:text-blue-900 hover:underline cursor-pointer"
                >
                  Mot de passe oublié ?
                </button>
              </div>

              <div className="relative">
                <input
                  id="login-password"
                  type={showPassword ? 'text' : 'password'}
                  required
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••••••"
                  className="w-full text-xs pl-9 pr-10 py-2.5 border border-slate-300 rounded-xl focus:ring-2 focus:ring-blue-600 focus:border-blue-600 focus:outline-hidden bg-slate-50/50 focus:bg-white transition font-mono"
                />
                <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-3" />

                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-2.5 p-1 text-slate-400 hover:text-slate-600 rounded-lg transition cursor-pointer"
                  title={showPassword ? 'Masquer le mot de passe' : 'Afficher le mot de passe'}
                  aria-label={showPassword ? 'Masquer le mot de passe' : 'Afficher le mot de passe'}
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {/* Remember Me Option */}
            <div className="flex items-center justify-between pt-1">
              <label className="flex items-center gap-2 cursor-pointer text-xs text-slate-600">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="w-4 h-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                />
                <span>Mémoriser ma session sur cet appareil</span>
              </label>
            </div>

            {/* Submit Button */}
            <div className="pt-2">
              <button
                type="submit"
                disabled={loading}
                className="w-full py-3 bg-blue-700 hover:bg-blue-800 active:bg-blue-900 text-white font-bold text-xs rounded-xl shadow-xs transition flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
              >
                {loading ? (
                  <span className="flex items-center gap-2">
                    <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
                    <span>Connexion en cours...</span>
                  </span>
                ) : (
                  <>
                    <LogIn className="w-4 h-4" />
                    <span>Se connecter à la plateforme</span>
                  </>
                )}
              </button>
            </div>
          </form>

          {/* Registration & Institutional Link Dividers */}
          <div className="pt-4 border-t border-slate-100 space-y-3 text-center text-xs">
            <p className="text-slate-600">
              Vous postulez au Doctorat ?{' '}
              <button
                type="button"
                onClick={() => onNavigate('inscription')}
                className="font-bold text-blue-700 hover:underline cursor-pointer"
              >
                Créer un compte candidat
              </button>
            </p>

            <div className="pt-2">
              <button
                type="button"
                onClick={() => onNavigate('acces_institutionnel')}
                className="w-full py-2 bg-slate-50 hover:bg-slate-100 text-slate-700 rounded-xl text-[11px] font-semibold border border-slate-200 transition flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Building2 className="w-3.5 h-3.5 text-slate-500" />
                <span>Enseignant-chercheur ou Administrateur ? Accès institutionnel</span>
              </button>
            </div>
          </div>
        </div>

        {/* Security Compliance Footer */}
        <div className="flex items-center justify-center gap-2 text-[11px] text-slate-500">
          <ShieldCheck className="w-4 h-4 text-emerald-600" />
          <span>Connexion sécurisée SSL/TLS · Conformité CNDP Loi 09-08</span>
        </div>
      </div>
    </div>
  );
};
