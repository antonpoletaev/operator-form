# Deployment Checklist

Use this checklist to track your deployment progress.

## Pre-Deployment Configuration

### ☐ 1. GCP Project Information

- [ ] **Project ID**: `_____________________`
- [ ] **Region**: `asia-south1` (recommended for India)
- [ ] **Billing enabled**: Yes/No

### ☐ 2. reCAPTCHA v3 Setup

Visit: https://www.google.com/recaptcha/admin

- [ ] Created reCAPTCHA v3 site
- [ ] **Site Key**: `_____________________`
- [ ] **Secret Key**: `_____________________`
- [ ] Added domains:
  - [ ] `localhost` (for testing)
  - [ ] `your-project.web.app`
  - [ ] `your-project.firebaseapp.com`

### ☐ 3. Files to Update

#### `.firebaserc`
```json
{
  "projects": {
    "default": "YOUR_PROJECT_ID"  ← Update this
  }
}
```

#### `config.js`
```javascript
projectId: 'YOUR_PROJECT_ID',  ← Update this
storageBucket: 'YOUR_PROJECT_ID.appspot.com',  ← Update this
```

#### `public/config.js`
```javascript
functions: {
  generateUploadUrl: 'https://asia-south1-YOUR_PROJECT_ID.cloudfunctions.net/generateUploadUrl',  ← Update after deploy
  submitApplication: 'https://asia-south1-YOUR_PROJECT_ID.cloudfunctions.net/submitApplication',  ← Update after deploy
},
recaptchaSiteKey: 'YOUR_RECAPTCHA_SITE_KEY',  ← Update this
```

#### `public/index.html` (line 11)
```html
<script src="https://www.google.com/recaptcha/api.js?render=YOUR_RECAPTCHA_SITE_KEY"></script>
← Update this
```

#### `functions/.env` (create from `.env.example`)
```bash
RECAPTCHA_SECRET_KEY=your_secret_key_here  ← Add this
ALLOWED_ORIGINS=http://localhost:5000,https://YOUR_PROJECT_ID.web.app  ← Update this
GCP_PROJECT_ID=YOUR_PROJECT_ID  ← Update this
STORAGE_BUCKET=YOUR_PROJECT_ID.appspot.com  ← Update this
```

## Deployment Steps

### ☐ 4. Enable GCP APIs

```bash
gcloud services enable \
  cloudfunctions.googleapis.com \
  cloudbuild.googleapis.com \
  firestore.googleapis.com \
  storage.googleapis.com
```

- [ ] APIs enabled successfully

### ☐ 5. Firebase Login

```bash
firebase login
```

- [ ] Logged in successfully
- [ ] Correct account selected

### ☐ 6. Install Dependencies

```bash
cd functions
npm install
cd ..
```

- [ ] Dependencies installed without errors

### ☐ 7. Create Firestore Database

```bash
gcloud firestore databases create --region=asia-south1
```

- [ ] Database created successfully
- [ ] Region: `asia-south1`

### ☐ 8. First Deployment

```bash
firebase deploy
```

- [ ] Hosting deployed successfully
- [ ] Functions deployed successfully
- [ ] Firestore rules deployed
- [ ] Storage rules deployed

**Note your function URLs:**

- Generate Upload URL: `_____________________`
- Submit Application: `_____________________`

### ☐ 9. Update Function URLs

Update `public/config.js` with the URLs from step 8.

Then redeploy hosting:
```bash
firebase deploy --only hosting
```

- [ ] Function URLs updated
- [ ] Hosting redeployed

### ☐ 10. Configure CORS

Create `cors.json`:
```json
[
  {
    "origin": ["https://YOUR_PROJECT_ID.web.app"],
    "method": ["PUT", "GET"],
    "responseHeader": ["Content-Type"],
    "maxAgeSeconds": 3600
  }
]
```

Apply:
```bash
gsutil cors set cors.json gs://YOUR_PROJECT_ID.appspot.com
```

- [ ] CORS file created
- [ ] CORS applied to bucket

## Post-Deployment Testing

### ☐ 11. Desktop Testing

Visit: `https://YOUR_PROJECT_ID.web.app`

- [ ] Form loads without errors (check browser console)
- [ ] All form fields visible
- [ ] Video upload button visible
- [ ] Can select video file
- [ ] Can submit test application
- [ ] Upload progress shows
- [ ] Success message displays

### ☐ 12. Mobile Testing

Visit on mobile phone: `https://YOUR_PROJECT_ID.web.app`

- [ ] Form displays correctly (responsive)
- [ ] Touch targets are large enough
- [ ] Video picker shows camera option
- [ ] Can record video directly
- [ ] Can select from gallery
- [ ] Upload works on cellular data
- [ ] Upload progress shows
- [ ] Success message displays

### ☐ 13. Data Verification

Firebase Console: https://console.firebase.google.com

**Firestore:**
- [ ] Application record created in `applications` collection
- [ ] All fields populated correctly
- [ ] Status is "pending"

**Cloud Storage:**
- [ ] Video file exists in `submissions/` folder
- [ ] File name matches pattern: `timestamp_id_filename.mp4`
- [ ] File size is correct

### ☐ 14. Error Handling Tests

- [ ] Form validation works (try submitting without filling fields)
- [ ] Video size validation works (try uploading >2GB file)
- [ ] Short video rejected (try <5 minute video)
- [ ] Error messages display clearly
- [ ] Retry works after network failure

## Production Readiness

### ☐ 15. Security Checklist

- [ ] Firestore rules deny direct client access
- [ ] Storage rules deny direct client access
- [ ] reCAPTCHA configured and working
- [ ] CORS restricted to your domain
- [ ] Function environment variables set
- [ ] No secrets in frontend code

### ☐ 16. Monitoring Setup

- [ ] Function logs accessible: `firebase functions:log`
- [ ] GCP Console access configured
- [ ] Firestore console bookmarked
- [ ] Storage console bookmarked

### ☐ 17. Documentation

- [ ] Deployment URLs documented
- [ ] Admin access documented
- [ ] Support contact defined

## Go Live!

### ☐ 18. Final Steps

- [ ] Share form URL with stakeholders
- [ ] Monitor first real submissions
- [ ] Test with actual target audience
- [ ] Verify cost tracking in GCP Billing

---

## Quick Reference

**Form URL**: `https://YOUR_PROJECT_ID.web.app`

**Function URLs**:
- Generate Upload: `https://asia-south1-YOUR_PROJECT_ID.cloudfunctions.net/generateUploadUrl`
- Submit Application: `https://asia-south1-YOUR_PROJECT_ID.cloudfunctions.net/submitApplication`

**Console URLs**:
- Firebase Console: https://console.firebase.google.com
- GCP Console: https://console.cloud.google.com
- Firestore: https://console.firebase.google.com/project/YOUR_PROJECT_ID/firestore
- Storage: https://console.firebase.google.com/project/YOUR_PROJECT_ID/storage

**Support Commands**:
```bash
firebase functions:log              # View function logs
firebase deploy --only hosting      # Redeploy frontend
firebase deploy --only functions    # Redeploy backend
gsutil ls gs://BUCKET/submissions/  # List uploaded videos
```

---

## Troubleshooting

If something doesn't work:

1. **Check browser console** for frontend errors
2. **Check function logs**: `firebase functions:log`
3. **Verify CORS**: `gsutil cors get gs://BUCKET`
4. **Test locally**: `firebase emulators:start`
5. **Review [README.md](README.md)** troubleshooting section

---

**Date Deployed**: `___________`

**Deployed By**: `___________`

**Version**: v1.0.0
