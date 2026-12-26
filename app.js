const STORAGE_KEY = 'quick_notes_v1';

const form = document.getElementById('note-form');
const input = document.getElementById('note-input');
const list = document.getElementById('notes-list');
const countLabel = document.getElementById('note-count');
const clearBtn = document.getElementById('clear-btn');
const emptyState = document.getElementById('empty-state');
const offlineBanner = document.getElementById('offline-banner');

let notes = loadNotes();

function loadNotes() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved ? JSON.parse(saved) : [];
  } catch {
    return [];
  }
}

function saveNotes() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(notes));
}

function renderNotes() {
  list.innerHTML = '';

  notes.forEach((note) => {
    const li = document.createElement('li');
    li.className = 'note-item';

    const content = document.createElement('div');
    content.className = 'note-content';

    const text = document.createElement('p');
    text.className = 'note-text';
    text.textContent = note.text;

    const time = document.createElement('span');
    time.className = 'note-time';
    time.textContent = note.createdAt;

    const delBtn = document.createElement('button');
    delBtn.className = 'btn-delete';
    delBtn.type = 'button';
    delBtn.textContent = 'Delete';
    delBtn.setAttribute('aria-label', 'Delete note');
    delBtn.addEventListener('click', () => {
      notes = notes.filter((n) => n.id !== note.id);
      saveNotes();
      renderNotes();
    });

    content.appendChild(text);
    content.appendChild(time);
    li.appendChild(content);
    li.appendChild(delBtn);
    list.appendChild(li);
  });

  const total = notes.length;
  countLabel.textContent = total === 1 ? '1 note' : `${total} notes`;
  emptyState.hidden = total > 0;
  clearBtn.hidden = total === 0;
}

form.addEventListener('submit', (event) => {
  event.preventDefault();
  const value = input.value.trim();
  if (!value) return;

  notes.unshift({
    id: Date.now().toString(),
    text: value,
    createdAt: new Date().toLocaleString()
  });

  saveNotes();
  renderNotes();
  input.value = '';
  input.focus();
});

clearBtn.addEventListener('click', () => {
  if (confirm('Delete all saved notes from this device?')) {
    notes = [];
    saveNotes();
    renderNotes();
  }
});

// Show or hide the offline banner
function updateOnlineStatus() {
  offlineBanner.hidden = navigator.onLine;
}

window.addEventListener('online', updateOnlineStatus);
window.addEventListener('offline', updateOnlineStatus);

// Register service worker using a relative path
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('sw.js').catch((err) => {
      console.error('Service worker registration failed:', err);
    });
  });
}

updateOnlineStatus();
renderNotes();
