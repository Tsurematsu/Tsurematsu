<p align="center">
  <img src="./assets/banner.png" alt="Jose Daniel Solano — Backend Engineering, Infrastructure & Developer Experience" width="100%" />
</p>

<p align="center">
  <strong>Desarrollador Backend · Infraestructura &amp; Developer Experience (DX)</strong>
</p>

Desarrollador **Backend** enfocado en construir APIs, servicios escalables y arquitecturas limpias y portables con lenguajes de entorno empresarial (**TypeScript / Node.js, Java, Python, C#, PostgreSQL**). Como segundo enfoque, trabajo en **Infraestructura y Developer Experience (DX)**: contenedores, plataformas resilientes y flujos reproducibles que permiten a los equipos desarrollar y desplegar sin fricción.

> Me gusta entender lo que hay debajo de cada servicio, probarlo hasta el límite y automatizar solo cuando ya sé cuál es la forma estable: empecé preguntándome cómo funciona **k3s** y terminé construyendo un ecosistema completo para operarlo.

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

**Backend, Lenguajes Empresariales y Datos**

![TypeScript](./assets/badges/typescript.svg)
![Node.js](./assets/badges/nodejs.svg)
![Java](./assets/badges/java.svg)
![Python](./assets/badges/python.svg)
![.NET / C#](./assets/badges/dotnet.svg)
![PostgreSQL](./assets/badges/postgresql.svg)
![Nx](./assets/badges/nx.svg)
![Lit](./assets/badges/lit.svg)

**Infraestructura, Contenedores y Redes (DX)**

![Kubernetes / k3s](./assets/badges/kubernetes.svg)
![Podman](./assets/badges/podman.svg)
![Headscale / Tailscale](./assets/badges/tailscale.svg)
![Cloudflare Tunnel](./assets/badges/cloudflare.svg)
![WireGuard](./assets/badges/wireguard.svg)

<!-- Puedes añadir más tecnologías aquí -->

---

## Organizaciones

<!-- ORGS:START -->
| Organización | Descripción | Dashboard | Repos públicos |
| :--- | :--- | :---: | :---: |
| <img src="https://avatars.githubusercontent.com/u/365445030?v=4&s=64" width="24" height="24" align="absmiddle" alt="DevToolsCli" /> &nbsp; **[DevTooolsCli](https://github.com/DevToolsCli)** | — | [Ver sitio](https://devtoolscli.github.io/.github/) | `8` |
| <img src="https://avatars.githubusercontent.com/u/362155745?v=4&s=64" width="24" height="24" align="absmiddle" alt="k3stool" /> &nbsp; **[k3stool](https://github.com/k3stool)** | — | — | `7` |
| <img src="https://avatars.githubusercontent.com/u/366801377?v=4&s=64" width="24" height="24" align="absmiddle" alt="TsureAPPS" /> &nbsp; **[Tsure APP's](https://github.com/TsureAPPS)** | — | [Ver sitio](https://tsureapps.github.io/.github/) | `4` |
| <img src="https://avatars.githubusercontent.com/u/340208583?v=4&s=64" width="24" height="24" align="absmiddle" alt="navi-flotip" /> &nbsp; **[Flotip](https://github.com/navi-flotip)** | — | [Ver sitio](https://navi-flotip.github.io/.github/) | `3` |
<!-- ORGS:END -->

---

## Contacto

[![GitHub](./assets/badges/github.svg)](https://github.com/Tsurematsu)
[![LinkedIn](./assets/badges/linkedin.svg)](https://www.linkedin.com/in/jose-daniel-solano-garcia-751634246/)
[![Email](./assets/badges/email.svg)](mailto:daniel120802@gmail.com)
