// ICF Rescue - Lead Capture Script (V2 - Drop Service Model)
(function() {
  'use strict';

  const form = document.getElementById('leadForm');
  const status = document.getElementById('formStatus');
  if (!form) return;

  form.addEventListener('submit', async function(e) {
    e.preventDefault();

    const fields = {};
    form.querySelectorAll('[name]').forEach(el => fields[el.name] = el.value.trim());

    if (!fields.name || !fields.email || !fields.phone || !fields.location || !fields.sqft) {
      status.className = 'form-status error';
      status.textContent = 'Fill in all required fields.';
      return;
    }

    const btn = form.querySelector('button[type="submit"]');
    btn.disabled = true;
    btn.textContent = 'Sending...';
    status.className = 'form-status';
    status.textContent = '';

    try {
      const payload = { 
        ...fields, 
        source: window.location.hostname, 
        timestamp: new Date().toISOString() 
      };

      const res = await fetch('/api/lead', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      const data = await res.json();

      if (data.success) {
        status.className = 'form-status success';
        status.textContent = 'Got it! I\'ll review your project and get back to you with a free takeoff estimate within 24 hours.';
        form.reset();
      } else {
        throw new Error(data.error || 'Error');
      }
    } catch(err) {
      status.className = 'form-status error';
      status.textContent = 'Something went wrong. Text me direct at [your number] and I\'ll get you a quote.';
    } finally {
      btn.disabled = false;
      btn.textContent = 'Get My Free Estimate';
    }
  });
})();