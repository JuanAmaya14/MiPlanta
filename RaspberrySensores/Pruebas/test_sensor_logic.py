import unittest

from sensor_logic import calcular_humedad, decodificar_temperatura


class CalculoHumedadTests(unittest.TestCase):
    def test_convierte_valores_nominales_y_limites(self):
        self.assertEqual(calcular_humedad(2.04), 50)
        self.assertEqual(calcular_humedad(2.55), 0)
        self.assertEqual(calcular_humedad(1.53), 100)

    def test_limita_lecturas_fuera_del_rango(self):
        self.assertEqual(calcular_humedad(3.0), 0)
        self.assertEqual(calcular_humedad(1.0), 100)

    def test_rechaza_puntos_de_calibracion_iguales(self):
        with self.assertRaises(ValueError):
            calcular_humedad(2.0, voltaje_aire=2.0, voltaje_agua=2.0)


class DecodificacionTemperaturaTests(unittest.TestCase):
    def test_decodifica_lectura_nominal(self):
        self.assertEqual(decodificar_temperatura([0x06, 0x40]), 50.0)

    def test_indica_termocupla_desconectada(self):
        self.assertIsNone(decodificar_temperatura([0x00, 0x04]))

    def test_rechaza_lectura_incompleta(self):
        with self.assertRaises(ValueError):
            decodificar_temperatura([0x06])


if __name__ == "__main__":
    unittest.main()
