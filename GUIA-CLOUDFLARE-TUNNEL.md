# Publicar WordPress local con Cloudflare Tunnel

Esta guía permite compartir temporalmente por Internet el WordPress de SIEMET que se ejecuta localmente mediante Docker.

Cloudflare Tunnel no copia WordPress a otro servidor. WordPress, MariaDB, sus archivos y su base de datos permanecen en la computadora local. El túnel proporciona una URL pública HTTPS que dirige las solicitudes hacia el puerto local de WordPress.

```text
Visitante
   ↓
URL pública HTTPS de Cloudflare
   ↓
Túnel cifrado
   ↓
Computadora local
   ↓
localhost:8081 → Docker → WordPress → MariaDB
```

## Requisitos

- macOS con Docker Desktop funcionando.
- Los contenedores locales de SIEMET.
- Conexión a Internet estable.
- Homebrew para instalar `cloudflared`.
- Un correo electrónico para restringir el acceso, si se desea.

## Estado local identificado

La instalación existente utiliza estos contenedores:

```text
wordpress-wordpress-1
wordpress-database-1
```

WordPress fue configurado originalmente para publicarse localmente en:

```text
http://localhost:8081
```

Los datos permanecen en estos volúmenes:

```text
wordpress_siemet_wordpress
wordpress_siemet_db
```

> **Importante:** el archivo original `wordpress/compose.yaml` ya no está presente. Los contenedores y volúmenes existentes pueden utilizarse para la prueba, pero se recomienda reconstruir el archivo Compose antes de una migración permanente.

## 1. Abrir Docker Desktop

Iniciar Docker Desktop y esperar hasta que el motor de Docker indique que está listo.

Comprobar el estado de los contenedores:

```sh
docker ps -a --filter 'name=wordpress-'
```

## 2. Iniciar la base de datos

Iniciar primero MariaDB:

```sh
docker start wordpress-database-1
```

Consultar su estado:

```sh
docker ps --filter 'name=wordpress-database-1'
```

Esperar antes de iniciar WordPress. Si el contenedor muestra el estado `unhealthy`, revisar sus registros:

```sh
docker logs --tail 100 wordpress-database-1
```

No continuar hasta confirmar que MariaDB puede iniciarse correctamente.

## 3. Iniciar WordPress

Iniciar el contenedor web:

```sh
docker start wordpress-wordpress-1
```

Consultar el estado de ambos contenedores:

```sh
docker ps --filter 'name=wordpress-'
```

Abrir esta dirección en el navegador:

```text
http://localhost:8081
```

Antes de crear el túnel, comprobar que:

- El home carga correctamente.
- Los estilos, imágenes y videos aparecen.
- Los enlaces internos funcionan.
- Se puede acceder a `/wp-admin`.

Si WordPress no responde, consultar sus registros:

```sh
docker logs --tail 100 wordpress-wordpress-1
```

## 4. Instalar Cloudflare Tunnel

Comprobar si `cloudflared` ya está instalado:

```sh
cloudflared --version
```

Si el comando no existe, instalarlo con Homebrew:

```sh
brew install cloudflared
```

Volver a comprobar la instalación:

```sh
cloudflared --version
```

## 5. Crear una URL pública temporal

### Opción recomendada: scripts de SIEMET

Desde la raíz del proyecto, iniciar los contenedores, crear el túnel y actualizar automáticamente las URLs de WordPress:

```sh
./scripts/start-siemet-tunnel.sh
```

El script trabaja exclusivamente con:

```text
http://localhost:8081
wordpress-wordpress-1
wordpress-database-1
```

No utiliza ni modifica el puerto `8080` ni contenedores de otros proyectos.

Al terminar, restaurar WordPress en `http://localhost:8081`, cerrar el túnel y detener únicamente los contenedores que el script haya iniciado:

```sh
./scripts/stop-siemet-tunnel.sh
```

### Opción manual

Con WordPress funcionando en `localhost:8081`, también se puede ejecutar manualmente:

```sh
cloudflared tunnel --url http://localhost:8081
```

Cloudflare mostrará una URL similar a:

```text
https://nombre-aleatorio.trycloudflare.com
```

Mantener abierta esa ventana del terminal. El túnel deja de funcionar al cerrar el proceso o presionar `Control + C`.

## 6. Proteger el túnel por correo

Para evitar que cualquier persona con el enlace pueda entrar, es preferible crear el túnel autorizando correos específicos:

```sh
cloudflared tunnel \
  --url http://localhost:8081 \
  --allowed-mail 'correo@empresa.com'
```

Para permitir varios correos:

```sh
cloudflared tunnel \
  --url http://localhost:8081 \
  --allowed-mail 'cliente@empresa.com,disenador@empresa.com'
```

El visitante recibirá un código temporal en su correo antes de acceder al sitio.

> **Seguridad:** la protección es especialmente importante porque la URL pública también puede permitir el acceso a `/wp-admin`.

## 7. Ajustar las direcciones de WordPress

WordPress guarda internamente la dirección de la instalación y la dirección pública del sitio. Si ambas continúan apuntando a `http://localhost:8081`, el sitio puede redirigir a los visitantes hacia `localhost` o generar recursos incorrectos.

Después de obtener la URL de Cloudflare, entrar en:

```text
http://localhost:8081/wp-admin
```

Ir a:

```text
Ajustes → Generales
```

Guardar primero los valores locales actuales para poder restaurarlos:

```text
Dirección de WordPress (URL): http://localhost:8081
Dirección del sitio (URL):    http://localhost:8081
```

Reemplazar temporalmente ambos valores por la URL entregada por Cloudflare:

```text
Dirección de WordPress (URL): https://nombre-aleatorio.trycloudflare.com
Dirección del sitio (URL):    https://nombre-aleatorio.trycloudflare.com
```

Al guardar, el panel puede cerrar la sesión o dejar de responder en la dirección local. Continuar utilizando la URL pública.

> **Importante:** si los campos están bloqueados o no aparecen, las URLs pueden estar definidas en `wp-config.php`. En ese caso no se deben modificar directamente sin revisar antes la configuración del contenedor.

## 8. Verificar la URL pública

Abrir la URL desde una ventana privada o desde un teléfono usando datos móviles.

Comprobar:

- Home y páginas interiores.
- Imágenes, videos y archivos descargables.
- Navegación y transiciones.
- Enlaces del menú y del footer.
- Diseño responsive.
- Acceso protegido por correo.
- Panel de WordPress, solo si es necesario mostrarlo.

No compartir credenciales administrativas junto con la URL pública.

## 9. Evitar la indexación

Dentro de WordPress, ir a:

```text
Ajustes → Lectura
```

Activar la opción para disuadir a los motores de búsqueda de indexar el sitio mientras sea un entorno de prueba.

La autenticación por correo de Cloudflare sigue siendo la protección principal para una demostración privada.

## 10. Finalizar la prueba

Antes de cerrar el túnel, restaurar en WordPress las URLs locales:

```text
Dirección de WordPress (URL): http://localhost:8081
Dirección del sitio (URL):    http://localhost:8081
```

Después, detener el túnel con:

```text
Control + C
```

Si ya no se necesita WordPress local, detener sus contenedores:

```sh
docker stop wordpress-wordpress-1
docker stop wordpress-database-1
```

Detener los contenedores no elimina la base de datos ni los archivos almacenados en los volúmenes.

## Limitaciones del túnel temporal

- La computadora debe permanecer encendida.
- Docker Desktop debe mantenerse activo.
- El proceso `cloudflared` debe permanecer abierto.
- La URL cambia cada vez que se crea un Quick Tunnel.
- La velocidad depende de la conexión de subida local.
- El sitio se desconecta si la computadora entra en reposo.
- No existe garantía de disponibilidad.
- No debe utilizarse como alojamiento de producción.

## Alternativa para una URL estable

Si la prueba durará varios días, se recomienda crear un túnel identificado de Cloudflare y asociarlo a un subdominio estable:

```text
https://pruebas.siemet.pe
```

El túnel identificado también puede ser gratuito, pero requiere una cuenta de Cloudflare y administrar el DNS del dominio. WordPress se configura una sola vez con el subdominio estable, aunque la computadora local debe continuar encendida.

## Referencia oficial

- [Cloudflare Quick Tunnels](https://developers.cloudflare.com/tunnel/get-started/quick-tunnels/)
