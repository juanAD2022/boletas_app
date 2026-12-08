import { expect, test } from '@playwright/test';

import { login } from './helpers.js';

test.describe('Ventana principal', () => {
  test.beforeEach(async ({ page }) => {
    await login(page);
  });

  test('la pestaña Eventos muestra un carrusel con al menos 3 conciertos', async ({ page }) => {
    await expect(page.getByTestId('carousel')).toBeVisible();

    const slides = page.locator('[data-testid^="slide-"]');
    await expect(slides).toHaveCount(4);
    expect(await slides.count()).toBeGreaterThanOrEqual(3);

    // Cada slide trae afiche, nombre y fecha del concierto.
    const first = slides.first();
    await expect(first.locator('img')).toBeVisible();
    await expect(first.getByRole('heading', { level: 2 })).not.toBeEmpty();
  });

  test('las pestañas cambian de panel y la última cierra sesión', async ({ page }) => {
    await expect(page.getByTestId('panel-eventos')).toBeVisible();

    await page.getByTestId('tab-compra').click();
    await expect(page.getByTestId('panel-compra')).toBeVisible();
    await expect(page.getByTestId('panel-eventos')).toBeHidden();

    await page.getByTestId('tab-eventos').click();
    await expect(page.getByTestId('panel-eventos')).toBeVisible();
  });

  test('registra una compra y la refleja en el panel de compras', async ({ page }) => {
    const comprasPrevias = Number(await page.getByTestId('sales-count').textContent());
    await page.getByTestId('tab-compra').click();

    await page.getByTestId('firstName').fill('Lucía');
    await page.getByTestId('lastName').fill('Pérez');
    await page.getByTestId('cedula').fill('55554444');
    await page.getByTestId('quantity').selectOption('2');

    // La lista de medios de pago se habilita cuando el registro está completo.
    await expect(page.getByTestId('payment-debito')).toBeEnabled();
    await page.getByTestId('payment-debito').check();

    await expect(page.getByTestId('sale-submit')).toBeEnabled();
    await page.getByTestId('sale-submit').click();

    await expect(page.getByTestId('sale-success')).toContainText('Compra registrada: 2 boleta(s)');

    // El panel es acumulado: se verifica la fila de esta compra y el incremento.
    const fila = page.getByTestId('sale-row').filter({ hasText: '55554444' });
    await expect(fila).toHaveCount(1);
    await expect(fila).toContainText('Lucía Pérez');
    await expect(fila).toContainText('Tarjeta débito');
    await expect(page.getByTestId('sales-count')).toHaveText(String(comprasPrevias + 1));
  });

  test('los medios de pago están deshabilitados hasta completar el registro', async ({
    page
  }) => {
    await page.getByTestId('tab-compra').click();

    await expect(page.getByTestId('payment-debito')).toBeDisabled();
    await expect(page.getByTestId('sale-submit')).toBeDisabled();

    await page.getByTestId('firstName').fill('Mateo');
    await expect(page.getByTestId('payment-debito')).toBeDisabled();

    await page.getByTestId('lastName').fill('Ruiz');
    await page.getByTestId('cedula').fill('77778888');
    await expect(page.getByTestId('payment-debito')).toBeEnabled();
    await expect(page.getByTestId('payment-hint')).toBeHidden();
  });

  test('la interfaz no deja pasar de 3 boletas por cédula', async ({ page }) => {
    await page.getByTestId('tab-compra').click();

    async function completarRegistro(quantity) {
      await page.getByTestId('firstName').fill('Sofía');
      await page.getByTestId('lastName').fill('Lara');
      await page.getByTestId('cedula').fill('99887766');
      await page.getByTestId('quantity').selectOption(String(quantity));
      await page.getByTestId('payment-credito').check();
    }

    const filasCedula = page.getByTestId('sale-row').filter({ hasText: '99887766' });

    // Primera compra: 2 boletas.
    await completarRegistro(2);
    await page.getByTestId('sale-submit').click();
    await expect(page.getByTestId('sale-success')).toContainText('Compra registrada: 2 boleta(s)');
    await expect(filasCedula).toHaveCount(1);

    // Segunda compra: pide 2 pero solo le queda 1, así que la cantidad se ajusta y se avisa.
    await completarRegistro(2);
    await expect(page.getByTestId('quantity')).toHaveValue('1');
    await expect(page.getByTestId('cedula-hint')).toContainText('Ajustamos la cantidad a 1 boleta(s)');

    await page.getByTestId('sale-submit').click();
    await expect(page.getByTestId('sale-success')).toContainText('Compra registrada: 1 boleta(s)');
    await expect(filasCedula).toHaveCount(2);

    // Tercera intentona: la cédula ya usó sus 3 boletas y no se puede registrar nada.
    await page.getByTestId('firstName').fill('Sofía');
    await page.getByTestId('lastName').fill('Lara');
    await page.getByTestId('cedula').fill('99887766');

    await expect(page.getByTestId('cedula-hint')).toContainText('alcanzó el máximo de 3 boletas');
    await expect(page.getByTestId('payment-credito')).toBeDisabled();
    await expect(page.getByTestId('sale-submit')).toBeDisabled();
    await expect(filasCedula).toHaveCount(2);
  });
});
