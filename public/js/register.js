import { api, ApiError } from './api.js';

const form = document.querySelector('#register-form');
const errorBox = document.querySelector('#register-error');
const usernameInput = document.querySelector('#username');
const passwordInput = document.querySelector('#password');
const confirmInput = document.querySelector('#password-confirm');
const submitButton = form.querySelector('button[type="submit"]');
const submitLabel = submitButton.textContent;
const inputs = [usernameInput, passwordInput, confirmInput];

function showError(message, invalidInput) {
  errorBox.textContent = message;
  errorBox.hidden = false;
  invalidInput?.setAttribute('aria-invalid', 'true');
}

function clearError() {
  errorBox.hidden = true;
  errorBox.textContent = '';
  for (const input of inputs) input.removeAttribute('aria-invalid');
}

form.addEventListener('submit', async (event) => {
  event.preventDefault();
  clearError();

  const username = usernameInput.value.trim();
  const password = passwordInput.value;

  if (username === '' || password === '' || confirmInput.value === '') {
    const firstEmpty = inputs.find((input) => input.value.trim() === '');
    showError('Todos los campos son obligatorios', firstEmpty);
    firstEmpty.focus();
    return;
  }

  if (password.length < 8) {
    showError('La contraseña debe tener al menos 8 caracteres', passwordInput);
    passwordInput.focus();
    return;
  }

  if (password !== confirmInput.value) {
    showError('Las contraseñas no coinciden', confirmInput);
    confirmInput.focus();
    return;
  }

  submitButton.disabled = true;
  submitButton.textContent = 'Creando cuenta…';

  try {
    await api('/api/auth/register', {
      method: 'POST',
      body: { username, password },
      redirectOnUnauthorized: false
    });

    window.location.replace('/index.html?registered=1');
  } catch (error) {
    const message =
      error instanceof ApiError ? error.message : 'No se pudo conectar con el servidor';
    const field = error instanceof ApiError ? error.body?.field : null;
    const invalidInput = field === 'username' ? usernameInput : passwordInput;
    showError(message, invalidInput);
    invalidInput.focus();
    submitButton.disabled = false;
    submitButton.textContent = submitLabel;
  }
});
