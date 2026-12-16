import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import TrackingSteps from "./tracking-steps";

describe("TrackingSteps", () => {
  it("renderiza los tres pasos como una lista ordenada", () => {
    const html = renderToStaticMarkup(
      createElement(TrackingSteps, {
        id: "como-seguir",
        eyebrow: "Seguimiento",
        title: "Cómo seguir tu orden",
        description: "Tres pasos, sin crear una cuenta.",
        steps: [
          {
            number: "01",
            title: "Escanea el QR",
            description: "Está en el comprobante que te entregamos.",
            icon: createElement("span", null, "QR"),
          },
          {
            number: "02",
            title: "Abre el enlace",
            description: "También puedes usar el enlace privado de WhatsApp.",
            icon: createElement("span", null, "Link"),
          },
          {
            number: "03",
            title: "Revisa el avance",
            description: "Consulta el estado sin compartir datos personales.",
            icon: createElement("span", null, "Check"),
          },
        ],
      }),
    );

    expect(html).toContain('id="como-seguir"');
    expect(html).toContain("Cómo seguir tu orden");
    expect(html).toContain("Tres pasos, sin crear una cuenta.");
    expect(html).toContain("<ol");
    expect(html.match(/<li/g)).toHaveLength(3);
    expect(html).toContain("Escanea el QR");
    expect(html).toContain("Abre el enlace");
    expect(html).toContain("Revisa el avance");
    expect(html).toContain("01");
    expect(html).toContain("03");
  });
});
