import { api, escapeHtml } from './api.js';

const CEDULA_PATTERN = /^\d{5,12}$/;

/**
 * Formulario de compra. El envío real lo resuelve `onSubmit` (ver app.js); acá
 * se maneja el estado del formulario, el aviso de boletas disponibles por
 * cédula y la habilitación de la lista de medios de pago.
 */
export function createSaleForm({ form, paymentMethods, onSubmit }) {
  const fields = {
    firstName: form.querySelector('#firstName'),
    lastName: form.querySelector('#lastName'),
    cedula: form.querySelector('#cedula'),
    eventId: form.querySelector('#eventId'),
    quantity: form.querySelector('#quantity')
  };
  const paymentContainer = form.querySelector('#payment-options');
  const paymentHint = form.querySelector('#payment-hint');
  const submitButton = form.querySelector('#sale-submit');
  const errorBox = form.querySelector('#sale-error');
  const successBox = form.querySelector('#sale-success');
  const cedulaHint = form.querySelector('#cedula-hint');
  const defaultCedulaHint = cedulaHint.textContent;

  let availableTickets = 3;
  let usageTimer = null;
  let submitting = false;

  function paymentRadios() {
    return Array.from(paymentContainer.querySelectorAll('input[name="paymentMethod"]'));
  }

  function selectedPayment() {
    return paymentRadios().find((radio) => radio.checked)?.value ?? null;
  }

  function renderPaymentMethods() {
    paymentContainer.innerHTML = paymentMethods
      .map(
        (method) => `
          <label class="payment-option">
            <input type="radio" name="paymentMethod" value="${escapeHtml(method.code)}" data-testid="payment-${escapeHtml(
              method.code
            )}" disabled />
            <span>${escapeHtml(method.label)}</span>
          </label>`
      )
      .join('');
  }

  function isFormComplete() {
    return (
      fields.firstName.value.trim() !== '' &&
      fields.lastName.value.trim() !== '' &&
      CEDULA_PATTERN.test(fields.cedula.value.trim()) &&
      fields.eventId.value !== '' &&
      Number(fields.quantity.value) >= 1
    );
  }

  /** Habilita medios de pago y cantidad según lo que falte completar. */
  function refreshState() {
    const complete = isFormComplete();
    const canBuy = availableTickets > 0;

    for (const radio of paymentRadios()) {
      radio.disabled = !complete || !canBuy;
      if (radio.disabled) radio.checked = false;
    }

    paymentHint.hidden = complete;
    paymentHint.textContent =
      availableTickets === 0
        ? 'Esta cédula ya usó sus 3 boletas. No puede registrar otra compra.'
        : 'Completá nombre, apellido, cédula, evento y cantidad para habilitar las formas de pago.';

    for (const option of fields.quantity.querySelectorAll('option')) {
      option.disabled = availableTickets > 0 && Number(option.value) > availableTickets;
    }

    // Si pidió más boletas de las que le quedan a la cédula, se ajusta a lo
    // disponible y se avisa: nunca se cambia la cantidad en silencio.
    if (availableTickets > 0 && Number(fields.quantity.value) > availableTickets) {
      fields.quantity.value = String(availableTickets);
      cedulaHint.textContent = `Ajustamos la cantidad a ${availableTickets} boleta(s): es lo máximo que le queda disponible a esta cédula.`;
    }

    submitButton.disabled = submitting || !complete || !canBuy || selectedPayment() === null;
  }

  /** Consulta cuántas boletas ya tiene registradas la cédula ingresada. */
  async function refreshCedulaUsage() {
    const cedula = fields.cedula.value.trim();

    if (!CEDULA_PATTERN.test(cedula)) {
      availableTickets = 3;
      cedulaHint.textContent = defaultCedulaHint;
      cedulaHint.classList.add('hint');
      refreshState();
      return;
    }

    try {
      const usage = await api(`/api/sales/usage/${encodeURIComponent(cedula)}`);
      availableTickets = Number(usage.remaining);

      cedulaHint.textContent =
        availableTickets > 0
          ? `Esta cédula ya tiene ${usage.used} boleta(s) registrada(s). Puede comprar ${availableTickets} más.`
          : 'Esta cédula ya alcanzó el máximo de 3 boletas.';
    } catch {
      availableTickets = 3;
      cedulaHint.textContent = defaultCedulaHint;
    }

    refreshState();
  }

  function showError(message) {
    successBox.hidden = true;
    errorBox.textContent = message;
    errorBox.hidden = false;
  }

  function showSuccess(message) {
    errorBox.hidden = true;
    successBox.textContent = message;
    successBox.hidden = false;
  }

  function clearMessages() {
    errorBox.hidden = true;
    successBox.hidden = true;
  }

  function reset() {
    form.reset();
    for (const radio of paymentRadios()) radio.checked = false;
    availableTickets = 3;
    cedulaHint.textContent = defaultCedulaHint;
    refreshState();
  }

  form.addEventListener('change', (event) => {
    if (event.target.name === 'paymentMethod') {
      refreshState();
      return;
    }
    refreshState();
  });

  form.addEventListener('input', (event) => {
    // La consulta por cédula se dispara mientras se escribe (con debounce), no
    // al perder el foco: así el aviso de boletas disponibles aparece a tiempo.
    if (event.target === fields.cedula) {
      clearTimeout(usageTimer);
      usageTimer = setTimeout(refreshCedulaUsage, 250);
    }
    refreshState();
  });

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    clearMessages();

    const payload = {
      firstName: fields.firstName.value.trim(),
      lastName: fields.lastName.value.trim(),
      cedula: fields.cedula.value.trim(),
      eventId: Number(fields.eventId.value),
      quantity: Number(fields.quantity.value),
      paymentMethod: selectedPayment()
    };

    submitting = true;
    submitButton.disabled = true;
    submitButton.textContent = 'Registrando…';

    try {
      const sale = await onSubmit(payload);
      reset();
      showSuccess(
        `Compra registrada: ${sale.quantity} boleta(s) para ${sale.eventName} a nombre de ${sale.firstName} ${sale.lastName}.`
      );
    } catch (error) {
      showError(error.message);
      if (error.status === 409) await refreshCedulaUsage();
    } finally {
      submitting = false;
      submitButton.textContent = 'Registrar compra';
      refreshState();
    }
  });

  renderPaymentMethods();

  return {
    setEvents(events) {
      fields.eventId.innerHTML = events
        .map(
          (event) =>
            `<option value="${event.id}">${escapeHtml(event.name)} — ${escapeHtml(event.venue)}</option>`
        )
        .join('');
      refreshState();
    },
    selectEvent(eventId) {
      const exists = Array.from(fields.eventId.options).some(
        (option) => Number(option.value) === Number(eventId)
      );
      if (exists) fields.eventId.value = String(eventId);
      refreshState();
    },
    reset,
    refreshState,
    refreshCedulaUsage,
    focus() {
      fields.firstName.focus();
    }
  };
}
