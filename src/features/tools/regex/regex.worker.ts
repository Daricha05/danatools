import { runRegex, type RegexRequest } from "./regex";

/**
 * Exécute l'expression hors du fil principal : si elle provoque un « retour arrière
 * catastrophique », la page reste utilisable et le worker est simplement interrompu.
 */
const scope = self as unknown as {
  onmessage: ((event: MessageEvent<{ id: number; request: RegexRequest }>) => void) | null;
  postMessage: (message: unknown) => void;
};

scope.onmessage = (event) => {
  scope.postMessage({ id: event.data.id, result: runRegex(event.data.request) });
};
