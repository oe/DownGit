import type { Guide } from './types';

export const ES_GUIDES: Guide[] = [
  {
    slug: 'downgit-vs-sparse-checkout-vs-degit',
    title: 'DownGit vs git sparse-checkout vs degit: Mejor forma de descargar una carpeta de GitHub',
    shortTitle: 'DownGit vs sparse-checkout vs degit',
    description:
      'Compara DownGit en el navegador, git sparse-checkout y degit por CLI para descargar una sola subcarpeta de GitHub en monorepos, repos privados o equipos sin Git.',
    keywords:
      'downgit vs sparse-checkout, degit vs downgit, descargar carpeta github sin clonar, descarga subdirectorio github, clon parcial git',
    category: 'Comparativa',
    readingTime: '4 min de lectura',
    updatedAt: '2026-12-19',
    summary:
      'Si solo necesitas los archivos de una carpeta de GitHub en ZIP ahora mismo, DownGit es la vía más rápida y sin instalación. Si necesitas historial de Git o vas a hacer commits, usa git sparse-checkout. Para crear proyectos desde plantillas en consola, degit es ideal.',
    sections: [
      {
        heading: 'Comparativa rápida',
        paragraphs: [
          'GitHub no incluye un botón nativo para descargar un solo subdirectorio. Por eso los desarrolladores suelen elegir entre tres herramientas: DownGit en el navegador, git sparse-checkout o degit desde la terminal.'
        ],
        table: {
          headers: ['Criterio', 'DownGit (Navegador)', 'git sparse-checkout', 'degit (CLI)'],
          rows: [
            ['Instalación previa', 'Ninguna (en el navegador)', 'Git 2.25+ CLI', 'Node.js / npx'],
            ['Conserva historial .git', 'No (ZIP limpio)', 'Sí (completo o shallow)', 'No (copia limpia)'],
            ['Repositorios privados', 'Sí (OAuth opcional)', 'Sí (SSH / PAT)', 'Parcial (modo git)'],
            ['Elegir archivos', 'Sí (árbol interactivo)', 'Mediante reglas cone', 'Solo carpeta completa'],
            ['Enlace compartible', 'Sí (#/home?url=...)', 'No', 'No'],
            ['Ideal para', 'Descargas puntuales y docs', 'Trabajo activo en monorepos', 'Plantillas por CLI']
          ]
        }
      },
      {
        heading: 'Cuándo conviene usar DownGit',
        paragraphs: [
          'DownGit se ejecuta íntegramente en tu navegador: consulta la GitHub Git Trees API una sola vez, te permite revisar y seleccionar archivos y empaqueta el ZIP en memoria sin servidores intermedios.'
        ],
        bullets: [
          'Solo necesitas una carpeta dentro de un repositorio grande o monorepo sin clonar todo.',
          'Estás en un equipo sin Git o quieres incluir un enlace directo de descarga en un README o curso.',
          'Quieres ver tamaños de archivo y excluir recursos innecesarios antes de generar el ZIP.',
          'Necesitas descargar una carpeta de un repositorio privado rápidamente con GitHub OAuth.'
        ]
      },
      {
        heading: 'Cuándo usar git sparse-checkout',
        paragraphs: [
          'Usa git sparse-checkout si necesitas historial de commits, planeas hacer git pull de futuras actualizaciones o subir cambios. Combinar --filter=blob:none con --sparse evita descargar blobs fuera de tu ruta.'
        ],
        code: {
          label: 'Shell (Git 2.25+)',
          content: `git clone --filter=blob:none --no-checkout --depth 1 <repo-url>
cd <repo-dir>
git sparse-checkout init --cone
git sparse-checkout set path/to/folder
git checkout`
        }
      },
      {
        heading: 'Cuándo usar degit',
        paragraphs: [
          'degit descarga el tarball del repositorio y extrae una subcarpeta sin metadatos .git. Encaja muy bien en scripts automatizados cuando Node.js ya forma parte de tu flujo.'
        ],
        code: {
          label: 'Shell (Node.js)',
          content: `npx degit <owner>/<repo>/path/to/folder my-local-folder`
        }
      }
    ],
    faqs: [
      {
        q: '¿DownGit descarga más rápido que git clone?',
        a: 'Para una carpeta pequeña dentro de un repositorio grande, sí: solo descarga en paralelo los archivos de esa carpeta sin clonar el historial ni otros directorios.'
      },
      {
        q: '¿Sirve para carpetas enormes con miles de archivos?',
        a: 'Como el ZIP se arma en la memoria del navegador, DownGit funciona mejor hasta unos cientos de archivos y decenas de MB. Para carpetas de varios GB, usa git sparse-checkout.'
      }
    ]
  },
  {
    slug: 'download-private-github-folder',
    title: 'Cómo descargar una carpeta de un repositorio privado de GitHub sin clonar',
    shortTitle: 'Descargar de repo privado',
    description:
      'Guía paso a paso para descargar una subcarpeta o archivo de un repositorio privado de GitHub en tu navegador usando OAuth opcional, sin subir tu código a terceros.',
    keywords:
      'descargar carpeta repositorio privado github, zip repo privado github, downgit privado, github oauth local',
    category: 'Repos Privados',
    readingTime: '3 min de lectura',
    updatedAt: '2026-12-19',
    summary:
      'Para descargar una carpeta de un repositorio privado en DownGit, inicia sesión con GitHub OAuth (alcance repo), pega la URL privada y descarga el ZIP. Tanto tu token como los archivos permanecen exclusivamente en tu navegador.',
    sections: [
      {
        heading: 'Por qué los repositorios privados devuelven 404 sin sesión',
        paragraphs: [
          'GitHub responde con HTTP 404 en lugar de 403 ante peticiones no autenticadas a repositorios privados para no revelar su existencia. Por ello, cualquier herramienta web necesita un token válido con permiso de lectura.'
        ]
      },
      {
        heading: 'Paso a paso con DownGit',
        bullets: [
          'Abre DownGit y pulsa el botón de acceso de GitHub en la esquina superior derecha.',
          'Elige el acceso para repositorios privados (alcance repo) y aprueba OAuth. El token se guarda únicamente en el localStorage de tu navegador.',
          'Copia la URL de la carpeta privada en GitHub (por ejemplo, /tree/<branch>/<folder>) y pégala en el buscador.',
          'Opcionalmente pulsa "Vista previa de archivos" para revisar el árbol y marcar solo lo que necesitas.',
          'Pulsa "Descargar ZIP" para obtener los archivos directo desde la API de GitHub y comprimirlos localmente.'
        ]
      },
      {
        heading: 'Modelo de seguridad y privacidad',
        paragraphs: [
          'DownGit funciona bajo un enfoque local-first: las peticiones van directamente de tu navegador a api.github.com y el ZIP se construye en cliente sin pasar por servidores de DownGit.'
        ],
        bullets: [
          'Token local: se almacena solo en localStorage y se borra al instante al cerrar sesión.',
          'SAML SSO de organizaciones: si tu empresa exige SAML SSO, autoriza la aplicación OAuth para esa organización en GitHub Settings > Applications.',
          'Revocación: puedes revocar el acceso en cualquier momento desde Authorized OAuth Apps en GitHub.'
        ]
      }
    ],
    faqs: [
      {
        q: 'Ya inicié sesión, ¿por qué sigue apareciendo 404 en un repo privado?',
        a: 'Las dos causas más habituales son haber iniciado sesión solo con alcance público (sin repo) o que el repositorio pertenezca a una organización con SAML SSO pendiente de autorizar.'
      },
      {
        q: '¿DownGit guarda o registra mi código privado?',
        a: 'No. Todas las descargas van directo de tu navegador a GitHub y la compresión ocurre en memoria local.'
      }
    ]
  },
  {
    slug: 'github-api-rate-limit',
    title: 'Cómo solucionar el error 403 (Rate Limit) de la API de GitHub al descargar carpetas',
    shortTitle: 'Solucionar error 403 de API',
    description:
      'Descubre por qué aparece el límite anónimo de 60 peticiones/hora por IP en GitHub y cómo subir tu cuota a 5.000 peticiones/hora al instante.',
    keywords:
      'error 403 github api rate limit, limite 60 peticiones github, subir cuota api github 5000, downgit rate limit',
    category: 'Solución de problemas',
    readingTime: '3 min de lectura',
    updatedAt: '2026-12-19',
    summary:
      'Las peticiones anónimas a la API de GitHub están limitadas a 60 por hora por IP, cuota que se agota rápido en oficinas o VPN compartidas. Iniciar sesión con GitHub OAuth eleva tu límite personal a 5.000 peticiones/hora.',
    sections: [
      {
        heading: 'Cuota anónima frente a cuota autenticada',
        table: {
          headers: ['Modo', 'Límite por hora', 'Ámbito', 'Impacto de IP compartida'],
          rows: [
            ['Anónimo (sin sesión)', '60 peticiones / hora', 'Por dirección IP', 'Compartido con toda la VPN o red corporativa'],
            ['Autenticado (GitHub OAuth)', '5.000 peticiones / hora', 'Por cuenta de GitHub', 'Exclusivo de tu cuenta, sin verse afectado por IP compartida']
          ]
        }
      },
      {
        heading: 'Por qué tu cuota anónima ya aparece consumida o varía al recargar',
        paragraphs: [
          'Como GitHub contabiliza el límite anónimo por dirección IP pública de salida, es normal ver menos de 60 peticiones disponibles antes de tu primera descarga, o notar que la cifra sube y baja (por ejemplo, de 42 a 53) al actualizar la página.'
        ],
        bullets: [
          'VPN, proxy o NAT de oficina compartidos: otros usuarios con la misma IP pública consumen del mismo cupo de 60/hora.',
          'Rotación de IPs de salida: muchos proxies y VPN balancean conexiones entre varias IPs, de modo que una recarga sale por la IP A (42 restantes) y la siguiente por la IP B (53 restantes).',
          'Cambio entre IPv4 e IPv6: en redes dual-stack, el navegador puede alternar entre IPv4 e IPv6, y GitHub los cuenta por separado.',
          'Cuota estable al iniciar sesión: al conectar GitHub OAuth el conteo pasa a tu cuenta personal (5.000/hora) y deja de fluctuar.'
        ]
      },
      {
        heading: 'Cómo minimiza DownGit el consumo de API',
        paragraphs: [
          'Los métodos recursivos habituales llaman a la Contents API por cada subcarpeta, consumiendo decenas de peticiones en una sola descarga. DownGit lo evita con estas mejoras:'
        ],
        bullets: [
          'Git Trees API en 1 petición: obtiene el árbol completo del directorio en una sola llamada.',
          'Descarga Raw en repos públicos: los archivos se bajan desde raw.githubusercontent.com sin gastar cuota de la REST API.',
          'Indicador de cuota en vivo: pasa el cursor sobre el botón de GitHub arriba para ver tus peticiones restantes y el tiempo de reinicio.'
        ]
      },
      {
        heading: 'Cómo resolver el error 403 ahora mismo',
        bullets: [
          'Vía más rápida: inicia sesión con GitHub en la barra superior para pasar de 60/h a 5.000/h.',
          'Si prefieres no iniciar sesión: desconéctate de VPNs públicas saturadas o espera el reinicio indicado en el contador.',
          'En monorepos grandes, introduce directamente la URL de la subcarpeta exacta en lugar de la raíz.'
        ]
      }
    ],
    faqs: [
      {
        q: '¿Por qué me salió 403 en mi primera descarga del día?',
        a: 'Si usas una VPN compartida, Wi-Fi universitario o red de oficina, GitHub agrupa las 60 peticiones anónimas/hora entre todas las personas bajo la misma IP pública.'
      },
      {
        q: '¿Descargar 100 archivos públicos consume 100 peticiones de API?',
        a: 'No. En repos públicos DownGit usa 1 o 2 llamadas para resolver la rama y el árbol, y baja los archivos desde raw.githubusercontent.com sin consumir cuota REST.'
      }
    ]
  },
  {
    slug: 'shareable-download-link',
    title: 'Cómo crear un enlace directo de descarga para cualquier carpeta de GitHub',
    shortTitle: 'Crear enlaces compartibles',
    description:
      'Genera URLs permanentes y retrocompatibles de DownGit (#/home?url=...) para compartir carpetas de GitHub en READMEs, tutoriales y documentación.',
    keywords:
      'enlace directo carpeta github, crear link downgit, boton descarga readme github, parametros url downgit',
    category: 'Flujos de trabajo',
    readingTime: '3 min de lectura',
    updatedAt: '2026-12-19',
    summary:
      'DownGit admite enlaces hash sin estado (#/home?url=...) listos para incrustar en documentación o READMEs. Quien abre el enlace ve primero un aviso con el repositorio exacto antes de generar el ZIP.',
    sections: [
      {
        heading: 'Referencia de parámetros de URL',
        paragraphs: [
          'Todos los enlaces compartibles siguen este formato, 100% compatible con enlaces existentes de DownGit:'
        ],
        code: {
          label: 'Formato del enlace',
          content: `#/home?url=<encoded-github-url>&fileName=<zip-name>&rootDirectory=<true|false|custom-folder>`
        },
        table: {
          headers: ['Parámetro', 'Obligatorio', 'Descripción'],
          rows: [
            ['url', 'Sí', 'URL codificada de la carpeta, archivo o repositorio de GitHub.'],
            ['fileName', 'No', 'Nombre personalizado del archivo .zip (sin la extensión .zip).'],
            ['rootDirectory', 'No', 'true (por defecto: envuelve en la carpeta objetivo), false (raíz plana) o nombre personalizado.']
          ]
        }
      },
      {
        heading: 'Por qué DownGit pide confirmación en enlaces compartidos',
        paragraphs: [
          'Al abrir un enlace compartido por terceros, DownGit evita iniciar descargas automáticas sin aviso y muestra un banner con el repositorio y la ruta exactos para que el destinatario decida.'
        ],
        bullets: [
          'Previene descargas no solicitadas desde repositorios desconocidos.',
          'Permite abrir "Vista previa de archivos" para revisar el contenido antes de guardarlo.',
          'Muestra una confirmación adicional si el paquete incluye ejecutables o scripts (.exe, .dmg, .bat, .ps1, etc.).'
        ]
      },
      {
        heading: 'Forma más rápida de generar el enlace',
        paragraphs: [
          'Pega cualquier URL de carpeta o archivo en la portada de DownGit, ajusta si lo necesitas el nombre del ZIP o la carpeta raíz en Opciones y pulsa "Crear Enlace" para copiarlo al instante.'
        ]
      }
    ],
    faqs: [
      {
        q: '¿Siguen funcionando los enlaces ya publicados de DownGit?',
        a: 'Sí. El formato #/home?url=...&fileName=...&rootDirectory=... es 100% retrocompatible.'
      },
      {
        q: '¿Puedo fijar un enlace a un tag o commit concreto?',
        a: 'Sí. Copia la URL de GitHub mientras ves un tag o hash de commit (/tree/<tag-o-sha>/<carpeta>) para que los cambios futuros en main no afecten la descarga.'
      }
    ]
  }
];
