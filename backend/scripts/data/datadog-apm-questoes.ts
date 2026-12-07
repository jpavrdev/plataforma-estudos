// Banco de questões do simulado Datadog APM & Distributed Tracing Fundamentals. Regras do banco: distratores da
// mesma categoria da resposta e a correta não pode ser a única opção mais
// longa, nem a única mais curta por folga visível. Múltipla resposta usa o
// sufixo "(Selecione DUAS opções.)" com cinco opções e duas corretas.
// Autoredação revisada contra a documentação oficial de 2026.

export type Questao = {
    statement: string;
    explanation: string;
    topic: string;
    domain: string;
    options: [string, boolean][];
};

export const QUESTOES: Questao[] = [
    {
        "statement": "Na Jandaia Pay, o time habilitou o APM no checkout e abriu o flame graph de um trace. Cada barra do gráfico representa uma operação com nome, horário de início, duração e posição na hierarquia das demais. Qual é o nome dessa unidade de trabalho no vocabulário do APM?",
        "explanation": "O span é a unidade de trabalho do tracing: cada chamada ou operação vira um span com nome, duração e relação de pai e filho, e o conjunto encadeado forma o trace exibido no flame graph. Métrica é valor amostrado em série temporal, não operação individual, e linha de log é evento discreto sem hierarquia de chamadas. Processo de host é a unidade de execução enxergada pelo Agent, muito acima do nível de uma operação de código.",
        "topic": "Vocabulário de trace e span",
        "domain": "APM Fundamentals",
        "options": [
            [
                "Span, a unidade de trabalho que compõe o trace e se aninha em relações de pai e filho.",
                true
            ],
            [
                "Uma métrica point, valor numérico amostrado em série temporal associada ao host da aplicação.",
                false
            ],
            [
                "Uma linha de log, evento discreto registrado pela aplicação com severidade e timestamp próprios.",
                false
            ],
            [
                "Um processo do host, unidade de execução monitorada pelo Agent em nível de sistema operacional.",
                false
            ]
        ]
    },
    {
        "statement": "Na Serra Azul Log, centenas de spans aparecem agrupados sob um mesmo identificador, como POST /cotacoes, e as estatísticas de latência e erro do endpoint são agregadas para esse grupo. Qual entidade do APM representa esse agrupamento?",
        "explanation": "Resource nomeia a operação específica dentro de um serviço, como um endpoint HTTP ou uma consulta de banco, e é por resource que o Datadog agrega requisições, erros e latência. Service é o conjunto de processos que executa o mesmo trabalho, e trace é a requisição inteira atravessando os serviços. Span type classifica a camada em que o span foi criado e não agrupa endpoints de nenhum serviço.",
        "topic": "Resource de um serviço",
        "domain": "APM Fundamentals",
        "options": [
            [
                "O resource, que denomina a operação específica de um serviço, como um endpoint ou uma consulta.",
                true
            ],
            [
                "O service, o conjunto de processos que executa o mesmo trabalho e compartilha o mesmo nome no Datadog.",
                false
            ],
            [
                "O trace, o caminho completo de uma requisição por todos os serviços por onde ela passou.",
                false
            ],
            [
                "O span type, a classificação da camada de infraestrutura em que cada span foi criado.",
                false
            ]
        ]
    },
    {
        "statement": "Na Marfim Bank, uma requisição percorre o gateway, o serviço de saldo e o de notificações, e o trace chega inteiro ao Datadog, com os spans dos três serviços aninhados sob a mesma raiz. O que permite ao tracer do serviço seguinte retomar o contexto do trace iniciado no gateway?",
        "explanation": "A propagação de contexto leva os identificadores do trace e do span pai nos headers da chamada entre serviços, e o tracer do serviço seguinte retoma dali a hierarquia do trace. Sem essa propagação, cada serviço geraria um trace desconectado dos demais. O Agent não consulta o backend para emendar traces, a tag de ambiente só separa contextos de deploy e o relógio sincronizado alinha timestamps, sem montar hierarquia nenhuma.",
        "topic": "Propagação de contexto entre serviços",
        "domain": "APM Fundamentals",
        "options": [
            [
                "Os headers de contexto de trace propagados na chamada, que carregam o trace id e o span pai.",
                true
            ],
            [
                "O Agent, que consulta o backend do Datadog para descobrir a qual trace associar cada span recebido.",
                false
            ],
            [
                "A tag de ambiente enviada por todos os serviços, usada pelo Datadog para emendar os traces no backend.",
                false
            ],
            [
                "O relógio sincronizado por NTP entre os hosts, que alinha os timestamps e monta a hierarquia dos spans.",
                false
            ]
        ]
    },
    {
        "statement": "Na Vulcão Games, o matchmaking ficou lento e todos os alertas existentes apontam hosts saudáveis, com CPU, memória e rede dentro do normal. A latência alta só aparece quando uma partida percorre vários microsserviços em sequência. Qual lacuna das métricas de infraestrutura o APM preenche nesse caso?",
        "explanation": "Métricas de infraestrutura dizem como está cada máquina, mas não mostram o percurso de uma requisição que atravessa vários serviços. O APM registra o trace completo, com o tempo e o erro de cada etapa, apontando onde a latência se acumula no caminho. Coletar mais métricas de disco e rede ou agrupar logs em um índice único não revela a etapa específica que segura a partida.",
        "topic": "Racional do APM",
        "domain": "APM Fundamentals",
        "options": [
            [
                "Mostrar o caminho completo da requisição entre serviços, com o tempo gasto e os erros de cada etapa.",
                true
            ],
            [
                "Substituir os alertas de host por outros baseados apenas na média de CPU de cada máquina do cluster.",
                false
            ],
            [
                "Coletar mais métricas de disco e de rede dos hosts onde os microsserviços do jogo executam.",
                false
            ],
            [
                "Agrupar os logs de todos os hosts em um único índice pesquisável pelo time de plantão do jogo.",
                false
            ]
        ]
    },
    {
        "statement": "Na Orquídea Health, o desenho do APM prevê a biblioteca de tracing rodando dentro do processo da aplicação e o Agent como processo separado no host. Para onde a biblioteca envia os traces que coleta?",
        "explanation": "O tracer envia os spans para o Agent local, tipicamente na porta 8126 TCP, e o Agent os encaminha ao Datadog, desenho que mantém a aplicação leve e permite buffer e filtragem no host. Envio direto ao backend não é o desenho do tracer oficial, não existe banco de séries temporais no processo da aplicação e não há acumulação de traces em memória para horários de baixo tráfego.",
        "topic": "Arquitetura tracer e Agent",
        "domain": "APM Fundamentals",
        "options": [
            [
                "Para o Agent no mesmo host, que recebe os traces e os encaminha ao Datadog.",
                true
            ],
            [
                "Direto para o backend do Datadog, sem passar por nenhum processo local no host.",
                false
            ],
            [
                "Para um banco de métricas de série temporal mantido pelo próprio processo da aplicação.",
                false
            ],
            [
                "Para o Agent apenas em horário de baixo tráfego, acumulando os traces em memória nos picos.",
                false
            ]
        ]
    },
    {
        "statement": "Na Cana Retail, parte dos serviços já emite telemetria com OpenTelemetry e o time avalia migrar para as bibliotecas de tracing mantidas pelo Datadog. Qual argumento correto pesa a favor das bibliotecas oficiais como ddtrace e dd-trace?",
        "explanation": "As bibliotecas oficiais são tratadas como first-class pelo Datadog: recebem primeiro os recursos novos do APM e contam com suporte direto do fornecedor. O Agent continua sendo necessário em qualquer caminho, portanto eliminá-lo é falso. Tracers comunitários e o próprio OpenTelemetry também produzem spans que o Datadog ingere, e o OpenTelemetry segue sendo o padrão aberto do mercado, não um concorrente a ser substituído.",
        "topic": "Tracer oficial contra comunitário",
        "domain": "APM Fundamentals",
        "options": [
            [
                "Recebem os recursos novos do APM primeiro e contam com first-class support do próprio Datadog.",
                true
            ],
            [
                "Eliminam a necessidade de executar o Datadog Agent em qualquer host do parque da empresa.",
                false
            ],
            [
                "São as únicas capazes de gerar traces, já que tracers comunitários não produzem spans.",
                false
            ],
            [
                "Tornam-se o padrão aberto de telemetria do mercado, substituindo o OpenTelemetry nas empresas.",
                false
            ]
        ]
    },
    {
        "statement": "Na Tauá Cartões, um deploy problemático precisa ficar isolado no Datadog, com traces, métricas e logs da mesma versão do serviço a um clique de distância. Quais três tags formam o unified service tagging e com quais variáveis de ambiente são definidas?",
        "explanation": "O unified service tagging amarra env, service e version, definidas por DD_ENV, DD_SERVICE e DD_VERSION, em traces, métricas, logs e profiles do mesmo deploy. Host, region e cluster são atributos de infraestrutura sem essas variáveis, team e cost_center são tags organizacionais que o mecanismo não cobre, e trace_id e span_id são identificadores internos gerados pelo tracer, não tags de implantação configuráveis.",
        "topic": "Unified service tagging",
        "domain": "APM Fundamentals",
        "options": [
            [
                "env, service e version, definidas pelas variáveis DD_ENV, DD_SERVICE e DD_VERSION.",
                true
            ],
            [
                "host, region e cluster, definidas pelas variáveis DD_HOST, DD_REGION e DD_CLUSTER.",
                false
            ],
            [
                "team, cost_center e stack, definidas pelas variáveis DD_TEAM, DD_COST_CENTER e DD_STACK.",
                false
            ],
            [
                "trace_id, span_id e request_id, definidas pelas variáveis DD_TRACE_ID e DD_SPAN_ID.",
                false
            ]
        ]
    },
    {
        "statement": "Na Lume Edtech, o relatório anual precisa consultar a latência das requisições medida há muitos meses, bem além da janela em que os traces indexados continuam pesquisáveis. Qual recurso mantém esses números disponíveis por prazo longo?",
        "explanation": "As trace metrics são derivadas dos traces ingeridos e ficam retidas como métricas por prazo bem maior que a janela de pesquisa dos traces indexados, servindo exatamente a relatórios de longo prazo. Live Search cobre uma janela curta e sem indexação, Span Summary resume o comportamento corrente de cada resource e Error Tracking retém issues de exceção agrupadas, não séries de latência.",
        "topic": "Retenção de traces e trace metrics",
        "domain": "APM Fundamentals",
        "options": [
            [
                "As trace metrics, retidas como métricas por um prazo bem maior que o dos traces indexados.",
                true
            ],
            [
                "O Live Search, que preserva todos os traces recebidos em uma janela curta e sem indexação.",
                false
            ],
            [
                "O Span Summary, que arquiva o histórico completo de cada resource dentro do próprio serviço.",
                false
            ],
            [
                "O Error Tracking, que retém issues agrupadas no lugar das métricas de requisição do serviço.",
                false
            ]
        ]
    },
    {
        "statement": "A equipe de SRE do Cerrado Agro está escrevendo o runbook de APM e precisa separar com precisão os conceitos de sampling e retenção. Quais DUAS afirmações podem entrar no runbook sem correção? (Selecione DUAS opções.)",
        "explanation": "O sampling decide quais traces entram na ingestão, com a decisão tomada no tracer, no caso do head, ou no Agent, no caso do tail, sempre antes da indexação. A retenção decide por quanto tempo um trace já indexado continua pesquisável no Datadog. Apagar traces antigos ao fim da janela é efeito da retenção e não do sampling, a retenção não roda dentro do tracer, e os dois são mecanismos distintos, e não fases de um mesmo pipeline.",
        "topic": "Sampling contra retenção",
        "domain": "APM Fundamentals",
        "options": [
            [
                "O sampling decide quais traces entram na ingestão, escolhidos no tracer ou no Agent.",
                true
            ],
            [
                "A retenção decide por quanto tempo um trace já indexado continua pesquisável no Datadog.",
                true
            ],
            [
                "O sampling apaga traces antigos do índice quando a janela de retenção configurada se encerra.",
                false
            ],
            [
                "A retenção acontece dentro do tracer, no momento da criação de cada span do serviço.",
                false
            ],
            [
                "Sampling e retenção são nomes do mesmo mecanismo aplicado em fases distintas do pipeline.",
                false
            ]
        ]
    },
    {
        "statement": "Na Farol Seguros, a arquitetura quer um mapa sempre atualizado das dependências entre serviços, com quem chama quem e o volume de requisições de cada aresta. Qual fonte de dados sustenta esse mapa no APM?",
        "explanation": "O mapa de serviços é derivado dos traces: cada chamada entre dois serviços observada nos traces vira uma aresta com volume e latência, atualizando a topologia sozinha. Varredura de portas mostra conectividade de rede e não chamadas de aplicação, dashboards manuais não acompanham a topologia e o inventário de processos do Agent não carrega a relação de quem chama quem.",
        "topic": "Service Map",
        "domain": "APM Fundamentals",
        "options": [
            [
                "Os traces ingeridos, cujas chamadas entre serviços alimentam automaticamente as arestas do mapa.",
                true
            ],
            [
                "A topologia de rede descoberta por varredura de portas entre os hosts do parque da empresa.",
                false
            ],
            [
                "Os dashboards de métrica de CPU criados manualmente pelo time de infraestrutura interna.",
                false
            ],
            [
                "O inventário de processos coletado pelo Agent em cada host, sem qualquer relação de chamada entre eles.",
                false
            ]
        ]
    },
    {
        "statement": "Na Pindorama Air, o mesmo serviço roda em produção e em staging, e os traces dos dois ambientes aparecem misturados nas consultas do APM. Qual prática de tagging resolve a separação?",
        "explanation": "Definir a tag de ambiente em cada serviço, como env:prod e env:staging, separa os traces por contexto de execução nas consultas e nos painéis do APM. Criar organizações separadas do Datadog multiplica custo e gestão sem necessidade, renomear o serviço por ambiente quebra a identidade única dele e filtrar por hostname é frágil, porque hosts mudam a cada deploy e escala horizontal.",
        "topic": "Tags de ambiente",
        "domain": "APM Fundamentals",
        "options": [
            [
                "Definir tags de ambiente por serviço, como env:prod e env:staging, na instrumentação de cada um.",
                true
            ],
            [
                "Criar organizações separadas do Datadog, uma para cada ambiente de execução dos serviços.",
                false
            ],
            [
                "Renomear o serviço com sufixo do ambiente em cada deploy, como checkout-staging em produção.",
                false
            ],
            [
                "Filtrar por hostname no momento da consulta, já que os hosts recebem nomes distintos por ambiente.",
                false
            ]
        ]
    },
    {
        "statement": "Na Quiosque Brasil, o time adotou unified service tagging com env, service e version em todos os serviços. Quais DOIS benefícios a adoção passa a entregar? (Selecione DUAS opções.)",
        "explanation": "Com as três tags padronizadas, traces, métricas, logs e profiles de uma mesma implantação ficam correlacionados nas buscas e nas telas do Datadog. Além disso, a tag version habilita a comparação de indicadores como latência e taxa de erro entre deploys, base do Deployment Tracking. As três tags não deduplicam traces no backend, não trocam o nome do serviço pela imagem do contêiner e não alteram a janela de retenção de trace nenhum.",
        "topic": "Benefícios do unified service tagging",
        "domain": "APM Fundamentals",
        "options": [
            [
                "Correlacionar traces, métricas, logs e profiles de uma mesma implantação nas buscas do Datadog.",
                true
            ],
            [
                "Comparar indicadores como latência e taxa de erro entre versões do serviço em produção.",
                true
            ],
            [
                "Reduzir o volume de traces ingeridos, porque tags idênticas passam a ser deduplicadas no backend.",
                false
            ],
            [
                "Substituir o nome do serviço nos spans pelo nome da imagem de contêiner em execução no host.",
                false
            ],
            [
                "Aumentar automaticamente a janela de retenção dos traces que carregam as três tags juntas.",
                false
            ]
        ]
    },
    {
        "statement": "Na Igarapé Tech, o serviço em Python precisa começar a emitir traces sem alterar uma linha do código-fonte, cobrindo o framework web e os clientes de banco da aplicação. Qual forma de instrumentação atende?",
        "explanation": "A instrumentação automática via ddtrace-run envolve a aplicação na execução e injeta as integrações prontas para frameworks web e clientes de banco compatíveis, sem tocar no código. Decoradores manuais são justamente o caminho que exige edição de código, habilitar o receiver OTLP no Agent só prepara a recepção de telemetria externa e o Continuous Profiler gera profiles de CPU, que não substituem traces.",
        "topic": "Instrumentação automática com ddtrace-run",
        "domain": "Application Instrumentation",
        "options": [
            [
                "Executar a aplicação com ddtrace-run, que instrumenta automaticamente as bibliotecas compatíveis.",
                true
            ],
            [
                "Adicionar decoradores manuais em cada rota da aplicação até cobrir o framework por completo.",
                false
            ],
            [
                "Habilitar apenas o recebimento de OTLP no Agent e aguardar a própria aplicação emitir spans sozinha.",
                false
            ],
            [
                "Instalar o Continuous Profiler, que gera traces de CPU para as funções mais pesadas do código.",
                false
            ]
        ]
    },
    {
        "statement": "Na Bromélia Cosméticos, o serviço legado em Java roda em contêiner e o time não pode mudar o código, apenas a linha de comando de inicialização da JVM. Qual caminho instrumenta esse serviço?",
        "explanation": "O dd-trace-java funciona como javaagent anexado na linha de start da JVM, instrumentando automaticamente os frameworks reconhecidos sem alterar o código-fonte. Trocar a imagem base não instrumenta nada por si só, registrar o serviço no Service Catalog só documenta metadata e o Continuous Profiler entrega flame graphs de CPU e alocações, que não são traces de requisição.",
        "topic": "Java agent",
        "domain": "Application Instrumentation",
        "options": [
            [
                "Anexar o dd-trace-java como javaagent na JVM, o que habilita a instrumentação automática.",
                true
            ],
            [
                "Trocar a imagem base do contêiner por uma distribuição que já embute o Agent no lugar da JVM.",
                false
            ],
            [
                "Registrar o serviço no Service Catalog e aguardar o Datadog descobrir e mapear os endpoints.",
                false
            ],
            [
                "Executar o serviço com o Continuous Profiler ativo e exportar os flame graphs como traces.",
                false
            ]
        ]
    },
    {
        "statement": "Na Serido Frete, apenas a função que calcula a tarifa dinâmica precisa de um span próprio, porque ela roda dentro de um framework interno sem biblioteca de tracing compatível. Qual instrumentação encaixa nesse caso?",
        "explanation": "Instrumentação manual é a indicada quando a operação alvo não é coberta pelas integrações automáticas: @tracer.wrap() ou tracer.start_span criam o span exatamente na função de negócio. A automática cobre só o que reconhece, a dinâmica depende de biblioteca já presente no serviço para criar spans por expressão e spans de funções internas podem sim ser enviados ao Agent como qualquer outro span.",
        "topic": "Instrumentação manual",
        "domain": "Application Instrumentation",
        "options": [
            [
                "A manual, decorando a função com @tracer.wrap() ou criando spans com tracer.start_span.",
                true
            ],
            [
                "A automática com ddtrace-run, que só cobre frameworks e bibliotecas já reconhecidos pelo tracer.",
                false
            ],
            [
                "A dinâmica, criando o span por expressão em produção sem biblioteca instalada no serviço.",
                false
            ],
            [
                "Nenhuma, porque spans de funções internas não podem ser enviados ao Agent pela aplicação.",
                false
            ]
        ]
    },
    {
        "statement": "Na Paineira Media, suspeita-se de uma função lenta em produção, mas o serviço não tem span para ela e o time não pode reimplantar agora. Qual recurso cria spans em produção sem novo deploy?",
        "explanation": "Dynamic Instrumentation cria spans em métodos e linhas escolhidos de serviços já em execução, sem reimplantar a aplicação. Um deploy com decoradores novos é justamente o caminho bloqueado pelo cenário, recriar spans a partir de logs de acesso não reproduz a operação com precisão e o Service Catalog é um inventário de metadata, não um mecanismo de criação de spans.",
        "topic": "Dynamic Instrumentation",
        "domain": "Application Instrumentation",
        "options": [
            [
                "Dynamic Instrumentation, que cria spans em métodos escolhidos sem reimplantar o serviço.",
                true
            ],
            [
                "Um deploy canário com a biblioteca de tracing atualizada e novos decoradores no código do serviço.",
                false
            ],
            [
                "A recriação manual dos spans a partir dos logs de acesso HTTP coletados pelo Agent no host.",
                false
            ],
            [
                "O Service Catalog, que cataloga endpoints e permite registrar operações que não têm span.",
                false
            ]
        ]
    },
    {
        "statement": "Na Jabuti Mobilidade, a aplicação roda em um contêiner e o Datadog Agent em outro contêiner, e nenhum trace chega ao Datadog, embora a biblioteca esteja iniciada no processo. Qual configuração falta no Agent?",
        "explanation": "Por padrão o Agent só aceita traces do mesmo namespace de rede, e em contêineres separados é preciso habilitar DD_APM_NON_LOCAL_TRAFFIC=true para ele receber o tráfego APM de outros contêineres. A porta 8126 é do Agent local e não do backend do Datadog, DD_AGENT_HOST é configurado no tracer apontando para o Agent, e desligar sampling não faz o tracer contornar o Agent.",
        "topic": "Agent em contêineres",
        "domain": "Application Instrumentation",
        "options": [
            [
                "DD_APM_NON_LOCAL_TRAFFIC=true no Agent, para aceitar traces de fora do próprio contêiner.",
                true
            ],
            [
                "A liberação da porta 8126 no firewall do Datadog, para que o backend aceite conexões externas.",
                false
            ],
            [
                "DD_AGENT_HOST no Agent apontando para o hostname do contêiner onde a aplicação executa.",
                false
            ],
            [
                "O desligamento do sampling no tracer, para que os traces contornem o Agent e cheguem ao backend.",
                false
            ]
        ]
    },
    {
        "statement": "Na Aquarela Moda, o serviço em Node.js adicionou a biblioteca dd-trace-js ao projeto, mas nenhum span chega ao Agent, porque falta iniciar o tracer dentro do processo. Qual chamada resolve?",
        "explanation": "No Node, o tracer oficial é iniciado com o require do módulo dd-trace (a biblioteca dd-trace-js) seguido de tracer.init(), executado o mais cedo possível no processo para que instrumente os módulos carregados depois. ddtrace-run é o wrapper de linha de comando do ecossistema Python, o Service Catalog não importa SDK nenhum pelo painel e não existe variável DD_TRACE_ON que ligue o tracing no contêiner.",
        "topic": "Inicialização do dd-trace-js",
        "domain": "Application Instrumentation",
        "options": [
            [
                "Require do módulo dd-trace e chamada de tracer.init() o mais cedo possível no processo.",
                true
            ],
            [
                "Executar o processo com ddtrace-run envolvendo o entrypoint do script Node da aplicação.",
                false
            ],
            [
                "Registrar a aplicação no Service Catalog e importar o SDK de tracing pelo painel do Datadog.",
                false
            ],
            [
                "Instalar o Agent no mesmo contêiner do Node e exportar a variável DD_TRACE_ON=true no processo.",
                false
            ]
        ]
    },
    {
        "statement": "Na Ventosul Energia, o time configurou amostragem no tracer que descarta spans individualmente e agora o Datadog mostra traces pela metade, sem os spans de alguns serviços. Qual prática alinha a decisão de amostragem à integridade do trace?",
        "explanation": "A decisão de amostrar pertence ao trace inteiro: quando o trace é escolhido, todos os seus spans seguem juntos, preservando o percurso completo da requisição. Amostrar cada span de forma independente é exatamente o que produziu traces pela metade, aumentar a janela de retenção não recupera spans que nunca foram ingeridos e enviar spans direto ao backend não é o desenho do tracer oficial.",
        "topic": "Head sampling por trace",
        "domain": "Application Instrumentation",
        "options": [
            [
                "Decidir pela trace completa, mantendo todos os spans quando o trace é escolhido para ingestão.",
                true
            ],
            [
                "Amostrar cada span de forma independente, para equilibrar o volume entre os serviços.",
                false
            ],
            [
                "Aumentar a janela de retenção dos traces indexados no Datadog para cobrir o período perdido.",
                false
            ],
            [
                "Desligar o buffer do Agent e enviar os spans diretamente ao backend do Datadog pela aplicação.",
                false
            ]
        ]
    },
    {
        "statement": "Na Horizonte Vinhos, o endpoint de busca inclui o e-mail do cliente na query string da URL e os spans passaram a carregar esses dados para o Datadog. Qual prática protege os dados sensíveis nos traces?",
        "explanation": "A configuração de ofuscação e limpeza remove conteúdo sensível dos spans antes do envio, e a query string da URL é o alvo clássico, com regra própria para eliminá-la dos metadados do span. Reduzir o sampling não protege os traces que continuam sendo ingeridos, não existe retenção seletiva por presença de dados pessoais e isolar em dashboard não remove o dado sensível do armazenamento.",
        "topic": "Segurança de dados sensíveis",
        "domain": "Application Instrumentation",
        "options": [
            [
                "Ofuscar e limpar atributos sensíveis na configuração, removendo a query string dos spans.",
                true
            ],
            [
                "Reduzir a taxa de sampling a 1% para diminuir a chance de um trace com e-mail ser retido.",
                false
            ],
            [
                "Aumentar a retenção apenas dos traces sem dados pessoais, marcando os demais como internos.",
                false
            ],
            [
                "Criar um dashboard separado para os traces sensíveis e restringir o acesso por equipe no Datadog.",
                false
            ]
        ]
    },
    {
        "statement": "Na Mangue TV, o APM mostra qual endpoint está lento, mas não qual função dentro do serviço consome a CPU naquele trecho de código. Qual recurso complementa o trace com esse dado, sempre ativo e com overhead baixo?",
        "explanation": "O Continuous Profiler coleta CPU e alocações continuamente, com overhead baixo, e apresenta flame graphs no nível da linha de código, complementando o trace com a visão interna do processo. Deployment Tracking compara versões do serviço, Error Tracking agrupa exceções em issues e Span Summary agrega o comportamento por resource, nenhum deles mostrando a função que consome CPU.",
        "topic": "Continuous Profiler",
        "domain": "Application Instrumentation",
        "options": [
            [
                "Continuous Profiler, que coleta CPU e alocações em flame graphs no nível da linha de código.",
                true
            ],
            [
                "Deployment Tracking, que compara o desempenho entre as versões implantadas do serviço em produção.",
                false
            ],
            [
                "Error Tracking, que agrupa as exceções do serviço em issues por versão e por endpoint.",
                false
            ],
            [
                "Span Summary, que agrega a latência e os erros por resource dentro de cada serviço.",
                false
            ]
        ]
    },
    {
        "statement": "Na Aster Foods, o time avalia o que a instrumentação automática de fato cobre antes de planejar o trabalho de cada squad. Quais DUAS afirmações descrevem corretamente essa cobertura? (Selecione DUAS opções.)",
        "explanation": "A instrumentação automática já cobre frameworks web populares e clientes de banco conhecidos, gerando spans dessas camadas sem código adicional. O que fica de fora são as funções internas do domínio do negócio, que só ganham spans com instrumentação manual. Métodos privados não são instrumentados por padrão, o Agent continua necessário para receber os traces e a geração de spans ocorre em qualquer ambiente, sem desligar staging.",
        "topic": "Cobertura da instrumentação automática",
        "domain": "Application Instrumentation",
        "options": [
            [
                "Frameworks web populares e clientes de banco conhecidos já saem instrumentados pela biblioteca.",
                true
            ],
            [
                "Funções internas do domínio do negócio seguem precisando de spans criados manualmente.",
                true
            ],
            [
                "Qualquer método privado da aplicação passa a gerar span automaticamente quando o processo inicia.",
                false
            ],
            [
                "O envio direto ao backend do Datadog dispensa a presença do Agent nos hosts do serviço.",
                false
            ],
            [
                "A geração de spans ocorre apenas em produção, permanecendo desligada em staging por padrão.",
                false
            ]
        ]
    },
    {
        "statement": "Na Capivara Labs, cada serviço novo demora a ser localizado pela organização: ninguém sabe o time dono, o repositório ou o runbook de plantão. Qual recurso do APM serve como inventário vivo com essa metadata?",
        "explanation": "O Service Catalog reúne, para cada serviço, dados de gestão como dono, repositório, documentação e pipelines, formando o inventário vivo da organização. Deployment Tracking versiona implantações, Span Summary detalha o comportamento por resource e o Service Map desenha as chamadas entre serviços, sem carregar metadata de dono ou documentação.",
        "topic": "Service Catalog",
        "domain": "Insight Discovery",
        "options": [
            [
                "Service Catalog, que reúne dono, repositório, documentação e pipelines de cada serviço do parque.",
                true
            ],
            [
                "Deployment Tracking, que versiona cada implantação do serviço e compara o comportamento das versões.",
                false
            ],
            [
                "Span Summary, que detalha a latência e os erros por resource do serviço selecionado.",
                false
            ],
            [
                "Service Map, que desenha as setas de chamada entre os serviços sem metadata de gestão.",
                false
            ]
        ]
    },
    {
        "statement": "Na Dunas Viagens, o time quer filtrar no Trace Explorer os traces do serviço reserva que terminaram com erro. Qual consulta da sintaxe de busca retorna exatamente esses traces?",
        "explanation": "A sintaxe de busca de traces usa as facetas reservadas do APM: service seleciona o serviço e status:error marca os traces finalizados com erro, combinados no mesmo query. As facetas severity e level pertencem ao mundo dos logs e não existem no Trace Explorer, e a busca em texto livre com as palavras reserva e erro retorna correspondências de conteúdo, não o filtro estruturado pedido.",
        "topic": "Sintaxe de busca de traces",
        "domain": "Insight Discovery",
        "options": [
            [
                "service:reserva status:error",
                true
            ],
            [
                "service:reserva severity:error",
                false
            ],
            [
                "service:reserva level:error",
                false
            ],
            [
                "reserva erro como texto livre do trace",
                false
            ]
        ]
    },
    {
        "statement": "Na Ipê Amarelo Imóveis, um bug começou há cinco minutos e o time quer ver os traces chegando agora, mesmo abrindo mão dos filtros completos da indexação. Qual modo de busca usa?",
        "explanation": "Live Search mostra os traces em trânsito em uma janela curta, sem depender de indexação, ideal para o problema que está acontecendo neste instante. Retained Search consulta os traces já indexados e retidos, Span Summary agrega por resource o comportamento recebido e Deployment Tracking compara versões implantadas, nenhuma dessas visões transmite o tráfego em tempo real.",
        "topic": "Live Search contra Retained Search",
        "domain": "Insight Discovery",
        "options": [
            [
                "Live Search, que mostra os traces em trânsito em janela curta, sem exigir indexação prévia.",
                true
            ],
            [
                "Retained Search, que consulta apenas os traces já indexados e retidos pelo Datadog.",
                false
            ],
            [
                "Span Summary, que agrega por resource os traces recebidos nas últimas horas do serviço escolhido.",
                false
            ],
            [
                "Deployment Tracking, que compara as versões recentes do serviço implantado em produção.",
                false
            ]
        ]
    },
    {
        "statement": "Na Búzios Turismo, o time quer entender o comportamento de um endpoint específico: volume de requisições, erros e latência por resource, com os spans mais representativos listados. Qual visão entrega isso?",
        "explanation": "O Span Summary resume, para cada resource do serviço, o volume de requisições, a taxa de erro e a distribuição de latência, além de listar os spans relevantes daquela operação. Service Catalog lista metadata de gestão, o flame graph do Profiler mostra consumo de CPU por função e o Live Search transmite traces em trânsito sem agregar nada por resource.",
        "topic": "Span Summary",
        "domain": "Insight Discovery",
        "options": [
            [
                "Span Summary, que resume por resource o volume de requisições, os erros e a latência do endpoint.",
                true
            ],
            [
                "Service Catalog, que lista os donos e toda a metadata de gestão de cada serviço do parque da empresa.",
                false
            ],
            [
                "O flame graph do Profiler, que mostra as funções que mais consomem CPU dentro do processo.",
                false
            ],
            [
                "Live Search, que transmite os traces em trânsito, sem agregação por resource do serviço.",
                false
            ]
        ]
    },
    {
        "statement": "Na Quintal Café, o time estuda trace metrics para apresentar o recurso ao comitê de observabilidade. Quais DUAS afirmações sobre trace metrics estão corretas? (Selecione DUAS opções.)",
        "explanation": "As trace metrics são derivadas dos traces ingeridos e ficam retidas como métricas por um prazo bem maior que o dos traces indexados, sustentando análises de longo prazo. Elas alimentam dashboards e metric monitors, incluindo funções de anomalia e forecast aplicadas ao serviço. Não dependem de filtros de retenção completos, não ficam presas ao Live Search e não exigem spans manuais por endpoint para existirem.",
        "topic": "Trace metrics",
        "domain": "Insight Discovery",
        "options": [
            [
                "São retidas como métricas por um prazo bem maior que o dos traces indexados no Datadog.",
                true
            ],
            [
                "Alimentam dashboards e metric monitors com funções de anomalia e forecast do serviço.",
                true
            ],
            [
                "Só existem para os traces preservados por filtros de retenção completos no backend.",
                false
            ],
            [
                "Podem ser consultadas apenas dentro do Live Search, durante a janela sem indexação.",
                false
            ],
            [
                "Exigem a criação de um span manual por endpoint para que a métrica comece a ser gerada no serviço.",
                false
            ]
        ]
    },
    {
        "statement": "Na Sertão Data, um incidente em andamento deixa o checkout lento e o plantonista precisa encontrar agora os traces mais demorados desse serviço. Qual primeiro passo no APM atende?",
        "explanation": "Durante o incidente, a busca no Trace Explorer com o filtro do serviço, ordenada por duração, traz os traces mais lentos para abrir e investigar os spans gastos em cada etapa. Aguardar a janela de retenção nada recupera do que já está disponível, reimplantar com sampling total troca o incidente por outro problema de volume e o Service Catalog serve para escalar ao time dono, não para diagnosticar latência.",
        "topic": "Busca de traces em incidente",
        "domain": "Troubleshooting Application using APM",
        "options": [
            [
                "Buscar no Trace Explorer com o filtro do serviço e ordenar por duração, abrindo os traces lentos.",
                true
            ],
            [
                "Aguardar o encerramento da janela de retenção para consultar os traces consolidados do período do incidente.",
                false
            ],
            [
                "Reimplantar o serviço com sampling total para capturar todos os traces gerados no próximo pico.",
                false
            ],
            [
                "Consultar o Service Catalog para identificar o time dono e transferir o incidente imediatamente.",
                false
            ]
        ]
    },
    {
        "statement": "Na Aurum Joias, a latência p95 sobe todo fim de semana por movimento real de varejo, e o time quer alertar apenas quando o comportamento escapar do padrão sazonal. Qual configuração de monitor encaixa?",
        "explanation": "O metric monitor sobre trace metrics com função de anomalia aprende o comportamento habitual, incluindo a sazonalidade de fim de semana, e dispara só quando a latência foge do padrão. O trace analytics monitor consulta traces indexados com condições fixas por trace e alertaria todo sábado, o monitor de host olha CPU e não a latência do serviço e a contagem de erros em logs mede outro sinal.",
        "topic": "Metric monitor com anomalia",
        "domain": "Troubleshooting Application using APM",
        "options": [
            [
                "Metric monitor sobre trace metrics com função de anomalia, comparando o comportamento habitual.",
                true
            ],
            [
                "Trace analytics monitor com consulta por duração mínima fixa aplicada a cada trace individual retido.",
                false
            ],
            [
                "Monitor de host com limiar de CPU que dispara quando a máquina passa do uso previsto do turno.",
                false
            ],
            [
                "Monitor de log com contagem de erros por minuto em todo o índice da plataforma da empresa.",
                false
            ]
        ]
    },
    {
        "statement": "Na Alvorada Mobilidade, o time quer acordar o plantonista quando a taxa de erro do serviço pagamentos subir em relação ao tráfego recebido, medindo sobre o tráfego real e sem fiscalização manual. Quais DUAS práticas atendem a esse requisito? (Selecione DUAS opções.)",
        "explanation": "O metric monitor sobre as trace metrics de erros e requisições alerta continuamente sobre a taxa de erro medida no tráfego real, com limiar e janela próprios. O SLO de taxa de erro complementa, porque acompanha o indicador contra a margem acordada e alerta pela queima do orçamento de erro. O trace analytics monitor com condição de duração por trace mede latência individual e não taxa, o dashboard por e-mail não acorda ninguém em tempo real e fiscalizar a Live Search manualmente não é alerta.",
        "topic": "Monitor de taxa de erro",
        "domain": "Troubleshooting Application using APM",
        "options": [
            [
                "Metric monitor do APM sobre as trace metrics de erros e requisições, com limiar definido.",
                true
            ],
            [
                "SLO de taxa de erro do serviço, monitorado por alertas sobre a queima do orçamento de erro.",
                true
            ],
            [
                "Trace analytics monitor que dispara quando qualquer trace individual excede uma duração longa.",
                false
            ],
            [
                "Dashboard programado por e-mail com o resumo diário da taxa de erro de todos os serviços.",
                false
            ],
            [
                "Live Search mantida aberta em uma tela do escritório, fiscalizada manualmente pelo time.",
                false
            ]
        ]
    },
    {
        "statement": "No marketplace Feiratto, o time abriu o trace de um checkout e viu uma sequência de blocos: a requisição web, a chamada ao serviço de pagamento e a consulta ao banco. Cada bloco tem nome, resource, hora de início e duração. Como o APM do Datadog chama cada um desses blocos?",
        "explanation": "Cada bloco do trace é uma span, a unidade de trabalho com nome, resource, início, duração e atributos do serviço. O trace é o conjunto de spans conectadas de uma requisição, não o bloco individual. Metric é a agregação em série temporal e log é o evento de texto, nenhum deles representa o bloco executado. A pergunta descreve exatamente o vocabulário de span dentro do trace.",
        "topic": "Vocabulário de trace e span",
        "domain": "APM Fundamentals",
        "options": [
            [
                "Span, a unidade de trabalho nomeada que compõe o trace",
                true
            ],
            [
                "Trace, o agrupamento completo de uma requisição pontual",
                false
            ],
            [
                "Metric, a série temporal agregada da duração média",
                false
            ],
            [
                "Log, a linha de evento gerada ao fim do processamento",
                false
            ]
        ]
    },
    {
        "statement": "A seguradora Aurora quer mostrar à diretoria a evolução da taxa de erros do serviço de cotação nos últimos seis meses, mas os traces indexados desse período já não estão pesquisáveis. O que permite montar esse gráfico mesmo assim?",
        "explanation": "As trace metrics são derivadas dos traces ingeridos e ficam retidas como métricas por um período bem maior que o dos traces indexados, então os gráficos de seis meses continuam possíveis. O Live Search só mostra o que está chegando agora, sem reprocessar o passado. Spans completos não permanecem consultáveis após a expiração da retenção e o Service Catalog é um inventário, não um histórico de erros. A consulta deve ir sobre as métricas, não sobre os traces expirados.",
        "topic": "Trace metrics e retenção",
        "domain": "APM Fundamentals",
        "options": [
            [
                "As trace metrics, retidas como métricas por bem mais tempo",
                true
            ],
            [
                "O Live Search, que reprocessa traces antigos em janela ampliada",
                false
            ],
            [
                "Os spans completos, que seguem armazenados mesmo sem indexação",
                false
            ],
            [
                "O Service Catalog, que guarda o histórico de erros de cada serviço",
                false
            ]
        ]
    },
    {
        "statement": "No banco digital Órbit, o time discutiu duas alavancas do APM: uma define quais traces entram na ingestão e a outra define por quanto tempo o trace indexado continua pesquisável. O que cada alavanca controla de fato?",
        "explanation": "O sampling decide o que entra na ingestão, com a decisão podendo ocorrer no tracer (head) ou no fim do trace, no Agent (tail). A retenção decide por quanto tempo o trace indexado permanece pesquisável no produto. São alavancas independentes: reter menos não reduz o volume enviado e amostrar menos não apaga traces mais cedo. As demais opções invertem os papéis ou reduzem tudo a um único mecanismo.",
        "topic": "Sampling e retenção",
        "domain": "APM Fundamentals",
        "options": [
            [
                "Sampling na ingestão e retenção na janela pesquisável",
                true
            ],
            [
                "Retenção na ingestão e sampling na janela pesquisável",
                false
            ],
            [
                "As duas alavancas são fases do head sampling no tracer",
                false
            ],
            [
                "As duas alavancas são filtros aplicados apenas no Live Search",
                false
            ]
        ]
    },
    {
        "statement": "A plataforma de cursos Alvorada roda web, api e pagamentos em serviços distintos e quer enxergar uma requisição atravessando os três como um único trace. O que faz essa amarração acontecer entre os serviços?",
        "explanation": "O tracer injeta o contexto do trace nos headers das chamadas entre serviços e o tracer do destino continua esse mesmo trace. É o que transforma as chamadas de web, api e pagamentos em um percurso único. O Agent não replica spans entre serviços e o Service Catalog apenas registra relações descritivas. Sem a propagação de contexto, cada serviço geraria traces isolados.",
        "topic": "Propagação de contexto",
        "domain": "APM Fundamentals",
        "options": [
            [
                "O tracer propaga o contexto do trace nos headers das chamadas",
                true
            ],
            [
                "O Agent replica cada span recebida para os demais serviços",
                false
            ],
            [
                "O Service Catalog registra manualmente cada dependência de rede",
                false
            ],
            [
                "Cada tracer gera um trace próprio e a UI agrupa os traces por hora",
                false
            ]
        ]
    },
    {
        "statement": "O time da operadora SaúdeJá está desenhando a política de observabilidade dos traces e avaliou afirmações sobre ingestão, retenção e trace metrics. Quais duas afirmações estão corretas? (Selecione DUAS opções.)",
        "explanation": "A primeira correta separa retenção, que é a janela pesquisável do trace indexado, de sampling, que define o que entra na ingestão. A segunda reflete que as trace metrics permanecem disponíveis como métricas por bem mais tempo que os traces. A opção que atribui o volume enviado à retenção confunde as alavancas e as trace metrics não expiram junto com os traces originários. O Live Search mostra o fluxo atual sem indexar nada automaticamente.",
        "topic": "Retenção e trace metrics",
        "domain": "APM Fundamentals",
        "options": [
            [
                "A retenção define por quanto tempo o trace indexado fica pesquisável",
                true
            ],
            [
                "As trace metrics seguem disponíveis como métricas por bem mais tempo",
                true
            ],
            [
                "A retenção define quantos traces o tracer envia por segundo ao backend",
                false
            ],
            [
                "As trace metrics são apagadas junto com os traces que as originaram",
                false
            ],
            [
                "O Live Search indexa automaticamente todos os traces que chegam",
                false
            ]
        ]
    },
    {
        "statement": "Durante o lançamento da loja Vestcasa, o time quer acompanhar os traces do serviço de checkout conforme chegam, aceitando uma janela curta e abrindo mão da indexação. Qual recurso do APM atende esse acompanhamento ao vivo?",
        "explanation": "O Live Search exibe os traces que estão chegando agora, com uma janela curta e sem indexação, exatamente o pedido do lançamento. O Retained Search cobre traces já indexados com filtros completos, mas não é um fluxo ao vivo. O Span Summary agrega comportamento por resource e o Deployment Tracking compara versões de deploy. Nenhum deles transmite a chegada em tempo real.",
        "topic": "Live Search",
        "domain": "APM Fundamentals",
        "options": [
            [
                "Live Search, com os traces chegando agora e sem indexação",
                true
            ],
            [
                "Retained Search, com filtros completos sobre traces indexados",
                false
            ],
            [
                "Span Summary, com percentis de latência por resource do serviço",
                false
            ],
            [
                "Deployment Tracking, com a comparação entre versões do deploy",
                false
            ]
        ]
    },
    {
        "statement": "O app Flask da agência Turbinha roda em Python com gunicorn e o time quer ativar a instrumentação automática do APM sem alterar nenhuma linha do código da aplicação. Qual forma de inicialização entrega isso?",
        "explanation": "O ddtrace-run envolve a inicialização do processo Python e ativa a instrumentação automática das bibliotecas suportadas, sem mudar o fonte. Variáveis como DD_SERVICE nomeiam o serviço no lugar de edições no código. Rodar apenas python app.py não carrega o tracer e não existe comando do Agent para iniciar a aplicação. Ter o Agent no host é necessário, mas por si só não instrumenta nada.",
        "topic": "ddtrace-run",
        "domain": "Application Instrumentation",
        "options": [
            [
                "ddtrace-run gunicorn app:app com as env vars de serviço",
                true
            ],
            [
                "python app.py precedido do export do DD_AGENT_HOST",
                false
            ],
            [
                "datadog-agent run app:app com o tracer em modo trace ligado",
                false
            ],
            [
                "gunicorn app:app com o Agent instalado no mesmo host",
                false
            ]
        ]
    },
    {
        "statement": "O serviço de rastreamento da CargaCerta é um jar Java e o time quer a instrumentação automática do APM sem tocar no código. O que deve ser adicionado à linha de comando da JVM no deploy?",
        "explanation": "A instrumentação automática em Java é feita carregando o dd-java-agent por meio do argumento -javaagent na inicialização da JVM, sem alteração de código. O decorator @tracer.wrap é do tracer Python e não se aplica à JVM. A env var de URL só ajusta o destino do tracer e o dd-trace-js é a biblioteca do ecossistema Node. O caminho documentado para Java é o argumento de javaagent.",
        "topic": "Java agent",
        "domain": "Application Instrumentation",
        "options": [
            [
                "O argumento -javaagent apontando para o jar dd-java-agent",
                true
            ],
            [
                "A anotação @tracer.wrap em cada método de entrada do serviço",
                false
            ],
            [
                "A env var DD_TRACE_AGENT_URL no lugar do classpath da JVM",
                false
            ],
            [
                "A biblioteca dd-trace-js adicionada ao classpath do processo",
                false
            ]
        ]
    },
    {
        "statement": "No serviço Python da clínica Vida, o time quer uma span própria em volta da função calcular_precificacao, com nome e resource visíveis no trace, usando o decorator do ddtrace. Qual uso está correto?",
        "explanation": "O decorator @tracer.wrap do ddtrace cria uma span em volta da função e expõe nome, resource e duração no trace. A grafia correta vem do objeto tracer importado de ddtrace. As alternativas citam um decorator inexistente no módulo, a aplicação apenas em teste, que não instrumenta produção, e o start_span dentro do return, que não envolve a execução. É o mecanismo manual mais direto para funções de negócio.",
        "topic": "@tracer.wrap",
        "domain": "Application Instrumentation",
        "options": [
            [
                "@tracer.wrap() aplicado logo acima da definição da função",
                true
            ],
            [
                "@tracer.span() importado do módulo logging do ddtrace",
                false
            ],
            [
                "@trace.wrap() aplicado apenas no teste unitário da função",
                false
            ],
            [
                "tracer.start_span() chamado dentro do return da função",
                false
            ]
        ]
    },
    {
        "statement": "A API da fintech Pulso quer medir uma etapa interna que nenhuma integração automática cobre e o time decidiu criar a span manualmente no código Python, com início e fim bem definidos. Qual chamada cria essa span?",
        "explanation": "O with tracer.trace abre uma span manual que fecha ao sair do bloco, a forma documentada de instrumentar etapas internas sem integração automática. Não existe start_trace como API de span isolada nesse contexto. O tracer não expõe método que envie direto pela porta do Agent a partir do código e wrap_span não faz parte do ddtrace. A span manual nasce e morre dentro do bloco com.",
        "topic": "Instrumentação manual",
        "domain": "Application Instrumentation",
        "options": [
            [
                "with tracer.trace abrindo e fechando a span da etapa",
                true
            ],
            [
                "tracer.start_trace abrindo o contexto global do processo",
                false
            ],
            [
                "agent.create_span enviando direto para a porta do Agent",
                false
            ],
            [
                "tracer.wrap_span registrando a etapa no arquivo do Agent",
                false
            ]
        ]
    },
    {
        "statement": "O serviço de estoque da rede de farmácias Remédio Já roda em produção e o time suspeita da função validar_lote, mas não pode reimplantar o serviço agora. Qual recurso cria spans dessa função em produção sem um novo deploy?",
        "explanation": "A Dynamic Instrumentation permite criar spans em torno de métodos específicos em serviços que já rodam, sem reimplantar nem reiniciar com novo build. Recompilar com o javaagent e aplicar decorator exigem deploy, indo contra a restrição. O tail sampling mexe com o volume retido, não cria spans novas. É exatamente o caso de uso da instrumentação dinâmica.",
        "topic": "Dynamic Instrumentation",
        "domain": "Application Instrumentation",
        "options": [
            [
                "Dynamic Instrumentation ativada no serviço alvo",
                true
            ],
            [
                "Recompilar o jar com o javaagent em modo verbose",
                false
            ],
            [
                "Aplicar @tracer.wrap e rodar o pipeline de CI",
                false
            ],
            [
                "Ativar o tail sampling apenas para esse serviço",
                false
            ]
        ]
    },
    {
        "statement": "O time da imobiliária Casa Forte avaliou o que a Dynamic Instrumentation permite fazer nos serviços que já rodam em produção. Quais duas capacidades estão corretas? (Selecione DUAS opções.)",
        "explanation": "A Dynamic Instrumentation cria spans de métodos escolhidos em produção e também coleta métricas desses métodos em execução, tudo sem reimplantar. Ela não altera a taxa de sampling do tracer, que é configuração separada. Também não substitui o Agent na ingestão e flame graphs de CPU pertencem ao Continuous Profiler. As duas corretas cobrem criação de spans e coleta de métricas.",
        "topic": "Dynamic Instrumentation",
        "domain": "Application Instrumentation",
        "options": [
            [
                "Criar spans de métodos específicos sem reimplantar o app",
                true
            ],
            [
                "Coletar métricas de métodos em execução sem novo deploy",
                true
            ],
            [
                "Reduzir a taxa de head sampling configurada no tracer do serviço",
                false
            ],
            [
                "Substituir o Agent Datadog na ingestão dos traces",
                false
            ],
            [
                "Gerar flame graphs de CPU contínua do processo",
                false
            ]
        ]
    },
    {
        "statement": "O firewall da cooperativa AgroBanco libera apenas o estritamente necessário entre os hosts de aplicação e o host do Datadog Agent. Qual porta TCP o tracer usa para entregar os traces ao Agent e precisa estar aberta na regra?",
        "explanation": "Os tracers enviam traces para o Agent na porta TCP 8126, que é a porta padrão do APM e precisa estar liberada na regra do firewall. A 8125 é UDP e serve ao DogStatsD para métricas custom. A 9514 não é a porta de traces do Agent e a 8443 não é usada pelo tracer para falar com o Agent local. A regra deve liberar a 8126 TCP na direção da aplicação para o Agent.",
        "topic": "Porta do Agent para APM",
        "domain": "Application Instrumentation",
        "options": [
            [
                "8126, a porta TCP usada pelo APM no Agent",
                true
            ],
            [
                "8125, a porta UDP usada pelo DogStatsD do Agent",
                false
            ],
            [
                "9514, a porta TCP usada pelo forwarder do Agent",
                false
            ],
            [
                "8443, a porta HTTPS usada pelo intake do Datadog",
                false
            ]
        ]
    },
    {
        "statement": "O serviço de roteamento do app de entregas RápidoJá roda em um contêiner e o Datadog Agent roda em outro contêiner na mesma rede. O tracer está configurado, mas os traces não chegam ao Agent. Qual ajuste resolve no contêiner do Agent?",
        "explanation": "Por padrão o Agent só aceita traces do próprio host, e em contêineres separados é preciso DD_APM_NON_LOCAL_TRAFFIC=true para aceitar o tráfego de outros contêineres. A DD_AGENT_HOST é do lado do app e aponta um host, não uma porta como 8126. A DD_TRACE_ENABLED apenas liga o tracer, que já está ligado, e repetir DD_SERVICE não resolve conectividade. É a configuração documentada para APM em contêineres.",
        "topic": "DD_APM_NON_LOCAL_TRAFFIC",
        "domain": "Application Instrumentation",
        "options": [
            [
                "DD_APM_NON_LOCAL_TRAFFIC=true no ambiente do Agent",
                true
            ],
            [
                "DD_AGENT_HOST=8126 apontando a porta no serviço",
                false
            ],
            [
                "DD_TRACE_ENABLED=true no ambiente do aplicativo",
                false
            ],
            [
                "DD_SERVICE=roteamento repetido nos dois contêineres",
                false
            ]
        ]
    },
    {
        "statement": "O time do streaming Sonoro já define DD_SERVICE no deploy e quer completar o unified service tagging para amarrar traces, métricas, logs e profiles do mesmo serviço. Quais duas env vars completam o trio? (Selecione DUAS opções.)",
        "explanation": "O unified service tagging é formado por DD_SERVICE, DD_ENV e DD_VERSION, então faltam as duas últimas. DD_TRACE_ENABLED só liga o tracer, DD_AGENT_HOST define o destino do Agent e DD_PROFILING_ENABLED ativa o profiler, nenhuma faz parte do trio. Com as três variáveis, os dados ficam etiquetados pelo mesmo env, service e version. Isso habilita análises cruzadas entre traces, métricas, logs e profiles.",
        "topic": "Unified service tagging",
        "domain": "Application Instrumentation",
        "options": [
            [
                "DD_ENV, marcando o ambiente como production ou staging",
                true
            ],
            [
                "DD_VERSION, identificando a versão do deploy do serviço",
                true
            ],
            [
                "DD_TRACE_ENABLED, controlando o envio de traces no processo",
                false
            ],
            [
                "DD_AGENT_HOST, definindo o host do Agent no contêiner",
                false
            ],
            [
                "DD_PROFILING_ENABLED, ativando o profiler do processo",
                false
            ]
        ]
    },
    {
        "statement": "A plataforma de ingressos TeatroNet quer, ao abrir um trace, saltar direto para os logs emitidos pela mesma requisição e vice versa. O que o tracer oferece para viabilizar essa correlação automática entre traces e logs?",
        "explanation": "O tracer consegue injetar o trace ID e o span ID nos registros de log da aplicação, e com isso o Datadog liga logs e traces da mesma requisição nos dois sentidos. Copiar logs para o corpo da span e promover cada linha a span não existem como mecanismos. Os logs continuam seguindo o pipeline de logs, não a porta do APM. A injeção de identificadores é o caminho documentado para correlação.",
        "topic": "Correlação de traces e logs",
        "domain": "Application Instrumentation",
        "options": [
            [
                "A injeção do trace ID nos logs da aplicação pelo tracer",
                true
            ],
            [
                "A cópia dos logs para dentro do corpo de cada span",
                false
            ],
            [
                "A promoção de cada linha de log para virar span do serviço",
                false
            ],
            [
                "O envio dos logs pela mesma porta TCP 8126 do APM",
                false
            ]
        ]
    },
    {
        "statement": "A clearing de pagamentos ClearPay precisa capturar praticamente todos os traces com erro e também os lentos, mantendo baixo o volume ingerido dos traces sem erro e rápidos. Qual tipo de sampling atende essa regra por prioridade?",
        "explanation": "O tail sampling decide depois que o trace termina, no Agent, antes da indexação, o que permite priorizar erros e traces lentos mantendo baixa a taxa do restante. O head sampling com taxa fixa decide no início, antes de saber se houve erro, e não consegue priorizar. Ajustar retenção ou janela do Live Search não muda o que é amostrado e desligar o sampling estoura o volume. A decisão tardia é o que habilita a regra por prioridade.",
        "topic": "Head e tail sampling",
        "domain": "Application Instrumentation",
        "options": [
            [
                "Tail sampling, decidindo no fim do trace, já no Agent",
                true
            ],
            [
                "Head sampling com taxa fixa aplicada no início de cada trace",
                false
            ],
            [
                "Retenção curta dos traces combinada com janela do Live Search",
                false
            ],
            [
                "Desligar o sampling e ingerir todos os traces de todos os serviços",
                false
            ]
        ]
    },
    {
        "statement": "A URL do serviço de login da lotérica Prêmio Certo recebe tokens sensíveis na query string e o time viu esses valores aparecendo nos resources das spans web. Qual controle o APM oferece para esse vazamento nos traces?",
        "explanation": "O tracer consegue ofuscar a query string das URLs, inclusive com regexp configurável para o formato do token, mantendo o resource legível sem expor valores. Bloquear a ingestão de spans com query string não é um controle existente. Mascarar o resource inteiro destrói a leitura por endpoint e salvar a query apenas em logs só move o problema de lugar. A ofuscação é o mecanismo pensado para dados sensíveis na URL.",
        "topic": "Obfuscação de query string",
        "domain": "Application Instrumentation",
        "options": [
            [
                "Ofuscar a query string das URLs, com regexp configurável",
                true
            ],
            [
                "Bloquear a ingestão de qualquer span web com query string",
                false
            ],
            [
                "Mascarar o campo resource inteiro de todos os traces",
                false
            ],
            [
                "Salvar a query string apenas nos logs correlacionados",
                false
            ]
        ]
    },
    {
        "statement": "O serviço de recomendação da livraria Sebo Novo já está instrumentado com o OpenTelemetry SDK e o time não quer trocar de SDK, mas o Datadog Agent já roda nos hosts. Qual caminho suportado ingere esses traces no Datadog?",
        "explanation": "O Agent Datadog aceita OTLP quando o receiver é habilitado, então os traces do OpenTelemetry SDK chegam pelo Agent que já existe, sem trocar de SDK. Enviar direto ao intake público contorna o Agent e não é o caminho pedido. Trocar para ddtrace viola a restrição do time e tratar traces como logs perde a semântica de APM. A alternativa suportada seria um OTel Collector com exporter Datadog.",
        "topic": "Ingestão OTLP no Agent",
        "domain": "Application Instrumentation",
        "options": [
            [
                "Habilitar o receiver OTLP no Agent para receber os traces",
                true
            ],
            [
                "Enviar os traces direto ao intake público sem o Agent",
                false
            ],
            [
                "Trocar o SDK por ddtrace mantendo os spans já existentes",
                false
            ],
            [
                "Coletar os traces como logs pelo pipeline de logs do Agent",
                false
            ]
        ]
    },
    {
        "statement": "O time da financeira da montadora Voltz quer achar os métodos que mais consomem CPU na api de simulação de crédito e decidiu ativar o Continuous Profiler no serviço Java que já tem APM. O que habilita o profiler nesse serviço?",
        "explanation": "O Continuous Profiler é ativado no processo da aplicação com DD_PROFILING_ENABLED=true, enviando os profiles pelo Agent já presente. Não existe init por request nem biblioteca com esse nome no Java. A DD_APM_NON_LOCAL_TRAFFIC cuida de conectividade entre contêineres e sampling rules não controlam profiles. Com a env var, flame graphs de CPU e alocações passam a aparecer junto do serviço.",
        "topic": "Continuous Profiler",
        "domain": "Application Instrumentation",
        "options": [
            [
                "DD_PROFILING_ENABLED=true no ambiente da aplicação",
                true
            ],
            [
                "DDContinuousProfiler.init() chamado a cada request",
                false
            ],
            [
                "DD_APM_NON_LOCAL_TRAFFIC=true no host do Agent",
                false
            ],
            [
                "DD_TRACE_SAMPLING_RULES com regra de retenção para CPU",
                false
            ]
        ]
    },
    {
        "statement": "O time da cafeteria em nuvem Grão Vivo quer ver no Trace Explorer apenas os traces do serviço barista-api, sem misturar os demais serviços da plataforma. Qual filtro entrega exatamente esse recorte?",
        "explanation": "O filtro service: restringe a busca aos traces cujo serviço é o valor informado, que é o recorte pedido. O filtro env: seleciona ambiente e não serviço, e resource: e operation: recortam por endpoint e por nome de operação. Nenhum desses equivale a escolher um serviço específico. A chave service é a forma documentada para esse recorte no Trace Explorer.",
        "topic": "Filtro service",
        "domain": "Insight Discovery",
        "options": [
            [
                "service:barista-api como filtro de trace no Explorer",
                true
            ],
            [
                "env:barista-api isolando o ambiente do serviço na busca",
                false
            ],
            [
                "resource:barista-api filtrando pelo endpoint da chamada",
                false
            ],
            [
                "operation:barista-api filtrando pelo nome da operação",
                false
            ]
        ]
    },
    {
        "statement": "Na corretora Meridiano, o time quer no Trace Explorer os traces do ambiente de staging, apenas da operação de checkout, com uma única query correta. Qual das consultas atende os dois critérios?",
        "explanation": "Os dois filtros na mesma query se combinam e devolvem só a operação checkout do ambiente staging. A opção que troca as chaves filtra ambiente inexistente chamado checkout. A sintaxe com sinal de igual não é a linguagem de busca do Trace Explorer e o OR entre os filtros trazeria staging de qualquer operação, ampliando o resultado. A forma com os dois dois-pontos atende exatamente os critérios.",
        "topic": "Filtros env e operation",
        "domain": "Insight Discovery",
        "options": [
            [
                "env:staging operation:checkout em uma única query",
                true
            ],
            [
                "env:checkout operation:staging com as chaves trocadas",
                false
            ],
            [
                "env=staging e operation=checkout com sinal de igual",
                false
            ],
            [
                "env:staging OR operation:checkout ampliando o resultado",
                false
            ]
        ]
    },
    {
        "statement": "O pico de lentidão no checkout do e-commerce ModaCasa deixou traces com erro acima de 200 milissegundos e o time quer listar somente esse conjunto no Trace Explorer. Qual query monta o filtro pedido?",
        "explanation": "A combinação de status:error com duration:>200ms casa apenas os traces com erro e mais lentos que o limite. A opção com duration:<200ms seleciona os rápidos, o oposto do pedido. A chave error:true não existe como filtro de trace e o comparador de igualdade não expressa a condição de acima do limite. A query com as duas condições na mesma busca entrega o recorte.",
        "topic": "Filtros status e duration",
        "domain": "Insight Discovery",
        "options": [
            [
                "status:error duration:>200ms na mesma query",
                true
            ],
            [
                "status:error duration:<200ms na mesma query",
                false
            ],
            [
                "error:true duration:>200ms com a chave do log",
                false
            ],
            [
                "status:error duration=200ms com comparador de igualdade",
                false
            ]
        ]
    },
    {
        "statement": "O time do banco de investimentos Bolsa Verde marcou spans com a tag customizada usuario.nivel e quer filtrar os traces de clientes premium no Trace Explorer. Como essa tag é endereçada na busca?",
        "explanation": "Tags customizadas de span são endereçadas com o prefixo @, então a busca fica @usuario.nivel:premium. Sem o @, o filtro não reconhece o atributo custom e tags: não é chave reservada da busca de traces. O prefixo span. também não existe na sintaxe do Trace Explorer. O @ é a forma documentada de consultar medidas e tags custom.",
        "topic": "Filtro de tag custom",
        "domain": "Insight Discovery",
        "options": [
            [
                "@usuario.nivel:premium na query do Trace Explorer",
                true
            ],
            [
                "usuario.nivel:premium escrito sem o prefixo de atributo",
                false
            ],
            [
                "tags:usuario.nivel premium como chave reservada",
                false
            ],
            [
                "span.usuario.nivel:premium com o prefixo span",
                false
            ]
        ]
    },
    {
        "statement": "Durante um incidente no varejo Prateleira Cheia, o plantonista precisou descobrir rápido qual squad responde pelo serviço precificador, junto do repositório e do canal de contato. O que fornece essas informações no Datadog?",
        "explanation": "O Service Catalog reúne o inventário de serviços com metadata de dono, contatos, repositório e pipelines, cadastrada manualmente ou importada de integrações. O Span Summary mostra comportamento por resource e o Live Search transmite traces chegando agora. Um monitor sobre trace metrics mostra gráficos e alertas, não proprietários de serviço. É o catálogo o lugar documentado para quem responde por cada serviço.",
        "topic": "Service Catalog",
        "domain": "Insight Discovery",
        "options": [
            [
                "O Service Catalog com a metadata cadastrada do serviço",
                true
            ],
            [
                "O Span Summary com a latência por resource do serviço",
                false
            ],
            [
                "O Live Search com as spans do serviço chegando ao vivo",
                false
            ],
            [
                "O monitor de trace metrics com o gráfico de erros do serviço",
                false
            ]
        ]
    },
    {
        "statement": "Antes de abrir trace a trace, o time do Cartório Digital quer a visão agregada do endpoint registrar_escritura com throughput, taxa de erro e latências por percentil. Qual visão do APM entrega esse resumo por resource?",
        "explanation": "O Span Summary agrega por resource as métricas de latência em percentis, throughput e taxa de erro, sem precisar abrir cada trace. O flame graph do profiler mostra CPU e alocações por método, não o comportamento do endpoint. O Live Search transmite o fluxo atual e o Deployment Tracking compara versões de deploy. A agregação por resource é exatamente o papel do Span Summary.",
        "topic": "Span Summary",
        "domain": "Insight Discovery",
        "options": [
            [
                "O Span Summary do serviço, agregado por resource",
                true
            ],
            [
                "O flame graph do profiler do processo em CPU",
                false
            ],
            [
                "O Live Search com o fluxo de traces não indexados",
                false
            ],
            [
                "O Deployment Tracking com a comparação de versões",
                false
            ]
        ]
    },
    {
        "statement": "O time do laboratório Lab Confiance listou consultas para o Trace Explorer revisar e precisa validar quais estão escritas na sintaxe correta de busca de traces. Quais duas consultas são válidas? (Selecione DUAS opções.)",
        "explanation": "A primeira combina três filtros válidos com a sintaxe de dois pontos e a segunda usa operation: com duration: em milissegundos, ambas corretas. A forma em inglês com equals não existe na linguagem de busca e o WHERE com aspas é sintaxe de SQL, não do Trace Explorer. A chave error:true é de outra semântica e não filtra status de trace. As duas corretas seguem o padrão chave:valor aceito.",
        "topic": "Sintaxe de busca de traces",
        "domain": "Insight Discovery",
        "options": [
            [
                "service:api env:production status:error",
                true
            ],
            [
                "operation:web.request duration:>200ms",
                true
            ],
            [
                "service equals api with env production",
                false
            ],
            [
                "WHERE service='api' AND status='error'",
                false
            ],
            [
                "error:true env:production com a chave do log",
                false
            ]
        ]
    },
    {
        "statement": "Depois do pico de falhas no app de energia solar SolLar, o time quer os erros agrupados por causa comum em issues, com contagem de ocorrências e primeiro e último evento, em vez de ler trace por trace. Qual recurso faz esse agrupamento?",
        "explanation": "O Error Tracking agrupa erros de traces em issues por causa comum, com frequência e rastreamento de ocorrências. O Span Summary mostra latência e throughput por resource e o Service Catalog lista serviços e seus donos. O Live Search apenas transmite o fluxo atual de traces com erro. O agrupamento em issues é o papel específico do Error Tracking.",
        "topic": "Error Tracking",
        "domain": "Insight Discovery",
        "options": [
            [
                "O Error Tracking com issues agrupadas por erro",
                true
            ],
            [
                "O Span Summary com o percentil de latência do erro",
                false
            ],
            [
                "O Service Catalog com a lista de donos do serviço",
                false
            ],
            [
                "O Live Search com o stream de traces com erro",
                false
            ]
        ]
    },
    {
        "statement": "O checkout do marketplace Bordado ficou 40% mais lento às 14h e o plantonista já abriu um trace lento típico do período. Qual é o próximo passo que isola o gargalo dentro desse trace?",
        "explanation": "Dentro do trace, a span com maior duração aponta o serviço ou a chamada que consumiu o tempo, e é ali que o gargalo aparece isolado. Aumentar o sampling não explica um trace que já está aberto. Reinstalar o Agent não tem relação com o diagnóstico do trace e comparar o p99 com a semana anterior dá contexto, mas não localiza o gargalo interno. A leitura das spans é o passo seguinte natural.",
        "topic": "Investigação de trace",
        "domain": "Troubleshooting Application using APM",
        "options": [
            [
                "Examinar a span mais longa e o serviço correspondente",
                true
            ],
            [
                "Aumentar a taxa de sampling para capturar mais traces",
                false
            ],
            [
                "Reinstalar o Agent no host do serviço de checkout",
                false
            ],
            [
                "Comparar o p99 do serviço com a semana anterior",
                false
            ]
        ]
    },
    {
        "statement": "O deploy da versão 3.2 do serviço de reservas da companhia aérea Áurea elevou os erros e o time precisa confirmar se o aumento veio dessa versão e seguir os erros agrupados por causa comum. Quais dois recursos ajudam nessa investigação? (Selecione DUAS opções.)",
        "explanation": "O Deployment Tracking compara as métricas da versão 3.2 com a anterior, confirmando se o salto de erros acompanhou o deploy, e o Error Tracking mantém os erros agrupados em issues por causa comum para acompanhar a evolução. Aumentar a retenção não diagnostica a causa e a obfuscação de query string é controle de dado sensível, não investigação. Reduzir a taxa de sampling ainda diminuiria a amostra de erros disponível. Os dois recursos escolhidos cobrem confirmação do deploy e agrupamento das causas.",
        "topic": "Investigação de incidente",
        "domain": "Troubleshooting Application using APM",
        "options": [
            [
                "Deployment Tracking, comparando com a versão anterior",
                true
            ],
            [
                "Error Tracking, com as issues agrupadas por causa comum",
                true
            ],
            [
                "Aumentar a retenção dos traces no serviço de reservas",
                false
            ],
            [
                "Habilitar a obfuscação de query string nas URLs do serviço",
                false
            ],
            [
                "Trocar o head sampling por taxa fixa menor no tracer",
                false
            ]
        ]
    },
    {
        "statement": "Na cooperativa de crédito Crediuno, os dashboards de infraestrutura mostram CPU e memória dentro do normal, mas os associados reclamam de lentidão no fluxo de contratação de empréstimo, que passa por cinco serviços. Qual capacidade do APM atende a essa investigação?",
        "explanation": "O sintoma atravessa cinco serviços, então a investigação precisa de uma visão ponta a ponta, que é justamente o distributed tracing do APM. Ele amarra as spans de todos os serviços em um trace único e mostra onde o tempo é gasto. Dashboards de infraestrutura e métricas por processo olham cada peça isolada e não explicam a lentidão do fluxo completo. Alertas de disponibilidade apenas dizem se o endpoint respondeu, não onde a requisição demorou.",
        "topic": "Propósito do distributed tracing",
        "domain": "APM Fundamentals",
        "options": [
            [
                "Distributed tracing, que segue a requisição pelos serviços e mostra onde o tempo vai",
                true
            ],
            [
                "Dashboards de infraestrutura, que comparam o consumo de CPU e memória por host monitorado",
                false
            ],
            [
                "Métricas por processo, que medem o consumo de cada serviço isoladamente",
                false
            ],
            [
                "Alertas de disponibilidade, que apenas confirmam se cada endpoint respondeu",
                false
            ]
        ]
    },
    {
        "statement": "O time do app de caronas Carona Livre vai instrumentar o backend Python e avalia duas rotas: o tracer oficial da Datadog ou uma biblioteca de tracing comunitária genérica. Qual vantagem o tracer oficial traz para esse cenário?",
        "explanation": "O tracer oficial da linguagem, como o ddtrace em Python, traz instrumentação automática para frameworks e bibliotecas populares, cobrindo requisições web, bancos de dados e filas sem código extra. Ele também é tratado como first-class no produto, com recursos e correções alinhados ao APM. A biblioteca comunitária genérica não recebe esse suporte da Datadog. As demais opções descrevem comportamentos que o tracer oficial não tem, pois ele depende do Agent e propaga o contexto normalmente.",
        "topic": "Tracer oficial contra comunitário",
        "domain": "APM Fundamentals",
        "options": [
            [
                "Integrações automáticas prontas para frameworks populares e suporte first-class",
                true
            ],
            [
                "Dispensa o Datadog Agent, enviando os traces direto da aplicação para a UI",
                false
            ],
            [
                "Substitui as métricas de infraestrutura coletadas dos mesmos hosts do serviço",
                false
            ],
            [
                "Remove a propagação de contexto, já que cada serviço reporta isoladamente ao backend",
                false
            ]
        ]
    },
    {
        "statement": "No delivery Manjericão, o relatório semanal de traces do serviço de pedidos voltou vazio: as consultas sobre a semana passada não retornam mais nada no Trace Explorer. O que rege essa janela de pesquisa?",
        "explanation": "Os traces indexados permanecem pesquisáveis apenas durante a janela de retenção; passada essa janela, a busca não os retorna mais. O sampling decide o que entra na ingestão e não apaga nada depois de indexado. O Live Search cobre o fluxo atual e não explica consultas antigas sumirem. O Agent não guarda histórico por ordem de chegada para envelhecer traces.",
        "topic": "Retenção e janela pesquisável",
        "domain": "APM Fundamentals",
        "options": [
            [
                "A retenção dos traces indexados, que define quanto tempo seguem pesquisáveis",
                true
            ],
            [
                "O head sampling do tracer, que reduz o volume enviado a cada dia da semana",
                false
            ],
            [
                "A janela do Live Search, que limita quantos traces recentes ficam visíveis agora",
                false
            ],
            [
                "O buffer do Agent, que descarta traces antigos por ordem de chegada",
                false
            ]
        ]
    },
    {
        "statement": "Na casa de câmbio CambioCerto, o time abriu no APM o trace de uma cotação e viu spans desenhadas uma dentro da outra, cada intervalo contido no intervalo da anterior. O que essa aninhagem representa?",
        "explanation": "No trace, as spans formam uma hierarquia: a span filha é iniciada durante a execução da span pai, então seu intervalo fica contido no da pai. Essa é a leitura da waterfall do APM. Não é ordem de chegada no Agent, nem agrupamento por env ou por serviço. A aninhagem reflete tempo de execução contido, não metadados de deploy.",
        "topic": "Hierarquia de spans no trace",
        "domain": "APM Fundamentals",
        "options": [
            [
                "A relação pai e filha: a span filha executa dentro do intervalo da span pai",
                true
            ],
            [
                "A ordem de chegada das spans no Agent, da mais antiga para a mais recente",
                false
            ],
            [
                "O agrupamento por ambiente, com um nível desenhado para cada env configurado",
                false
            ],
            [
                "A separação por serviço, com um nível para cada processo instrumentado",
                false
            ]
        ]
    },
    {
        "statement": "O time da rede de churrascarias Braseiro, que roda o app de pedidos em três linguagens, avaliou afirmações sobre a abordagem de APM do Datadog. Quais duas estão corretas? (Selecione DUAS opções.)",
        "explanation": "A primeira correta reflete o modelo do tracer oficial: bibliotecas prontas para as stacks populares em cada linguagem. A segunda é o unified service tagging: env, service e version iguais amarram traces, métricas, logs e profiles. O tracer roda dentro do processo da aplicação, e o suporte first-class é do tracer oficial, não da biblioteca comunitária. Serviços em linguagens diferentes compartilham o mesmo trace sem problema.",
        "topic": "Abordagem Datadog e tracers oficiais",
        "domain": "APM Fundamentals",
        "options": [
            [
                "Os tracers oficiais trazem instrumentação automática para frameworks populares",
                true
            ],
            [
                "Com env, service e version iguais, traces, métricas e logs ficam amarrados",
                true
            ],
            [
                "O tracer oficial roda como um processo separado no host, fora da aplicação",
                false
            ],
            [
                "A biblioteca comunitária de tracing recebe suporte first-class da Datadog",
                false
            ],
            [
                "O APM exige que todos os serviços usem a mesma linguagem para compartilhar traces",
                false
            ]
        ]
    },
    {
        "statement": "Na plataforma de fretes Fretessa, o time desenhou em um quadro o caminho dos traces desde a aplicação até a UI do APM. Qual descrição está correta?",
        "explanation": "No modelo do APM, o tracer vive no processo da aplicação, gera as spans e as entrega ao Datadog Agent próximo, que concentra e encaminha ao backend do Datadog. Nenhuma etapa publica direto na UI. O tracer não fala direto com o backend e o Agent não instrumenta código por conta própria. É essa divisão que permite um único Agent por host atender muitos serviços.",
        "topic": "Arquitetura de tracer e Agent",
        "domain": "APM Fundamentals",
        "options": [
            [
                "O tracer roda na aplicação e envia as spans ao Agent, que as repassa ao backend",
                true
            ],
            [
                "O Agent roda dentro da aplicação e publica as spans direto na UI do APM",
                false
            ],
            [
                "O tracer envia as spans direto ao backend, e o Agent só coleta métricas do host",
                false
            ],
            [
                "O Agent instrumenta o código em execução, e o tracer apenas indexa o que recebe",
                false
            ]
        ]
    },
    {
        "statement": "A API do SaaS de e-commerce VitrineHub é um serviço Node.js com Express, e o time quer adicionar o tracer oficial do Datadog. Qual biblioteca instalar?",
        "explanation": "O tracer oficial do Datadog para Node.js é o dd-trace-js, iniciado no processo da aplicação. ddtrace é o tracer de Python, dd-trace-java é o de Java e dd-trace-go é o de Go, cada um para a própria linguagem. Instalar o tracer de outra linguagem em um serviço Node não gera spans. Todos dependem do Agent para encaminhar os traces ao backend.",
        "topic": "Tracer oficial de Node.js",
        "domain": "Application Instrumentation",
        "options": [
            [
                "dd-trace-js, o tracer oficial do Datadog para Node.js",
                true
            ],
            [
                "ddtrace, o tracer oficial do Datadog para serviços em Python",
                false
            ],
            [
                "dd-trace-java, o tracer oficial do Datadog para Java",
                false
            ],
            [
                "dd-trace-go, o tracer oficial do Datadog para Go",
                false
            ]
        ]
    },
    {
        "statement": "O site da Hospedar, plataforma de reservas de pousadas, roda dezenove serviços em Node, Python e Java na mesma VM de aplicação. Ao planejar a instalação, o que faz sentido para o Datadog Agent?",
        "explanation": "O modelo do Datadog usa um Agent por host, que recebe os traces dos tracers de todos os processos da máquina e os encaminha ao backend. Cada serviço não precisa do próprio Agent. Sem Agent, os tracers não têm para onde entregar as spans. Todas as linguagens com tracer oficial dependem do Agent da mesma forma.",
        "topic": "Agent por host",
        "domain": "Application Instrumentation",
        "options": [
            [
                "Instalar um único Agent no host, recebendo os traces de todos os serviços",
                true
            ],
            [
                "Instalar um Agent por serviço, cada um com porta própria e configuração isolada",
                false
            ],
            [
                "Não instalar Agent, pois os tracers publicam direto no backend do Datadog",
                false
            ],
            [
                "Instalar Agent apenas para o Java, já que as demais linguagens dispensam o Agent",
                false
            ]
        ]
    },
    {
        "statement": "Na plataforma de telemedicina SinaisVitais, spans customizadas do serviço de consultas levam o nome do paciente como tag, e a segurança exige que esse dado não chegue ao backend. Como resolver no caminho da ingestão?",
        "explanation": "O caminho correto é filtrar na borda: o Agent pode ser configurado para substituir ou remover atributos de spans antes de enviá-los ao backend, impedindo a saída do dado sensível. Ocultar a coluna ou restringir o dashboard não impede a ingestão do valor. Exclusão periódica de traces já indexados é reativa e não atende à exigência. A melhor prática continua sendo não colocar dado pessoal em tags, além do filtro.",
        "topic": "Substituição de atributos sensíveis",
        "domain": "Application Instrumentation",
        "options": [
            [
                "Configurar no Agent a substituição ou a remoção do atributo antes do envio",
                true
            ],
            [
                "Criar um dashboard com acesso restrito e ocultar a coluna da tag sensível",
                false
            ],
            [
                "Solicitar à Datadog a exclusão dos traces já indexados a cada semana",
                false
            ],
            [
                "Marcar a tag como sensível na UI para que ela não seja exibida aos analistas",
                false
            ]
        ]
    },
    {
        "statement": "O time do delivery de sorvetes FrioBom revisou afirmações sobre instrumentação de aplicações e segurança dos dados no APM. Quais duas estão corretas? (Selecione DUAS opções.)",
        "explanation": "A primeira correta reflete a oferta por linguagem: dd-trace-js, ddtrace, dd-trace-java e dd-trace-go são tracers oficiais. A segunda descreve o filtro de dados sensíveis configurável no Agent antes da ingestão. A instrumentação dinâmica existe justamente para criar spans em produção sem reimplantar. O tracer roda dentro do processo, e tags customizadas podem acompanhar spans de integrações.",
        "topic": "Instrumentação e segurança dos dados",
        "domain": "Application Instrumentation",
        "options": [
            [
                "Cada linguagem tem um tracer oficial próprio, como dd-trace-js para Node.js",
                true
            ],
            [
                "O Agent pode substituir ou remover atributos sensíveis das spans no envio",
                true
            ],
            [
                "A instrumentação dinâmica exige reimplantar a aplicação com uma nova versão",
                false
            ],
            [
                "O tracer oficial roda fora do processo da aplicação, ao lado do Agent no host",
                false
            ],
            [
                "Tags customizadas não podem ser adicionadas às spans criadas pelas integrações",
                false
            ]
        ]
    },
    {
        "statement": "Na agrotech Fazenda Nuvem, cada engenheiro recém-chegado gasta dias descobrindo quem responde por cada serviço, onde fica o repositório e qual runbook seguir. Qual recurso do APM centraliza essa informação?",
        "explanation": "O Service Catalog é o inventário de serviços com metadata operacional: time responsável, on-call, repositório, documentação e pipelines. É o lugar natural para onboarding e para saber com quem falar. O Service Performance Dashboard mostra sinais de performance, o mapa de dependências mostra o fluxo de chamadas e o Span Summary detalha endpoints. Nenhum deles guarda dono e links como o catálogo.",
        "topic": "Service Catalog no onboarding",
        "domain": "Insight Discovery",
        "options": [
            [
                "O Service Catalog, que reúne donos, repositório e links de cada serviço",
                true
            ],
            [
                "O Service Performance Dashboard, que resume a performance geral do serviço",
                false
            ],
            [
                "O mapa de dependências, que desenha as chamadas entre os serviços",
                false
            ],
            [
                "O Span Summary, que detalha a latência de cada endpoint do serviço",
                false
            ]
        ]
    },
    {
        "statement": "O estaleiro Fundeio adotou o Service Catalog e listou o que esperar do recurso. Quais duas expectativas são atendidas? (Selecione DUAS opções.)",
        "explanation": "O Service Catalog é o inventário com metadata: permite registrar donos e on-call e anexar links de repositório, documentação e pipelines a cada serviço. Ele não calcula alertas nem substitui monitores, que continuam no APM. Traces completos não ficam guardados no catálogo, e ele não bloqueia hosts sem unified tagging. O valor é a governança e o contexto por serviço.",
        "topic": "Metadata do Service Catalog",
        "domain": "Insight Discovery",
        "options": [
            [
                "Registrar o time responsável e as informações de on-call de cada serviço",
                true
            ],
            [
                "Anexar links de repositório, documentação e pipelines aos serviços",
                true
            ],
            [
                "Substituir os monitores de APM por alertas calculados sobre a metadata",
                false
            ],
            [
                "Consultar os traces completos de cada serviço em janela estendida",
                false
            ],
            [
                "Exigir o unified service tagging em todo host antes de qualquer cadastro",
                false
            ]
        ]
    },
    {
        "statement": "No portal Gazeta do Vale, o time quer no Trace Explorer os traces do ambiente de produção de todos os serviços cujo nome começa com api, excluindo os que terminaram com erro. Qual consulta usar?",
        "explanation": "A sintaxe do Trace Explorer usa chave:valor, curinga no valor e os operadores AND e NOT em maiúsculas, exatamente como em service:api-* AND env:prod NOT status:error. A opção com sinais de igual não é a sintaxe de busca do produto. O OR devolveria todo o ambiente de produção, não apenas os serviços api. Sem o curinga, só o serviço chamado api seria considerado.",
        "topic": "Booleanos e curingas na busca",
        "domain": "Insight Discovery",
        "options": [
            [
                "service:api-* AND env:prod NOT status:error",
                true
            ],
            [
                "service = api-* AND env = prod AND NOT status = error",
                false
            ],
            [
                "service:api-* OR env:prod NOT status:error",
                false
            ],
            [
                "env:prod AND service:api NOT status:error",
                false
            ]
        ]
    },
    {
        "statement": "Na gestora Patrimonio, as spans do serviço de saques levam a tag customizada cliente.tier, e o time quer achar os traces de clientes premium que demoraram mais de 3 segundos. Qual consulta usar?",
        "explanation": "Tags customizadas são consultadas com o prefixo @, como em @cliente.tier:premium, e a duração aceita a sintaxe duration:>3s. Sem o @, a chave customizada não é reconhecida na busca. O OR traria também traces rápidos de qualquer cliente premium. Tirar a unidade de tempo deixa a consulta incompleta, e resource_name é outro conceito, não a tag do cenário.",
        "topic": "Tag custom e duração na busca",
        "domain": "Insight Discovery",
        "options": [
            [
                "@cliente.tier:premium AND duration:>3s",
                true
            ],
            [
                "resource_name:premium AND duration:>3s",
                false
            ],
            [
                "@cliente.tier:premium OR duration:>3s",
                false
            ],
            [
                "cliente.tier:premium AND duration:>3",
                false
            ]
        ]
    },
    {
        "statement": "Na VoaBem, agência de passagens online, o time quer isolar no Trace Explorer os traces do serviço reservas referentes ao endpoint POST /reservas. Qual consulta usar?",
        "explanation": "O endpoint específico de um serviço é o resource, consultado pelo filtro resource_name, com aspas quando há espaço no valor. A opção com operation confunde os conceitos: operation é o tipo de operação do instrumento, como uma request web genérica, não o endpoint concreto. Usar env:reservas inventa um ambiente onde o nome é de serviço. O prefixo @ serve para tags customizadas, não para o filtro de resource.",
        "topic": "Filtro resource_name",
        "domain": "Insight Discovery",
        "options": [
            [
                "service:reservas resource_name:\"POST /reservas\"",
                true
            ],
            [
                "service:reservas operation:\"POST /reservas\"",
                false
            ],
            [
                "env:reservas resource_name:POST /reservas",
                false
            ],
            [
                "service:reservas @resource_name:\"POST /reservas\"",
                false
            ]
        ]
    },
    {
        "statement": "No SaaS escolar EscolaAberta, o time quer comparar no Trace Explorer todas as spans cuja operação é django.request dentro do serviço notas, independentemente do endpoint. Qual filtro atende?",
        "explanation": "A operation identifica o tipo de operação do instrumento, e django.request agrupa todas as requests do framework, somando todos os endpoints. Combinar com service:notas restringe ao serviço certo. resource_name:django.request está errado porque o resource é o endpoint concreto. Inverter os valores troca serviço por operação, e o prefixo @ serve para tags customizadas.",
        "topic": "Filtro operation",
        "domain": "Insight Discovery",
        "options": [
            [
                "operation:django.request service:notas",
                true
            ],
            [
                "resource_name:django.request service:notas",
                false
            ],
            [
                "operation:notas service:django.request",
                false
            ],
            [
                "@operation:django.request env:notas",
                false
            ]
        ]
    },
    {
        "statement": "O time do delivery PratoFeito estudou a diferença entre Live Search e Retained Search no APM. Quais duas afirmações estão corretas? (Selecione DUAS opções.)",
        "explanation": "O Live Search inspeciona o fluxo atual em janela curta, sem depender de indexação, ideal para ver traces que acabaram de chegar. O Retained Search consulta os traces indexados com filtros completos pela janela de retenção. O Live não recupera períodos antigos nem além da retenção, e o Retained não mostra nada antes da indexação. Filter tags são outro mecanismo, não um requisito do Live.",
        "topic": "Live Search e Retained Search",
        "domain": "Insight Discovery",
        "options": [
            [
                "O Live Search mostra os traces chegando agora, em janela curta sem indexação",
                true
            ],
            [
                "O Retained Search aplica filtros completos sobre os traces indexados e retidos",
                true
            ],
            [
                "O Live Search consegue consultar qualquer período, inclusive traces fora da retenção",
                false
            ],
            [
                "O Retained Search exibe os traces que acabaram de chegar antes da indexação",
                false
            ],
            [
                "O Live Search exige configurar filter tags para cada serviço monitorado",
                false
            ]
        ]
    },
    {
        "statement": "Na gestora CapitalSereno, a analista acredita que os gráficos de erros do APM são calculados apenas sobre os traces que ainda estão pesquisáveis no momento. O que está correto sobre esses gráficos?",
        "explanation": "Os gráficos de erros e latência do APM usam trace metrics, derivadas de todos os traces ingeridos, e não apenas dos que seguem pesquisáveis. Essas métricas ficam retidas como métricas por um período bem maior que o dos traces indexados. Nem o Live Search nem o Service Catalog recalculam ou agregam histórico de erros. Traces completos expiram da pesquisa junto com a retenção.",
        "topic": "Origem das trace metrics",
        "domain": "Insight Discovery",
        "options": [
            [
                "Vêm das trace metrics, derivadas dos traces ingeridos e retidas por mais tempo",
                true
            ],
            [
                "Vêm do Live Search, que recalcula todo o histórico a cada nova consulta do analista",
                false
            ],
            [
                "Vêm dos traces completos, que permanecem consultáveis após a expiração",
                false
            ],
            [
                "Vêm do Service Catalog, que agrega os erros por serviço no inventário",
                false
            ]
        ]
    },
    {
        "statement": "No estúdio Pixel Alto, o render em nuvem ficou lento e o time abriu o flame graph do Continuous Profiler do serviço. Como identificar o método mais custoso no gráfico?",
        "explanation": "No flame graph, a largura da barra é proporcional ao recurso consumido por aquele método, seja CPU, tempo ou alocações, então o método mais largo é o mais custoso. A profundidade mostra a pilha de chamadas, não o custo. A cor não codifica consumo em uma escala e a altura do empilhamento não conta invocações. É a leitura de largura que guia a otimização.",
        "topic": "Flame graphs do Continuous Profiler",
        "domain": "Insight Discovery",
        "options": [
            [
                "Pela largura da barra, que representa a fatia do recurso consumido pelo método",
                true
            ],
            [
                "Pela profundidade da barra, que indica os métodos mais internos do framework usado",
                false
            ],
            [
                "Pela cor da barra, que codifica o consumo em uma escala de vermelho",
                false
            ],
            [
                "Pela altura do empilhamento, que conta quantas vezes o método foi chamado",
                false
            ]
        ]
    },
    {
        "statement": "O estúdio MechaGames teme que ligar o Continuous Profiler em produção degrade o matchmaking do jogo e cogita ativar só durante incidentes. O que o recurso propõe?",
        "explanation": "O Continuous Profiler é desenhado para ficar ligado continuamente em produção, com overhead baixo, justamente para haver profiles do momento em que o problema ocorreu. Ativar só em incidentes perde essa amostra histórica. Ele complementa o tracing e não substitui as spans de latência. A coleta contínua não exige reimplantar a aplicação a cada profile.",
        "topic": "Continuous Profiler em produção",
        "domain": "Insight Discovery",
        "options": [
            [
                "Rodar sempre em produção, com overhead baixo por desenho do produto",
                true
            ],
            [
                "Rodar apenas em incidentes, desligando o profiler depois do diagnóstico",
                false
            ],
            [
                "Substituir o tracing, dispensando spans para medir a latência do jogo",
                false
            ],
            [
                "Exigir a reimplantação da aplicação a cada nova coleta de profiles",
                false
            ]
        ]
    },
    {
        "statement": "No app de entregas EntregaBoa, a latência do serviço de roteamento subiu depois que a versão 4.2 entrou no ar, e o time quer comparar 4.1 e 4.2 antes de decidir o rollback. Qual recurso faz essa comparação?",
        "explanation": "O Deployment Tracking usa a tag version para segmentar requests, erros e latência por versão implantada, permitindo comparar 4.1 e 4.2 do mesmo serviço. O Service Catalog guarda metadata descritiva e não versiona deploys. O Span Summary agrega por endpoint e não separa versões. O mapa de dependências mostra o fluxo de chamadas, não a saúde por versão.",
        "topic": "Deployment Tracking por version",
        "domain": "Insight Discovery",
        "options": [
            [
                "O Deployment Tracking, que segmenta a performance por version do serviço",
                true
            ],
            [
                "O Service Catalog, que versiona a metadata de cada deploy registrado",
                false
            ],
            [
                "O Span Summary, que compara os endpoints das duas versões do serviço",
                false
            ],
            [
                "O mapa de dependências, que destaca o serviço da nova versão em outra cor",
                false
            ]
        ]
    },
    {
        "statement": "Na operadora virtual ConectaTudo, os erros do serviço de recarga se repetem e o time quer tratá-los como itens de trabalho, com estado e notificação, em vez de caçar trace por trace. Qual recurso atende?",
        "explanation": "O Error Tracking agrupa ocorrências de erro semelhantes em issues, com estado, notificações e histórico, funcionando como fila de trabalho. O Span Summary mostra erros por endpoint, mas não gerencia itens. Um ticket por linha de log multiplicaria itens repetidos sem agrupamento. O catálogo registra donos de serviços, não de erros.",
        "topic": "Error Tracking com issues",
        "domain": "Insight Discovery",
        "options": [
            [
                "O Error Tracking, que agrupa erros em issues com estado e notificações",
                true
            ],
            [
                "O Span Summary, que lista os endpoints com mais erros da semana",
                false
            ],
            [
                "O monitor de logs, que abre um ticket por linha de erro encontrada",
                false
            ],
            [
                "O Service Catalog, que registra o dono responsável por cada erro aberto",
                false
            ]
        ]
    },
    {
        "statement": "No crédito imobiliário da CasaFinancia, o serviço simulacao tem 40 endpoints e o time quer descobrir qual deles tem o pior p95 sem abrir trace por trace. Qual visão dá essa resposta direta?",
        "explanation": "O Span Summary agrega por resource, ou seja, por endpoint, com latência e erros, permitindo ordenar e achar o pior p95 do serviço simulacao. O Service Performance Dashboard resume o serviço como um todo, sem o recorte por endpoint. O Live Search mostra traces individuais do momento. O mapa de dependências compara serviços, não endpoints do mesmo serviço.",
        "topic": "Span Summary por endpoint",
        "domain": "Insight Discovery",
        "options": [
            [
                "O Span Summary, que agrega latência e erros por resource do serviço",
                true
            ],
            [
                "O Service Performance Dashboard, que resume o serviço sem detalhar cada endpoint",
                false
            ],
            [
                "O Live Search, que mostra os traces lentos que estão chegando agora",
                false
            ],
            [
                "O mapa de dependências, que aponta o serviço mais lento da malha de chamadas",
                false
            ]
        ]
    },
    {
        "statement": "O marketplace QueroDeTudo quer uma página única para acompanhar throughput, taxa de erros e latência do serviço de checkout, incluindo o comportamento dos serviços que ele chama. Qual visão do APM atende?",
        "explanation": "O Service Performance Dashboard consolida os sinais do serviço, como volume de requests, erros e latência, junto do comportamento dos subserviços chamados. O Span Summary detalha um endpoint, o Service Catalog é inventário e o Deployment Tracking recorta por versão. Para a página única de performance, o dashboard do serviço é a visão certa.",
        "topic": "Service Performance Dashboards",
        "domain": "Insight Discovery",
        "options": [
            [
                "O Service Performance Dashboard, que reúne requests, erros e latência do serviço",
                true
            ],
            [
                "O Span Summary, que detalha um único endpoint do serviço escolhido",
                false
            ],
            [
                "O Service Catalog, que lista a metadata cadastrada de cada serviço",
                false
            ],
            [
                "O Deployment Tracking, que compara as métricas entre as versões implantadas do serviço",
                false
            ]
        ]
    },
    {
        "statement": "No app de mobilidade Mobiliza, o novo arquiteto quer entender quem chama quem entre os 15 serviços de backend, descobrindo as relações reais observadas em produção. O que monta esse desenho?",
        "explanation": "O mapa de dependências do APM desenha o fluxo entre serviços a partir das chamadas efetivamente observadas nos traces, servindo para entender a topologia real. O Service Catalog pode registrar relações, mas depende de cadastro manual e não é a fonte observada. O Host Map liga hosts por infraestrutura, não serviços por chamadas. Ordenar por volume não revela quem chama quem.",
        "topic": "Mapa de dependências",
        "domain": "Insight Discovery",
        "options": [
            [
                "O mapa de dependências do APM, montado a partir das chamadas vistas nos traces",
                true
            ],
            [
                "O Service Catalog, com as relações cadastradas manualmente pelos times",
                false
            ],
            [
                "O Infrastructure Host Map, que liga os hosts por rede, região e namespace",
                false
            ],
            [
                "O Service Performance Dashboard, que ordena os serviços por volume de requisições",
                false
            ]
        ]
    },
    {
        "statement": "Na distribuidora PaoNosso, um incidente em andamento afeta o serviço de pedidos e os traces do horário ainda não aparecem na busca indexada. Como inspecioná-los imediatamente?",
        "explanation": "Durante o incidente, o Live Search permite ver os traces que estão chegando na hora, sem esperar a indexação do Retained Search. Esperar a indexação atrasa a investigação exatamente quando o tempo é crítico. Aumentar a retenção não acelera a indexação do presente e o Deployment Tracking não reprocessa traces. O Live é a ferramenta do momento.",
        "topic": "Live Search em incidente",
        "domain": "Troubleshooting Application using APM",
        "options": [
            [
                "Usar o Live Search para inspecionar os traces chegando, sem esperar indexação",
                true
            ],
            [
                "Aguardar a indexação completa e repetir a mesma consulta no Retained Search",
                false
            ],
            [
                "Aumentar a retenção dos traces para cobrir a janela do incidente atual",
                false
            ],
            [
                "Reprocessar os traces do incidente usando o Deployment Tracking da versão atual",
                false
            ]
        ]
    },
    {
        "statement": "Na plataforma de leilões Arremate, o time quer um alerta quando aparecerem traces com erro do serviço lances carregando a tag customizada @lance.automatico:true. Qual monitor atende?",
        "explanation": "O trace analytics monitor roda uma consulta sobre os traces indexados e dispara quando aparecem traces que a satisfazem, incluindo a tag customizada @lance.automatico. Um metric monitor sobre trace metrics acompanha taxas agregadas por serviço, mas a tag customizada não vira trace metric. A mesma consulta não serve para monitor de logs, que é outro produto. O monitor de SLO avalia uma meta de disponibilidade, não uma condição por trace.",
        "topic": "Trace analytics monitor",
        "domain": "Troubleshooting Application using APM",
        "options": [
            [
                "Um trace analytics monitor com a consulta sobre os traces indexados",
                true
            ],
            [
                "Um metric monitor sobre a trace metric de erros agregada por serviço",
                false
            ],
            [
                "Um monitor de logs com a mesma consulta aplicada às linhas da aplicação",
                false
            ],
            [
                "Um monitor de SLO com meta de disponibilidade calculada para o endpoint",
                false
            ]
        ]
    },
    {
        "statement": "No MeteoPress, os alertas de latência p95 com limite fixo disparam falsos toda vez que uma tempestade aumenta o tráfego, e o time quer detectar desvios do padrão esperado da latência. Qual configuração atende?",
        "explanation": "Metric monitors sobre trace metrics suportam funções como anomaly detection, que compara o valor com o padrão histórico e alerta em desvio, em vez de um limite fixo. É o ajuste certo para picos legítimos de tráfego. O trace analytics monitor avaliaria traces individuais contra um limite e repetiria o problema. Monitores de infraestrutura e processos olham o host, não a latência das requisições.",
        "topic": "Metric monitor com anomaly",
        "domain": "Troubleshooting Application using APM",
        "options": [
            [
                "Um metric monitor com anomaly detection sobre a trace metric de latência",
                true
            ],
            [
                "Um trace analytics monitor com consulta de duração acima do limite",
                false
            ],
            [
                "Um monitor de infraestrutura sobre a CPU e a memória do host da aplicação",
                false
            ],
            [
                "Um monitor de processos com foco no tempo de CPU do processo principal",
                false
            ]
        ]
    },
    {
        "statement": "O time da gestão de frotas FrotaViva revisou afirmações sobre monitores e alertas no APM. Quais duas estão corretas? (Selecione DUAS opções.)",
        "explanation": "O trace analytics monitor roda sobre traces indexados, não sobre o fluxo do Live Search. Metric monitors sobre trace metrics trazem funções avançadas como anomaly, forecast e outlier para detectar padrões. Os filtros de env e service fazem parte normal da consulta dos monitores. SLO e trace analytics se complementam, cada um com seu papel no alerta.",
        "topic": "Monitores e alertas do APM",
        "domain": "Troubleshooting Application using APM",
        "options": [
            [
                "O trace analytics monitor avalia uma consulta sobre os traces já indexados",
                true
            ],
            [
                "Metric monitors sobre trace metrics suportam anomaly, forecast e outlier",
                true
            ],
            [
                "O trace analytics monitor dispara a partir dos traces ainda no Live Search",
                false
            ],
            [
                "Monitores de APM ignoram os filtros de env e service definidos na consulta",
                false
            ],
            [
                "Os alertas de SLO substituem os monitores de trace analytics em todos os casos",
                false
            ]
        ]
    },
    {
        "statement": "No monitoramento patrimonial VigiaTech, um alerta apontou erros no serviço centrais entre 14h e 14h20, e o plantonista precisa achar as requisições afetadas no APM. Qual é o primeiro passo direto?",
        "explanation": "O caminho direto é buscar no Trace Explorer com service:centrais, status:error e a janela de 14h a 14h20, listando as requisições com erro do incidente. Consultar donos ou comparar versões pode vir depois, como contexto. O profiler mostra consumo de recurso por método e não lista as requisições com erro. Com os traces em mãos, a análise segue span a span.",
        "topic": "Busca de traces em incidente",
        "domain": "Troubleshooting Application using APM",
        "options": [
            [
                "Filtrar o Trace Explorer por service, status:error e a janela do incidente",
                true
            ],
            [
                "Abrir o Service Catalog e consultar os donos cadastrados do serviço",
                false
            ],
            [
                "Comparar as versões no Deployment Tracking antes de qualquer busca",
                false
            ],
            [
                "Gerar um flame graph do Continuous Profiler e localizar o método mais lento",
                false
            ]
        ]
    },
    {
        "statement": "Na Caravela Streaming, o plano de observabilidade lista quatro serviços que receberão tracing: um em Java, um em Go, um em Node.js e um protótipo novo em Rust. O time quer contratar treinamento apenas para o serviço que não conta com biblioteca oficial de tracing do Datadog. Qual é esse serviço?",
        "explanation": "O Datadog mantém bibliotecas oficiais de tracing para Java, Go e Node.js, além de Python, .NET, PHP e Ruby, então três dos serviços do plano estão cobertos sem esforço extra. Em Rust não há tracer oficial com instrumentação automática como nas outras: o suporte oficial é um crate construído sobre OpenTelemetry, que exige instrumentar na mão. Os distratores invertem essa realidade ao alegar descontinuação do tracer Java, substituição do tracer Go ou caráter limitado do dd-trace-js, que é a biblioteca oficial de Node.js.",
        "topic": "Linguagens com tracer oficial",
        "domain": "APM Fundamentals",
        "options": [
            [
                "O protótipo em Rust, sem tracer oficial com instrumentação automática: o caminho é o crate oficial sobre OpenTelemetry.",
                true
            ],
            [
                "O serviço em Java, que só pode ser instrumentado com ferramentas da comunidade desde que o dd-trace-java foi descontinuado.",
                false
            ],
            [
                "O serviço em Go, cujo tracer oficial foi substituído por um projeto mantido apenas pela comunidade de usuários.",
                false
            ],
            [
                "O serviço em Node.js, que exige um SDK da comunidade porque o dd-trace-js cobre só uma lista fechada de frameworks.",
                false
            ]
        ]
    },
    {
        "statement": "Na Guará Logística, a diretoria perguntou por que o time escolheu o APM dentro da mesma plataforma que já entrega métricas de infraestrutura e gerenciamento de logs, em vez de contratar uma ferramenta de tracing isolada. Qual argumento sustenta a escolha?",
        "explanation": "O valor da escolha está na telemetria unificada: o mesmo conjunto de tags env, service e version marca traces, métricas, logs e profiles, e a investigação atravessa os sinais sem trocar de ferramenta. A ferramenta isolada perderia essa correlação nativa e criaria mais um silo para o plantonista consultar durante o incidente. As demais opções descrevem justamente o contrário do desenho do produto: separação por login, restrição a métricas de host ou eliminação da biblioteca de tracing.",
        "topic": "Telemetria unificada no Datadog",
        "domain": "APM Fundamentals",
        "options": [
            [
                "As tags env, service e version amarram traces, métricas e logs, permitindo saltar de um sinal ao outro na mesma investigação.",
                true
            ],
            [
                "A ferramenta isolada cobre o tracing em mais profundidade, e a plataforma única fica restrita a métricas de host quando o assunto é código.",
                false
            ],
            [
                "Cada tipo de telemetria fica em um produto separado com login próprio, o que impede um time de acessar os sinais de outro time.",
                false
            ],
            [
                "A plataforma única elimina a biblioteca de tracing, porque o Agent extrai os spans diretamente do binário das aplicações em execução.",
                false
            ]
        ]
    },
    {
        "statement": "Na Araguaia Mineração, o pipeline de telemetria já usa OpenTelemetry Collectors como camada intermediária entre as aplicações e os backends, e o time quer enviar os traces ao Datadog mantendo essa arquitetura de pé. Qual caminho atende ao requisito?",
        "explanation": "O requisito de manter o pipeline é atendido com o exporter do Datadog no OTel Collector, caminho oficial para quem já centraliza telemetria em Collectors. O Collector assume a entrega ao Datadog e as aplicações continuam falando OTLP como hoje. A porta 8126 pertence ao Agent e recebe o tracer, não o inverso, e o Agent também aceita OTLP com o receiver habilitado, o que derruba a justificativa do último distrator. Substituir todos os Collectors resolve, mas viola o requisito de manter a arquitetura.",
        "topic": "OTel Collector com exporter Datadog",
        "domain": "APM Fundamentals",
        "options": [
            [
                "Configurar no Collector o exporter do Datadog, que recebe os traces do pipeline e os encamina à plataforma do Datadog.",
                true
            ],
            [
                "Substituir o Collector pelo Datadog Agent em todos os clusters, porque o exporter do Datadog aceita apenas métricas e não traces.",
                false
            ],
            [
                "Apontar o exporter do Collector direto para a porta 8126 do tracer das aplicações, que reencaminha os dados ao backend do Datadog.",
                false
            ],
            [
                "Desativar a camada de Collectors e fazer cada aplicação enviar OTLP ao Datadog, já que o Agent não aceita esse protocolo em nenhuma configuração.",
                false
            ]
        ]
    },
    {
        "statement": "Na Mandacaru Saúde, a auditoria interna tentou reabrir traces individuais de uma investigação realizada há vários meses e a consulta não devolve nada, embora os gráficos de latência daquele período continuem de pé. Como explicar o resultado?",
        "explanation": "Retenção e ingestão são alavancas diferentes: passado o período de retenção, o trace indexado deixa de ser pesquisável no Trace Explorer e nenhuma consulta o traz de volta. As trace metrics, porém, são retidas como métricas por bem mais tempo, e é por isso que os gráficos de latência do período permanecem de pé. O Live Search cobre apenas a janela curta dos traces chegando agora, o Agent não guarda buffer histórico local e o Explorer não oculta traces por idade nem por status de erro.",
        "topic": "Fim da janela de retenção de traces",
        "domain": "APM Fundamentals",
        "options": [
            [
                "Os traces indexados saíram da janela de retenção e deixam de ser pesquisáveis, enquanto as trace metrics seguem disponíveis por muito mais tempo.",
                true
            ],
            [
                "Os traces antigos foram marcados com erro de auditoria pela ferramenta, e o Trace Explorer oculta automaticamente esse tipo de status depois de 30 dias de indexação.",
                false
            ],
            [
                "A auditoria precisa habilitar o Live Search, único modo de consulta que alcança traces anteriores ao mês corrente no Datadog.",
                false
            ],
            [
                "Os gráficos antigos vêm dos logs do serviço, e os traces sumiram porque o Agent limpa o buffer local a cada reinício do host.",
                false
            ]
        ]
    },
    {
        "statement": "No Mirante Notícias, o gateway e o serviço de assinaturas já emitem traces, mas o serviço intermediário de recomendação ainda não foi instrumentado. O que o time observa nos traces que atravessam os três serviços?",
        "explanation": "O tracing distribuído depende da propagação de contexto em cada salto: o serviço sem tracer não repassa os identificadores do trace, e a cadeia aparece no Datadog partida em segmentos separados, sem a visão contínua da requisição. O backend não reconstrói o que não recebeu, o Agent não sintetiza spans de processos sem instrumentação e nada leva ao descarte do trace inteiro. A saída é instrumentar o serviço de recomendação para fechar a lacuna.",
        "topic": "Cobertura parcial de instrumentação",
        "domain": "APM Fundamentals",
        "options": [
            [
                "O trace chega partido em pedaços desconectados, porque o salto sem tracer não propaga o contexto adiante.",
                true
            ],
            [
                "O Datadog reconstrói a hierarquia completa inferindo a chamada perdida a partir das métricas de rede coletadas entre os hosts.",
                false
            ],
            [
                "O trace inteiro é descartado no backend, porque a ausência de um serviço invalida a árvore completa de spans.",
                false
            ],
            [
                "O trace chega completo, porque o Agent consulta o serviço de recomendação e sintetiza os spans que faltam na hora do ingest.",
                false
            ]
        ]
    },
    {
        "statement": "Na Canoa Agência Digital, o time de plataforma defendeu a adoção do APM em reunião com tech leads que hoje dependem só de logs para diagnosticar problemas. Quais DUAS afirmações sustentam a proposta? (Selecione DUAS opções.)",
        "explanation": "As duas afirmações marcadas descrevem o racional do APM: a visão encadeada da requisição com o tempo e o erro de cada etapa, e as estatísticas agregadas que estabelecem a linha de base de cada operação. O tracer não gera logs, ele os correlaciona quando o time injeta o trace id na saída de log. O APM não substitui o gerenciamento de logs nem a monitoração de host, e um trace só fica completo quando todos os saltos da cadeia propagam o contexto.",
        "topic": "Racional do APM contra diagnóstico por logs",
        "domain": "APM Fundamentals",
        "options": [
            [
                "O trace mostra a sequência de chamadas de uma requisição, apontando em qual etapa o tempo ou o erro se concentrou.",
                true
            ],
            [
                "As estatísticas por serviço e por endpoint permitem comparar o comportamento atual de cada operação com sua faixa normal.",
                true
            ],
            [
                "Com o APM ativado, o tracer passa a gerar logs automáticos em todos os níveis de severidade para cada requisição recebida.",
                false
            ],
            [
                "O APM substitui o gerenciamento de logs e a monitoração de host, o que reduz a fatura total de observabilidade da agência.",
                false
            ],
            [
                "Cada requisição vira um trace completo mesmo quando apenas o primeiro serviço da cadeia de chamadas está instrumentado.",
                false
            ]
        ]
    },
    {
        "statement": "Na Baluarte Fintech, o serviço de pagamentos tem instrumentação automática cobrindo web e banco, mas o time quer que a etapa de análise antifraude, uma função interna própria, apareça como span em todos os traces futuros, versionada junto com o código. O que fazer?",
        "explanation": "Um span de negócio que precisa existir em todos os traces futuros e evoluir com o código nasce da instrumentação manual, com o decorator ou com início e fim explícitos em volta da função. A Dynamic Instrumentation é ferramenta de investigação pontual em produção, útil quando não se pode reimplantar, e não versiona spans no repositório. Aumentar a amostragem muda o volume de traces enviados sem criar spans novos, e o Service Catalog é inventário de serviços, não gera telemetria.",
        "topic": "Span manual de função de negócio",
        "domain": "Application Instrumentation",
        "options": [
            [
                "Criar o span com a API do tracer em volta da função, decorando-a ou iniciando e finalizando o span no próprio código.",
                true
            ],
            [
                "Habilitar a Dynamic Instrumentation nessa função, que cria spans permanentes gravados na configuração do serviço e herdados pelos deploys seguintes.",
                false
            ],
            [
                "Aumentar a taxa de amostragem head no tracer, para que a função antifraude passe a ser capturada com spans dedicados.",
                false
            ],
            [
                "Cadastrar a função no Service Catalog como operação de negócio, para que o Datadog passe a gerar o span correspondente.",
                false
            ]
        ]
    },
    {
        "statement": "No Sereno Hotelaria, o time revisou o desenho do APM antes da implantação e listou afirmações sobre a biblioteca de tracing e o Datadog Agent. Quais DUAS estão corretas? (Selecione DUAS opções.)",
        "explanation": "O desenho oficial separa os papéis: a biblioteca roda no processo da aplicação e entrega os traces ao Agent, tipicamente na porta 8126 TCP, e o Agent os encaminha ao Datadog. Quando aplicação e Agent vivem em contêineres distintos, o Agent só aceita esse tráfego com DD_APM_NON_LOCAL_TRAFFIC=true. Não há injeção de tracer por reescrita universal de bytecode, a porta 8126 é do Agent e não do tracer, e o envio direto da aplicação ao backend não é o fluxo do tracer oficial.",
        "topic": "Relação entre tracer e Agent em contêineres",
        "domain": "Application Instrumentation",
        "options": [
            [
                "O tracer roda dentro do processo da aplicação e envia os traces ao Agent local, que os encaminha ao Datadog.",
                true
            ],
            [
                "Com a aplicação em um contêiner e o Agent em outro, o Agent precisa aceitar tráfego não local com DD_APM_NON_LOCAL_TRAFFIC=true.",
                true
            ],
            [
                "O Agent injeta o tracer nas aplicações por reescrita de bytecode em qualquer linguagem, sem necessidade de biblioteca no processo.",
                false
            ],
            [
                "O tracer escuta conexões na porta 8126 e o Agent abre a conexão para puxar os spans produzidos pela aplicação.",
                false
            ],
            [
                "O tracer envia os traces direto ao backend do Datadog por HTTPS, e o Agent cuida apenas das métricas e dos logs do host.",
                false
            ]
        ]
    },
    {
        "statement": "Na Coruja Previdência, o Service Catalog lista os serviços da organização, mas as entradas aparecem sem dono, sem repositório e sem contatos de plantão, e o objetivo é que os metadados sejam mantidos pelos próprios squads. Como popular o catálogo?",
        "explanation": "O Service Catalog se popula com um arquivo de metadados versionado no repositório de cada serviço, enviado por API ou pela integração com o GitHub, o que dá aos squads a posse da informação. O suporte não faz cadastro manual em nome dos times, o nome do serviço não carrega convenção de dono e o catálogo justamente aceita metadados como links, contatos e responsáveis. O dashboard até exibe a informação, mas fora do inventário central que o catálogo representa.",
        "topic": "Metadados do Service Catalog",
        "domain": "Insight Discovery",
        "options": [
            [
                "Cada squad versiona um arquivo de metadados do serviço no repositório e o envia ao Service Catalog por API ou pela integração com o GitHub.",
                true
            ],
            [
                "Solicitar ao suporte do Datadog a abertura de um ticket para cadastro manual dos donos, repositórios e contatos de cada serviço listado.",
                false
            ],
            [
                "Renomear todos os serviços com o padrão squad-servico, para que o catálogo derive dono e repositório a partir do próprio nome do serviço.",
                false
            ],
            [
                "Criar um dashboard por serviço com os contatos do plantão e o link do repositório, porque o Service Catalog não aceita metadados customizados.",
                false
            ]
        ]
    },
    {
        "statement": "Na Manga Foods, o comitê de arquitetura quer justificar o investimento no Service Catalog e listou casos de uso reais do recurso. Quais DUAS descrevem corretamente o que o catálogo entrega? (Selecione DUAS opções.)",
        "explanation": "O catálogo entrega o inventário central com metadados de posse e links, além de visões de pipelines e deploys por serviço mostrando o que cada um roda. Flame graphs pertencem ao Continuous Profiler, amostragem se configura no tracer ou no Agent e o catálogo não bloqueia releases. As duas corretas cobrem os casos que o comitê precisa citar: encontrabilidade dos serviços e rastreio do que está deployado.",
        "topic": "Casos de uso do Service Catalog",
        "domain": "Insight Discovery",
        "options": [
            [
                "Inventário central dos serviços da organização com donos, contatos e links de repositório e documentação.",
                true
            ],
            [
                "Pipelines e eventos de deploy por serviço, amarrados às versões que cada serviço está rodando no momento.",
                true
            ],
            [
                "Gráficos de chama de CPU por serviço, gerados a partir dos profiles contínuos de cada processo em produção.",
                false
            ],
            [
                "Definição da taxa de amostragem de traces de cada serviço, aplicada diretamente no tracer pela interface do catálogo.",
                false
            ],
            [
                "Aprovação automática de releases, bloqueando deploys de serviços que estejam com os metadados incompletos.",
                false
            ]
        ]
    },
    {
        "statement": "No Urso Polar Frios, todo plantão começa abrindo o Trace Explorer e refazendo na mão a mesma consulta: traces com erro do serviço de pedidos no ambiente de produção. O time quer reabrir essa consulta pronta em um clique a cada turno. Qual recurso usar?",
        "explanation": "A visão salva existe justamente para consultas recorrentes: ela armazena filtros e período e reaparece pronta para o time que entra de plantão. O notebook documenta investigações, mas não agenda reexecução nem restaura filtros do Explorer. O monitor de trace analytics alerta sobre condições em traces indexados, não congela consultas na tela, e o CSV exporta resultados, não a definição da busca.",
        "topic": "Visões salvas do Trace Explorer",
        "domain": "Insight Discovery",
        "options": [
            [
                "Uma visão salva do Trace Explorer, que guarda os filtros da consulta para reabrir sempre que o plantão começar.",
                true
            ],
            [
                "Um notebook semanal com a consulta fixa, que reexecuta a busca automaticamente a cada início de turno e avisa o plantonista.",
                false
            ],
            [
                "Um monitor de trace analytics com a consulta do turno, que mantém os filtros travados na tela do Trace Explorer durante o plantão.",
                false
            ],
            [
                "A exportação da consulta em um arquivo CSV, recarregado no início de cada turno para restaurar os filtros do explorer.",
                false
            ]
        ]
    },
    {
        "statement": "Na Tarumã Bebidas, o deploy de ontem adicionou a tag customizada canal_venda aos spans do serviço de faturamento, e o time quer conferir a tag nos traces agora, sem esperar que ela apareça nos filtros das visualizações indexadas. O que usar?",
        "explanation": "O Live Search acompanha os traces que chegam sem passar pela indexação, então a tag canal_venda já pode ser consultada no momento em que os traces do novo deploy aparecem. O Retained Search cobre traces indexados e não tem reindexação sob demanda de facets, o monitor avalia condições em vez de publicar tags em filtros e o Span Summary agrega estatísticas por resource, sem catalogar as tags da operação. É o caminho mais curto entre o deploy e a conferência visual da tag.",
        "topic": "Live Search para tag recém adicionada",
        "domain": "Insight Discovery",
        "options": [
            [
                "O Live Search, que mostra os traces chegando e permite consultar a tag nova de imediato, sem depender de indexação.",
                true
            ],
            [
                "O Retained Search com reindexação forçada, que reconstrói os facets de todas as tags enviadas pelo serviço nas últimas 24 horas.",
                false
            ],
            [
                "Um monitor de trace analytics sobre a tag, que a expõe no Trace Explorer alguns minutos depois do primeiro uso em produção.",
                false
            ],
            [
                "O Span Summary do endpoint de faturamento, que passa a listar todas as tags enviadas pelos spans da operação após o deploy.",
                false
            ]
        ]
    },
    {
        "statement": "Na Siderúrgica Pampa, o time acabou de ativar o APM no serviço de laminação e quer saber quais métricas passam a existir automaticamente a partir dos spans ingeridos, sem nenhum trabalho extra de instrumentação ou de check. O que responder?",
        "explanation": "Com o APM ativo, os spans ingeridos geram trace metrics de requisições, erros e latência por serviço e por resource, disponíveis como métricas sem check nenhum e retidas por bem mais tempo que os traces. Não é preciso instalar integração custom nem configurar endpoint por endpoint. Métricas de processo como CPU e memória vêm do Agent e do profiler, não do tracer, e a resposta mínima dos contadores ignora o que o Datadog agrega por padrão.",
        "topic": "Trace metrics automáticas",
        "domain": "Insight Discovery",
        "options": [
            [
                "Métricas de requisições, erros e latência por serviço e por resource, derivadas dos spans e retidas como métricas.",
                true
            ],
            [
                "Apenas contadores de spans por minuto e por serviço, porque as métricas de erro e de latência exigem um check customizado instalado no Agent.",
                false
            ],
            [
                "Nenhuma métrica automática, já que o time precisaria configurar uma integração de métricas custom para cada endpoint do serviço.",
                false
            ],
            [
                "Métricas de CPU e de memória do processo, extraídas pelo tracer e enviadas junto com os spans de cada requisição.",
                false
            ]
        ]
    },
    {
        "statement": "No Alumínio Norte, o endpoint de cotação pressiona a memória do serviço e o time teme ligar o Continuous Profiler em produção por causa do custo. Qual argumento técnico defende a ativação?",
        "explanation": "O desenho do Continuous Profiler é ser sempre ativo em produção com overhead baixo, sem sessão de diagnóstico nem reimplantação para coletar. Para o sintoma de memória, os flame graphs de alocação mostram quais métodos pressionam o heap, exatamente o que o time precisa investigar. Ele não substitui os spans do APM, complementa com o nível de método, e não depende de retenção de traces, porque profiles são uma telemetria própria.",
        "topic": "Overhead do Continuous Profiler",
        "domain": "Insight Discovery",
        "options": [
            [
                "O profiler roda sempre ativo com overhead baixo e entrega flame graphs de alocação que mostram os métodos que mais alocam.",
                true
            ],
            [
                "O profiler só pode ser ativado em staging, e os profiles de produção dependem de uma exportação manual aprovada pelo time de segurança.",
                false
            ],
            [
                "O profiler exige reimplantar o serviço a cada coleta, porque os profiles são gerados em um modo diagnóstico de execução única.",
                false
            ],
            [
                "O profiler substitui os spans do APM no serviço, e os flame graphs de memória dependem de traces totalmente retidos no Datadog.",
                false
            ]
        ]
    },
    {
        "statement": "Na Cedro Madeiras, o time libera uma nova versão do serviço de orçamentos toda semana e quer enxergar, na rotina, o efeito de cada release sobre a latência e os erros, sem montar consultas manuais a cada deploy. Qual recurso apresenta essa leitura?",
        "explanation": "O Deployment Tracking organiza as métricas do serviço por versão, transformando cada release em um marco comparável de desempenho sem nenhuma consulta manual. O Service Map mostra dependências entre serviços, não versões por aresta, e o Span Summary agrega por endpoint, sem separar releases. O Live Search cobre a janela curta dos traces chegando e não separa versões. É a leitura por release que o time procura na rotina de entregas semanais.",
        "topic": "Acompanhamento de releases no Deployment Tracking",
        "domain": "Insight Discovery",
        "options": [
            [
                "O Deployment Tracking, que reúne as métricas do serviço por versão e mostra o desempenho de cada release liberada.",
                true
            ],
            [
                "O Service Map, que exibe o tráfego entre os serviços e destaca qual versão consome mais banda em cada aresta do mapa.",
                false
            ],
            [
                "O Span Summary, que agrega as requisições da semana por endpoint e lista as versões que passaram por cada operação.",
                false
            ],
            [
                "O Live Search, que mantém os traces de todas as releases na mesma janela para comparação imediata entre versões.",
                false
            ]
        ]
    },
    {
        "statement": "No Girassol Mercado, o app de compras começou a falhar em produção e o time quer ver a exceção exata com o stack trace e a tendência do problema ao longo do dia, sem peneirar logs de várias instâncias. O que examinar?",
        "explanation": "A issue do Error Tracking entrega o pedido: erros agrupados por causa comum, com o stack trace do evento representativo e a série temporal do grupo ao longo do dia. O Span Summary agrega estatísticas de duração e erro por resource, sem curadoria de stack trace, e o profiler mostra consumo de CPU e alocação, não exceções. A visão salva repete uma consulta no Explorer, não busca logs e não adiciona o agrupamento por causa.",
        "topic": "Detalhe de issue no Error Tracking",
        "domain": "Insight Discovery",
        "options": [
            [
                "A issue do Error Tracking, que agrupa os erros por causa comum e exibe stack trace e evolução do grupo.",
                true
            ],
            [
                "O Span Summary do endpoint afetado, que lista os stack traces de todos os erros da operação com a contagem por hora do dia.",
                false
            ],
            [
                "O flame graph do Continuous Profiler, que destaca em vermelho os métodos que lançaram exceções naquele período.",
                false
            ],
            [
                "A visão salva do Trace Explorer, que reexecuta a busca de logs de erro do serviço a cada cinco minutos automaticamente.",
                false
            ]
        ]
    },
    {
        "statement": "No Estaleiro Sul, os engenheiros suspeitam que as consultas SQL ao banco de encomendas estão consumindo o tempo do serviço de produção e querem ranquear as mais pesadas antes de mexer no código. Onde olhar?",
        "explanation": "Cada consulta aparece como span de banco, e o Span Summary agrega esses spans por resource, com duração, volume e erros, o que ranqueia as consultas mais pesadas sem tocar em código. O Service Map mostra a relação entre serviços, não o conteúdo das queries, e o profiler explica CPU e alocação de métodos, não o custo por consulta SQL. O Service Catalog é inventário e não mede banco. Com o ranking em mãos, o time já sabe qual consulta otimizar primeiro.",
        "topic": "Span Summary de spans de banco",
        "domain": "Insight Discovery",
        "options": [
            [
                "No Span Summary dos spans de banco, que agrega duração e volume por resource e ranqueia as consultas.",
                true
            ],
            [
                "No Service Map, que ranqueia as consultas SQL por serviço chamador e mostra o texto completo de cada query executada.",
                false
            ],
            [
                "No Continuous Profiler, que captura o texto das consultas SQL junto com o consumo de CPU de cada método que as executa.",
                false
            ],
            [
                "No Service Catalog, que lista os bancos conectados a cada serviço com o tempo médio das consultas observadas.",
                false
            ]
        ]
    },
    {
        "statement": "Na Andina Log, o time quer acompanhar continuamente o desempenho dos endpoints do serviço de rastreio contra as metas combinadas, com uma visão pronta para a operação e sem montar dashboard do zero. O que o Service Performance Dashboard entrega?",
        "explanation": "O Service Performance Dashboard nasce pronto sobre as trace metrics do serviço, acompanhando tráfego, erros e latência por endpoint ao longo do tempo, ideal para vigiar metas sem construir painel manual. O mapa de dependências é papel do Service Map, o consumo por host vem da visão de infraestrutura e o gráfico de chama pertence ao Continuous Profiler. A proposta pede visão contínua por endpoint, e é isso que o recurso entrega de fábrica.",
        "topic": "Service Performance Dashboard",
        "domain": "Insight Discovery",
        "options": [
            [
                "Uma visão construída sobre trace metrics que acompanha tráfego, erros e latência dos endpoints ao longo do tempo.",
                true
            ],
            [
                "Um mapa das dependências entre os serviços do ambiente, com o tráfego agregado e a latência média de cada aresta.",
                false
            ],
            [
                "Uma lista dos hosts onde o serviço roda, com o consumo de CPU e de memória de cada processo de aplicação.",
                false
            ],
            [
                "Um gráfico de chama com os métodos que mais consomem CPU dentro de cada endpoint exposto pelo serviço.",
                false
            ]
        ]
    },
    {
        "statement": "Na Fundição Ferradura, o time avaliou o que o Continuous Profiler revela sobre os processos em produção. Quais DUAS afirmativas descrevem informações entregues pelo recurso? (Selecione DUAS opções.)",
        "explanation": "O profiler entrega visão de método: quanto CPU cada trecho de código consome e quanta memória cada método aloca, sempre em flame graphs. Latência por endpoint vem das trace metrics do APM, texto e plano de consultas pertencem ao Span Summary e às integrações de banco, e diff de versão é papel do pipeline de CI. As duas corretas são as duas faces do perfil contínuo: CPU e alocação de memória.",
        "topic": "Informações do Continuous Profiler",
        "domain": "Insight Discovery",
        "options": [
            [
                "O consumo de CPU por método da aplicação, exibido em flame graphs por serviço e endpoint.",
                true
            ],
            [
                "A taxa de alocação de memória por método, que ajuda a localizar a pressão sobre o heap.",
                true
            ],
            [
                "A latência p95 de cada endpoint do serviço, medida sobre os traces retidos e indexados no Datadog.",
                false
            ],
            [
                "O texto das consultas SQL mais lentas, acompanhado do plano de execução de cada query no banco de dados.",
                false
            ],
            [
                "A diferença de código entre a versão em produção e a versão anterior do serviço, linha por linha.",
                false
            ]
        ]
    },
    {
        "statement": "No Trovão Broadcast, o time quer ser avisado quando um tipo de erro completamente novo surgir no serviço de transmissão, sem depender do plantonista bater o olho nos painéis. O que configurar?",
        "explanation": "O Error Tracking notifica quando detecta e agrupa um erro inédito, que é exatamente o gatilho pedido: um problema que ainda não existia naquele serviço. Reinício de processo é sinal indireto e pode ter causa alheia ao erro, o dashboard por hora não acorda ninguém e lentidão não acompanha todo erro novo. A notificação chega com a issue já agrupada, encurtando o caminho até o stack trace.",
        "topic": "Notificação de novas issues do Error Tracking",
        "domain": "Insight Discovery",
        "options": [
            [
                "A notificação de issues do Error Tracking, que avisa o time quando um erro inédito é detectado e agrupado.",
                true
            ],
            [
                "Um monitor de métrica de host com alerta quando o processo do serviço reinicia, sinal típico de um erro novo no ambiente.",
                false
            ],
            [
                "Um dashboard com a contagem de erros por minuto do serviço, atualizado a cada hora para o time revisar em horário comercial.",
                false
            ],
            [
                "Um monitor de trace analytics que alerta sobre traces lentos, porque erros novos sempre chegam acompanhados de lentidão.",
                false
            ]
        ]
    },
    {
        "statement": "Na Maré Alta, o monitor de latência disparou para o serviço pedidos e o gráfico da página do serviço confirma a degradação, mas o time ainda não sabe qual operação está por trás do problema. Qual passo isola o endpoint responsável antes de abrir traces?",
        "explanation": "A página do serviço traz a quebra por resource, com as operações ranqueadas por latência e erro, o que isola o endpoint degradado antes de descer aos traces individuais. Abrir um trace sem filtro arrisca examinar um caso atípico e generalizar errado. Reiniciar ou escalar réplicas mascara o sintoma sem identificar a operação afetada. Com o endpoint em mãos, o trace típico do período confirma onde o tempo se concentra.",
        "topic": "Triagem por resource na página do serviço",
        "domain": "Troubleshooting Application using APM",
        "options": [
            [
                "Consultar a quebra por resource na página do serviço, que ranqueia as operações por latência e erro no período.",
                true
            ],
            [
                "Reiniciar imediatamente todos os pods do serviço de pedidos, porque a página do serviço não entrega informação além do gráfico agregado.",
                false
            ],
            [
                "Abrir o primeiro trace da lista sem nenhum filtro e tratar o caso como representativo da degradação inteira do serviço.",
                false
            ],
            [
                "Escalar o número de réplicas do serviço até a latência baixar para a faixa normal e só depois inspecionar os traces retidos.",
                false
            ]
        ]
    },
    {
        "statement": "Na Rodotrem Locação, o time quer um alerta quando mais de cinco traces por minuto terminarem com erro no endpoint POST /contratos do serviço de reservas, usando exatamente a consulta que já roda no Trace Explorer. Qual monitor criar?",
        "explanation": "O trace analytics monitor avalia a mesma consulta do Trace Explorer sobre os traces indexados, e o cenário pede exatamente essa condição por endpoint e status de erro. O metric monitor sobre trace metrics resolveria com outra linguagem, mas agrega endpoints e não reaproveita a consulta pronta. O monitor de log exige conversão e mede outra telemetria, e a anomalia de latência é sinal indireto do erro, não o próprio erro.",
        "topic": "Trace analytics monitor na prática",
        "domain": "Troubleshooting Application using APM",
        "options": [
            [
                "Um trace analytics monitor sobre a consulta de traces indexados, com o filtro do endpoint e o status de erro.",
                true
            ],
            [
                "Um metric monitor sobre a trace metric de erros do serviço, com um limiar que agrega todos os endpoints juntos do reservas.",
                false
            ],
            [
                "Um monitor de log sobre os eventos de erro do serviço, convertendo manualmente a consulta de traces para a sintaxe de logs.",
                false
            ],
            [
                "Um monitor de anomalia sobre a latência p95 do endpoint, que dispara quando os erros elevam a duração das requisições.",
                false
            ]
        ]
    },
    {
        "statement": "Na Cardume Pesca, o serviço de leilões roda em várias réplicas atrás do balanceador e, nos horários de pico, uma réplica isolada fica lenta enquanto a média do serviço continua dentro do normal. Qual monitor detecta o membro desviante?",
        "explanation": "O outlier monitor compara séries irmãs, no caso as réplicas do serviço sobre trace metrics, e alerta quando uma delas se desvia das demais, o retrato exato do problema. O forecast projeta a tendência da série média, que continua normal justamente porque a réplica ruim é diluída. O monitor de host olha CPU e não a latência percebida pelos usuários, e a anomalia de tráfego explicaria volume, não a degradação isolada.",
        "topic": "Monitor outlier sobre trace metrics",
        "domain": "Troubleshooting Application using APM",
        "options": [
            [
                "Um monitor do tipo outlier sobre as trace metrics, que compara as réplicas entre si e alerta quando uma se afasta do grupo.",
                true
            ],
            [
                "Um monitor do tipo forecast sobre a latência média do serviço, que prevê com antecedência quando a próxima réplica vai degradar.",
                false
            ],
            [
                "Um monitor de host sobre a CPU média do cluster, que dispara quando qualquer réplica ultrapassa o limiar configurado.",
                false
            ],
            [
                "Um monitor de anomalia sobre o tráfego total do serviço, que detecta os picos de requisições dos horários de leilão.",
                false
            ]
        ]
    },
    {
        "statement": "Na Basalto Construtora, o time fechou com o cliente um SLA de 99,9 por cento de requisições bem sucedidas no serviço de orçamentos e quer alertar quando o erro budget começar a queimar mais rápido que o planejado. O que montar sobre trace metrics?",
        "explanation": "O caminho é materializar o SLA como SLO: o SLI nasce das trace metrics de requisições e erros do serviço, e o monitor de taxa de queima avisa quando o erro budget corre risco antes do fim da janela. O limiar fixo de cem falhas ignora o acordo proporcional do SLA, o dashboard semanal não alerta ninguém e o forecast projeta a série sem noção de orçamento. O SLO traduz o contrato em alerta acionável para o plantonista.",
        "topic": "SLO sobre trace metrics",
        "domain": "Troubleshooting Application using APM",
        "options": [
            [
                "Um SLO com SLI baseado nas trace metrics de requisições e erros, acompanhado do monitor de taxa de queima do objetivo.",
                true
            ],
            [
                "Um monitor de limiar simples sobre a soma diária de erros do serviço, disparando quando o total acumulado do dia passa de cem falhas registradas.",
                false
            ],
            [
                "Um dashboard de latência p95 do serviço sem monitor nenhum, revisado manualmente pelo plantonista no fim de cada semana de trabalho.",
                false
            ],
            [
                "Um monitor de forecast sobre a taxa de erro do serviço, estimando o total de falhas do mês antes do fechamento do período.",
                false
            ]
        ]
    },
    {
        "statement": "No Prisma Retail, o checkout novo está atrás de uma feature flag e o incidente de lentidão parece atingir só as requisições que passaram pelo caminho novo. Como isolar esses traces durante a investigação?",
        "explanation": "A flag marca os spans que passaram pelo caminho novo, então filtrar os traces por essa tag separa a população afetada e permite comparar latência e erros contra o caminho antigo. Flag não troca a versão do serviço, então o Deployment Tracking não separa as populações. Esperar a liberação geral amplia o incidente em vez de diagnosticá-lo, e tag de negócio não prejudica indexação nenhuma.",
        "topic": "Filtro por feature flag em incidente",
        "domain": "Troubleshooting Application using APM",
        "options": [
            [
                "Filtrar os traces pela tag da feature flag presente nos spans do checkout e comparar com os traces do caminho antigo.",
                true
            ],
            [
                "Comparar os deploys das duas versões no Deployment Tracking, porque a troca de flag promove uma nova versão do serviço no ambiente.",
                false
            ],
            [
                "Aguardar a liberação da flag para toda a base de clientes, quando a lentidão passa a valer para todos os traces do serviço.",
                false
            ],
            [
                "Remover a tag da flag dos spans enviados, porque tags de negócio prejudicam a indexação dos traces de checkout no Datadog.",
                false
            ]
        ]
    },
    {
        "statement": "No Quintal do Rock, a instabilidade de um fornecedor externo derrubou vários serviços do app ao mesmo tempo e os alertas dispararam em cascata. O plantonista quer achar a origem comum em vez de tratar cada serviço como um incidente separado. Como o APM ajuda?",
        "explanation": "Nos traces com erro de qualquer um dos serviços afetados, o mesmo span de downstream aparece com erro e duração anômala, o que aponta a dependência comum na origem da cascata. Tratar cada alerta como incidente isolado multiplicaria o trabalho sem chegar à causa. O número de alertas não hierarquiza a investigação e silenciar monitores não revela a origem. Uma única leitura de trace já conecta os sintomas espalhados.",
        "topic": "Origem comum de erros em cascata",
        "domain": "Troubleshooting Application using APM",
        "options": [
            [
                "Os traces com erro dos serviços afetados mostram o mesmo span de downstream com erro, apontando a dependência que iniciou a cascata.",
                true
            ],
            [
                "Cada serviço afetado precisa ser investigado isoladamente, porque traces de serviços diferentes não compartilham dependências em comum.",
                false
            ],
            [
                "O volume de alertas disparados indica a ordem correta de investigação, começando pelo serviço com mais réplicas em execução no cluster inteiro.",
                false
            ],
            [
                "A origem comum só aparece depois de silenciar todos os alertas, para reduzir o ruído e permitir reabrir os incidentes um por um com calma.",
                false
            ]
        ]
    },
    {
        "statement": "Na Tucano Air, o endpoint de check-in falha em produção mas se comporta bem em staging com o mesmo código, e o time quer comparar os traces dos dois ambientes para achar a diferença. Como conduzir a investigação?",
        "explanation": "A tag env separa os ambientes dentro do mesmo serviço, então a busca filtra os traces com erro de produção e abre um trace de staging da mesma operação para comparar os spans, revelando chamadas que só existem em produção. Traces de ambientes distintos podem e devem ser comparados, sem replicar infraestrutura no meio do incidente. Desligar staging destrói a referência saudável, e converter trace em log perde a hierarquia que a investigação precisa.",
        "topic": "Comparação entre ambientes no Trace Explorer",
        "domain": "Troubleshooting Application using APM",
        "options": [
            [
                "Buscar os traces com erro do endpoint filtrando por env de produção e abrir um trace equivalente de staging para comparar os spans.",
                true
            ],
            [
                "Replicar a infraestrutura de produção em staging com o mesmo volume de dados, porque traces de ambientes diferentes não podem ser comparados.",
                false
            ],
            [
                "Desligar o ambiente de staging, para que todos os traces do serviço fiquem em um único ambiente e a comparação fique imediata.",
                false
            ],
            [
                "Converter os traces de staging em eventos de log e comparar as duas telemetrias dentro do Log Explorer durante o incidente.",
                false
            ]
        ]
    },
    {
        "statement": "No Ateliê Cerâmica, a migração de cluster deixou o serviço de catálogo lento e com erros espalhados, e o plantonista precisa delimitar onde o impacto se concentra usando a busca de traces. Quais DUAS ações avançam a investigação? (Selecione DUAS opções.)",
        "explanation": "As duas ações estreitam a população do incidente: o filtro por duração e status seleciona só os traces doentes, e o agrupamento por resource revela qual endpoint concentra o problema. Ampliar a janela dilui o sinal com tráfego saudável, remover filtros mistura serviços não afetados e aumentar a amostragem altera apenas os traces futuros, sem recompor o que já foi ingerido. Delimitado o recorte, o próximo passo é abrir os traces representativos.",
        "topic": "Delimitação de impacto com busca de traces",
        "domain": "Troubleshooting Application using APM",
        "options": [
            [
                "Filtrar os traces por duração mínima elevada e status de erro, isolando a população que representa o incidente.",
                true
            ],
            [
                "Agrupar os resultados por resource, para identificar qual endpoint concentra as requisições lentas e as falhas.",
                true
            ],
            [
                "Ampliar a janela da busca para os últimos trinta dias, diluindo o período do incidente entre semanas de tráfego normal.",
                false
            ],
            [
                "Remover os filtros de serviço e de ambiente, para que a busca considere também os traces de sistemas não afetados.",
                false
            ],
            [
                "Aumentar agora a taxa de amostragem do tracer, para que os traces já retidos na última hora reapareçam completos na busca.",
                false
            ]
        ]
    },
    {
        "statement": "Na Doce Algodão, a rota /encomendas/antiga foi desativada na semana passada, mas o monitor acusa volume alto de respostas 404 no serviço de pedidos, e o time quer descobrir quem ainda chama o endpoint morto. Como investigar com traces?",
        "explanation": "Cada chamada ao endpoint morto é um trace com o resource da rota antiga e status 404, e a busca no Trace Explorer devolve esses traces com os serviços chamadores visíveis na árvore de spans. O Service Catalog inventaria serviços, não histórico de rotas, e o profiler registra consumo de código, não tráfego HTTP por cliente. O monitor por cliente reagiria tarde e sem apontar a origem. Com os chamadores listados, o time cobra a migração de rota.",
        "topic": "Investigação de endpoint desativado",
        "domain": "Troubleshooting Application using APM",
        "options": [
            [
                "Buscar no Trace Explorer os traces do resource /encomendas/antiga com status 404 e examinar os serviços chamadores.",
                true
            ],
            [
                "Consultar o Service Catalog pela rota antiga, que guarda o histórico dos endpoints já desativados de cada serviço da organização.",
                false
            ],
            [
                "Abrir o flame graph do Continuous Profiler, que registra os endpoints chamados por cada cliente nos últimos trinta dias.",
                false
            ],
            [
                "Criar um monitor de host para cada cliente suspeito, disparando quando as requisições com 404 passarem do limiar diário.",
                false
            ]
        ]
    },
    {
        "statement": "Na Promo Relâmpago, a campanha de fim de ano cresce o tráfego todos os dias e o time quer ser avisado antes que a latência p95 do checkout estoure o limite, com base na tendência já observada. Qual monitor usar sobre a trace metric?",
        "explanation": "O forecast monitor projeta a série para frente e alerta antes do cruzamento do limiar, que é o pedido de aviso antecipado baseado na tendência da campanha. O outlier compara séries irmãs no mesmo instante, a anomalia detecta desvio do padrão aprendido e não uma projeção futura, e o trace analytics monitor reage ao erro já acontecido. A escolha certa olha o amanhã da curva, não o hoje.",
        "topic": "Monitor forecast de latência",
        "domain": "Troubleshooting Application using APM",
        "options": [
            [
                "Um monitor de forecast, que projeta a evolução da latência e alerta quando a curva deve cruzar o limiar.",
                true
            ],
            [
                "Um monitor de outlier, que compara o checkout com os demais serviços da plataforma e alerta quando ele se afasta do grupo.",
                false
            ],
            [
                "Um monitor de anomalia com sazonalidade, que aprende o padrão do fim de ano e alerta a cada repetição do comportamento esperado.",
                false
            ],
            [
                "Um trace analytics monitor, que conta os traces lentos já ocorridos e alerta quando o total acumulado do dia fica alto.",
                false
            ]
        ]
    }
];
