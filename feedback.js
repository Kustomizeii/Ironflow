/*************************************************************************
 * 15B. FEEDBACK EMAIL & PHOTO ATTACHMENT (GITHUB PAGES / STATIC READY)
 *************************************************************************/
const FEEDBACK_EMAIL = 'kustomize93@gmail.com';
const FEEDBACK_CATEGORIES = ['Bug Report', 'Feature Idea', 'Exercise Request', 'General'];
let feedbackCategory = 'Bug Report';
let feedbackPhotoFile = null;
let feedbackPhotoPreviewUrl = '';

function getFeedbackDiagnostics() {
  return [
    `App: IronFlow v${state.schemaVersion || 6}`,
    `Tab: ${currentTab}`,
    `Unit: ${state.settings.unit} | Theme: ${state.settings.theme}`,
    `Routines: ${state.routines.length} | Workouts: ${state.history.length} | Exercises: ${state.exercises.length}`,
    `Screen: ${window.innerWidth}x${window.innerHeight}`,
    `Origin: ${window.location.origin || 'local'}`,
    `Platform: ${navigator.userAgent}`
  ].join(' | ');
}

function openFeedbackModal() {
  feedbackCategory = 'Bug Report';
  clearFeedbackPhoto(true);
  openModal(`
    <div class="p-5 overflow-y-auto">
      <div class="flex items-start justify-between gap-2 mb-3">
        <div>
          <h3 class="text-lg font-black">Send Feedback</h3>
          <p class="text-xs text-muted">Emails directly to ${escHtml(FEEDBACK_EMAIL)} with optional photo attachment</p>
        </div>
        <button type="button" onclick="closeModal()" class="p-1.5 rounded-lg surface-elevated text-muted">✕</button>
      </div>

      <div class="flex flex-wrap gap-1.5 mb-3" id="fb-cat-pills">
        ${FEEDBACK_CATEGORIES.map(cat => `
          <button type="button" data-cat="${escHtml(cat)}" onclick="selectFeedbackCategory('${escJs(cat)}')" class="px-3 py-1.5 rounded-xl text-xs font-extrabold transition ${cat === feedbackCategory ? 'bg-emerald-500 text-slate-950' : 'surface-elevated text-muted hover:text-emerald-400'}">${escHtml(cat)}</button>
        `).join('')}
      </div>

      <form id="feedback-form" method="POST" action="https://formsubmit.co/${FEEDBACK_EMAIL}" enctype="multipart/form-data" onsubmit="return handleFeedbackSubmit(event)" class="space-y-3">
        <input type="hidden" id="fb-subject" name="_subject" value="[IronFlow Feedback] Bug Report"/>
        <input type="hidden" id="fb-category" name="category" value="Bug Report"/>
        <input type="hidden" name="_template" value="table"/>
        <input type="hidden" name="_captcha" value="false"/>
        <input type="text" name="_honey" style="display:none" tabindex="-1" autocomplete="off"/>
        <input type="hidden" id="fb-app-info" name="app_info" value=""/>

        <div>
          <label for="fb-message" class="text-[11px] font-bold uppercase text-muted block mb-1">Your Message *</label>
          <textarea id="fb-message" name="message" rows="4" required placeholder="Tell me what happened, what feature you'd like, or which exercise to add..." class="w-full p-3 rounded-xl surface-elevated text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"></textarea>
        </div>

        <div>
          <label for="fb-reply-email" class="text-[11px] font-bold uppercase text-muted block mb-1">Your Email (optional — if you want a reply)</label>
          <input id="fb-reply-email" name="email" type="email" placeholder="you@example.com" class="w-full p-2.5 rounded-xl surface-elevated text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-emerald-500"/>
        </div>

        <div>
          <label class="text-[11px] font-bold uppercase text-muted block mb-1">Attach Photo / Screenshot (optional)</label>
          <input id="fb-photo" type="file" name="attachment" accept="image/*" onchange="handleFeedbackPhotoChange(event)" class="hidden"/>
          <label id="fb-photo-drop" for="fb-photo" class="flex items-center justify-center gap-2 w-full py-3 px-3 rounded-xl surface-elevated border-2 border-dashed border-white/15 hover:border-emerald-500/50 cursor-pointer text-xs font-bold text-muted hover:text-emerald-400 transition">
            <svg class="w-4 h-4 shrink-0" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><path d="M21 15l-5-5L5 21"/></svg>
            <span>Tap to attach a photo or screenshot</span>
          </label>
          <div id="fb-photo-preview-wrap" class="hidden mt-2 p-2.5 rounded-xl surface-elevated flex items-center gap-3">
            <img id="fb-photo-thumb" src="" alt="Attached photo preview" class="w-14 h-14 rounded-lg object-cover shrink-0 border border-white/10"/>
            <div class="min-w-0 flex-1">
              <div id="fb-photo-name" class="text-xs font-extrabold truncate"></div>
              <div id="fb-photo-size" class="text-[10px] text-emerald-400 font-semibold mt-0.5"></div>
            </div>
            <button type="button" onclick="clearFeedbackPhoto()" class="px-2.5 py-1.5 rounded-lg bg-rose-500/15 text-rose-400 text-xs font-bold shrink-0">Remove</button>
          </div>
        </div>

        <label class="flex items-center gap-2 text-xs text-muted cursor-pointer pt-0.5">
          <input id="fb-include-info" type="checkbox" checked class="accent-emerald-500 w-4 h-4 shrink-0"/>
          <span>Include app &amp; device info (helps troubleshoot bugs)</span>
        </label>

        <div id="fb-status-banner" class="hidden p-3 rounded-xl text-xs font-semibold leading-relaxed"></div>

        <div class="flex gap-2 pt-1">
          <button type="button" onclick="shareFeedbackFallback()" class="px-3.5 py-3 rounded-xl surface-elevated font-bold text-xs text-cyan-400 shrink-0">Share / Mail App</button>
          <button id="fb-submit-btn" type="submit" class="flex-1 py-3 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-extrabold text-sm shadow-lg shadow-emerald-500/20 transition">Send Feedback</button>
        </div>
      </form>
    </div>
  `);
}

function selectFeedbackCategory(cat) {
  feedbackCategory = cat;
  const subj = document.getElementById('fb-subject');
  const catEl = document.getElementById('fb-category');
  if (subj) subj.value = `[IronFlow Feedback] ${cat}`;
  if (catEl) catEl.value = cat;
  document.querySelectorAll('#fb-cat-pills button').forEach(btn => {
    const active = btn.dataset.cat === cat;
    btn.className = `px-3 py-1.5 rounded-xl text-xs font-extrabold transition ${active ? 'bg-emerald-500 text-slate-950' : 'surface-elevated text-muted hover:text-emerald-400'}`;
  });
}

function setFeedbackStatus(type, html) {
  const el = document.getElementById('fb-status-banner');
  if (!el) return;
  const styles = type === 'error'
    ? 'bg-rose-500/15 border border-rose-500/35 text-rose-300'
    : type === 'info'
    ? 'bg-cyan-500/15 border border-cyan-500/35 text-cyan-200'
    : 'bg-emerald-500/15 border border-emerald-500/35 text-emerald-300';
  el.className = `p-3 rounded-xl text-xs font-semibold leading-relaxed ${styles}`;
  el.innerHTML = html;
}

function clearFeedbackPhoto(silent = false) {
  if (feedbackPhotoPreviewUrl) {
    try { URL.revokeObjectURL(feedbackPhotoPreviewUrl); } catch (e) {}
  }
  feedbackPhotoFile = null;
  feedbackPhotoPreviewUrl = '';
  if (silent) return;
  const input = document.getElementById('fb-photo');
  if (input) input.value = '';
  const wrap = document.getElementById('fb-photo-preview-wrap');
  const drop = document.getElementById('fb-photo-drop');
  if (wrap) wrap.classList.add('hidden');
  if (drop) drop.classList.remove('hidden');
}

function formatFileBytes(bytes) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function compressFeedbackImage(file, maxDim = 1600, quality = 0.8) {
  return new Promise((resolve) => {
    const reader = new FileReader();
    reader.onload = (ev) => {
      const img = new Image();
      img.onload = () => {
        let w = img.width, h = img.height;
        if (w > maxDim || h > maxDim) {
          if (w > h) { h = Math.round(h * (maxDim / w)); w = maxDim; }
          else { w = Math.round(w * (maxDim / h)); h = maxDim; }
        }
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        canvas.getContext('2d').drawImage(img, 0, 0, w, h);
        canvas.toBlob((blob) => {
          if (!blob) { resolve(file); return; }
          const baseName = file.name.replace(/\.[^.]+$/, '') || 'screenshot';
          resolve(new File([blob], `${baseName}.jpg`, { type: 'image/jpeg', lastModified: Date.now() }));
        }, 'image/jpeg', quality);
      };
      img.onerror = () => resolve(file);
      img.src = ev.target.result;
    };
    reader.onerror = () => resolve(file);
    reader.readAsDataURL(file);
  });
}

async function handleFeedbackPhotoChange(event) {
  const input = event.target;
  const rawFile = input.files && input.files[0];
  if (!rawFile) return;
  if (!rawFile.type.startsWith('image/')) {
    showToast('Please select an image file (PNG, JPG, WebP)', 'red');
    input.value = '';
    return;
  }

  let finalFile = rawFile;
  let resizedNote = '';
  if (rawFile.size > 2 * 1024 * 1024) {
    finalFile = await compressFeedbackImage(rawFile);
    if (finalFile !== rawFile && typeof DataTransfer !== 'undefined') {
      try {
        const dt = new DataTransfer();
        dt.items.add(finalFile);
        input.files = dt.files;
        resizedNote = ' · optimized';
      } catch (e) {
        finalFile = rawFile;
      }
    }
  }

  if (finalFile.size > 4.8 * 1024 * 1024) {
    showToast('Photo is still over 4.8 MB — try a smaller screenshot', 'red');
    clearFeedbackPhoto();
    return;
  }

  if (feedbackPhotoPreviewUrl) {
    try { URL.revokeObjectURL(feedbackPhotoPreviewUrl); } catch (e) {}
  }
  feedbackPhotoFile = finalFile;
  feedbackPhotoPreviewUrl = URL.createObjectURL(finalFile);

  const thumb = document.getElementById('fb-photo-thumb');
  const nameEl = document.getElementById('fb-photo-name');
  const sizeEl = document.getElementById('fb-photo-size');
  const wrap = document.getElementById('fb-photo-preview-wrap');
  const drop = document.getElementById('fb-photo-drop');

  if (thumb) thumb.src = feedbackPhotoPreviewUrl;
  if (nameEl) nameEl.textContent = finalFile.name;
  if (sizeEl) sizeEl.textContent = `${formatFileBytes(finalFile.size)}${resizedNote} · Ready to attach`;
  if (wrap) wrap.classList.remove('hidden');
  if (drop) drop.classList.add('hidden');
}

async function handleFeedbackSubmit(event) {
  event.preventDefault();

  const msgEl = document.getElementById('fb-message');
  const emailEl = document.getElementById('fb-reply-email');
  const submitBtn = document.getElementById('fb-submit-btn');
  const msg = (msgEl?.value || '').trim();
  const replyEmail = (emailEl?.value || '').trim();

  if (!msg) {
    showToast('Please enter your feedback message first', 'red');
    if (msgEl) msgEl.focus();
    return false;
  }

  if (window.location.protocol === 'file:') {
    setFeedbackStatus('info', 'Direct email sending requires your live GitHub Pages URL (https://). Tap <b>Share / Mail App</b> to send from a local file.');
    return false;
  }

  const includeInfo = !!document.getElementById('fb-include-info')?.checked;
  const fd = new FormData();
  fd.append('_subject', `[IronFlow Feedback] ${feedbackCategory}`);
  fd.append('category', feedbackCategory);
  fd.append('message', msg);
  fd.append('_template', 'table');
  fd.append('_captcha', 'false');
  fd.append('app_info', includeInfo ? getFeedbackDiagnostics() : 'Not included');
  if (replyEmail) fd.append('email', replyEmail);
  if (feedbackPhotoFile) fd.append('attachment', feedbackPhotoFile, feedbackPhotoFile.name);

  if (submitBtn) {
    submitBtn.disabled = true;
    submitBtn.textContent = feedbackPhotoFile ? 'Uploading photo…' : 'Sending…';
  }
  setFeedbackStatus('info', feedbackPhotoFile ? 'Uploading screenshot &amp; sending feedback…' : 'Sending your feedback…');

  try {
    const res = await fetch(`https://formsubmit.co/ajax/${FEEDBACK_EMAIL}`, {
      method: 'POST',
      headers: { 'Accept': 'application/json' },
      body: fd
    });
    const data = await res.json().catch(() => ({}));
    const serverMsg = String(data.message || '');

    if (res.ok && (data.success === true || data.success === 'true')) {
      setFeedbackStatus('success', '✓ Feedback sent! Thank you for helping improve IronFlow.');
      showToast('Feedback sent — thank you!');
      if (msgEl) msgEl.value = '';
      clearFeedbackPhoto();
      if (submitBtn) { submitBtn.disabled = false; submitBtn.textContent = 'Send Another'; }
      return false;
    }

    if (/activat|confirm/i.test(serverMsg)) {
      setFeedbackStatus('info', `One-time activation needed: check <b>${escHtml(FEEDBACK_EMAIL)}</b> (and Spam/Junk) for the FormSubmit email, click <b>Activate Form</b>, then submit again.`);
      showToast('Check your email to activate FormSubmit', 'cyan');
    } else {
      setFeedbackStatus('error', `${escHtml(serverMsg || 'Could not send feedback right now.')} You can also tap <b>Share / Mail App</b> below.`);
      showToast('Could not send — try Share / Mail App', 'red');
    }
  } catch (err) {
    setFeedbackStatus('error', 'Network or browser block prevented sending. Tap <b>Share / Mail App</b> to send directly from your device.');
    showToast('Network error — use Share / Mail App', 'red');
  } finally {
    if (submitBtn && submitBtn.disabled) {
      submitBtn.disabled = false;
      submitBtn.textContent = 'Send Feedback';
    }
  }
  return false;
}

async function shareFeedbackFallback() {
  const msg = (document.getElementById('fb-message')?.value || '').trim();
  const includeInfo = !!document.getElementById('fb-include-info')?.checked;
  const subject = `[IronFlow Feedback] ${feedbackCategory}`;
  const bodyParts = [
    msg || '(Write your feedback here)',
    '',
    `Category: ${feedbackCategory}`,
    includeInfo ? `Diagnostics: ${getFeedbackDiagnostics()}` : ''
  ].filter(Boolean);
  const bodyText = bodyParts.join('\n');

  // On mobile browsers that support Web Share with files, attach the photo natively
  if (feedbackPhotoFile && navigator.share && navigator.canShare && navigator.canShare({ files: [feedbackPhotoFile] })) {
    try {
      await navigator.share({
        title: subject,
        text: `To: ${FEEDBACK_EMAIL}\n\n${bodyText}`,
        files: [feedbackPhotoFile]
      });
      showToast('Shared via your app!');
      return;
    } catch (err) {
      if (err && err.name === 'AbortError') return;
    }
  }

  const mailtoUrl = `mailto:${encodeURIComponent(FEEDBACK_EMAIL)}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(bodyText)}`;
  window.location.href = mailtoUrl;
  if (feedbackPhotoFile) {
    showToast('Mail app opened — attach your selected photo before sending', 'cyan');
  } else {
    showToast('Mail app opened');
  }
}
