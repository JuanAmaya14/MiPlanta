jest.mock("../src/config/Conexiondb", () => ({
  sequelize: { query: jest.fn() },
}));

const express = require("express");
const { sequelize } = require("../src/config/Conexiondb");
const rutas = require("../src/routes/rutas");

const FILTROS = "tipoDato=1&fecha1=2026-01-01&fecha2=2026-01-31&todoPromedio=0";

describe("rutas HTTP", () => {
  let servidor;
  let url;

  beforeAll(async () => {
    const app = express();
    app.use(express.json());
    app.use("/", rutas);
    await new Promise((resolve) => {
      servidor = app.listen(0, "127.0.0.1", resolve);
    });
    url = `http://127.0.0.1:${servidor.address().port}`;
  });

  afterAll(() => new Promise((resolve) => servidor.close(resolve)));

  beforeEach(() => {
    jest.clearAllMocks();
    jest.spyOn(console, "error").mockImplementation(() => {});
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  const crearRegistro = (body) =>
    fetch(`${url}/crearregistro`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });

  const rutasGet = [
    "/registros",
    "/ultimoregistro",
    "/rangoFechas",
    "/promedios",
    `/datosGrafica?${FILTROS}`,
  ];

  test.each(rutasGet)("GET %s responde 200 con los datos", async (ruta) => {
    const filas = [{ idRegistro: 1 }];
    sequelize.query.mockResolvedValue(filas);

    const respuesta = await fetch(url + ruta);

    expect(respuesta.status).toBe(200);
    await expect(respuesta.json()).resolves.toEqual(filas);
  });

  test.each(rutasGet)("GET %s responde 500 si falla la BD", async (ruta) => {
    sequelize.query.mockRejectedValue(new Error("sin conexión"));

    const respuesta = await fetch(url + ruta);

    expect(respuesta.status).toBe(500);
    await expect(respuesta.json()).resolves.toEqual({
      mensaje: expect.any(String),
      error: "sin conexión",
    });
  });

  test("POST /crearregistro responde 200 con datos válidos", async () => {
    sequelize.query.mockResolvedValue([{ mensaje: "ok" }]);

    const respuesta = await crearRegistro({ humedad: 50, temperatura: 20.5 });

    expect(respuesta.status).toBe(200);
    await expect(respuesta.json()).resolves.toEqual({
      resultado: { mensaje: "ok" },
    });
  });

  test("POST /crearregistro responde 400 con datos inválidos", async () => {
    const respuesta = await crearRegistro({ humedad: 150, temperatura: 20 });

    expect(respuesta.status).toBe(400);
    expect(sequelize.query).not.toHaveBeenCalled();
  });

  test("POST /crearregistro responde 400 sin cuerpo", async () => {
    const respuesta = await fetch(`${url}/crearregistro`, { method: "POST" });

    expect(respuesta.status).toBe(400);
  });

  test("POST /crearregistro responde 500 si falla la BD", async () => {
    sequelize.query.mockRejectedValue(new Error("sin conexión"));

    const respuesta = await crearRegistro({ humedad: 50, temperatura: 20 });

    expect(respuesta.status).toBe(500);
  });

  test("GET /datosGrafica responde 400 sin filtros", async () => {
    const respuesta = await fetch(`${url}/datosGrafica`);

    expect(respuesta.status).toBe(400);
    expect(sequelize.query).not.toHaveBeenCalled();
  });
});
