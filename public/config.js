/**
 * Frontend Configuration
 * This file is loaded in the browser
 */

const CONFIG = {
  // Firebase Functions endpoints
  functions: {
    generateUploadUrl: 'https://europe-west3-operator-form.cloudfunctions.net/generateUploadUrl',
    submitApplication: 'https://europe-west3-operator-form.cloudfunctions.net/submitApplication',
  },

  // reCAPTCHA Site Key
  recaptchaSiteKey: '6LeJ2UosAAAAAOguH06PLvf7rYgbpMxKJVPKok0n',

  // Video Requirements
  video: {
    minDurationSeconds: 300, // 5 minutes
    maxDurationSeconds: 900, // 15 minutes
    maxSizeBytes: 2 * 1024 * 1024 * 1024, // 2GB
  },
};
