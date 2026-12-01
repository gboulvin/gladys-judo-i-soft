# JUDO i-soft

Controle su descalcificador JUDO i-soft en Gladys: nivel de sal, días de sal restantes, contador de agua y ciclos de regeneración. Los datos proceden de la nube de JUDO (myjudo.eu): el equipo debe estar vinculado a su cuenta JUDO.

## Instalación

1. En Gladys, abra **Integraciones** y después la tienda de integraciones externas.
2. Busque **JUDO i-soft** y haga clic en **Instalar**.
3. Espere a que arranque el contenedor: la integración aparece en la lista.

## Configuración

Abra la pestaña **Configuración** y rellene:

- **Cuenta JUDO** y **Contraseña**: la cuenta de la aplicación JUDO. La contraseña se guarda como secreto.
- **Alerta de sal baja (días)**: el disparador «sal casi agotada» se activa por debajo de estos días de sal (14 por defecto).
- **Intervalo de actualización (s)**: frecuencia de lectura de la nube (300 por defecto, mínimo 60).

El botón **Probar la conexión** comprueba la cuenta. Después abra la pestaña Descubrimiento y añada su(s) descalcificador(es).

## Dispositivos

Cada descalcificador ofrece: nivel de sal (%), autonomía de sal (días), contador de agua (m³), regeneración en curso (sí/no) y número de regeneraciones. Todo es de solo lectura.

## Escenas y paneles

- Disparadores: **Regeneración iniciada** y **Sal casi agotada** (con el equipo y los días restantes como variables).
- Acción: **Actualizar los descalcificadores** lee la nube de inmediato y devuelve cuántos equipos han respondido.
- Widget **Descalcificador**: valores en directo por equipo, estado de la regeneración y botón de actualización.

## Ayuda

¿Una pregunta o un problema? Pregunte en el [foro de la comunidad Gladys](https://community.gladysassistant.com) o abra una incidencia en el [repositorio de GitHub](https://github.com/gboulvin/gladys-judo-i-soft/issues).
