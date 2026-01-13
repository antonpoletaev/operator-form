/**
 * MicroAGI Operator Application Form
 * Frontend Logic
 */

// State
let selectedVideo = null;
let uploadedVideoPath = null;

// DOM Elements
const form = document.getElementById('applicationForm');
const videoInput = document.getElementById('video');
const fileInputWrapper = document.getElementById('fileInputWrapper');
const videoInfo = document.getElementById('videoInfo');
const progressContainer = document.getElementById('progressContainer');
const progressBar = document.getElementById('progressBar');
const progressPercent = document.getElementById('progressPercent');
const errorMessage = document.getElementById('errorMessage');
const submitBtn = document.getElementById('submitBtn');
const successMessage = document.getElementById('successMessage');

// Video Input Handler
videoInput.addEventListener('change', async (e) => {
  const file = e.target.files[0];
  if (!file) return;

  // Validate file size
  if (file.size > CONFIG.video.maxSizeBytes) {
    showError(`Video file is too large. Maximum size is ${formatBytes(CONFIG.video.maxSizeBytes)}.`);
    videoInput.value = '';
    return;
  }

  // Validate file type
  if (!file.type.startsWith('video/')) {
    showError('Please select a valid video file.');
    videoInput.value = '';
    return;
  }

  selectedVideo = file;
  fileInputWrapper.classList.add('file-selected');
  videoInfo.classList.remove('hidden');
  videoInfo.innerHTML = `
    <div class="flex items-center gap-2">
      <svg class="w-5 h-5 text-green-500" fill="currentColor" viewBox="0 0 20 20">
        <path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clip-rule="evenodd"></path>
      </svg>
      <span><strong>${file.name}</strong> (${formatBytes(file.size)})</span>
    </div>
  `;

  // Try to get video duration
  try {
    const duration = await getVideoDuration(file);
    const durationMinutes = Math.floor(duration / 60);
    const durationSeconds = Math.floor(duration % 60);

    videoInfo.innerHTML += `<p class="mt-1 text-gray-500">Duration: ${durationMinutes}m ${durationSeconds}s</p>`;

    // Validate duration
    if (duration < CONFIG.video.minDurationSeconds) {
      showError(`Video must be at least ${CONFIG.video.minDurationSeconds / 60} minutes long. Your video is only ${durationMinutes}m ${durationSeconds}s.`);
      videoInput.value = '';
      selectedVideo = null;
      fileInputWrapper.classList.remove('file-selected');
      videoInfo.classList.add('hidden');
    } else if (duration > CONFIG.video.maxDurationSeconds) {
      showError(`Video must be less than ${CONFIG.video.maxDurationSeconds / 60} minutes long.`);
      videoInput.value = '';
      selectedVideo = null;
      fileInputWrapper.classList.remove('file-selected');
      videoInfo.classList.add('hidden');
    } else {
      hideError();
    }
  } catch (error) {
    console.warn('Could not determine video duration:', error);
    // Allow submission even if duration check fails (will be validated on backend)
  }
});

// Form Submit Handler
form.addEventListener('submit', async (e) => {
  e.preventDefault();

  if (!selectedVideo) {
    showError('Please select a video file.');
    return;
  }

  try {
    // Disable form
    setFormEnabled(false);
    hideError();

    // Step 1: Get reCAPTCHA token
    const recaptchaToken = await getRecaptchaToken();

    // Step 2: Upload video to Cloud Storage
    showProgress();
    const videoPath = await uploadVideo(selectedVideo, recaptchaToken);

    // Step 3: Submit application metadata
    const formData = new FormData(form);
    await submitApplication(formData, videoPath, recaptchaToken);

    // Step 4: Show success
    hideProgress();
    showSuccess();

  } catch (error) {
    console.error('Submission error:', error);
    showError(error.message || 'An error occurred. Please try again.');
    setFormEnabled(true);
    hideProgress();
  }
});

/**
 * Get reCAPTCHA token
 */
async function getRecaptchaToken() {
  try {
    return await grecaptcha.execute(CONFIG.recaptchaSiteKey, { action: 'submit' });
  } catch (error) {
    console.error('reCAPTCHA error:', error);
    throw new Error('Security verification failed. Please refresh the page and try again.');
  }
}

/**
 * Upload video to Cloud Storage via signed URL
 */
async function uploadVideo(file, recaptchaToken) {
  // Get signed upload URL from Cloud Function
  const response = await fetch(CONFIG.functions.generateUploadUrl, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      filename: file.name,
      contentType: file.type,
      recaptchaToken,
    }),
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.message || 'Failed to generate upload URL');
  }

  const { uploadUrl, objectPath } = await response.json();

  // Upload video directly to Cloud Storage
  const uploadResponse = await uploadWithProgress(uploadUrl, file);

  if (!uploadResponse.ok) {
    throw new Error('Video upload failed. Please check your connection and try again.');
  }

  return objectPath;
}

/**
 * Upload file with progress tracking
 */
function uploadWithProgress(url, file) {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();

    // Progress handler
    xhr.upload.addEventListener('progress', (e) => {
      if (e.lengthComputable) {
        const percentComplete = Math.round((e.loaded / e.total) * 100);
        updateProgress(percentComplete);
      }
    });

    // Success handler
    xhr.addEventListener('load', () => {
      if (xhr.status >= 200 && xhr.status < 300) {
        resolve({ ok: true });
      } else {
        reject(new Error(`Upload failed with status ${xhr.status}`));
      }
    });

    // Error handler
    xhr.addEventListener('error', () => {
      reject(new Error('Network error during upload. Please check your connection and try again.'));
    });

    // Abort handler
    xhr.addEventListener('abort', () => {
      reject(new Error('Upload was cancelled.'));
    });

    // Send request
    xhr.open('PUT', url);
    xhr.setRequestHeader('Content-Type', file.type);
    xhr.send(file);
  });
}

/**
 * Submit application metadata to Firestore
 */
async function submitApplication(formData, videoPath, recaptchaToken) {
  const data = {
    fullName: formData.get('fullName'),
    email: formData.get('email'),
    phone: formData.get('phone'),
    country: formData.get('country'),
    city: formData.get('city'),
    occupation: formData.get('occupation'),
    videoPath,
    submittedAt: new Date().toISOString(),
    recaptchaToken,
  };

  const response = await fetch(CONFIG.functions.submitApplication, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(data),
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.message || 'Failed to submit application');
  }

  return await response.json();
}

/**
 * Get video duration
 */
function getVideoDuration(file) {
  return new Promise((resolve, reject) => {
    const video = document.createElement('video');
    video.preload = 'metadata';

    video.onloadedmetadata = function() {
      window.URL.revokeObjectURL(video.src);
      resolve(video.duration);
    };

    video.onerror = function() {
      reject(new Error('Failed to load video metadata'));
    };

    video.src = URL.createObjectURL(file);
  });
}

/**
 * UI Helper Functions
 */

function showProgress() {
  progressContainer.classList.remove('hidden');
  updateProgress(0);
}

function hideProgress() {
  progressContainer.classList.add('hidden');
}

function updateProgress(percent) {
  progressBar.style.width = `${percent}%`;
  progressPercent.textContent = `${percent}%`;
}

function showError(message) {
  errorMessage.textContent = message;
  errorMessage.classList.remove('hidden');
  errorMessage.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

function hideError() {
  errorMessage.classList.add('hidden');
}

function setFormEnabled(enabled) {
  submitBtn.disabled = !enabled;
  const inputs = form.querySelectorAll('input');
  inputs.forEach(input => input.disabled = !enabled);

  if (!enabled) {
    submitBtn.innerHTML = '<div class="spinner inline-block mr-2"></div> Submitting...';
  } else {
    submitBtn.innerHTML = 'Submit Application';
  }
}

function showSuccess() {
  form.classList.add('hidden');
  successMessage.classList.remove('hidden');
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function formatBytes(bytes) {
  if (bytes === 0) return '0 Bytes';
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return Math.round((bytes / Math.pow(k, i)) * 100) / 100 + ' ' + sizes[i];
}

// Initialize reCAPTCHA when page loads
window.addEventListener('load', () => {
  if (typeof grecaptcha !== 'undefined') {
    grecaptcha.ready(() => {
      console.log('reCAPTCHA ready');
    });
  }
});
