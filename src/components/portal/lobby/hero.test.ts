import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import Hero from "./hero";

describe("Hero", () => {
  it("renderiza el mensaje principal, las acciones y la vista previa", () => {
    const html = renderToStaticMarkup(
      createElement(
        Hero,
        {
          badge: "Servicio técnico y garantías RMA",
          title: "Tu servicio técnico, siempre a la vista.",
          description: "Sigue el avance de tu equipo con un enlace privado.",
          note: "No compartas tu enlace de seguimiento.",
          previewEyebrow: "Vista del cliente",
          previewBadge: "Ejemplo",
          previewTitle: "Seguimiento de tu orden",
          previewDescription: "Servicio técnico",
          previewCaption: "El estado se actualiza desde el taller.",
          previewSteps: [
            { label: "Equipo recibido", state: "done" },
            { label: "En diagnóstico", state: "current" },
            { label: "Listo para entrega", state: "pending" },
          ],
          decoration: createElement("span", null, "grid"),
        },
        createElement("a", { href: "/admin" }, "Acceso del personal"),
      ),
    );

    expect(html).toContain("Servicio técnico y garantías RMA");
    expect(html).toContain("Tu servicio técnico, siempre a la vista.");
    expect(html).toContain('href="/admin"');
    expect(html).toContain("Acceso del personal");
    expect(html).toContain("Seguimiento de tu orden");
    expect(html).toContain("Equipo recibido");
    expect(html).toContain("En diagnóstico");
    expect(html).toContain("Listo para entrega");
    expect(html).toContain("El estado se actualiza desde el taller.");
  });
});
