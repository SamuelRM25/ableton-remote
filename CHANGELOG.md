# Registro de cambios — DAW Remote

Formato: [versionado semántico](https://semver.org/lang/es/) — MAYOR.MENOR.PARCHE.
Cada versión nueva se anota aquí arriba, con fecha.

## 1.3.1 — 2026-12-26

- Ajustes → Licencia → **Mi cuenta** abre el portal de clientes de Polar: ahí ves tu clave y tus recibos, cancelas el plan mensual o anual y liberas una computadora.

## 1.3.0 — 2026-12-26

### Pantalla para la banda
- Nueva pantalla de **solo lectura** para los demás músicos: escanean un código QR (vista Escenario → **Banda**, o Ajustes → Pantalla para la banda) y ven **Escenario**, **Letra** tipo karaoke o **Ambos**.
- La conexión de la banda usa su propia clave y la computadora rechaza cualquier orden que cambie Live, aunque alguien modifique la página.

### App en inglés
- Toda la app y el manual en **inglés**. Ajustes → Idioma: Automático (según el dispositivo), Español o English.

### Arreglos
- En pantallas angostas los nombres grandes ya no se cortan a mitad de palabra ("Puen-te").

## 1.2.2 — 2026-11-07

- Letras: al tocar una parte, la letra se queda donde estabas (ya no salta al final) y la parte entra justo en el cursor; en el iPad el teclado no se cierra.

## 1.2.1 — 2026-11-07

- Letras: botones para marcar las partes (las de la canción y las comunes: Intro, Verso 2, Coro 2, Interludio, Instrumental, Vamp, Outro… y "+ Otra"), en el lugar del cursor.
- "Coro 2" ya no se confunde con "Coro": primero busca el nombre exacto y solo después uno parecido.
- El editor dice en qué proyecto de Live se guarda la letra.

## 1.2.0 — 2026-11-07

### Letras tipo karaoke
- Lyrics por canción: modo **Setlist** (las canciones del setlist elegido, en orden) y **Todas**.
- Con **Seguir a Live** muestra la canción que suena y la letra baja sola con la línea actual resaltada.
- Las partes escritas como `[Verso]`, `[Coro]`… se sincronizan con los clips de partes; botón **Insertar partes**.
- Tamaño de letra ajustable; si mueves la letra a mano, el karaoke espera y luego retoma.

### Cada proyecto de Live con sus propios datos
- Setlists, pistas, BPM, duraciones y letras se guardan dentro del proyecto de Live, no en el iPad.
- Un proyecto nuevo empieza vacío (antes mostraba canciones de otro proyecto).
- Oferta única para traer los datos de la versión anterior; también en Ajustes → Respaldo.

### Otros
- Botón **Reanalizar** arriba: vuelve a leer toda la sesión de Live.
- Ajustes → Licencia: campo para activar una clave aunque la app no la exija.
- Logo nuevo (botón con aro LED y play) en la app, el ícono de inicio del iPad y la pestaña del navegador.
- Sitio de ventas dawremote.app en español e inglés, con términos, privacidad, reembolsos y bienvenida.
- El instalador abre la bienvenida en dawremote.app (copia local si no hay internet).
- Servidor de licencias en api.dawremote.app con MySQL y avisos de Lemon Squeezy.

## 1.1.0 — 2026-11-01

### Licencias
- Pantalla de activación: prueba gratis de 30 días (solo correo) o clave de licencia.
- La licencia queda en la computadora donde corre Live, firmada digitalmente (Ed25519) y atada a esa computadora.
- Funciona 30 días sin internet; se renueva sola cada vez que el iPad tiene conexión.
- Una licencia que vence nunca interrumpe un show: el cambio se aplica al siguiente arranque de Live.
- El script de Live rechaza el control sin licencia (no basta con modificar la app).
- Ajustes → Licencia: plan, vencimiento, verificar ahora, desactivar esta computadora.

### Actualizaciones
- Ajustes → Actualizaciones: busca, descarga e instala versiones nuevas desde el iPad.
- Cada paquete va firmado; la computadora rechaza cualquier archivo alterado.
- Se aplican la próxima vez que abres Live y no se pueden instalar mientras está reproduciendo.
- Aviso automático (una vez al día) cuando hay una versión nueva.

### Instalación
- Instalador para Mac (.pkg): copia DAWRemote a la User Library que use cada versión de Live y abre una guía de 4 pasos.
- Desinstalador incluido.
- Ajustes → Conectar otro dispositivo: código QR con la dirección de la computadora.
- La contraseña y el puerto personalizados ahora viven en `config.json` y sobreviven a las actualizaciones.

### Servidor (base de api.dawremote.app)
- Prueba, activación, renovación y desactivación de licencias; límite de computadoras por clave.
- Conectado a Lemon Squeezy (claves de compra) y claves propias `DAWR-…` para ti, testers y regalos.
- Publicación de versiones (`latest.json`) y descargas.

## 1.0.0 — 2026-11-01

Primera versión con nombre propio (antes "Ableton Remote").

### Nombre y créditos
- La app, el manual, el instalador y el script de Live pasan a llamarse **DAW Remote**.
  En Live el Control Surface aparece como **DAWRemote**.
- Ajustes → Acerca de: versión, autor (Oscar Samuel Ramírez Martínez), empresa
  (RS Software Solutions), contacto, ubicación y créditos de software libre.
- NOTICE.md con las licencias de terceros (ableton-js MIT, React, Vite, Tailwind, tipografías OFL).
- Los respaldos nuevos se llaman `daw-remote-…json`; los respaldos viejos se siguen pudiendo restaurar.

### Funciones incluidas
- Diseño "hardware de estudio": display VFD, LEDs, knobs y faders táctiles.
- Transport: REC (arrangement), Session Record, loop, click, overdub, tap tempo y dial de tempo.
- Play arranca desde la canción, parte o marca elegida aunque Live esté detenido.
- Session (grid de clips), Pads 8×8, Mixer con ruteo de Live 12, Macros + Parámetros de devices.
- Setlist: En vivo, Armar y Marcas. Encadenar canciones, loop hasta el siguiente localizador
  y entrada con conteo sincronizada al compás real (respeta cambios de compás, p. ej. un 5/4 dentro de 4/4).
- Armar setlists: varios setlists, duración exacta medida con Live (respeta cambios de tempo),
  aviso de canciones que ya están en otros setlists y meta de minutos.
- Escenario: vista grande con setlist, proyecto, canción y parte actuales, lo que sigue y el tiempo restante.
- Letras, manual integrado y respaldo/restauración de todos los datos.
- Conexión estable: reconexión automática, pantalla siempre encendida y medidores limitados a 30 Hz
  para bajar la latencia.
