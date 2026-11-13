"use client";

import { useSyncExternalStore } from "react";

/**
 * Heure courante (millisecondes), mise à jour chaque seconde, uniquement dans le navigateur.
 * Renvoie `null` pendant le rendu serveur et l'hydratation : l'heure du serveur n'a pas de sens
 * pour le visiteur, et cela évite tout écart d'hydratation.
 */
let now = Date.now();
const listeners = new Set<() => void>();
let timer: ReturnType<typeof setInterval> | undefined;

function subscribe(listener: () => void) {
  listeners.add(listener);
  if (!timer) {
    now = Date.now();
    timer = setInterval(() => {
      now = Date.now();
      listeners.forEach((notify) => notify());
    }, 1000);
  }
  return () => {
    listeners.delete(listener);
    if (listeners.size === 0) {
      clearInterval(timer);
      timer = undefined;
    }
  };
}

export function useNow(): number | null {
  return useSyncExternalStore(
    subscribe,
    () => now,
    () => null,
  );
}
