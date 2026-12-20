import type { Guide } from './types';

export const PT_GUIDES: Guide[] = [
  {
    slug: 'downgit-vs-sparse-checkout-vs-degit',
    title: 'DownGit vs git sparse-checkout vs degit: Qual a melhor forma de baixar uma pasta do GitHub',
    shortTitle: 'DownGit vs sparse-checkout vs degit',
    description:
      'Compare o DownGit no navegador, o git sparse-checkout nativo e o degit via CLI para baixar apenas uma subpasta do GitHub em monorepos, repos privados ou máquinas sem Git.',
    keywords:
      'downgit vs sparse-checkout, degit vs downgit, baixar pasta github sem clonar, download subdiretorio github, clone parcial git',
    category: 'Comparativo',
    readingTime: '4 min de leitura',
    updatedAt: '2026-12-19',
    summary:
      'Se você só quer os arquivos de uma pasta do GitHub em ZIP agora, o DownGit é a opção mais rápida e sem instalação. Se precisa do histórico Git ou vai enviar commits, use git sparse-checkout. Para criar projetos a partir de templates no terminal, o degit resolve bem.',
    sections: [
      {
        heading: 'Comparativo rápido',
        paragraphs: [
          'O GitHub não oferece um botão nativo para baixar apenas uma subpasta. Na prática, devs costumam escolher entre três caminhos: um gerador de ZIP no navegador como o DownGit, o git sparse-checkout ou o degit via Node.js.'
        ],
        table: {
          headers: ['Critério', 'DownGit (Navegador)', 'git sparse-checkout', 'degit (CLI)'],
          rows: [
            ['Instalação', 'Nenhuma (direto no navegador)', 'Git 2.25+ CLI', 'Node.js / npx'],
            ['Mantém histórico .git', 'Não (ZIP limpo)', 'Sim (completo ou shallow)', 'Não (cópia limpa)'],
            ['Repositórios privados', 'Sim (OAuth opcional)', 'Sim (SSH / PAT)', 'Parcial (modo git)'],
            ['Escolher arquivos', 'Sim (árvore interativa)', 'Via regras cone/padrão', 'Apenas pasta inteira'],
            ['Link compartilhável', 'Sim (#/home?url=...)', 'Não', 'Não'],
            ['Melhor para', 'Downloads pontuais e docs', 'Desenvolvimento em monorepos', 'Scaffolding de templates']
          ]
        }
      },
      {
        heading: 'Quando usar o DownGit',
        paragraphs: [
          'O DownGit roda 100% no seu navegador: consulta a GitHub Git Trees API uma única vez, permite filtrar os arquivos antes de baixar e gera o ZIP localmente sem passar por servidor intermediário.'
        ],
        bullets: [
          'Você quer só uma pasta de um repositório grande ou monorepo sem esperar um clone inteiro.',
          'Está em um computador sem Git instalado ou quer colocar um link direto de download em READMEs e cursos.',
          'Quer conferir o tamanho dos arquivos e selecionar apenas os assets necessários antes de zipar.',
          'Precisa baixar uma pasta de um repositório privado rapidamente usando GitHub OAuth.'
        ]
      },
      {
        heading: 'Quando usar git sparse-checkout',
        paragraphs: [
          'Escolha git sparse-checkout se precisa do histórico de commits, pretende fazer git pull no futuro ou vai abrir PR de volta. Combinar --filter=blob:none com --sparse evita baixar objetos fora da pasta alvo.'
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
        heading: 'Quando usar degit',
        paragraphs: [
          'O degit baixa o tarball do repositório e extrai apenas a subpasta local sem a pasta .git. Funciona muito bem em scripts de setup quando o Node.js já faz parte da sua stack.'
        ],
        code: {
          label: 'Shell (Node.js)',
          content: `npx degit <owner>/<repo>/path/to/folder my-local-folder`
        }
      }
    ],
    faqs: [
      {
        q: 'O DownGit é mais rápido que git clone?',
        a: 'Para baixar uma pasta pequena dentro de um repositório grande, sim. Ele busca apenas os arquivos daquela pasta em paralelo, ignorando o histórico e os demais diretórios.'
      },
      {
        q: 'Funciona bem para pastas gigantes com milhares de arquivos?',
        a: 'Como o ZIP é montado na memória do navegador, o DownGit brilha em pastas com até algumas centenas de arquivos e dezenas de MB. Para diretórios de vários GB, prefira git sparse-checkout.'
      }
    ]
  },
  {
    slug: 'download-private-github-folder',
    title: 'Como baixar uma pasta de um repositório privado do GitHub sem clonar',
    shortTitle: 'Baixar de repositório privado',
    description:
      'Passo a passo para baixar uma subpasta ou arquivo de um repositório privado no GitHub direto pelo navegador usando OAuth opcional, mantendo token e código locais.',
    keywords:
      'baixar pasta repositorio privado github, github privado zip sem clonar, downgit repositorio privado, github oauth local',
    category: 'Repos Privados',
    readingTime: '3 min de leitura',
    updatedAt: '2026-12-19',
    summary:
      'Para baixar uma pasta de um repositório privado no DownGit, basta entrar com GitHub OAuth (escopo repo), colar o link da pasta privada e gerar o ZIP. Tanto o token quanto os arquivos ficam exclusivamente no seu navegador.',
    sections: [
      {
        heading: 'Por que downloads anônimos retornam 404 em repos privados',
        paragraphs: [
          'O GitHub retorna HTTP 404 (em vez de 403) para requisições não autenticadas em repositórios privados, impedindo que terceiros descubram se o repo existe. Por isso, qualquer ferramenta web precisa de um token válido com permissão de leitura.'
        ]
      },
      {
        heading: 'Passo a passo no DownGit',
        bullets: [
          'Abra o DownGit e clique no botão de autenticação do GitHub no canto superior direito.',
          'Escolha a opção com acesso a repositórios privados (escopo repo) e autorize no GitHub. O token fica salvo apenas no localStorage do seu navegador.',
          'Copie a URL da pasta privada no GitHub (por exemplo, /tree/<branch>/<folder>) e cole no campo de entrada.',
          'Se quiser, clique em "Visualizar arquivos" para conferir a árvore e escolher só o que precisa.',
          'Clique em "Baixar ZIP" para baixar os arquivos direto da API do GitHub e gerar o ZIP localmente.'
        ]
      },
      {
        heading: 'Modelo de segurança e privacidade',
        paragraphs: [
          'O DownGit é local-first: os arquivos são baixados diretamente de api.github.com para a memória do navegador e compactados no cliente. Nenhum código passa pelos servidores do DownGit.'
        ],
        bullets: [
          'Armazenamento local: o token fica somente no localStorage e é apagado na hora ao sair.',
          'SAML SSO corporativo: se a organização exigir SAML SSO, autorize o app OAuth para essa organização em GitHub Settings > Applications.',
          'Revogação: você pode revogar o acesso do DownGit a qualquer momento em Authorized OAuth Apps no GitHub.'
        ]
      }
    ],
    faqs: [
      {
        q: 'Já fiz login, mas o repo privado ainda retorna 404. Por quê?',
        a: 'Normalmente há dois motivos: você entrou apenas com escopo público (sem repo) ou o repositório pertence a uma organização com SAML SSO onde o token ainda não foi autorizado.'
      },
      {
        q: 'O DownGit envia ou registra meu código privado?',
        a: 'Não. Todas as requisições vão direto do seu navegador para o GitHub e a compactação acontece localmente.'
      }
    ]
  },
  {
    slug: 'github-api-rate-limit',
    title: 'Como resolver o erro 403 (Rate Limit) da API do GitHub ao baixar pastas',
    shortTitle: 'Resolver erro 403 de Rate Limit',
    description:
      'Entenda o limite anônimo de 60 requisições/hora por IP da API do GitHub e veja como subir sua cota para 5.000 requisições/hora na hora.',
    keywords:
      'erro 403 github api rate limit, limite 60 requisicoes github, aumentar cota api github 5000, downgit rate limit',
    category: 'Solução de Problemas',
    readingTime: '3 min de leitura',
    updatedAt: '2026-12-19',
    summary:
      'Requisições anônimas na API do GitHub têm limite de 60 chamadas por hora por endereço IP, algo fácil de esgotar em Wi-Fi corporativo ou VPN compartilhada. Entrar com GitHub OAuth eleva sua cota pessoal para 5.000 chamadas/hora.',
    sections: [
      {
        heading: 'Cota anônima vs. autenticada na API do GitHub',
        table: {
          headers: ['Modo', 'Cota por hora', 'Escopo', 'Impacto de IP compartilhado'],
          rows: [
            ['Anônimo (deslogado)', '60 requisições / hora', 'Por endereço IP', 'Dividido com todos na mesma VPN ou rede corporativa'],
            ['Autenticado (GitHub OAuth)', '5.000 requisições / hora', 'Por conta GitHub', 'Exclusivo da sua conta, sem sofrer com IP compartilhado']
          ]
        }
      },
      {
        heading: 'Por que a cota anônima já aparece usada ou varia ao atualizar a página',
        paragraphs: [
          'Como o limite anônimo é contado pelo GitHub por IP público de saída, você pode notar menos de 60 chamadas restantes antes mesmo do primeiro download — ou ver o número subir e descer (ex.: de 42 para 53) ao recarregar a página.'
        ],
        bullets: [
          'VPN, proxy ou NAT compartilhado: outros usuários atrás do mesmo IP público consomem da mesma cota de 60/hora.',
          'Rotação de múltiplos IPs de saída: muitos proxies e VPNs distribuem conexões entre vários IPs, fazendo uma atualização cair no IP A (42 restantes) e a próxima no IP B (53 restantes).',
          'Alternância IPv4 / IPv6: em redes dual-stack, o navegador pode alternar entre IPv4 e IPv6, e o GitHub contabiliza cada endereço separadamente.',
          'Estável após login: ao conectar via GitHub OAuth, a contagem passa para a sua conta (5.000/hora) e deixa de oscilar.'
        ]
      },
      {
        heading: 'Como o DownGit economiza sua cota',
        paragraphs: [
          'Abordagens recursivas comuns chamam a Contents API para cada subpasta, gastando dezenas de requisições em um único download. O DownGit evita isso com duas otimizações:'
        ],
        bullets: [
          'Git Trees API em 1 chamada: busca a estrutura completa de diretórios em uma única requisição.',
          'Download direto via Raw em repos públicos: os arquivos vêm de raw.githubusercontent.com sem consumir a cota da REST API.',
          'Indicador de cota em tempo real: passe o mouse no botão do GitHub no topo para ver quantas chamadas restam e quando renova.'
        ]
      },
      {
        heading: 'Como resolver o erro 403 agora mesmo',
        bullets: [
          'Solução mais rápida: entre com sua conta GitHub no cabeçalho do DownGit para ir de 60/h para 5.000/h.',
          'Se preferir não logar: desconecte de VPNs públicas lotadas ou aguarde o reset exibido no indicador de cota.',
          'Em monorepos grandes, cole a URL da subpasta exata em vez da raiz do repositório.'
        ]
      }
    ],
    faqs: [
      {
        q: 'Por que bati o limite logo no meu primeiro download?',
        a: 'Em redes de empresa, faculdade ou VPN compartilhada, o GitHub soma as 60 requisições/hora entre todas as pessoas atrás do mesmo IP público.'
      },
      {
        q: 'Baixar 100 arquivos públicos gasta 100 chamadas de API?',
        a: 'Não. Em repositórios públicos o DownGit usa apenas 1 ou 2 chamadas para resolver a árvore e baixa os arquivos diretamente de raw.githubusercontent.com.'
      }
    ]
  },
  {
    slug: 'shareable-download-link',
    title: 'Como criar um link direto de download para qualquer pasta do GitHub',
    shortTitle: 'Criar link compartilhável',
    description:
      'Gere URLs permanentes e retrocompatíveis do DownGit (#/home?url=...) para compartilhar uma pasta do GitHub em READMEs, tutoriais e documentações.',
    keywords:
      'link direto pasta github, gerar link downgit, botao download pasta readme, parametros url downgit',
    category: 'Fluxos de Trabalho',
    readingTime: '3 min de leitura',
    updatedAt: '2026-12-19',
    summary:
      'O DownGit aceita links hash stateless (#/home?url=...) que você pode colocar em READMEs ou aulas. Quem abre o link vê primeiro um aviso claro com o repositório de destino antes de iniciar qualquer download.',
    sections: [
      {
        heading: 'Referência dos parâmetros da URL',
        paragraphs: [
          'Todos os links compartilháveis seguem o padrão abaixo, 100% compatível com links existentes do DownGit:'
        ],
        code: {
          label: 'Padrão do link',
          content: `#/home?url=<encoded-github-url>&fileName=<zip-name>&rootDirectory=<true|false|custom-folder>`
        },
        table: {
          headers: ['Parâmetro', 'Obrigatório', 'Descrição'],
          rows: [
            ['url', 'Sim', 'URL codificada da pasta, arquivo ou repositório do GitHub.'],
            ['fileName', 'Não', 'Nome customizado para o arquivo .zip (sem a extensão .zip).'],
            ['rootDirectory', 'Não', 'true (padrão: mantém pasta raiz), false (arquivos soltos na raiz do ZIP) ou nome personalizado.']
          ]
        }
      },
      {
        heading: 'Por que o DownGit pede confirmação em links compartilhados',
        paragraphs: [
          'Ao abrir um link enviado por outra pessoa, o DownGit não dispara um download silencioso em segundo plano. Ele exibe um banner informando o repositório e o caminho exatos para o usuário conferir antes de baixar.'
        ],
        bullets: [
          'Evita downloads indesejados e protege quem abre links de repositórios desconhecidos.',
          'Permite usar "Visualizar arquivos" para inspecionar o conteúdo antes de salvar no disco.',
          'Exibe uma confirmação extra quando a pasta contém executáveis ou scripts (.exe, .dmg, .bat, .ps1 etc.).'
        ]
      },
      {
        heading: 'Jeito mais rápido de gerar o link',
        paragraphs: [
          'Cole a URL da pasta ou arquivo na página inicial do DownGit, ajuste se quiser o nome do ZIP ou a pasta raiz em Opções e clique em "Gerar Link" para copiar imediatamente.'
        ]
      }
    ],
    faqs: [
      {
        q: 'Links já publicados do DownGit continuam funcionando?',
        a: 'Sim. O formato #/home?url=...&fileName=...&rootDirectory=... mantém 100% de compatibilidade.'
      },
      {
        q: 'Posso fixar o link em uma tag ou commit específico?',
        a: 'Sim. Copie a URL do GitHub navegando por uma tag ou hash de commit (/tree/<tag-ou-sha>/<pasta>) para garantir que futuros commits na branch principal não alterem o ZIP.'
      }
    ]
  }
];
