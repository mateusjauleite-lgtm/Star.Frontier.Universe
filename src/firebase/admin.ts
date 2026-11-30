import {
  applicationDefault,
  getApps,
  initializeApp,
  type App
} from "firebase-admin/app";
import { getAuth } from "firebase-admin/auth";
import { env } from "../config/env.js";

/**
 * Lazily initializes the Admin SDK. Credentials are supplied by the runtime
 * (Application Default Credentials), never stored in source control.
 */
export function getFirebaseAdminApp(): App {
  if (!env.firebaseProjectId) {
    throw new Error("FIREBASE_PROJECT_ID is required for Firebase operations.");
  }

  const existing = getApps().find((app) => app.name === "[DEFAULT]");
  if (existing) return existing;

  return initializeApp({
    credential: applicationDefault(),
    projectId: env.firebaseProjectId
  });
}

export function getFirebaseAuth() {
  return getAuth(getFirebaseAdminApp());
}
