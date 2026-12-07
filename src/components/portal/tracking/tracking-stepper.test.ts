import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import TrackingStepper from "./tracking-stepper";

const stateLabels = {
  completed: "Completado",
  current: "Actual",
  pending: "Pendiente",
  attention: "Atención",
};

describe("TrackingStepper", () => {
  it("renderiza las etapas con estado actual accesible", () => {
    const html = renderToStaticMarkup(
      createElement(TrackingStepper, {
        title: "Progreso de la orden",
        ariaLabel: "Etapas de la orden",
        steps: [
          { key: "received", label: "Equipo recibido", state: "completed" },
          { key: "diagnosis", label: "En diagnóstico", state: "current" },
          {
            key: "diagnosisResult",
            label: "Resultado del diagnóstico",
            state: "pending",
          },
        ],
        stateLabels,
        attention: false,
        attentionTitle: "No pudimos determinar la etapa",
        attentionDescription: "Escríbenos por WhatsApp para ayudarte.",
      }),
    );

    expect(html).toContain('aria-label="Etapas de la orden"');
    expect(html).toContain('aria-current="step"');
    expect(html).toContain("Equipo recibido");
    expect(html).toContain("Completado");
    expect(html).toContain("Actual");
    expect(html).toContain("Pendiente");
    expect(html).not.toContain("No pudimos determinar la etapa");
  });

  it("renderiza el aviso de atención aunque no haya etapas", () => {
    const html = renderToStaticMarkup(
      createElement(TrackingStepper, {
        title: "Progreso de la orden",
        ariaLabel: "Etapas de la orden",
        steps: [],
        stateLabels,
        attention: true,
        attentionTitle: "No pudimos determinar la etapa",
        attentionDescription: "Escríbenos por WhatsApp para ayudarte.",
      }),
    );

    expect(html).toContain('role="status"');
    expect(html).toContain("No pudimos determinar la etapa");
  });

  it("renderiza el aviso de atención sin marcar una etapa actual", () => {
    const html = renderToStaticMarkup(
      createElement(TrackingStepper, {
        title: "Progreso de la orden",
        ariaLabel: "Etapas de la orden",
        steps: [
          { key: "received", label: "Equipo recibido", state: "attention" },
          { key: "diagnosis", label: "En diagnóstico", state: "pending" },
        ],
        stateLabels,
        attention: true,
        attentionTitle: "No pudimos determinar la etapa",
        attentionDescription: "Escríbenos por WhatsApp para ayudarte.",
      }),
    );

    expect(html).toContain('role="status"');
    expect(html).toContain("No pudimos determinar la etapa");
    expect(html).toContain("Escríbenos por WhatsApp para ayudarte.");
    expect(html).toContain("Atención");
    expect(html).not.toContain('aria-current="step"');
  });
});
