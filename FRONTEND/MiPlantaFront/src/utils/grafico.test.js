import { describe, expect, it } from "vitest";
import { describirModo, extraerDatosGrafica, formatearFecha } from "./grafico";

describe("utilidades de gráficas", () => {
  it("muestra solo la fecha en el modo de promedio por día", () => {
    expect(formatearFecha("2026-05-04T12:30:00.000Z", "0")).toBe("2026-05-04");
  });

  it("muestra fecha y hora en el modo de todos los registros", () => {
    const fecha = "2026-05-04T12:30:00.000Z";
    expect(formatearFecha(fecha, "1")).toBe(
      new Date(fecha).toLocaleString("es-ES", {
        dateStyle: "short",
        timeStyle: "short",
      }),
    );
  });

  it("describe el modo igual que las opciones del formulario", () => {
    expect(describirModo("0")).toBe("promedio por dia");
    expect(describirModo("1")).toBe("todos los registros");
  });

  it("extrae datos manteniendo los valores numéricos cero", () => {
    expect(
      extraerDatosGrafica([
        { fecha: "2026-05-04", humedad: 0 },
        { fecha: "2026-05-05", promedio: 0 },
        { fecha: "2026-05-06", temperatura: 18.5 },
      ], "0"),
    ).toEqual({
      fecha: ["2026-05-04", "2026-05-05", "2026-05-06"],
      dato: [0, 0, 18.5],
    });
  });

  it("devuelve arreglos vacíos cuando la consulta no tiene registros", () => {
    expect(extraerDatosGrafica([], "0")).toEqual({ fecha: [], dato: [] });
  });

  it("rechaza respuestas que no contienen una lista de registros", () => {
    expect(() => extraerDatosGrafica(null, "0")).toThrow(TypeError);
  });
});
