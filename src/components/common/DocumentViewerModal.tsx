/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Justificatif } from '../../types';
import { X, FileText, CheckCircle2, AlertCircle, ShieldCheck } from 'lucide-react';

interface DocumentViewerModalProps {
  document: Justificatif | null;
  onClose: () => void;
  canVerify?: boolean;
  onUpdateStatus?: (statut: Justificatif['statut'], motif?: string) => void;
}

export const DocumentViewerModal: React.FC<DocumentViewerModalProps> = ({
  document,
  onClose,
  canVerify,
  onUpdateStatus,
}) => {
  const [rejectReason, setRejectReason] = React.useState('');
  const [showRejectInput, setShowRejectInput] = React.useState(false);

  if (!document) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
      <div className="bg-white rounded-xl shadow-2xl border border-slate-200 w-full max-w-3xl max-h-[90vh] flex flex-col overflow-hidden animate-in fade-in zoom-in-95 duration-150">
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between bg-slate-50">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-blue-50 text-blue-700 rounded-lg">
              <FileText className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900">{document.label}</h3>
              <div className="flex items-center gap-2 text-xs text-slate-500 mt-0.5">
                <span>{document.nomFichier}</span>
                <span>·</span>
                <span>{document.taille}</span>
                <span>·</span>
                <span>Déposé le {document.dateUpload}</span>
              </div>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-slate-600 p-1.5 rounded-lg hover:bg-slate-200 transition"
            aria-label="Fermer la prévisualisation"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Viewer Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {/* Simulated Document Preview Canvas */}
          <div className="border border-slate-200 rounded-xl bg-slate-100 p-8 flex flex-col items-center justify-center min-h-[300px] text-center relative overflow-hidden">
            <div className="bg-white rounded-lg p-6 shadow-sm border border-slate-200 max-w-md w-full text-left space-y-4">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <div className="flex items-center gap-2">
                  <div className="w-6 h-6 rounded bg-emerald-600 text-white font-bold flex items-center justify-center text-xs">
                    🇲🇦
                  </div>
                  <span className="text-xs font-semibold uppercase tracking-wider text-slate-700">
                    Royaume du Maroc — Document Administratif
                  </span>
                </div>
                <span className="text-[10px] text-slate-400 font-mono">ARCHIVE NUMÉRIQUE</span>
              </div>

              <div className="space-y-2 py-2">
                <div className="text-xs font-medium text-slate-500">Nature de la pièce :</div>
                <div className="text-sm font-bold text-slate-900">{document.label}</div>
                <div className="text-xs text-slate-600 font-mono bg-slate-50 p-2 rounded border border-slate-100">
                  REF_SHA256: 7f83b1657ff1fc53b92dc18148a1d65dfc2d4b1fa3d677284addd200126d9069
                </div>
              </div>

              {document.code === 'cin' && (
                <div className="p-3 bg-blue-50/70 border border-blue-100 rounded text-xs space-y-1.5 text-blue-900">
                  <div className="font-semibold flex items-center gap-1.5">
                    <ShieldCheck className="w-4 h-4 text-blue-700" />
                    Extraction Optique assistée (OCR CIN) :
                  </div>
                  <p>Numéro CNIE : <strong className="font-mono">{document.ocrExtrait?.cinDetecte || 'CD712903'}</strong></p>
                  <p>Titulaire : <strong className="font-mono">{document.ocrExtrait?.nomDetecte || 'BETTAOUI'} {document.ocrExtrait?.prenomDetecte || 'AYMANE'}</strong></p>
                  <p className="text-[11px] text-slate-500 italic">
                    ℹ️ L’OCR sert à faciliter la saisie. Le gestionnaire effectue la conformité visuelle définitive.
                  </p>
                </div>
              )}

              <div className="pt-2 flex items-center justify-between text-xs text-slate-400 border-t border-slate-100">
                <span>Statut actuel : <strong className="text-slate-700 uppercase">{document.statut}</strong></span>
                <span>Format vérifié</span>
              </div>
            </div>
          </div>

          {/* Justification details */}
          {document.motifRejet && (
            <div className="p-3.5 bg-rose-50 border border-rose-200 rounded-lg text-xs text-rose-800 flex items-start gap-2.5">
              <AlertCircle className="w-4 h-4 shrink-0 text-rose-600 mt-0.5" />
              <div>
                <strong className="font-semibold">Motif de non-conformité notifié :</strong>
                <p className="mt-0.5">{document.motifRejet}</p>
              </div>
            </div>
          )}

          {/* Reviewer controls if permitted */}
          {canVerify && onUpdateStatus && (
            <div className="p-4 bg-slate-50 border border-slate-200 rounded-lg space-y-3">
              <h4 className="text-xs font-semibold uppercase text-slate-700 tracking-wider">
                Décision de conformité (Gestionnaire habilité)
              </h4>

              {showRejectInput ? (
                <div className="space-y-2">
                  <textarea
                    rows={2}
                    value={rejectReason}
                    onChange={(e) => setRejectReason(e.target.value)}
                    placeholder="Préciser la raison du refus (ex: page rognée, document périmé, illisible)..."
                    className="w-full text-xs p-2.5 border border-rose-300 rounded-md focus:ring-1 focus:ring-rose-500 focus:outline-hidden"
                  />
                  <div className="flex gap-2">
                    <button
                      onClick={() => {
                        if (rejectReason.trim()) {
                          onUpdateStatus('non_conforme', rejectReason);
                          setShowRejectInput(false);
                          setRejectReason('');
                          onClose();
                        }
                      }}
                      disabled={!rejectReason.trim()}
                      className="px-3 py-1.5 text-xs font-medium text-white bg-rose-600 hover:bg-rose-700 disabled:opacity-50 rounded-md"
                    >
                      Confirmer le refus de cette pièce
                    </button>
                    <button
                      onClick={() => setShowRejectInput(false)}
                      className="px-3 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-200 rounded-md"
                    >
                      Annuler
                    </button>
                  </div>
                </div>
              ) : (
                <div className="flex items-center gap-3">
                  <button
                    onClick={() => {
                      onUpdateStatus('conforme');
                      onClose();
                    }}
                    className="px-4 py-2 text-xs font-semibold text-emerald-800 bg-emerald-100 hover:bg-emerald-200 border border-emerald-300 rounded-lg flex items-center gap-1.5 transition"
                  >
                    <CheckCircle2 className="w-4 h-4 text-emerald-700" />
                    Valider la pièce (Conforme)
                  </button>
                  <button
                    onClick={() => setShowRejectInput(true)}
                    className="px-4 py-2 text-xs font-semibold text-rose-800 bg-rose-100 hover:bg-rose-200 border border-rose-300 rounded-lg flex items-center gap-1.5 transition"
                  >
                    <AlertCircle className="w-4 h-4 text-rose-700" />
                    Rejeter la pièce (Non conforme)
                  </button>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-6 py-3 border-t border-slate-200 bg-slate-50 flex items-center justify-end">
          <button
            onClick={onClose}
            className="px-4 py-2 text-xs font-medium text-slate-700 hover:bg-slate-200 rounded-lg transition"
          >
            Fermer
          </button>
        </div>
      </div>
    </div>
  );
};
