# Quick Setup Guide

This is a condensed version of the setup process. For detailed instructions, see [README.md](README.md).

## Prerequisites Checklist

- [ ] GCP account with billing enabled
- [ ] Node.js 20+ installed
- [ ] Firebase CLI installed: `npm install -g firebase-tools`

## Step-by-Step Setup

### 1. Get Your GCP Project ID

Your project ID will be something like: `microagi-prod-123456`

### 2. Update Configuration Files

**Search and replace** `YOUR_PROJECT_ID` with your actual project ID in:
- `config.js`
- `.firebaserc`
- `public/config.js`

### 3. Set Up reCAPTCHA

1. Visit: https://www.google.com/recaptcha/admin
2. Create a new reCAPTCHA v3 site
3. Get your **Site Key** and **Secret Key**

**Update:**
- `public/index.html` line 11: Replace `YOUR_RECAPTCHA_SITE_KEY`
- `public/config.js`: Replace `YOUR_RECAPTCHA_SITE_KEY`
- Copy `functions/.env.example` to `functions/.env` and add secret key

### 4. Enable GCP APIs

```bash
gcloud services enable \
  cloudfunctions.googleapis.com \
  cloudbuild.googleapis.com \
  firestore.googleapis.com \
  storage.googleapis.com
```

### 5. Login to Firebase

```bash
firebase login
```

### 6. Install Dependencies

```bash
cd functions
npm install
cd ..
```

### 7. Create Firestore Database

```bash
gcloud firestore databases create --region=asia-south1
```

### 8. Deploy!

```bash
firebase deploy
```

This will deploy:
- ✅ Frontend (Hosting)
- ✅ Backend Functions
- ✅ Firestore rules
- ✅ Storage rules

### 9. Update Function URLs

After deployment, you'll see output like:

```
✔  functions[generateUploadUrl(asia-south1)] https://asia-south1-your-project.cloudfunctions.net/generateUploadUrl
✔  functions[submitApplication(asia-south1)] https://asia-south1-your-project.cloudfunctions.net/submitApplication
```

Copy these URLs and update `public/config.js`:

```javascript
functions: {
  generateUploadUrl: 'https://asia-south1-YOUR_PROJECT.cloudfunctions.net/generateUploadUrl',
  submitApplication: 'https://asia-south1-YOUR_PROJECT.cloudfunctions.net/submitApplication',
},
```

Then redeploy hosting:
```bash
firebase deploy --only hosting
```

### 10. Configure CORS

Create `cors.json`:
```json
[
  {
    "origin": ["https://your-project.web.app"],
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

### 11. Test!

Visit your hosting URL: `https://your-project.web.app`

Test on:
- [ ] Desktop browser
- [ ] Mobile browser
- [ ] Submit a test application with video

## Quick Commands

```bash
# Deploy everything
firebase deploy

# Deploy only hosting (after frontend changes)
firebase deploy --only hosting

# Deploy only functions (after backend changes)
firebase deploy --only functions

# View function logs
firebase functions:log

# Test locally
firebase emulators:start
```

## Verification

After setup, verify:

1. **Form loads**: Visit `https://your-project.web.app`
2. **Video upload works**: Try uploading a test video
3. **Data stored**: Check Firebase Console
   - Firestore > applications collection (should have test entry)
   - Storage > submissions/ (should have test video)

## Common Issues

**CORS Error**: Run `gsutil cors set cors.json gs://your-bucket`

**Function 404**: Make sure you updated function URLs in `public/config.js`

**reCAPTCHA Error**: Verify site key in HTML and config.js match

## Need Help?

See [README.md](README.md) for detailed troubleshooting and full documentation.
