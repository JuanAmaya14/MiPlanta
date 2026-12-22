// Cada función devuelve un mensaje de error, o null si los datos son válidos.

const esFechaValida = (fecha) => {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(fecha)) return false;

  // Date convierte fechas como 2026-02-30 en 2026-03-02, por eso se compara
  const conversion = new Date(`${fecha}T00:00:00Z`);
  return (
    !Number.isNaN(conversion.getTime()) &&
    conversion.toISOString().startsWith(fecha)
  );
};

const validarRegistro = ({ humedad, temperatura }) => {
  if (!Number.isFinite(humedad) || humedad < 0 || humedad > 100) {
    return "La humedad debe ser un número entre 0 y 100";
  }
  if (!Number.isFinite(temperatura)) {
    return "La temperatura debe ser un número";
  }
  return null;
};

const validarFiltrosGrafica = ({ tipoDato, fecha1, fecha2, todoPromedio }) => {
  if (!["1", "2"].includes(tipoDato)) {
    return "tipoDato debe ser 1 (humedad) o 2 (temperatura)";
  }
  if (!esFechaValida(fecha1) || !esFechaValida(fecha2)) {
    return "Las fechas deben ser válidas y tener el formato AAAA-MM-DD";
  }
  if (!["0", "1"].includes(todoPromedio)) {
    return "todoPromedio debe ser 0 (promedio por día) o 1 (todos)";
  }
  return null;
};

module.exports = { validarRegistro, validarFiltrosGrafica };
