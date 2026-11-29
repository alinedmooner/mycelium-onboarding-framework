# Pitch de 3 minutos · Solum

Demo en vivo sobre el prototipo, sin diapositivas: el prototipo es la presentación.
Recorrido del jefe en Ventas, con un cierre que cambia a Finanzas para mostrar la reutilización.

**Enlace de arranque:** https://solum.alinedlabs.co/?perfil=jefe&area=ventas&paso=1

## Guion

| Tiempo | Qué dices | Qué haces en pantalla |
|---|---|---|
| 0:00 | **El problema.** Laura tiene 42 años y una distribuidora con 28 personas. Todo pasa por su WhatsApp. Quiere usar IA, pero le da miedo romper sus datos. Hoy, empezar le pide abrir la terminal y crear credenciales de Google. El propio repositorio lo admite: ahí se rinde la gente no técnica. | Pantalla del paso 1, sin tocar nada. |
| 0:20 | **La propuesta.** Por eso hice Solum: el onboarding de Mycelium en cinco pasos, pensado como framework. Es el mismo recorrido para cualquier área y para tres perfiles: el jefe, el empleado y la persona individual. Lo que cambia por área vive en una ficha, un solo archivo. | Señala el indicador de cinco pasos. |
| 0:35 | **1 · Qué es esto.** Myko le explica a Laura qué es esto en una pantalla. Y también lo que no hace: no envía nada sin su sí. | Baja hasta "Lo que Mycelium no hace" → **Continuar a la entrevista**. |
| 0:45 | **2 · Entrevista.** Cuatro preguntas. Cada respuesta aparece al instante en lo que ya sabe su cerebro. | Una etiqueta por pregunta; en "¿Dónde hablas con tus clientes?" elige **las tres** (si no, Truffle no lee las llamadas ni el correo y no encuentra lo de Mercado El Sol) → **Continuar a conectar**. |
| 0:55 | **3 · Conectar.** Conectar es un botón, sin terminal. Antes de dar permiso, Laura ve qué va a leer Truffle y qué no. Mientras espera, ve el trabajo real: qué lee y qué encuentra. | **Conectar las recomendadas** → **Dar permiso** → **Que Truffle empiece a leer** → **Ver el primer resultado**. |
| 1:15 | **4 · Primer resultado.** Truffle armó el pipeline y encontró lo que se le estaba pasando: a Mercado El Sol, 31 millones, nadie le mandó la propuesta. El seguimiento ya está escrito, y cada fuente abre el documento con la línea exacta. Laura lo aprueba, lo corrige o lo descarta. | Abre la cita "Reunión con Andrés Gil" → cierra → **Aprobar y enviar** → **Hacer la primera pregunta**. |
| 1:40 | **5 · Primera pregunta.** ¿Cómo va Hotel Casa Verde? Responde con la llamada citada y le dice con quién hablar. Y si no sabe, lo dice: no inventa el precio del dólar. | Sugerencias: "¿Cómo va Hotel Casa Verde?" → "¿Cuál es el precio del dólar mañana?" → **Siguiente: invita a tu equipo**. |
| 1:55 | **Paso extra · Permisos.** Al final invita a su equipo y decide qué se comparte. Así le respondería a Sofía, de Ventas: la cartera es de Finanzas, habla con Martín. Si Laura abre ese dato, la respuesta cambia en vivo. | Baja a "Así le responde a Sofía" → enciende **Montos y facturas de cartera**. |
| 2:10 | **Reutilización.** Y otra área no necesita código: cambio a Finanzas y es el mismo recorrido, ahora con Reishi y la cartera. | Panel de arriba: **Área → Finanzas · Reishi**, luego **Ir al paso → 4. Primer resultado**. |
| 2:20 | **Por qué funciona.** Cada decisión sigue lo que respalda la investigación: el primer error se puede corregir, el primer resultado es completo y visible, la espera muestra trabajo real y cada cita apunta a una línea real, verificado por un script. No hay tours, ni checklists, ni puntos. Y es accesible: cero violaciones de axe en 22 vistas, y está diseñado primero para el celular. | Deja a la vista el resultado de Reishi. |
| 2:45 | **Cierre.** Sumar Marketing o Ingeniería es copiar un archivo. Lo siguiente es conectar fuentes reales y armar la ficha de Cordy. Está en vivo en solum.alinedlabs.co. Gracias. | Fin. |

## Antes de empezar

- Abre el enlace de arranque en una ventana nueva, en pantalla completa (F11), con zoom al 110 %.
- Si ya lo usaste, pulsa **Reiniciar** en el panel de arriba.
- Deja abiertas las pestañas del plan B y apaga las notificaciones.
- Ensaya dos veces con cronómetro. Si a la 1:55 vas atrasado, salta el paso extra y ve directo a Finanzas.

## Plan B: saltar a cualquier paso

Cada enlace llega con los pasos anteriores ya resueltos.

- Primer resultado: https://solum.alinedlabs.co/?perfil=jefe&area=ventas&paso=4
- Primera pregunta: https://solum.alinedlabs.co/?perfil=jefe&area=ventas&paso=5
- Paso extra: https://solum.alinedlabs.co/?perfil=jefe&area=ventas&paso=6
- Finanzas: https://solum.alinedlabs.co/?perfil=jefe&area=finanzas&paso=4
- Empleado con pregunta restringida: https://solum.alinedlabs.co/?perfil=usuario&area=ventas&paso=5
- Si falla internet: las capturas de `docs/capturas/`.

## Preguntas probables

| Pregunta | Respuesta corta |
|---|---|
| ¿Funciona con datos reales? | Es un prototipo con datos de ejemplo; las conexiones simulan un permiso de solo lectura. Los datos viven en fichas separadas de la interfaz, así que conectar fuentes reales es el siguiente paso, no un rediseño. |
| ¿Cómo se agrega un área? | Se copia una ficha JSON y se cambian el honguito, la entrevista, las fuentes, el primer día y qué se comparte. Un script valida la ficha y que cada cita exista. |
| ¿Qué ve un empleado de otra área? | Hay dos ejes: a qué honguito entra (el de su área) y qué puede consultar (lo compartido, lo de su área y lo que el jefe abra). Lo restringido le dice a quién pedírselo. |
| ¿Por qué no un tour guiado o un checklist? | No tienen respaldo en software de trabajo. Preferimos que el onboarding termine en algo completo: un pipeline y un seguimiento listo para aprobar. |
| ¿Por qué Ventas? | Truffle es el honguito que Mycelium confirmó como funcional. Finanzas demuestra que el mismo recorrido sirve para otra área. |
| ¿Y en celular? | Se diseñó primero para celular y se probó a 390 y a 1440 px. |

## Lo que no hay que prometer

- Que se conecta a Gmail o WhatsApp de verdad: es una simulación con datos de ejemplo.
- Que Reishi o Maitake funcionan hoy: son fichas de ejemplo. Solo Truffle está confirmado.
- Que los tres casos de uso son los del reto: son nuestra propuesta, porque no teníamos el texto del reto.
