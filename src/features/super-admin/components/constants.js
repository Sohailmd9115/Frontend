// Enum values from the API reference (section 7). Shared by the interview, result, AI, notification and report pages.
export const INTERVIEW_STATUSES = ['SCHEDULED', 'INVITED', 'IN_PROGRESS', 'COMPLETED', 'CANCELLED', 'EXPIRED'];
export const RECRUITMENT_STATUSES = [
  'APPLIED',
  'INVITED',
  'IN_PROGRESS',
  'COMPLETED',
  'SHORTLISTED',
  'REJECTED',
  'HIRED',
  'ON_HOLD',
];
export const FINAL_DECISIONS = ['PENDING', 'SELECTED', 'REJECTED', 'HOLD'];
export const EVALUATION_TYPES = ['INTERVIEW_EVALUATION', 'RESUME_SCREENING', 'QUESTION_GENERATION'];
export const RECOMMENDATIONS = ['STRONG_HIRE', 'HIRE', 'HOLD', 'NO_HIRE'];
export const NOTIFICATION_TYPES = [
  'SYSTEM',
  'INTERVIEW_REMINDER',
  'SUBSCRIPTION_EXPIRY',
  'PAYMENT_UPDATE',
  'AI_EVALUATION_READY',
  'CREDIT_LOW',
];
export const NOTIFICATION_CHANNELS = ['IN_APP', 'EMAIL', 'BOTH'];
export const REPORT_TYPES = ['recruitment', 'ai_evaluations', 'billing', 'credits'];
export const REPORT_FORMATS = ['csv', 'json'];

// Interviews that can still be rescheduled, invited or cancelled.
export const OPEN_INTERVIEW_STATUSES = ['SCHEDULED', 'INVITED'];
