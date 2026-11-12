import { describe, expect, it } from "vitest";
import { cn } from "./utils";

describe("cn", () => {
  it("ignore les valeurs fausses", () => {
    expect(cn("a", false, null, undefined, "b")).toBe("a b");
  });

  it("résout les conflits Tailwind en gardant la dernière classe", () => {
    expect(cn("px-2 py-1", "px-4")).toBe("py-1 px-4");
    expect(cn("bg-primary", "bg-card")).toBe("bg-card");
  });
});
