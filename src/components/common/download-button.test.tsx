import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { DownloadButton } from "./download-button";

describe("DownloadButton", () => {
  const createObjectURL = vi.fn(() => "blob:fake");
  const revokeObjectURL = vi.fn();
  let clickSpy: ReturnType<typeof vi.spyOn>;
  let downloaded: string | undefined;

  beforeEach(() => {
    downloaded = undefined;
    Object.assign(URL, { createObjectURL, revokeObjectURL });
    clickSpy = vi.spyOn(HTMLAnchorElement.prototype, "click").mockImplementation(function (
      this: HTMLAnchorElement,
    ) {
      downloaded = this.download;
    });
  });

  afterEach(() => {
    clickSpy.mockRestore();
    createObjectURL.mockClear();
  });

  it("génère le contenu et déclenche le téléchargement avec le bon nom", async () => {
    const blob = new Blob(["{}"], { type: "application/json" });
    render(<DownloadButton filename="donnees.json" getContent={() => blob} />);

    await act(async () => {
      fireEvent.click(screen.getByRole("button", { name: "Télécharger" }));
    });

    expect(createObjectURL).toHaveBeenCalledWith(blob);
    expect(downloaded).toBe("donnees.json");
    expect(screen.getByRole("button")).not.toBeDisabled();
  });

  it("affiche une erreur si la génération échoue", async () => {
    render(
      <DownloadButton
        filename="facture.pdf"
        getContent={() => Promise.reject(new Error("échec"))}
      />,
    );

    await act(async () => {
      fireEvent.click(screen.getByRole("button"));
    });

    expect(screen.getByText(/n'a pas pu être généré/)).toBeInTheDocument();
    expect(downloaded).toBeUndefined();
  });
});
