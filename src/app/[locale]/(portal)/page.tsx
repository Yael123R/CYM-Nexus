import PortalLobby from "@/components/portal/lobby";
import type { Metadata } from "next";

import { WHATSAPP_URL } from "./portal-constants";

export const metadata: Metadata = {
  title: "Seguimiento de órdenes",
  description:
    "Sigue el avance de tu servicio técnico o garantía con el QR o enlace privado de CYM.",
};

export default function PortalHomePage() {
  return <PortalLobby whatsappUrl={WHATSAPP_URL} />;
}
