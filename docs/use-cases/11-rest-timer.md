# Temporizador de descanso

## Descripción
Durante el entrenamiento, el usuario puede iniciar una cuenta atrás para controlar el tiempo de descanso entre series. El temporizador es un botón tipo píldora situado justo debajo del cronómetro de sesión. La duración se configura desde Ajustes o desde la propia sesión. En los últimos 3 segundos suena un pitido y vibra el móvil para avisar de que el descanso termina.

## Flujo
1. Durante la sesión activa, debajo del cronómetro aparece el botón "▶ Iniciar descanso MM:SS"
2. El usuario lo pulsa y comienza la cuenta atrás; el cronómetro de sesión sigue corriendo
3. Mientras corre, el botón muestra "■ MM:SS" con el tiempo restante
4. Cuando quedan 3 segundos suena el pitido de cuenta atrás y el móvil vibra cada segundo
5. Al llegar a 0, la cuenta atrás termina y el botón vuelve a su estado inicial
6. El usuario puede pulsar el botón mientras corre para detener el descanso

## Acceptance Criteria
- Botón de descanso visible y accesible debajo del cronómetro durante la sesión activa
- La cuenta atrás comienza con el tiempo configurado y se muestra en formato MM:SS
- Pulsar el botón mientras está activo detiene el descanso y lo reinicia a la duración configurada
- Al registrar una serie con un botón de RIR, el descanso se reinicia a la duración configurada (sin arrancar solo)
- Junto al botón hay un icono ⚙ que abre un selector con la duración (60s, 90s, 120s) y el interruptor "Sonido de fin"; el cambio de duración también se guarda en Ajustes
- A los 3 segundos restantes suena el pitido de cuenta atrás (si "Sonido de fin" está activado) y el móvil vibra cada segundo
- Si la app está en segundo plano, al terminar el descanso llega una notificación local "Descanso completado"
- El tiempo de descanso también se configura desde Ajustes con opciones predefinidas (60s, 90s, 120s)
