import { getAuth, signInAnonymously } from "firebase/auth";
import { app, db } from "./firebaseApp";

export const auth = getAuth(app);
export { db };

let autenticacionPendiente;
export function asegurarSesionFirebase() {
  if (auth.currentUser) {
    return Promise.resolve(auth.currentUser);
  }
  if (!autenticacionPendiente) {
    autenticacionPendiente = auth
      .authStateReady()
      .then(() =>
        auth.currentUser
          ? auth.currentUser
          : signInAnonymously(auth).then(({ user }) => user),
      )
      .finally(() => {
        autenticacionPendiente = undefined;
      });
  }
  return autenticacionPendiente;
}
