export function formatearFecha(fecha, todoPromedio) {
  if (todoPromedio === "1") {
    return new Date(fecha).toLocaleString("es-ES", {
      dateStyle: "short",
      timeStyle: "short",
    });
  }

  return fecha.split("T")[0];
}

// "0" es promedio por día y "1" todos los registros, igual que en el backend
export function describirModo(todoPromedio) {
  return todoPromedio === "1" ? "todos los registros" : "promedio por dia";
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
