# Account identity and cross-device continuity

## Non-negotiable identity rule

The account is the permanent player identity. A device, game installation, session, display name, and selected character are separate records.

- Signing in on another phone resolves to the same server-owned `accountId`.
- Signing out and signing in with another account resolves to a different `accountId`.
- Changing the public display name updates the profile, not the immutable `accountId`.
- Reinstalling the game does not delete server-side account, profile, character, ship, or progression data.
- A device installation identifier is telemetry/session metadata only. It must never be used as an account key.
- A character belongs to an account and has its own stable `characterId`; switching characters does not create a new account.

## Identity mapping

The authentication provider proves who signed in. The Universe server maps the verified pair `issuer + subject` to its own permanent `accountId`. This keeps the universe identity independent from a particular login provider and allows a future provider migration without changing player identity.

The client must not be allowed to choose or overwrite `accountId`. The server derives it only after verifying the provider credential.

## Sessions and devices

An account can have multiple sessions at once, such as a phone and a tablet. Each session has its own `sessionId`, expiry, and optional device-installation reference. Revoking one session signs out that session; account-wide revocation invalidates all sessions.

Device records can be listed or removed by the account owner. Removing a device does not delete the account or its universe data.

## Public names

`displayName` is editable and is not a primary key. The normalized form is used for uniqueness/search policy. Renaming a player must not change ownership references, character IDs, ship IDs, inventory, progression, or history.

The final name-reservation policy (global uniqueness, cooldown, and moderation rules) must be decided before enabling public renames.

## Security boundary

The account repository stores durable records. Authentication is delegated to a verified identity adapter; this repository does not implement password storage or duplicate the separate login-provider work. Session secrets must be high entropy, stored hashed at rest, transmitted only over TLS/WSS, and revocable.

## Implementation status

This commit defines the domain model and persistence interfaces only. It does not yet connect an authentication provider or database, issue real session tokens, or expose account-management endpoints. Those steps require a durable database and the chosen authentication adapter.
