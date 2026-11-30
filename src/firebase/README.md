# Firebase server credentials

The Universe server uses Firebase Admin SDK with Application Default Credentials.

## Local development

1. Set `FIREBASE_PROJECT_ID=starfrontieruniverse` in your local `.env`.
2. In Google Cloud, create/use a dedicated service account with only the permissions required by this server.
3. Keep its JSON key outside this repository, with restricted filesystem access.
4. Set `GOOGLE_APPLICATION_CREDENTIALS` to the absolute path of that file.
5. Never paste the private key into source code, chat, issue trackers, or commit it to Git.

The server's `/ready` endpoint makes an authenticated, read-only Firestore request. It should return HTTP 200 only when the project ID and credentials are valid and Firestore is reachable.

## Hosted environments

Prefer an attached runtime service identity / workload identity over a downloaded JSON key. Grant only the required Firestore and Firebase Authentication permissions.

## Security boundary

- The Admin SDK is server-only and bypasses Firestore Security Rules. Protect the server identity with IAM.
- Do not expose Admin SDK credentials to the game client.
- Do not accept a client-provided `accountId`, email, or role as proof of identity or authorization.
- Firebase UID will be mapped to a server-generated immutable `accountId` in a later account-service step.
- No collections or documents are created by this connection layer.
