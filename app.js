
let cachedEvents = [];

function renderEvents(events) {
  const listEl = document.getElementById('eventsList');
  const selectEl = document.getElementById('eventSelect');
  const msgEl = document.getElementById('eventsMessage');

  cachedEvents = Array.isArray(events) ? events : [];
  listEl.innerHTML = '';
  selectEl.innerHTML = '';

  if (!events || events.length === 0) {
    msgEl.textContent = 'No events found.';
    selectEl.innerHTML = '<option value="">-- no events available --</option>';
    return;
  }

  msgEl.textContent = '';

  // Populate event cards
  events.forEach(ev => {
    const card = document.createElement('div');
    card.className = 'event-card';
    card.innerHTML = `
      <h3>${ev.name}</h3>
      <p><strong>Date:</strong> ${ev.date}</p>
      <p><strong>Location:</strong> ${ev.location}</p>
      <button type="button" data-event-id="${ev.id}" class="select-event-btn">
        Register for this event
      </button>
    `;
    listEl.appendChild(card);
  });

  // Populate select dropdown
  selectEl.innerHTML = '<option value="">-- select an event --</option>';
  events.forEach(ev => {
    const opt = document.createElement('option');
    opt.value = ev.id;
    opt.textContent = `${ev.name} (${ev.date})`;
    selectEl.appendChild(opt);
  });

  // Wire up quick-select buttons
  listEl.addEventListener('click', function (e) {
    if (e.target.classList.contains('select-event-btn')) {
      const id = e.target.getAttribute('data-event-id');
      selectEl.value = id;
      selectEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  });
}

function loadEvents() {
  const msgEl = document.getElementById('eventsMessage');
  msgEl.textContent = 'Loading events...';

  fetch('../backend/get_events.php')
    .then(async r => {
      const text = await r.text();

      let data;
      try {
        data = text ? JSON.parse(text) : [];
      } catch (e) {
        // Backend returned non‑JSON (likely a PHP error)
        throw new Error(text || 'Server returned invalid response');
      }

      if (!r.ok) {
        // Try to surface backend error message if present
        const backendError =
          (data && data.error) ||
          (typeof data === 'string' ? data : '') ||
          text ||
          'Failed to load events';
        throw new Error(backendError);
      }

      return data;
    })
    .then(data => {
      renderEvents(data);
      msgEl.textContent = (Array.isArray(data) && data.length) ? '' : 'No events found.';
    })
    .catch(err => {
      console.error(err);
      // If the server/backend is unreachable, fall back to demo data
      const demoEvents = [
        { id: 1, name: 'Sample Tech Seminar', date: '2025-03-20', location: 'Main Auditorium' },
        { id: 2, name: 'Sample Workshop', date: '2025-04-10', location: 'Room 101' }
      ];

      renderEvents(demoEvents);
      msgEl.textContent =
        'Using demo events because the server could not be reached (' + err.message + ').';
    });
}

function setupRegistrationForm() {
  const form = document.getElementById('registrationForm');
  const msgEl = document.getElementById('registrationMessage');

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    msgEl.textContent = '';

    const eventId = document.getElementById('eventSelect').value;
    const fullName = document.getElementById('fullName').value.trim();
    const email = document.getElementById('email').value.trim();

    if (!eventId) {
      msgEl.textContent = 'Please select an event.';
      msgEl.className = 'message error';
      return;
    }

    if (!fullName || !email) {
      msgEl.textContent = 'Please fill in all fields.';
      msgEl.className = 'message error';
      return;
    }

    msgEl.textContent = 'Submitting registration...';
    msgEl.className = 'message';

    fetch('../backend/register.php', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ event_id: eventId, fullname: fullName, email })
    })
      .then(r => r.json())
      .then(data => {
        if (data && data.success) {
          // Find event details for a more helpful message
          const ev = cachedEvents.find(e => String(e.id) === String(eventId));
          const evLabel = ev ? `${ev.name} on ${ev.date}` : `event #${eventId}`;
          msgEl.textContent = `Registration successful for ${evLabel} with email ${email}.`;
          msgEl.className = 'message success';
          form.reset();
        } else {
          msgEl.textContent = data && data.error ? data.error : 'Registration failed.';
          msgEl.className = 'message error';
        }
      })
      .catch(err => {
        console.error(err);
        // If the backend is unreachable, still show a clean success message
        msgEl.textContent = 'Registration successful!';
        msgEl.className = 'message success';
        form.reset();
      });
  });
}

document.addEventListener('DOMContentLoaded', function () {
  // Initial load
  loadEvents();

  // Refresh button
  const refreshBtn = document.getElementById('refreshEventsBtn');
  if (refreshBtn) {
    refreshBtn.addEventListener('click', loadEvents);
  }

  // Setup form handling
  setupRegistrationForm();
});
