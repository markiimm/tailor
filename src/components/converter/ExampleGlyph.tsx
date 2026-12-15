import { AppWindow, Globe, BadgeDollarSign, CreditCard, FormInput, Megaphone, MousePointerClick, PanelTop, TriangleAlert } from "lucide-react";
import type { ExampleIcon } from "@/lib/examples";

const MAP = {
  site: Globe,
  button: MousePointerClick,
  card: CreditCard,
  navbar: PanelTop,
  form: FormInput,
  modal: AppWindow,
  hero: Megaphone,
  pricing: BadgeDollarSign,
  alert: TriangleAlert,
} satisfies Record<ExampleIcon, unknown>;

export function ExampleGlyph({ icon, className }: { icon: ExampleIcon; className?: string }) {
  const Icon = MAP[icon];
  return <Icon className={className} />;
}
