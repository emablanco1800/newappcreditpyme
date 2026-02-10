## Configuracion del Proyecto

```bash
bun install
```

## Compilacion y ejecucion del Proyecto

````bash
# Desarrollo
$ bun start

# Modo Observador
$ bun  start:dev

# Modo Produccion
$  bun run start:prod

## Ejecutar tests

```bash
# Test Unitario
$ bun test

# e2e tests
$ bun test:e2e

# test coverage
$ bun test:cov
````

## Desplegar

```bash
bun add -g @nestjs/mau
mau deploy
```

Con Mau puedes desplegar tu aplicación en solo unos clics, lo que te permite concentrarte en crear funcionalidades en lugar de preocuparte por la infraestructura.

## Soporte

Nest es un proyecto de código abierto con licencia MIT. Su crecimiento es posible gracias a los patrocinadores y al apoyo de una gran comunidad de colaboradores. Si deseas unirte a ellos, puedes [leer aqui](https://docs.nestjs.com/support).

## Licencia

Nest es [MIT licensed](https://github.com/nestjs/nest/blob/master/LICENSE).
