/**
 * AIR RAC — Enquiry Form Validation, Backend Submission & WhatsApp Routing
 * Note: Never fakes success if backend endpoint is unavailable or returns an error.
 */
(() => {
  'use strict';

  const WHATSAPP_CONFIG = {
    UK: {
      number: '440000000000',
      label: 'WhatsApp UK Team'
    },
    Zimbabwe: {
      number: '263000000000',
      label: 'WhatsApp Zimbabwe Team'
    }
  };

  const form = document.querySelector('[data-enquiry-form]');
  if (!form) return;

  const formLoadedAt = Date.now();
  const submitBtn = form.querySelector('[type="submit"]');
  const statusEl = form.querySelector('[data-form-status]');
  const countrySelect = form.querySelector('[name="country"]');
  const serviceSelect = form.querySelector('[name="service"]');
  const whatsappLink = document.querySelector('[data-whatsapp-dynamic]');

  const updateWhatsAppLink = () => {
    if (!whatsappLink || !countrySelect) return;
    const country = countrySelect.value === 'Zimbabwe' ? 'Zimbabwe' : 'UK';
    const service = serviceSelect && serviceSelect.value ? serviceSelect.value : 'HVAC and refrigeration';
    const cfg = WHATSAPP_CONFIG[country];
    const message = `Hello AIR RAC (${country}), I would like to enquire about your ${service} services.`;
    whatsappLink.href = `https://wa.me/${cfg.number}?text=${encodeURIComponent(message)}`;
    const textTarget = whatsappLink.querySelector('[data-whatsapp-label]');
    if (textTarget) {
      textTarget.textContent = cfg.label;
    }
  };

  if (countrySelect) {
    countrySelect.addEventListener('change', updateWhatsAppLink);
  }
  if (serviceSelect) {
    serviceSelect.addEventListener('change', updateWhatsAppLink);
  }
  updateWhatsAppLink();

  const setFieldError = (field, message) => {
    const errorEl = form.querySelector(`[data-error-for="${field.name}"]`);
    field.setAttribute('aria-invalid', message ? 'true' : 'false');
    if (errorEl) {
      errorEl.textContent = message || '';
    }
  };

  const validateField = (field) => {
    const value = field.value.trim();
    if (field.hasAttribute('required') && !value) {
      setFieldError(field, 'This field is required.');
      return false;
    }
    if (field.type === 'email' && value) {
      const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
      if (!emailOk) {
        setFieldError(field, 'Please enter a valid email address.');
        return false;
      }
    }
    if (field.name === 'telephone' && value) {
      const phoneOk = /^[+\d\s().-]{7,24}$/.test(value);
      if (!phoneOk) {
        setFieldError(field, 'Please enter a valid telephone number.');
        return false;
      }
    }
    if (field.name === 'description' && value && value.length < 15) {
      setFieldError(field, 'Please provide a brief summary of your requirements (at least 15 characters).');
      return false;
    }
    setFieldError(field, '');
    return true;
  };

  const fields = Array.from(form.querySelectorAll('input, select, textarea')).filter(
    (el) => el.name && el.name !== 'company_website'
  );

  fields.forEach((field) => {
    field.addEventListener('blur', () => validateField(field));
    field.addEventListener('input', () => {
      if (field.getAttribute('aria-invalid') === 'true') {
        validateField(field);
      }
    });
  });

  const showStatus = (type, message) => {
    if (!statusEl) return;
    statusEl.hidden = false;
    statusEl.className = `form-status form-status--${type}`;
    statusEl.textContent = message;
  };

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (statusEl) statusEl.hidden = true;

    // Honeypot & timing spam check
    const honeypot = form.querySelector('[name="company_website"]');
    if (honeypot && honeypot.value.trim() !== '') {
      showStatus('error', 'Submission blocked by spam protection.');
      return;
    }
    if (Date.now() - formLoadedAt < 1500) {
      showStatus('error', 'Please wait a moment before submitting your enquiry.');
      return;
    }

    let isValid = true;
    let firstInvalid = null;
    fields.forEach((field) => {
      if (!validateField(field)) {
        isValid = false;
        if (!firstInvalid) firstInvalid = field;
      }
    });

    if (!isValid) {
      if (firstInvalid) firstInvalid.focus();
      showStatus('error', 'Please review the highlighted fields before submitting.');
      return;
    }

    const originalBtnText = submitBtn ? submitBtn.textContent : '';
    if (submitBtn) {
      submitBtn.disabled = true;
      submitBtn.textContent = 'Sending Enquiry...';
    }

    try {
      const formData = new FormData(form);
      formData.append('submitted_at', String(Date.now()));

      const response = await fetch(form.getAttribute('action') || 'api/contact.php', {
        method: 'POST',
        body: formData,
        headers: {
          Accept: 'application/json'
        }
      });

      const contentType = response.headers.get('content-type') || '';
      if (!response.ok || !contentType.includes('application/json')) {
        throw new Error(`Server responded with status ${response.status}`);
      }

      const result = await response.json();
      if (!result || result.ok !== true) {
        throw new Error((result && result.message) || 'The enquiry could not be processed by the server.');
      }

      form.reset();
      updateWhatsAppLink();
      showStatus(
        'success',
        result.message || 'Thank you. Your enquiry has been received by the AIR RAC team.'
      );
    } catch (err) {
      showStatus(
        'error',
        'Unable to confirm delivery because the server enquiry handler is not active on this host or returned an error. Please contact AIR RAC directly using the telephone, email, or WhatsApp details on this page.'
      );
    } finally {
      if (submitBtn) {
        submitBtn.disabled = false;
        submitBtn.textContent = originalBtnText;
      }
    }
  });
})();
