jest.mock("../src/config/Conexiondb", () => ({
  sequelize: { query: jest.fn() },
}));

const { sequelize } = require("../src/config/Conexiondb");
const controller = require("../src/controller/controlador");

const filtrosValidos = {
  tipoDato: "1",
  fecha1: "2026-01-01",
  fecha2: "2026-01-31",
  todoPromedio: "0",
};

describe("controlador de registros", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    jest.spyOn(console, "error").mockImplementation(() => {});
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  test("guarda humedad y temperatura, incluyendo valores cero", async () => {
    sequelize.query.mockResolvedValue([
      { mensaje: "Registro insertado exitosamente" },
    ]);

    await expect(
      controller.postRegistro({ humedad: 0, temperatura: 0 }),
    ).resolves.toEqual({
      resultado: { mensaje: "Registro insertado exitosamente" },
    });
    expect(sequelize.query).toHaveBeenCalledWith(
      "CALL GuardarRegistro(?, ?)",
      { replacements: [0, 0] },
    );
  });

  test("consulta datos de gráfica con todos los filtros", async () => {
    const registros = [{ fecha: "2026-01-01", promedio: 0 }];
    sequelize.query.mockResolvedValue(registros);

    await expect(
      controller.getDatosGrafica(filtrosValidos),
    ).resolves.toBe(registros);
    expect(sequelize.query).toHaveBeenCalledWith(
      "CALL obtenerDatosParaGrafica(?, ?, ?, ?)",
      { replacements: ["1", "2026-01-01", "2026-01-31", "0"] },
    );
  });

  test.each([
    ["getAllRegistros", "CALL ListasRegistros;"],
    ["getUltimoRegistro", "CALL UltimoRegistro;"],
    ["getRangoFechas", "CALL ObtenerRangoFechas;"],
    ["getPromedios", "CALL obtenerPromedios;"],
  ])("%s devuelve el resultado de su procedimiento", async (metodo, sql) => {
    const filas = [];
    sequelize.query.mockResolvedValue(filas);

    await expect(controller[metodo]()).resolves.toBe(filas);
    expect(sequelize.query).toHaveBeenCalledWith(sql);
  });

  test.each([
    ["sin cuerpo", undefined],
    ["cuerpo vacío", {}],
    ["humedad nula", { humedad: null, temperatura: 20 }],
    ["humedad de texto", { humedad: "abc", temperatura: 20 }],
    ["humedad menor que 0", { humedad: -1, temperatura: 20 }],
    ["humedad mayor que 100", { humedad: 101, temperatura: 20 }],
    ["sin temperatura", { humedad: 50 }],
    ["temperatura NaN", { humedad: 50, temperatura: NaN }],
  ])("rechaza un registro inválido: %s", async (_caso, registro) => {
    await expect(controller.postRegistro(registro)).resolves.toEqual({
      error: expect.any(String),
    });
    expect(sequelize.query).not.toHaveBeenCalled();
  });

  test("acepta el límite superior de humedad y temperaturas negativas", async () => {
    sequelize.query.mockResolvedValue([{ mensaje: "ok" }]);

    await expect(
      controller.postRegistro({ humedad: 100, temperatura: -5.5 }),
    ).resolves.toEqual({ resultado: { mensaje: "ok" } });
  });

  test.each([
    ["tipoDato fuera de rango", { tipoDato: "0" }],
    ["tipoDato ausente", { tipoDato: undefined }],
    ["fecha vacía", { fecha1: "" }],
    ["fecha con otro formato", { fecha2: "31/01/2026" }],
    ["fecha inexistente", { fecha2: "2026-02-30" }],
    ["mes inexistente", { fecha2: "2026-13-01" }],
    ["todoPromedio inválido", { todoPromedio: "2" }],
  ])("rechaza filtros inválidos: %s", async (_caso, cambio) => {
    await expect(
      controller.getDatosGrafica({ ...filtrosValidos, ...cambio }),
    ).resolves.toEqual({ error: expect.any(String) });
    expect(sequelize.query).not.toHaveBeenCalled();
  });

  test.each([
    ["getAllRegistros", () => controller.getAllRegistros()],
    ["postRegistro", () => controller.postRegistro({ humedad: 50, temperatura: 20 })],
    [
      "getUltimoRegistro",
      () => controller.getUltimoRegistro(),
    ],
    ["getDatosGrafica", () => controller.getDatosGrafica(filtrosValidos)],
    ["getRangoFechas", () => controller.getRangoFechas()],
    ["getPromedios", () => controller.getPromedios()],
  ])("propaga errores de base de datos en %s", async (nombre, invocar) => {
    const error = new Error("base de datos no disponible");
    sequelize.query.mockRejectedValue(error);

    await expect(invocar()).rejects.toBe(error);
    expect(console.error).toHaveBeenCalledWith(`Error en ${nombre}:`, error);
  });
});
