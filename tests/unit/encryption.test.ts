import { describe, it, expect, beforeEach } from "vitest";
import { encrypt, decrypt, generateToken, hash, verifyHash } from "@/lib/encryption";

describe("encryption", () => {
  beforeEach(() => {
    process.env.ENCRYPTION_MASTER_KEY = "0Vmvtlz89FVb2nMheuGklTd5U3hAlDnWUKZYf8dOgOY=";
  });

  it("encrypts and decrypts a value", () => {
    const plaintext = "sk_test_1234567890";
    const encrypted = encrypt(plaintext);
    expect(encrypted).not.toBe(plaintext);
    expect(decrypt(encrypted)).toBe(plaintext);
  });

  it("produces different ciphertext for same plaintext", () => {
    const a = encrypt("hello");
    const b = encrypt("hello");
    expect(a).not.toBe(b);
    expect(decrypt(a)).toBe("hello");
    expect(decrypt(b)).toBe("hello");
  });

  it("generates a token", () => {
    const token = generateToken();
    expect(token).toHaveLength(64);
    expect(/^[0-9a-f]+$/.test(token)).toBe(true);
  });

  it("hashes and verifies", () => {
    const h = hash("password");
    expect(verifyHash("password", h)).toBe(true);
    expect(verifyHash("wrong", h)).toBe(false);
  });
});
