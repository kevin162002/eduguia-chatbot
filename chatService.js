// Cuando tengas tu backend (ej. FastAPI), cambia USE_MOCK a false y coloca tu URL:
const USE_MOCK = true;
const API_URL = "https://tu-backend.onrender.com/api/chat";

export async function enviarConsulta({ mensaje, modo, categoria, historial }) {
  if (!USE_MOCK) {
    const res = await fetch(API_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ mensaje, modo, categoria, historial })
    });
    if (!res.ok) throw new Error("No se pudo conectar con el servidor documental.");
    return await res.json();
  }

  // Simulación realista para probar la interfaz antes de conectar el RAG
  await new Promise((r) => setTimeout(r, 900));
  const q = mensaje.toLowerCase();

  if (q.includes("receta") || q.includes("fútbol") || q.includes("clima")) {
    return {
      respuesta:
        "Lo siento, esa consulta está fuera de mi ámbito. Solo puedo orientarte sobre normativa educativa, evaluación, matrícula, becas e integridad académica.",
      citas: [],
      sugerencias: [
        "¿Cuál es el plazo para pedir recalificación?",
        "¿Qué requisitos tiene una beca académica?"
      ],
      fuera_de_dominio: true
    };
  }

  if (q.includes("plagio") || q.includes("ia")) {
    return {
      respuesta:
        "Según la normativa de integridad académica, presentar ideas, textos o código generados por terceros o por herramientas de IA sin atribución explícita constituye falta disciplinaria. En trabajos evaluados implica la anulación de la calificación y el inicio de un expediente según la gravedad.",
      citas: [
        {
          documento: "Código de Ética e Integridad Académica",
          seccion: "Art. 14 · Autoría y uso de herramientas digitales",
          extracto:
            "Art. 14: Todo estudiante debe declarar el uso de herramientas de asistencia generativa conforme a las pautas de la asignatura. La omisión deliberada se tipifica como fraude académico."
        }
      ],
      sugerencias: [
        "¿Qué sanciones corresponden si es primera vez?",
        "¿Cómo se debe citar correctamente el apoyo de IA?"
      ],
      fuera_de_dominio: false
    };
  }

  if (modo === "caso" || q.includes("caso") || q.includes("emergencia")) {
    return {
      respuesta:
        "Análisis del caso:\n1) Principios en tensión: cumplimiento de fechas evaluativas vs. derecho a justificación por fuerza mayor.\n2) Criterio normativo: se admite examen supletorio o reprogramación si se presenta certificado médico oficial dentro de las 48 a 72 horas hábiles posteriores ante coordinación de carrera.",
      citas: [
        {
          documento: "Reglamento de Evaluación y Calificaciones",
          seccion: "Art. 31 · Justificación de inasistencia a evaluaciones",
          extracto:
            "Art. 31: En casos de fuerza mayor o emergencia médica debidamente certificada, el estudiante dispondrá de 72 horas hábiles para solicitar la reprogramación."
        }
      ],
      sugerencias: [
        "¿Qué documentos avalan una emergencia médica?",
        "¿A qué autoridad se dirige la solicitud?"
      ],
      fuera_de_dominio: false
    };
  }

  return {
    respuesta:
      "De acuerdo con el corpus normativo (modo: " +
      modo +
      ", área: " +
      categoria +
      "), la solicitud de recalificación o revisión de notas debe presentarse por escrito dentro de los 3 días hábiles posteriores a la publicación oficial de la calificación.",
    citas: [
      {
        documento: "Reglamento de Evaluación y Calificaciones",
        seccion: "Art. 24 · Revisión y recalificación",
        extracto:
          "Art. 24: El estudiante podrá solicitar revisión motivada de su evaluación dentro de los tres (3) días hábiles siguientes a la notificación de la nota."
      }
    ],
    sugerencias: [
      "¿Quién resuelve la recalificación?",
      "¿Tiene algún costo administrativo este trámite?"
    ],
    fuera_de_dominio: false
  };
}