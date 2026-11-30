/**
 * A player's identity belongs to the account, never to a device or character.
 * accountId is generated once by the server and must never be derived from a
 * display name, device identifier, or selected in-game character.
 */
export type AccountId = string & { readonly __brand: "AccountId" };
export type CharacterId = string & { readonly __brand: "CharacterId" };
export type DeviceInstallationId = string & {
  readonly __brand: "DeviceInstallationId";
};

export interface Account {
  readonly accountId: AccountId;
  readonly createdAt: string;
  status: "active" | "suspended" | "closed";
}

/** Public name can change; accountId cannot. */
export interface PlayerProfile {
  readonly accountId: AccountId;
  displayName: string;
  displayNameNormalized: string;
  readonly createdAt: string;
  updatedAt: string;
}

/** A character is owned by an account but has its own stable identity. */
export interface PlayerCharacter {
  readonly characterId: CharacterId;
  readonly ownerAccountId: AccountId;
  displayName: string;
  createdAt: string;
}

/** A device is only a connection origin, never the player's identity. */
export interface DeviceRegistration {
  readonly deviceInstallationId: DeviceInstallationId;
  readonly accountId: AccountId;
  label?: string;
  firstSeenAt: string;
  lastSeenAt: string;
}

/** One account may have multiple active sessions on different devices. */
export interface AccountSession {
  readonly sessionId: string;
  readonly accountId: AccountId;
  readonly deviceInstallationId?: DeviceInstallationId;
  createdAt: string;
  expiresAt: string;
  revokedAt?: string;
}

export function normalizeDisplayName(value: string): string {
  return value.normalize("NFKC").trim().replace(/\s+/g, " ").toLocaleLowerCase("pt-BR");
}

export function validateDisplayName(value: string): string | null {
  const clean = value.normalize("NFKC").trim().replace(/\s+/g, " ");
  const length = [...clean].length;

  if (length < 3 || length > 24) {
    return "Display name must contain between 3 and 24 characters.";
  }
  if (!/^[\p{L}\p{N}_ -]+$/u.test(clean)) {
    return "Display name contains unsupported characters.";
  }
  return null;
}
