/**
 * Deja pasar solo peticiones con sesión iniciada.
 * La protección vive en el servidor: deshabilitar el JavaScript del navegador o
 * llamar la API a mano no alcanza para entrar.
 */
export function requireAuth(req, res, next) {
  if (req.session?.user) return next();
  return res.status(401).json({ error: 'Sesión no iniciada' });
}
