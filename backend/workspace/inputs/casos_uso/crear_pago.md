# Caso de Uso: Crear Pago

## Actor
Cliente final

## Precondiciones
- El usuario está autenticado
- El usuario tiene un método de pago configurado

## Flujo Principal
1. El usuario selecciona productos en el carrito
2. El usuario inicia el proceso de pago
3. El sistema valida el método de pago
4. El sistema procesa el pago
5. El sistema confirma la transacción
6. El sistema notifica al usuario

## Flujos Alternativos
- Si el método de pago es inválido, se solicita uno nuevo
- Si el pago falla, se muestra un mensaje de error

## Postcondiciones
- Se crea un registro de pago
- Se actualiza el inventario
- Se envía confirmación por email


