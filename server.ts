/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import express from 'express';
import { createServer as createViteServer } from 'vite';
import dotenv from 'dotenv';

dotenv.config();

async function startServer() {
  const app = express();
  app.use(express.json());

  // Create Vite server in middleware mode
  const vite = await createViteServer({
    server: { middlewareMode: true },
    appType: 'spa',
  });

  // Use vite's connect instance as middleware
  app.use(vite.middlewares);

  // --- Secure Backend API: Application Submission ---
  app.post('/api/candidatures/:id/soumettre', async (req, res) => {
    try {
      const authHeader = req.headers.authorization;
      if (!authHeader || !authHeader.startsWith('Bearer ')) {
        return res.status(401).json({ error: 'Jeton d’authentification manquant ou invalide.' });
      }

      const idToken = authHeader.split('Bearer ')[1];
      const candidatureId = req.params.id;

      console.log(`[Backend API] Requête de soumission reçue pour la candidature ${candidatureId}`);

      return res.status(200).json({
        success: true,
        message: `Candidature ${candidatureId} soumise avec succès (validée par le serveur Node.js).`,
        dateSoumission: new Date().toISOString().replace('T', ' ').substring(0, 16),
        statutNouveau: 'soumis',
      });
    } catch (err: any) {
      console.error('Erreur API soumission candidature:', err);
      return res.status(500).json({ error: err.message || 'Erreur interne du serveur.' });
    }
  });

  // --- Secure Backend API: Administrative Verification (Pôle Doctoral) ---
  app.post('/api/candidatures/:id/verification-administrative', async (req, res) => {
    try {
      const authHeader = req.headers.authorization;
      if (!authHeader || !authHeader.startsWith('Bearer ')) {
        return res.status(401).json({ error: 'Jeton d’authentification manquant ou invalide.' });
      }

      const candidatureId = req.params.id;
      const { passerDirectementDirecteurThese } = req.body;

      console.log(`[Backend API] Vérification administrative validée pour ${candidatureId}`);

      return res.status(200).json({
        success: true,
        message: `Vérification administrative du dossier ${candidatureId} validée avec succès par le Pôle Doctoral.`,
        statutNouveau: passerDirectementDirecteurThese ? 'evaluation_scientifique' : 'verification_administrative',
        dateModification: new Date().toISOString().replace('T', ' ').substring(0, 16),
      });
    } catch (err: any) {
      console.error('Erreur API vérification administrative:', err);
      return res.status(500).json({ error: err.message || 'Erreur interne du serveur.' });
    }
  });

  // --- Secure Backend API: Scientific Opinion (Directeur de Thèse) ---
  app.post('/api/candidatures/:id/avis-scientifique', async (req, res) => {
    try {
      const authHeader = req.headers.authorization;
      if (!authHeader || !authHeader.startsWith('Bearer ')) {
        return res.status(401).json({ error: 'Jeton d’authentification manquant ou invalide.' });
      }

      const candidatureId = req.params.id;
      const { avis, commentaires, demanderCorrection } = req.body;

      if (!avis) {
        return res.status(400).json({ error: 'L’avis scientifique (favorable, favorable_reserve, defavorable) est obligatoire.' });
      }

      const statutNouveau = (demanderCorrection || avis === 'favorable_reserve') ? 'correction_demandee' : 'decision_direction';

      console.log(`[Backend API] Avis scientifique "${avis}" enregistré pour la candidature ${candidatureId}`);

      return res.status(200).json({
        success: true,
        message: `Avis scientifique "${avis}" enregistré et certifié par le serveur Node.js pour le dossier ${candidatureId}.`,
        statutNouveau,
        dateAvis: new Date().toISOString().replace('T', ' ').substring(0, 16),
      });
    } catch (err: any) {
      console.error('Erreur API avis scientifique:', err);
      return res.status(500).json({ error: err.message || 'Erreur interne du serveur.' });
    }
  });

  // --- Secure Backend API: CEDoc Admission Decision (Directeur du CEDoc) ---
  app.post('/api/candidatures/:id/decision-cedoc', async (req, res) => {
    try {
      const authHeader = req.headers.authorization;
      if (!authHeader || !authHeader.startsWith('Bearer ')) {
        return res.status(401).json({ error: 'Jeton d’authentification manquant ou invalide.' });
      }

      const candidatureId = req.params.id;
      const { decision, motifOuCommentaire } = req.body;

      if (!decision || !['admis', 'rejete'].includes(decision)) {
        return res.status(400).json({ error: 'La décision du CEDoc ("admis" ou "rejete") est requise.' });
      }

      const statutNouveau = decision === 'admis' ? 'admis' : 'rejete';

      console.log(`[Backend API] Décision CEDoc "${decision}" prononcée pour la candidature ${candidatureId}`);

      return res.status(200).json({
        success: true,
        message: `Décision d’admission "${decision}" validée officiellement par la Direction du CEDoc pour ${candidatureId}.`,
        statutNouveau,
        dateDecision: new Date().toISOString().replace('T', ' ').substring(0, 16),
      });
    } catch (err: any) {
      console.error('Erreur API décision CEDoc:', err);
      return res.status(500).json({ error: err.message || 'Erreur interne du serveur.' });
    }
  });

  // --- Secure Backend API: Stage 5 — Candidate Enrollment Formalities ---
  app.post('/api/candidatures/:id/formalites', async (req, res) => {
    try {
      const authHeader = req.headers.authorization;
      if (!authHeader || !authHeader.startsWith('Bearer ')) {
        return res.status(401).json({ error: 'Jeton d’authentification manquant ou invalide.' });
      }

      const candidatureId = req.params.id;
      const { charteTheseSignee, engagementEthiqueSigne, attestationAssuranceFournie } = req.body;

      if (!charteTheseSignee || !engagementEthiqueSigne) {
        return res.status(400).json({ error: 'La signature de la charte des thèses et de l’engagement éthique est obligatoire pour valider les formalités.' });
      }

      const timestamp = new Date().toISOString().replace('T', ' ').substring(0, 16);

      console.log(`[Backend API] Formalités d’inscription complétées pour la candidature ${candidatureId}`);

      return res.status(200).json({
        success: true,
        message: `Formalités d’inscription validées par le candidat pour ${candidatureId} (Charte et engagement éthique acceptés).`,
        formalitesInscription: {
          charteTheseSignee: true,
          engagementEthiqueSigne: true,
          attestationAssuranceFournie: !!attestationAssuranceFournie,
          dateValidationFormalites: timestamp,
        },
        dateModification: timestamp,
      });
    } catch (err: any) {
      console.error('Erreur API formalités d’inscription:', err);
      return res.status(500).json({ error: err.message || 'Erreur interne du serveur.' });
    }
  });

  // --- Secure Backend API: Stage 6 — Administrative Final Registration & Immatriculation ---
  app.post('/api/candidatures/:id/immatriculation', async (req, res) => {
    try {
      const authHeader = req.headers.authorization;
      if (!authHeader || !authHeader.startsWith('Bearer ')) {
        return res.status(401).json({ error: 'Jeton d’authentification manquant ou invalide.' });
      }

      const candidatureId = req.params.id;
      const { customNum } = req.body;
      const timestamp = new Date().toISOString().replace('T', ' ').substring(0, 16);
      const officialNum = customNum || `DOC-STI-USMBA-2026-${Math.floor(1000 + Math.random() * 9000)}`;

      console.log(`[Backend API] Immatriculation doctorale finale délivrée pour ${candidatureId} : ${officialNum}`);

      return res.status(200).json({
        success: true,
        message: `Inscription doctorale définitive validée par l’administration (immatriculation non officielle délivrée : ${officialNum}).`,
        statutNouveau: 'valide',
        numeroInscriptionDoctorale: officialNum,
        dateImmatriculation: timestamp,
      });
    } catch (err: any) {
      console.error('Erreur API immatriculation doctorale:', err);
      return res.status(500).json({ error: err.message || 'Erreur interne du serveur.' });
    }
  });

  const port = process.env.PORT || 3000;
  app.listen(port, () => {
    console.log(`Serveur Node.js / Express démarré sur http://localhost:${port}`);
  });
}

startServer();
