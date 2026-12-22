def calcular_humedad(voltaje, voltaje_aire=2.55, voltaje_agua=1.53):
    if voltaje_aire == voltaje_agua:
        raise ValueError("Los voltajes de calibración deben ser distintos")

    porcentaje = (voltaje_aire - voltaje) / (voltaje_aire - voltaje_agua) * 100
    return round(max(0, min(100, porcentaje)))


def decodificar_temperatura(datos):
    if len(datos) != 2:
        raise ValueError("La lectura de temperatura debe contener dos bytes")

    valor = (datos[0] << 8) | datos[1]
    if valor & 0x4:
        return None

    return (valor >> 3) * 0.25
