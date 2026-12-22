
const $ = s => document.querySelector(s);
const deadline = new Date(window.DAKOR_CONFIG.registrationDeadline);

// Countdown
function updateCountdown() {
  let n = Math.max(0, deadline - Date.now());

  const d = Math.floor(n / 86400000);
  n %= 86400000;

  const h = Math.floor(n / 3600000);
  n %= 3600000;

  const m = Math.floor(n / 60000);
  const s = Math.floor((n % 60000) / 1000);

  [['days', d], ['hours', h], ['minutes', m], ['seconds', s]]
    .forEach(([id, value]) => {
      const el = $('#' + id);
      if (el) el.textContent = String(value).padStart(2, '0');
    });

  if (Date.now() >= deadline) {
    const form = $('#registrationForm');

    if (form) {
      form.querySelectorAll('input, button')
        .forEach(el => el.disabled = true);
    }

    const button = $('#submitBtn');
    if (button) button.textContent = 'REGISTRATIONS CLOSED';

    const message = $('#registrationMsg');
    if (message) message.textContent = 'REGISTRATIONS CLOSED';
  }
}

updateCountdown();
setInterval(updateCountdown, 1000);

// Navigation
if ($('#menu')) {
  $('#menu').onclick = () => $('#nav').classList.toggle('open');
}

if ($('#nav')) {
  $('#nav').querySelectorAll('a').forEach(link => {
    link.onclick = () => $('#nav').classList.remove('open');
  });
}

// JSONP request helper
function jsonp(params) {
  return new Promise((resolve, reject) => {
    const callbackName =
      'dak_' + Math.random().toString(36).slice(2);

    const url = new URL(window.DAKOR_CONFIG.apiUrl);

    Object.entries(params).forEach(([key, value]) => {
      url.searchParams.set(key, String(value ?? ''));
    });

    url.searchParams.set('callback', callbackName);

    const script = document.createElement('script');

    const timer = setTimeout(() => {
      cleanup();
      reject(new Error('Request timed out. Check Apps Script deployment.'));
    }, 15000);

    function cleanup() {
      clearTimeout(timer);
      delete window[callbackName];
      script.remove();
    }

    window[callbackName] = result => {
      cleanup();
      resolve(result);
    };

    script.onerror = () => {
      cleanup();
      reject(new Error('Could not reach DAKOR registration service.'));
    };

    script.src = url.toString();
    document.body.appendChild(script);
  });
}

// Registration status checker
const statusForm = $('#statusForm');

if (statusForm) {
  statusForm.onsubmit = async event => {
    event.preventDefault();

    const formData = new FormData(event.currentTarget);
    const message = $('#statusMsg');

    message.textContent = 'Checking registration…';

    try {
      const result = await jsonp({
        action: 'status',
        id: formData.get('id'),
        phone: formData.get('phone')
      });

      if (result.success) {
        message.textContent =
          `${result.registrationId} · ${result.squadName} · ` +
          `Payment: ${result.paymentStatus} · ` +
          `Registration: ${result.registrationStatus}`;
      } else {
        message.textContent =
          result.message || 'Registration not found.';
      }

    } catch (error) {
      message.textContent = error.message;
    }
  };
}

// Squad registration
const registrationForm = $('#registrationForm');

if (registrationForm) {
  registrationForm.onsubmit = async event => {
    event.preventDefault();

    if (Date.now() >= deadline) {
      updateCountdown();
      return;
    }

    const form = event.currentTarget;
    const data = Object.fromEntries(
      new FormData(form).entries()
    );

    data.action = 'register';
    data.captainMobile =
      String(data.captainMobile || '').replace(/\D/g, '');

    const message = $('#registrationMsg');
    const button = $('#submitBtn');

    message.textContent = 'Submitting registration…';
    button.disabled = true;

    try {
      const result = await jsonp(data);

      if (result.success) {
        message.textContent =
          `Registration successful! Your Registration ID is ` +
          `${result.registrationId}. Payment status: ` +
          `${result.paymentStatus}. Save this ID to check your status.`;

        form.reset();

      } else {
        message.textContent =
          result.message || 'Registration could not be completed.';
      }

    } catch (error) {
      message.textContent =
        `Registration failed: ${error.message}. ` +
        `Do not submit again until you check the Google Sheet.`;
    } finally {
      if (Date.now() < deadline) {
        button.disabled = false;
      }
    }
  };
}
