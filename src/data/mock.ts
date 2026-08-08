import type { Author, Category, Comment, MediaItem, Post } from './types'

// Conjuntos Unsplash curados (IDs já verificados no monorepo).
const IMG: Record<string, string[]> = {
  editorial: [
    '1580582932707-520aed937b7b',
    '1503676260728-1c00da094a0b',
    '1497633762265-9d179a990aa6',
    '1588072432836-e10032774350',
    '1509062522246-3755977927d7',
    '1546410531-bb4caa6b424d',
    '1456513080510-7bf3a84b82f8',
    '1427504494785-3a9ca7044f45',
    '1516979187457-637abb4f9353',
    '1565022536102-f7645c84354a',
    '1543269865-cbf427effbad',
  ],
  work: [
    '1497366216548-37526070297c',
    '1497366811353-6870744d04b2',
    '1542744173-8e7e53415bb0',
    '1568992687947-868a62a9f521',
    '1521737711867-e3b97375f902',
    '1504384308090-c894fdcc538d',
    '1560264280-88b68371db39',
    '1486312338219-ce68d2c6f44d',
  ],
  travel: [
    '1507525428034-b723cf961d3e',
    '1519046904884-53103b34b206',
    '1469854523086-cc02fe5d8800',
    '1501854140801-50d01698950b',
    '1530789253388-582c481c54b0',
  ],
  city: ['1477959858617-67f85cf4f1df', '1496568816309-51d7c20e3b21', '1480714378408-67cf0d13bc1b'],
  people: [
    '1500648767791-00dcc994a43e',
    '1494790108377-be9c29b29330',
    '1507003211169-0a1dd7228f2d',
    '1438761681033-6461ffad8d80',
    '1633332755192-727a05c4013d',
    '1573496359142-b8d87734a5a2',
  ],
}

function imgHash(s: string): number {
  let h = 0
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0
  return h
}

function imgCategory(seed: string): string {
  const s = seed.toLowerCase()
  if (/author|avatar|comment|people|person|profile|reader|team|user/.test(s)) return 'people'
  if (/city|hero|urban/.test(s)) return 'city'
  if (/travel|trip|viagem/.test(s)) return 'travel'
  if (/tool|work|workspace|produtividade/.test(s)) return 'work'
  return 'editorial'
}

function unsplash(id: string, w: number, h: number): string {
  return `https://images.unsplash.com/photo-${id}?w=${w}&h=${h}&fit=crop&q=70&auto=format`
}

/** URL determinística por seed — tema editorial. */
export function blogImage(seed: string, w = 1200, h = 675): string {
  const ids = IMG[imgCategory(seed)]
  return unsplash(ids[imgHash('bl-' + seed) % ids.length], w, h)
}

const av = (seed: string) => unsplash(IMG.people[imgHash('bl-av-' + seed) % IMG.people.length], 120, 120)

function daysAgo(n: number): string {
  const d = new Date()
  d.setDate(d.getDate() - n)
  d.setHours(9 + (n % 9), (n * 11) % 60, 0, 0)
  return d.toISOString()
}

function daysAhead(n: number): string {
  const d = new Date()
  d.setDate(d.getDate() + n)
  d.setHours(10, 0, 0, 0)
  return d.toISOString()
}

// ---- Categorias ---------------------------------------------------------

export const CATEGORIES: Category[] = [
  {
    id: 1,
    slug: 'engenharia',
    name: 'Engenharia',
    description: 'Decisões técnicas, arquitetura e o que aprendemos mantendo sistemas em produção.',
    color: 'brand',
  },
  {
    id: 2,
    slug: 'design',
    name: 'Design',
    description: 'Interface, tipografia, acessibilidade e o processo por trás das telas.',
    color: 'success',
  },
  {
    id: 3,
    slug: 'produto',
    name: 'Produto',
    description: 'Descoberta, priorização e como decidir o que não construir.',
    color: 'warning',
  },
  {
    id: 4,
    slug: 'carreira',
    name: 'Carreira',
    description: 'Trabalho remoto, entrevistas e a vida real de quem trabalha com software.',
    color: 'error',
  },
  {
    id: 5,
    slug: 'bastidores',
    name: 'Bastidores',
    description: 'Como a publicação funciona, números abertos e o que muda a cada trimestre.',
    color: 'gray',
  },
]

// ---- Autores ------------------------------------------------------------

export const AUTHORS: Author[] = [
  {
    id: 1,
    slug: 'lia-fontes',
    name: 'Lia Fontes',
    role: 'Editora-chefe',
    bio: 'Doze anos escrevendo sobre tecnologia. Antes disso, seis anos como desenvolvedora backend, o que ainda aparece nos textos.',
    avatar: av('lia'),
    links: [
      { label: 'Bluesky', url: '#' },
      { label: 'LinkedIn', url: '#' },
    ],
  },
  {
    id: 2,
    slug: 'joao-vasques',
    name: 'João Vasques',
    role: 'Editor de engenharia',
    bio: 'Trabalha com sistemas distribuídos e escreve sobre o que quebra quando o tráfego triplica.',
    avatar: av('joao'),
    links: [{ label: 'GitHub', url: '#' }],
  },
  {
    id: 3,
    slug: 'nina-okada',
    name: 'Nina Okada',
    role: 'Repórter de design',
    bio: 'Cobre design de interface e acessibilidade. Testa tudo com leitor de tela antes de publicar.',
    avatar: av('nina'),
    links: [
      { label: 'Site', url: '#' },
      { label: 'LinkedIn', url: '#' },
    ],
  },
  {
    id: 4,
    slug: 'pedro-lacerda',
    name: 'Pedro Lacerda',
    role: 'Colunista de produto',
    bio: 'Foi PM por oito anos em três empresas diferentes. Escreve sobre priorização sem jargão.',
    avatar: av('pedro'),
    links: [{ label: 'Newsletter', url: '#' }],
  },
]

// ---- Posts --------------------------------------------------------------

const p = (text: string) => ({ type: 'paragraph' as const, text })
const h = (text: string) => ({ type: 'heading' as const, text })

export const POSTS: Post[] = [
  {
    id: 1,
    slug: 'quando-o-cache-vira-o-problema',
    title: 'Quando o cache vira o problema',
    excerpt:
      'Adicionamos uma camada de cache para resolver lentidão e passamos três semanas caçando dados errados. O relato do que deu errado e do que ficou.',
    cover: blogImage('post-cache'),
    categoryId: 1,
    authorId: 2,
    tags: ['performance', 'cache', 'postmortem'],
    status: 'publicado',
    publishedAt: daysAgo(2),
    readingMinutes: 9,
    views: 12480,
    featured: true,
    seo: {
      title: 'Quando o cache vira o problema',
      description: 'Um relato honesto de três semanas caçando dados errados depois de adicionar cache.',
      keywords: ['cache', 'performance', 'postmortem'],
    },
    blocks: [
      p(
        'A página de listagem levava 2,8 segundos para responder no p95. A solução parecia óbvia: colocar um cache na frente da consulta mais cara e seguir a vida. Em duas horas o p95 caiu para 180 milissegundos e todo mundo foi almoçar satisfeito.'
      ),
      p(
        'Três dias depois, o suporte abriu o primeiro chamado: um cliente via o preço antigo de um produto. Depois vieram mais quatro. Nenhum deles reproduzia de forma confiável, o que já era o primeiro sinal de que o problema não estava onde procurávamos.'
      ),
      h('O que estava errado'),
      p(
        'A chave do cache incluía o identificador do produto, mas não a moeda nem a lista de preço do cliente. Para 90% do tráfego isso não fazia diferença. Para os 10% restantes, a primeira requisição populava o cache com o valor errado para todo mundo depois dela.'
      ),
      {
        type: 'quote',
        text: 'Um cache não é uma otimização. É uma cópia dos dados com regras próprias de validade, e alguém precisa ser dono dessas regras.',
        caption: 'Anotação da retrospectiva',
      },
      h('Como resolvemos'),
      {
        type: 'list',
        items: [
          'A chave passou a incluir todos os campos que afetam o resultado, não só o identificador principal.',
          'Adicionamos um teste que compara a resposta com e sem cache em cada deploy.',
          'Reduzimos o tempo de vida de uma hora para cinco minutos até termos confiança na invalidação.',
          'Um painel mostra a taxa de acerto e a idade média das entradas, lado a lado com os erros do suporte.',
        ],
      },
      p(
        'O p95 hoje está em 240 milissegundos, um pouco pior que a primeira versão. Em compensação, faz quatro meses que ninguém abre chamado sobre preço errado.'
      ),
    ],
  },
  {
    id: 2,
    slug: 'tipografia-que-aguenta-o-dia-inteiro',
    title: 'Tipografia que aguenta o dia inteiro',
    excerpt:
      'Escolher uma fonte bonita é fácil. Escolher uma que continue legível na oitava hora de uso é outra conversa.',
    cover: blogImage('post-tipografia'),
    categoryId: 2,
    authorId: 3,
    tags: ['tipografia', 'acessibilidade', 'interface'],
    status: 'publicado',
    publishedAt: daysAgo(6),
    readingMinutes: 7,
    views: 8940,
    featured: true,
    seo: {
      title: 'Tipografia que aguenta o dia inteiro',
      description: 'Critérios práticos para escolher tipografia de produto: legibilidade, altura-x e números.',
      keywords: ['tipografia', 'design', 'acessibilidade'],
    },
    blocks: [
      p(
        'Ferramentas de trabalho são lidas por oito horas seguidas. Isso muda completamente o critério de escolha de uma fonte: o que impressiona numa página de vendas costuma cansar numa tabela de 400 linhas.'
      ),
      h('Altura-x antes de personalidade'),
      p(
        'A altura-x, ou seja, a altura das minúsculas em relação às maiúsculas, determina o quanto o texto sobrevive a tamanhos pequenos. Fontes com altura-x generosa continuam legíveis a 13 pixels, que é onde a maior parte da interface vive.'
      ),
      h('Números que não se confundem'),
      p(
        'Em qualquer produto que mostre valores, os algarismos precisam ser tabulares, com a mesma largura, e o 1, o 7 e o l precisam ser distinguíveis sem esforço. Uma tabela financeira com números proporcionais parece desalinhada mesmo quando está certa.'
      ),
      {
        type: 'list',
        items: [
          'Teste a fonte no tamanho real da interface, não em um cabeçalho de 48 pixels.',
          'Compare 1, l, I e 0, O no mesmo tamanho.',
          'Verifique o peso médio em fundo escuro: muita fonte fina desaparece.',
          'Confirme que existe peso variável, para não carregar seis arquivos.',
        ],
      },
      p(
        'Não existe fonte certa para tudo. Existe fonte adequada ao contexto de leitura, e o contexto de uma ferramenta é longo, repetitivo e cheio de número.'
      ),
    ],
  },
  {
    id: 3,
    slug: 'a-lista-do-que-nao-vamos-construir',
    title: 'A lista do que não vamos construir',
    excerpt:
      'Todo time tem um backlog. Poucos mantêm o inverso: a lista explícita do que foi decidido não fazer, e por quê.',
    cover: blogImage('post-produto'),
    categoryId: 3,
    authorId: 4,
    tags: ['priorização', 'produto', 'processo'],
    status: 'publicado',
    publishedAt: daysAgo(11),
    readingMinutes: 6,
    views: 15320,
    featured: true,
    seo: {
      title: 'A lista do que não vamos construir',
      description: 'Por que manter uma lista explícita de decisões negativas economiza mais tempo que priorizar.',
      keywords: ['produto', 'priorização', 'roadmap'],
    },
    blocks: [
      p(
        'A mesma ideia voltava a cada trimestre. Alguém sugeria, o time discutia por 40 minutos, chegava à mesma conclusão de antes e seguia adiante. Três meses depois, outra pessoa sugeria de novo.'
      ),
      p(
        'Passamos a escrever a decisão negativa com a mesma seriedade da positiva: o que foi proposto, quem decidiu não fazer, qual foi a razão e o que precisaria mudar para reabrir a conversa.'
      ),
      h('O que muda na prática'),
      {
        type: 'list',
        items: [
          'A discussão repetida vira um link para a decisão anterior.',
          'Quem entra no time entende o produto pelas escolhas, não só pelo que existe.',
          'A condição de reabertura deixa a decisão viva: quando o contexto muda, a lista muda.',
        ],
      },
      {
        type: 'quote',
        text: 'Roadmap é o que você vai fazer. A lista de recusas é o que você é.',
      },
      p(
        'Depois de um ano, a lista tem 34 itens. Sete deles foram reabertos porque a condição descrita de fato aconteceu, e três viraram produto.'
      ),
    ],
  },
  {
    id: 4,
    slug: 'entrevista-tecnica-sem-quadro-branco',
    title: 'Entrevista técnica sem quadro branco',
    excerpt:
      'Trocamos o exercício de algoritmo por uma sessão de leitura de código. A taxa de acerto na contratação subiu e o processo ficou mais curto.',
    cover: blogImage('post-carreira'),
    categoryId: 4,
    authorId: 1,
    tags: ['contratação', 'entrevista', 'time'],
    status: 'publicado',
    publishedAt: daysAgo(18),
    readingMinutes: 8,
    views: 21750,
    featured: false,
    seo: {
      title: 'Entrevista técnica sem quadro branco',
      description: 'Como uma sessão de leitura de código substituiu o exercício de algoritmo no nosso processo.',
      keywords: ['contratação', 'entrevista técnica', 'processo'],
    },
    blocks: [
      p(
        'Nosso processo tinha um exercício de algoritmo de 45 minutos. Ele media bem uma coisa: quem tinha estudado exercício de algoritmo recentemente. Como quase ninguém no time escreve esse tipo de código no dia a dia, o sinal era fraco.'
      ),
      h('O que fazemos agora'),
      p(
        'A pessoa recebe um repositório pequeno com um bug real, extraído do nosso histórico, e trinta minutos para investigar junto de alguém do time. Não pedimos a correção. Pedimos que ela explique o que está acontecendo.'
      ),
      {
        type: 'list',
        items: [
          'Dá para ver como a pessoa navega em código que não escreveu.',
          'Aparece como ela lida com não saber, que é a maior parte do trabalho.',
          'A conversa é sobre um problema concreto, então a pessoa nervosa tem onde se apoiar.',
        ],
      },
      p(
        'Em dois anos com o formato novo, nenhuma contratação foi revertida no período de experiência. Com o formato antigo, tínhamos duas por ano.'
      ),
    ],
  },
  {
    id: 5,
    slug: 'como-medimos-acessibilidade',
    title: 'Como medimos acessibilidade sem virar teatro',
    excerpt:
      'Auditoria anual não conserta nada. O que funcionou foi colocar três verificações no pipeline e uma pessoa cega no time de testes.',
    cover: blogImage('post-a11y'),
    categoryId: 2,
    authorId: 3,
    tags: ['acessibilidade', 'qualidade', 'processo'],
    status: 'publicado',
    publishedAt: daysAgo(25),
    readingMinutes: 10,
    views: 9870,
    featured: false,
    seo: {
      title: 'Como medimos acessibilidade sem virar teatro',
      description: 'Três verificações automáticas no pipeline e teste real com leitor de tela.',
      keywords: ['acessibilidade', 'a11y', 'qualidade'],
    },
    blocks: [
      p(
        'Contratamos uma auditoria de acessibilidade em 2024. Recebemos um PDF de 60 páginas, corrigimos 40% dos apontamentos e, seis meses depois, metade tinha voltado.'
      ),
      h('Verificação contínua'),
      p(
        'Trocamos a auditoria por três checagens que rodam a cada pull request: contraste calculado nos tokens de cor, ordem de foco nas rotas principais e presença de rótulo em todo controle interativo. As três falham o build.'
      ),
      p(
        'Isso pega os erros mecânicos, que são a maioria. O que sobra é o que nenhuma ferramenta detecta: se a ordem de leitura faz sentido, se o rótulo diz algo útil, se o aviso de erro chega ao leitor de tela.'
      ),
      h('A parte que precisa de gente'),
      p(
        'Contratamos uma testadora cega para duas tardes por mês. Em um ano, as descobertas dela mudaram sete decisões de interface que passavam em todo teste automático.'
      ),
    ],
  },
  {
    id: 6,
    slug: 'seis-meses-de-monolito-modular',
    title: 'Seis meses de monólito modular',
    excerpt:
      'Não migramos para microsserviços. Dividimos o monólito em módulos com fronteiras explícitas. O balanço do que melhorou e do que ficou pior.',
    cover: blogImage('post-arquitetura'),
    categoryId: 1,
    authorId: 2,
    tags: ['arquitetura', 'monólito', 'balanço'],
    status: 'publicado',
    publishedAt: daysAgo(33),
    readingMinutes: 12,
    views: 18420,
    featured: false,
    seo: {
      title: 'Seis meses de monólito modular',
      description: 'O que melhorou e o que piorou ao dividir o monólito em módulos com fronteiras explícitas.',
      keywords: ['arquitetura', 'monólito modular', 'engenharia'],
    },
    blocks: [
      p(
        'A pressão por microsserviços vinha de um problema real: quatro times mexendo no mesmo código, com deploys travando uns aos outros. A resposta não precisava ser rede.'
      ),
      h('O que fizemos'),
      p(
        'Cada módulo virou um diretório com interface pública explícita. Um teste de arquitetura falha se algum módulo importar o interno de outro. O banco continua um só, mas cada tabela pertence a um módulo, e o acesso passa pela interface.'
      ),
      { type: 'code', lang: 'txt', text: 'app/\n  billing/     (público: BillingFacade)\n  catalog/     (público: CatalogFacade)\n  identity/    (público: IdentityFacade)\n  shared/      (só tipos e utilitários puros)' },
      h('O que melhorou'),
      {
        type: 'list',
        items: [
          'Conflito de merge entre times caiu para perto de zero.',
          'O tempo de entender um módulo novo caiu de dias para horas.',
          'Continuamos com um deploy só, uma transação só e nenhuma chamada de rede a mais.',
        ],
      },
      h('O que ficou pior'),
      p(
        'Mudanças que cruzam módulos ficaram mais burocráticas: exigem alterar a interface pública e combinar com o outro time. Em três casos isso atrasou entregas em uma semana. Achamos que valeu, mas não é de graça.'
      ),
    ],
  },
  {
    id: 7,
    slug: 'nossos-numeros-do-trimestre',
    title: 'Nossos números do trimestre',
    excerpt:
      'Audiência, assinaturas, custo de infraestrutura e o que deu errado. Publicamos os números abertos a cada três meses.',
    cover: blogImage('post-numeros'),
    categoryId: 5,
    authorId: 1,
    tags: ['transparência', 'bastidores'],
    status: 'publicado',
    publishedAt: daysAgo(41),
    readingMinutes: 5,
    views: 6210,
    featured: false,
    seo: {
      title: 'Nossos números do trimestre',
      description: 'Audiência, assinaturas e custos da publicação, abertos.',
      keywords: ['transparência', 'métricas', 'bastidores'],
    },
    blocks: [
      p(
        'Publicamos 18 textos no trimestre, dois a menos que a meta. A queda veio de um mês em que a redação inteira estava fechando a série sobre acessibilidade.'
      ),
      {
        type: 'list',
        items: [
          'Visitantes únicos: 142 mil, alta de 11% sobre o trimestre anterior.',
          'Assinantes da newsletter: 9.340, alta de 640.',
          'Custo de infraestrutura: R$ 1.180 por mês.',
          'Tempo médio de leitura: 4min12s.',
        ],
      },
      p(
        'O texto mais lido foi o de entrevista técnica, que continua trazendo tráfego seis semanas depois de publicado. O menos lido foi o de monólito modular, que ironicamente é o que mais gerou conversa por e-mail.'
      ),
    ],
  },
  {
    id: 8,
    slug: 'o-custo-real-do-trabalho-remoto',
    title: 'O custo real do trabalho remoto',
    excerpt:
      'Depois de quatro anos totalmente remotos, o que economizamos, o que gastamos a mais e o que não dá para resolver com ferramenta.',
    cover: blogImage('post-remoto'),
    categoryId: 4,
    authorId: 4,
    tags: ['remoto', 'time', 'cultura'],
    status: 'agendado',
    publishedAt: daysAhead(3),
    readingMinutes: 9,
    views: 0,
    featured: false,
    seo: {
      title: 'O custo real do trabalho remoto',
      description: 'Um balanço de quatro anos: o que economizamos, o que gastamos a mais e o que não se resolve.',
      keywords: ['remoto', 'cultura', 'trabalho'],
    },
    blocks: [
      p(
        'A conta do escritório sumiu, mas apareceram outras: auxílio de infraestrutura, dois encontros presenciais por ano e um custo difícil de medir em pessoas que demoram mais para entrar no time.'
      ),
      h('O que ferramenta não resolve'),
      p(
        'Contexto informal. A conversa de corredor que evitava três dias de retrabalho não tem substituto em canal de texto. O que mais chegou perto foi uma reunião semanal de 25 minutos sem pauta, só para contar o que está pegando.'
      ),
    ],
  },
  {
    id: 9,
    slug: 'guia-de-estilo-da-redacao',
    title: 'Guia de estilo da redação',
    excerpt: 'Como escrevemos: pessoa, tempo verbal, uso de jargão e o que fazemos com número.',
    cover: blogImage('post-estilo'),
    categoryId: 5,
    authorId: 1,
    tags: ['escrita', 'processo', 'bastidores'],
    status: 'rascunho',
    publishedAt: daysAhead(10),
    readingMinutes: 6,
    views: 0,
    featured: false,
    seo: {
      title: 'Guia de estilo da redação',
      description: 'As regras de escrita que seguimos em todos os textos da publicação.',
      keywords: ['escrita', 'guia de estilo', 'editorial'],
    },
    blocks: [
      p(
        'Escrevemos na primeira pessoa do plural quando o texto relata algo que o time fez, e na terceira quando é análise. Nunca na segunda: instrução direta é para documentação, não para artigo.'
      ),
      h('Jargão'),
      p(
        'Termo técnico entra se for o nome correto da coisa, com uma explicação de uma linha na primeira aparição. Se existir palavra comum equivalente, ela vence.'
      ),
    ],
  },
  {
    id: 10,
    slug: 'migrando-500-mil-linhas-de-css',
    title: 'Migrando 500 mil linhas de CSS',
    excerpt:
      'Trocamos a folha de estilo legada por tokens e utilitários, sem congelar o desenvolvimento de produto por seis meses.',
    cover: blogImage('post-css'),
    categoryId: 1,
    authorId: 2,
    tags: ['css', 'migração', 'frontend'],
    status: 'publicado',
    publishedAt: daysAgo(52),
    readingMinutes: 11,
    views: 24980,
    featured: false,
    seo: {
      title: 'Migrando 500 mil linhas de CSS',
      description: 'Uma migração de folha de estilo legada para tokens, feita em paralelo ao roadmap.',
      keywords: ['css', 'migração', 'design system'],
    },
    blocks: [
      p(
        'A folha de estilo tinha oito anos, 512 mil linhas contando os arquivos gerados, e ninguém sabia quais regras ainda eram usadas. Reescrever tudo de uma vez estava fora de questão.'
      ),
      h('Estrangulamento, não substituição'),
      p(
        'Cada tela nova nascia no sistema novo. Cada tela antiga só era migrada quando já ia ser mexida por outro motivo. Um relatório semanal mostrava a porcentagem de rotas convertidas, e ninguém precisou parar o roadmap.'
      ),
      {
        type: 'list',
        items: [
          'Mês 1: tokens definidos e as três telas mais acessadas convertidas.',
          'Mês 4: metade das rotas, e o arquivo legado começou a encolher.',
          'Mês 9: 92% convertido; os 8% restantes são telas internas que ninguém abre.',
        ],
      },
      p(
        'O arquivo final tem 38 mil linhas. A parte mais difícil não foi técnica: foi convencer o time a aceitar que 8% ficaria para trás por tempo indeterminado.'
      ),
    ],
  },
]

// ---- Comentários --------------------------------------------------------

export const COMMENTS: Comment[] = [
  {
    id: 1,
    postId: 1,
    author: 'Rodrigo Amaral',
    email: 'rodrigo@exemplo.com',
    avatar: av('c-rodrigo'),
    body: 'O teste que compara resposta com e sem cache é uma ideia excelente. Vou levar para o meu time amanhã.',
    createdAt: daysAgo(1),
    status: 'aprovado',
    parentId: null,
  },
  {
    id: 2,
    postId: 1,
    author: 'João Vasques',
    email: 'joao@blog.com',
    avatar: av('joao'),
    body: 'Vale dizer que ele roda só nas rotas cacheadas, senão o pipeline dobra de tempo.',
    createdAt: daysAgo(1),
    status: 'aprovado',
    parentId: 1,
  },
  {
    id: 3,
    postId: 1,
    author: 'Anônimo',
    email: 'nao@informado.com',
    avatar: av('c-anon'),
    body: 'Cinco minutos de TTL ainda é muito. Deviam ter ido para invalidação por evento direto.',
    createdAt: daysAgo(2),
    status: 'pendente',
    parentId: null,
  },
  {
    id: 4,
    postId: 3,
    author: 'Marcela Duarte',
    email: 'marcela@exemplo.com',
    avatar: av('c-marcela'),
    body: 'Comecei a lista de recusas depois de ler isso. Em duas semanas já tem seis itens e uma discussão a menos por semana.',
    createdAt: daysAgo(4),
    status: 'aprovado',
    parentId: null,
  },
  {
    id: 5,
    postId: 4,
    author: 'compre-seguidores',
    email: 'spam@exemplo.net',
    avatar: av('c-spam'),
    body: 'Ganhe mil seguidores por dia clicando aqui!!!',
    createdAt: daysAgo(5),
    status: 'spam',
    parentId: null,
  },
  {
    id: 6,
    postId: 4,
    author: 'Tiago Nunes',
    email: 'tiago@exemplo.com',
    avatar: av('c-tiago'),
    body: 'Curioso sobre o repositório usado na entrevista. É público ou vocês montaram um só para isso?',
    createdAt: daysAgo(6),
    status: 'pendente',
    parentId: null,
  },
  {
    id: 7,
    postId: 2,
    author: 'Helena Prado',
    email: 'helena@exemplo.com',
    avatar: av('c-helena'),
    body: 'O ponto dos algarismos tabulares resolve metade das reclamações de tabela que eu recebo.',
    createdAt: daysAgo(7),
    status: 'aprovado',
    parentId: null,
  },
  {
    id: 8,
    postId: 6,
    author: 'Visitante irritado',
    email: 'irritado@exemplo.com',
    avatar: av('c-irritado'),
    body: 'Texto sem noção, microsserviço resolveria isso em uma tarde.',
    createdAt: daysAgo(9),
    status: 'recusado',
    parentId: null,
  },
]

// ---- Biblioteca de mídia ------------------------------------------------

export const MEDIA: MediaItem[] = [
  { id: 1, name: 'capa-cache.jpg', url: blogImage('post-cache', 400, 260), kind: 'image', width: 1200, height: 675, sizeKb: 184, uploadedAt: daysAgo(2) },
  { id: 2, name: 'capa-tipografia.jpg', url: blogImage('post-tipografia', 400, 260), kind: 'image', width: 1200, height: 675, sizeKb: 212, uploadedAt: daysAgo(6) },
  { id: 3, name: 'capa-produto.jpg', url: blogImage('post-produto', 400, 260), kind: 'image', width: 1200, height: 675, sizeKb: 168, uploadedAt: daysAgo(11) },
  { id: 4, name: 'capa-carreira.jpg', url: blogImage('post-carreira', 400, 260), kind: 'image', width: 1200, height: 675, sizeKb: 196, uploadedAt: daysAgo(18) },
  { id: 5, name: 'capa-a11y.jpg', url: blogImage('post-a11y', 400, 260), kind: 'image', width: 1200, height: 675, sizeKb: 205, uploadedAt: daysAgo(25) },
  { id: 6, name: 'capa-arquitetura.jpg', url: blogImage('post-arquitetura', 400, 260), kind: 'image', width: 1200, height: 675, sizeKb: 231, uploadedAt: daysAgo(33) },
  { id: 7, name: 'capa-numeros.jpg', url: blogImage('post-numeros', 400, 260), kind: 'image', width: 1200, height: 675, sizeKb: 177, uploadedAt: daysAgo(41) },
  { id: 8, name: 'capa-css.jpg', url: blogImage('post-css', 400, 260), kind: 'image', width: 1200, height: 675, sizeKb: 219, uploadedAt: daysAgo(52) },
  { id: 9, name: 'grafico-p95.png', url: blogImage('media-grafico', 400, 260), kind: 'image', width: 900, height: 500, sizeKb: 64, uploadedAt: daysAgo(2) },
  { id: 10, name: 'diagrama-modulos.png', url: blogImage('media-diagrama', 400, 260), kind: 'image', width: 900, height: 620, sizeKb: 88, uploadedAt: daysAgo(33) },
  { id: 11, name: 'entrevista-audio.mp3', url: '', kind: 'file', width: 0, height: 0, sizeKb: 8420, uploadedAt: daysAgo(18) },
  { id: 12, name: 'bastidores.mp4', url: '', kind: 'video', width: 1920, height: 1080, sizeKb: 42800, uploadedAt: daysAgo(41) },
]

// ---- Séries do dashboard ------------------------------------------------

export const VIEWS_SERIES = [
  { label: 'Jan', value: 38400 },
  { label: 'Fev', value: 41200 },
  { label: 'Mar', value: 39800 },
  { label: 'Abr', value: 47600 },
  { label: 'Mai', value: 52100 },
  { label: 'Jun', value: 49300 },
  { label: 'Jul', value: 58700 },
  { label: 'Ago', value: 61200 },
]

export const SUBSCRIBERS_SERIES = [
  { label: 'Jan', value: 7100 },
  { label: 'Fev', value: 7480 },
  { label: 'Mar', value: 7690 },
  { label: 'Abr', value: 8020 },
  { label: 'Mai', value: 8410 },
  { label: 'Jun', value: 8700 },
  { label: 'Jul', value: 9050 },
  { label: 'Ago', value: 9340 },
]

export const NEWSLETTER_COUNT = 9340
