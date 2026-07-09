import { logEvent as fbLogEvent, setUserProperties as fbSetUserProperties, setUserId as fbSetUserId } from 'firebase/analytics';
import { analyticsPromise } from './firebase';

// Helper to execute analytics tasks safely once initialized
async function runAnalyticsTask(task: (analytics: any) => void) {
  try {
    const analytics = await analyticsPromise;
    if (analytics) {
      task(analytics);
    }
  } catch (error) {
    // Analytics failures should never block the UI or raise unhandled exceptions
    console.warn('Firebase Analytics error:', error);
  }
}

/**
 * Filter out sensitive parameters (PII) like passwords, emails, etc.
 */
function sanitizeParams(params: Record<string, any>): Record<string, any> {
  const sanitized: Record<string, any> = {};
  const sensitiveKeys = ['password', 'email', 'phone', 'whatsAppNumber', 'token', 'secret', 'key'];

  for (const [key, val] of Object.entries(params)) {
    const isSensitive = sensitiveKeys.some(sensitiveKey => 
      key.toLowerCase().includes(sensitiveKey)
    );
    if (!isSensitive) {
      sanitized[key] = val;
    }
  }
  return sanitized;
}

export const analyticsService = {
  /**
   * Log a custom event to Firebase Analytics / GA4
   */
  logEvent(eventName: string, params?: Record<string, any>) {
    runAnalyticsTask((analytics) => {
      const sanitizedParams = params ? sanitizeParams(params) : {};
      
      // Ensure we automatically attach app version and engagement helper if needed
      sanitizedParams.app_version = "1.0.0";
      sanitizedParams.platform = "web";
      
      fbLogEvent(analytics, eventName.replace(/\s+/g, '_').toLowerCase(), sanitizedParams);
    });
  },

  /**
   * Log a page view or screen navigation event
   */
  logPageView(pagePath: string, pageTitle?: string) {
    runAnalyticsTask((analytics) => {
      fbLogEvent(analytics, 'page_view', {
        page_path: pagePath,
        page_title: pageTitle || pagePath,
        app_version: "1.0.0"
      });
    });
  },

  /**
   * Identify the user and optionally set user properties
   */
  identifyUser(userId: string, userProperties?: Record<string, any>) {
    runAnalyticsTask((analytics) => {
      fbSetUserId(analytics, userId);
      if (userProperties) {
        const sanitizedProps = sanitizeParams(userProperties);
        fbSetUserProperties(analytics, sanitizedProps);
      }
    });
  },

  /**
   * Set a specific user property
   */
  setUserProperty(propertyName: string, value: string | null) {
    runAnalyticsTask((analytics) => {
      fbSetUserProperties(analytics, { [propertyName]: value });
    });
  },

  /**
   * Set general user context properties automatically based on the user object
   */
  setUserContext(user: any, role: string | null) {
    if (!user) return;
    
    const props: Record<string, any> = {
      academic_level: user.educationLevel || 'Unknown',
      account_type: role || 'student',
      subscription_plan: user.subscription || 'free',
      user_level: String(user.level || 1),
      user_streak: String(user.streak || 0),
      user_xp: String(user.xp || 0),
      timezone: Intl.DateTimeFormat().resolvedOptions().timeZone || 'Unknown'
    };

    runAnalyticsTask((analytics) => {
      fbSetUserProperties(analytics, props);
    });
  }
};
