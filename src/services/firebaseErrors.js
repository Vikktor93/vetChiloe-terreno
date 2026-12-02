export function mensajeErrorFirebase(error) {
  const codigo =
    typeof error === "object" && error !== null && "code" in error
      ? error.code
      : undefined;

  if (codigo === "auth/configuration-not-found") {
    return "Firebase Authentication no está configurado para este proyecto. En Firebase Console, abre Authentication y selecciona Comenzar.";
  }
  if (codigo === "auth/operation-not-allowed") {
    return "El acceso anónimo está deshabilitado. En Firebase Console, habilita Authentication > Método de acceso > Anónimo.";
  }
  if (codigo === "permission-denied") {
    return "Firestore rechazó la operación. Publica las reglas de seguridad del proyecto y vuelve a intentarlo.";
  }
  if (codigo === "not-found") {
    return "No se encontró la base de datos de Firestore. Crea la base (default) en Firebase Console.";
  }
  if (error instanceof Error) {
    return error.message;
  }
  return "Ocurrió un error al conectarse con Firebase. Inténtalo nuevamente.";
}
