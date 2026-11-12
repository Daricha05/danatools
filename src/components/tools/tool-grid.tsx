import type { ToolDefinition } from "@/lib/tools/types";
import { ToolCard } from "./tool-card";

/** Grille responsive de cartes d'outils : 1, 2 puis 3 colonnes. */
export function ToolGrid({ tools }: { tools: readonly ToolDefinition[] }) {
  return (
    <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {tools.map((tool) => (
        <li key={tool.slug}>
          <ToolCard tool={tool} />
        </li>
      ))}
    </ul>
  );
}
