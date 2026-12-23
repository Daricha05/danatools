import {
  ArrowLeftRightIcon,
  BinaryIcon,
  BoxIcon,
  BracesIcon,
  ClipboardListIcon,
  Clock3Icon,
  FileTextIcon,
  FingerprintIcon,
  FolderLockIcon,
  HashIcon,
  KeyRoundIcon,
  Link2Icon,
  NetworkIcon,
  PaletteIcon,
  PercentIcon,
  QrCodeIcon,
  RegexIcon,
  ServerIcon,
  TicketIcon,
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
  binary: BinaryIcon,
  link: Link2Icon,
  fingerprint: FingerprintIcon,
  hash: HashIcon,
  regex: RegexIcon,
  ticket: TicketIcon,
  clock: Clock3Icon,
  "folder-lock": FolderLockIcon,
  network: NetworkIcon,
  server: ServerIcon,
  palette: PaletteIcon,
  box: BoxIcon,
};

/** Icône d'un outil à partir de son nom dans le registre (décorative par défaut). */
export function ToolIcon({ name, ...props }: { name: ToolIconName } & LucideProps) {
  const Icon = icons[name];
  return <Icon aria-hidden="true" strokeWidth={1.75} {...props} />;
}
