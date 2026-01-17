# Deployment Notes - Production Ready

**Status**: ✅ Successfully Deployed and Running

**Live URL**: https://operator-form.web.app

---

## Critical Setup Requirements

### 1. Firebase Blaze Plan (Required)
- Cloud Functions require the Blaze (pay-as-you-go) plan
- Upgrade at: https://console.firebase.google.com/project/operator-form/usage/details

### 2. GCP IAM Permissions (Required for Cloud Functions 2nd Gen)

The default service accounts need additional permissions. Run these commands:

```bash
# Get your project number
PROJECT_NUMBER=$(gcloud projects describe operator-form --format='value(projectNumber)')
# Result: 553947333844

# Grant permissions to Compute Engine service account
gcloud projects add-iam-policy-binding operator-form \
  --member="serviceAccount:${PROJECT_NUMBER}-compute@developer.gserviceaccount.com" \
  --role="roles/artifactregistry.reader"

gcloud projects add-iam-policy-binding operator-form \
  --member="serviceAccount:${PROJECT_NUMBER}-compute@developer.gserviceaccount.com" \
  --role="roles/cloudbuild.builds.builder"

gcloud projects add-iam-policy-binding operator-form \
  --member="serviceAccount:${PROJECT_NUMBER}-compute@developer.gserviceaccount.com" \
  --role="roles/storage.admin"

# Grant permissions to Cloud Build service account
gcloud projects add-iam-policy-binding operator-form \
  --member="serviceAccount:${PROJECT_NUMBER}@cloudbuild.gserviceaccount.com" \
  --role="roles/cloudbuild.builds.builder"

gcloud projects add-iam-policy-binding operator-form \
  --member="serviceAccount:${PROJECT_NUMBER}@cloudbuild.gserviceaccount.com" \
  --role="roles/logging.logWriter"

gcloud projects add-iam-policy-binding operator-form \
  --member="serviceAccount:${PROJECT_NUMBER}@cloudbuild.gserviceaccount.com" \
  --role="roles/storage.objectViewer"
```

**Why these are needed**: Cloud Functions 2nd Gen uses Cloud Build under the hood, which requires these permissions to build and deploy functions.

### 3. Code Linting Requirements

ESLint validation runs before deployment. All functions must have proper JSDoc comments:

```javascript
/**
 * Function description
 * @param {type} paramName - Description
 * @return {type} Description
 */
function myFunction(paramName) {
  // ...
}
```

---

## Deployment Commands

```bash
# 1. Install Firebase CLI (one-time)
npm install -g firebase-tools

# 2. Login to Firebase (one-time)
firebase login

# 3. Set active project (one-time)
firebase use operator-form

# 4. Install function dependencies (one-time, or when package.json changes)
cd functions && npm install && cd ..

# 5. Deploy everything
firebase deploy

# Or deploy specific components:
firebase deploy --only firestore   # Database rules
firebase deploy --only storage     # Storage rules
firebase deploy --only functions   # Backend functions
firebase deploy --only hosting     # Frontend
```

---

## Post-Deployment Configuration

### Configure CORS for Video Uploads

Create `cors.json`:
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

**Why**: This allows the frontend to upload videos directly to Cloud Storage via signed URLs.

---

## Live URLs

| Service | URL |
|---------|-----|
| **Application Form** | https://operator-form.web.app |
| **Firebase Console** | https://console.firebase.google.com/project/operator-form |
| **GCP Console** | https://console.cloud.google.com/home/dashboard?project=operator-form |
| **Firestore Database** | https://console.firebase.google.com/project/operator-form/firestore |
| **Cloud Storage** | https://console.firebase.google.com/project/operator-form/storage |

### Function Endpoints (Auto-generated)
- `generateUploadUrl`: Auto-assigned Cloud Run URL
- `submitApplication`: Auto-assigned Cloud Run URL

**Note**: Cloud Functions 2nd Gen use Cloud Run URLs which are auto-generated. The frontend uses the configured URLs in `public/config.js`.

---

## Configuration Files

### Environment Variables (functions/.env)
```bash
RECAPTCHA_SECRET_KEY=6LeJ2UosAAAAAA50cbhX910F2g_NUwi_CIyi2aG6
ALLOWED_ORIGINS=http://localhost:5000,http://localhost:3000,https://operator-form.web.app,https://operator-form.firebaseapp.com
GCP_PROJECT_ID=operator-form
STORAGE_BUCKET=operator-form.appspot.com
```

**Security**: The `.env` file is in `.gitignore` and not committed to version control.

### Project Configuration
- **Project ID**: `operator-form`
- **Project Number**: `553947333844`
- **Region**: `europe-west3` (Frankfurt)
- **Hosting Domain**: `operator-form.web.app`

---

## Testing the Deployment

### Quick Health Check

```bash
# Test hosting
curl https://operator-form.web.app

# Test function endpoint (should return 405 Method Not Allowed for GET)
curl https://europe-west3-operator-form.cloudfunctions.net/generateUploadUrl
```

### Full Application Test

1. **Desktop Test**:
   - Visit https://operator-form.web.app
   - Fill out all form fields
   - Upload a test video (minimum 5 minutes)
   - Verify upload progress shows
   - Check success message appears

2. **Mobile Test** (Critical!):
   - Visit site on mobile phone
   - Test video recording from camera
   - Test selecting existing video
   - Verify upload works on mobile data

3. **Verify Data Storage**:
   ```bash
   # Check Firestore for applications
   gcloud firestore documents list applications

   # Check Storage for videos
   gsutil ls gs://operator-form.appspot.com/submissions/
   ```

---

## Monitoring

### View Function Logs
```bash
firebase functions:log
```

Or in GCP Console:
https://console.cloud.google.com/logs/query?project=operator-form

### View Application Submissions

**Firestore Console**:
https://console.firebase.google.com/project/operator-form/firestore/data/applications

**Command line**:
```bash
gcloud firestore documents list applications --format=json | jq
```

### View Uploaded Videos

**Storage Console**:
https://console.firebase.google.com/project/operator-form/storage/operator-form.appspot.com/submissions

**Command line**:
```bash
gsutil ls -lh gs://operator-form.appspot.com/submissions/
```

---

## Cost Monitoring

**Billing Dashboard**:
https://console.cloud.google.com/billing?project=operator-form

**Expected costs** (for 200 applications/month):
- Cloud Storage: ~$2/month
- Cloud Functions: <$1/month
- Firestore: Free tier
- Hosting: Free tier
- **Total**: ~$3/month

---

## Troubleshooting

### Issue: Functions fail to deploy with permission errors

**Error**: "Could not build the function due to a missing permission on the build service account"

**Solution**: Add the IAM permissions listed in section 2 above. The critical ones are:
- `roles/cloudbuild.builds.builder` on Compute Engine SA
- `roles/storage.admin` on Compute Engine SA

### Issue: ESLint errors during deployment

**Error**: "functions predeploy error... ESLint found errors"

**Solution**: Ensure all functions have proper JSDoc comments with `@param` and `@return` annotations.

### Issue: CORS errors in browser

**Error**: "Access to fetch at '...' from origin '...' has been blocked by CORS policy"

**Solution**: Apply CORS configuration to storage bucket (see Post-Deployment Configuration above).

### Issue: reCAPTCHA fails on deployed site

**Solution**: Verify domains are added in reCAPTCHA admin console:
- Go to: https://www.google.com/recaptcha/admin
- Add: `operator-form.web.app` and `operator-form.firebaseapp.com`

---

## Maintenance

### Updating the Application

```bash
# Make code changes
# Then deploy:
firebase deploy

# Or deploy only what changed:
firebase deploy --only functions  # Backend only
firebase deploy --only hosting    # Frontend only
```

### Viewing Recent Applications

```bash
# Last 10 applications
gcloud firestore documents list applications \
  --order-by submittedAt DESC \
  --limit 10 \
  --format=json | jq
```

### Exporting Application Data

```bash
# Export all applications to JSON
gcloud firestore export gs://operator-form.appspot.com/exports/$(date +%Y%m%d)
```

---

## Security Checklist

- ✅ reCAPTCHA v3 enabled (spam prevention)
- ✅ Signed URLs with 30-minute expiry
- ✅ No direct client access to Firestore/Storage
- ✅ All validation on backend
- ✅ Secrets in .env (not in git)
- ✅ CORS restricted to known domains
- ✅ Storage rules deny direct writes
- ✅ Firestore rules deny direct writes

---

## Support Resources

- **Firebase Documentation**: https://firebase.google.com/docs
- **Cloud Functions Docs**: https://firebase.google.com/docs/functions
- **Project Console**: https://console.firebase.google.com/project/operator-form
- **Function Logs**: `firebase functions:log`

---

*Last updated: January 17, 2026*
*Deployment status: Production, running successfully*
