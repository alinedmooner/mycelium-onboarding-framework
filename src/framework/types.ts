// Contrato del framework. Una ficha por área (src/fichas/*.json) describe todo lo que cambia;
// el recorrido de cinco pasos es el mismo para cualquier área y cualquier perfil.

export type PerfilId = 'jefe' | 'usuario' | 'individual';
export type EspacioId = 'empresa' | 'personal';
export type Rol = 'superadmin' | 'superuser' | 'usuario' | 'duenio';
export type PasoId = 'que-es' | 'entrevista' | 'conectar' | 'primer-resultado' | 'pregunta' | 'equipo';

export interface Perfil {
  id: PerfilId;
  nombre: string;
  rol: Rol;
  espacio: EspacioId;
  tema: 'dark' | 'light';
  /** Persona que representa al perfil. Vacío: la define la ficha (personaUsuario). */
  persona: string;
  pasos: PasoId[];
  descripcion: string;
}

export interface Honguito {
  id: string;
  nombre: string;
  area: string;
  descripcion: string;
  imagen: string;
  retrato: string;
  /** funcional: Mycelium confirmó que funciona hoy. ejemplo: ficha de demostración. */
  estado: 'guia' | 'funcional' | 'ejemplo';
}

export interface Persona {
  id: string;
  nombre: string;
  rol: string;
  area: string;
  correo?: string;
}

export interface LineaDoc {
  id: string;
  texto: string;
}

export interface Documento {
  id: string;
  titulo: string;
  tipo: 'correo' | 'llamada' | 'archivo' | 'acta' | 'reunion' | 'chat' | 'nota' | 'calendario' | 'perfil';
  ubicacion: string;
  fecha: string;
  /** compartido, el id de un área o personal. */
  nivel: string;
  /** Fuente de la que sale (id de Fuente). Si no está conectada, el documento no existe para el cerebro. */
  fuente: string;
  lineas: LineaDoc[];
}

export interface Cita {
  doc: string;
  lineas: string[];
}

export interface Respuesta {
  id: string;
  pregunta: string;
  claves: string[];
  nivel: string;
  /** Id de un interruptor de "qué se comparte" que abre esta respuesta a otras áreas. */
  desbloqueo?: string;
  /** Quién sabe más de esto: id de persona. */
  dueno?: string;
  texto: string;
  /** Variante cuando la persona ya aprobó el borrador del primer resultado de la ficha borradorDe. */
  textoTrasAprobar?: string;
  borradorDe?: string;
  citas: Cita[];
  /** Basta con que una de estas fuentes esté conectada. */
  requiere?: string[];
  /** Lo que sí ve quien no tiene acceso al nivel, si el interruptor compartidoPor está encendido. */
  compartido?: string;
  compartidoPor?: string;
  compartidoCitas?: Cita[];
}

export interface Espacio {
  id: EspacioId;
  nombre: string;
  descripcion: string;
  busqueda: string;
  noSabe: string;
  areas: Record<string, string>;
  personas: Persona[];
  documentos: Documento[];
  respuestas: Respuesta[];
}

export interface PreguntaEntrevista {
  id: string;
  pregunta: string;
  ayuda?: string;
  multiple: boolean;
  opciones: string[];
  /** Etiqueta con la que la respuesta aparece en "Lo que ya sabe tu cerebro". */
  guardaComo: string;
  /** Opción elegida → fuentes que se recomiendan en el paso Conectar. */
  recomienda?: Record<string, string[]>;
}

export interface Fuente {
  id: string;
  tipo: 'ia' | 'fuente';
  nombre: string;
  icono: string;
  detalle: string;
  lee: string;
  noLee: string;
  requerida?: boolean;
  recomendada?: boolean;
  opcional?: boolean;
  /** Líneas que se muestran mientras el honguito lee: trabajo real durante la espera. */
  lectura: string[];
}

export interface ItemTablero {
  id: string;
  nombre: string;
  detalle: string;
  valor?: string;
  columna: string;
  ultimo: string;
  cita?: Cita;
}

export interface PrimerDia {
  titulo: string;
  intro: string;
  tablero: {
    titulo: string;
    unidad: string;
    columnas: string[];
    items: ItemTablero[];
  };
  hallazgo: {
    itemId?: string;
    titulo: string;
    /** Título del hallazgo cuando no apunta a un item del tablero. */
    encabezado?: string;
    texto: string;
    pregunta?: string;
    citas: Cita[];
    opcionesColumna?: string[];
  };
  borrador: {
    titulo: string;
    para?: string;
    asunto?: string;
    /** {nombre} se reemplaza por el nombre de quien hace el onboarding. */
    cuerpo: string;
    etiquetas?: string[];
    citas: Cita[];
    aprobar: string;
    aprobado: string;
    descartado: string;
  };
}

export interface CasoDeUso {
  id: string;
  titulo: string;
  descripcion: string;
  paso: PasoId;
}

export interface Compartir {
  id: string;
  texto: string;
  porDefecto: boolean;
}

export interface Ficha {
  id: string;
  nombre: string;
  espacio: EspacioId;
  perfiles: PerfilId[];
  honguito: string;
  guia: string;
  personaUsuario?: string;
  queEsEsto: {
    honguitoHace: string;
    ejemplos: string[];
  };
  entrevista: Partial<Record<PerfilId, PreguntaEntrevista[]>>;
  fuentes: Fuente[];
  accesoUsuario?: {
    ve: string[];
    noVe: { texto: string; quien: string }[];
  };
  primerDia: PrimerDia;
  casosDeUso: CasoDeUso[];
  compartir: Compartir[];
  preguntas: string[];
  permisosPorDefecto: {
    usuario: { honguitos: string[]; niveles: string[] };
  };
}
