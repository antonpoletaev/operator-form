/**
 * Operator Form Configuration
 * Update these values with your GCP project details
 */

module.exports = {
  // GCP Project Configuration (UPDATE THESE)
  projectId: 'YOUR_PROJECT_ID', // e.g., 'microagi-prod-123456'
  region: 'asia-south1', // Mumbai region, closest to India
  storageBucket: 'YOUR_PROJECT_ID.appspot.com', // Default Firebase Storage bucket

  // Video Requirements
  video: {
    minDurationSeconds: 300, // 5 minutes minimum
    maxDurationSeconds: 900, // 15 minutes maximum (safety limit)
    maxSizeBytes: 2 * 1024 * 1024 * 1024, // 2GB max file size
    acceptedFormats: ['video/mp4', 'video/quicktime', 'video/x-msvideo', 'video/webm'],
  },

  // Form Configuration
  form: {
    fields: {
      fullName: { required: true, minLength: 2 },
      email: { required: true },
      phone: { required: true, minLength: 7 },
      country: { required: true, minLength: 2 },
      city: { required: true, minLength: 2 },
      occupation: { required: true, minLength: 2 },
    },
  },

  // reCAPTCHA Configuration (UPDATE AFTER CREATING RECAPTCHA KEYS)
  recaptcha: {
    siteKey: 'YOUR_RECAPTCHA_SITE_KEY', // Public key for frontend
    secretKey: 'YOUR_RECAPTCHA_SECRET_KEY', // Secret key for backend (store in .env)
    minimumScore: 0.5, // Score threshold (0.0 to 1.0, higher = more strict)
  },

  // CORS Configuration
  cors: {
    allowedOrigins: [
      'http://localhost:5000',
      'http://localhost:3000',
      'https://YOUR_PROJECT_ID.web.app',
      'https://YOUR_PROJECT_ID.firebaseapp.com',
    ],
  },

  // Firebase Functions Endpoints (auto-populated based on region)
  getFunctionUrl: function(functionName) {
    return `https://${this.region}-${this.projectId}.cloudfunctions.net/${functionName}`;
  },
};
