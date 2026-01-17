# 🚀 Ready to Deploy - Quick Start Guide

Your MicroAGI Operator Form is **fully configured** and ready to deploy!

## ✅ Configuration Complete

All files have been updated with your project details:

- **Project ID**: `operator-form`
- **Region**: `europe-west3` (Frankfurt - balanced for India & South Africa)
- **Hosting URL**: `https://operator-form.web.app`
- **reCAPTCHA**: Configured and ready

---

## 🎯 Before Deployment - Important!

### Go Back to reCAPTCHA Admin Console

You need to add your production domain to reCAPTCHA:

1. Go to: https://www.google.com/recaptcha/admin
2. Click on your "operator-form" site
3. Click "Settings" (gear icon)
4. Under "Domains", add these domains:
   ```
   operator-form.web.app
   operator-form.firebaseapp.com
   ```
5. Click "Save"

**Why?** Right now reCAPTCHA only allows `localhost`. Adding these domains allows your deployed site to work.

---

## 📦 Deployment Steps (5 Commands)

### Step 1: Install Firebase CLI (if not installed)
```bash
npm install -g firebase-tools
```

### Step 2: Login to Firebase
```bash
firebase login
```

### Step 3: Install Function Dependencies
```bash
cd functions
npm install
cd ..
```

### Step 4: Enable Required GCP APIs
```bash
gcloud services enable cloudfunctions.googleapis.com
gcloud services enable cloudbuild.googleapis.com
gcloud services enable firestore.googleapis.com
gcloud services enable storage.googleapis.com
```

### Step 5: Deploy Everything
```bash
firebase deploy
```

This will deploy:
- ✅ Frontend (HTML/JS) to Firebase Hosting
- ✅ Backend Functions to Cloud Functions
- ✅ Firestore security rules
- ✅ Storage security rules

**Expected output:**
```
✔  Deploy complete!

Project Console: https://console.firebase.google.com/project/operator-form/overview
Hosting URL: https://operator-form.web.app

Functions:
  generateUploadUrl: https://europe-west3-operator-form.cloudfunctions.net/generateUploadUrl
  submitApplication: https://europe-west3-operator-form.cloudfunctions.net/submitApplication
```

---

## 🔧 Post-Deployment Setup

### 1. Create Firestore Database

If this is your first time using Firestore:

```bash
gcloud firestore databases create --region=europe-west3
```

Or create via console:
- Go to: https://console.firebase.google.com/project/operator-form/firestore
- Click "Create Database"
- Select "Production mode"
- Choose region: `europe-west3`

### 2. Configure CORS on Storage Bucket

Create a file `cors.json`:
```json
[
  {
    "origin": ["https://operator-form.web.app", "https://operator-form.firebaseapp.com"],
    "method": ["PUT", "GET"],
    "responseHeader": ["Content-Type"],
    "maxAgeSeconds": 3600
  }
]
```

Apply CORS:
```bash
gsutil cors set cors.json gs://operator-form.appspot.com
```

---

## ✅ Testing Checklist

After deployment, test the form:

### On Desktop:
1. Visit `https://operator-form.web.app`
2. Fill out all fields
3. Select a video file (test with a 5+ minute video)
4. Submit and watch the upload progress
5. Verify success message appears

### On Mobile (Critical!):
1. Visit `https://operator-form.web.app` on your phone
2. Test video recording directly from the form
3. Test selecting an existing video from gallery
4. Submit and verify upload works on mobile data

### Verify Data Storage:
```bash
# Check Firestore for application record
gcloud firestore documents list applications

# Check Storage for video file
gsutil ls gs://operator-form.appspot.com/submissions/
```

Or use Firebase Console:
- Firestore: https://console.firebase.google.com/project/operator-form/firestore
- Storage: https://console.firebase.google.com/project/operator-form/storage

---

## 🌍 Performance Expectations

With `europe-west3` (Frankfurt) region:

| Location | Upload Speed (500MB) | Estimated Time |
|----------|---------------------|----------------|
| **India** | ~8-12 minutes | Acceptable |
| **South Africa** | ~7-10 minutes | Good |
| **Europe** | ~3-5 minutes | Excellent |

Both target locations get reasonable upload speeds.

---

## 🐛 Troubleshooting

### Issue: "reCAPTCHA verification failed"
**Solution**: Make sure you added `operator-form.web.app` to your reCAPTCHA domains (see step above).

### Issue: "CORS error" in browser console
**Solution**: Run the CORS configuration command:
```bash
gsutil cors set cors.json gs://operator-form.appspot.com
```

### Issue: "Permission denied" errors
**Solution**: Make sure you're logged in to the right GCP project:
```bash
gcloud config set project operator-form
firebase use operator-form
```

### Issue: Function deployment fails
**Solution**: Check that all APIs are enabled:
```bash
gcloud services list --enabled
```

### View Function Logs:
```bash
firebase functions:log
```

Or in GCP Console:
- https://console.cloud.google.com/logs/query?project=operator-form

---

## 📊 Monitoring After Launch

### View Applications:
```bash
gcloud firestore documents list applications --format=json | jq
```

### View Videos:
```bash
gsutil ls -lh gs://operator-form.appspot.com/submissions/
```

### Check Upload Performance:
Applications in Firestore include `videoSizeBytes` and `submittedAt` fields.
You can analyze upload times and dropout rates.

---

## 💰 Cost Tracking

Monitor costs at:
https://console.cloud.google.com/billing?project=operator-form

Expected cost for 200 applications: **~$3/month**

---

## 🔐 Security Notes

✅ **What's Secure:**
- reCAPTCHA prevents spam bots
- Signed URLs expire in 30 minutes
- No direct client access to Firestore/Storage
- All validation happens on backend
- Secrets stored in .env (not in git)

✅ **What's in Version Control:**
- Public keys (reCAPTCHA site key) ✓
- Configuration files ✓
- Function code ✓

❌ **What's NOT in Version Control:**
- Secret keys (.env file) ✗
- Service account keys ✗

---

## 🎯 Next Steps After Deployment

1. **Test from both India and South Africa** - Get real upload time data
2. **Monitor first 50 submissions** - Check for issues or dropout
3. **Collect feedback** - Are upload times acceptable?
4. **Consider optimization** - If needed, implement dual-region setup later

---

## 📞 Need Help?

- **Firebase Docs**: https://firebase.google.com/docs
- **Function Logs**: `firebase functions:log`
- **Check this file**: `README.md` (full documentation)
- **Deployment Checklist**: `docs/DEPLOYMENT_CHECKLIST.md`

---

## 🚀 Ready? Deploy Now!

```bash
# One command to deploy everything:
firebase deploy

# Or deploy step-by-step:
firebase deploy --only firestore    # Deploy Firestore rules first
firebase deploy --only storage      # Deploy Storage rules
firebase deploy --only functions    # Deploy backend functions
firebase deploy --only hosting      # Deploy frontend
```

**Good luck! 🎉**
