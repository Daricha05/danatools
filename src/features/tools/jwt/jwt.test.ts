import { describe, expect, it } from "vitest";
import { encodeBase64 } from "@/features/tools/base64/base64";
import { decodeJwt, isUnsigned, jwtStatus } from "./jwt";

const segment = (value: unknown) => encodeBase64(JSON.stringify(value), true);
const token = (header: unknown, payload: unknown, signature = "c2lnbmF0dXJl") =>
  `${segment(header)}.${segment(payload)}.${signature}`;

// Jeton d'exemple de jwt.io (HS256).
const JWT_IO =
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxMjM0NTY3ODkwIiwibmFtZSI6IkpvaG4gRG9lIiwiaWF0IjoxNTE2MjM5MDIyfQ.SflKxwRJSMeKKF2QT4fwpMeJf36POk6yJV_adQssw5c";

describe("decodeJwt", () => {
  it("décode l'en-tête et le contenu d'un jeton standard", () => {
    expect(decodeJwt(JWT_IO)).toEqual({
      ok: true,
      value: {
        header: { alg: "HS256", typ: "JWT" },
        payload: { sub: "1234567890", name: "John Doe", iat: 1516239022 },
        signature: "SflKxwRJSMeKKF2QT4fwpMeJf36POk6yJV_adQssw5c",
      },
    });
  });

  it("accepte le préfixe « Bearer » et les accents", () => {
    const result = decodeJwt(`Bearer ${token({ alg: "HS256" }, { name: "Rakoto Andrianaivo é" })}`);
    expect(result.ok && result.value.payload.name).toBe("Rakoto Andrianaivo é");
  });

  it("explique les jetons mal formés", () => {
    expect(decodeJwt("abc.def")).toMatchObject({
      ok: false,
      error: expect.stringMatching(/en a 2/),
    });
    expect(decodeJwt("!!!.e30.x")).toMatchObject({
      ok: false,
      error: expect.stringMatching(/en-tête/),
    });
    expect(
      decodeJwt(`${segment({ alg: "HS256" })}.${encodeBase64("pas du json", true)}.x`),
    ).toMatchObject({
      ok: false,
      error: expect.stringMatching(/JSON valide/),
    });
    expect(decodeJwt(`${segment([1, 2])}.${segment({})}.x`)).toMatchObject({
      ok: false,
      error: expect.stringMatching(/objet JSON/),
    });
  });
});

describe("jwtStatus", () => {
  const now = Date.UTC(2026, 10, 13); // millisecondes
  const s = now / 1000;

  it("détermine la validité temporelle", () => {
    expect(jwtStatus({ exp: s + 60 }, now)).toBe("valid");
    expect(jwtStatus({ exp: s - 60 }, now)).toBe("expired");
    expect(jwtStatus({ nbf: s + 60, exp: s + 120 }, now)).toBe("not-yet-valid");
    expect(jwtStatus({ iat: s }, now)).toBe("no-expiry");
  });

  it("repère les jetons non signés", () => {
    expect(isUnsigned({ alg: "none" })).toBe(true);
    expect(isUnsigned({ alg: "RS256" })).toBe(false);
  });
});
