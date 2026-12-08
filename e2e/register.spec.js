import { expect, test } from '@playwright/test';

let sequence = 0;

function uniqueUsername() {
  sequence += 1;
  return `op${Date.now()}${sequence}`;
}

/** Requisito S8/S8a: alta pública desde el login y acceso inmediato tras ingresar. */
test.describe('Registro de operarios en el navegador', () => {
  test('crea una cuenta, vuelve al login con confirmación y abre la app al ingresar', async ({
    page
  }) => {
    const username = uniqueUsername();
    const password = 'ClaveSegura123';

    await page.goto('/');
    await page.getByTestId('register-link').click();

    await expect(page).toHaveURL(/\/register\.html$/);
    await expect(page.getByRole('heading', { name: 'Crear cuenta' })).toBeVisible();
    await page.getByLabel('Usuario').fill(username);
    await page.getByLabel('Contraseña', { exact: true }).fill(password);
    await page.getByLabel('Repetir contraseña').fill(password);
    await page.getByTestId('register-submit').click();

    await page.waitForURL('**/index.html?registered=1');
    await expect(page.getByRole('status')).toHaveText(
      'Cuenta creada. Iniciá sesión con tu nuevo usuario.'
    );

    await page.getByTestId('username').fill(username);
    await page.getByTestId('password').fill(password);
    await page.getByTestId('login-submit').click();

    await page.waitForURL('**/app.html');
    await expect(page.getByTestId('session-user')).toContainText(username);
    await expect(page.getByTestId('tab-eventos')).toBeVisible();
    await expect(page.getByTestId('tab-compra')).toBeVisible();
  });

  test('avisa en el navegador cuando las contraseñas no coinciden', async ({ page }) => {
    await page.goto('/register.html');
    await page.getByLabel('Usuario').fill(uniqueUsername());
    await page.getByLabel('Contraseña', { exact: true }).fill('ClaveSegura123');
    await page.getByLabel('Repetir contraseña').fill('OtraClave123');
    await page.getByTestId('register-submit').click();

    await expect(page.getByTestId('register-error')).toHaveText('Las contraseñas no coinciden');
    await expect(page.getByLabel('Repetir contraseña')).toHaveAttribute('aria-invalid', 'true');
    await expect(page).toHaveURL(/\/register\.html$/);
  });
});
