from sensor_logic import calcular_humedad, decodificar_temperatura


IP = "192.168.1.112"
PUERTO = "3000"
TIEMPO_LIMITE_SEGUNDOS = 10


def LeerTemperatura(sensor):
    return decodificar_temperatura(sensor.readbytes(2))


def LeerHumedad(channel):
    return calcular_humedad(channel.voltage)


def main():
    import time

    import board
    import busio
    import requests
    import spidev
    from adafruit_ads1x15.ads1115 import ADS1115
    from adafruit_ads1x15.analog_in import AnalogIn

    i2c = busio.I2C(board.SCL, board.SDA)
    ads = ADS1115(i2c)
    channel = AnalogIn(ads, 0)

    spi = spidev.SpiDev()
    spi.open(0, 0)
    spi.max_speed_hz = 5000000

    while True:
        try:
            humedad = LeerHumedad(channel)
            temperatura = LeerTemperatura(spi)

            if temperatura is None:
                raise ValueError("Termocupla desconectada")

            response = requests.post(
                f"http://{IP}:{PUERTO}/crearregistro",
                json={"humedad": humedad, "temperatura": temperatura},
                timeout=TIEMPO_LIMITE_SEGUNDOS,
            )
            response.raise_for_status()
            print(response.json())
        except ValueError as error:
            print(f"\nError capturado: {error}")
        except requests.exceptions.RequestException as error:
            print("\nError de conexión con el servidor")
            print(error)
        except OSError as error:
            print("\nError con sensores (I2C o SPI)")
            print(error)
        except Exception as error:
            print(f"\nOcurrió un error inesperado: {error}")

        time.sleep(3600)


if __name__ == "__main__":
    main()
