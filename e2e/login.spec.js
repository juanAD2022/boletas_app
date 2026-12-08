import { expect, test } from '@playwright/test';

import { ADMIN, login } from './helpers.js';

/**
 * Requisito S5 (parte de interfaz): prueba automática del login en un navegador
 * real, incluyendo la redirección automática a la segunda ventana.
 */
test.describe('Login en el navegador', () => {
  test('muestra la ventana de login con usuario y contraseña', async ({ page }) => {
    await page.goto('/');

    await expect(page.getByRole('heading', { name: 'Iniciar sesión' })).toBeVisible();
    await expect(page.getByLabel('Usuario')).toBeVisible();
    await expect(page.getByLabel('Contraseña')).toBeVisible();
    await expect(page.getByTestId('login-submit')).toBeVisible();
  });

  test('con Operario / Caliventas despliega la segunda ventana automáticamente', async ({
    page
  }) => {
    await page.goto('/');
    await page.getByTestId('username').fill(ADMIN.username);
    await page.getByTestId('password').fill(ADMIN.password);
    await page.getByTestId('login-submit').click();

    await page.waitForURL('**/app.html');

    await expect(page.getByTestId('session-user')).toHaveText(/Operario/);
    await expect(page.getByTestId('tab-eventos')).toHaveAttribute('aria-selected', 'true');
    await expect(page.getByTestId('tab-compra')).toBeVisible();
    await expect(page.getByTestId('tab-salir')).toHaveText('Cerrar sesión');
  });

  test('con contraseña incorrecta se queda en el login y avisa el error', async ({ page }) => {
    await page.goto('/');
    await page.getByTestId('username').fill('Operario');
    await page.getByTestId('password').fill('clave-incorrecta');
    await page.getByTestId('login-submit').click();

    await expect(page.getByTestId('login-error')).toBeVisible();
    await expect(page.getByTestId('login-error')).toHaveText('Usuario o contraseña incorrectos');
    await expect(page).toHaveURL(/\/(index\.html)?$/);
  });

  test('con campos vacíos no envía el formulario y avisa qué falta', async ({ page }) => {
    await page.goto('/');
    await page.getByTestId('login-submit').click();

    await expect(page.getByTestId('login-error')).toHaveText('Usuario y contraseña son obligatorios');
    await expect(page).toHaveURL(/\/(index\.html)?$/);
  });

test('la ayuda de contraseña se despliega en el lugar', async ({ page }) => {
    await page.goto('/');

    const ayuda = page.locator('#login-help');
    await expect(ayuda).toBeHidden();

    const boton = page.getByRole('button', { name: '¿Olvidaste la contraseña?' });
    await expect(boton).toHaveAttribute('aria-expanded', 'false');

    await boton.click();

    await expect(ayuda).toBeVisible();
    await expect(ayuda).toContainText('responsable del sistema');
    await expect(boton).toHaveAttribute('aria-expanded', 'true');
  });

  test('Recordarme deja una sesión de 30 días en el navegador', async ({ page, context }) => {
    await page.goto('/');
    await page.getByTestId('username').fill(ADMIN.username);
    await page.getByTestId('password').fill(ADMIN.password);
    await page.getByTestId('remember').check();
    await page.getByTestId('login-submit').click();
    await page.waitForURL('**/app.html');

    const cookies = await context.cookies();
    const sesion = cookies.find((cookie) => cookie.name === 'boletas.sid');
    expect(sesion).toBeTruthy();
    expect(sesion.httpOnly).toBe(true);

    const diasDeVida = (sesion.expires * 1000 - Date.now()) / 86_400_000;
    expect(diasDeVida).toBeGreaterThan(29);
  });

  test('la pestaña Cerrar sesión vuelve al login y bloquea la segunda ventana', async ({
    page
  }) => {
    await login(page);

    await page.getByTestId('tab-salir').click();
    await page.waitForURL('**/index.html');

    await expect(page.getByRole('heading', { name: 'Iniciar sesión' })).toBeVisible();

    await page.goto('/app.html');
    await page.waitForURL('**/index.html');
  });
});
