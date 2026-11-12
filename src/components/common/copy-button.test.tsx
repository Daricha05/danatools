import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { CopyButton } from "./copy-button";

function mockClipboard(writeText: (text: string) => Promise<void>) {
  Object.defineProperty(navigator, "clipboard", {
    value: { writeText },
    configurable: true,
  });
}

afterEach(() => {
  vi.useRealTimers();
});

describe("CopyButton", () => {
  it("copie la valeur et confirme, puis revient à l'état initial", async () => {
    vi.useFakeTimers();
    const writeText = vi.fn().mockResolvedValue(undefined);
    mockClipboard(writeText);

    render(<CopyButton value="ABC-123" />);
    await act(async () => {
      fireEvent.click(screen.getByRole("button", { name: "Copier" }));
    });

    expect(writeText).toHaveBeenCalledWith("ABC-123");
    expect(screen.getByRole("button", { name: "Copié" })).toBeInTheDocument();

    act(() => {
      vi.advanceTimersByTime(2000);
    });
    expect(screen.getByRole("button", { name: "Copier" })).toBeInTheDocument();
  });

  it("calcule la valeur au moment du clic", async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    mockClipboard(writeText);

    render(<CopyButton value={() => "valeur calculée"} />);
    await act(async () => {
      fireEvent.click(screen.getByRole("button"));
    });
    expect(writeText).toHaveBeenCalledWith("valeur calculée");
  });

  it("signale un échec de copie", async () => {
    mockClipboard(vi.fn().mockRejectedValue(new Error("refusé")));

    render(<CopyButton value="x" />);
    await act(async () => {
      fireEvent.click(screen.getByRole("button"));
    });
    expect(screen.getByRole("button", { name: "Échec de la copie" })).toBeInTheDocument();
  });
});
