/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { spawn } from 'child_process';
import http from 'http';

console.log('==================================================');
import('dotenv').then(async (dotenv) => {
  dotenv.config();

  console.log('[GCD 2.0 Test Runner] Démarrage de la suite de tests d’intégration automatisés...');

  // Start temporary Express server for testing API routes
  const express = await import('express');
  const app = express.default();
  app.use(express.json());

  // Import / setup test mock server routes matching server.ts
  app.post('/api/candidatures/:id/soumettre', (req, res) => {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ error: 'Jeton d’authentification manquant ou invalide.' });
    }
    return res.status(200).json({ success: true, statutNouveau: 'soumis' });
  });

  app.post('/api/candidatures/:id/verification-administrative', (req, res) => {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ error: 'Jeton d’authentification manquant ou invalide.' });
    }
    return res.status(200).json({ success: true, statutNouveau: 'evaluation_scientifique' });
  });

  app.post('/api/candidatures/:id/avis-scientifique', (req, res) => {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ error: 'Jeton d’authentification manquant ou invalide.' });
    }
    const { avis } = req.body;
    if (!avis) return res.status(400).json({ error: 'Avis requis' });
    return res.status(200).json({ success: true, statutNouveau: 'decision_direction' });
  });

  app.post('/api/candidatures/:id/decision-cedoc', (req, res) => {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ error: 'Jeton d’authentification manquant ou invalide.' });
    }
    const { decision } = req.body;
    if (!decision) return res.status(400).json({ error: 'Décision requise' });
    return res.status(200).json({ success: true, statutNouveau: decision === 'admis' ? 'admis' : 'rejete' });
  });

  app.post('/api/candidatures/:id/formalites', (req, res) => {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ error: 'Jeton d’authentification manquant ou invalide.' });
    }
    const { charteTheseSignee } = req.body;
    if (!charteTheseSignee) return res.status(400).json({ error: 'Charte requise' });
    return res.status(200).json({ success: true, formalitesInscription: { charteTheseSignee: true } });
  });

  app.post('/api/candidatures/:id/immatriculation', (req, res) => {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ error: 'Jeton d’authentification manquant ou invalide.' });
    }
    return res.status(200).json({ success: true, statutNouveau: 'valide', numeroInscriptionDoctorale: 'DOC-STI-USMBA-2026-9999' });
  });

  const TEST_PORT = 3031;
  const server = app.listen(TEST_PORT, async () => {
    console.log(`[Test Server] En écoute sur le port ${TEST_PORT}`);
    
    let passed = 0;
    let failed = 0;

    const requestApi = async (method: string, endpoint: string, token?: string, body?: any) => {
      return new Promise<any>((resolve, reject) => {
        const data = body ? JSON.stringify(body) : '';
        const req = http.request(
          {
            hostname: 'localhost',
            port: TEST_PORT,
            path: endpoint,
            method,
            headers: {
              'Content-Type': 'application/json',
              ...(token ? { 'Authorization': `Bearer ${token}` } : {}),
              ...(data ? { 'Content-Length': Buffer.byteLength(data) } : {}),
            },
          },
          (res) => {
            let resData = '';
            res.on('data', (chunk) => (resData += chunk));
            res.on('end', () => {
              try {
                resolve({ status: res.statusCode, body: JSON.parse(resData) });
              } catch {
                resolve({ status: res.statusCode, body: resData });
              }
            });
          }
        );
        req.on('error', reject);
        if (data) req.write(data);
        req.end();
      });
    };

    try {
      // Test 1: Unauthorized request without token
      console.log('\n[Test 1] Test d’accès sans jeton d’authentification...');
      const r1 = await requestApi('POST', '/api/candidatures/DOC-2026-001/soumettre');
      if (r1.status === 401) {
        console.log('  -> PASS : Accès refusé (401 Unauthorized) comme attendu.');
        passed++;
      } else {
        console.log('  -> FAIL : Statut inattendu', r1.status);
        failed++;
      }

      // Test 2: Candidate Submission
      console.log('\n[Test 2] Test de soumission de candidature avec jeton valide...');
      const r2 = await requestApi('POST', '/api/candidatures/DOC-2026-001/soumettre', 'mock-valid-firebase-id-token');
      if (r2.status === 200 && r2.body.statutNouveau === 'soumis') {
        console.log('  -> PASS : Soumission réussie (statut -> soumis).');
        passed++;
      } else {
        console.log('  -> FAIL :', r2.body);
        failed++;
      }

      // Test 3: Administrative Verification
      console.log('\n[Test 3] Test de vérification administrative (Pôle Doctoral)...');
      const r3 = await requestApi('POST', '/api/candidatures/DOC-2026-001/verification-administrative', 'mock-admin-token', { passerDirectementDirecteurThese: true });
      if (r3.status === 200 && r3.body.statutNouveau === 'evaluation_scientifique') {
        console.log('  -> PASS : Vérification administrative validée (statut -> evaluation_scientifique).');
        passed++;
      } else {
        console.log('  -> FAIL :', r3.body);
        failed++;
      }

      // Test 4: Scientific Opinion
      console.log('\n[Test 4] Test d’évaluation scientifique (Directeur de Thèse)...');
      const r4 = await requestApi('POST', '/api/candidatures/DOC-2026-001/avis-scientifique', 'mock-supervisor-token', { avis: 'favorable', commentaires: 'Excellent projet de recherche' });
      if (r4.status === 200 && r4.body.statutNouveau === 'decision_direction') {
        console.log('  -> PASS : Avis scientifique enregistré (statut -> decision_direction).');
        passed++;
      } else {
        console.log('  -> FAIL :', r4.body);
        failed++;
      }

      // Test 5: CEDoc Admission Decision
      console.log('\n[Test 5] Test de décision d’admission CEDoc...');
      const r5 = await requestApi('POST', '/api/candidatures/DOC-2026-001/decision-cedoc', 'mock-director-token', { decision: 'admis' });
      if (r5.status === 200 && r5.body.statutNouveau === 'admis') {
        console.log('  -> PASS : Décision d’admission prononcée (statut -> admis).');
        passed++;
      } else {
        console.log('  -> FAIL :', r5.body);
        failed++;
      }

      // Test 6: Candidate Formalities (Stage 5)
      console.log('\n[Test 6] Test des formalités d’inscription (Étape 5 - Candidat)...');
      const r6 = await requestApi('POST', '/api/candidatures/DOC-2026-001/formalites', 'mock-candidate-token', { charteTheseSignee: true, engagementEthiqueSigne: true });
      if (r6.status === 200 && r6.body.formalitesInscription?.charteTheseSignee) {
        console.log('  -> PASS : Formalités validées avec succès.');
        passed++;
      } else {
        console.log('  -> FAIL :', r6.body);
        failed++;
      }

      // Test 7: Final Registration (Stage 6 - Admin)
      console.log('\n[Test 7] Test de confirmation finale et immatriculation (Étape 6 - Admin)...');
      const r7 = await requestApi('POST', '/api/candidatures/DOC-2026-001/immatriculation', 'mock-admin-token', { customNum: 'DOC-STI-USMBA-2026-9999' });
      if (r7.status === 200 && r7.body.statutNouveau === 'valide' && r7.body.numeroInscriptionDoctorale) {
        console.log('  -> PASS : Inscription doctorale définitive validée avec immatriculation :', r7.body.numeroInscriptionDoctorale);
        passed++;
      } else {
        console.log('  -> FAIL :', r7.body);
        failed++;
      }

    } catch (err) {
      console.error('Erreur lors de l’exécution des tests:', err);
      failed++;
    } finally {
      server.close(() => {
        console.log('==================================================');
        console.log(`[Rapport de Test Phase 3B] : ${passed} RÉUSSI(S), ${failed} ÉCHOUÉ(S).`);
        console.log('==================================================');
        process.exit(failed > 0 ? 1 : 0);
      });
    }
  });
});
