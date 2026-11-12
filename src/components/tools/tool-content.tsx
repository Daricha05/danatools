import { ChevronDownIcon } from "lucide-react";
import type { ToolContent } from "@/lib/tools/content";

/**
 * Sections éditoriales d'une page outil : utilité, mode d'emploi, exemple et FAQ.
 * La FAQ utilise <details> : accessible au clavier et lisible sans JavaScript.
 */
export function ToolContentSections({ content }: { content: ToolContent }) {
  return (
    <div className="mx-auto flex max-w-3xl flex-col gap-12">
      <section aria-labelledby="mode-emploi">
        <h2 id="mode-emploi" className="text-2xl font-bold tracking-tight">
          Comment ça marche
        </h2>
        <p className="mt-3 leading-relaxed text-muted-foreground">{content.intro}</p>
        <ol className="mt-5 flex flex-col gap-3">
          {content.steps.map((step, index) => (
            <li key={step} className="flex gap-3">
              <span
                aria-hidden="true"
                className="flex size-7 shrink-0 items-center justify-center rounded-full bg-accent text-sm font-semibold text-accent-foreground"
              >
                {index + 1}
              </span>
              <span className="pt-0.5 leading-relaxed">{step}</span>
            </li>
          ))}
        </ol>
      </section>

      {content.example ? (
        <section aria-labelledby="exemple">
          <h2 id="exemple" className="text-2xl font-bold tracking-tight">
            Exemple
          </h2>
          <div className="mt-4 rounded-xl border border-border bg-card p-5">
            <p className="font-semibold">{content.example.title}</p>
            <p className="mt-2 leading-relaxed text-muted-foreground">{content.example.body}</p>
          </div>
        </section>
      ) : null}

      {content.faq.length > 0 ? (
        <section aria-labelledby="faq">
          <h2 id="faq" className="text-2xl font-bold tracking-tight">
            Questions fréquentes
          </h2>
          <div className="mt-4 divide-y divide-border rounded-xl border border-border bg-card">
            {content.faq.map((item) => (
              <details key={item.question} className="group px-5 py-4">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-medium [&::-webkit-details-marker]:hidden">
                  {item.question}
                  <ChevronDownIcon
                    aria-hidden="true"
                    className="size-4 shrink-0 text-muted-foreground transition-transform group-open:rotate-180"
                  />
                </summary>
                <p className="mt-3 leading-relaxed text-muted-foreground">{item.answer}</p>
              </details>
            ))}
          </div>
        </section>
      ) : null}
    </div>
  );
}
