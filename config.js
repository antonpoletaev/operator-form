/**
 * Operator Form Configuration
 * Update these values with your GCP project details
 */

module.exports = {
  // GCP Project Configuration
  projectId: 'operator-form',
  region: 'europe-west3', // Frankfurt region, balanced for India & South Africa
  storageBucket: 'operator-form.appspot.com', // Default Firebase Storage bucket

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

  // reCAPTCHA Configuration
  recaptcha: {
    siteKey: '6LeJ2UosAAAAAOguH06PLvf7rYgbpMxKJVPKok0n', // Public key for frontend
    // Secret key is stored in functions/.env for security (RECAPTCHA_SECRET_KEY)
    // Never commit the secret key to version control
    minimumScore: 0.5, // Score threshold (0.0 to 1.0, higher = more strict)
  },

  // CORS Configuration
  cors: {
    allowedOrigins: [
      'http://localhost:5000',
      'http://localhost:3000',
      'https://operator-form.web.app',
      'https://operator-form.firebaseapp.com',
    ],
  },

  // Firebase Functions Endpoints (auto-populated based on region)
  getFunctionUrl: function(functionName) {
    return `https://${this.region}-${this.projectId}.cloudfunctions.net/${functionName}`;
  },
};
