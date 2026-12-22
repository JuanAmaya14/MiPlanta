import contextlib
import io
import unittest
from unittest.mock import MagicMock, patch

import RaspberrySensores


class ErrorDeRed(Exception):
    """Sustituye a requests.exceptions.RequestException."""


class DetenerBucle(BaseException):
    """Interrumpe el bucle infinito de main() al llegar a sleep()."""


class CicloPrincipalTests(unittest.TestCase):
    def setUp(self):
        self.requests = MagicMock()
        self.requests.exceptions.RequestException = ErrorDeRed
        self.spi = MagicMock()
        self.spi.readbytes.return_value = [0x06, 0x40]
        self.canal = MagicMock(voltage=2.04)

    def ejecutar_un_ciclo(self):
        """Ejecuta una vuelta de main() sin hardware y devuelve lo impreso."""
        spidev = MagicMock()
        spidev.SpiDev.return_value = self.spi
        analog_in = MagicMock()
        analog_in.AnalogIn.return_value = self.canal
        modulos = {
            "board": MagicMock(),
            "busio": MagicMock(),
            "requests": self.requests,
            "spidev": spidev,
            "adafruit_ads1x15": MagicMock(),
            "adafruit_ads1x15.ads1115": MagicMock(),
            "adafruit_ads1x15.analog_in": analog_in,
        }
        salida = io.StringIO()
        with (
            patch.dict("sys.modules", modulos),
            patch("time.sleep", side_effect=DetenerBucle),
            contextlib.redirect_stdout(salida),
            self.assertRaises(DetenerBucle),
        ):
            RaspberrySensores.main()
        return salida.getvalue()

    def test_envia_la_lectura_al_servidor(self):
        self.ejecutar_un_ciclo()

        self.requests.post.assert_called_once()
        self.assertEqual(
            self.requests.post.call_args.kwargs["json"],
            {"humedad": 50, "temperatura": 50.0},
        )

    def test_la_peticion_tiene_tiempo_limite(self):
        self.ejecutar_un_ciclo()

        self.assertGreater(self.requests.post.call_args.kwargs.get("timeout", 0), 0)

    def test_no_envia_nada_con_la_termocupla_desconectada(self):
        self.spi.readbytes.return_value = [0x00, 0x04]

        self.assertIn("Termocupla desconectada", self.ejecutar_un_ciclo())
        self.requests.post.assert_not_called()

    def test_sobrevive_a_un_error_de_red(self):
        self.requests.post.side_effect = ErrorDeRed("sin red")

        self.assertIn("Error de conexión", self.ejecutar_un_ciclo())

    def test_informa_una_respuesta_http_de_error(self):
        self.requests.post.return_value.raise_for_status.side_effect = ErrorDeRed("500")

        self.assertIn("Error de conexión", self.ejecutar_un_ciclo())

    def test_sobrevive_a_un_error_de_sensores(self):
        self.spi.readbytes.side_effect = OSError("SPI")

        self.assertIn("Error con sensores", self.ejecutar_un_ciclo())


if __name__ == "__main__":
    unittest.main()
