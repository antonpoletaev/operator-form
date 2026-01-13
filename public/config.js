/**
 * Frontend Configuration
 * This file is loaded in the browser
 */

const CONFIG = {
  // Firebase Functions endpoints (UPDATE after deployment)
  functions: {
    generateUploadUrl: 'https://asia-south1-YOUR_PROJECT_ID.cloudfunctions.net/generateUploadUrl',
    submitApplication: 'https://asia-south1-YOUR_PROJECT_ID.cloudfunctions.net/submitApplication',
  },

  // reCAPTCHA Site Key (UPDATE after creating reCAPTCHA keys)
  recaptchaSiteKey: 'YOUR_RECAPTCHA_SITE_KEY',

  // Video Requirements
  video: {
    minDurationSeconds: 300, // 5 minutes
    maxDurationSeconds: 900, // 15 minutes
    maxSizeBytes: 2 * 1024 * 1024 * 1024, // 2GB
  },
};
