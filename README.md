# MicroAGI Operator Application Form

A mobile-first web application for collecting operator applications and sample videos for MicroAGI's egocentric video data collection program.

## Overview

This application allows potential operators to submit applications with a sample video demonstrating their ability to follow recording requirements. The system uses Firebase Hosting for the frontend, Firebase Functions for backend logic, Cloud Storage for video storage, and Firestore for metadata storage.

## Features

- **Mobile-First Design**: Optimized for mobile phones (primary target device)
- **Direct Video Upload**: Users can record or select videos directly from their device
- **Progress Tracking**: Real-time upload progress with retry capability
- **Spam Prevention**: reCAPTCHA v3 integration (invisible to users)
- **Video Validation**: Checks duration (minimum 5 minutes), size (max 2GB), and format
- **Secure Upload**: Uses signed URLs for direct-to-storage uploads
- **Responsive UI**: Clean, simple design with Tailwind CSS

## Architecture

```
┌─────────────┐      ┌──────────────────┐      ┌─────────────┐
│   Static    │      │     Firebase     │      │   Cloud     │
│   HTML      │─────▶│    Functions     │─────▶│   Storage   │
│   Form      │      │  (signed URLs)   │      │  (videos)   │
└─────────────┘      └──────────────────┘      └─────────────┘
      │                       │
      │                       ▼
      │              ┌──────────────────┐
      └─────────────▶│    Firestore     │
                     │   (metadata)     │
                     └──────────────────┘
```

## Prerequisites

1. **GCP Account** with billing enabled
2. **Firebase Project** (or create one from your GCP project)
3. **Node.js** 20+ and npm installed locally
4. **Firebase CLI** installed: `npm install -g firebase-tools`

## Setup Instructions

### 1. Configure GCP Project

Update configuration files with your project details:

**File: `config.js`**
```javascript
projectId: 'your-project-id',  // Update this
storageBucket: 'your-project-id.appspot.com',  // Update this
```

**File: `.firebaserc`**
```json
{
  "projects": {
    "default": "your-project-id"  // Update this
  }
}
```

### 2. Set Up reCAPTCHA v3

1. Go to [Google reCAPTCHA Admin](https://www.google.com/recaptcha/admin)
2. Click "+" to create a new site
3. Configure:
   - **Label**: MicroAGI Operator Form
   - **reCAPTCHA type**: v3
   - **Domains**: Add your domains (localhost, your-project.web.app)
4. Copy the **Site Key** and **Secret Key**

**Update Files:**

**File: `public/index.html`** (line 11)
```html
<script src="https://www.google.com/recaptcha/api.js?render=YOUR_SITE_KEY"></script>
```

**File: `public/config.js`**
```javascript
recaptchaSiteKey: 'YOUR_SITE_KEY',
```

**File: `functions/.env`** (create from `.env.example`)
```bash
RECAPTCHA_SECRET_KEY=YOUR_SECRET_KEY
```

### 3. Enable Required GCP APIs

```bash
gcloud services enable \
  cloudfunctions.googleapis.com \
  cloudbuild.googleapis.com \
  firestore.googleapis.com \
  storage.googleapis.com
```

### 4. Initialize Firebase

```bash
# Login to Firebase
firebase login

# Initialize project (if not already done)
firebase init

# Select:
# - Firestore
# - Functions
# - Hosting
# - Storage

# When prompted for existing files, choose "N" (No) to keep existing files
```

### 5. Set Up Firestore

```bash
# Create Firestore database (if not exists)
gcloud firestore databases create --region=asia-south1

# Deploy Firestore rules
firebase deploy --only firestore:rules
```

### 6. Set Up Cloud Storage

The default Firebase Storage bucket will be created automatically. Configure CORS:

**Create `cors.json`:**
```json
[
  {
    "origin": ["https://your-project.web.app", "https://your-project.firebaseapp.com"],
    "method": ["PUT", "GET"],
    "responseHeader": ["Content-Type"],
    "maxAgeSeconds": 3600
  }
]
```

**Apply CORS:**
```bash
gsutil cors set cors.json gs://your-project-id.appspot.com
```

### 7. Install Function Dependencies

```bash
cd functions
npm install
cd ..
```

### 8. Set Environment Variables for Functions

Create `functions/.env`:
```bash
cp functions/.env.example functions/.env
```

Edit `functions/.env` and fill in your values:
```bash
RECAPTCHA_SECRET_KEY=your_secret_key_here
ALLOWED_ORIGINS=http://localhost:5000,https://your-project.web.app
GCP_PROJECT_ID=your-project-id
STORAGE_BUCKET=your-project-id.appspot.com
```

### 9. Update Frontend API Endpoints

After deploying functions (step 11), you'll get the function URLs. Update:

**File: `public/config.js`**
```javascript
functions: {
  generateUploadUrl: 'https://asia-south1-YOUR_PROJECT_ID.cloudfunctions.net/generateUploadUrl',
  submitApplication: 'https://asia-south1-YOUR_PROJECT_ID.cloudfunctions.net/submitApplication',
},
```

### 10. Test Locally (Optional)

```bash
# Start Firebase emulators
firebase emulators:start

# In another terminal, serve the frontend
cd public
python3 -m http.server 5000

# Visit http://localhost:5000
```

### 11. Deploy to Production

```bash
# Deploy everything at once
firebase deploy

# Or deploy individually:
firebase deploy --only hosting       # Deploy frontend
firebase deploy --only functions     # Deploy Cloud Functions
firebase deploy --only firestore     # Deploy Firestore rules
firebase deploy --only storage       # Deploy Storage rules
```

**After deployment, you'll get:**
- **Hosting URL**: `https://your-project.web.app`
- **Function URLs**: `https://asia-south1-your-project.cloudfunctions.net/[functionName]`

### 12. Update CORS Configuration

After getting your hosting URL, update CORS:

**File: `cors.json`** - add your actual hosting URL
```json
[
  {
    "origin": ["https://your-actual-project.web.app"],
    "method": ["PUT", "GET"],
    "responseHeader": ["Content-Type"],
    "maxAgeSeconds": 3600
  }
]
```

Apply:
```bash
gsutil cors set cors.json gs://your-project-id.appspot.com
```

## Configuration

### Video Requirements

Edit `config.js` to change video requirements:

```javascript
video: {
  minDurationSeconds: 300,  // 5 minutes (change as needed)
  maxDurationSeconds: 900,  // 15 minutes
  maxSizeBytes: 2 * 1024 * 1024 * 1024,  // 2GB
},
```

## Testing Checklist

- [ ] Form loads correctly on mobile browser
- [ ] Form loads correctly on desktop browser
- [ ] Video can be selected from gallery
- [ ] Video can be recorded directly via camera (mobile)
- [ ] Form validation works (all required fields)
- [ ] Video size validation works (rejects >2GB)
- [ ] Video duration validation works (rejects <5 minutes)
- [ ] Upload progress shows percentage
- [ ] Large video uploads work (test with 500MB+ file)
- [ ] Application appears in Firestore after submission
- [ ] Video appears in Cloud Storage bucket
- [ ] Success message displays after submission
- [ ] Error handling works (test by disabling network during upload)
- [ ] CORS works (no browser console errors)
- [ ] reCAPTCHA verification works

## Monitoring & Debugging

### View Logs

```bash
# Function logs
firebase functions:log

# Or in GCP Console:
# Logging > Logs Explorer > Select Cloud Function
```

### View Applications

```bash
# Query Firestore
gcloud firestore documents list applications

# Or use Firebase Console:
# https://console.firebase.google.com > Firestore Database
```

### View Uploaded Videos

```bash
# List videos
gsutil ls gs://your-project-id.appspot.com/submissions/

# Or use GCP Console:
# Cloud Storage > Buckets > your-project-id.appspot.com
```

### Check Storage CORS

```bash
gsutil cors get gs://your-project-id.appspot.com
```

## Cost Estimate

For ~200 applications per month:

| Service | Usage | Cost |
|---------|-------|------|
| Cloud Storage | 200 × 500MB avg = 100GB | ~$2/month |
| Firebase Functions | 200 invocations × 2 functions | <$1/month |
| Firestore | 200 documents, minimal reads | Free tier |
| Firebase Hosting | Static files | Free tier |
| **Total** | | **~$3/month** |

## Future Enhancements (V2)

The following features are planned but not yet implemented:

1. **Automated Video Analysis** via Vertex AI Gemini
   - Check if hands are visible
   - Verify no other people in frame
   - Validate narration quality
   - Identify task type

2. **Email Notifications**
   - Confirmation email to applicants
   - Notification to admin when new application is received

3. **Admin Dashboard**
   - Review applications
   - Watch videos
   - Approve/reject applicants
   - Export data

4. **Resumable Uploads**
   - Handle network interruptions gracefully
   - Resume uploads from where they left off

## Troubleshooting

### Issue: CORS errors in browser console

**Solution**: Ensure CORS is configured correctly on the storage bucket:
```bash
gsutil cors set cors.json gs://your-project-id.appspot.com
```

### Issue: "Failed to generate upload URL"

**Solution**: Check that:
1. Storage bucket name is correct in config
2. Function has Storage Admin permissions
3. Function logs for detailed error message

### Issue: "Video file not found" when submitting application

**Solution**: The video upload may have failed. Check:
1. CORS is configured correctly
2. Signed URL hasn't expired (30 min limit)
3. Network connection is stable

### Issue: reCAPTCHA not working

**Solution**:
1. Ensure site key is correct in `public/index.html` and `public/config.js`
2. Ensure secret key is in `functions/.env`
3. Check that domain is registered in reCAPTCHA admin console
4. For localhost testing, reCAPTCHA verification is skipped

### Issue: Form submission hangs

**Solution**: Check browser console for errors. Common issues:
1. Function URLs not updated in `public/config.js`
2. CORS blocking request
3. Network timeout (large video on slow connection)

## Security Considerations

- ✅ No direct client access to Firestore or Storage (rules deny all)
- ✅ All writes go through Cloud Functions with validation
- ✅ Signed URLs expire after 30 minutes
- ✅ reCAPTCHA v3 prevents bot submissions
- ✅ Video size and duration validated on backend
- ✅ CORS restricted to known domains

## Support

For issues or questions:
1. Check function logs: `firebase functions:log`
2. Check browser console for frontend errors
3. Review [Firebase Documentation](https://firebase.google.com/docs)

## License

Private - MicroAGI, Inc.
