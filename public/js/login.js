import { api, ApiError } from './api.js';

const form = document.querySelector('#login-form');
const errorBox = document.querySelector('#login-error');
const usernameInput = document.querySelector('#username');
const passwordInput = document.querySelector('#password');
const rememberInput = document.querySelector('#remember');
const forgotToggle = document.querySelector('#forgot-toggle');
const helpBox = document.querySelector('#login-help');
const submitButton = form.querySelector('button[type="submit"]');
const submitLabel = submitButton.textContent;

function showError(message) {
  errorBox.textContent = message;
  errorBox.hidden = false;
  for (const input of [usernameInput, passwordInput]) {
    if (input.value.trim() === '') input.setAttribute('aria-invalid', 'true');
  }
}

function clearError() {
  errorBox.hidden = true;
  errorBox.textContent = '';
  usernameInput.removeAttribute('aria-invalid');
  passwordInput.removeAttribute('aria-invalid');
}

/** La ayuda de contraseña se despliega en el lugar: no hay autoservicio. */
forgotToggle.addEventListener('click', () => {
  const willOpen = helpBox.hidden;
  helpBox.hidden = !willOpen;
  forgotToggle.setAttribute('aria-expanded', willOpen ? 'true' : 'false');
});

/**
 * Si ya hay una sesión activa, no tiene sentido pedir credenciales de nuevo:
 * se abre directamente la ventana principal.
 */
api('/api/auth/session', { redirectOnUnauthorized: false })
  .then((session) => {
    if (session?.authenticated) window.location.replace('/app.html');
  })
  .catch(() => {
    /* sin sesión previa: se queda en el formulario */
  });

form.addEventListener('submit', async (event) => {
  event.preventDefault();
  clearError();

  const username = usernameInput.value.trim();
  const password = passwordInput.value;

  if (username === '' || password === '') {
    showError('Usuario y contraseña son obligatorios');
    (username === '' ? usernameInput : passwordInput).focus();
    return;
  }

  submitButton.disabled = true;
  submitButton.textContent = 'Ingresando…';

  try {
    await api('/api/auth/login', {
      method: 'POST',
      body: { username, password, remember: Boolean(rememberInput?.checked) },
      redirectOnUnauthorized: false
    });

    // Credenciales correctas: se despliega automáticamente la segunda ventana.
    window.location.replace('/app.html');
  } catch (error) {
    const message =
      error instanceof ApiError ? error.message : 'No se pudo conectar con el servidor';
    showError(message);
    passwordInput.select();
    submitButton.disabled = false;
    submitButton.textContent = submitLabel;
  }
});
