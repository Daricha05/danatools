import {
  ArrowLeftRightIcon,
  BracesIcon,
  ClipboardListIcon,
  FileTextIcon,
  KeyRoundIcon,
  PercentIcon,
  QrCodeIcon,
  TrendingUpIcon,
  type LucideIcon,
  type LucideProps,
} from "lucide-react";
import type { ToolIconName } from "@/lib/tools/types";

const icons: Record<ToolIconName, LucideIcon> = {
  "file-text": FileTextIcon,
  "clipboard-list": ClipboardListIcon,
  percent: PercentIcon,
  "trending-up": TrendingUpIcon,
  "arrow-left-right": ArrowLeftRightIcon,
  "qr-code": QrCodeIcon,
  braces: BracesIcon,
  "key-round": KeyRoundIcon,
};

/** Icône d'un outil à partir de son nom dans le registre (décorative par défaut). */
export function ToolIcon({ name, ...props }: { name: ToolIconName } & LucideProps) {
  const Icon = icons[name];
  return <Icon aria-hidden="true" strokeWidth={1.75} {...props} />;
}
