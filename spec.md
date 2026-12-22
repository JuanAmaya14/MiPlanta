# Spec: Proyecto Mi Planta

## 1. Objetivo
Revisar el funcionamiento del backend, frontend y en el archivo RaspberrySensores.py, verificando que los codigos tengan buenas practicas y un codigo limpio.

## 2. Ubicación y archivos
- **Backend:** `~/Escritorio/MiPlanta/BACKEND`
- **Frontend:** `~/Escritorio/MiPlanta/FRONTEND/MiPlantaFront`
- **Archivo Python:** `[~/Escritorio/MiPlanta/RaspberrySensores/RaspberrySensores.py]`

## 3. Restricciones Técnicas
- **Lenguaje y framework Backend:** Javascript, Node JS Express
- **Lenguaje Frontend:** Javascript (jsx, React)
- **Lenguaje Modulo de lector sensores:** Python
- **Dependencias Backend y Frontend:** Usar las dependencias que estan en el archivo package.json.
- **Dependencias Python:** Usar las dependencias que estan en el archivo requirements.txt.
- **Framework de pruebas en Backend:** Usar Jest para testear y validar los servicios, logicas de negocio y/o controladores.
- **Framework de pruebas en Frontend:** Usar Vitest para testear y validar las funciones.

## 4. Criterios de aceptación (Tests obligatorios)
El agente debe escribir y pasar pruebas para:
1. Caso nominal (flujo feliz con datos válidos).
2. Casos borde (valores límite, vacíos, ceros).
3. Casos de error (verificar que se lanzan las excepciones de la sección 5).
4. Buenas practicas en el codigo.
5. Codigo limpio.
6. Manejo correcto de los errores.

## 5. Preguntas.
1. En el Backend ¿Es necesario el proxy?
2. En el backend ¿Que arquitectura es?
3. En el Frontend ¿Estan bien ordenados los components, pages y scss?
