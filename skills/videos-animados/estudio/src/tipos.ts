// Formato de la escena. Es el contrato entre el guion y el render:
// escribe un escena.json con esta forma en public/<carpeta>/ y renderízalo.
// Todos los tiempos de los elementos (t0, t1, dur…) son SEGUNDOS desde el
// inicio de su toma. Todas las posiciones son píxeles del lienzo (ancho × alto).

export type NombreTema = "oceano" | "noche" | "papel" | "claro" | "marca" | "cine" | "consola";

export type Paleta = {
  arriba: string; // degradado del fondo, arriba
  abajo: string; // degradado del fondo, abajo
  texto: string;
  textoSuave: string;
  resaltado: string; // *palabra*
  alerta: string; // !palabra! y tono "rojo"
  ok: string; // check y tono "verde"
  marcador: string; // círculo a mano, tono "amarillo"
  pastilla: string; // fondo de pastillas y tarjetas
  pastillaTexto: string;
  borde: string;
  rayos: boolean;
  particulas: boolean;
  vineta: number; // 0..1
  mayus: boolean; // textos en MAYÚSCULAS por defecto
  oscuro: boolean; // fondo oscuro (sombra en los textos)
  caja?: "solida" | "seleccion"; // cómo se pinta [en caja]
  sombra?: string; // textShadow propio (el tema "cine" la quiere fuerte, sobre vídeo)
};

export type Fondo = {
  tema?: NombreTema; // cambia el tema solo en esta toma
  profundidad?: number; // 0 = claro … 1 = casi negro
  rayos?: boolean;
  particulas?: boolean | number; // número = cantidad
  foco?: { x: number; ancho?: number; intensidad?: number }; // cono de luz desde arriba
  sol?: { x: number; y: number; r: number }; // contraluz (ideal con siluetas)
  suelo?: "arena" | "oscuro";
  sueloY?: number;
  superficie?: boolean; // banda de luz arriba (cerca de la superficie)
  arriba?: string;
  abajo?: string;
  vineta?: number;
  cuadricula?: boolean | number; // rejilla de cuaderno; número = separación en px (60)
  agua?: Agua; // superficie de agua con oleaje (va con la cámara, como las figuras)
};

export type Agua = {
  y: number; // altura de la superficie
  color?: string;
  oleaje?: number; // amplitud de las olas en px (8)
  velocidad?: number; // 1 = normal
  delante?: boolean; // capa translúcida DELANTE de las figuras: lo que queda bajo y se ve sumergido
};

export type Camara = {
  zoomDe?: number; // 1
  zoomA?: number; // 1 → 1.15–1.3 para un empuje lento
  x?: number; // punto de foco del zoom
  y?: number;
  panX?: number; // desplazamiento total a lo largo de la toma
  panY?: number;
};

export type Tono = "rojo" | "verde" | "amarillo" | "blanco" | string;

export type Base = {
  t0?: number; // aparece (s desde el inicio de la toma)
  t1?: number; // desaparece
  fundido?: number; // duración del fundido de entrada/salida
  capa?: "mundo" | "encima"; // mundo = se mueve con la cámara
};

export type Parte = {
  src: string; // SVG/PNG relativo a la carpeta del vídeo
  pivote?: [number, number]; // fracción del lienzo de la figura (0..1)
  vaiven?: number; // grados de oscilación
  periodo?: number; // s por ciclo
  fase?: number;
  girar?: number; // giro continuo en grados/s sobre el pivote (ruedas, volantes, hélices de frente)
  girarDeLado?: number; // s por vuelta de una hélice vista de PERFIL (se aplasta y se estira)
  mover?: { dx?: number; dy?: number; periodo?: number; fase?: number }; // vaivén recto, en fracción del lienzo (pistón)
  t0?: number; // aparece (s desde el inicio de la toma)
  t1?: number; // desaparece
  fundido?: number; // s de fundido al aparecer/desaparecer (0,25 por defecto; 0 = corte seco)
};

export type Figura = Base & {
  tipo: "figura";
  src?: string; // una sola imagen…
  partes?: Parte[]; // …o varias capas con el MISMO viewBox (cuerpo, cola, aleta)
  x: number;
  y: number;
  ancho?: number; // px a escala 1 (400)
  escala?: number;
  rotar?: number;
  espejo?: boolean; // mirar a la izquierda
  modo?: "normal" | "silueta" | "fantasma" | "brillo";
  oscurecer?: number; // 0..1
  opacidad?: number;
  nadar?: { vx?: number; vy?: number }; // px/s
  girar?: number; // giro continuo de la figura entera, grados/s
  balanceo?: number; // px de flotación (6)
  cabeceo?: number; // grados de cabeceo (1.5)
  periodo?: number; // s por ciclo de flotación (2.4)
  fase?: number;
  ir?: { x: number; y: number; t0?: number; dur?: number };
  acercar?: { de?: number; a?: number; t0?: number; dur?: number }; // escala de frente a cámara
};

export type Grupo = Omit<Figura, "tipo"> & {
  tipo: "grupo";
  cantidad?: number;
  area?: { ancho: number; alto: number };
  semilla?: number;
};

export type Texto = Base & {
  tipo: "texto";
  texto: string; // *resaltado*  !alerta!  [en caja]
  pos?: "abajo" | "arriba" | "centro";
  x?: number;
  y?: number;
  tam?: number;
  mayus?: boolean;
  peso?: number;
  revelar?: "palabra"; // aparece palabra a palabra
  dur?: number; // duración del revelado
  ancho?: number; // ancho máximo
};

export type Pastilla = Base & {
  tipo: "pastilla";
  texto: string;
  x: number;
  y: number;
  check?: boolean;
  tono?: Tono;
  tam?: number;
};

export type Lista = Base & {
  tipo: "lista";
  x: number;
  y: number;
  hueco?: number;
  tam?: number;
  items: { texto: string; t0: number; tono?: Tono; check?: boolean }[];
};

export type Sello = Base & {
  tipo: "sello";
  texto: string;
  x: number;
  y: number;
  tono?: Tono;
  rotar?: number;
  tam?: number;
};

export type Circulo = Base & {
  tipo: "circulo";
  x: number;
  y: number;
  rx?: number;
  ry?: number;
  tono?: Tono;
  grosor?: number;
  dur?: number;
  semilla?: number;
};

export type Tachar = Base & { tipo: "tachar"; x: number; y: number; tam?: number; tono?: Tono };

export type Etiqueta = Base & { tipo: "etiqueta"; texto: string; x?: number; y?: number; tam?: number };

export type Numero = Base & {
  tipo: "numero";
  de?: number;
  a: number;
  prefijo?: string;
  sufijo?: string;
  decimales?: number;
  x: number;
  y: number;
  tam?: number;
  tono?: Tono;
  dur?: number;
  sub?: string;
  agrupar?: boolean; // false para años: 1829, no 1,829
};

export type Barra = Base & {
  tipo: "barra";
  x: number;
  y: number;
  ancho?: number;
  valor: number; // 0..1
  titulo?: string;
  numero?: number;
  unidad?: string;
  dur?: number;
};

export type Iconos = Base & {
  tipo: "iconos";
  x: number;
  y: number;
  cantidad: number;
  cols?: number;
  celda?: number;
  icono?: "circulo" | "persona" | "cuadro" | string; // o ruta a un SVG
  tono?: Tono;
  dur?: number;
  perdidos?: { desde: number; t: number };
  leyenda?: string;
};

export type Regla = Base & {
  tipo: "regla";
  lineas: { y: number; texto: string }[];
  x0?: number;
  x1?: number;
};

export type Tarjeta = Base & { tipo: "tarjeta"; titulo: string; sub?: string; x: number; y: number; ancho?: number };

export type Cota = Base & {
  tipo: "cota";
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  texto?: string;
  tono?: Tono;
};

export type Flecha = Base & {
  tipo: "flecha";
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  tono?: Tono;
  grosor?: number; // 6
  dur?: number; // tiempo de dibujado (0.5)
  curva?: number; // px de comba (positivo = hacia la izquierda del sentido)
  fluir?: boolean; // trazo discontinuo que corre en el sentido de la flecha (agua, viento, vapor)
  texto?: string;
};

export type SvgLibre = Base & { tipo: "svg"; marcado: string; x: number; y: number; ancho: number };

export type Sonido = { tipo: "sonido"; src: string; t0?: number; volumen?: number };

// Clip de vídeo (MP4) — realista, generado con IA o grabado. Va en la capa
// "mundo" (la cámara de la toma le hace zoom/paneo encima). Sin x/y/ancho/alto
// ocupa todo el lienzo. Empieza a reproducirse en su t0.
export type Clip = Base & {
  tipo: "clip";
  src: string; // MP4 relativo a la carpeta del vídeo (p. ej. "clips/01.mp4")
  desde?: number; // s del clip donde empieza (recorta el principio)
  velocidad?: number; // 1 = normal; < 1 lo estira para cubrir una toma más larga
  volumen?: number; // 0 (mudo) por defecto: manda la voz en off
  bucle?: boolean;
  ajuste?: "cubrir" | "contener"; // cubrir (recorta) por defecto
  oscurecer?: number; // 0..1 velo negro encima, para que se lea el texto
  opacidad?: number;
  x?: number; // centro (por defecto, el del lienzo)
  y?: number;
  ancho?: number;
  alto?: number;
  radio?: number; // esquinas redondeadas (recuadro)
};


// ---------- Maquetas de interfaz (elementos/Interfaz.tsx) ----------

export type Mensaje = {
  de: "cliente" | "bot";
  t0: number; // aparece (s desde el inicio de la toma)
  texto?: string;
  hora?: string;
  imagen?: string; // foto adjunta (ruta en la carpeta del vídeo)
  pdf?: string; // nombre de un PDF adjunto
  botones?: string[]; // botones de respuesta rápida bajo la burbuja
  plantilla?: boolean; // «✓ plantilla aprobada» encima
  marcar?: boolean; // contorno rosa (lo que señala el globo)
  leido?: boolean; // false = ✓✓ grises
};

export type Telefono = Base & {
  tipo: "telefono";
  x: number;
  y: number; // centro
  ancho?: number; // 560 (alto = ancho × 2,05)
  contacto?: string;
  estado?: string; // «en línea», «últ. vez hoy a las 23:05»
  reloj?: string; // hora de la barra de estado
  mensajes: Mensaje[];
  escribiendo?: [number, number][]; // tramos con «escribiendo…»
  tecleo?: { texto: string; t0: number; dur?: number }; // texto que se escribe en la caja
  max?: number; // burbujas visibles a la vez (6)
  aviso?: boolean; // deja el aviso de cifrado aunque haya mensajes
  rotar?: number;
  escala?: number;
  entrar?: boolean; // false = sin deslizarse al aparecer
};

export type Codigo = Base & {
  tipo: "codigo";
  x: number; // centro
  y: number; // borde superior
  ancho?: number;
  tam?: number;
  titulo?: string;
  etiqueta?: string;
  lineas: string[];
  dur?: number; // tiempo de tecleo
  resaltar?: string; // trozo que se marca en rosa
  tResaltar?: number;
};

export type Piezas = Base & {
  tipo: "piezas";
  x: number; // centro
  y: number; // borde superior
  ancho?: number;
  tam?: number;
  titulo: string;
  filas: { clave: string; desc: string; t0: number; check?: number }[];
  activa?: number; // fila resaltada (por defecto, la última)
};

export type Globo = Base & { tipo: "globo"; n: number | string; x: number; y: number; r?: number; hasta?: [number, number] };

export type Anillo = Base & {
  tipo: "anillo";
  x: number;
  y: number;
  r?: number;
  de?: number; // fracción 0..1
  a: number;
  dur?: number;
  valorDe?: number;
  valorA?: number;
  sufijo?: string;
  texto?: string;
  sub?: string;
  color?: string;
};

export type Panel = Base & {
  tipo: "panel";
  x: number; // centro
  y: number; // borde superior
  ancho?: number;
  tam?: number;
  titulo: string;
  sub?: string;
  interruptor?: number; // s en que se enciende el interruptor
  claro?: boolean; // true = tarjeta blanca
  campos: { k: string; v: string; t0?: number; marcar?: boolean }[];
};

export type Foto = Base & {
  tipo: "foto";
  src: string;
  x: number;
  y: number; // centro
  ancho?: number;
  alto?: number;
  radio?: number;
  enfoque?: string; // object-position
  rejilla?: number; // s en que pasa la rejilla de análisis
};

export type Elemento =
  | Telefono
  | Codigo
  | Piezas
  | Globo
  | Anillo
  | Panel
  | Foto
  | Clip
  | Figura
  | Grupo
  | Texto
  | Pastilla
  | Lista
  | Sello
  | Circulo
  | Tachar
  | Etiqueta
  | Numero
  | Barra
  | Iconos
  | Regla
  | Tarjeta
  | Cota
  | Flecha
  | SvgLibre
  | Sonido;

export type Toma = {
  inicio: number; // s absolutos en la voz
  fin: number;
  nota?: string; // qué dice la voz aquí (solo para revisar)
  fondo?: Fondo;
  camara?: Camara;
  entrada?: number; // fundido desde negro (s)
  salida?: number; // fundido a negro (s)
  elementos?: Elemento[];
};

export type Escena = {
  carpeta: string; // public/<carpeta>/ con escena.json, voz y figuras
  tema?: NombreTema;
  ancho?: number; // 1920
  alto?: number; // 1080 (vertical: 1080 × 1920)
  fps?: number; // 30
  voz?: string;
  musica?: string;
  volumenMusica?: number; // 0.15
  colores?: Partial<Paleta>;
  grano?: number; // 0..0.1
  tomas: Toma[];
};
