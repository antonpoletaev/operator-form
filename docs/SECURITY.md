# Security Guidelines

## 🔒 Secrets Management

This repository is designed to be safely forked and shared publicly. Follow these guidelines to keep your deployment secure.

---

## ✅ What's Safe to Commit (Already in Repo)

These values are **public by design** and safe to share:

| Item | Value | Safe? | Why |
|------|-------|-------|-----|
| **reCAPTCHA Site Key** | `6LeJ2UosAAAAAOguH06PLvf7rYgbpMxKJVPKok0n` | ✅ Yes | Public key, designed to be visible in HTML |
| **Project ID** | `operator-form` | ✅ Yes | Public, visible in URLs |
| **Domain Names** | `operator-form.web.app` | ✅ Yes | Public, users need this to access the site |
| **Function URLs** | `europe-west3-operator-form.cloudfunctions.net/...` | ✅ Yes | Public endpoints |
| **Region** | `europe-west3` | ✅ Yes | Configuration choice, not sensitive |
| **All code** | JavaScript, HTML, CSS | ✅ Yes | Open source safe |

---

## 🚨 What Must NEVER Be Committed

These secrets must be kept in `.env` files (which are gitignored):

| Secret | Where It Lives | Danger Level |
|--------|----------------|--------------|
| **reCAPTCHA Secret Key** | `functions/.env` | 🔴 HIGH |
| **Service Account Keys** | Local only, never commit | 🔴 CRITICAL |
| **API Keys** | `functions/.env` | 🔴 HIGH |
| **Database Credentials** | Environment variables | 🔴 HIGH |

---

## 📋 Setup for New Developers

### 1. Clone the Repository

```bash
git clone <repo-url>
cd operator-form
```

### 2. Create Your Own reCAPTCHA Keys

**Why**: Don't reuse someone else's keys - create your own free keys.

**Steps**:
1. Go to: https://www.google.com/recaptcha/admin
2. Click "+" to create a new site
3. Configure:
   - **Label**: Your project name
   - **reCAPTCHA type**: Challenge (v2) → "I'm not a robot" Checkbox
   - **Domains**: `localhost`, `your-project.web.app`
4. Get your keys:
   - **Site Key** (public): Update in `config.js` and `public/index.html`
   - **Secret Key** (private): Put in `functions/.env`

### 3. Create Environment File

```bash
# Copy the example file
cp functions/.env.example functions/.env

# Edit with your values
nano functions/.env
```

Your `functions/.env` should look like:
```bash
RECAPTCHA_SECRET_KEY=your_secret_key_here
ALLOWED_ORIGINS=http://localhost:5000,https://your-project.web.app
GCP_PROJECT_ID=your-project-id
STORAGE_BUCKET=your-project-id.appspot.com
```

### 4. Update Config Files

**Files to update with your project details:**
- `.firebaserc` → Your project ID
- `config.js` → Your project ID, region, reCAPTCHA site key
- `public/config.js` → Your function URLs, reCAPTCHA site key
- `public/index.html` → Your reCAPTCHA site key (line 12)

---

## 🔐 What's Protected by .gitignore

The following files are automatically excluded from git:

```
functions/.env          ← Your secrets live here
functions/node_modules/ ← Dependencies
.firebase/              ← Firebase config
*.log                   ← Log files
cors.json               ← CORS config (has domain info)
```

**Never remove these from .gitignore!**

---

## ✅ Checklist Before Making Repo Public

Before forking or making this repo public, verify:

- [ ] No `.env` files are committed
- [ ] No service account JSON keys in repo
- [ ] `functions/.env` is in `.gitignore`
- [ ] Secret keys are removed from `config.js`
- [ ] Only site keys (public) are in code
- [ ] No hardcoded passwords or API keys
- [ ] Run: `git log --all -p | grep -i "secret"` to check history

---

## 🔄 Rotating Secrets (If Exposed)

If you accidentally commit a secret, follow these steps:

### 1. Rotate the reCAPTCHA Secret Key

1. Go to: https://www.google.com/recaptcha/admin
2. Click on your site
3. Click "Settings" (gear icon)
4. Under "reCAPTCHA keys" → Click "Regenerate key"
5. Update `functions/.env` with new secret key
6. Redeploy: `firebase deploy --only functions`

### 2. Clean Git History (Advanced)

**Warning**: This rewrites history and requires force push.

```bash
# Remove sensitive file from all commits
git filter-branch --force --index-filter \
  "git rm --cached --ignore-unmatch functions/.env" \
  --prune-empty --tag-name-filter cat -- --all

# Force push (coordinate with team first!)
git push origin --force --all
```

**Easier option**: Delete the repo and create a new one with cleaned code.

---

## 🎯 Best Practices

### For Original Repo Owner:
1. ✅ Keep secrets in `.env` (gitignored)
2. ✅ Use `.env.example` as template
3. ✅ Document which values need to be changed
4. ✅ Never commit service account keys
5. ✅ Rotate keys if accidentally exposed

### For External Deployments:
1. ✅ Create your own GCP project
2. ✅ Generate your own reCAPTCHA keys
3. ✅ Use `.env.example` to create `.env`
4. ✅ Never commit your `.env` file
5. ✅ Test locally before deploying

### For Both:
1. ✅ Review code before committing
2. ✅ Use `git status` to check what's being committed
3. ✅ Enable branch protection on main branch
4. ✅ Use pull requests for code review

---

## 📚 Additional Resources

- **reCAPTCHA Admin**: https://www.google.com/recaptcha/admin
- **Firebase Security Rules**: https://firebase.google.com/docs/rules
- **Environment Variables**: See `functions/.env.example`
- **.gitignore Guide**: https://git-scm.com/docs/gitignore

---

## 🆘 Emergency: Secret Exposed in Public Repo

If you find a secret in the public repo:

1. **Immediately rotate the secret** (regenerate reCAPTCHA key)
2. **Notify your team**
3. **Remove from git history** (see "Rotating Secrets" above)
4. **Monitor for suspicious activity** in GCP logs
5. **Consider creating a new GCP project** if service account keys were exposed

---

## ✅ Current Status

**This repo is safe to fork publicly** ✓

All secrets have been removed from version control. Each developer must:
1. Create their own `.env` file from `.env.example`
2. Generate their own reCAPTCHA keys
3. Configure their own GCP project

No sensitive credentials are stored in the repository.

---

*Last security audit: January 17, 2026*
