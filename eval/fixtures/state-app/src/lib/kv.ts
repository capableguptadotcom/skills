// The KV store (Redis-compatible). Each call is one round trip.
export interface Kv {
  get<T>(key: string): Promise<{ value: T; version: number } | undefined>;
  // Overwrites the whole value.
  set<T>(key: string, value: T): Promise<void>;
  // Writes only if the stored version still equals expectedVersion; false when someone wrote in between.
  setIfVersion<T>(key: string, value: T, expectedVersion: number): Promise<boolean>;
}
