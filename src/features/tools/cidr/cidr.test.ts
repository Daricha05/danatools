import { describe, expect, it } from "vitest";
import {
  addressScope,
  computeSubnet,
  formatIPv4,
  parseCidr,
  parseIPv4,
  prefixFromMask,
  toBinary,
} from "./cidr";

const ip = (text: string) => parseIPv4(text)!;

describe("adresses IPv4", () => {
  it("lit et écrit une adresse", () => {
    expect(formatIPv4(ip("192.168.1.10"))).toBe("192.168.1.10");
    expect(formatIPv4(ip("255.255.255.255"))).toBe("255.255.255.255");
    expect(toBinary(ip("192.168.1.10"))).toBe("11000000.10101000.00000001.00001010");
  });

  it("refuse les adresses invalides", () => {
    for (const bad of ["256.1.1.1", "1.2.3", "1.2.3.4.5", "01.2.3.4", "a.b.c.d"]) {
      expect(parseIPv4(bad)).toBeNull();
    }
  });
});

describe("parseCidr", () => {
  it("accepte préfixe, masque ou adresse seule", () => {
    expect(parseCidr("192.168.1.10/24")).toEqual({ ok: true, ip: ip("192.168.1.10"), prefix: 24 });
    expect(parseCidr("10.0.0.1 255.255.0.0")).toEqual({ ok: true, ip: ip("10.0.0.1"), prefix: 16 });
    expect(parseCidr("8.8.8.8")).toEqual({ ok: true, ip: ip("8.8.8.8"), prefix: 32 });
  });

  it("explique les erreurs", () => {
    expect(parseCidr("192.168.1.10/33")).toMatchObject({
      ok: false,
      error: expect.stringMatching(/0 et 32/),
    });
    expect(parseCidr("10.0.0.1 255.0.255.0")).toMatchObject({
      ok: false,
      error: expect.stringMatching(/masque/),
    });
    expect(parseCidr("300.1.1.1/24")).toMatchObject({
      ok: false,
      error: expect.stringMatching(/IPv4 valide/),
    });
  });

  it("valide la contiguïté des masques", () => {
    expect(prefixFromMask(ip("255.255.255.0"))).toBe(24);
    expect(prefixFromMask(ip("255.255.255.255"))).toBe(32);
    expect(prefixFromMask(ip("0.0.0.0"))).toBe(0);
    expect(prefixFromMask(ip("255.0.255.0"))).toBeNull();
  });
});

describe("computeSubnet", () => {
  it("calcule un /24 classique", () => {
    const subnet = computeSubnet(ip("192.168.1.10"), 24);
    expect(formatIPv4(subnet.network)).toBe("192.168.1.0");
    expect(formatIPv4(subnet.broadcast)).toBe("192.168.1.255");
    expect(formatIPv4(subnet.mask)).toBe("255.255.255.0");
    expect(formatIPv4(subnet.wildcard)).toBe("0.0.0.255");
    expect(formatIPv4(subnet.firstHost)).toBe("192.168.1.1");
    expect(formatIPv4(subnet.lastHost)).toBe("192.168.1.254");
    expect(subnet.usableHosts).toBe(254);
    expect(subnet.scope).toBe("privée");
  });

  it("gère /31, /32 et /0", () => {
    expect(computeSubnet(ip("10.0.0.0"), 31)).toMatchObject({ usableHosts: 2, totalAddresses: 2 });
    expect(computeSubnet(ip("8.8.8.8"), 32)).toMatchObject({
      usableHosts: 1,
      network: ip("8.8.8.8"),
    });
    expect(computeSubnet(ip("1.2.3.4"), 0)).toMatchObject({
      totalAddresses: 4_294_967_296,
      network: 0,
    });
  });

  it("calcule un préfixe non aligné sur un octet", () => {
    const subnet = computeSubnet(ip("172.16.5.130"), 26);
    expect(formatIPv4(subnet.network)).toBe("172.16.5.128");
    expect(formatIPv4(subnet.broadcast)).toBe("172.16.5.191");
    expect(subnet.usableHosts).toBe(62);
  });
});

describe("addressScope", () => {
  it("classe les plages réservées", () => {
    expect(addressScope(ip("8.8.8.8"))).toBe("publique");
    expect(addressScope(ip("127.0.0.1"))).toBe("boucle locale");
    expect(addressScope(ip("169.254.1.1"))).toBe("lien local");
    expect(addressScope(ip("100.64.0.1"))).toBe("partagée (CGNAT)");
    expect(addressScope(ip("239.1.1.1"))).toBe("multicast");
    expect(addressScope(ip("172.31.255.255"))).toBe("privée");
    expect(addressScope(ip("172.32.0.1"))).toBe("publique");
  });
});
