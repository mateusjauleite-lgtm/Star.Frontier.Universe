import type { DecodedIdToken } from "firebase-admin/auth";
import { getFirebaseAuth } from "./admin.js";

/**
 * A Firebase identity is trusted only after Admin SDK signature, issuer,
 * audience and expiry validation. Revocation is checked as well.
 */
export interface VerifiedFirebaseIdentity {
  readonly issuer: string;
  readonly subject: string;
  readonly email: string | null;
  readonly emailVerified: boolean;
}

export async function verifyFirebaseIdToken(
  idToken: string
): Promise<{ decodedToken: DecodedIdToken; identity: VerifiedFirebaseIdentity }> {
  if (!idToken || idToken.length > 16_384) {
    throw new Error("A valid Firebase ID token is required.");
  }

  const decodedToken = await getFirebaseAuth().verifyIdToken(idToken, true);
  const issuer = decodedToken.iss;

  if (typeof issuer !== "string" || typeof decodedToken.uid !== "string") {
    throw new Error("Firebase token is missing required identity claims.");
  }

  return {
    decodedToken,
    identity: {
      issuer,
      subject: decodedToken.uid,
      email: typeof decodedToken.email === "string" ? decodedToken.email : null,
      emailVerified: decodedToken.email_verified === true
    }
  };
}
