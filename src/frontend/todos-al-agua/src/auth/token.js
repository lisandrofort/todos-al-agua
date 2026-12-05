// Lee el payload de un JWT y comprueba que tenga una fecha de expiración válida
// y vigente; devuelve esos datos o null si falta el token, está mal formado o venció.
// AuthProvider y useSesion la usan para reconocer y actualizar la sesión en el frontend.
// No verifica la firma ni confirma que el token sea legítimo: eso lo hace el backend.
function decodificarToken(token) {
  if (!token || typeof token !== "string") {
    return null;
  }

  const payloadCodificado = token.split(".")[1];
  if (!payloadCodificado) {
    return null;
  }

  try {
    // Convierte los símbolos de Base64URL a Base64; la "g" busca todas las apariciones.
    const base64 = payloadCodificado.replace(/-/g, "+").replace(/_/g, "/");
    const modulo = base64.length % 4;
    let relleno = "";
    if (modulo !== 0) {
      relleno = "=".repeat(4 - modulo);
    }
    const payload = JSON.parse(atob(base64 + relleno));

    if (
      typeof payload.exp !== "number" ||
      !Number.isFinite(payload.exp) ||
      payload.exp * 1000 <= Date.now()
    ) {
      return null;
    }
    return payload;
  } catch {
    return null;
  }
}

export { decodificarToken };
