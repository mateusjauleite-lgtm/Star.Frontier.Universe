import type {
  Account,
  AccountId,
  AccountSession,
  DeviceRegistration,
  PlayerProfile
} from "./account.js";

/**
 * Persistence ports. Implementations will be backed by a durable database.
 * Never use an in-memory map as the source of truth for production accounts.
 */
export interface AccountRepository {
  findAccountById(accountId: AccountId): Promise<Account | null>;
  findProfileByAccountId(accountId: AccountId): Promise<PlayerProfile | null>;
  saveAccount(account: Account): Promise<void>;
  saveProfile(profile: PlayerProfile): Promise<void>;
}

export interface SessionRepository {
  findSessionById(sessionId: string): Promise<AccountSession | null>;
  saveSession(session: AccountSession): Promise<void>;
  revokeSession(sessionId: string, revokedAt: string): Promise<void>;
  revokeAllSessions(accountId: AccountId, revokedAt: string): Promise<void>;
}

export interface DeviceRepository {
  upsertDevice(device: DeviceRegistration): Promise<void>;
  listDevices(accountId: AccountId): Promise<DeviceRegistration[]>;
  removeDevice(accountId: AccountId, deviceInstallationId: string): Promise<void>;
}

/**
 * Authentication provider integration belongs behind this boundary.
 * The adapter must verify credentials and return a trusted external subject.
 * Raw passwords or unverified client claims must never reach account services.
 */
export interface VerifiedExternalIdentity {
  readonly issuer: string;
  readonly subject: string;
}

export interface ExternalIdentityRepository {
  resolveAccountId(identity: VerifiedExternalIdentity): Promise<AccountId | null>;
  linkIdentity(identity: VerifiedExternalIdentity, accountId: AccountId): Promise<void>;
}
