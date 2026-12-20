import type { SiteCopy } from './types';

export const es: SiteCopy = {
  seo: {
    title: 'DownGit — Descargar Carpeta o Archivo de GitHub como ZIP',
    description:
      'Descarga cualquier carpeta, subcarpeta o archivo individual de GitHub como ZIP directo en tu navegador, sin git clone. API Git Trees en 1 llamada, vista previa de archivos, repos privados y enlaces compartibles.',
    keywords:
      'DownGit, descargar carpeta de GitHub, descargar subcarpeta GitHub, descargar directorio GitHub, descargar archivo GitHub ZIP, descargar carpeta repositorio privado GitHub',
    howToName: 'Cómo descargar una sola carpeta de GitHub en ZIP',
    howToDesc: 'Descarga cualquier directorio o archivo de GitHub directamente desde tu navegador con DownGit.',
    featureList: [
      'Descarga cualquier carpeta o archivo de GitHub en ZIP sin git clone',
      'API Git Trees en una sola petición con respaldo automático',
      'Vista previa interactiva del árbol de archivos con búsqueda y selección parcial',
      'Soporte para repositorios públicos y privados mediante OAuth local-first',
      '100% compatible con los enlaces compartibles clásicos de DownGit'
    ]
  },
  nav: {
    guides: 'Guías',
    urlConverter: 'Conversor URL',
    githubAuth: 'GitHub Auth',
    languageLabel: 'Idioma'
  },
  hero: {
    h1: 'Descarga cualquier carpeta o archivo de GitHub como ZIP',
    subtitle:
      'Pega el enlace de un directorio o archivo de GitHub para empaquetarlo directamente en tu navegador: sin git clone, sin subir archivos a servidores y con enlaces listos para compartir.'
  },
  workbench: {
    inputAriaLabel: 'URL de carpeta o archivo de GitHub',
    placeholder: 'https://github.com/owner/repo/tree/main/path/to/folder',
    clearUrl: 'Borrar URL',
    downloadZip: 'Descargar ZIP',
    previewFiles: 'Ver Archivos',
    shareLink: 'Crear Enlace',
    options: 'Opciones',
    customFilenameLabel: 'Nombre del archivo ZIP (opcional)',
    customFilenamePlaceholder: 'ej. mis-iconos',
    rootDirLabel: 'Carpeta raíz dentro del ZIP',
    rootDirDefault: 'Predeterminada (nombre de carpeta)',
    rootDirNone: 'Ninguna (archivos en la raíz)',
    rootDirCustom: 'Nombre personalizado',
    rootDirCustomPlaceholder: 'Nombre de la carpeta',
    recent: 'Recientes',
    clear: 'Limpiar',
    cancel: 'Cancelar',
    copy: 'Copiar',
    copied: 'Copiado',
    directDownloadLinkLabel: 'Enlace directo de descarga (compatible con URLs clásicas de DownGit)',
    resolving: 'Obteniendo árbol de archivos desde GitHub...',
    zipping: 'Comprimiendo archivo ZIP en tu navegador...',
    downloadingLabel: 'Descargando',
    openOnGitHub: 'Abrir en GitHub',
    inspectOnGitHub: 'Revisar en GitHub',
    signInWithGitHub: 'Iniciar sesión con GitHub',
    downloadAnyway: 'Descargar igualmente',
    rateLimitBanner:
      'Límite anónimo de la API de GitHub alcanzado (60 pet/h). Conecta GitHub Auth para subir a 5.000 pet/h.',
    execWarningPrefix: 'Esta descarga contiene',
    execWarningSuffix:
      'Descarga y ejecuta archivos únicamente de repositorios de GitHub en los que confíes.',
    sharedLinkNotice:
      'Enlace compartido cargado para {repo}. Descarga solo de repositorios de confianza: usa "Ver Archivos" para inspeccionar primero o haz clic en "Descargar ZIP" para continuar.',
    invalidLinkUrl: 'La URL incluida en este enlace no es una dirección válida de GitHub.',
    invalidGitHubUrl: 'Introduce una URL válida de repositorio, carpeta o archivo de GitHub.',
    invalidPreviewUrl: 'Introduce una URL válida de carpeta o archivo de GitHub para previsualizar.',
    invalidShareUrl: 'Introduce primero una URL válida de GitHub.',
    emptyDir: 'Este directorio parece estar vacío.',
    repoRootNotice:
      'Esta es la URL raíz del repositorio (descarga todo el proyecto vía GitHub Archive). Ábrelo en GitHub para elegir una subcarpeta y pega aquí ese enlace.',
    authSuccessNotice:
      '¡GitHub conectado! El límite ampliado de 5.000 peticiones/hora ya está activo.',
    signedOutNotice: 'Sesión de GitHub cerrada.',
    cancelledNotice: 'Descarga cancelada.',
    savedPrefix: 'Guardado:',
    filesWord: 'archivos',
    fileWord: 'archivo',
    apiCallWord: 'llamada API',
    apiCallsWord: 'llamadas API',
    failedWord: 'con error'
  },
  popover: {
    connected: 'GitHub Conectado',
    quotaTitle: 'Cuota API de GitHub',
    freeTier: 'Anónimo · 60 / h',
    authedTier: '5.000 / h',
    remaining: 'Restante',
    resetsIn: 'Se reinicia en',
    checking: 'Consultando cuota de la API...',
    authedHintPrefix: 'Conectado como',
    authedHintSuffix: 'La cuota se comparte en tu cuenta de GitHub. Haz clic para gestionar permisos o cerrar sesión.',
    unauthedHint:
      'La cuota anónima (60/h) la cuenta GitHub por IP pública: VPNs o redes compartidas pueden haber consumido parte.',
    unauthedUpgrade:
      'Conecta GitHub para subirla a 5.000/h (solo de tu cuenta) y acceder a repos privados.',
    rateLimitGuideLink: '¿Por qué baja la cuota? Ver guía del error 403 →'
  },
  authModal: {
    title: 'GitHub Auth',
    quotaLabel: 'Cuota API de GitHub',
    left: 'restantes',
    resetsIn: 'reinicia en',
    scopeHeading: 'Alcance de Acceso',
    publicTitle: 'Solo repositorios públicos (recomendado)',
    publicDesc: 'Sube el límite de la API de GitHub de 60 a 5.000 peticiones/hora con permisos mínimos.',
    privateTitle: 'Repositorios públicos y privados',
    privateDesc: 'Añade el alcance repo para descargar carpetas desde repositorios privados.',
    localFirstLead: 'Local-first:',
    localFirstBody:
      'Tu access_token de GitHub se codifica en Base64 y se guarda únicamente en el localStorage de tu navegador, nunca en servidores externos. Volverás directo a tu enlace actual al terminar.',
    signOut: 'Cerrar sesión',
    cancel: 'Cancelar',
    continueWithGitHub: 'Continuar con GitHub',
    closeModal: 'Cerrar ventana'
  },
  fileTree: {
    ofWord: 'de',
    filesSelected: 'archivos seleccionados',
    left: 'restantes',
    downloadSelected: 'Descargar Selección',
    filterPlaceholder: 'Filtrar archivos por ruta...',
    selectAll: 'Seleccionar todo',
    clear: 'Limpiar',
    noMatchPrefix: 'No hay archivos que coincidan con',
    filesLabel: 'archivos'
  },
  sections: {
    howToTitle: 'Cómo descargar una carpeta de GitHub en 3 pasos',
    steps: [
      {
        title: 'Copia la URL de GitHub',
        desc: 'Abre cualquier carpeta, archivo o repositorio en GitHub (admite main, master y ramas con /) y copia el enlace.'
      },
      {
        title: 'Previsualiza o descarga directo',
        desc: 'Haz clic en Descargar ZIP al instante, o en Ver Archivos para revisar tamaños, buscar rutas y elegir solo los necesarios.'
      },
      {
        title: 'Guarda el ZIP o comparte',
        desc: 'Los archivos se descargan en paralelo y se comprimen localmente en tu navegador, o genera un enlace reutilizable para READMEs.'
      }
    ],
    featuresTitle: 'Diseñado para velocidad y privacidad',
    features: [
      {
        lead: 'API Git Trees en 1 llamada:',
        desc: 'Resuelve subdirectorios completos en una sola petición sin agotar tu cuota por cada subcarpeta.'
      },
      {
        lead: 'Concurrente y cancelable:',
        desc: 'Descarga 6 archivos en paralelo con progreso en bytes en vivo y cancelación en un clic.'
      },
      {
        lead: 'Compatible con repos privados:',
        desc: 'Usa la API Git Blobs de GitHub al autenticarte con el alcance repo, sin servidores intermedios.'
      }
    ],
    bookmarkletTitle: 'Bookmarklet de 1 clic para GitHub',
    bookmarkletDesc:
      'Arrastra este botón a tu barra de marcadores. Cuando explores una carpeta en GitHub, haz clic para abrirla directamente en DownGit.',
    bookmarkletButton: 'DownGit Esta Carpeta',
    bookmarkletHint: 'Arrastra a marcadores',
    guidesCardTitle: 'Guías de Descarga en GitHub',
    guidesCardDesc:
      'Compara DownGit vs git sparse-checkout vs degit, soluciona el límite de 60 pet/h y descarga carpetas privadas.',
    faqTitle: 'Preguntas Frecuentes',
    faqs: [
      {
        q: '¿Cómo descargar una sola carpeta de GitHub sin clonar todo el repositorio?',
        a: 'Copia la URL de la carpeta desde GitHub (por ejemplo, un enlace /tree/rama/carpeta), pégala en DownGit y haz clic en Descargar ZIP. DownGit obtiene solo ese directorio y crea el ZIP directamente en tu navegador.'
      },
      {
        q: '¿Por qué alcancé el límite de la API de GitHub y cómo lo soluciono?',
        a: 'GitHub limita las peticiones sin autenticar a 60 por hora por dirección IP. Haz clic en GitHub Auth arriba para iniciar sesión (con repositorios públicos basta) y ampliar de inmediato a 5.000 peticiones/hora.'
      },
      {
        q: '¿Puede DownGit descargar carpetas de repositorios privados?',
        a: 'Sí. En GitHub Auth elige "Repositorios públicos y privados" (alcance repo) y autoriza. DownGit descarga los archivos de forma segura mediante la API Git Blobs directo desde tu navegador.'
      },
      {
        q: '¿Cómo funcionan los enlaces compartibles y parámetros de URL?',
        a: 'DownGit soporta enlaces #/home?url=... con los parámetros fileName y rootDirectory (true, false o nombre personalizado), manteniendo 100% de compatibilidad con enlaces antiguos.'
      },
      {
        q: '¿Es seguro DownGit? ¿Dónde se guarda mi token de GitHub?',
        a: 'DownGit es local-first: todo se descarga y comprime en la memoria de tu navegador. Si usas GitHub Auth, tu access_token se guarda codificado en Base64 solo en localStorage y puedes borrarlo cuando quieras.'
      },
      {
        q: '¿Puedo ver y elegir archivos específicos antes de descargar?',
        a: 'Sí. Haz clic en Ver Archivos para cargar el árbol con tamaños y buscador, selecciona solo los archivos que necesites y pulsa Descargar Selección.'
      }
    ],
    toolsTitle: 'Más herramientas local-first de forthink',
    toolsSubtitle: 'Herramientas web y extensiones ligeras · En tu navegador · Sin cuenta',
    allTools: 'Ver las 11 apps',
    support: 'Apoyar'
  }
};
