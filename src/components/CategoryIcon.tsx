import {
  Apple,
  Armchair,
  Briefcase,
  Building2,
  Cake,
  Car,
  Cpu,
  Factory,
  Footprints,
  Gem,
  GraduationCap,
  HardHat,
  Hospital,
  Hotel,
  Layers,
  Package,
  Palette,
  Pill,
  Scissors,
  Shirt,
  ShoppingBag,
  ShoppingCart,
  Smartphone,
  Sparkles,
  Store,
  Utensils,
  Wrench,
  Zap,
} from "lucide-react";

const ICON_MAP = {
  Gem,
  Sparkles,
  Shirt,
  ShoppingBag,
  Layers,
  Store,
  Package,
  ShoppingCart,
  Apple,
  Smartphone,
  Cpu,
  Armchair,
  Footprints,
  Wrench,
  Zap,
  Pill,
  Hospital,
  Utensils,
  Hotel,
  Cake,
  Car,
  Scissors,
  Building2,
  HardHat,
  Palette,
  GraduationCap,
  Factory,
  Briefcase,
};

export function CategoryIcon({
  name,
  className = "h-4 w-4",
}: {
  name?: string | null;
  className?: string;
}) {
  const Icon = (name && ICON_MAP[name as keyof typeof ICON_MAP]) || Store;
  return <Icon className={className} />;
}
