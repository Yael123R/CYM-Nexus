import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import AccessCard from "./access-card";

describe("AccessCard", () => {
  it("renderiza el título, la descripción y la acción", () => {
    const html = renderToStaticMarkup(
      createElement(
        AccessCard,
        {
          title: "Para clientes",
          description:
            "Escanea el QR de tu comprobante o abre el enlace privado.",
          icon: createElement("span", null, "QR"),
        },
        createElement("a", { href: "#como-seguir" }, "Ver pasos"),
      ),
    );

    expect(html).toContain("Para clientes");
    expect(html).toContain(
      "Escanea el QR de tu comprobante o abre el enlace privado.",
    );
    expect(html).toContain('href="#como-seguir"');
    expect(html).toContain("Ver pasos");
  });

  it("marca el contenedor como artículo con etiqueta accesible", () => {
    const html = renderToStaticMarkup(
      createElement(AccessCard, {
        title: "Para personal CYM",
        description: "Accede al panel operativo.",
        icon: createElement("span", null, "Lock"),
      }),
    );

    expect(html).toContain("<article");
    expect(html).toContain("Para personal CYM");
    expect(html).toContain("Accede al panel operativo.");
  });
});
