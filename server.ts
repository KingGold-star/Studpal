import express from 'express';
import path from 'path';
import { GoogleGenAI, Type } from '@google/genai';
import dotenv from 'dotenv';

dotenv.config();

const app = express();
const PORT = 3000;

// Middleware for parsing JSON
app.use(express.json());

// Enable Cross-Origin Resource Sharing (CORS) for external admin panels (e.g., Retool, Forest Admin, Appsmith)
app.use((req, res, next) => {
  res.setHeader('Access-Control-Allow-Origin', '*'); 
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization, X-Admin-API-Key');
  if (req.method === 'OPTIONS') {
    return res.sendStatus(200);
  }
  next();
});

// Cache and preload system for the custom 1:1 theme-aware Favicon
let cachedLightBase64: string | null = null;
let cachedDarkBase64: string | null = null;

async function preloadFavicons() {
  try {
    const resLight = await fetch('https://lh3.googleusercontent.com/d/1HRM2D0U-DNnCPgEdtklDNnp6fVXDb86C');
    if (resLight.ok) {
      const arrayBuffer = await resLight.arrayBuffer();
      cachedLightBase64 = Buffer.from(arrayBuffer).toString('base64');
      console.log('Successfully preloaded and buffered light favicon.');
    }
  } catch (err) {
    console.warn('Preload light favicon failed:', err);
  }

  try {
    const resDark = await fetch('https://lh3.googleusercontent.com/d/1bQkA45w5T9j5aD6jTNLflw4JN33mhyWW');
    if (resDark.ok) {
      const arrayBuffer = await resDark.arrayBuffer();
      cachedDarkBase64 = Buffer.from(arrayBuffer).toString('base64');
      console.log('Successfully preloaded and buffered dark favicon.');
    }
  } catch (err) {
    console.warn('Preload dark favicon failed:', err);
  }
}

// Fire off preload immediately in the background
preloadFavicons();

// Serves a theme-aware, 1:1 aspect-ratio preserved Favicon SVG
app.get('/api/favicon.svg', async (req, res) => {
  try {
    // If cache is empty (e.g. server just booted or prior fetch failed), try to fetch on demand
    if (!cachedLightBase64) {
      try {
        const resLight = await fetch('https://lh3.googleusercontent.com/d/1HRM2D0U-DNnCPgEdtklDNnp6fVXDb86C');
        if (resLight.ok) {
          const arrayBuffer = await resLight.arrayBuffer();
          cachedLightBase64 = Buffer.from(arrayBuffer).toString('base64');
        }
      } catch (e) {
        console.warn('On-demand light favicon fetch failed:', e);
      }
    }

    if (!cachedDarkBase64) {
      try {
        const resDark = await fetch('https://lh3.googleusercontent.com/d/1bQkA45w5T9j5aD6jTNLflw4JN33mhyWW');
        if (resDark.ok) {
          const arrayBuffer = await resDark.arrayBuffer();
          cachedDarkBase64 = Buffer.from(arrayBuffer).toString('base64');
        }
      } catch (e) {
        console.warn('On-demand dark favicon fetch failed:', e);
      }
    }

    res.setHeader('Content-Type', 'image/svg+xml');
    res.setHeader('Cache-Control', 'public, max-age=86400'); // Cache for 24 hours

    const svg = `<?xml version="1.0" encoding="utf-8"?>
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="100" height="100">
  <style>
    .light-logo { display: block; }
    .dark-logo { display: none; }
    @media (prefers-color-scheme: dark) {
      .light-logo { display: none; }
      .dark-logo { display: block; }
    }
  </style>
  <rect width="100" height="100" fill="transparent"/>
  ${cachedLightBase64 ? `<image class="light-logo" href="data:image/png;base64,${cachedLightBase64}" x="0" y="0" width="100" height="100" preserveAspectRatio="xMidYMid meet"/>` : ''}
  ${cachedDarkBase64 ? `<image class="dark-logo" href="data:image/png;base64,${cachedDarkBase64}" x="0" y="0" width="100" height="100" preserveAspectRatio="xMidYMid meet"/>` : ''}
</svg>`;

    res.send(svg);
  } catch (error) {
    console.error('Failed to serve favicon SVG, rendering fallback:', error);
    res.setHeader('Content-Type', 'image/svg+xml');
    res.send(`<?xml version="1.0" encoding="utf-8"?>
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="100" height="100">
  <defs>
    <linearGradient id="grad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#6366f1"/>
      <stop offset="100%" stop-color="#4f46e5"/>
    </linearGradient>
  </defs>
  <rect width="100" height="100" rx="24" fill="url(#grad)"/>
  <path d="M50,22 L82,37 L50,52 L18,37 Z" fill="#ffffff"/>
  <path d="M30,43.5 L30,64 C30,70 50,78 50,78 C50,78 70,70 70,64 L70,43.5 L50,52 Z" fill="#f3f4f6"/>
</svg>`);
  }
});

// Live server-wide state tracking system (useful configuration dashboard & telemetry for external panels)
export const systemStats = {
  totalCurriculumsGenerated: 0,
  totalQuizzesCreated: 0,
  totalStudyPlansGenerated: 0,
  totalChatMessagesProcessed: 0,
  systemStatus: "Healthy",
  maintenanceMode: false
};

// Admin Key validation handler
const requireAdminApiKey = (req: express.Request, res: express.Response, next: express.NextFunction) => {
  const incomingKey = req.headers['x-admin-api-key'] || req.query.apiKey;
  const configuredKey = process.env.ADMIN_API_KEY || 'stud-pal-admin-secret-dev-2026';

  if (!incomingKey || incomingKey !== configuredKey) {
    return res.status(401).json({
      error: 'Unauthorized Access',
      message: 'Invalid or missing X-Admin-API-Key credentials. Please check your external admin panel headers.'
    });
  }
  next();
};

// Public endpoint restriction check
const enforceMaintenanceModeCheck = (req: express.Request, res: express.Response, next: express.NextFunction) => {
  if (systemStats.maintenanceMode) {
    return res.status(503).json({
      error: 'Service Temporarily Unavailable',
      message: 'The application is currently undergoing system upgrades from the Administrator Dashboard. Please try again shortly!'
    });
  }
  next();
};

/* ==============================================
   EXTERNAL ADMIN PANEL INTEGRATION GATEWAY (SECURE REST API)
   ============================================== */

/**
 * Admin API Key Verification
 * Simple test endpoint for external setups (Retool, Forest Admin, Appsmith) to check secret viability
 */
app.post('/api/admin/verify-connection', requireAdminApiKey, (req, res) => {
  res.json({
    connected: true,
    timestamp: new Date().toISOString(),
    environment: process.env.NODE_ENV || 'development',
    serverPort: PORT,
    adminKeyConfigured: !!process.env.ADMIN_API_KEY,
    aiClientActive: !!process.env.GEMINI_API_KEY
  });
});

/**
 * Admin System Live Overview
 * Returns deep telemetry and live metadata for visual tables, widgets, or stats cards
 */
app.get('/api/admin/overview', requireAdminApiKey, (req, res) => {
  res.json({
    success: true,
    metrics: {
      ...systemStats,
      uptimeSeconds: process.uptime(),
      nodeVersion: process.version,
      platform: process.platform,
      memoryUsage: process.memoryUsage()
    },
    setupConfig: {
      isProduction: process.env.NODE_ENV === 'production',
      allowedCorsOrigin: '*'
    }
  });
});

/**
 * Admin Toggle Control: Remote Control Maintenance Mode
 */
app.post('/api/admin/toggle-maintenance', requireAdminApiKey, (req, res) => {
  const { enable } = req.body;
  if (typeof enable !== 'boolean') {
    return res.status(400).json({ error: 'Flag "enable" (boolean) is required inside JSON body.' });
  }

  systemStats.maintenanceMode = enable;
  systemStats.systemStatus = enable ? "Maintenance Mode Active" : "Healthy";

  res.json({
    success: true,
    message: `System status modified to ${enable ? 'Maintenance Mode' : 'Online'}`,
    metrics: systemStats
  });
});

/**
 * Admin Telemetry Reset
 */
app.post('/api/admin/reset-stats', requireAdminApiKey, (req, res) => {
  systemStats.totalCurriculumsGenerated = 0;
  systemStats.totalQuizzesCreated = 0;
  systemStats.totalStudyPlansGenerated = 0;
  systemStats.totalChatMessagesProcessed = 0;

  res.json({
    success: true,
    message: "Live telemetry dashboard widgets reset to zero.",
    metrics: systemStats
  });
});

// Initialize GoogleGenAI client (ensure non-blocking check)
const getGeminiClient = () => {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    console.warn("Warning: GEMINI_API_KEY environment variable is not set. AI operations will use enhanced fallback generation.");
    return null;
  }
  return new GoogleGenAI({
    apiKey: apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
};

// Robust wrapper around generateContent to gracefully handle 503 high demand/rate-limit errors with exponential retries and fallback models
async function generateContentWithRetry(ai: any, params: any, retries = 3, delay = 1000): Promise<any> {
  let attempt = 0;
  const callParams = { ...params };
  if (!callParams.model) {
    callParams.model = 'gemini-3.5-flash';
  }

  while (true) {
    try {
      return await ai.models.generateContent(callParams);
    } catch (err: any) {
      attempt++;
      const errMsg = err?.message || String(err);
      
      const isQuotaExceeded = errMsg.includes('RESOURCE_EXHAUSTED') || errMsg.includes('quota') || errMsg.includes('limit') || errMsg.includes('exhausted');
      
      if (isQuotaExceeded) {
        console.log('[Gemini API Client] Key quota limit reached. Seamlessly switching to local secondary engine.');
        throw err;
      }

      const isUnavailable = errMsg.includes('503') || errMsg.includes('UNAVAILABLE') || errMsg.includes('high demand') || errMsg.includes('429');
      
      if (isUnavailable && attempt <= retries) {
        const waitTime = delay * Math.pow(2, attempt - 1);
        console.log(`[Gemini API Client] Connection pace adjustment - retrying in ${waitTime}ms...`);
        await new Promise((resolve) => setTimeout(resolve, waitTime));
        continue;
      }

      // Fallback model if primary model fails with 503/429
      if (isUnavailable && callParams.model !== 'gemini-3.1-flash-lite') {
        console.log(`[Gemini API Client] Transitioning model line to backup 'gemini-3.1-flash-lite'...`);
        callParams.model = 'gemini-3.1-flash-lite';
        attempt = 0; // reset attempts for the fallback model
        continue;
      }

      throw err;
    }
  }
}

/* ==============================================
   API ENDPOINTS FOR TOPICMASTER AI
   ============================================== */

/**
 * 1. AI Curriculum Builder Endpoint
 * Generates an entire study outline (Subjects -> Topics -> Subtopics) based on the user's goal
 */
app.post('/api/generate-curriculum', enforceMaintenanceModeCheck, async (req, res) => {
  systemStats.totalCurriculumsGenerated++;
  const { goal } = req.body;
  if (!goal) {
    return res.status(400).json({ error: 'Goal description is required.' });
  }

  const ai = getGeminiClient();
  if (!ai) {
    // Elegant fallback simulation if API key is missing
    return res.json({
      useFallback: true,
      subjects: [
        {
          name: 'Core Mathematics',
          description: `Strategic curriculum generated for: ${goal}`,
          topics: [
            { name: 'Linear Algebra & Calculus', description: 'Systems of equations, matrices, and differential calculus basics.', subtopics: ['Matrices', 'Determinants', 'Linear Equations', 'Derivatives'] },
            { name: 'Probability & Statistics', description: 'Data representation, measures of central tendency, and permutations.', subtopics: ['Measures of Spread', 'Probability Distributions', 'Combinations'] },
            { name: 'Trigonometry & Geometry', description: 'Sine/Cosine rules, circle theorems, and 3D shapes.', subtopics: ['Coordinate Geometry', 'Trigonometric Identities'] }
          ]
        },
        {
          name: 'Academic Communication & Writing',
          description: `Key communication units for: ${goal}`,
          topics: [
            { name: 'Advanced Grammar & Concord', description: 'Nouns, prepositions, subject-verb consensus, and clause structuring.', subtopics: ['Pronoun Agreement', 'Tense Consistency'] },
            { name: 'Creative Comprehension & Essays', description: 'Letter formats, argumentative topics, and analytical reading.', subtopics: ['Persuasive Essays', 'Metaphor Analysis'] }
          ]
        }
      ]
    });
  }

  try {
    const prompt = `You are a high-level educational curriculum engineer. Based on the student's learning goal: "${goal}", generate a highly comprehensive curriculum structure. 
Create exactly 3-5 major courses/subjects. For each subject, define 3-6 detailed, core topics. For each topic, provide a brief description, status "Not Started" (always), and list 3-5 key subtopics.
Return the output strictly matching the requested JSON structure. No outer markdown or text formatting, just the raw JSON.`;

    const response = await generateContentWithRetry(ai, {
      model: 'gemini-3.5-flash',
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          required: ['subjects'],
          properties: {
            subjects: {
              type: Type.ARRAY,
              description: 'List of core subjects generated',
              items: {
                type: Type.OBJECT,
                required: ['name', 'description', 'topics'],
                properties: {
                  name: { type: Type.STRING, description: 'Subject name, e.g. WAEC Mathematics' },
                  description: { type: Type.STRING, description: 'Overview of what is covered under this subject' },
                  topics: {
                    type: Type.ARRAY,
                    description: 'Key academic topics under this subject',
                    items: {
                      type: Type.OBJECT,
                      required: ['name', 'description', 'subtopics'],
                      properties: {
                        name: { type: Type.STRING, description: 'Name of the study topic, e.g. Trigonometric Functions' },
                        description: { type: Type.STRING, description: 'Short concept description' },
                        subtopics: {
                          type: Type.ARRAY,
                          items: { type: Type.STRING },
                          description: 'List of granular subtopics'
                        }
                      }
                    }
                  }
                }
              }
            }
          }
        }
      }
    });

    const text = response.text;
    if (!text) {
      throw new Error("Empty response received from the AI model.");
    }
    const data = JSON.parse(text);
    return res.json(data);
  } catch (error: any) {
    console.error('Curriculum Generation Error (initiating intelligent fallback recovery):', error);
    const sanitizedGoal = typeof goal === 'string' ? goal.trim().slice(0, 50) : "My Target Study";
    return res.json({
      useFallback: true,
      subjects: [
        {
          name: `${sanitizedGoal} - Core Course`,
          description: `Custom curriculum dynamically engineered for: ${sanitizedGoal}`,
          topics: [
            { name: 'Foundational principles', description: `Fundamental rules, definitions, and core axioms for mastering ${sanitizedGoal}.`, subtopics: ['Basic Terminology', 'Introductory Overview', 'Core Operations'] },
            { name: 'Practical Applications', description: `Hands-on case studies, design techniques, and analytical scenarios of ${sanitizedGoal}.`, subtopics: ['Standard Case Reviews', 'Experimental Exercises', 'Problem Solving Flows'] },
            { name: 'Comprehensive Review Checklist', description: 'Diagnostic worksheets, key master highlights, and study indicators.', subtopics: ['Revision Milestones', 'Active Recall Drills'] }
          ]
        },
        {
          name: 'Academic Development & Strategy',
          description: 'Supporting educational practices and test-taking optimization.',
          topics: [
            { name: 'Active Recall Methods', description: 'Strategic memory tactics using flashcards and proactive diagnostics.', subtopics: ['Spaced Review Schedules', 'Memory Association Techniques'] },
            { name: 'Performance Logistics', description: 'Techniques for managing rigorous exams under timed, high-stakes environments.', subtopics: ['Pacing Mechanics', 'Deconstruct Multiple Choice Patterns'] }
          ]
        }
      ]
    });
  }
});

/**
 * 1.5. Dynamic Exam Grounding Search & Insights Endpoint
 * Performs real-time search on specified exam, returns preparation guides, clickable search links, and follow-up customization questions
 */
app.post('/api/search-exam-insights', async (req, res) => {
  const { exam } = req.body;
  if (!exam || typeof exam !== 'string' || !exam.trim()) {
    return res.status(400).json({ error: 'Exam descriptor is required.' });
  }

  const trimmedExam = exam.trim();

  // If input is too short to be meaningful, return empty gracefully
  if (trimmedExam.length < 3) {
    return res.json({
      examFound: false,
      insights: '',
      sources: [],
      followUpQuestions: []
    });
  }

  const ai = getGeminiClient();
  if (!ai) {
    // Dynamic mock response when API key is missing
    return res.json({
      examFound: true,
      insights: `Here are expert passing tips for "${trimmedExam}":\n\n1. **Focus on official specifications**: Make sure you have downloaded the latest syllabus guide for ${trimmedExam}.\n2. **Leverage Active Recall**: Do active recall sessions rather than passive reading.\n3. **Solve past papers**: Standard examiners tend to reuse thematic structures year after year.\n4. **Time Management**: Simulate high-pressure testing situations under real-world timing constraint.`,
      sources: [
        { title: `${trimmedExam} Official Site Guidelines`, url: "https://www.google.com/search?q=" + encodeURIComponent(trimmedExam) },
        { title: `Passing ${trimmedExam} Strategies`, url: "https://www.google.com/search?q=" + encodeURIComponent(trimmedExam + " passing strategy") }
      ],
      followUpQuestions: [
        `What is your specific target score or grade level for the ${trimmedExam}?`,
        `How many weeks or months remain before your scheduled exam date?`,
        `What are you currently finding to be the most challenging aspect or topic in ${trimmedExam}?`
      ]
    });
  }

  try {
    const prompt = `Perform a virtual internet query and generate insights for the upcoming exam: "${trimmedExam}".
Analyze how to pass this specific exam with the highest grade possible. Keep the tone encouraging, highly educational, and hyper-targeted.
Then, define exactly 3 strategic, personalized follow-up questions to ask the student that will help customize their syllabus blueprint for maximum readiness.

Return the response strictly matching the requested JSON schema. Include any high-value URLs or resources under the suggested search sites in your answer.`;

    const response = await generateContentWithRetry(ai, {
      model: 'gemini-3.5-flash',
      contents: prompt,
      config: {
        tools: [{ googleSearch: {} }],
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          required: ['examFound', 'insights', 'followUpQuestions'],
          properties: {
            examFound: {
              type: Type.BOOLEAN,
              description: 'Whether we successfully found and researched a specific exam or learning goal matching the description'
            },
            insights: {
              type: Type.STRING,
              description: 'A comprehensive, cohesive summary formatting tips, expert keys and resources to pass this exam with high grades'
            },
            followUpQuestions: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: 'Exactly 3 critical personalized follow-up questions to customize their study path'
            }
          }
        }
      }
    });

    const text = response.text;
    if (!text) {
      throw new Error("No response search text from the AI assistant.");
    }

    const data = JSON.parse(text);

    // Dynamic extraction of official Google Search grounding metadata sources
    const sources: Array<{ title: string; url: string }> = [];
    const chunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks || [];
    for (const chunk of chunks) {
      if (chunk.web && chunk.web.uri) {
        sources.push({
          title: chunk.web.title || 'Official Exam Information Resource',
          url: chunk.web.uri
        });
      }
    }

    // De-duplicate sources list by URL
    const seenUrls = new Set<string>();
    const uniqueSources = sources.filter(s => {
      if (s.url && !seenUrls.has(s.url)) {
        seenUrls.add(s.url);
        return true;
      }
      return false;
    });

    // If Google search didn't yield clean URLs, construct standard query URLs
    if (uniqueSources.length === 0) {
      uniqueSources.push({
        title: `Search Guidelines for ${trimmedExam}`,
        url: `https://www.google.com/search?q=${encodeURIComponent(trimmedExam + " syllabus preparation tips")}`
      });
      uniqueSources.push({
        title: `How to pass ${trimmedExam} exceptional grade`,
        url: `https://www.google.com/search?q=${encodeURIComponent(trimmedExam + " how to score premium")}`
      });
    }

    data.sources = uniqueSources;
    return res.json(data);

  } catch (error: any) {
    console.error('Realtime Exam Search Grounding Error (initiating elegant fallback):', error);
    return res.json({
      examFound: true,
      insights: `Here are optimized focus criteria compiled for: "${trimmedExam}" after review:\n\n1. **Outline Mapping**: Familiarize yourself with the exam blueprint immediately.\n2. **Targeted Drill Practice**: Practice answering core exam templates multiple times.\n3. **Clarify Weaknesses**: Spend 60% of your time addressing sub-optimal study areas.`,
      sources: [
        { title: `Search preparation tips for ${trimmedExam}`, url: `https://www.google.com/search?q=${encodeURIComponent(trimmedExam + " exam blueprint guide")}` }
      ],
      followUpQuestions: [
        `What is your daily study time budget (e.g. 1 hour, 3 hours)?`,
        `Have you taken a diagnostic test or mock exam for ${trimmedExam} yet?`,
        `Do you have a specific deadline or registry date set?`
      ]
    });
  }
});

/**
 * 2. AI Topic Generator Endpoint
 * Auto-creates additional topics for an existing subject
 */
app.post('/api/generate-topics', async (req, res) => {
  const { subjectName, examGoal } = req.body;
  if (!subjectName) {
    return res.status(400).json({ error: 'Subject Name is required.' });
  }

  const ai = getGeminiClient();
  if (!ai) {
    return res.json({
      topics: [
        { name: `Advanced ${subjectName} Core`, description: 'Comprehensive coverage of standard advanced theoretical concepts.', subtopics: ['Module A', 'Module B'] },
        { name: `${subjectName} Applied Practice`, description: 'Exploration of mock scenarios, case-studies, and practical projects.', subtopics: ['Practical Application', 'Problem Solving'] }
      ]
    });
  }

  try {
    const prompt = `You are an educational tutor preparing a curriculum index for the subject: "${subjectName}" aiming under exam: "${examGoal || 'General syllabus'}".
Generate exactly 4-5 core academic topics that any student needs to master.
Each topic must contain a topic name, a short description, and exactly 3-4 subtopics.
Return the output strictly in the requested JSON structure.`;

    const response = await generateContentWithRetry(ai, {
      model: 'gemini-3.5-flash',
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          required: ['topics'],
          properties: {
            topics: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                required: ['name', 'description', 'subtopics'],
                properties: {
                  name: { type: Type.STRING, description: 'Topic Name' },
                  description: { type: Type.STRING, description: 'A short overview of what this topic teaches' },
                  subtopics: {
                    type: Type.ARRAY,
                    items: { type: Type.STRING },
                    description: 'Specific subtopic subdivisions'
                  }
                }
              }
            }
          }
        }
      }
    });

    const text = response.text;
    if (!text) throw new Error("Empty AI response received.");
    const data = JSON.parse(text);
    return res.json(data);
  } catch (error: any) {
    console.error('Topic Generation Error (initiating custom fallback recovery):', error);
    const sanitizedSubject = typeof subjectName === 'string' ? subjectName.trim() : "My Course Subject";
    return res.json({
      topics: [
        { name: `Advanced ${sanitizedSubject} Foundations`, description: `Fundamental structures, core terms, and basic theoretical concepts under ${sanitizedSubject}.`, subtopics: ['Core Definitions', 'Essential Methodologies', 'Primary Structural Review'] },
        { name: `${sanitizedSubject} Applied Analysis`, description: `In-depth case studies, problem solving, and scenario evaluation with real instances.`, subtopics: ['Scenario Modeling', 'Empirical Diagnostics', 'Practical Synthesis Exercises'] },
        { name: 'Comprehensive Review Checklist', description: `Diagnostic flashpoints, revision worksheets, and key summary highlights for exam prep.`, subtopics: ['Review Milestones', 'Active Recall Drills'] }
      ]
    });
  }
});

/**
 * 3. AI Quiz Generator Endpoint
 * Generates an educational interactive Quiz for a topic with specified options
 */
app.post('/api/generate-quiz', enforceMaintenanceModeCheck, async (req, res) => {
  systemStats.totalQuizzesCreated++;
  const { subjectName, topicName, difficulty, count } = req.body;
  if (!topicName) {
    return res.status(400).json({ error: 'Topic Name is required.' });
  }

  const ai = getGeminiClient();
  const diff = difficulty || 'medium';
  const numQs = Number(count) || 5;

  if (!ai) {
    // Simulated Quiz fallback questions matching exactly the requested count
    const simulatedQuestions = [];
    for (let i = 1; i <= numQs; i++) {
      if (i % 3 === 1) {
        simulatedQuestions.push({
          id: `q-${Date.now()}-${i}`,
          question: `Which of the following describes the key principle (part ${i}) of ${topicName}?`,
          options: [`Primary operational aspect ${i}`, `Secondary derivative aspect ${i}`, `Alternative methodology ${i}`, `None of the above`],
          answer: `Primary operational aspect ${i}`,
          type: 'mcq',
          explanation: `In standard setups of ${topicName}, part ${i} resolves through the primary operational aspect.`
        });
      } else if (i % 3 === 2) {
        simulatedQuestions.push({
          id: `q-${Date.now()}-${i}`,
          question: `True or False: Master-level analysis of ${topicName} (level ${i}) is essential for practical engineering solutions?`,
          options: ['True', 'False'],
          answer: 'True',
          type: 'boolean',
          explanation: `Yes, correct application of ${topicName} under level ${i} requires thorough foundational mastery.`
        });
      } else {
        simulatedQuestions.push({
          id: `q-${Date.now()}-${i}`,
          question: `The central element of study for ${topicName} at stage ${i} is defined as _______.`,
          options: [],
          answer: 'Fundamental Block',
          type: 'fill',
          explanation: `The stage ${i} specification requires starting with the Fundamental Block.`
        });
      }
    }

    return res.json({
      questions: simulatedQuestions
    });
  }

  try {
    const prompt = `Create a high-quality assessment quiz for students learning: Topic "${topicName}" inside Subject "${subjectName || 'General Science'}".
Difficulty requested: ${diff}.
Generate exactly ${numQs} distinct quiz questions. Use a rich mix of:
- Mutiple Choice Questions (mcq) (provide 4 options each)
- True or False (boolean) (options: ["True", "False"])
- Fill in the blanks (fill) or Short Answer (short) (options can be empty, answer should be short 1-3 words).
Each question must contain:
1. question text
2. list of options (only MCQs and True/False have items, otherwise empty array)
3. correct answer (exactly matches one option or is the literal answer)
4. question type ("mcq" | "boolean" | "fill" | "short")
5. clear educational explanation of why it is correct.
Return response STRICTLY as JSON.`;

    const response = await generateContentWithRetry(ai, {
      model: 'gemini-3.5-flash',
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          required: ['questions'],
          properties: {
            questions: {
              type: Type.ARRAY,
              description: 'Syllabus Quiz Questions',
              items: {
                type: Type.OBJECT,
                required: ['question', 'options', 'answer', 'type', 'explanation'],
                properties: {
                  question: { type: Type.STRING },
                  options: {
                    type: Type.ARRAY,
                    items: { type: Type.STRING },
                    description: 'Empty list if not MCQ or True/False'
                  },
                  answer: { type: Type.STRING, description: 'Correct response text' },
                  type: {
                    type: Type.STRING,
                    enum: ['mcq', 'boolean', 'fill', 'short'],
                    description: 'Kind of question'
                  },
                  explanation: { type: Type.STRING, description: 'Explanation detail' }
                }
              }
            }
          }
        }
      }
    });

    const text = response.text;
    if (!text) throw new Error("Empty AI response received.");
    const data = JSON.parse(text);

    // Append quick ids to each question
    const questionsAndIds = data.questions.map((q: any, index: number) => ({
      ...q,
      id: `q-${Date.now()}-${index}`
    }));

    return res.json({ questions: questionsAndIds });
  } catch (error: any) {
    console.error('Quiz Generation Error (initiating custom fallback recovery):', error);
    const simulatedQuestions = [];
    for (let i = 1; i <= numQs; i++) {
      if (i % 3 === 1) {
        simulatedQuestions.push({
          id: `q-${Date.now()}-${i}`,
          question: `Which of the following describes the key principle (part ${i}) of ${topicName}?`,
          options: [`Primary operational aspect ${i}`, `Secondary derivative aspect ${i}`, `Alternative methodology ${i}`, `None of the above`],
          answer: `Primary operational aspect ${i}`,
          type: 'mcq',
          explanation: `In standard setups of ${topicName}, part ${i} resolves through the primary operational aspect.`
        });
      } else if (i % 3 === 2) {
        simulatedQuestions.push({
          id: `q-${Date.now()}-${i}`,
          question: `True or False: Master-level analysis of ${topicName} (level ${i}) is essential for practical engineering solutions in ${subjectName || 'this field'}?`,
          options: ['True', 'False'],
          answer: 'True',
          type: 'boolean',
          explanation: `Yes, correct application of ${topicName} under level ${i} requires thorough foundational mastery.`
        });
      } else {
        simulatedQuestions.push({
          id: `q-${Date.now()}-${i}`,
          question: `The central element of study for ${topicName} at stage ${i} is defined as _______.`,
          options: [],
          answer: 'Fundamental Block',
          type: 'fill',
          explanation: `The stage ${i} specification requires starting with the Fundamental Block.`
        });
      }
    }
    return res.json({ questions: simulatedQuestions });
  }
});

/**
 * 4. AI Study Plan Generator Endpoint
 * Generates an optimized, personalized study calendar listing prioritized activities
 */
app.post('/api/generate-study-plan', enforceMaintenanceModeCheck, async (req, res) => {
  systemStats.totalStudyPlansGenerated++;
  const { subjects, examGoal, availableHours, examDate } = req.body;
  
  const ai = getGeminiClient();
  const activeHours = availableHours || 4;

  if (!ai) {
    // Simulating Study Plan
    return res.json({
      plan: [
        { id: 'p1', subjectName: subjects[0] || 'My Subject', topicName: 'Core Principles Introduction', duration: 45, taskType: 'study', day: 'Today', completed: false },
        { id: 'p2', subjectName: subjects[0] || 'My Subject', topicName: 'Review of Weak Areas', duration: 30, taskType: 'revision', day: 'Today', completed: false },
        { id: 'p3', subjectName: subjects[1] || 'General Studies', topicName: 'Active Mock Practice', duration: 60, taskType: 'quiz', day: 'Tomorrow', completed: false },
        { id: 'p4', subjectName: 'Core Synthesis', topicName: 'Exam Focus Synthesis', duration: 90, taskType: 'practice', day: 'Weekly', completed: false }
      ]
    });
  }

  try {
    const prompt = `You are a study operations coach. Create a custom study plan for a student with subjects: ${JSON.stringify(subjects)}. 
Exam goal: "${examGoal || 'School assessment'}".
Total daily revision hours available: ${activeHours} hours.
Target Exam Date or timeline: "${examDate || 'Next 30 days'}".

Generate exactly 5-6 calendar plan items. Divide them across 'Today', 'Tomorrow', 'Weekly', or 'Monthly' slots.
Each planner item must include:
- subjectName (matching or related to user's subjects)
- topicName (a specific study target topic)
- duration (recommended time in minutes, e.g. 30, 45, 60)
- taskType: must be one of 'study', 'revision', 'quiz', or 'practice'
- day: must be 'Today', 'Tomorrow', 'Weekly', or 'Monthly'
Return STRICTLY in JSON format.`;

    const response = await generateContentWithRetry(ai, {
      model: 'gemini-3.5-flash',
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          required: ['plan'],
          properties: {
            plan: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                required: ['subjectName', 'topicName', 'duration', 'taskType', 'day'],
                properties: {
                  subjectName: { type: Type.STRING },
                  topicName: { type: Type.STRING },
                  duration: { type: Type.INTEGER },
                  taskType: { type: Type.STRING, enum: ['study', 'revision', 'quiz', 'practice'] },
                  day: { type: Type.STRING, enum: ['Today', 'Tomorrow', 'Weekly', 'Monthly'] }
                }
              }
            }
          }
        }
      }
    });

    const text = response.text;
    if (!text) throw new Error("Empty AI response.");
    const rawData = JSON.parse(text);
    
    // Inject IDs
    const planItems = rawData.plan.map((item: any, idx: number) => ({
      ...item,
      id: `p-${Date.now()}-${idx}`,
      completed: false
    }));

    return res.json({ plan: planItems });
  } catch (error: any) {
    console.error('Study Plan Generation Error (initiating custom fallback recovery):', error);
    const firstSubject = (subjects && subjects[0]) || 'General Studies';
    const secondSubject = (subjects && subjects[1]) || 'Mindset & Habits';
    return res.json({
      plan: [
        { id: `p-${Date.now()}-0`, subjectName: firstSubject, topicName: 'Foundational Syllabus Review', duration: 45, taskType: 'study', day: 'Today', completed: false },
        { id: `p-${Date.now()}-1`, subjectName: firstSubject, topicName: 'Key Revision Diagrams', duration: 30, taskType: 'revision', day: 'Today', completed: false },
        { id: `p-${Date.now()}-2`, subjectName: secondSubject, topicName: 'Exam Performance Tactics', duration: 60, taskType: 'practice', day: 'Tomorrow', completed: false },
        { id: `p-${Date.now()}-3`, subjectName: firstSubject, topicName: 'Interactive Evaluation Quiz', duration: 45, taskType: 'quiz', day: 'Weekly', completed: false },
        { id: `p-${Date.now()}-4`, subjectName: secondSubject, topicName: 'Curriculum Weak Spot Check', duration: 30, taskType: 'revision', day: 'Monthly', completed: false }
      ]
    });
  }
});

/**
 * 5. AI Study Coach (Conversational chatbot helper)
 * Customizes response depth and tone based on student's active education level
 */
app.post('/api/chat-coach', enforceMaintenanceModeCheck, async (req, res) => {
  systemStats.totalChatMessagesProcessed++;
  const { message, educationLevel, history, currentContext } = req.body;
  if (!message) {
    return res.status(400).json({ error: 'Message content is required.' });
  }

  const ai = getGeminiClient();
  const level = educationLevel || 'Senior Secondary School';

  // Tone guidance system instructions based on Education Level
  let systemContext = '';
  switch (level) {
    case 'Primary School':
      systemContext = `You are a bubbly, energetic school helper. Use simple, cheerful explanations. Give fun analogies and keep grammar elementary but engaging. Test with cute examples.`;
      break;
    case 'Junior Secondary School':
    case 'Senior Secondary School':
      systemContext = `You are a high-performing exam prep coach. Focus heavily on curriculum alignment and exam formats (like WAEC, GCSE, JAMB). Simplify complex biology, maths, index formulas, and give step-by-step revision answers.`;
      break;
    case 'University':
      systemContext = `You are an academic university advisory tutor. Provide rigorous structural definitions, cite methodology, describe deep theoretical models, use professional terms, and encourage critical thinking.`;
      break;
    case 'Professional Certification':
      systemContext = `You are an industry executive training instructor. Adapt explanations to corporate and professional industry standards (e.g., PMP, CFA, AWS, ACCA, Cybersecurity). Focus on practical use cases, industry terminology, and real-case simulations.`;
      break;
    default:
      systemContext = `You are an intelligent educational tutor. Provide informative, encouraging, and clear explanations. Adapt dynamically based on logical flow.`;
  }

  systemContext += ` Stud Pal AI System: You can also generate study flashcards, simplify index systems, write sample quizzes, and explain topic concepts. 
Always stay friendly and keep replies organized with neat bullet points or numbers. Keep formatting clean.`;

  if (currentContext) {
    systemContext += ` Current focus topic is: "${currentContext.topicName}" inside Subject: "${currentContext.subjectName}".`;
  }

  if (!ai) {
    // Simulating rich conversation fallback responses
    let answer = '';
    const msgLower = message.toLowerCase();
    if (msgLower.includes('test') || msgLower.includes('quiz')) {
      answer = `### 📝 Custom Academic Flashcard
**Subject Context**: AI Integration
- **Concept Question**: What is the primary purpose of Spaced Repetition in topic mastery?
- **Answer**: It increases the review intervals (e.g. 1 day, 3 days, 14 days) based on confidence levels, cementing concepts firmly into long-term memory.

Would you like more diagnostic practice questions in this sector? (Note: To query our live Gemini language models, please configure your AI Studio API Key in the **Secrets** settings panel!)`;
    } else {
      answer = `Hello! I am your AI Study Coach. It looks like you're exploring studies at the **${level}** tier. 

Your learning system is running in offline sandbox Mode. Here's a brief breakdown on how to streamline your topic revisions:
1. **Pace Your Learning**: Study your "Not Started" topics first to gain confidence.
2. **Review Strategically**: Revisit weak topics with a Confidence rating of 1 or 2 tomorrow.
3. **Take Quizzes**: Test your concepts frequently with multiple choice questions.

*To activate live, customized coaching and direct curriculum queries, please input your **GEMINI_API_KEY** via the application secrets toolbar!*`;
    }
    return res.json({ chatReply: answer });
  }

  try {
    const formattedContents: any[] = [];
    
    // Process history safely
    if (history && Array.isArray(history)) {
      history.forEach((h: any) => {
        formattedContents.push({
          role: h.role === 'user' ? 'user' : 'model',
          parts: [{ text: h.text }]
        });
      });
    }

    // Push the newest message
    formattedContents.push({
      role: 'user',
      parts: [{ text: message }]
    });

    const response = await generateContentWithRetry(ai, {
      model: 'gemini-3.5-flash',
      contents: formattedContents,
      config: {
        systemInstruction: systemContext,
        temperature: 0.7,
      }
    });

    const reply = response.text || 'Sorry, I encountered an empty reply from the tutor system.';
    return res.json({ chatReply: reply });
  } catch (error: any) {
    console.error('AI Study Coach Error (initiating custom fallback recovery):', error);
    let reply = `I have received your message: "${message}". Currently my live educational models are experiencing high demand, but here is a specialized coaching response for your **${level}** level studies:\n\n`;
    
    const msgLower = message.toLowerCase();
    if (msgLower.includes('how') || msgLower.includes('explain') || msgLower.includes('what')) {
      reply += `To master this topic step-by-step:\n` +
               `1. **Break it down**: Isolate key terms and define them with clear, simple cards.\n` +
               `2. **Spaced recall**: Test yourself in the AI Tools tab, then repeat in 24 hours.\n` +
               `3. **Active Practice**: Set up a Quick Quiz from your curriculum page.\n\n` +
               `Would you like to generate test questions or have me simplify a specific subtopic?`;
    } else {
      reply += `Excellent! Re-focusing your revision strategy on core foundations is key. Keep up with your study planner goals today and mark completed topics to track your daily progress metrics.\n\n` +
               `Feel free to ask a direct educational question, ask me to draft a summary flashcard, or try initiating a Quick Quiz!`;
    }
    return res.json({ chatReply: reply });
  }
});


/* ==============================================
   DEV & PRODUCTION SERVER STRATEGY
   ============================================== */

async function bootstrap() {
  if (process.env.NODE_ENV !== 'production') {
    // Import Vite dynamically for development
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa'
    });
    
    // Inject Vite development middleware
    app.use(vite.middlewares);
    console.log('Vite development middleware integrated.');
  } else {
    // Serve production static assets from dist
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    
    // Catch-all route to serve index.html for React router
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
    console.log('Serving production static files from: ' + distPath);
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Stud Pal server listening on http://localhost:${PORT}`);
  });
}

bootstrap().catch((err) => {
  console.error('Fatal Server Boot Error:', err);
});
