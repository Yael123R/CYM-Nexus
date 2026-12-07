import { FileIcon, LayoutGridIcon, TableIcon } from "@/icons";
import type { NavItem } from "./types";

export const navItems: NavItem[] = [
  {
    icon: <LayoutGridIcon className="size-6" />,
    key: "dashboard",
    path: "/admin",
  },
  {
    icon: <TableIcon className="size-6" />,
    key: "orders",
    path: "/admin/ordenes",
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
