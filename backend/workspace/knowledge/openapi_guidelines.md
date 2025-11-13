# Lineamientos OpenAPI

## Estructura
- Usar OpenAPI 3.0.3 o superior
- Incluir información básica: title, version, description
- Definir servidores con URLs de producción y desarrollo

## Versionado
- Incluir versión en la URL: `/v1/`, `/v2/`
- Documentar cambios entre versiones en el changelog

## Paths
- Usar sustantivos en plural
- Ejemplos: `/v1/pagos`, `/v1/usuarios`
- Evitar verbos en URLs

## Códigos de Error
- 200: Éxito
- 201: Creado
- 400: Solicitud inválida
- 401: No autenticado
- 403: No autorizado
- 404: No encontrado
- 500: Error del servidor

## Schemas
- Definir schemas reutilizables en `components/schemas`
- Usar referencias (`$ref`) para evitar duplicación
- Validar tipos y formatos (UUID, email, etc.)

## Documentación
- Incluir descripciones claras en cada endpoint
- Documentar parámetros requeridos y opcionales
- Proporcionar ejemplos de request/response


