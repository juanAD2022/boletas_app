export const ADMIN = { username: 'Operario', password: 'Caliventas' };

/** Inicia sesión desde el formulario y espera la segunda ventana. */
export async function login(page, credentials = ADMIN) {
  await page.goto('/');
  await page.getByTestId('username').fill(credentials.username);
  await page.getByTestId('password').fill(credentials.password);
  await page.getByTestId('login-submit').click();
  await page.waitForURL('**/app.html');
}
