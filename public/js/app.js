import { api } from './api.js';
import { createCarousel } from './carousel.js';
import { createSaleForm } from './sale-form.js';
import { createSalesPanel } from './sales-panel.js';

const TAB_PANELS = {
  eventos: document.querySelector('#panel-eventos'),
  compra: document.querySelector('#panel-compra')
};

/**
 * Muestra la pestaña pedida. «Cerrar sesión» no es un panel: es una acción que
 * se resuelve con logout().
 */
function showTab(name) {
  for (const [tabName, panel] of Object.entries(TAB_PANELS)) {
    panel.hidden = tabName !== name;
  }

  for (const tab of document.querySelectorAll('.tab[role="tab"]')) {
    const isActive = tab.dataset.tab === name;
    tab.setAttribute('aria-selected', isActive ? 'true' : 'false');
    tab.tabIndex = isActive ? 0 : -1;
  }
}

/** Actualiza el resumen sólo con los eventos y compras ya disponibles. */
function renderOperationsSummary(events, sales) {
  document.querySelector('[data-testid="summary-events"]').textContent = String(events.length);
  document.querySelector('[data-testid="summary-sales"]').textContent = String(sales.length);
  document.querySelector('[data-testid="summary-tickets"]').textContent = String(
    sales.reduce((total, sale) => total + Number(sale.quantity), 0)
  );
}

async function boot() {
  const sessionUser = document.querySelector('[data-testid="session-user"]');

  // Puerta de entrada: sin sesión en el servidor no se ve nada de la app.
  const session = await api('/api/auth/session', { redirectOnUnauthorized: false }).catch(
    () => null
  );

  if (!session?.authenticated) {
    window.location.replace('/index.html');
    return;
  }

  sessionUser.textContent = `Sesión: ${session.username}`;

  const [events, paymentMethods, sales] = await Promise.all([
    api('/api/events'),
    api('/api/payment-methods'),
    api('/api/sales')
  ]);

  const salesPanel = createSalesPanel({
    tbody: document.querySelector('#sales-body'),
    emptyState: document.querySelector('#sales-empty'),
    countBadge: document.querySelector('#sales-count'),
    totalTickets: document.querySelector('#sales-total')
  });

  function renderSales(currentSales) {
    salesPanel.render(currentSales);
    renderOperationsSummary(events, currentSales);
  }

  const saleForm = createSaleForm({
    form: document.querySelector('#sale-form'),
    paymentMethods,
    async onSubmit(payload) {
      const sale = await api('/api/sales', { method: 'POST', body: payload });
      renderSales(await api('/api/sales'));
      return sale;
    }
  });

  const carousel = createCarousel({
    root: document.querySelector('[data-testid="carousel"]'),
    track: document.querySelector('#carousel-track'),
    dots: document.querySelector('#carousel-dots'),
    shortcuts: document.querySelector('#event-shortcuts'),
    onBuy(eventId) {
      showTab('compra');
      saleForm.selectEvent(eventId);
      saleForm.focus();
    }
  });

  async function logout() {
    try {
      await api('/api/auth/logout', { method: 'POST', redirectOnUnauthorized: false });
    } finally {
      window.location.replace('/index.html');
    }
  }

  document.querySelector('.tabs').addEventListener('click', (event) => {
    const tab = event.target.closest('.tab');
    if (!tab) return;

    if (tab.dataset.tab === 'salir') {
      logout();
      return;
    }

    showTab(tab.dataset.tab);
  });

  renderSales(sales);
  saleForm.setEvents(events);
  carousel.render(events);
  showTab('eventos');
}

boot().catch((error) => {
  console.error(error);
  const main = document.querySelector('.app-main');
  if (main) {
    main.innerHTML =
      '<div class="card"><p class="error">No se pudo cargar la aplicación. Recargá la página o volvé a iniciar sesión.</p></div>';
  }
});
