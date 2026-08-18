# Contexto del proyecto

Fork de [AgentX-ai/mailchimp-mcp](https://github.com/AgentX-ai/mailchimp-mcp): servidor MCP
(Node/TypeScript) para la API de Mailchimp Marketing. 57 herramientas: lectura + gestión de
campañas (crear/editar/programar).

- **Repo mantenido: `joselmg/mailchimp-mcp` (remote `origin`), rama única `master`.**
  Es la única versión viva: todo commit y todo push van ahí. El upstream de AgentX quedó
  abandonado y **ya no se le mandan PRs** (el PR #3 se cerró el 2026-08-18); su repo sigue
  como remote `upstream` solo de lectura — su URL de push está deshabilitada a propósito
  (`no-push-upstream-is-read-only`), no la restaures.
- No hay ramas de release ni de contribución: `npm-release`,
  `add-campaign-write-tools` y `fix-mcp-robustness` se fusionaron en `master` y se borraron.
  Sobrevive `add-campaign-analytics-report-tools` (local y en origin) solo como resto del
  PR cerrado; su único commit propio es una variante de lo que ya está en `master`, se puede
  borrar sin perder nada.
- Paquete publicado en npm: **`@joselmg/mailchimp-mcp-server`**
  (https://www.npmjs.com/package/@joselmg/mailchimp-mcp-server), público, con crédito al
  original en el README. Publicado con un token de automatización (granular, scope
  `@joselmg`, expira en 7 días desde su creación — regenerar en
  https://www.npmjs.com/settings/~/tokens si expira).

## Qué agrega este fork sobre el original

12 herramientas de analítica de campañas (sub-recursos de `GET /reports/{campaign_id}/...`)
que el original no exponía — el original solo daba el resumen agregado (`get_campaign_report`):

`get_click_details`, `list_link_clickers`, `get_open_details`, `list_email_activity`,
`get_member_email_activity`, `get_report_locations`, `get_domain_performance`,
`list_sent_to`, `list_unsubscribed`, `list_abuse_reports`, `get_advice`,
`get_ecommerce_product_activity`.

Flujo de dos pasos para "quién dio clic en qué": `get_click_details` (devuelve `link_id`
por enlace) → `list_link_clickers(campaign_id, link_id)` (devuelve los contactos).

Además, 7 herramientas de **gestión de campañas (escritura)**:

`create_campaign`, `update_campaign_settings`, `set_campaign_content`, `send_test_email`,
`schedule_campaign`, `unschedule_campaign`, `delete_campaign`.

Flujo de borrador: `create_campaign` → `set_campaign_content` → `send_test_email` →
`schedule_campaign`.

## Arquitectura

- `src/index.ts` — entry point del servidor MCP (stdio)
- `src/tools/index.ts` — definición y registro de todas las herramientas
- `src/services/mailchimp.ts` — cliente HTTP (`fetch` global de Node, sin `node-fetch`);
  `makeGet` maneja GET con query params (paginación `count`/`offset`). Todas las llamadas
  pasan por `makeRequest`: timeout de 60 s (`MAILCHIMP_TIMEOUT_MS`), reintentos (2) en
  lecturas ante error de conexión/5xx y en escrituras solo ante 429 — nunca tras un timeout,
  porque un endpoint lento seguirá lento y solo multiplica la espera — y errores aplanados
  con el `detail` de Mailchimp
- Compila a `build/` (`npm run build`)

## Flujo de trabajo

```bash
npm run build                 # compilar
npm run inspector             # probar interactivo (necesita MAILCHIMP_API_KEY en el env)
```

- Claude Desktop ejecuta el **paquete publicado vía `npx`** (config:
  `"command": "npx", "args": ["-y", "@joselmg/mailchimp-mcp-server"]`) — exactamente igual
  de portable que el original de AgentX, funciona sin importar la carpeta del proyecto o si
  se borra localmente.
- Para que Claude Desktop vea cambios de código: en `master`, bump de versión
  en `package.json` (`npm version patch/minor`) y `npm publish` (requiere estar logueado:
  `npm whoami`; si el token expiró, generar uno nuevo en
  https://www.npmjs.com/settings/~/tokens → Access Tokens → Generate New Token → Granular →
  scope `@joselmg`, permisos Read and write, marcar "Bypass 2FA" para poder publicar desde
  CLI sin prompt interactivo — y guardarlo en `.npmrc` local, que ya está excluido de git).
  Luego reiniciar Claude Desktop.
- La API key de Mailchimp vive solo en `claude_desktop_config.json` (`env.MAILCHIMP_API_KEY`,
  formato `xxxx-usNN`). **Nunca ponerla en el repo.**
- ⚠️ Editar `claude_desktop_config.json` **solo con Claude Desktop cerrado**: la app
  vuelca su config en memoria al disco al cerrarse y pisa ediciones externas.
- ⚠️ El token de npm (`.npmrc`) es un secreto real: nunca pegarlo directamente en un comando
  de shell ni en texto plano de un mensaje — escribirlo a archivo vía una herramienta de
  edición de archivos y correr los comandos de verificación (`npm whoami`, `chmod 600`)
  desde una terminal manual si el harness bloquea la automatización por seguridad.

## Diagnóstico cuando el cliente dice "falla la conexión"

- El log local `~/Library/Logs/Claude/mcp-server-mailchimp.log` registra cada `tools/call`
  que **llega** al servidor. Si el intento fallido no aparece ahí, el problema fue del
  relay de Claude Desktop (o del puente nube→escritorio), no del MCP ni de la API.
  Verificado así el 2026-08-18: la cancelación que "falló" nunca generó una línea en el log.
- Los errores se devuelven como resultado de tool con `isError: true` (no como error
  JSON-RPC `-32603`): los clientes MCP pintan un error de protocolo como un genérico
  "falla la conexión" y se pierde el motivo real.

## Caveats de la API (aprendidos probando contra la cuenta real)

- **Campañas A/B (variate)**: `click-details` y `open-details` devuelven vacío con el id
  de la campaña padre. Obtener `variate_settings.winning_campaign_id` (o los ids de las
  combinaciones hijas) vía `get_campaign` y consultar con ese id. Las campañas de esta
  cuenta son casi todas variate.
- **Programación de campañas** (verificado 2026-07 contra esta cuenta): `schedule_campaign`
  funciona (el plan de la cuenta lo permite); `schedule_time` debe ser UTC futuro en cuarto
  de hora. Reprogramar una campaña ya programada da 400 ("use .../actions/unschedule
  first") — hay que desprogramar antes. Tras `unschedule`, el status queda en **`paused`**
  (no `save`); desde ahí se puede reprogramar o borrar sin problema. Verificado también
  con campañas **variate (A/B)**: schedule/unschedule/content/delete funcionan igual con
  su id. `create_campaign` también crea variates de prueba de asunto (pasar
  `subject_line_b`; los asuntos van en `variate_settings.subject_lines`, NO en
  `settings.subject_line`). Un solo `PUT /content` con html aplica a ambas variantes.
  **`unschedule` es idempotente**: Mailchimp responde 204 incluso si la campaña no estaba
  programada, así que `schedule_campaign`/`unschedule_campaign` releen la campaña y
  devuelven `status` + `send_time` como prueba (verificado 2026-08-18 contra la cuenta:
  los 13 endpoints de lectura y `actions/unschedule` responden igual que en julio; la API
  no cambió).
  **Pero `send_test_email` NO funciona con variates**: la API responde 400 "You can only
  test rss, regular or plaintext campaigns" — el preview de A/B se hace en la UI de
  Mailchimp.
- Varios métodos preexistentes de `MailchimpService` apuntan a endpoints que **no existen**
  en la API (`/reports/{id}/opens`, `/bounces`, `/forwards`, `/outbound-activity`).
  No exponerlos como tools ni usarlos; los métodos nuevos usan los endpoints documentados.
- `package-lock.json` sí se versiona y se actualiza cuando cambian dependencias de verdad
  (ya no hay que mantenerlo limpio para ningún PR upstream).

## Convenciones

- Escritura limitada a gestión de campañas. **Sin `send_campaign`** (envío inmediato) por
  decisión deliberada: `schedule_campaign` es el único camino a un envío real y es
  reversible con `unschedule_campaign` hasta la hora del envío. `delete_campaign` es
  irreversible y solo funciona en campañas no enviadas.
- Herramientas a nivel miembro aceptan `count` (default 100, máx 1000) y `offset`.
- Los `list_*` pesados paginan (`count` default 100, máx 1000, `offset`) y piden a Mailchimp
  solo los campos que devuelven, vía `fields=`. Sin eso, contra la cuenta real, una sola
  llamada tardaba: `list_campaign_reports` 59.6 s / 7.7 MB (2403 reportes),
  `list_members` 42.3 s / 4.1 MB (28 255 miembros), `list_campaigns` 30.4 s / 3.6 MB
  (2432 campañas), `list_segments` 25.1 s — suficiente para que el cliente MCP se rinda y
  reporte "falla la conexión". Con paginación + `fields=`: ~1 s y decenas de KB cada una.
  `list_campaigns` acepta además `status`; `status=schedule` es la vía para encontrar
  campañas programadas y cancelarlas.
- Las descripciones de tools documentan flujos de dos pasos y el caveat A/B, para que el
  cliente LLM los resuelva solo.
