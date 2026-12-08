<p align="center">
  <img src="./assets/banner.png" alt="Jose Daniel Solano — Infrastructure, Platform Engineering & Developer Experience" width="100%" />
</p>

<p align="center">
  <strong>Desarrollador e Ingeniero de Infraestructura · Orientado a Developer Experience (DX)</strong>
</p>

Construyo plataformas portables, resilientes y fáciles de mantener, enfocándome en que los equipos puedan desarrollar sobre ellas sin fricción. En mi tiempo libre diseño herramientas, templates y flujos que hacen que desarrollar y operar sea más simple, predecible y seguro.

> Empecé preguntándome cómo funciona **k3s** y terminé construyendo un ecosistema completo para operarlo. Me gusta entender lo que hay debajo, probarlo hasta el límite y automatizar solo cuando ya sé cuál es la forma estable.

---

## Ecosistema `k3stool`

Seis herramientas de terminal (**TUI**) diseñadas para operar clústeres **k3s** pequeños sin operadores pesados ni CRDs. Solo requieren `kubectl` y conviven bajo un contrato de labels compartido (`tsure.io/*`) para no pisarse entre sí.

<p align="center">
  <img src="./assets/k3stool-ecosystem.png" alt="Arquitectura del ecosistema k3stool sobre k3s" width="100%" />
</p>

| Herramienta | Propósito | Documentación |
| :--- | :--- | :--- |
| **`kploy`** | Despliegue de contenedores y stacks Compose, con métricas en vivo y auto-diagnóstico. | [k3stool.github.io/kploy](https://k3stool.github.io/kploy/) |
| **`k3access`** | Gestión segura de namespaces y afinidad por agente. | [k3stool.github.io/k3access](https://k3stool.github.io/k3access/) |
| **`kpg`** | PostgreSQL con CloudNativePG, con traslados sin pérdida, backups y gestión de accesos. | [k3stool.github.io/kpg](https://k3stool.github.io/kpg/) |
| **`k3g`** | Clústeres de almacenamiento S3 (Garage) con migraciones y backup. | [k3stool.github.io/k3g](https://k3stool.github.io/k3g/) |
| **`klared`** | Túneles de Cloudflare con traslado sin corte de servicio. | [k3stool.github.io/klared](https://k3stool.github.io/klared/) |
| **`tacl`** | ACLs de Headscale con protección SSH y vista previa de cambios antes de aplicar. | [k3stool.github.io/tacl](https://k3stool.github.io/tacl/) |

---

## Developer Experience (DX)

Más allá de la infraestructura, trabajo en todo aquello que reduce la carga cognitiva y la fricción diaria de un equipo:

<p align="center">
  <img src="./assets/dx-principles.png" alt="Developer Experience: templates modulares, IA guiada, enfoque en monorepo y seguridad por diseño" width="100%" />
</p>

- **Templates probados:** Bases reutilizables para módulos, APIs, componentes y estilos que la IA adapta en lugar de generar desde cero.
- **Skills guiadas para IA:** Flujos que hacen que la IA pregunte antes de actuar (*dónde, qué y cómo*), acompañando al desarrollador en la toma de decisiones técnicas en lugar de delegar a ciegas.
- **Enfoque modular en monorepos:** Plugin de Git diseñado para trabajar por carpeta y tratar cada módulo como un proyecto independiente dentro de un monorepo.
- **Documentación reproducible:** Pensada para reconstruir cualquier entorno desde cero y permitir que cada persona avance en su módulo sin pisar el trabajo de los demás.

---

## Cómo trabajo

- **Portabilidad en cada capa:** APIs web estándar, contenedores, arquitectura hexagonal y protocolos abiertos (PostgreSQL, S3, WireGuard).
- **Seguridad por diseño:** Red segmentada, sin puertos públicos de entrada y secretos siempre fuera de argumentos y logs.
- **Desarrollo asistido por IA con criterio:** La IA ejecuta; el desarrollador decide el *qué* y el *cómo*.
- **Documentar para repetir:** Si no se puede reconstruir desde cero, no está terminado.

---

## Tecnologías

**Infraestructura y Redes**

![Kubernetes](https://img.shields.io/badge/Kubernetes_%2F_k3s-326CE5?style=flat-square&logo=kubernetes&logoColor=white)
![Podman](https://img.shields.io/badge/Podman-892CA0?style=flat-square&logo=podman&logoColor=white)
![Tailscale / Headscale](https://img.shields.io/badge/Headscale_%2F_Tailscale-242424?style=flat-square&logo=tailscale&logoColor=white)
![Cloudflare Tunnel](https://img.shields.io/badge/Cloudflare_Tunnel-F38020?style=flat-square&logo=cloudflare&logoColor=white)
![WireGuard](https://img.shields.io/badge/WireGuard-88171A?style=flat-square&logo=wireguard&logoColor=white)

**Desarrollo y Datos**

![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=flat-square&logo=typescript&logoColor=white)
![Node.js](https://img.shields.io/badge/Node.js-339933?style=flat-square&logo=nodedotjs&logoColor=white)
![Nx](https://img.shields.io/badge/Nx-143055?style=flat-square&logo=nx&logoColor=white)
![Lit](https://img.shields.io/badge/Lit-324FFF?style=flat-square&logo=lit&logoColor=white)
![Java](https://img.shields.io/badge/Java-ED8B00?style=flat-square&logo=openjdk&logoColor=white)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-4169E1?style=flat-square&logo=postgresql&logoColor=white)

<!-- Puedes añadir más tecnologías aquí -->

---

## Contacto

[![GitHub](https://img.shields.io/badge/GitHub-Tsurematsu-181717?style=flat-square&logo=github&logoColor=white)](https://github.com/Tsurematsu)
[![LinkedIn](https://img.shields.io/badge/LinkedIn-Conectar-0A66C2?style=flat-square)](https://linkedin.com/in/tu-usuario)
[![Email](https://img.shields.io/badge/Email-Contacto-EA4335?style=flat-square&logo=gmail&logoColor=white)](mailto:tu-correo@ejemplo.com)
[![Sitio Web](https://img.shields.io/badge/Web-Portafolio-222222?style=flat-square&logo=googlechrome&logoColor=white)](https://tu-sitio.com)
