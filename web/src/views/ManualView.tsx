import { useState } from "react";
import { IconChevronDown } from "../components/icons";
import { APP } from "../lib/app-info";
import { lang } from "../lib/i18n";
import { SECTIONS_EN } from "./ManualView.en";

export interface Section {
  title: string;
  body: React.ReactNode;
}

const SECTIONS: Section[] = [
  {
    title: "Qué es esta app",
    body: (
      <>
        <p>
          <strong>DAW Remote</strong> es un control remoto total de <strong>Ableton Live 12</strong> desde
          cualquier dispositivo en tu misma red WiFi (iPad, teléfono,
          computadora). El Mac donde corre Live hace de servidor; el resto
          son controles táctiles.
        </p>
        <p>
          Requisitos: Live abierto, <code>DAWRemote</code> activo como Control
          Surface (Preferences → Link / Tempo / MIDI) y ambos dispositivos
          en el mismo WiFi, abriendo <code>http://IP-DEL-MAC:39031/</code>.
        </p>
      </>
    ),
  },
  {
    title: "Transport (barra inferior, siempre visible)",
    body: (
      <>
        <p>
          La barra de abajo <strong>nunca desaparece</strong>, estés en la
          vista que estés:
        </p>
        <ul>
          <li><strong>◀◀ / ▶▶</strong> — saltar a la marca (cue) anterior / siguiente del arrangement.</li>
          <li><strong>STOP (■)</strong> — para la reproducción.</li>
          <li><strong>PLAY (▶ grande)</strong> — reproduce / pausa. Se ilumina verde sonando.</li>
          <li><strong>REC (●)</strong> — el botón de grabación principal de Live (grabar en el arreglo). Si el transporte está parado, arranca a grabar. El anillo rojo parpadea mientras graba.</li>
          <li><strong>SESSION (● en cuadro)</strong> — Session Record: graba clips nuevos en los tracks armados (R).</li>
          <li><strong>LOOP</strong> — repite el rango del arrangement.</li>
          <li><strong>CLICK</strong> — metrónomo.</li>
          <li><strong>OVR</strong> — overdub del arreglo (en pantallas anchas).</li>
          <li><strong>Tempo (display ámbar)</strong> — arrastra hacia arriba/abajo sobre el número para cambiar BPM: lento = décimas, rápido = BPM enteros. Doble toque redondea. <strong>TAP</strong> marca el tempo a mano.</li>
        </ul>
      </>
    ),
  },
  {
    title: "Session: la cuadrícula de clips",
    body: (
      <>
        <p>
          Es el espejo táctil del <strong>Session View de Live</strong> (la
          cuadrícula, no el timeline). <strong>Columnas = tracks</strong>,{" "}
          <strong>filas = scenes</strong>.
        </p>
        <ul>
          <li><strong>Tocar una celda con color</strong> = lanzar ese clip (respeta tu quantización de lanzamiento).</li>
          <li><strong>Columna derecha (Scene 1, 2…)</strong> = disparar TODA la fila de una vez.</li>
          <li><strong>Celdas vacías</strong> = igual que en Live: si el track está armado (R), tocarla <strong>empieza a grabar un clip ahí</strong>; si no, para lo que suene en ese track.</li>
          <li><strong>Clip encendido con borde blanco y ▶ brillante</strong> = sonando. <strong>Borde rojo y punto parpadeando</strong> = grabando. <strong>▶ parpadeando</strong> = disparado, entra en el próximo tiempo de lanzamiento.</li>
          <li><strong>■ en el header del track</strong> = parar lo que suene en ese track.</li>
          <li><strong>Botón Borrar</strong> (arriba) = modo editar: los clips y scenes se marcan en rojo y <strong>tocarlos los elimina de Live</strong>. Toca <strong>Listo</strong> para salir. Nada se borra sin entrar a este modo a propósito.</li>
          <li><strong>Mantener presionado un clip sonando</strong> (click derecho / long-press) = pararlo.</li>
          <li><strong>M / S / R</strong> del header = mute, solo, arm. En tracks de grupo la <strong>R no aparece</strong> (Live no permite armarlos).</li>
          <li>El mini-fader del header es el volumen (doble toque = 0 dB); los LED verdes son el medidor real.</li>
        </ul>
        <p>Tip de escenario: deja esta vista abierta durante el set — ves de un vistazo qué suena en cada track.</p>
      </>
    ),
  },
  {
    title: "Pads: disparadores 8×8",
    body: (
      <>
        <p>
          64 pads reasignables para disparar clips sin mirar la cuadrícula.
          Toca <strong>Asignar</strong>, luego toca el pad que quieras, elige
          track y escena y pulsa <strong>Asignar</strong> (salta solo al pad
          siguiente). <strong>Vaciar</strong> lo libera y <strong>Auto 8×8</strong>
          copia las primeras 8 pistas × 8 escenas de la Session. Cada pad se
          retroilumina con el color del clip y brilla mientras suena.
        </p>
      </>
    ),
  },
  {
    title: "Setlist · En vivo: las partes de cada canción",
    body: (
      <>
        <p>
          Setlist tiene tres pestañas: <strong>En vivo</strong>, <strong>Armar</strong> y <strong>Marcas</strong>.
          En <strong>Pistas</strong> eliges la pista MIDI de canciones (un clip por canción, con su nombre)
          y de dónde salen las partes: otra <strong>pista MIDI</strong> con clips por parte, o los
          <strong> marcadores de Live</strong> que caen dentro de cada canción.
        </p>
        <ul>
          <li>Los clips pueden estar en la <strong>Session</strong> o en el <strong>Arreglo</strong>; la app detecta dónde están.</li>
          <li>Arriba van tus canciones (en el orden del setlist activo) con su duración. ◀ / ▶▶ pasan a la anterior / siguiente.</li>
          <li>En el <strong>Arreglo</strong>, tocar una parte mueve la reproducción ahí <strong>en el siguiente compás</strong>, sin salirse del tiempo; si está parado, la deja lista para Play.</li>
          <li>⟳ en cada parte = <em>Loop hasta el siguiente localizador</em> para esa parte. Tócalo otra vez para quitarlo.</li>
          <li><strong>Encadenar</strong>: al terminar una canción salta sola, a tiempo, al inicio de la siguiente del setlist (aunque esté en otro lugar del arreglo).</li>
          <li><strong>Seguir a Live</strong>: cambia de canción sola según lo que suena. <strong>Elegir partes</strong>: escoges a mano cuáles y en qué orden.</li>
        </ul>
      </>
    ),
  },
  {
    title: "Setlist · Armar: el orden y el tiempo del set",
    body: (
      <>
        <ul>
          <li>A la derecha están las canciones de tu pista; <strong>+</strong> las agrega al setlist. <strong>Todas</strong> las pone en el orden del set.</li>
          <li>Duración = largo del clip MIDI de la canción ÷ su BPM. Si una canción va a otro tempo, escríbelo en su casilla BPM (Live no deja leer la automatización de tempo).</li>
          <li>Con <strong>Tiempo disponible</strong> ves cuánto te sobra o te pasas. Cada canción dice a qué minuto empieza.</li>
          <li>Puedes tener varios setlists (+ Nuevo, Renombrar, Borrar). Se guardan dentro del proyecto de Live, así que el iPad y el teléfono ven lo mismo.</li>
        </ul>
      </>
    ),
  },
  {
    title: "Escenario: para que la banda lo lea de lejos",
    body: (
      <>
        <p>
          Canción, parte que suena (enorme, con su color), la que sigue y luces
          de tiempo (la roja es el 1 de cada compás). Usa las pistas de la vista
          Canción; si no están configuradas, usa las marcas del arreglo y cuenta
          cuántos compases faltan para la siguiente.
        </p>
        <p>
          En otro iPad o teléfono abre la misma dirección terminada en
          <code> #escenario</code> (por ejemplo <code>http://192.168.1.94:39031/#escenario</code>):
          solo se ve esta pantalla, sin menús.
        </p>
      </>
    ),
  },
  {
    title: "Pantalla para la banda (solo lectura)",
    body: (
      <>
        <p>
          Para los demás músicos: toca <strong>Banda</strong> en la vista Escenario (o ve a Ajustes → Pantalla para la
          banda) y que escaneen el código QR con su teléfono o iPad, en el mismo WiFi.
        </p>
        <ul>
          <li>Ven <strong>Escenario</strong> (canción, parte, la que sigue, compás y luces de tiempo), <strong>Letra</strong> (tipo karaoke, baja sola) o <strong>Ambos</strong> a la vez en pantallas grandes. Cada quien elige y ajusta el tamaño de la letra.</li>
          <li>Es <strong>solo lectura</strong>: no hay transporte ni menús, y la computadora rechaza cualquier orden que cambie Live desde esa conexión, aunque alguien edite la página.</li>
          <li>El enlace lleva una clave propia de la banda, distinta de tu contraseña. Puede conectarse toda la banda a la vez.</li>
        </ul>
      </>
    ),
  },
  {
    title: "Mixer: mezcla completa + MAIN",
    body: (
      <>
        <ul>
          <li>Cada tira llena su espacio: <strong>fader de volumen</strong> (arrastra), <strong>medidor estéreo</strong>, <strong>M/S/R</strong>, <strong>knob de pan</strong> y valor en dB.</li>
          <li><strong>MAIN</strong> (primera tira, borde verde) = el master. Sin M/S/R porque el master no los tiene.</li>
          <li>Después de tus tracks vienen los <strong>returns</strong> (borde lila, ↵). Todo lo demás funciona igual en ellos.</li>
          <li><strong>Sends</strong> despliega los envíos; <strong>I/O</strong> despliega entrada/salida (tipo + canal) para rutear cada track.</li>
          <li><strong>+ Audio / + MIDI / + Return</strong> crean canales al final. <strong>Doble-tap al nombre</strong> renombra; en ese modo la ✕ borra (pide confirmación tocando dos veces).</li>
          <li>Los faders se mueven al instante al arrastrar y Live confirma el valor enseguida (modo optimista).</li>
        </ul>
      </>
    ),
  },
  {
    title: "Device: macros y parámetros",
    body: (
      <>
        <p>
          Arriba verás dos filas: <strong>Track</strong> (<strong>MAIN</strong>,
          tus tracks y tus <strong>returns</strong> ↵) y <strong>Device</strong>{" "}
          (los aparatos de ese track/return/master). Toca un device y queda
          seleccionado también en Live.
        </p>
        <ul>
          <li>Arriba a la derecha cambias entre <strong>Macros</strong> y <strong>Parámetros</strong> del mismo device.</li>
          <li><strong>Macros</strong> = knobs grandes de los primeros parámetros (en un Rack son sus macros). Arrastra vertical para mover; doble toque vuelve al valor inicial.</li>
          <li><strong>Parámetros</strong> = TODOS los parámetros con sliders o selectores, con su valor real.</li>
        </ul>
      </>
    ),
  },
  {
    title: "Setlist · Marcas: los localizadores de Live",
    body: (
      <>
        <ul>
          <li><strong>Mark here</strong> crea una marca en Live justo donde va el playhead.</li>
          <li><strong>Tocar una marca</strong> = el playhead salta ahí. <strong>▶</strong> = salta y reproduce desde ahí.</li>
          <li><strong>+ Canción</strong> crea un grupo; con el selector <strong>Canción…</strong> de cada marca la asignas. Doble-tap al nombre para renombrar (el nombre vive en la app: Live no deja renombrar cues).</li>
          <li><strong>＋ en la canción</strong> = crear marca aquí sin escribir: eliges el momento y se crea en Live, se nombra sola en orden (<em>1 - Intro</em>, <em>2 - Verso</em>…) y queda asignada. El menú sugiere el siguiente momento lógico y tiene ★ <strong>favoritas</strong> arriba para las partes que más se repiten (tócale la estrella a cualquier parte para fijarla). Con <strong>+ Nuevo</strong> agregas tus propios momentos. Si el playhead está justo sobre otra marca, avisa y no hace nada (para no borrarla sin querer).</li>
          <li><strong>⟳ en cada marca</strong> = <em>Loop hasta la siguiente marca</em>, igual que la opción del menú de los localizadores en Live: el loop del arreglo va desde esa marca hasta la siguiente y se activa. El botón se ilumina mientras corre; tócalo otra vez para quitar el loop. En la última marca no hay siguiente, así que no hace nada (Live tampoco lo permite).</li>
          <li><strong>Metrónomo en cada marca</strong> = entrar con conteo (muestra el tempo real que está usando, ej. ♩=135 · 4/4): cuenta un compás en pantalla al tempo y compás actuales y al terminar salta y reproduce <em>con el click de Live encendido</em> (luego lo restaura como estaba). Si Live ya está sonando, el conteo <strong>se acopla al compás en curso</strong>: si tocas en el tiempo 3 de 4, cuenta solo 3 y 4 y entra justo en el siguiente 1, sin desfasarse. Si está parado, cuenta un compás completo. Live no tiene conteo para reproducir normal, así que el conteo es visual y el click suena para ayudarte. Tócalo de nuevo para cancelar.</li>
          <li>Cada proyecto de Live tiene <strong>su propio setlist</strong>: al abrir otro set, ves solo sus marcas (arriba dice de qué proyecto son).</li>
<li><strong>✕ borra también en Live</strong> (salta a la marca y la elimina; deshaces con ⌘Z en Live). Si está sonando, el primer toque avisa (hay que pausar para borrar) y el segundo ejecuta. Las manuales solo se borran aquí.</li>
          <li>La <strong>flecha de cada canción la retrae</strong> para no llenar la pantalla; el <strong>lápiz ✎</strong> renombra sin doble-tap (en iPad el doble-tap no es fiable).</li>
          <li>El setlist vive <strong>dentro del proyecto de Live</strong>: iPad, compu y teléfono ven lo mismo. Si abres otro proyecto, ves solo sus marcas (los nombres/tiempos se re-enganchan solos aunque Live cambie los ids internos).</li>
          <li>Mientras suena, la <strong>marca y canción actual se resaltan solas</strong> y la lista te sigue.</li>
          <li><strong>Tocar el nombre de la canción</strong> = saltar a su primera marca. <strong>⭯ Loop canción</strong> = repite solo esa canción (ideal para ensayar); tócalo de nuevo para quitarlo.</li>
          <li>La canción que suena se marca sola (verde) según el playhead.</li>
          <li><strong>Export/Import</strong> guarda tu setlist + canciones en JSON.</li>
        </ul>
        <p>
          Nota honesta: el salto mueve el playhead del <em>arrangement</em>;
          los clips lanzados en Session siguen sonando.
        </p>
      </>
    ),
  },
  {
    title: "Lyrics: letras tipo karaoke",
    body: (
      <>
        <p>
          Una letra por canción. Arriba eliges <strong>Setlist</strong> (solo las canciones del setlist que elijas,
          en orden) o <strong>Todas</strong> (todas las canciones del proyecto). <strong>Editar</strong> para escribir;
          <strong> A− / A+</strong> cambia el tamaño.
        </p>
        <ul>
          <li>
            <strong>Karaoke:</strong> con <strong>Seguir a Live</strong> encendido se muestra la canción que suena y la
            letra baja sola, con la línea actual resaltada.
          </li>
          <li>
            Para que baje <strong>a tiempo con cada parte</strong>: al editar, pon el cursor donde empieza cada parte
            y toca su botón. Arriba están las partes de esa canción (las de tus clips) y abajo las comunes: Intro,
            Verso, Verso 2, Pre-coro, Coro, Coro 2, Puente, Interludio, Instrumental, Vamp, Outro… o <strong>+ Otra</strong>{" "}
            para cualquier nombre. Usa el mismo nombre que el clip de la parte en Live. Un coro escrito una sola vez sirve
            para todas sus repeticiones. Sin partes marcadas, la letra baja pareja de principio a fin.
          </li>
          <li>Si mueves la letra con el dedo, el karaoke espera unos segundos; <strong>Volver a seguir</strong> lo retoma.</li>
        </ul>
      </>
    ),
  },
  {
    title: "Cada proyecto de Live tiene sus propios datos",
    body: (
      <>
        <p>
          Los setlists, las pistas de canciones y partes, los BPM, las duraciones y las letras se guardan{" "}
          <strong>dentro del proyecto de Live</strong>. Si abres otro proyecto, ves solo lo de ese proyecto; un proyecto
          nuevo empieza vacío.
        </p>
        <ul>
          <li>
            Se quedan en el archivo cuando <strong>guardas el proyecto en Live (⌘S)</strong>. Mientras no lo guardas, el
            iPad conserva una copia por nombre de proyecto.
          </li>
          <li>
            La primera vez, la app ofrece traer a un proyecto lo que tenías antes de esta versión. También está en
            Ajustes → Respaldo → <strong>Traer datos de la versión anterior</strong>.
          </li>
          <li>
            <strong>Reanalizar</strong> (arriba a la derecha) vuelve a leer toda la sesión: pistas, clips, marcas,
            dispositivos, setlists y letras. Úsalo si cambiaste algo en Live y la app no lo muestra.
          </li>
        </ul>
      </>
    ),
  },
  {
    title: "Settings y conexión",
    body: (
      <>
        <ul>
          <li>Aquí ves el estado, latencia, cambias host/puerto/password + reconectar, y eliges el idioma de la app.</li>
          <li><strong>Clear local data</strong> borra setlist, letras y bindings del dispositivo.</li>
          <li>Si Safari dice "servidor no responde": mismo WiFi, URL exacta <code>http://IP:39031/</code>, borra caché de Safari, Live abierto con DAWRemote activo.</li>
          <li>Si Live se cierra inesperadamente: al reabrir, <strong>acepta recuperar</strong> el trabajo no guardado. Los backups automáticos viven en <code>[TuProyecto]/Backup/*.als</code>. Guarda con ⌘S de vez en cuando: el setlist de la app se guarda por archivo, y sin archivo no hay a qué anclarlo.</li>
        </ul>
      </>
    ),
  },
  {
    title: "Borrar cosas (dónde se borra cada qué)",
    body: (
      <>
        <ul>
          <li><strong>Clips y scenes</strong>: vista Session → botón <strong>Borrar</strong> → toca el clip o la scene.</li>
          <li><strong>Tracks y returns</strong>: vista Mixer → doble-tap al nombre → ✕ dos veces.</li>
          <li><strong>Devices (efectos/instrumentos)</strong>: vistas Macros o Device → doble-tap al device → tócalo en rojo para borrarlo. Los parámetros sueltos no se pueden borrar (vienen fijos con cada device: para quitar macros, borra el device).</li>
          <li><strong>Marcas</strong>: vista Setlist → ✕ borra también en Live (con confirmación implícita: salta y elimina).</li>
          <li>Todo lo borrable pide <strong>doble confirmación</strong> o un modo explícito: nada se borra de un toque accidental en escenario.</li>
        </ul>
      </>
    ),
  },
  {
    title: "Glosario mínimo",
    body: (
      <>
        <ul>
          <li><strong>Scene</strong> = fila horizontal: todos los clips de esa fila a la vez.</li>
          <li><strong>Quantización de lanzamiento</strong> = la espera (1 beat, 1 compás…) antes de que un clip disparado empiece a sonar. Se configura en Live.</li>
          <li><strong>Appointed device</strong> = el device seleccionado (borde azul en Live). Macros/Device lo siguen.</li>
          <li><strong>Session record</strong> = grabar clips nuevos en slots vacíos.</li>
          <li><strong>Back to arranger / loop del arrangement</strong> = controles del timeline, en vista Transport.</li>
        </ul>
      </>
    ),
  },
  {
    title: "Licencia y actualizaciones",
    body: (
      <>
        <p>
          La primera vez, DAW Remote pide <strong>activar</strong>: prueba gratis de 30 días con tu correo, o tu clave de
          licencia. La licencia queda en la computadora donde corre Live; el iPad solo necesita internet para activar.
        </p>
        <ul>
          <li>Funciona <strong>30 días sin internet</strong>. Cada vez que el iPad tiene conexión, se renueva sola.</li>
          <li>Si la licencia vence durante un show, <strong>no se corta</strong>: sigue funcionando hasta que cierres Live.</li>
          <li>Para pasar la licencia a otra computadora: Ajustes → Licencia → Desactivar esta computadora.</li>
          <li>
            Actualizar: Ajustes → Actualizaciones → Buscar → Instalar (con la reproducción detenida). Se aplica la
            próxima vez que abras Live.
          </li>
          <li>Conectar otro iPad o teléfono: Ajustes → Conectar otro dispositivo y escanea el código QR.</li>
        </ul>
      </>
    ),
  },
  {
    title: "Créditos y contacto",
    body: (
      <>
        <p>
          <strong>{APP.name} v{APP.version}</strong> — desarrollado por <strong>{APP.author}</strong>,{" "}
          <strong>{APP.company}</strong>, {APP.location}. Teléfono / WhatsApp: {APP.phone}.
        </p>
        <p>
          El script de Live se basa en <strong>ableton-js</strong> de Leo Bernard (licencia MIT). La lista completa de
          créditos está en Ajustes → Acerca de.
        </p>
        <p>
          Ableton y Ableton Live son marcas de Ableton AG. DAW Remote es un producto independiente, no afiliado ni
          respaldado por Ableton.
        </p>
      </>
    ),
  },
];

export function ManualView() {
  const [open, setOpen] = useState<number | null>(0);

  return (
    <div className="h-full flex flex-col">
      <div
        className="h-12 shrink-0 flex items-center px-3 sm:px-5"
        style={{
          background: "var(--color-surface-1)",
          borderBottom: "1px solid var(--color-border)",
        }}
      >
        <span className="label-cap">Manual de usuario</span>
      </div>
      <div className="flex-1 min-h-0 overflow-auto scroll-touch" style={{ background: "var(--color-bg)" }}>
        <div className="max-w-3xl mx-auto flex flex-col gap-2" style={{ padding: "16px 16px 40px" }}>
          {(lang === "en" ? SECTIONS_EN : SECTIONS).map((s, i) => {
            const isOpen = open === i;
            return (
              <div key={i} className="panel overflow-hidden" style={{ padding: 0 }}>
                <button
                  onClick={() => setOpen(isOpen ? null : i)}
                  className="w-full flex items-center gap-3 text-left"
                  style={{ padding: "14px 16px" }}
                >
                  <span
                    className="value-mono shrink-0"
                    style={{ fontSize: 11, color: "var(--color-accent-link)", width: 24 }}
                  >
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <span translate="no" style={{ flex: 1, fontSize: 15, fontWeight: 700, color: "var(--color-text-1)" }}>
                    {s.title}
                  </span>
                  <span
                    style={{
                      display: "inline-block",
                      transform: isOpen ? "rotate(180deg)" : "none",
                      transition: "transform 150ms var(--ease-instrument)",
                      color: "var(--color-text-3)",
                    }}
                  >
                    <IconChevronDown size={16} />
                  </span>
                </button>
                {isOpen && (
                  <div
                    translate="no"
                    className="manual-body"
                    style={{
                      padding: "0 16px 18px 52px",
                      fontSize: 14,
                      lineHeight: 1.65,
                      color: "var(--color-text-2)",
                    }}
                  >
                    {s.body}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
      <style>{`
        .manual-body p { margin: 0 0 10px; }
        .manual-body ul { margin: 0 0 10px; padding-left: 18px; }
        .manual-body li { margin-bottom: 6px; }
        .manual-body strong { color: var(--color-text-1); }
        .manual-body code {
          font-family: var(--font-mono);
          font-size: 12px;
          color: var(--color-text-1);
          background: var(--color-surface-3);
          padding: 1px 6px;
          border-radius: 4px;
        }
      `}</style>
    </div>
  );
}
