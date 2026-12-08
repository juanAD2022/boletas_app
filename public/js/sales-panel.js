import { escapeHtml, formatCurrency, formatTimestamp } from './api.js';

/**
 * Panel de compras registradas: la "área" donde queda la información de cada
 * compra terminada.
 */
export function createSalesPanel({ tbody, emptyState, countBadge, totalTickets }) {
  function render(sales) {
    countBadge.textContent = String(sales.length);

    const tickets = sales.reduce((accumulator, sale) => accumulator + Number(sale.quantity), 0);
    totalTickets.textContent = String(tickets);

    emptyState.hidden = sales.length > 0;

    tbody.innerHTML = sales
      .map(
        (sale) => `
          <tr data-testid="sale-row">
            <td>
              <strong>${escapeHtml(sale.firstName)} ${escapeHtml(sale.lastName)}</strong>
              <div class="muted small">${formatTimestamp(sale.createdAt)}</div>
            </td>
            <td>${escapeHtml(sale.cedula)}</td>
            <td>${escapeHtml(sale.eventName)}</td>
            <td>${sale.quantity}</td>
            <td><span class="badge">${escapeHtml(sale.paymentMethodLabel)}</span></td>
            <td class="amount">${formatCurrency(sale.totalCents)}</td>
          </tr>`
      )
      .join('');
  }

  return { render };
}
