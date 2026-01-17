/**
 * MicroAGI Operator Form - Firebase Functions
 */

const {onRequest} = require("firebase-functions/v2/https");
const {Storage} = require("@google-cloud/storage");
const admin = require("firebase-admin");
const axios = require("axios");

// Initialize Firebase Admin
admin.initializeApp();

const storage = new Storage();
const db = admin.firestore();

// Configuration
const CONFIG = {
  storageBucket: process.env.STORAGE_BUCKET || process.env.GCLOUD_PROJECT + ".appspot.com",
  allowedOrigins: (process.env.ALLOWED_ORIGINS || "").split(",").filter(Boolean),
  recaptchaSecretKey: process.env.RECAPTCHA_SECRET_KEY,
  region: "europe-west3",
  video: {
    minDurationSeconds: 300, // 5 minutes
    maxDurationSeconds: 900, // 15 minutes
    maxSizeBytes: 2 * 1024 * 1024 * 1024, // 2GB
  },
};

/**
 * CORS Middleware
 * @param {object} req - The request object
 * @param {object} res - The response object
 * @return {boolean} True if preflight request was handled
 */
function setCorsHeaders(req, res) {
  const origin = req.headers.origin;

  // In development, allow localhost
  if (origin && (CONFIG.allowedOrigins.includes(origin) || origin.includes("localhost"))) {
    res.set("Access-Control-Allow-Origin", origin);
  }

  res.set("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
  res.set("Access-Control-Allow-Headers", "Content-Type");
  res.set("Access-Control-Max-Age", "3600");

  // Handle preflight
  if (req.method === "OPTIONS") {
    res.status(204).send("");
    return true;
  }

  return false;
}

/**
 * Verify reCAPTCHA token
 * @param {string} token - The reCAPTCHA token to verify
 * @return {Promise<boolean>} True if verification passes
 */
async function verifyRecaptcha(token) {
  if (!CONFIG.recaptchaSecretKey || CONFIG.recaptchaSecretKey === "your_recaptcha_secret_key_here") {
    console.warn("reCAPTCHA is not configured - skipping verification");
    return true; // Allow in development
  }

  try {
    const response = await axios.post(
        "https://www.google.com/recaptcha/api/siteverify",
        null,
        {
          params: {
            secret: CONFIG.recaptchaSecretKey,
            response: token,
          },
        },
    );

    const {success, score, action} = response.data;

    if (!success) {
      throw new Error("reCAPTCHA verification failed");
    }

    // For reCAPTCHA v3, check the score (0.0 to 1.0, higher is better)
    if (score < 0.5) {
      throw new Error("reCAPTCHA score too low - possible bot");
    }

    console.log(`reCAPTCHA verified - score: ${score}, action: ${action}`);
    return true;
  } catch (error) {
    console.error("reCAPTCHA verification error:", error.message);
    throw new Error("Security verification failed");
  }
}

/**
 * Cloud Function: Generate Signed Upload URL
 *
 * POST /generateUploadUrl
 * Body: { filename, contentType, recaptchaToken }
 * Returns: { uploadUrl, objectPath }
 */
exports.generateUploadUrl = onRequest(
    {
      region: CONFIG.region,
      cors: true,
      maxInstances: 10,
    },
    async (req, res) => {
      // Handle CORS
      if (setCorsHeaders(req, res)) return;

      // Only accept POST
      if (req.method !== "POST") {
        return res.status(405).json({error: "Method not allowed"});
      }

      try {
        const {filename, contentType, recaptchaToken} = req.body;

        // Validate input
        if (!filename || !contentType) {
          return res.status(400).json({error: "Missing required fields: filename, contentType"});
        }

        // Verify reCAPTCHA
        if (recaptchaToken) {
          await verifyRecaptcha(recaptchaToken);
        }

        // Generate unique object path
        const timestamp = Date.now();
        const randomId = Math.random().toString(36).substring(2, 15);
        const sanitizedFilename = filename.replace(/[^a-zA-Z0-9.-]/g, "_");
        const objectPath = `submissions/${timestamp}_${randomId}_${sanitizedFilename}`;

        // Generate signed URL for PUT upload (30 minutes expiry)
        const bucket = storage.bucket(CONFIG.storageBucket);
        const file = bucket.file(objectPath);

        const [uploadUrl] = await file.getSignedUrl({
          version: "v4",
          action: "write",
          expires: Date.now() + 30 * 60 * 1000, // 30 minutes
          contentType: contentType,
        });

        console.log(`Generated upload URL for: ${objectPath}`);

        return res.status(200).json({
          uploadUrl,
          objectPath,
        });
      } catch (error) {
        console.error("Error generating upload URL:", error);
        return res.status(500).json({
          error: error.message || "Failed to generate upload URL",
        });
      }
    },
);

/**
 * Cloud Function: Submit Application Metadata
 *
 * POST /submitApplication
 * Body: { fullName, email, phone, country, city, occupation, videoPath, submittedAt, recaptchaToken }
 * Returns: { success, applicationId }
 */
exports.submitApplication = onRequest(
    {
      region: CONFIG.region,
      cors: true,
      maxInstances: 10,
    },
    async (req, res) => {
      // Handle CORS
      if (setCorsHeaders(req, res)) return;

      // Only accept POST
      if (req.method !== "POST") {
        return res.status(405).json({error: "Method not allowed"});
      }

      try {
        const {
          fullName,
          email,
          phone,
          country,
          city,
          occupation,
          videoPath,
          submittedAt,
          recaptchaToken,
        } = req.body;

        // Validate required fields
        if (!fullName || !email || !phone || !country || !city || !occupation || !videoPath) {
          return res.status(400).json({
            error: "Missing required fields",
          });
        }

        // Validate field lengths
        if (fullName.length < 2 || phone.length < 7 || country.length < 2 ||
            city.length < 2 || occupation.length < 2) {
          return res.status(400).json({
            error: "One or more fields do not meet minimum length requirements",
          });
        }

        // Validate email format
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(email)) {
          return res.status(400).json({
            error: "Invalid email format",
          });
        }

        // Verify reCAPTCHA
        if (recaptchaToken) {
          await verifyRecaptcha(recaptchaToken);
        }

        // Verify video exists in storage
        const bucket = storage.bucket(CONFIG.storageBucket);
        const file = bucket.file(videoPath);
        const [exists] = await file.exists();

        if (!exists) {
          return res.status(400).json({
            error: "Video file not found. Please upload the video first.",
          });
        }

        // Get video metadata
        const [metadata] = await file.getMetadata();
        const videoSizeBytes = parseInt(metadata.size);

        // Validate video size
        if (videoSizeBytes > CONFIG.video.maxSizeBytes) {
          return res.status(400).json({
            error: `Video file is too large. Maximum size is ${CONFIG.video.maxSizeBytes / (1024 * 1024 * 1024)}GB`,
          });
        }

        // Create application record in Firestore
        const applicationData = {
          fullName,
          email,
          phone,
          country,
          city,
          occupation,
          videoPath,
          videoSizeBytes,
          submittedAt: submittedAt || admin.firestore.FieldValue.serverTimestamp(),
          status: "pending",
          createdAt: admin.firestore.FieldValue.serverTimestamp(),
        };

        const docRef = await db.collection("applications").add(applicationData);
        const applicationId = docRef.id;

        console.log(`Application submitted: ${applicationId} - ${fullName} (${email})`);

        return res.status(200).json({
          success: true,
          applicationId,
        });
      } catch (error) {
        console.error("Error submitting application:", error);
        return res.status(500).json({
          error: error.message || "Failed to submit application",
        });
      }
    },
);

/**
 * FUTURE: Cloud Function to analyze video with Vertex AI Gemini
 * Trigger: onObjectFinalized (when video is uploaded to submissions/)
 *
 * This will be implemented in v2
 */
// exports.analyzeVideo = onObjectFinalized(
//   {
//     region: CONFIG.region,
//     bucket: CONFIG.storageBucket,
//   },
//   async (event) => {
//     const filePath = event.data.name;
//
//     // Only process videos in submissions folder
//     if (!filePath.startsWith('submissions/')) return;
//
//     // Call Vertex AI Gemini API to analyze video
//     // Check for: hands visible, no other people, narration, task type
//
//     // Update application status in Firestore based on analysis
//   }
// );
