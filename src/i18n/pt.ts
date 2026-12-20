import type { SiteCopy } from './types';

export const pt: SiteCopy = {
  seo: {
    title: 'DownGit — Baixar Pasta ou Arquivo do GitHub como ZIP',
    description:
      'Baixe qualquer pasta, subpasta ou arquivo individual do GitHub como ZIP direto no navegador, sem git clone. API Git Trees em 1 chamada, prévia de arquivos, repositórios privados e links compartilháveis.',
    keywords:
      'DownGit, baixar pasta do GitHub, baixar subpasta GitHub, download diretório GitHub, baixar arquivo GitHub ZIP, baixar pasta repositório privado GitHub',
    howToName: 'Como baixar apenas uma pasta do GitHub em ZIP',
    howToDesc: 'Baixe qualquer diretório ou arquivo do GitHub direto no navegador usando o DownGit.',
    featureList: [
      'Baixe qualquer pasta ou arquivo do GitHub em ZIP sem usar git clone',
      'API Git Trees em uma única chamada com fallback automático',
      'Prévia interativa da árvore de arquivos com busca e seleção parcial',
      'Suporte a repositórios públicos e privados via OAuth local-first',
      '100% compatível com links compartilháveis antigos do DownGit'
    ]
  },
  nav: {
    guides: 'Guias',
    urlConverter: 'Conversor de URL',
    githubAuth: 'GitHub Auth',
    languageLabel: 'Idioma'
  },
  hero: {
    h1: 'Baixe qualquer pasta ou arquivo do GitHub como ZIP',
    subtitle:
      'Cole o link de um diretório ou arquivo do GitHub para compactar direto no navegador — sem git clone, sem enviar arquivos para servidores e com links prontos para compartilhar.'
  },
  workbench: {
    inputAriaLabel: 'URL da pasta ou arquivo no GitHub',
    placeholder: 'https://github.com/owner/repo/tree/main/path/to/folder',
    clearUrl: 'Limpar URL',
    downloadZip: 'Baixar ZIP',
    previewFiles: 'Ver Arquivos',
    shareLink: 'Gerar Link',
    options: 'Opções',
    customFilenameLabel: 'Nome do arquivo ZIP (opcional)',
    customFilenamePlaceholder: 'ex.: meus-icones',
    rootDirLabel: 'Pasta raiz dentro do ZIP',
    rootDirDefault: 'Padrão (nome da pasta)',
    rootDirNone: 'Nenhuma (arquivos na raiz)',
    rootDirCustom: 'Nome personalizado',
    rootDirCustomPlaceholder: 'Nome da pasta',
    recent: 'Recentes',
    clear: 'Limpar',
    cancel: 'Cancelar',
    copy: 'Copiar',
    copied: 'Copiado',
    directDownloadLinkLabel: 'Link direto de download (compatível com URLs antigas do DownGit)',
    resolving: 'Buscando árvore de arquivos no GitHub...',
    zipping: 'Compactando ZIP localmente no navegador...',
    downloadingLabel: 'Baixando',
    openOnGitHub: 'Abrir no GitHub',
    inspectOnGitHub: 'Conferir no GitHub',
    signInWithGitHub: 'Entrar com GitHub',
    downloadAnyway: 'Baixar mesmo assim',
    rateLimitBanner:
      'Limite anônimo da API do GitHub atingido (60 req/h). Conecte sua conta GitHub para liberar 5.000 req/h.',
    execWarningPrefix: 'Este download contém',
    execWarningSuffix:
      'Baixe e execute arquivos apenas de repositórios do GitHub em que você confia.',
    sharedLinkNotice:
      'Link compartilhado carregado para {repo}. Baixe apenas de repositórios confiáveis — clique em "Ver Arquivos" para inspecionar antes ou em "Baixar ZIP" para continuar.',
    invalidLinkUrl: 'A URL dentro deste link não é um endereço válido do GitHub.',
    invalidGitHubUrl: 'Informe uma URL válida de repositório, pasta ou arquivo do GitHub.',
    invalidPreviewUrl: 'Informe uma URL válida de pasta ou arquivo do GitHub para visualizar.',
    invalidShareUrl: 'Informe primeiro uma URL válida do GitHub.',
    emptyDir: 'Este diretório parece estar vazio.',
    repoRootNotice:
      'Esta é a URL raiz do repositório (baixa o projeto inteiro pelo GitHub Archive). Abra no GitHub para escolher uma subpasta específica e cole o link aqui.',
    authSuccessNotice:
      'GitHub conectado! O limite ampliado de 5.000 requisições/hora já está ativo.',
    signedOutNotice: 'Sessão do GitHub encerrada.',
    cancelledNotice: 'Download cancelado.',
    savedPrefix: 'Salvo:',
    filesWord: 'arquivos',
    fileWord: 'arquivo',
    apiCallWord: 'chamada de API',
    apiCallsWord: 'chamadas de API',
    failedWord: 'com falha'
  },
  popover: {
    connected: 'GitHub Conectado',
    quotaTitle: 'Cota da API do GitHub',
    freeTier: 'Anônimo · 60 / h',
    authedTier: '5.000 / h',
    remaining: 'Restante',
    resetsIn: 'Reinicia em',
    checking: 'Consultando cota da API...',
    authedHintPrefix: 'Conectado como',
    authedHintSuffix: 'A cota é compartilhada na sua conta GitHub. Clique para gerenciar permissões ou sair.',
    unauthedHint:
      'A cota anônima (60/h) é contada pelo GitHub por IP público — VPNs ou redes compartilhadas podem já ter consumido parte dela.',
    unauthedUpgrade:
      'Conecte o GitHub para elevar para 5.000/h (exclusivo da sua conta) e liberar repos privados.',
    rateLimitGuideLink: 'Por que a cota diminui? Veja o guia do erro 403 →'
  },
  authModal: {
    title: 'GitHub Auth',
    quotaLabel: 'Cota da API do GitHub',
    left: 'restantes',
    resetsIn: 'reinicia em',
    scopeHeading: 'Escopo de Acesso',
    publicTitle: 'Apenas repositórios públicos (recomendado)',
    publicDesc: 'Aumenta o limite da API do GitHub de 60 para 5.000 req/h com permissão mínima.',
    privateTitle: 'Repositórios públicos e privados',
    privateDesc: 'Adiciona o escopo repo para baixar pastas de repositórios privados.',
    localFirstLead: 'Local-first:',
    localFirstBody:
      'Seu access_token do GitHub é codificado em Base64 e salvo apenas no localStorage do seu navegador — nunca em servidores externos. Você voltará direto para o link atual após autenticar.',
    signOut: 'Sair',
    cancel: 'Cancelar',
    continueWithGitHub: 'Continuar com GitHub',
    closeModal: 'Fechar janela'
  },
  fileTree: {
    ofWord: 'de',
    filesSelected: 'arquivos selecionados',
    left: 'restantes',
    downloadSelected: 'Baixar Selecionados',
    filterPlaceholder: 'Filtrar arquivos por caminho...',
    selectAll: 'Selecionar tudo',
    clear: 'Limpar',
    noMatchPrefix: 'Nenhum arquivo encontrado para',
    filesLabel: 'arquivos'
  },
  sections: {
    howToTitle: 'Como baixar uma pasta do GitHub em 3 passos',
    steps: [
      {
        title: 'Copie a URL do GitHub',
        desc: 'Abra qualquer pasta, arquivo ou repositório no GitHub (suporta main, master e branches com /) e copie o link.'
      },
      {
        title: 'Visualize ou baixe direto',
        desc: 'Clique em Baixar ZIP na hora, ou use Ver Arquivos para checar tamanhos, filtrar caminhos e escolher só o que precisa.'
      },
      {
        title: 'Salve o ZIP ou compartilhe',
        desc: 'Os arquivos são baixados em paralelo e compactados localmente no navegador — ou gere um link pronto para READMEs e tutoriais.'
      }
    ],
    featuresTitle: 'Feito para velocidade e privacidade',
    features: [
      {
        lead: 'API Git Trees em 1 chamada:',
        desc: 'Resolve subdiretórios inteiros em uma única requisição à API em vez de gastar cota em cada subpasta.'
      },
      {
        lead: 'Paralelo e cancelável:',
        desc: 'Baixa 6 arquivos simultaneamente com progresso em bytes em tempo real e cancelamento em um clique.'
      },
      {
        lead: 'Suporte a repositórios privados:',
        desc: 'Usa a API Git Blobs do GitHub quando autenticado com escopo repo — sem servidores intermediários.'
      }
    ],
    bookmarkletTitle: 'Bookmarklet de 1 clique para GitHub',
    bookmarkletDesc:
      'Arraste este botão para a barra de favoritos. Quando estiver navegando em uma pasta no GitHub, clique nele para abrir direto no DownGit.',
    bookmarkletButton: 'DownGit Esta Pasta',
    bookmarkletHint: 'Arraste para os favoritos',
    guidesCardTitle: 'Guias de Download do GitHub',
    guidesCardDesc:
      'Compare DownGit vs git sparse-checkout vs degit, resolva o limite de 60 req/h e baixe pastas privadas.',
    faqTitle: 'Perguntas Frequentes',
    faqs: [
      {
        q: 'Como baixar apenas uma pasta do GitHub sem clonar o repositório inteiro?',
        a: 'Copie a URL da pasta no GitHub (por exemplo, um link /tree/branch/pasta), cole no DownGit e clique em Baixar ZIP. O DownGit busca apenas esse diretório pela API do GitHub e gera o arquivo ZIP direto no navegador.'
      },
      {
        q: 'Por que atingi o limite da API do GitHub e como resolver?',
        a: 'O GitHub limita requisições não autenticadas a 60 por hora por IP. Clique em GitHub Auth no topo para entrar (apenas repositórios públicos já basta) e subir imediatamente para 5.000 requisições por hora.'
      },
      {
        q: 'O DownGit consegue baixar pastas de repositórios privados?',
        a: 'Sim. Em GitHub Auth, escolha "Repositórios públicos e privados" (escopo repo) e autorize. Os arquivos são baixados direto do navegador via API Git Blobs do GitHub, sem passar por servidores de terceiros.'
      },
      {
        q: 'Como funcionam os links compartilháveis e os parâmetros de URL?',
        a: 'O DownGit aceita links no formato #/home?url=... com os parâmetros opcionais fileName e rootDirectory (true, false ou nome personalizado), mantendo 100% de compatibilidade com links antigos.'
      },
      {
        q: 'O DownGit é seguro? Onde fica guardado meu token do GitHub?',
        a: 'O DownGit é local-first: os arquivos são baixados e compactados na memória do seu navegador. Se você conectar sua conta, o access_token fica codificado em Base64 apenas no localStorage local e pode ser removido a qualquer momento.'
      },
      {
        q: 'Posso visualizar e escolher arquivos específicos antes de baixar?',
        a: 'Sim. Clique em Ver Arquivos para abrir a árvore do diretório com tamanhos e filtro de busca, marque apenas o que deseja e clique em Baixar Selecionados.'
      }
    ],
    toolsTitle: 'Mais ferramentas local-first da forthink',
    toolsSubtitle: 'Ferramentas web e extensões focadas · Rodam no navegador · Sem cadastro',
    allTools: 'Ver todos os 11 apps',
    support: 'Apoiar'
  }
};
