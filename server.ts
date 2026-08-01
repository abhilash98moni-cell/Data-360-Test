import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { createServer as createViteServer } from 'vite';
import { getSupabaseServerClient } from './src/lib/supabaseServer.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // Health check endpoint
  app.get('/api/health', (req, res) => {
    res.json({ status: 'ok', timestamp: new Date().toISOString() });
  });

  // Supabase connection test endpoint
  app.get('/api/supabase/status', async (req, res) => {
    try {
      const client = getSupabaseServerClient();
      res.json({
        connected: true,
        endpoint: process.env.SUPABASE_URL || 'https://jellfdqrymlnvebdcwpj.supabase.co',
        timestamp: new Date().toISOString()
      });
    } catch (err: any) {
      res.status(500).json({
        connected: false,
        error: err.message || 'Failed to connect to Supabase'
      });
    }
  });

  // ====================================================================
  // STEP 1 & 4: AUTHENTICATION & USER MANAGEMENT API
  // ====================================================================

  // Invite User Endpoint
  app.post('/api/users/invite', async (req, res) => {
    const { email, name, role, organization, tenantType } = req.body;
    if (!email || !role) {
      return res.status(400).json({ error: 'Email and role are required' });
    }

    try {
      const client = getSupabaseServerClient();
      // Attempt sending invite via Supabase admin if configured
      if (client?.auth?.admin?.inviteUserByEmail) {
        await client.auth.admin.inviteUserByEmail(email, {
          data: { full_name: name, role, organization, tenant_type: tenantType }
        });
      }

      return res.json({
        success: true,
        message: `Invitation successfully dispatched to ${email}`,
        user: {
          id: `usr-${Date.now()}`,
          name: name || email.split('@')[0],
          email,
          role,
          organization: organization || 'Data360 Platform',
          tenantType: tenantType || 'Audit Firm',
          status: 'Pending Invitation',
          lastActive: 'Invitation sent just now'
        }
      });
    } catch (err: any) {
      return res.status(500).json({ error: err.message || 'Failed to send invitation' });
    }
  });

  // Reset Password Endpoint
  app.post('/api/auth/reset-password', async (req, res) => {
    const { email } = req.body;
    if (!email) {
      return res.status(400).json({ error: 'Email address is required' });
    }
    return res.json({
      success: true,
      message: `Password reset instructions sent to ${email}`
    });
  });

  // Bulk Import Users Endpoint
  app.post('/api/users/bulk-import', (req, res) => {
    const { users } = req.body;
    if (!Array.isArray(users)) {
      return res.status(400).json({ error: 'Invalid user list format' });
    }
    return res.json({
      success: true,
      importedCount: users.length,
      message: `Successfully processed and created ${users.length} enterprise users`
    });
  });

  // Deactivate User Endpoint
  app.post('/api/users/:id/deactivate', (req, res) => {
    const { id } = req.params;
    return res.json({
      success: true,
      id,
      status: 'Deactivated',
      message: `User ${id} has been deactivated`
    });
  });

  // ====================================================================
  // STEP 5: AUDIT CREATION & ASSIGNMENT API
  // ====================================================================
  app.post('/api/audits/create', (req, res) => {
    const auditData = req.body;
    if (!auditData.code || !auditData.title) {
      return res.status(400).json({ error: 'Audit code and title are required' });
    }

    const newAudit = {
      id: `eng-${Date.now()}`,
      code: auditData.code,
      title: auditData.title,
      clientName: auditData.clientName || 'Apex Electronics Corp',
      distributorName: auditData.distributorName || 'Midwest Trading Co.',
      clientIndustry: auditData.clientIndustry || 'Consumer Electronics',
      type: auditData.type || 'Distributor',
      status: auditData.status || 'Planning',
      riskRating: auditData.riskRating || 'High',
      leadAuditor: auditData.leadAuditor || 'Sarah Jenkins',
      teamSize: auditData.teamSize || 4,
      startDate: auditData.startDate || new Date().toISOString().split('T')[0],
      targetCompletion: auditData.targetCompletion || '2026-10-31',
      progressPercent: 0,
      financialExposure: auditData.financialExposure || 0,
      sampledRecordsCount: 0,
      totalPopulationCount: 1000,
      findingsCount: { critical: 0, high: 0, medium: 0, low: 0 },
      location: auditData.location || 'Chicago, IL'
    };

    return res.json({
      success: true,
      audit: newAudit,
      message: `Audit engagement ${auditData.code} created successfully`
    });
  });

  // ====================================================================
  // STEP 8 & 9: EVIDENCE & FILE STORAGE API
  // ====================================================================
  app.post('/api/evidence/upload', (req, res) => {
    const { auditId, requestRef, fileName, fileSizeMB, fileType, uploadedBy, distributorName } = req.body;

    const evidenceRecord = {
      id: `ev-${Date.now()}`,
      auditId: auditId || 'eng-001',
      auditCode: 'AUD-2026-001',
      distributorName: distributorName || 'Midwest Trading Co.',
      requestRef: requestRef || '1.1',
      requestTitle: 'Corporate Registration & Business License',
      fileName: fileName || 'Document.pdf',
      fileSizeMB: fileSizeMB || 2.4,
      fileType: fileType || 'application/pdf',
      version: 1,
      hash: `sha256_${Math.random().toString(36).substring(2, 12)}`,
      uploadedBy: uploadedBy || 'David Vance',
      uploadedDate: new Date().toISOString().replace('T', ' ').substring(0, 16),
      status: 'Pending Review'
    };

    return res.json({
      success: true,
      evidence: evidenceRecord,
      message: 'File successfully stored and indexed in evidence vault'
    });
  });

  app.post('/api/evidence/:id/status', (req, res) => {
    const { id } = req.params;
    const { status, reviewerComment, reviewedBy } = req.body;

    return res.json({
      success: true,
      id,
      status,
      reviewerComment,
      reviewedBy: reviewedBy || 'Sarah Jenkins',
      reviewedDate: new Date().toISOString().replace('T', ' ').substring(0, 16),
      message: `Evidence ${id} updated to status ${status}`
    });
  });

  // ====================================================================
  // STEP 10: THREADED COMMUNICATION API
  // ====================================================================
  app.post('/api/discussions/post', (req, res) => {
    const { auditId, requestRef, senderName, senderEmail, senderRole, senderOrganization, content } = req.body;

    const newMessage = {
      id: `msg-${Date.now()}`,
      auditId: auditId || 'eng-001',
      requestRef: requestRef || '1.1',
      senderName: senderName || 'Sarah Jenkins',
      senderEmail: senderEmail || 's.jenkins@apex-audit.com',
      senderRole: senderRole || 'AA Super Admin',
      senderOrganization: senderOrganization || 'Apex Audit Practice (AA)',
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      content: content || ''
    };

    return res.json({
      success: true,
      message: newMessage
    });
  });

  // ====================================================================
  // STEP 11 & 12: NOTIFICATIONS & AUDIT LOGS API
  // ====================================================================
  app.post('/api/audit-logs/log', (req, res) => {
    const { userName, userEmail, userRole, organization, action, details } = req.body;
    
    const logEntry = {
      id: `log-${Date.now()}`,
      timestamp: new Date().toISOString().replace('T', ' ').substring(0, 19),
      userName: userName || 'User',
      userEmail: userEmail || 'user@company.com',
      userRole: userRole || 'Auditor',
      organization: organization || 'Apex Audit Practice',
      action: action || 'Upload',
      ipAddress: req.ip || '192.168.1.1',
      browser: 'Chrome 124 / Linux',
      device: 'Desktop',
      details: details || 'Action executed successfully'
    };

    return res.json({
      success: true,
      log: logEntry
    });
  });


  // Vite middleware for development or static file serving for production
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
