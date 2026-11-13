"use client";

import { useEffect, useRef, useState } from "react";
import type { RegexRequest, RegexResult } from "./regex";

/** Délai au-delà duquel l'expression est jugée trop coûteuse et le worker interrompu. */
export const REGEX_TIMEOUT_MS = 1500;

const TIMEOUT_RESULT: RegexResult = {
  ok: false,
  error:
    "Délai dépassé : cette expression est trop coûteuse sur ce texte (retour arrière catastrophique). Simplifiez-la, par exemple en évitant les quantificateurs imbriqués comme (a+)+.",
};

export type RegexRunState = { result: RegexResult | null; pending: boolean };

/** Exécute la requête dans un Web Worker, avec anti-rebond et délai maximal. */
export function useRegexWorker(request: RegexRequest): RegexRunState {
  const [state, setState] = useState<RegexRunState>({ result: null, pending: false });
  const workerRef = useRef<Worker | null>(null);
  const requestId = useRef(0);
  const { pattern, flags, text, replacement } = request;

  useEffect(() => {
    const id = ++requestId.current;
    let timeout: ReturnType<typeof setTimeout> | undefined;

    const debounce = setTimeout(() => {
      if (pattern === "") {
        setState({ result: null, pending: false });
        return;
      }
      setState((current) => ({ ...current, pending: true }));
      if (!workerRef.current) {
        workerRef.current = new Worker(new URL("./regex.worker.ts", import.meta.url), {
          type: "module",
        });
      }
      const worker = workerRef.current;
      worker.onmessage = (event: MessageEvent<{ id: number; result: RegexResult }>) => {
        if (event.data.id !== requestId.current) return;
        clearTimeout(timeout);
        setState({ result: event.data.result, pending: false });
      };
      timeout = setTimeout(() => {
        if (id !== requestId.current) return;
        worker.terminate();
        workerRef.current = null;
        setState({ result: TIMEOUT_RESULT, pending: false });
      }, REGEX_TIMEOUT_MS);
      worker.postMessage({ id, request: { pattern, flags, text, replacement } });
    }, 150);

    return () => {
      clearTimeout(debounce);
      clearTimeout(timeout);
    };
  }, [pattern, flags, text, replacement]);

  useEffect(
    () => () => {
      workerRef.current?.terminate();
      workerRef.current = null;
    },
    [],
  );

  return state;
}
