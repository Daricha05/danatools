import { describe, expect, it } from "vitest";
import {
  fromOctal,
  fromSymbolic,
  parsePermissions,
  permissionWarnings,
  symbolicCommand,
  toOctal,
  toSymbolic,
} from "./chmod";

describe("conversions", () => {
  it.each([
    ["755", "rwxr-xr-x", "u=rwx,g=rx,o=rx"],
    ["644", "rw-r--r--", "u=rw,g=r,o=r"],
    ["600", "rw-------", "u=rw,g=,o="],
    ["777", "rwxrwxrwx", "u=rwx,g=rwx,o=rwx"],
    ["4755", "rwsr-xr-x", "u=rwxs,g=rx,o=rx"],
    ["2750", "rwxr-s---", "u=rwx,g=rxs,o="],
    ["1777", "rwxrwxrwt", "u=rwx,g=rwx,o=rwxt"],
    ["1644", "rw-r--r-T", "u=rw,g=r,o=rt"],
  ])("%s ↔ %s", (octal, symbolic, command) => {
    const permissions = fromOctal(octal)!;
    expect(toSymbolic(permissions)).toBe(symbolic);
    expect(symbolicCommand(permissions)).toBe(command);
    expect(toOctal(fromSymbolic(symbolic)!)).toBe(octal);
  });

  it("accepte le type de fichier et le préfixe 0o", () => {
    expect(toOctal(fromSymbolic("drwxr-x---")!)).toBe("750");
    expect(toOctal(fromOctal("0o0644")!)).toBe("644");
  });

  it("refuse les notations invalides", () => {
    expect(parsePermissions("789")).toBeNull();
    expect(parsePermissions("rwxrwx")).toBeNull();
    expect(parsePermissions("12")).toBeNull();
  });
});

describe("permissionWarnings", () => {
  it("signale l'écriture pour tous et les bits setuid/setgid", () => {
    expect(permissionWarnings(fromOctal("777")!)).toHaveLength(1);
    expect(permissionWarnings(fromOctal("4755")!)[0]).toMatch(/setuid/);
    expect(permissionWarnings(fromOctal("644")!)).toEqual([]);
  });
});
