import type { LucideIcon } from "lucide-react";
import { Calendar, Home, Map, Plane, Users } from "lucide-react";

export interface NavItem {
  /** path segment appended to /trip/[shareId], "" for the home page itself */
  segment: string;
  label: string;
  icon: LucideIcon;
}

export const NAV_ITEMS: NavItem[] = [
  { segment: "", label: "홈", icon: Home },
  { segment: "wishlist", label: "위시리스트", icon: Users },
  { segment: "map", label: "지도", icon: Map },
  { segment: "flights", label: "비행기", icon: Plane },
  { segment: "calendar", label: "캘린더", icon: Calendar },
];
