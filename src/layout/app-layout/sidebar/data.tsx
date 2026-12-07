import { FileIcon, LayoutGridIcon } from "@/icons";
import type { NavItem } from "./types";

export const navItems: NavItem[] = [
  {
    icon: <LayoutGridIcon className="size-6" />,
    key: "dashboard",
    path: "/admin",
  },
  {
    icon: <FileIcon className="size-6" />,
    key: "newOrder",
    path: "/admin/orders/new",
    roles: ["administracion", "recepcion"],
  },
];

export const othersItems: NavItem[] = [];

export const supportItems: NavItem[] = [];
