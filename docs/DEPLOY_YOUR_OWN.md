# Deploy Your Own Copy

Get this project running on your own GCP account in **15 minutes** (or locally in **5 minutes**).

---

## 🎯 Two Options

### Option 1: Local Development (5 min, $0, Recommended) ⭐

Run everything locally on your laptop - **no cloud deployment needed!**

### Option 2: Deploy to Your Own GCP (15 min, $0)

Deploy to your own Firebase/GCP project to test on real infrastructure.

---

## 🚀 Option 1: Local Development (Fastest!)

Perfect for development and testing. Everything runs on your laptop.

### Step 1: Install Prerequisites

```bash
# Install Node.js (if not installed)
# Download from: https://nodejs.org (use LTS version)

# Install Firebase CLI
npm install -g firebase-tools
```

### Step 2: Clone the Repository

```bash
git clone <repo-url>
cd operator-form
```

### Step 3: Install Dependencies

```bash
# Install function dependencies
cd functions
npm install
cd ..
```

### Step 4: Run Locally with Emulators

```bash
# Start Firebase emulators (hosting, functions, firestore, storage)
firebase emulators:start
```

**That's it!** 🎉

Visit **http://localhost:5000** to see the form.

### What You Get with Emulators:

- ✅ Form runs at `http://localhost:5000`
- ✅ Functions run locally (no cloud deployment)
- ✅ Firestore database runs locally
- ✅ Storage runs locally
- ✅ **100% free** - no cloud resources used
- ✅ Full development environment

### Making Changes:

1. Edit code (HTML, CSS, JavaScript)
2. Save files
3. Refresh browser
4. Test changes immediately

**No deployment needed!**

---

## 🌐 Option 2: Deploy to Your Own GCP

If you want to test on real cloud infrastructure or share a live URL.

### Step 1: Create Free GCP Account

1. Go to: https://cloud.google.com/free
2. Click "Get started for free"
3. Sign in with Google account
4. Get **$300 free credit** (valid for 90 days)
5. **No charges** without explicit upgrade to paid plan

### Step 2: Create Firebase Project

1. Go to: https://console.firebase.google.com
2. Click "Add project"
3. Choose a project ID (e.g., `my-operator-form-test`)
4. Disable Google Analytics (optional)
5. Click "Create project"

### Step 3: Get Your Own reCAPTCHA Keys

**Important**: Create your own keys - don't reuse someone else's!

1. Go to: https://www.google.com/recaptcha/admin
2. Click "+" to create a new site
3. Fill in:
   - **Label**: `operator-form-test` (or whatever you want)
   - **reCAPTCHA type**: Select **"Challenge (v2)"** → **"I'm not a robot" Checkbox**
   - **Domains**: Add:
     ```
     localhost
     your-project-id.web.app
     ```
     (Replace `your-project-id` with your actual Firebase project ID)
4. Click "Submit"
5. **Save both keys**:
   - **Site Key** (starts with `6Le...`) - you'll need this for frontend
   - **Secret Key** (starts with `6Le...`) - you'll need this for backend

### Step 4: Clone and Configure

```bash
# Clone the repo
git clone <repo-url>
cd operator-form

# Install dependencies
cd functions && npm install && cd ..
```

### Step 5: Update Configuration Files

You need to update **5 files** with your project details:

#### 5a. `.firebaserc`
```json
{
  "projects": {
    "default": "YOUR_PROJECT_ID"  ← Change this
  }
}
```

#### 5b. `config.js`
```javascript
projectId: 'YOUR_PROJECT_ID',  ← Change this
region: 'europe-west3',        ← Keep or change to your preferred region
storageBucket: 'YOUR_PROJECT_ID.appspot.com',  ← Change this

recaptcha: {
  siteKey: 'YOUR_SITE_KEY',    ← Your reCAPTCHA site key
  // Secret key goes in functions/.env
```

#### 5c. `public/config.js`
```javascript
functions: {
  generateUploadUrl: 'https://europe-west3-YOUR_PROJECT_ID.cloudfunctions.net/generateUploadUrl',  ← Change PROJECT_ID
  submitApplication: 'https://europe-west3-YOUR_PROJECT_ID.cloudfunctions.net/submitApplication',  ← Change PROJECT_ID
},
recaptchaSiteKey: 'YOUR_SITE_KEY',  ← Your reCAPTCHA site key
```

#### 5d. `public/index.html` (line 12)
```html
<script src="https://www.google.com/recaptcha/api.js?render=YOUR_SITE_KEY"></script>
← Change YOUR_SITE_KEY
```

#### 5e. `functions/.env` (create from template)
```bash
# Copy template
cp functions/.env.example functions/.env

# Edit the file
nano functions/.env  # or use any text editor
```

Fill in your values:
```bash
RECAPTCHA_SECRET_KEY=YOUR_SECRET_KEY  ← Your reCAPTCHA secret key
ALLOWED_ORIGINS=http://localhost:5000,https://YOUR_PROJECT_ID.web.app,https://YOUR_PROJECT_ID.firebaseapp.com
GCP_PROJECT_ID=YOUR_PROJECT_ID
STORAGE_BUCKET=YOUR_PROJECT_ID.appspot.com
```

### Step 6: Enable Required APIs

```bash
# Login to gcloud
gcloud auth login

# Set project
gcloud config set project YOUR_PROJECT_ID

# Enable APIs
gcloud services enable cloudfunctions.googleapis.com
gcloud services enable cloudbuild.googleapis.com
gcloud services enable firestore.googleapis.com
gcloud services enable storage.googleapis.com
```

### Step 7: Upgrade to Blaze Plan

Cloud Functions require the Blaze (pay-as-you-go) plan. **Don't worry** - you still have $300 free credit and the project will cost **$0** for testing/development.

1. Go to: https://console.firebase.google.com/project/YOUR_PROJECT_ID/usage/details
2. Click "Upgrade to Blaze"
3. Follow prompts (you won't be charged for small usage)

### Step 8: Deploy!

```bash
# Login to Firebase
firebase login

# Set active project
firebase use YOUR_PROJECT_ID

# Deploy everything
firebase deploy
```

This takes **3-5 minutes**. You'll see:

```
✔  Deploy complete!

Hosting URL: https://YOUR_PROJECT_ID.web.app
```

### Step 9: Configure CORS (For Video Uploads)

```bash
# Create CORS config
cat > cors.json << 'EOF'
[
  {
    "origin": ["https://YOUR_PROJECT_ID.web.app"],
    "method": ["PUT", "GET"],
    "responseHeader": ["Content-Type"],
    "maxAgeSeconds": 3600
  }
]
EOF

# Apply CORS (replace YOUR_PROJECT_ID)
gsutil cors set cors.json gs://YOUR_PROJECT_ID.appspot.com
```

### Step 10: Test!

Visit: `https://YOUR_PROJECT_ID.web.app`

Fill out the form and test video upload!

---

## 📝 Quick Setup Script (Advanced)

Want to automate the configuration? Here's a script:

```bash
#!/bin/bash

# Configuration
NEW_PROJECT_ID="your-project-id-here"
NEW_SITE_KEY="your-recaptcha-site-key-here"
NEW_SECRET_KEY="your-recaptcha-secret-key-here"
REGION="europe-west3"

# Update .firebaserc
sed -i "s/operator-form/$NEW_PROJECT_ID/g" .firebaserc

# Update config.js
sed -i "s/operator-form/$NEW_PROJECT_ID/g" config.js
sed -i "s/6LeJ2UosAAAAAOguH06PLvf7rYgbpMxKJVPKok0n/$NEW_SITE_KEY/g" config.js

# Update public/config.js
sed -i "s/operator-form/$NEW_PROJECT_ID/g" public/config.js
sed -i "s/6LeJ2UosAAAAAOguH06PLvf7rYgbpMxKJVPKok0n/$NEW_SITE_KEY/g" public/config.js

# Update public/index.html
sed -i "s/6LeJ2UosAAAAAOguH06PLvf7rYgbpMxKJVPKok0n/$NEW_SITE_KEY/g" public/index.html

# Create .env file
cat > functions/.env << EOF
RECAPTCHA_SECRET_KEY=$NEW_SECRET_KEY
ALLOWED_ORIGINS=http://localhost:5000,https://$NEW_PROJECT_ID.web.app,https://$NEW_PROJECT_ID.firebaseapp.com
GCP_PROJECT_ID=$NEW_PROJECT_ID
STORAGE_BUCKET=$NEW_PROJECT_ID.appspot.com
EOF

echo "✅ Configuration complete!"
echo "Next steps:"
echo "1. cd functions && npm install && cd .."
echo "2. firebase login"
echo "3. firebase use $NEW_PROJECT_ID"
echo "4. firebase deploy"
```

Save as `setup.sh`, make executable with `chmod +x setup.sh`, then run it.

---

## 🆘 Troubleshooting

### "Permission denied" errors during deployment

**Solution**: Make sure you've enabled all required APIs and upgraded to Blaze plan.

### "CORS error" in browser console

**Solution**: Run the CORS configuration command (Step 9 above).

### "reCAPTCHA verification failed"

**Solution**:
1. Check that you added your domain to reCAPTCHA admin
2. Verify site key matches in all files
3. Verify secret key is in `functions/.env`

### Functions fail to deploy

**Solution**: Add IAM permissions (see `docs/DEPLOYMENT_NOTES.md` for full details):

```bash
PROJECT_NUMBER=$(gcloud projects describe YOUR_PROJECT_ID --format='value(projectNumber)')

gcloud projects add-iam-policy-binding YOUR_PROJECT_ID \
  --member="serviceAccount:${PROJECT_NUMBER}-compute@developer.gserviceaccount.com" \
  --role="roles/cloudbuild.builds.builder"

gcloud projects add-iam-policy-binding YOUR_PROJECT_ID \
  --member="serviceAccount:${PROJECT_NUMBER}-compute@developer.gserviceaccount.com" \
  --role="roles/storage.admin"
```

### Emulators won't start

**Solution**: Make sure all dependencies are installed:
```bash
cd functions && npm install && cd ..
firebase setup:emulators:firestore
firebase setup:emulators:storage
```

---

## 💰 Cost

### Local Development (Option 1)
- **Cost**: $0
- **Uses**: Your laptop only

### Cloud Deployment (Option 2)
- **Cost for testing**: $0 (free tier + $300 credit)
- **Cost for 200 applications**: ~$3/month
- **Free tier includes**:
  - 2M function invocations/month
  - 5GB storage
  - 1GB Firestore
  - Unlimited hosting

**You won't be charged** for normal testing and development.

---

## ✅ Success Checklist

After setup, verify:

- [ ] Form loads at localhost:5000 (emulators) or your-project.web.app (deployed)
- [ ] All form fields work
- [ ] Video upload shows progress bar
- [ ] Video uploads successfully
- [ ] Application appears in Firestore
- [ ] Video appears in Cloud Storage
- [ ] Success message displays

---

## 📚 Next Steps

Once you're up and running:

1. **Read the code**: Start with `public/index.html` and `public/app.js`
2. **Make changes**: Try modifying the form or validation logic
3. **Test locally**: Use emulators to test changes quickly
4. **Deploy**: When ready, deploy to your test project
5. **Create PR**: Submit your changes back to the main repo

---

## 🔗 Helpful Links

- **Firebase Console**: https://console.firebase.google.com
- **GCP Console**: https://console.cloud.google.com
- **reCAPTCHA Admin**: https://www.google.com/recaptcha/admin
- **Firebase Docs**: https://firebase.google.com/docs
- **Project README**: See `README.md` for full documentation
- **Security Guide**: See `docs/SECURITY.md` for secrets management

---

## 🎓 Learning Resources

New to Firebase? Check out:
- [Firebase Web Quickstart](https://firebase.google.com/docs/web/setup)
- [Cloud Functions Docs](https://firebase.google.com/docs/functions)
- [Firestore Quickstart](https://firebase.google.com/docs/firestore/quickstart)

---

**Questions?** Check `docs/DEPLOYMENT_NOTES.md` for more detailed troubleshooting!

**Happy coding!** 🚀
