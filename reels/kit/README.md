# Serie diaria "1% mejor" · Supernova

Un reel al día en Instagram (@supernova.digitall), solo reels (nada de carruseles). Tema: cómo ser 1% mejor cada día. Voz de ElevenLabs.

## Reglas fijas
- Voz: ElevenLabs, modelo `eleven_v4`, voz **Chris** (`re0pzsXzyvweLpAwMscE`), una sola toma (generations_count 1). Guion de 18–28 s, español de México, directo, sin relleno.
- Gancho: elige una fórmula de `ganchos.md` distinta a la de los últimos 3 días (mira la columna gancho de `registro.md`); gancho hablado ≤2 s y en pantalla ≤6 palabras; calificación 7+ o se cambia.
- Antes de generar la voz y de programar, pasa guion y caption por `anti-ia.md` (sin rayas largas, sin relleno, frases de largo variado).
- Estructura: gancho fuerte (0–3 s) → idea/dato verdadero → **reto concreto de hoy** (una acción que se pueda hacer hoy) → cierre "Mañana, otro 1 %. Sígueme: un 1 % cada día."
- Píldora fija arriba: logo + "1% MEJOR · DÍA N" (identidad de la serie). Todo lo demás cambia cada día.
- **Cada día un estilo distinto** (nunca dos días seguidos igual): tipografía cinética con caja de palabra (ver `dia01-reel.html`), monigotes neón (`estilo-monigotes-neon.html`), 3D plastilina con three.js (`estilo-plastilina-3d.html`), contadores/gráficas, libreta, tarjetas 3D tech neón, pixel art, cómic, vector plano. Fondo oscuro con morado #8B5CF6 / #B9A3FF, poco color, todo con aire, nada crudo.
- Subtítulos en la franja 1330–1600 px (nunca tapan nada importante), palabra clave en caja morada.
- Logo: siempre el `logo.png` real (nunca dibujar una cruz con rayos). Sin signos de pesos de relleno, sin precios, sin estadísticas inventadas (solo matemáticas o hechos comprobables).
- Sonido: efectos en el tiempo exacto de cada evento + música suave que baja con la voz (ver `dia01-aud.py`). Volumen medio ≈ -17 dB, pico < -1 dB.
- Tiempo: toda página expone `window.setT(t)`; render con `rend.py` (Playwright + Chrome `/usr/bin/google-chrome`, 30 fps, 6 tramos) y concat `-c copy`. Revisa antes 6–7 cuadros con `prev.py`.
- Para Instagram: recomprime a CRF 24 (`ig.mp4`, < 15 MB).

## Publicar
1. Copia el mp4 a `reels/1porciento-diaNN.mp4` en este repo, commit y push a `main`; espera a que `https://supernova-colab.github.io/Finanzas-/reels/1porciento-diaNN.mp4` responda 200.
2. Metricool (`createScheduledPost`, blogId 8089181), Instagram REEL, `autoPublish: true` (se publica SOLO en Instagram a la hora; Roberto no toca nada. NUNCA uses false: solo manda un aviso y el reel no se sube), `isAiGenerated: true`, `videoCoverMilliseconds` en el cuadro más llamativo, hora 11:00 am America/Mexico_City del mismo día (si ya pasó, 10 minutos después de programarlo).
3. Caption: primera línea con palabras de búsqueda ("Cómo ser 1% mejor cada día · Día N de 365"), 2–3 líneas de valor, el reto de hoy, "Comenta 1% si te unes" + "guárdalo", una pregunta al final, **máximo 5 hashtags** (#1PorCientoMejor #Disciplina #Supernova + 2 del tema).
4. Borra del repo los mp4 de más de 7 días (Metricool ya guarda su copia).
5. Anota el día en `registro.md` (número, fecha, tema, estilo usado, gancho).

## Temas (en orden; si uno ya está en registro.md, toma el siguiente)
1. El 1 % diario = 37 veces mejor en un año (hecho)
2. La regla de los 2 minutos: empieza tan pequeño que no puedas fallar
3. Prepara la noche anterior lo que harás primero mañana
4. Un hábito pegado a otro que ya tienes ("después de… voy a…")
5. Quita una distracción del celular hoy
6. Ahorra el 1 % de lo que ganes hoy (sin cifras inventadas)
7. Camina 10 minutos después de comer
8. Di "no" a una cosa que no suma
9. Lee 1 página al día
10. Agradece algo concreto a alguien hoy
11. Ordena 1 cosa de tu espacio
12. Registra en qué se te fue el dinero hoy
13. Aprende 1 cosa de tu trabajo/negocio cada día
14. Duerme 15 minutos antes
15. Toma agua al despertar
16. Revisa tu semana el domingo (10 minutos)
17. Haz primero lo más difícil
18. Responde rápido a tus clientes
19. Pide retroalimentación a un cliente
20. Celebra un pequeño avance
21. Deja de compararte: compárate con tu yo de ayer
22. Apaga notificaciones 1 hora para enfocarte
23. Escribe tu meta y léela cada mañana
24. Aprende a usar una herramienta de IA para ahorrar tiempo
25. Rodéate de personas que suman
26. Mejora 1 % tu negocio: una foto mejor, un mensaje más claro
27. Termina lo que empiezas
28. Descansa sin culpa
29. Mide tu progreso
30. Mira cuánto avanzaste este mes (repaso) → luego repetir el ciclo con ejemplos nuevos

## Herramientas nuevas (14-dic)
- **GSAP**: `npm i gsap` y en la página `<script src="node_modules/gsap/dist/gsap.min.js">`. Arma una `gsap.timeline({paused:true})` y `window.setT=t=>tl.seek(t)`. Ejemplo completo: `estilo-gsap-escenario.html` (contador n/5, subtítulos con palabra activa, escenas que se cruzan). Busca cada palabra con `T('palabra', desde)` para no agarrar una anterior.
- **Revisión con sonido** antes de programar: transcribe el mp4 con ElevenLabs y compáralo con el guion; si `gemini-revisar` responde `gemini_conectado: true`, pídele también la revisión a Gemini (ver skill revision-con-sonido). Corrige lo que marque antes de subirlo.

## TikTok (desde 16-dic)
- Todo lo que se publique en Instagram de Supernova también va a TikTok (mismo video, texto adaptado, máx. 5 hashtags, sin precios). No se hacen videos nuevos solo para TikTok: no gastar créditos de más.
- La serie 1% mejor va en TikTok con su propia cuenta de días (Día 1 = 2026-12-16), a la 1:00 pm.
- Los videos y carruseles que ya estaban en Instagram quedaron programados en TikTok hasta el 24-dic (4:00 y 8:00 pm). Ya no quedan pendientes.
