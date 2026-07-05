import { Resend } from 'resend';
import { initializeApp, getApps, App } from 'firebase-admin/app';
import { getFirestore, Firestore } from 'firebase-admin/firestore';
import fs from 'fs';

// Lazy initialized Resend Client with security guides
let resendClient: Resend | null = null;

export function getResendClient(): Resend | null {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    console.warn("Warning: RESEND_API_KEY is not defined. Email queue will run in log-only simulated mode.");
    return null;
  }
  if (!resendClient) {
    resendClient = new Resend(apiKey);
  }
  return resendClient;
}

// Lazy initialized Firebase Admin SDK
let firebaseAdminApp: App | null = null;

export function getFirebaseAdmin(): App {
  if (!firebaseAdminApp) {
    let config: any = { projectId: "gen-lang-client-0872216871" };
    try {
      if (fs.existsSync('./firebase-applet-config.json')) {
        config = JSON.parse(fs.readFileSync('./firebase-applet-config.json', 'utf8'));
      }
    } catch (e) {
      console.error("Failed to read firebase-applet-config.json:", e);
    }

    const apps = getApps();
    if (apps.length === 0) {
      firebaseAdminApp = initializeApp({
        projectId: config.projectId
      });
    } else {
      firebaseAdminApp = apps[0]!;
    }
  }
  return firebaseAdminApp;
}

export function getFirestoreDb(): Firestore {
  getFirebaseAdmin();
  let config: any = {};
  try {
    if (fs.existsSync('./firebase-applet-config.json')) {
      config = JSON.parse(fs.readFileSync('./firebase-applet-config.json', 'utf8'));
    }
  } catch (e) {}

  return getFirestore(firebaseAdminApp!, config.firestoreDatabaseId || '(default)');
}

/**
 * Base email layout wrapper with consistent branding (StudPal theme, colors, typography)
 */
function getEmailLayout(title: string, contentHtml: string): string {
  const currentYear = new Date().getFullYear();
  const appUrl = process.env.APP_URL || 'http://localhost:3000';
  return `
    <!DOCTYPE html>
    <html>
      <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>${title}</title>
        <style>
          body {
            font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;
            background-color: #f8fafc;
            margin: 0;
            padding: 0;
            -webkit-font-smoothing: antialiased;
          }
          .wrapper {
            width: 100%;
            background-color: #f8fafc;
            padding: 40px 20px;
            box-sizing: border-box;
          }
          .container {
            max-width: 600px;
            margin: 0 auto;
            background-color: #ffffff;
            border-radius: 24px;
            overflow: hidden;
            border: 1px solid #e2e8f0;
            box-shadow: 0 4px 12px rgba(0, 0, 0, 0.02);
          }
          .header {
            background-color: #090d16;
            padding: 32px;
            text-align: center;
          }
          .logo {
            font-size: 26px;
            font-weight: 800;
            color: #ffffff;
            letter-spacing: -0.5px;
            margin: 0;
          }
          .logo span {
            color: #2563eb;
          }
          .content {
            padding: 40px 32px;
            color: #334155;
            line-height: 1.6;
          }
          .title {
            font-size: 22px;
            font-weight: 800;
            color: #0f172a;
            margin-top: 0;
            margin-bottom: 20px;
            letter-spacing: -0.5px;
          }
          .button {
            display: inline-block;
            background-color: #2563eb;
            color: #ffffff !important;
            font-weight: 700;
            font-size: 14px;
            text-decoration: none;
            padding: 14px 36px;
            border-radius: 12px;
            margin: 24px 0;
            text-align: center;
            box-shadow: 0 4px 10px rgba(37, 99, 235, 0.2);
          }
          .button:hover {
            background-color: #1d4ed8;
          }
          .footer {
            background-color: #f1f5f9;
            padding: 24px 32px;
            text-align: center;
            font-size: 12px;
            color: #64748b;
            border-top: 1px solid #e2e8f0;
          }
          .footer a {
            color: #2563eb;
            text-decoration: none;
            font-weight: 600;
          }
          .card {
            background-color: #f8fafc;
            border: 1px solid #e2e8f0;
            border-radius: 16px;
            padding: 20px;
            margin: 20px 0;
            text-align: left;
          }
          .card h4 {
            margin-top: 0;
            color: #0f172a;
            font-size: 14px;
            font-weight: 700;
            text-transform: uppercase;
            letter-spacing: 0.5px;
            margin-bottom: 8px;
          }
          .metrics-grid {
            display: grid;
            grid-template-cols: repeat(2, 1fr);
            gap: 16px;
            margin: 20px 0;
          }
          .metric-box {
            background-color: #f8fafc;
            border: 1px solid #e2e8f0;
            border-radius: 12px;
            padding: 16px;
            text-align: center;
          }
          .metric-val {
            font-size: 24px;
            font-weight: 800;
            color: #2563eb;
            margin-bottom: 4px;
          }
          .metric-lbl {
            font-size: 11px;
            font-weight: 700;
            text-transform: uppercase;
            color: #64748b;
            letter-spacing: 0.5px;
          }
        </style>
      </head>
      <body>
        <div class="wrapper">
          <div class="container">
            <div class="header">
              <h1 class="logo">Stud<span>Pal</span></h1>
            </div>
            <div class="content">
              ${contentHtml}
            </div>
            <div class="footer">
              <p>&copy; ${currentYear} StudPal. All rights reserved.</p>
              <p>You received this email because you registered on StudPal.<br>
              <a href="${appUrl}">Manage Email Preferences</a></p>
            </div>
          </div>
        </div>
      </body>
    </html>
  `;
}

// 1. WELCOME TEMPLATE
export function getWelcomeEmailHtml(name: string): string {
  const content = `
    <h2 class="title">Welcome to StudPal, ${name}! 🚀</h2>
    <p>We are absolutely thrilled to welcome you to the StudPal family! StudPal is your personalized AI study companion designed to make learning engaging, structured, and fun.</p>
    <p>Here is what you can look forward to:</p>
    <ul>
      <li><strong>AI Study Coach:</strong> Chat with an intelligent conversational coach tailored to your school level.</li>
      <li><strong>Dynamic Curriculum Planner:</strong> Auto-generate custom study tracks and visual syllabus outlines.</li>
      <li><strong>Interactive Quizzes:</strong> Validate your mastery with fun, dynamic assessments.</li>
    </ul>
    <p>To get started, let's open your study dashboard:</p>
    <div style="text-align: center;">
      <a href="${process.env.APP_URL || 'http://localhost:3000'}" class="button">Go to Dashboard</a>
    </div>
    <p>Let's unlock your academic potential together!</p>
  `;
  return getEmailLayout(`Welcome to StudPal!`, content);
}

// 2. EMAIL VERIFICATION TEMPLATE
export function getVerificationEmailHtml(name: string, url: string): string {
  const content = `
    <h2 class="title">Verify Your Email Address 🛡️</h2>
    <p>Hi ${name},</p>
    <p>Thank you for signing up for StudPal. To activate your account and access your study dashboard, please verify your email address by clicking the button below:</p>
    <div style="text-align: center;">
      <a href="${url}" class="button">Verify Email Address</a>
    </div>
    <p>If the button doesn't work, you can copy and paste the following link into your browser:</p>
    <p style="word-break: break-all; font-size: 12px; color: #64748b;"><a href="${url}">${url}</a></p>
    <p>This verification link will expire in 24 hours. If you did not sign up for StudPal, please ignore this email.</p>
  `;
  return getEmailLayout(`Verify your email`, content);
}

// 3. PASSWORD RESET TEMPLATE
export function getPasswordResetEmailHtml(name: string, url: string): string {
  const content = `
    <h2 class="title">Reset Your Password 🔑</h2>
    <p>Hi ${name},</p>
    <p>We received a request to reset the password for your StudPal account. Click the button below to choose a new password:</p>
    <div style="text-align: center;">
      <a href="${url}" class="button">Reset Password</a>
    </div>
    <p>If the button doesn't work, you can copy and paste the following link into your browser:</p>
    <p style="word-break: break-all; font-size: 12px; color: #64748b;"><a href="${url}">${url}</a></p>
    <p>This link will expire in 1 hour. If you did not request a password reset, you can safely ignore this email; your password will remain secure and unchanged.</p>
  `;
  return getEmailLayout(`Reset your password`, content);
}

// 4. EMAIL CHANGE TEMPLATE
export function getEmailChangeEmailHtml(name: string, url: string): string {
  const content = `
    <h2 class="title">Confirm Your Email Change 📧</h2>
    <p>Hi ${name},</p>
    <p>We received a request to change the email address for your StudPal account. To confirm this change and verify your new email, please click the button below:</p>
    <div style="text-align: center;">
      <a href="${url}" class="button">Confirm Email Change</a>
    </div>
    <p>If the button doesn't work, you can copy and paste the following link into your browser:</p>
    <p style="word-break: break-all; font-size: 12px; color: #64748b;"><a href="${url}">${url}</a></p>
    <p>This link will expire in 24 hours. If you did not request this change, please contact support immediately.</p>
  `;
  return getEmailLayout(`Confirm Email Change`, content);
}

// 5. PARENT WEEKLY/MONTHLY REPORT TEMPLATE
export function getParentReportEmailHtml(parentName: string, studentName: string, weekRange: string, metrics: any): string {
  const content = `
    <h2 class="title">Parent Performance Digest 📊</h2>
    <p>Good morning ${parentName},</p>
    <p>Here is the automated academic performance digest for <strong>${studentName}</strong> for the timeframe <strong>${weekRange}</strong>.</p>
    
    <div class="metrics-grid">
      <div class="metric-box">
        <div class="metric-val">${metrics.progress}%</div>
        <div class="metric-lbl">Overall Progress</div>
      </div>
      <div class="metric-box">
        <div class="metric-val">${metrics.studyTime}</div>
        <div class="metric-lbl">Study Time</div>
      </div>
      <div class="metric-box">
        <div class="metric-val">${metrics.tasksCompleted}</div>
        <div class="metric-lbl">Tasks Completed</div>
      </div>
      <div class="metric-box">
        <div class="metric-val">${metrics.streak} Days</div>
        <div class="metric-lbl">Study Streak</div>
      </div>
    </div>

    <div class="card">
      <h4>🎯 AI Coaching Insight</h4>
      <p style="margin: 0; font-style: italic; color: #475569;">"${metrics.aiInsight || 'Student is demonstrating consistent learning discipline and streak milestones!'}"</p>
    </div>

    <div class="card">
      <h4>📚 Active Course Syllabus Status</h4>
      <table style="width: 100%; border-collapse: collapse; font-size: 13px;">
        <thead>
          <tr style="border-bottom: 2px solid #e2e8f0; color: #64748b; font-weight: bold; text-align: left;">
            <th style="padding: 8px 0;">Course Name</th>
            <th style="padding: 8px 0; text-align: right;">Syllabus Progress</th>
          </tr>
        </thead>
        <tbody>
          ${(metrics.subjects || []).map((sub: any) => `
            <tr style="border-bottom: 1px solid #f1f5f9;">
              <td style="padding: 10px 0; font-weight: 600; color: #0f172a;">${sub.name}</td>
              <td style="padding: 10px 0; text-align: right; font-weight: bold; color: #2563eb;">${sub.progress}%</td>
            </tr>
          `).join('')}
        </tbody>
      </table>
    </div>

    <p>To view full interactive syllabus drilldowns, quiz scores, and adjust weekly learning budgets, please access your parent supervisor dashboard:</p>
    <div style="text-align: center;">
      <a href="${process.env.APP_URL || 'http://localhost:3000'}" class="button">Access Parent Portal</a>
    </div>
  `;
  return getEmailLayout(`Syllabus Performance Digest - ${studentName}`, content);
}

// 6. SUBSCRIPTION TEMPLATE
export function getSubscriptionEmailHtml(name: string, plan: string, expiryDate: string): string {
  const content = `
    <h2 class="title">Subscription Active! 💎</h2>
    <p>Hi ${name},</p>
    <p>We are excited to confirm that your <strong>StudPal ${plan.toUpperCase()}</strong> academic subscription is active!</p>
    <p>You now have unlimited access to all core and advanced premium modules, including:</p>
    <ul>
      <li>Unlimited AI Curriculum & Topics generation.</li>
      <li>Advanced Study Coach modes (Socratic, Reasoning, Creative).</li>
      <li>Unlimited Interactive Quizzes and diagnostics.</li>
      <li>Parent oversight reports and real-time email digest integrations.</li>
    </ul>
    <p>Your subscription is active until <strong>${expiryDate}</strong>.</p>
    <div style="text-align: center;">
      <a href="${process.env.APP_URL || 'http://localhost:3000'}" class="button">Explore Premium Features</a>
    </div>
  `;
  return getEmailLayout(`StudPal Premium Active!`, content);
}

// 7. REFERRAL MILESTONE TEMPLATE
export function getReferralMilestoneEmailHtml(name: string, referralName: string, earnings: number): string {
  const content = `
    <h2 class="title">Referral Milestone Achieved! 🎁</h2>
    <p>Hi ${name},</p>
    <p>Congratulations! Your referred friend, <strong>${referralName}</strong>, has just upgraded to a premium plan!</p>
    <p>You have earned <strong>$${earnings.toFixed(2)}</strong> in referral commission, which has been recorded in your Affiliate Ledger.</p>
    <p>Keep sharing your unique referral link to earn more and help your friends study smarter!</p>
    <div style="text-align: center;">
      <a href="${process.env.APP_URL || 'http://localhost:3000'}" class="button">View Referral Earnings</a>
    </div>
  `;
  return getEmailLayout(`Referral Reward Earned!`, content);
}

/**
 * Robust in-memory email queue structure to avoid Firestore cross-project permission constraints on Cloud Run.
 */
interface QueuedEmail {
  id: string;
  to: string;
  subject: string;
  html: string;
  status: 'pending' | 'failed' | 'sent' | 'permanently_failed';
  attempts: number;
  createdAt: string;
  type: string;
  error: string | null;
  lastAttempt?: string;
  simulated?: boolean;
}

const inMemoryEmailQueue: QueuedEmail[] = [];

/**
 * Queue an email in memory to be sent asynchronously or processed immediately
 */
export async function queueEmail(to: string, subject: string, html: string, type: string) {
  try {
    const emailId = 'email_' + Math.random().toString(36).substring(2, 15);
    const emailDoc: QueuedEmail = {
      id: emailId,
      to,
      subject,
      html,
      status: 'pending',
      attempts: 0,
      createdAt: new Date().toISOString(),
      type,
      error: null
    };
    inMemoryEmailQueue.push(emailDoc);
    console.log(`[Email Service] Queued ${type} email to ${to} (Queue ID: ${emailId})`);
    
    // Proactively trigger queue processing immediately for instantaneous dispatch
    processEmailQueue().catch(err => {
      console.error('[Email Service] Background instant dispatch failed:', err);
    });

    return emailId;
  } catch (error) {
    console.error('[Email Service] Failed to queue email:', error);
    throw error;
  }
}

/**
 * Process pending/failed emails in the in-memory queue using Resend
 */
export async function processEmailQueue() {
  try {
    const pendingEmails = inMemoryEmailQueue.filter(
      item => item.status === 'pending' || item.status === 'failed'
    ).slice(0, 10);

    if (pendingEmails.length === 0) {
      return;
    }

    const resend = getResendClient();
    const fromEmail = process.env.RESEND_FROM_EMAIL || 'onboarding@resend.dev';

    for (const email of pendingEmails) {
      if (email.attempts >= 3) {
        email.status = 'permanently_failed';
        console.log(`[Email Service] Email ${email.id} permanently failed after ${email.attempts} attempts.`);
        continue;
      }

      email.attempts += 1;
      const currentAttempts = email.attempts;

      if (!resend) {
        // Log-only simulated mode
        console.log(`[Email Service SIMULATED] Dispatching ${email.type} to ${email.to}: "${email.subject}"`);
        email.status = 'sent';
        email.lastAttempt = new Date().toISOString();
        email.simulated = true;
        continue;
      }

      try {
        await resend.emails.send({
          from: `StudPal <${fromEmail}>`,
          to: email.to,
          subject: email.subject,
          html: email.html
        });

        email.status = 'sent';
        email.lastAttempt = new Date().toISOString();
        email.error = null;
        console.log(`[Email Service] Successfully sent ${email.type} to ${email.to} (Doc ID: ${email.id})`);
      } catch (sendErr: any) {
        console.error(`[Email Service] Send attempt failed for ${email.id}:`, sendErr);
        email.status = 'failed';
        email.lastAttempt = new Date().toISOString();
        email.error = sendErr.message || String(sendErr);
      }
    }
  } catch (error) {
    console.error('[Email Service] Queue processing cycle error:', error);
  }
}
