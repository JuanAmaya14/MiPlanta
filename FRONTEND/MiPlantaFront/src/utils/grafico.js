export function formatearFecha(fecha, promedio) {
  if (promedio === "1") {
    return new Date(fecha).toLocaleString("es-ES", {
      dateStyle: "short",
      timeStyle: "short",
    });
  }

  return fecha.split("T")[0];
}

export function extraerDatosGrafica(registros, todoPromedio) {
  if (!Array.isArray(registros)) {
    throw new TypeError("Los datos de la gráfica deben ser una lista");
  }

  return {
    fecha: registros.map((registro) =>
      formatearFecha(registro.fecha, todoPromedio),
    ),
    dato: registros.map(
      (registro) => registro.promedio ?? registro.humedad ?? registro.temperatura,
    ),
  };
}
