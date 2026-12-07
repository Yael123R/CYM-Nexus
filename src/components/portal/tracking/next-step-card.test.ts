import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import NextStepCard from "./next-step-card";

describe("NextStepCard", () => {
  it("renderiza el título y la indicación para el cliente", () => {
    const html = renderToStaticMarkup(
      createElement(NextStepCard, {
        title: "¿Qué sigue?",
        description:
          "Estamos revisando tu equipo. Te contactaremos por WhatsApp con el diagnóstico.",
      }),
    );

    expect(html).toContain("¿Qué sigue?");
    expect(html).toContain(
      "Estamos revisando tu equipo. Te contactaremos por WhatsApp con el diagnóstico.",
    );
  });
});
