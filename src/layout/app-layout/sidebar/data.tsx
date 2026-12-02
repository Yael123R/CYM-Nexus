import { LayoutGridIcon } from "@/icons";
import type { NavItem } from "./types";

export const navItems: NavItem[] = [
  {
    icon: <LayoutGridIcon className="size-6" />,
    key: "dashboard",
    path: "/admin",
  },
];

export const othersItems: NavItem[] = [];

export const supportItems: NavItem[] = [];
