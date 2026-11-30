import { getFirestore, type Firestore } from "firebase-admin/firestore";
import { getFirebaseAdminApp } from "./admin.js";

/**
 * Returns the Admin SDK Firestore client for the configured Firebase project.
 * Access remains server-side; clients must not receive this Admin credential.
 */
export function getFirestoreDb(): Firestore {
  return getFirestore(getFirebaseAdminApp());
}

/**
 * Performs a lightweight authenticated request to confirm that the server can
 * reach Firestore. It does not create collections or modify user data.
 */
export async function verifyFirestoreConnection(): Promise<void> {
  await getFirestoreDb().listCollections();
}
