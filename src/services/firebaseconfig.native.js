import AsyncStorage from "@react-native-async-storage/async-storage";
import {
  getAuth,
  getReactNativePersistence,
  initializeAuth,
  signInAnonymously,
} from "firebase/auth";
import { app, db } from "./firebaseApp";

let auth;
try {
  auth = initializeAuth(app, {
    persistence: getReactNativePersistence(AsyncStorage),
  });
} catch (error) {
  if (error?.code !== "auth/already-initialized") {
    throw error;
  }
  auth = getAuth(app);
}

export { auth, db };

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
