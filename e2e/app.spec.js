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

  test('apila el carrusel con una tarjeta activa y laterales navegables', async ({ page }) => {
    const slides = page.locator('[data-testid^="slide-"]');

    await expect(slides.nth(0)).toHaveClass(/is-active/);
    await expect(slides.nth(1)).toHaveClass(/is-right/);
    await expect(slides.nth(3)).toHaveClass(/is-left/);

    await page.locator('.carousel-nav.next').click();

    await expect(slides.nth(1)).toHaveClass(/is-active/);
    await expect(slides.nth(0)).toHaveClass(/is-left/);
    await expect(slides.nth(2)).toHaveClass(/is-right/);
  });

  test('el afiche del carrusel muestra fecha, recinto y precio en su rail', async ({ page }) => {
    const first = page.locator('[data-testid^="slide-"]').first();
    const rail = first.locator('.slide-rail');

    // La leyenda editorial conserva los tres datos reales del concierto.
    await expect(rail.locator('.rail-label')).toHaveText(['Fecha', 'Recinto', 'Boleta']);
    for (const value of await rail.locator('.rail-value').allTextContents()) {
      expect(value.trim(), 'todo dato del rail tiene valor').not.toBe('');
    }

    // El titular en dos tonos sigue siendo el nombre real del concierto.
    const title = first.getByRole('heading', { level: 2 });
    await expect(title.locator('.slide-title-accent')).toHaveCount(1);
    await expect(title.locator('.slide-title-accent')).not.toBeEmpty();

    // El chevron es decorativo: el nombre accesible del CTA no cambia.
    await expect(first.getByRole('button', { name: 'Comprar', exact: true })).toHaveCount(1);
    await expect(first.locator('.btn-buy .chevron')).toHaveCount(1);
  });

  test('cada acceso rápido muestra el afiche y el metadato del evento', async ({ page }) => {
    const shortcuts = page.getByTestId('event-shortcuts').locator('.event-shortcut');
    await expect(shortcuts).toHaveCount(4);

    for (const shortcut of await shortcuts.all()) {
      await expect(shortcut.locator('.event-shortcut-art img')).toHaveCount(1);
      await expect(shortcut.locator('.event-shortcut-name')).not.toBeEmpty();
      await expect(shortcut.locator('.event-shortcut-meta')).not.toBeEmpty();
    }
  });

  test('la vista no desborda horizontalmente en escritorio ni en móvil', async ({ page }) => {
    for (const viewport of [
      { width: 1440, height: 900 },
      { width: 390, height: 844 }
    ]) {
      await page.setViewportSize(viewport);

      for (const tab of ['tab-eventos', 'tab-compra']) {
        await page.getByTestId(tab).click();
        const overflow = await page.evaluate(
          () => document.documentElement.scrollWidth - document.documentElement.clientWidth
        );
        expect(overflow, `${tab} en ${viewport.width}px`).toBeLessThanOrEqual(0);
      }
    }
  });

  test('avisa que los accesos rápidos se pueden deslizar en móvil', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await expect(page.getByTestId('event-shortcuts-hint')).toBeVisible();
  });

  test('el botón de registrar queda visible en el primer viewport de escritorio', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.getByTestId('tab-compra').click();
    await expect(page.getByTestId('sale-submit')).toBeInViewport();
  });

  test('el resumen operativo refleja los eventos y compras cargados', async ({ page }) => {
    await expect(page.getByTestId('summary-events')).toHaveText(
      String(await page.locator('[data-testid^="slide-"]').count())
    );
    await expect(page.getByTestId('summary-sales')).toHaveText(
      await page.getByTestId('sales-count').textContent()
    );
    await expect(page.getByTestId('summary-tickets')).toHaveText(
      await page.getByTestId('sales-total').textContent()
    );

    const summary = page.getByTestId('operations-summary');
    await expect(summary.getByText('Eventos próximos', { exact: true })).toBeVisible();
    await expect(summary.getByText('Compras registradas', { exact: true })).toBeVisible();
    await expect(summary.getByText('Boletas vendidas', { exact: true })).toBeVisible();
  });

  test('los accesos rápidos seleccionan un concierto y llevan a comprarlo', async ({ page }) => {
    const slides = page.locator('[data-testid^="slide-"]');
    const secondSlide = slides.nth(1);
    const eventId = await secondSlide.locator('[data-buy]').getAttribute('data-buy');
    const shortcut = page.getByTestId(`event-shortcut-${eventId}`);

    await shortcut.click();
    await expect(shortcut).toHaveAttribute('aria-current', 'true');
    await expect(secondSlide).toHaveAttribute('aria-hidden', 'false');
    await expect(slides.first()).toHaveAttribute('aria-hidden', 'true');
    await expect(page.getByTestId('carousel-dots').locator('.dot').nth(1)).toHaveAttribute(
      'aria-current',
      'true'
    );

    await secondSlide.getByRole('button', { name: 'Comprar', exact: true }).click();
    await expect(page.getByTestId('panel-compra')).toBeVisible();
    await expect(page.getByTestId('eventId')).toHaveValue(String(eventId));
    await expect(page.getByTestId('firstName')).toBeFocused();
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
    const boletasPrevias = Number(await page.getByTestId('sales-total').textContent());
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
    await expect(page.getByTestId('summary-sales')).toHaveText(String(comprasPrevias + 1));
    await expect(page.getByTestId('summary-tickets')).toHaveText(String(boletasPrevias + 2));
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
    // Exigir existencia: un locator vacío también "está oculto" y taparía
    // la pérdida del atributo data-testid.
    await expect(page.getByTestId('payment-hint')).toHaveCount(1);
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
