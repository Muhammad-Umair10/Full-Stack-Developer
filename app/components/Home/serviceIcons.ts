import type { ComponentType } from "react";
import {
  BarChart3,
  Code2,
  Cpu,
  Database,
  Globe,
  Layers,
  Lightbulb,
  Monitor,
  MonitorSmartphone,
  Server,
  ShoppingBag,
  Smartphone,
  Sparkles,
  Wrench,
} from "lucide-react";

export const SERVICE_ICON_OPTIONS: Record<
  string,
  { label: string; Icon: ComponentType<{ className?: string }> }
> = {
  MonitorSmartphone: { label: "Responsive", Icon: MonitorSmartphone },
  Monitor: { label: "Monitor", Icon: Monitor },
  Smartphone: { label: "Mobile / App", Icon: Smartphone },
  Code2: { label: "Code", Icon: Code2 },
  ShoppingBag: { label: "Commerce", Icon: ShoppingBag },
  Database: { label: "Database", Icon: Database },
  Layers: { label: "Layers", Icon: Layers },
  Cpu: { label: "System / CPU", Icon: Cpu },
  Globe: { label: "Web / Globe", Icon: Globe },
  Sparkles: { label: "Sparkles", Icon: Sparkles },
  Server: { label: "Server", Icon: Server },
  Wrench: { label: "Engineering", Icon: Wrench },
  BarChart3: { label: "Analytics", Icon: BarChart3 },
  Lightbulb: { label: "Strategy", Icon: Lightbulb },
};
