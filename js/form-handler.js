/**
 * Shared Web3Forms AJAX handler with animated success modal for GIndiaHR.
 * Attach `data-gindia-form` and optional `data-success-title` / `data-success-message`
 * attributes to any <form> element.
 */
(function () {
  const MODAL_ID = 'gindia-success-modal';

  function injectStyles() {
    if (document.getElementById('gindia-form-modal-styles')) return;
    const style = document.createElement('style');
    style.id = 'gindia-form-modal-styles';
    style.textContent = `
      .gf-overlay{position:fixed;inset:0;background:rgba(11,25,44,.65);backdrop-filter:blur(6px);display:none;align-items:center;justify-content:center;padding:20px;z-index:9999;animation:gfFade .25s ease}
      .gf-overlay.open{display:flex}
      .gf-card{background:#fff;border-radius:22px;max-width:480px;width:100%;padding:36px 30px;text-align:center;box-shadow:0 24px 60px rgba(10,24,42,.28);border:1px solid #e5ebf1;position:relative;animation:gfPop .32s cubic-bezier(.16,1,.3,1)}
      .gf-close{position:absolute;top:14px;right:14px;width:34px;height:34px;border-radius:50%;border:1px solid #e5ebf1;background:#f7f9fc;color:#415469;font-size:18px;cursor:pointer;display:grid;place-items:center}
      .gf-close:hover{background:#e5ebf1}
      .gf-check{width:76px;height:76px;border-radius:50%;background:linear-gradient(135deg,#10b981,#059669);color:#fff;display:grid;place-items:center;margin:0 auto 20px;box-shadow:0 12px 28px rgba(16,185,129,.32);animation:gfBounce .5s cubic-bezier(.16,1,.3,1)}
      .gf-check svg{width:38px;height:38px;stroke:currentColor;stroke-width:3;fill:none;stroke-linecap:round;stroke-linejoin:round}
      .gf-card h3{font-family:Manrope,sans-serif;font-size:24px;font-weight:800;color:#10243a;margin:0 0 10px}
      .gf-card p{font-size:15px;color:#52657a;line-height:1.65;margin:0 0 22px}
      .gf-ref{display:inline-block;background:#eff6ff;color:#1d4ed8;border:1px solid #bfdbfe;border-radius:999px;padding:6px 14px;font-size:12px;font-weight:800;margin-bottom:22px}
      .gf-actions{display:flex;gap:10px;justify-content:center;flex-wrap:wrap}
      .gf-btn{display:inline-flex;align-items:center;justify-content:center;gap:8px;padding:12px 18px;border-radius:10px;font-weight:800;font-size:14px;text-decoration:none;cursor:pointer;border:0}
      .gf-btn-wa{background:#16a34a;color:#fff}
      .gf-btn-call{background:#2563eb;color:#fff}
      .gf-btn-done{background:#f1f5f9;color:#1e293b;width:100%;margin-top:10px}
      .gf-error{background:#fef2f2;border:1px solid #fecaca;color:#b91c1c;padding:12px 14px;border-radius:10px;font-size:13px;font-weight:600;margin-top:14px;display:none}
      .gf-error.show{display:block}
      @keyframes gfFade{from{opacity:0}to{opacity:1}}
      @keyframes gfPop{from{opacity:0;transform:scale(.92) translateY(12px)}to{opacity:1;transform:scale(1) translateY(0)}}
      @keyframes gfBounce{0%{transform:scale(.4)}65%{transform:scale(1.08)}100%{transform:scale(1)}}
    `;
    document.head.appendChild(style);
  }

  function ensureModal() {
    let overlay = document.getElementById(MODAL_ID);
    if (overlay) return overlay;

    overlay = document.createElement('div');
    overlay.id = MODAL_ID;
    overlay.className = 'gf-overlay';
    overlay.setAttribute('role', 'dialog');
    overlay.setAttribute('aria-modal', 'true');
    overlay.innerHTML = `
      <div class="gf-card">
        <button type="button" class="gf-close" aria-label="Close">×</button>
        <div class="gf-check">
          <svg viewBox="0 0 24 24"><polyline points="20 6 9 17 4 12"></polyline></svg>
        </div>
        <h3 id="gf-modal-title">Submission Received!</h3>
        <div class="gf-ref" id="gf-modal-ref">Ref #GI-0000</div>
        <p id="gf-modal-msg">Thank you! Our team has received your details and will contact you shortly.</p>
        <div class="gf-actions">
          <a class="gf-btn gf-btn-call" href="tel:+916202254762">Call +91 62022 54762</a>
          <a class="gf-btn gf-btn-wa" href="https://wa.me/916202254762" target="_blank" rel="noopener">WhatsApp Now</a>
          <button type="button" class="gf-btn gf-btn-done">Done</button>
        </div>
      </div>
    `;
    document.body.appendChild(overlay);

    const close = () => overlay.classList.remove('open');
    overlay.querySelector('.gf-close').addEventListener('click', close);
    overlay.querySelector('.gf-btn-done').addEventListener('click', close);
    overlay.addEventListener('click', (e) => {
      if (e.target === overlay) close();
    });
    return overlay;
  }

  function showSuccessModal(title, message) {
    const overlay = ensureModal();
    const refCode = 'GI-' + Math.floor(100000 + Math.random() * 900000);
    overlay.querySelector('#gf-modal-title').textContent = title;
    overlay.querySelector('#gf-modal-msg').textContent = message;
    overlay.querySelector('#gf-modal-ref').textContent = 'Confirmation ID: ' + refCode;
    overlay.classList.add('open');
  }

  function initForms() {
    const forms = document.querySelectorAll('form[data-gindia-form]');
    if (!forms.length) return;
    injectStyles();

    forms.forEach((form) => {
      let errorBox = form.querySelector('.gf-error');
      if (!errorBox) {
        errorBox = document.createElement('div');
        errorBox.className = 'gf-error';
        form.appendChild(errorBox);
      }

      form.addEventListener('submit', async (e) => {
        e.preventDefault();
        errorBox.classList.remove('show');

        const submitBtn = form.querySelector('button[type="submit"]');
        const originalText = submitBtn ? submitBtn.innerHTML : '';
        if (submitBtn) {
          submitBtn.disabled = true;
          submitBtn.innerHTML = 'Submitting... Please wait';
        }

        try {
          const formData = new FormData(form);
          const nameVal = (formData.get('name') || formData.get('contact_name') || 'Partner').toString().trim();

          const res = await fetch('https://api.web3forms.com/submit', {
            method: 'POST',
            body: formData
          });
          const data = await res.json();

          if (res.ok && data.success) {
            const title = form.getAttribute('data-success-title') || 'Thank You, ' + nameVal + '!';
            const msg = form.getAttribute('data-success-message') ||
              'Your submission has been emailed to our team. Our Bihar & Pan-India desk will review your details and connect with you within 24 hours.';
            form.reset();
            const parentOverlay = form.closest('.apply-overlay');
            if (parentOverlay) parentOverlay.classList.remove('open');
            showSuccessModal(title, msg);
          } else {
            throw new Error(data.message || 'Submission failed. Please try again or call +91 62022 54762.');
          }
        } catch (err) {
          errorBox.textContent = err.message || 'Network error. Please try again or call +91 62022 54762.';
          errorBox.classList.add('show');
        } finally {
          if (submitBtn) {
            submitBtn.disabled = false;
            submitBtn.innerHTML = originalText;
          }
        }
      });
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initForms);
  } else {
    initForms();
  }
})();
