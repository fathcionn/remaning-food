import {
  Beef,
  Bell,
  Cake,
  Coffee,
  Croissant,
  Gift,
  LayoutDashboard,
  type LucideIcon,
  type LucideProps,
  MapPin,
  Pizza,
  QrCode,
  Salad,
  Scale,
  ShoppingBasket,
  Sparkles,
  Star,
  Tag,
  Timer,
  TrendingUp,
  Users,
  Wallet,
} from "lucide-react";

// Maps the string `icon` keys used in messages/*.json to Lucide components.
const map: Record<string, LucideIcon> = {
  croissant: Croissant,
  beef: Beef,
  cake: Cake,
  coffee: Coffee,
  pizza: Pizza,
  "shopping-basket": ShoppingBasket,
  salad: Salad,
  gift: Gift,
  timer: Timer,
  "map-pin": MapPin,
  "qr-code": QrCode,
  bell: Bell,
  star: Star,
  "trending-up": TrendingUp,
  users: Users,
  tag: Tag,
  "layout-dashboard": LayoutDashboard,
  wallet: Wallet,
  scale: Scale,
  sparkles: Sparkles,
};

export function Icon({ name, ...rest }: { name: string } & LucideProps) {
  const Cmp = map[name] ?? Sparkles;
  return <Cmp {...rest} />;
}
