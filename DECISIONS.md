# Architectural Decision Records (ADRs)

Registro de todas las decisiones técnicas y arquitectónicas tomadas durante el desarrollo.

---

## [ADR-0001] Stack Tecnológico Base y Arquitectura

**Fecha:** 2026-06-27
**Estado:** Aprobada

**Contexto:**
Se requiere construir una plataforma SaaS altamente escalable, segura y mantenible para profesionales de la salud. Es vital contar con trazabilidad, Clean Architecture y DDD. 

**Decisión:**
1. **Lenguaje:** TypeScript en todo el stack.
2. **Backend:** NestJS, por su soporte nativo de inyección de dependencias, CQRS y estructuración modular afín a Clean Architecture.
3. **Frontend:** Next.js (React) para permitir SSR, SEO y excelente performance.
4. **Base de Datos:** PostgreSQL con TypeORM, utilizando un modelo multi-tenant a nivel de filas (`tenant_id`).
5. **Estructura de Repositorio:** Monorepo (para compartir tipos e interfaces de dominio).

**Impacto:**
- **Positivo:** Un solo lenguaje (TypeScript) reduce la fricción entre frontend y backend. NestJS fuerza buenas prácticas. 
- **Negativo/Riesgos:** La curva de aprendizaje de Clean Architecture y DDD es empinada; requiere rigurosidad para no contaminar las capas.

**Dependencias afectadas:** Todas. Esta es la decisión fundamental del proyecto.

---

## [ADR-0002] Modelado Base y Estrategia Multi-tenant

**Fecha:** 2026-06-27
**Estado:** Aprobada

**Contexto:**
Se necesita separar los datos de las distintas clínicas y registrar cada acción en el sistema (auditoría).

**Decisión:**
1. Orquestación local de PostgreSQL mediante Docker Compose.
2. Uso de un patrón *Row-Level Tenancy* mediante la columna `tenant_id` en las entidades principales (User, Patient, Appointment, etc.).
3. Entidad `AuditLog` unificada y relacionada al `tenant_id` y al `user_id` para cumplir el requisito estricto de trazabilidad.
4. Implementar Roles Básicos iniciales: `Admin`, `Professional`, `Patient`, `Receptionist`.

**Impacto:**
- **Positivo:** Escalabilidad en una sola BD, fácil mantenimiento de esquema.
- **Negativo/Riesgos:** Riesgo de fuga de datos si un query olvida incluir el `tenant_id`. Se mitigará configurando filtros globales en TypeORM.

---

## [ADR-0003] Estrategia de Autenticación y Autorización (JWT + CQRS)

**Fecha:** 2026-06-27
**Estado:** Aprobada

**Contexto:**
El sistema requiere autenticación segura de usuarios y un fuerte control de acceso basado en roles (RBAC). El usuario solicitó priorizar la máxima seguridad disponible.

**Decisión:**
1. **JWT y Refresh Tokens:** Se utilizará un esquema de tokens dual. Un *Access Token* de corta duración (ej. 15 minutos) y un *Refresh Token* de larga duración (ej. 7 días) que se almacena hasheado en la base de datos para permitir su revocación inmediata ante amenazas.
2. **Encriptación:** Uso de `bcrypt` (salting & hashing) para almacenar contraseñas y Refresh Tokens.
3. **CQRS:** Se utilizará `@nestjs/cqrs` de forma estricta. Las operaciones de autenticación (Registro, Login, Refresh) serán modeladas como Comandos y Consultas independientes, garantizando la separación de la capa de Presentación y Dominio.

**Impacto:**
- **Positivo:** Altísima seguridad y segregación de responsabilidades. Si un Access Token es robado, su utilidad expira rápidamente.
- **Negativo/Riesgos:** Aumenta la complejidad del flujo de autenticación en el cliente (Next.js) que deberá manejar silenciosamente la rotación de tokens.

---

## [ADR-0004] Estrategia de Migraciones y Seeders

**Fecha:** 2026-06-27
**Estado:** Aprobada

**Contexto:**
Se requiere un control estricto sobre los cambios del esquema de la base de datos (para no perder datos en producción) y una forma de inyectar datos iniciales (Tenants/Admins) para poder operar la plataforma recién instalada.

**Decisión:**
1. **Migraciones:** Usar el CLI nativo de TypeORM con un `data-source.ts` separado. `synchronize: true` será deshabilitado a favor de migraciones controladas.
2. **Seeders:** Crear un script custom en el backend (ej. `npm run seed`) que utilice TypeORM para inyectar un Tenant base y un usuario Administrador si la BD está vacía.
3. **Entidad ProfessionalProfile:** Separar la configuración específica del profesional (foto, especialidad, duración de turnos) en una entidad `ProfessionalProfile` relacionada 1:1 con `User`, manteniendo la tabla `User` ligera y enfocada en autenticación.

**Impacto:**
- **Positivo:** Trazabilidad absoluta de la estructura de la base de datos y facilidad de on-boarding de desarrolladores.
- **Negativo/Riesgos:** Obliga a los desarrolladores a generar y correr migraciones en cada cambio de esquema.

---

## [ADR-0005] Modelado de Pacientes y Separación de EHR

**Fecha:** 2026-06-27
**Estado:** Aprobada

**Contexto:**
Se requiere modelar la entidad `Patient` para el Módulo 2. Surgió la duda de si incluir información médica (alergias, tipo de sangre) en esta entidad o separarla. Además, se discutió la unicidad del documento de identidad.

**Decisión:**
1. **Separación de EHR:** La tabla `patients` contendrá únicamente información demográfica y de contacto (nombre, apellido, DNI, email, teléfono, fecha de nacimiento, sexo). Los datos puramente médicos se modelarán posteriormente en un módulo de Historia Clínica (EHR) separado.
2. **Unicidad del Documento:** El `document_id` (DNI/Pasaporte) será único *por Tenant* (Clínica), no globalmente. Esto permite que la misma persona física se atienda en dos clínicas distintas que utilicen nuestro SaaS de forma independiente.

**Impacto:**
- **Positivo:** Diseño normalizado y escalable. Prepara el terreno para un módulo EHR robusto sin sobrecargar la entidad base del paciente.
- **Negativo/Riesgos:** La búsqueda global de un paciente físico a través de múltiples tenants (si alguna vez se requiere) será más compleja, pero es el trade-off correcto para B2B SaaS.

---

## [ADR-0006] Diseño de Historia Clínica (EHR) Estructurada

**Fecha:** 2026-06-27
**Estado:** Aprobada

**Contexto:**
Al iniciar el módulo de Historias Clínicas (EHR), se debía decidir si usar campos de texto libre para las consultas o campos estructurados, y cómo manejar la creación del registro médico base.

**Decisión:**
1. **Auto-creación del Registro Base:** Al crear un `Patient`, se disparará la creación automática de un `MedicalRecord` vacío. Esto mejora la experiencia de usuario (UX), ahorrando un clic al profesional.
2. **Consultas Estructuradas:** La entidad `Consultation` utilizará campos separados y estructurados: `reason`, `symptoms`, `diagnosis`, y `treatment`. 

**Impacto:**
- **Positivo:** Los datos estructurados en las consultas facilitarán enormemente el análisis de datos, la generación de reportes epidemiológicos por clínica, y la futura integración de Inteligencia Artificial (ej. análisis de síntomas para sugerir diagnósticos).
- **Negativo/Riesgos:** Requiere un diseño de interfaz un poco más complejo (múltiples inputs en lugar de un solo textarea), pero el valor agregado a largo plazo lo justifica.

---

## [ADR-0007] Diseño del Motor de Agenda y Turnos

**Fecha:** 2026-06-27
**Estado:** Aprobada

**Contexto:**
Para el módulo de Agenda y Turnos, debíamos decidir la lógica de cálculo de duración y la preparación para notificaciones asíncronas futuras (Ej. WhatsApp o Email).

**Decisión:**
1. **Duración por defecto:** La interfaz calculará por defecto una duración de 30 minutos a partir de la fecha de inicio seleccionada para optimizar la carga del turno, aunque permitirá edición manual antes de guardar.
2. **Validación de solapamientos:** El Backend rechazará cualquier comando de agendamiento (`ScheduleAppointmentCommand`) si detecta un turno activo (`status != CANCELED`) para el mismo profesional en el rango horario solicitado.
3. **Flags de Notificación:** Se incluyó un campo `reminderSentAt` en la tabla de base de datos para preparar el terreno para un futuro worker de notificaciones asíncronas.

**Impacto:**
- **Positivo:** Evita inconsistencias en la agenda, acelera el uso por parte del recepcionista y deja el modelo de datos preparado para una característica premium (Recordatorios automáticos).
- **Negativo/Riesgos:** La validación de solapamientos requiere índices en la base de datos para no afectar la performance a medida que la clínica acumula miles de turnos. Se agregarán índices en `professional_id` y los tiempos.

---

## [ADR-0008] Módulo de Facturación y Control Interno

**Fecha:** 2026-06-27
**Estado:** Aprobada

**Contexto:**
Era necesario desarrollar un módulo (Módulo 4) para registrar cobros y llevar el estado financiero de los turnos de la clínica.

**Decisión:**
1. **Control Interno (No-fiscal por ahora):** La entidad `Invoice` actuará como un comprobante de "cuenta a cobrar" interno, sin integración inicial con entidades fiscales. Esto facilita una rápida adopción en la Fase V1.
2. **Moneda por defecto:** Por simplicidad de MVP, el monto se asume en una moneda genérica (se registrará como un decimal) y se puede añadir soporte multi-moneda a futuro.
3. **Desacoplamiento del Turno:** La `Invoice` puede o no estar atada a un `Appointment`, lo que permite facturar otros servicios extra en el futuro.

**Impacto:**
- **Positivo:** Diseño flexible y rápido de implementar para el MVP.
- **Negativo/Riesgos:** No genera facturas legales. Para clientes que exijan esto de inmediato, requerirá una reestructuración o integración con API de AFIP/SII.

---

## [ADR-0009] Filtrado de Métricas por Rol (Dashboard RBAC)

**Fecha:** 2026-06-27
**Estado:** Aprobada

**Contexto:**
Al construir el Dashboard Principal (Módulo 5), nos enfrentamos al problema de exponer datos financieros sensibles (ingresos mensuales) a roles no administrativos, como recepcionistas o profesionales médicos puros.

**Decisión:**
1. **Delegación al Backend:** La lógica de ocultamiento de métricas se ejecutará estrictamente en el Backend (`GetMainMetricsHandler`), no en el Frontend.
2. **Propagación del Rol en CQRS:** El `GetMainMetricsQuery` recibirá el `Role` del usuario que realiza la petición.
3. **Métricas Condicionales:** Si el rol es `ADMIN`, se calculará y devolverá `monthlyRevenue`. Si no, se devolverá `null` para evitar transferencia innecesaria de datos sensibles. Las consultas de base de datos para ingresos directamente no se ejecutarán si el rol no tiene permisos.

**Impacto:**
- **Positivo:** Seguridad por diseño, minimiza carga de procesamiento en base de datos.
- **Negativo/Riesgos:** Acopla ligeramente reglas de autorización a los handlers de CQRS. A futuro podría abstraerse en decoradores o interceptores de campo.

---

## [ADR-0010] Catálogo de Especialidades Locales por Tenant

**Fecha:** 2026-06-27
**Estado:** Aprobada

**Contexto:**
Al iniciar el módulo de Especialidades Médicas (Fase 12), surgió el debate entre tener un Master Data global de especialidades inmutable administrado por el SaaS, o permitir que cada clínica (Tenant) gestione sus propias especialidades.

**Decisión:**
Se decidió utilizar un modelo local por Tenant. La tabla `SpecialtyEntity` incluirá la columna `tenant_id` aislando las especialidades de cada organización.

**Impacto:**
- **Positivo:** Otorga máxima flexibilidad a las clínicas para crear sub-especialidades o nombres personalizados (ej. "Odontología Pediátrica" vs "Odontopediatría").
- **Negativo/Riesgos:** Riesgo de inconsistencia de datos si a futuro el SaaS desea realizar integraciones a nivel global (Data Mining) cruzando especialidades entre distintas clínicas.

---

## [ADR-0011] Selección de Obra Social Opcional en Turnos

**Fecha:** 2026-06-27
**Estado:** Aprobada

**Contexto:**
Al desarrollar el módulo de Obras Sociales (Fase 14), surge la necesidad de definir el comportamiento de la reserva de turnos cuando el paciente posee una cobertura médica registrada. ¿Debe ser obligatorio vincular el turno a dicha cobertura?

**Decisión:**
Se definió que la asignación de Obra Social / Seguro Médico a un Turno (`AppointmentEntity`) será **opcional**. Se asume por defecto que si no se provee una obra social, la atención es particular/privada, incluso si el paciente tiene credenciales registradas.

**Impacto:**
- **Positivo:** Flexibilidad operativa para los pacientes y recepcionistas. Permite a los pacientes atenderse de forma particular sin fricciones del sistema.
- **Negativo/Riesgos:** Podría haber errores humanos donde un recepcionista olvida seleccionar la obra social, provocando que se le facture de forma particular al paciente por error. Se mitigará en el Frontend con alertas visuales.

---

## [ADR-0012] Consumo de Stock por Método FEFO (First Expire, First Out)

**Fecha:** 2026-06-28
**Estado:** Aprobada

**Contexto:**
Al diseñar el módulo de Inventario y Farmacia (Fase 16), se requiere establecer la regla de negocio principal para los egresos de stock de insumos y medicamentos cuando un usuario no especifica manualmente de qué lote extraerlos.

**Decisión:**
Se implementará el algoritmo **FEFO** (First Expire, First Out) de forma automática. Cuando se solicite una cantidad de un ítem para salir de un almacén, el backend buscará los lotes activos de ese ítem ordenados por fecha de vencimiento ascendente, y consumirá primero los que expiran más rápido hasta satisfacer la cantidad solicitada.

**Impacto:**
- **Positivo:** Evita el desperdicio de insumos médicos perecederos, automatizando buenas prácticas hospitalarias y reduciendo pérdidas financieras. Reduce la carga cognitiva del usuario.
- **Negativo/Riesgos:** Si el inventario físico se desincroniza del lógico (el médico agarra físicamente un lote nuevo en lugar del viejo), el sistema reflejará datos erróneos de lotes específicos, requiriendo "Ajustes de Inventario" periódicos.
