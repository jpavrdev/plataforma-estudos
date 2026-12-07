// Banco de questões do simulado Datadog Database Monitoring Fundamentals. Regras do banco: distratores da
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
        "statement": "Na Vetor Logística, o time já coleta com a integração padrão do PostgreSQL as métricas do servidor de banco, como conexões, qps e locks. A liderança quer entender o que o Database Monitoring acrescenta sobre isso. Qual é a principal adição do DBM nesse cenário?",
        "explanation": "A integração padrão cobre a camada do servidor, enquanto o DBM adiciona a camada de queries: métricas agregadas por query normalizada e samples de execuções individuais. Os dois recursos convivem no mesmo Agent. Métricas de hardware do host e backups gerenciados não fazem parte do escopo do DBM.",
        "topic": "Racional do Database Monitoring",
        "domain": "Datadog Database Monitoring Fundamentals",
        "options": [
            [
                "Uma camada de visibilidade das queries, com métricas por query normalizada e samples com explain plan.",
                true
            ],
            [
                "A substituição da integração padrão, que passa a ser desinstalada do Agent quando o DBM é ativado no produto.",
                false
            ],
            [
                "A coleta de métricas de hardware do servidor de banco, como CPU, memória e espaço das partições do host.",
                false
            ],
            [
                "A execução de backups gerenciados do banco com restaurações programadas dentro da plataforma.",
                false
            ]
        ]
    },
    {
        "statement": "Na Cervejaria Alto Vale, o DBA deixou a integração padrão do MySQL configurada e ativou o Database Monitoring no mesmo Agent. O que acontece com as métricas do servidor que já eram coletadas antes do DBM?",
        "explanation": "A integração padrão e o DBM convivem: a primeira segue entregando as métricas do servidor e o DBM soma a camada de queries. Nada é desativado nem duplicado, porque cada recurso cobre uma camada diferente. Explain plans e samples não centralizam telemetria do servidor.",
        "topic": "DBM contra integração padrão",
        "domain": "Datadog Database Monitoring Fundamentals",
        "options": [
            [
                "Continuam sendo coletadas pela integração padrão, pois os dois recursos convivem e se complementam.",
                true
            ],
            [
                "São desativadas de forma automática para evitar duplicação entre as duas fontes de telemetria do banco.",
                false
            ],
            [
                "Passam a ser geradas apenas dentro dos Query Samples de cada execução individual do workload.",
                false
            ],
            [
                "Migram para o explain plan dos samples, que passa a centralizar toda a telemetria do servidor.",
                false
            ]
        ]
    },
    {
        "statement": "A Fintech Nummus vai adotar o DBM e listou os bancos usados em produção: Oracle, PostgreSQL, MySQL e SQL Server, além de um MongoDB de catálogo. Sobre o suporte do DBM, o que o time precisa saber?",
        "explanation": "O DBM tem como núcleo clássico PostgreSQL, MySQL, SQL Server e Oracle, incluindo os serviços gerenciados compatíveis com esses engines; a lista cresceu com o tempo e inclui hoje também engines como MongoDB e ClickHouse. Cassandra, Redis e DynamoDB seguem fora da oferta, não existe exigência de driver ODBC genérico nem limitação da oferta a dois engines.",
        "topic": "Engines suportados",
        "domain": "Datadog Database Monitoring Fundamentals",
        "options": [
            [
                "PostgreSQL, MySQL, SQL Server e Oracle são suportados, incluindo serviços gerenciados compatíveis.",
                true
            ],
            [
                "Cassandra, Redis e DynamoDB são suportados nativamente, pois são comuns em stacks de aplicação.",
                false
            ],
            [
                "Apenas PostgreSQL e MySQL estão disponíveis, e os demais engines seguem em programa de acesso antecipado.",
                false
            ],
            [
                "Qualquer banco NoSQL com driver genérico é aceito, desde que o Agent consiga abrir a conexão de coleta.",
                false
            ]
        ]
    },
    {
        "statement": "Na Editora Pauta, o time abre a listagem de queries do DBM e encontra entradas como SELECT * FROM titulos WHERE id = ?, com a interrogação no lugar do valor. O que essa interrogação representa no produto?",
        "explanation": "A interrogação é resultado da normalização, que substitui literais por marcadores para agrupar execuções com a mesma forma lógica. Isso permite acompanhar a tendência de uma query mesmo com valores diferentes a cada execução. Não é erro de parsing nem consulta rejeitada, e a interface não aplica máscara apenas visual.",
        "topic": "Query Metrics",
        "domain": "Datadog Database Monitoring Fundamentals",
        "options": [
            [
                "A normalização que agrupa em uma única query métrica as execuções com a mesma forma lógica.",
                true
            ],
            [
                "Um erro de parsing do Agent, que não conseguiu ler o valor real do banco durante o ciclo de coleta.",
                false
            ],
            [
                "Uma consulta com parâmetro faltante que o banco rejeitou ao tentar executar no momento da coleta.",
                false
            ],
            [
                "Uma máscara aplicada só na interface, mantendo os valores reais visíveis no arquivo exportado ao final.",
                false
            ]
        ]
    },
    {
        "statement": "Na Clínica Prado, uma médica reclamou de lentidão pontual ao abrir prontuários e o time quer investigar execuções específicas dessa tela, e não agregados de longo prazo. Qual recurso do DBM atende melhor a essa investigação?",
        "explanation": "Query Samples trazem execuções individuais com explain plan e contexto de execução, ideais para diagnóstico pontual. Query Metrics agregam por query normalizada e servem a tendências. Recommendations sugerem alterações e dashboards prontos dão visão geral, nada disso examina uma execução específica.",
        "topic": "Query Samples",
        "domain": "Datadog Database Monitoring Fundamentals",
        "options": [
            [
                "Query Samples, que trazem execuções individuais com explain plan e o contexto de cada coleta.",
                true
            ],
            [
                "Query Metrics, que agregam por query normalizada a latência média e o total de execuções no tempo.",
                false
            ],
            [
                "DBM Recommendations, que sugerem índices com base no histórico completo do workload do banco.",
                false
            ],
            [
                "Os dashboards prontos do produto, que resumem a visão geral de saúde de cada banco monitorado.",
                false
            ]
        ]
    },
    {
        "statement": "A Loja Ipê Commerce roda milhares de variações da mesma busca de produto, cada uma com valores diferentes de filtro, e todas aparecem como uma única entrada na lista de queries do DBM. Por que o produto apresenta esse comportamento?",
        "explanation": "A normalização troca os literais por marcadores e agrupa na mesma entrada as execuções com a mesma forma lógica. Assim a listagem acompanha o comportamento da query, e não de cada valor. O Agent não deduplica envios, o banco não consolida nada em procedure e a lista não oculta histórico.",
        "topic": "Normalização de queries",
        "domain": "Datadog Database Monitoring Fundamentals",
        "options": [
            [
                "Porque a normalização substitui os literais por marcador e agrupa a mesma forma lógica da query.",
                true
            ],
            [
                "Porque o Agent deduplica as consultas idênticas antes de enviar qualquer dado para a plataforma.",
                false
            ],
            [
                "Porque o banco consolidou as execuções em uma stored procedure única executada no próprio servidor.",
                false
            ],
            [
                "Porque a lista exibe apenas a última execução de cada query e oculta o histórico das execuções anteriores.",
                false
            ]
        ]
    },
    {
        "statement": "Na Seguradora Portas, o compliance aprovou o DBM com a condição de que valores sensíveis, como CPF em cláusulas de filtro, não apareçam nas queries coletadas. Qual mecanismo do produto sustenta essa exigência?",
        "explanation": "A obfuscação remove os valores das literais das queries coletadas, protegendo dados sensíveis como CPF e emails no trânsito e na plataforma. Ela opera junto com a normalização, no momento da coleta. Criptografia de disco, mascaramento manual e grants de leitura não atendem esse requisito de exibição.",
        "topic": "Obfuscação de queries",
        "domain": "Datadog Database Monitoring Fundamentals",
        "options": [
            [
                "A obfuscação, que remove os valores das literais das queries coletadas antes do envio ao produto.",
                true
            ],
            [
                "A criptografia de disco do banco, que impede a leitura dos dados por qualquer processo externo ao engine.",
                false
            ],
            [
                "O mascaramento manual das queries pelo DBA, executado antes de cada ciclo de coleta do Agent no host.",
                false
            ],
            [
                "A permissão de leitura restrita, que impede o usuário de coleta de acessar tabelas com dados pessoais.",
                false
            ]
        ]
    },
    {
        "statement": "A rede de academias Corpo Livre perguntou ao time de dados se precisa instalar algum componente dentro do servidor Oracle de produção para usar o DBM. Como o produto coleta as informações do banco?",
        "explanation": "Nenhum componente do Datadog é executado dentro do engine: a coleta é feita por um check do Agent externo que conecta por host e porta com usuário de leitura, criando no setup apenas objetos de leitura como usuário e grants. Não há plugin no banco, nem dependência de logs de auditoria, nem captura de pacotes na rede entre a aplicação e o banco.",
        "topic": "Arquitetura de coleta do DBM",
        "domain": "Datadog Database Monitoring Fundamentals",
        "options": [
            [
                "Por um check do Agent externo ao banco, que conecta por host e porta com usuário de leitura.",
                true
            ],
            [
                "Por um plugin instalado dentro do engine, que exporta os dados por uma porta própria do banco.",
                false
            ],
            [
                "Por logs de auditoria do banco enviados a um index dedicado e depois reprocessados pelo produto.",
                false
            ],
            [
                "Por captura de tráfego na rede, com o Agent lendo os pacotes entre a aplicação e o banco.",
                false
            ]
        ]
    },
    {
        "statement": "No Estúdio Pixel Sul, a aplicação já é instrumentada com APM e o time quer clicar em um sample lento do DBM e chegar ao request e ao endpoint que originaram aquela query. O que habilita esse caminho no produto?",
        "explanation": "A correlação com APM faz o sample carregar o trace_id da requisição, ligando a query ao request e ao endpoint. Isso exige a aplicação instrumentada e a configuração adequada da propagação. Dashboard compartilhado, Agent no mesmo host e log collection do banco não criam esse vínculo.",
        "topic": "Correlação com APM",
        "domain": "Datadog Database Monitoring Fundamentals",
        "options": [
            [
                "A correlação com APM: o sample carrega o trace_id quando a aplicação propaga o contexto.",
                true
            ],
            [
                "A criação manual de um dashboard compartilhado entre as equipes de banco e de aplicação da conta.",
                false
            ],
            [
                "A instalação do Agent no mesmo host da aplicação, que vincula os processos de forma automática.",
                false
            ],
            [
                "A ativação do log collection do banco, que passa a carregar o trace_id em cada linha coletada.",
                false
            ]
        ]
    },
    {
        "statement": "Na Transportadora Ágata, o time quer uma página que resuma o estado dos bancos monitorados, com slowdowns e uso de recursos em um só lugar, sem montar nada manualmente. Qual recurso do DBM atende a essa necessidade?",
        "explanation": "A página Databases resume a saúde e a atividade dos bancos monitorados, com consumo de recursos e volume de queries. O Metrics Explorer exige montar consulta por consulta e o infra list mostra hosts, não bancos. O Watchdog detecta anomalias gerais sem o recorte de saúde de banco do DBM.",
        "topic": "Database Health",
        "domain": "Datadog Database Monitoring Fundamentals",
        "options": [
            [
                "A página Databases do DBM, que resume o estado de cada banco monitorado no produto.",
                true
            ],
            [
                "O Metrics Explorer, onde é preciso montar manualmente a consulta métrica por métrica do banco.",
                false
            ],
            [
                "A lista de hosts do infra list, que mostra os servidores onde o Agent está instalado na conta.",
                false
            ],
            [
                "O Watchdog, que detecta anomalias em métricas de aplicação sem foco específico em banco de dados.",
                false
            ]
        ]
    },
    {
        "statement": "Na AgroPrecisa, o time listou o que ganha ao ativar o DBM por cima da integração padrão de banco que já usa no Agent. Quais DOIS itens da lista são entregas do DBM? (Selecione DUAS opções.)",
        "explanation": "Query Metrics por query normalizada e Query Samples com explain plan são as camadas que o DBM soma à integração padrão. Backups agendados, migração de schema e reescrita automática de SQL da aplicação não fazem parte do produto. O DBM observa e diagnostica, não altera o banco nem o código.",
        "topic": "Entregas do DBM",
        "domain": "Datadog Database Monitoring Fundamentals",
        "options": [
            [
                "Query Metrics agregadas por query normalizada, com latência e execuções ao longo do tempo.",
                true
            ],
            [
                "Query Samples com explain plan de execuções individuais para diagnóstico de lentidão pontual.",
                true
            ],
            [
                "Backups automáticos do banco agendados e executados pela plataforma em janelas de manutenção.",
                false
            ],
            [
                "Migração de schema versionada, com o histórico de alterações aplicadas em cada ambiente.",
                false
            ],
            [
                "Reescrita automática do SQL da aplicação para eliminar as queries lentas detectadas.",
                false
            ]
        ]
    },
    {
        "statement": "A Heliota Energia vai ativar o DBM em bancos gerenciados na nuvem e revisou com o fornecedor como a coleta funciona. Quais DUAS afirmações descrevem corretamente os requisitos de coleta? (Selecione DUAS opções.)",
        "explanation": "A coleta exige um Agent com o check do banco configurado, fora do engine, e um usuário dedicado com permissões de leitura nas views de sistema. Nenhum plugin do Datadog roda dentro da instância, não é preciso o agente de APM no processo da aplicação e não existe forwarder de logs no servidor.",
        "topic": "Requisitos de coleta do DBM",
        "domain": "Datadog Database Monitoring Fundamentals",
        "options": [
            [
                "Um Agent com o check do banco configurado, fora do engine, conectando por host e porta.",
                true
            ],
            [
                "Um usuário de banco dedicado com permissões de leitura nas views de sistema do engine.",
                true
            ],
            [
                "Um plugin proprietário do Datadog compilado e carregado dentro de cada instância do banco.",
                false
            ],
            [
                "O agente de APM rodando no mesmo processo da aplicação que acessa o banco em produção.",
                false
            ],
            [
                "Um forwarder de logs instalado no servidor de banco para indexar as queries em tempo real.",
                false
            ]
        ]
    },
    {
        "statement": "Na Mercativa, um engenheiro novo precisa saber onde fica a configuração do check de banco usada pelo DBM no host de coleta. O que ele deve procurar?",
        "explanation": "O check de banco é configurado nos arquivos YAML do diretório conf.d da configuração do Agent, onde ficam host, porta e usuário. O produto não cadastra bancos por interface web com senha, nem lê variáveis do processo do banco. A string de conexão do ORM pertence à aplicação, não à coleta do DBM.",
        "topic": "Configuração do check no Agent",
        "domain": "Database Monitoring (DBM) Configuration and Setup",
        "options": [
            [
                "Os arquivos YAML do check do banco no diretório conf.d da configuração do Agent.",
                true
            ],
            [
                "As variáveis de ambiente do processo do banco, lidas pelo engine ao abrir cada conexão nova.",
                false
            ],
            [
                "O painel de configuração dentro da plataforma, onde cada banco é cadastrado com senha pela interface.",
                false
            ],
            [
                "O manifesto da aplicação, que declara a string de conexão usada pelo ORM em cada ambiente.",
                false
            ]
        ]
    },
    {
        "statement": "No Laboratório Alvorada, o time vai criar a conta de coleta do DBM no PostgreSQL de produção seguindo o princípio do privilégio mínimo. Que tipo de acesso essa conta deve ter?",
        "explanation": "A conta de coleta é de somente leitura, com grants às views de sistema, como a role pg_monitor no PostgreSQL. Superusuário não é exigido e escrita no schema de negócio não é necessária. Acesso administrativo ao sistema operacional do servidor também não faz parte do requisito.",
        "topic": "Permissões do usuário de coleta",
        "domain": "Database Monitoring (DBM) Configuration and Setup",
        "options": [
            [
                "Somente leitura, com grants adequados às views de sistema do engine, como a role pg_monitor.",
                true
            ],
            [
                "Acesso de superusuário, exigido pelo produto para ler as estatísticas internas do banco.",
                false
            ],
            [
                "Escrita total no schema de negócio, para o Agent criar tabelas auxiliares durante a auditoria.",
                false
            ],
            [
                "Acesso administrativo ao sistema operacional do servidor onde o banco está instalado.",
                false
            ]
        ]
    },
    {
        "statement": "No Armazém União, o check do PostgreSQL está configurado no Agent, mas os logs mostram erro de conexão recusada ao alcançar o banco. Qual é o primeiro passo de diagnóstico correto?",
        "explanation": "Conexão recusada indica problema de rede ou de endereço e porta, então o teste de conectividade a partir do host do Agent vem antes de qualquer revisão do check. Reinstalar o Agent, reiniciar o banco ou elevar o usuário a superusuário não endereçam a causa mais provável do sintoma.",
        "topic": "Validação de conectividade",
        "domain": "Database Monitoring (DBM) Configuration and Setup",
        "options": [
            [
                "Testar do host do Agent a rede e a porta do banco antes de revisar a configuração do check.",
                true
            ],
            [
                "Reinstalar o Agent do zero no host e refazer todo o cadastro do banco na plataforma web da conta.",
                false
            ],
            [
                "Reiniciar o banco de dados, pois o erro indica corrupção nas views de estatísticas do engine.",
                false
            ],
            [
                "Trocar o usuário de coleta por um superusuário e repetir a coleta para validar as permissões.",
                false
            ]
        ]
    },
    {
        "statement": "Na Cooperativa Semente, o DBM acabou de ser ativado e o time quer confirmar que a coleta funciona antes de abrir o produto para os demais times. Qual verificação é adequada nesse momento?",
        "explanation": "O caminho correto é conferir no agent status que o check do banco está rodando e ver as query metrics chegando com as tags esperadas. Backup do banco, reinício da aplicação e fila de eventos do servidor não validam a coleta do DBM, que independe desses ciclos para aparecer no produto.",
        "topic": "Verificação de coleta",
        "domain": "Database Monitoring (DBM) Configuration and Setup",
        "options": [
            [
                "Conferir no agent status que o check está ativo e ver as query metrics chegando com as tags.",
                true
            ],
            [
                "Aguardar o primeiro ciclo de backup do banco e checar o tamanho dos arquivos gerados no disco.",
                false
            ],
            [
                "Reiniciar a aplicação para que ela passe a enviar as queries executadas junto com os traces.",
                false
            ],
            [
                "Consultar a fila de eventos do servidor de banco e comparar com o volume recebido no index.",
                false
            ]
        ]
    },
    {
        "statement": "A rede hoteleira Brisa do Litoral usa instâncias gerenciadas comuns de PostgreSQL e MySQL na nuvem e quer reduzir o trabalho de configuração do DBM. O que o produto oferece para acelerar o setup nesses casos?",
        "explanation": "O quick install gera instruções de configuração prontas para os casos gerenciados comuns, reduzindo o trabalho manual. Não existe agente do provedor para o DBM nem coleta sem Agent por integração com o painel do provedor. Serviço de consultoria remota de configuração não faz parte do produto.",
        "topic": "Quick install para bancos gerenciados",
        "domain": "Database Monitoring (DBM) Configuration and Setup",
        "options": [
            [
                "Um quick install, que gera instruções de configuração prontas para os casos gerenciados comuns.",
                true
            ],
            [
                "Um agente do próprio provedor de nuvem, instalado por padrão em toda instância gerenciada.",
                false
            ],
            [
                "A coleta automática sem qualquer Agent, feita por integração direta com o painel do provedor.",
                false
            ],
            [
                "Um serviço de consultoria dedicado que configura remotamente os bancos do cliente em cada conta.",
                false
            ]
        ]
    },
    {
        "statement": "No PeopleRow, o time editou o YAML do check do MySQL e depois da alteração nenhuma query métrica apareceu: o Agent nem carregou o check. O que provavelmente aconteceu?",
        "explanation": "Quando o Agent nem carrega o check, a causa típica é erro no arquivo, como indentação errada ou chave inválida, o que aparece no status e nos logs. Limite de conexões, rejeição por falta de tags ou limite de ingestão não impedem o carregamento da configuração pelo Agent.",
        "topic": "Troubleshooting de setup",
        "domain": "Database Monitoring (DBM) Configuration and Setup",
        "options": [
            [
                "Erro no arquivo, como indentação incorreta, que impede o Agent de carregar a configuração.",
                true
            ],
            [
                "O banco bloqueou a coleta por limite de conexões simultâneas abertas pelo usuário de leitura.",
                false
            ],
            [
                "A plataforma rejeitou as query metrics por falta de tags obrigatórias de ambiente no check.",
                false
            ],
            [
                "O volume de queries do workload excedeu o limite de ingestão do produto no primeiro ciclo.",
                false
            ]
        ]
    },
    {
        "statement": "A Escola Naper terminou o setup do DBM e quer um checklist de validação antes de liberar o acesso aos times de desenvolvimento. Quais DUAS verificações fazem sentido nesse momento? (Selecione DUAS opções.)",
        "explanation": "Validar que query metrics e samples chegam para cada banco e conferir o tagging de banco, host e ambiente cobrem o essencial do setup. Reiniciar o banco para limpar estatísticas, conceder escrita ao usuário de coleta e desinstalar a integração padrão são passos desnecessários ou contraproducentes.",
        "topic": "Checklist pós-setup",
        "domain": "Database Monitoring (DBM) Configuration and Setup",
        "options": [
            [
                "Confirmar que query metrics e samples chegam para cada banco configurado no produto.",
                true
            ],
            [
                "Conferir se o tagging de banco, host e ambiente está correto nas métricas coletadas.",
                true
            ],
            [
                "Reiniciar cada banco monitorado para limpar as views de estatísticas após a primeira coleta.",
                false
            ],
            [
                "Conceder escrita no schema de negócio ao usuário de coleta para os próximos ciclos.",
                false
            ],
            [
                "Desinstalar a integração padrão do banco para evitar dados duplicados no mesmo dashboard.",
                false
            ]
        ]
    },
    {
        "statement": "Na Vereda Solar, as query metrics do DBM não aparecem, mas as métricas do servidor coletadas pela integração padrão chegam normais no mesmo Agent. O que investigar primeiro?",
        "explanation": "Se o Agent alcança o banco e entrega métricas de servidor, a suspeita recai sobre as permissões do usuário de coleta nas views de sistema, das quais o DBM depende. Navegador, disco do host e fuso horário não explicam a ausência de uma camada específica de telemetria no produto.",
        "topic": "Permissões e coleta incompleta",
        "domain": "Database Monitoring (DBM) Configuration and Setup",
        "options": [
            [
                "As permissões do usuário de coleta, que pode não ter acesso às views de sistema do engine.",
                true
            ],
            [
                "A versão do navegador usado pelo time, que pode não renderizar a página de queries do produto.",
                false
            ],
            [
                "O disco do host do Agent, que pode estar cheio e descartando as métricas novas do produto.",
                false
            ],
            [
                "O fuso horário do servidor de banco, que pode estar atrasando a janela de coleta configurada.",
                false
            ]
        ]
    },
    {
        "statement": "No Banco Auriverde, o time quer responder qual query consome mais tempo total do banco na última hora, priorizando a investigação. Qual recurso do DBM responde melhor a essa pergunta?",
        "explanation": "Query Metrics é o agregado por query normalizada e permite ordenar por tempo total, ideal para achar o que domina o workload. Samples são para examinar execuções individuais, não para somar consumo. Recommendations priorizam alterações e a planilha offline do DBA não reflete o produto.",
        "topic": "Query Metrics x Query Samples",
        "domain": "Metrics, Performance, and Query Analysis",
        "options": [
            [
                "Query Metrics ordenadas por tempo total, com a visão agregada por query normalizada.",
                true
            ],
            [
                "Query Samples filtrados por latência, examinando um a um os explain plans mais recentes.",
                false
            ],
            [
                "DBM Recommendations, que priorizam sugestões pelo impacto estimado de cada alteração.",
                false
            ],
            [
                "O log de auditoria do banco, exportado e processado offline em uma planilha pelo DBA.",
                false
            ]
        ]
    },
    {
        "statement": "Na Adega Tempero, o time suspeita que uma query que ontem rodava com index scan hoje faz full scan. Qual elemento do Query Sample permite confirmar essa suspeita?",
        "explanation": "O explain plan trazido no sample mostra o plano escolhido pelo otimizador naquela execução, com scans e custos. A query normalizada agrega execuções e não mostra plano, Recommendations comparam o workload e o trace mostra a aplicação, não a decisão do otimizador do banco.",
        "topic": "Explain plan no sample",
        "domain": "Metrics, Performance, and Query Analysis",
        "options": [
            [
                "O explain plan da execução, que mostra o plano escolhido pelo otimizador naquele momento.",
                true
            ],
            [
                "A query normalizada, que agrupa todas as execuções e calcula a latência média por período.",
                false
            ],
            [
                "A lista de recomendações do produto, que compara o workload atual com o histórico do banco.",
                false
            ],
            [
                "O trace completo da requisição, com os spans da aplicação e o tempo de rede até o cliente.",
                false
            ]
        ]
    },
    {
        "statement": "Na FarmaBem, a latência média de uma query normalizada dobrou depois do deploy de ontem. Qual análise com o DBM ajuda a confirmar e caracterizar essa regressão?",
        "explanation": "Comparar janelas de tempo nas query metrics mostra o salto de latência e se ele coincide com o deploy, caracterizando a regressão. Contagem de conexões, log de erros da aplicação e projeção de crescimento de tabela não medem a mudança de comportamento da query no produto.",
        "topic": "Regressão de query no tempo",
        "domain": "Metrics, Performance, and Query Analysis",
        "options": [
            [
                "Comparar as janelas de tempo nas query metrics e ver o salto de latência após o deploy.",
                true
            ],
            [
                "Contar as conexões abertas no servidor e cruzar com o horário do deploy da aplicação.",
                false
            ],
            [
                "Ler o log de erros da aplicação procurando timeouts de conexão com o banco no mesmo período.",
                false
            ],
            [
                "Verificar o tamanho das tabelas envolvidas e projetar o crescimento esperado do próximo mês.",
                false
            ]
        ]
    },
    {
        "statement": "Na Carga Puma, o time suspeita que a troca de plano de execução de uma query causou a lentidão da manhã. Como o DBM apoia a confirmação dessa suspeita?",
        "explanation": "O histórico de explain plans das amostras da query evidencia a troca de plano no tempo, ligando a mudança ao momento da lentidão. Executar em réplica, comparar SQL com a forma normalizada e medir CPU do servidor não mostram a decisão do otimizador por execução.",
        "topic": "Histórico de planos de execução",
        "domain": "Metrics, Performance, and Query Analysis",
        "options": [
            [
                "Mostrando o histórico de planos das execuções da query, com a troca visível nas amostras.",
                true
            ],
            [
                "Executando a query em uma réplica ociosa para medir o tempo sem o tráfego real de produção.",
                false
            ],
            [
                "Comparando o SQL escrito pela aplicação com o SQL já normalizado que foi coletado pelo produto.",
                false
            ],
            [
                "Medindo a CPU do servidor de banco no período e correlacionando com os deploys do mês passado.",
                false
            ]
        ]
    },
    {
        "statement": "Na Escola Modular, o fechamento do boletim ficou lento no horário de pico de acesso. Quais DUAS análises com o DBM sustentam a investigação da lentidão? (Selecione DUAS opções.)",
        "explanation": "As query metrics mostram se a latência média subiu junto com o volume de execuções, e os samples com explain plan permitem inspecionar as execuções mais lentas. Contagem de índices, tempo de compilação e volume de PDFs não são dados de banco coletados nem analisados pelo produto.",
        "topic": "Análise de lentidão com QM e samples",
        "domain": "Metrics, Performance, and Query Analysis",
        "options": [
            [
                "As query metrics da rota, para ver se a latência média subiu junto com as execuções.",
                true
            ],
            [
                "Os query samples com explain plan, para inspecionar o plano das execuções mais lentas.",
                true
            ],
            [
                "A contagem de índices por tabela, comparada com o número de colunas de cada schema.",
                false
            ],
            [
                "O tempo de compilação da aplicação nas versões liberadas na mesma semana do incidente.",
                false
            ],
            [
                "O volume de dados exportado nos relatórios em PDF gerados pelos professores na semana.",
                false
            ]
        ]
    },
    {
        "statement": "Na Construtora Alicerce, a carga do banco cresce sempre no fechamento mensal e o time quer isolar o workload de produção para analisar só esse ambiente. O que usar nas visualizações do DBM?",
        "explanation": "Os filtros por tags de banco e ambiente nas visualizações de queries e samples isolam o workload desejado. Dashboard por cliente com monitor de disponibilidade não recorta workload, trocar o usuário de coleta não é mecanismo de análise e réplica dedicada à coleta distorce o que se quer observar.",
        "topic": "Análise de workload por tags",
        "domain": "Metrics, Performance, and Query Analysis",
        "options": [
            [
                "Os filtros por tags de banco e ambiente nas visualizações de queries e samples do produto.",
                true
            ],
            [
                "Um dashboard separado por cliente, com um monitor de disponibilidade para cada conta ativa.",
                false
            ],
            [
                "A troca do usuário de coleta por um com acesso apenas ao schema de relatórios do banco.",
                false
            ],
            [
                "A criação de uma réplica de leitura dedicada apenas à coleta do Agent em horário comercial.",
                false
            ]
        ]
    },
    {
        "statement": "No Mosquito Entregas, a latência do banco sobe todo dia no horário do almoço e os monitores de threshold disparam falsos alarmes recorrentes. Qual tipo de monitor reduz esse ruído mantendo a detecção?",
        "explanation": "O monitor de anomalia aprende a sazonalidade do workload e alerta apenas em desvios do comportamento esperado, reduzindo os falsos positivos do pico diário. Threshold mais baixo aumenta o ruído, e monitor de integração ou de logs não acompanham a variação esperada da métrica.",
        "topic": "Monitor de anomalia para workload",
        "domain": "Dashboards, Alerts, and Visualization",
        "options": [
            [
                "Um monitor de anomalia, que aprende a sazonalidade do workload e alerta só em desvios.",
                true
            ],
            [
                "Um monitor de threshold estático mais baixo, para antecipar qualquer pequena variação da métrica.",
                false
            ],
            [
                "Um monitor de integração, que avisa quando o check do banco sai do ar por alguns minutos no host.",
                false
            ],
            [
                "Um monitor de logs, que conta as linhas de erro gravadas pelo banco durante o período do pico.",
                false
            ]
        ]
    },
    {
        "statement": "O Bazar Sonho Azul sofre com alertas de banco disparados durante as manutenções noturnas planejadas e também nos picos previsíveis de campanha. Quais DUAS práticas reduzem esse ruído? (Selecione DUAS opções.)",
        "explanation": "As janelas de manutenção silenciam os monitores nos períodos planejados e os monitores de anomalia respeitam a sazonalidade dos picos previsíveis. Reduzir retenção apaga histórico em vez de resolver o alerta, desativar a integração padrão cega a telemetria e agrupar bancos em uma tag só perde o recorte.",
        "topic": "Redução de ruído de alertas",
        "domain": "Dashboards, Alerts, and Visualization",
        "options": [
            [
                "Configurar janelas de manutenção, silenciando os monitores durante os períodos planejados.",
                true
            ],
            [
                "Usar monitores de anomalia nas métricas com sazonalidade de workload em vez de threshold fixo.",
                true
            ],
            [
                "Reduzir a retenção das métricas de banco para que os picos antigos desapareçam dos gráficos.",
                false
            ],
            [
                "Desativar a integração padrão do banco até o fim da campanha de vendas do trimestre.",
                false
            ],
            [
                "Agrupar todos os bancos da conta sob uma única tag de ambiente para simplificar os monitores da equipe.",
                false
            ]
        ]
    },
    {
        "statement": "Na Bilheteria Piá, os relatórios travam na abertura de vendas e o DBA suspeita de bloqueio entre sessões no banco. Como o DBM ajuda a confirmar essa hipótese?",
        "explanation": "O DBM mostra as sessões e queries envolvidas na espera, e os samples evidenciam o tempo parado nas execuções afetadas, confirmando o bloqueio. O produto não encerra sessões automaticamente, não mata conexões ociosas por ciclo e não reescreve a query bloqueante em outra transação.",
        "topic": "Investigação de bloqueios e sessões",
        "domain": "Database Troubleshooting and Optimization",
        "options": [
            [
                "Mostrando as sessões e queries em espera, com samples que evidenciam o tempo parado.",
                true
            ],
            [
                "Reiniciando de forma automática a sessão bloqueante ao exceder o limite de tempo configurado.",
                false
            ],
            [
                "Matando as conexões ociosas do banco a cada ciclo de coleta para liberar os locks retidos.",
                false
            ],
            [
                "Reescrevendo a query bloqueante para rodar isolada no próximo agendamento do banco.",
                false
            ]
        ]
    },
    {
        "statement": "No plano de saúde Vitale, o time quer priorizar as otimizações de banco pelo ganho esperado de cada alteração. Qual recurso do DBM apoia diretamente essa decisão?",
        "explanation": "As DBM Recommendations sugerem alterações a partir do workload observado, priorizadas por severidade de impacto, dando base para. Score de integridade de schema, comparação de contagem de queries e inventário manual de índices não estimam o ganho de cada otimização proposta.",
        "topic": "DBM Recommendations",
        "domain": "Database Troubleshooting and Optimization",
        "options": [
            [
                "As DBM Recommendations, que sugerem alterações com impacto estimado a partir do workload.",
                true
            ],
            [
                "O score de integridade do banco, que classifica os schemas por idade e tamanho das tabelas.",
                false
            ],
            [
                "A comparação de contagem de queries entre ambientes, ordenada pelo volume de execuções.",
                false
            ],
            [
                "O inventário de índices não usados, exportado manualmente pelo DBA a cada fechamento.",
                false
            ]
        ]
    },
    {
        "statement": "No marketplace agro AgroPrumo, a página de Query Metrics mostra uma única consulta WHERE id = ? somando milhares de execuções, embora cada requisição da aplicação busque um produto diferente. O que agrupa essas execuções em uma consulta normalizada?",
        "explanation": "A normalização troca os literais da consulta por marcadores, então todas as execuções com a mesma forma lógica são somadas em um único registro. É isso que permite medir throughput e latência de um padrão de acesso, e não de cada valor individual. O Agent não guarda o resultado dos SELECTs, a aplicação não precisa usar prepared statements para o agrupamento ocorrer e o banco não devolve a consulta alterada por causa do usuário do check.",
        "topic": "Normalização de consultas",
        "domain": "Datadog Database Monitoring Fundamentals",
        "options": [
            [
                "A normalização substitui os literais por parâmetros para agrupar a mesma forma lógica",
                true
            ],
            [
                "O Agent guarda o resultado bruto de cada SELECT e depois consolida os idênticos",
                false
            ],
            [
                "A aplicação precisa usar prepared statements, senão o Datadog não consegue agrupar nada",
                false
            ],
            [
                "O banco devolve a consulta já sem os literais por causa do usuário de leitura do check",
                false
            ]
        ]
    },
    {
        "statement": "A cooperativa de crédito CrediRaiz precisa demonstrar ao time de privacidade que a telemetria de banco não expõe dados sensíveis. Nos Query Samples do DBM, os literais de consultas com CPF e valores financeiros não aparecem. Qual mecanismo explica o comportamento?",
        "explanation": "A obfuscação remove ou mascara os literais das consultas antes de a telemetria seguir para o Datadog, protegendo valores sensíveis como CPF e saldos por design. Não existe uma coleta seletiva que ignore consultas sensíveis, nem uma política de dados pessoais a ser habilitada na organização para o efeito valer. E o banco nunca devolve literais cifrados para o check decifrar depois.",
        "topic": "Obfuscação de literais",
        "domain": "Datadog Database Monitoring Fundamentals",
        "options": [
            [
                "A obfuscação remove os valores das consultas antes de a telemetria seguir ao Datadog",
                true
            ],
            [
                "Os samples ignoram consultas que tocam colunas marcadas como sensíveis pela equipe de dados",
                false
            ],
            [
                "A política de dados pessoais da organização precisa ser habilitada para mascarar os valores",
                false
            ],
            [
                "O banco devolve os literais cifrados para o check e a plataforma decifra só em relatórios",
                false
            ]
        ]
    },
    {
        "statement": "A cervejaria LúpuloNorte já roda a integração de banco padrão e avalia o que o Database Monitoring acrescenta. Quais DUAS capacidades fazem parte do DBM? (Selecione DUAS opções.)",
        "explanation": "O DBM adiciona a camada de consultas: Query Metrics agrega throughput e latência por consulta normalizada e Query Samples captura execuções individuais com o explain plan. As métricas de servidor, como conexões e locks, são papel da integração padrão, que coexiste com o DBM. Nada é instalado dentro do engine e o produto não guarda o resultado completo dos SELECTs para auditoria.",
        "topic": "Telemetria do Database Monitoring",
        "domain": "Datadog Database Monitoring Fundamentals",
        "options": [
            [
                "Query Metrics, que agrega throughput e latência por consulta normalizada",
                true
            ],
            [
                "Query Samples, que captura execuções individuais com o plano de execução",
                true
            ],
            [
                "Métricas de servidor como conexões e locks, papel exclusivo da integração padrão",
                false
            ],
            [
                "Um agente instalado dentro do engine para extrair as consultas direto do armazenamento",
                false
            ],
            [
                "A gravação do resultado completo de cada SELECT para auditoria posterior do time",
                false
            ]
        ]
    },
    {
        "statement": "A editora PáginaViva monitora um PostgreSQL com a integração padrão: o dashboard mostra conexões, locks e CPU do servidor, mas o time não consegue responder quais consultas mais consumiram tempo ontem. O que falta nessa stack?",
        "explanation": "A integração padrão cobre as métricas do servidor e não enxerga consultas individuais; a camada de queries do banco é exatamente o que o DBM adiciona, com Query Metrics e Query Samples. O Watchdog detecta anomalias em métricas, não lista as consultas mais lentas. Um dashboard novo sobre os mesmos dados não cria a informação e os logs do banco não alimentam o DBM.",
        "topic": "Camadas de telemetria do banco",
        "domain": "Datadog Database Monitoring Fundamentals",
        "options": [
            [
                "O Database Monitoring, que acrescenta a camada de consultas sobre as métricas do servidor",
                true
            ],
            [
                "A ativação do Watchdog, que passaria a listar sozinho as consultas mais lentas do dia inteiro",
                false
            ],
            [
                "Um dashboard novo montado com os mesmos dados da integração padrão, agora agrupado por consulta",
                false
            ],
            [
                "O envio dos logs do banco ao Datadog, o qual habilitaria a camada de consultas como efeito colateral",
                false
            ]
        ]
    },
    {
        "statement": "Na rede de óticas VisãoClara, o time quer priorizar otimizações de banco sem sair caçando manualmente em planos e métricas. Qual recurso do DBM apresenta melhorias sugeridas com o impacto estimado de cada uma?",
        "explanation": "O DBM Recommendations sugere melhorias, como índices a criar, com um indicador de severidade que destaca o maior impacto, dando ao time uma fila priorizada de trabalho. O Watchdog aponta anomalias de métricas e não é um gerador de recomendações de banco. Monitores de threshold apenas alarmam sobre condições e o produto não reescreve SQL automaticamente.",
        "topic": "DBM Recommendations",
        "domain": "Datadog Database Monitoring Fundamentals",
        "options": [
            [
                "DBM Recommendations, que sugere melhorias como índices com o impacto estimado",
                true
            ],
            [
                "O Watchdog de infraestrutura, que detecta anomalias nas métricas e propõe índices novos",
                false
            ],
            [
                "Os monitores de threshold, que comparam a latência média e geram sugestões de indexação",
                false
            ],
            [
                "A correção automática de consultas, que reescreve o SQL ruim e mede o ganho resultante",
                false
            ]
        ]
    },
    {
        "statement": "Na rede de academias ForjaFit, o Agent foi instalado no host da aplicação e o DBM aparece na lista de integrações, mas nenhuma instância de banco aparece na página do produto. Onde o time define host, porta e usuário da instância que o check vai monitorar?",
        "explanation": "A configuração da instância vive no arquivo yaml do check, dentro do diretório conf.d de configuração do Agent no host onde ele roda. Não existe cadastro de instância pela interface do DBM, o Agent não lê variáveis de ambiente do processo do banco e o DBM não é uma extensão do coletor de traces do APM.",
        "topic": "Arquivo de configuração do check",
        "domain": "Database Monitoring (DBM) Configuration and Setup",
        "options": [
            [
                "No yaml da integração, dentro do diretório conf.d de configuração do host do Agent",
                true
            ],
            [
                "Na interface do DBM, cadastrando cada instância com host e porta pelo formulário do produto",
                false
            ],
            [
                "Nas variáveis de ambiente do processo do banco, lidas pelo Agent no momento do boot",
                false
            ],
            [
                "No arquivo de configuração do coletor de traces, já que o DBM é uma extensão do APM",
                false
            ]
        ]
    },
    {
        "statement": "O time de streaming SonoraPlay habilitou o DBM para o SQL Server, mas a Query Metrics segue vazia. No comando de status do Agent, o check do banco aparece com erro de conexão recusada à instância. Qual é o primeiro passo?",
        "explanation": "Conexão recusada indica que o check não alcança a instância, então o caminho é validar a conectividade do host do Agent até o banco, conferindo endereço, porta e regras de rede no yaml. Reinstalar o Agent não resolve erro de rede, coletar logs do banco não corrige o acesso e trocar o usuário por um administrador não muda o fato de a porta estar inalcançável.",
        "topic": "Validação de conectividade",
        "domain": "Database Monitoring (DBM) Configuration and Setup",
        "options": [
            [
                "Validar a conectividade do host do Agent até a instância, conferindo endereço e porta",
                true
            ],
            [
                "Reinstalar o Agent na versão mais recente, pois o erro indica binário corrompido do check",
                false
            ],
            [
                "Habilitar a coleta de logs do banco para que os erros do check apareçam na plataforma",
                false
            ],
            [
                "Trocar o usuário do check pelo administrador do banco, já que a conexão foi recusada",
                false
            ]
        ]
    },
    {
        "statement": "No portal imobiliário CasaRedonda, o check conecta ao banco com sucesso e o status do Agent fica limpo, mas a Query Metrics segue vazia horas depois. O usuário do check foi criado só com permissão de conexão. O que falta?",
        "explanation": "Além de conectar, o DBM precisa de um usuário com as permissões de leitura que o engine exige sobre as views de sistema de atividade, senão o check sobe sem erro mas não coleta a camada de queries. O check não grava resultados em tabelas do banco, não há segunda conta alternando por ciclo e limite de conexões não explica a ausência total de métricas.",
        "topic": "Permissões do usuário do check",
        "domain": "Database Monitoring (DBM) Configuration and Setup",
        "options": [
            [
                "Conceder ao usuário as permissões de leitura que o engine exige nas views de sistema",
                true
            ],
            [
                "Dar permissão de escrita ao usuário, pois o check grava os resultados em tabelas próprias",
                false
            ],
            [
                "Criar um segundo usuário administrador e alternar entre as contas a cada ciclo de coleta",
                false
            ],
            [
                "Remover o limite de conexões do usuário, que estaria travando as consultas de monitoria",
                false
            ]
        ]
    },
    {
        "statement": "A casa de câmbio PrataFina roda o banco numa rede privada e o Agent em outro segmento. O status do Agent mostra timeout sempre que o check tenta alcançar a instância. Qual é o diagnóstico mais provável?",
        "explanation": "Timeout até a instância aponta para camada de rede bloqueando o tráfego entre o host do Agent e a porta do banco, o caso clássico de firewall ou roteamento entre segmentos. O Agent monitora bancos fora da sub-rede dele quando a rede permite, não há limite de uma instância por Agent e DNS do Datadog não entra nessa comunicação.",
        "topic": "Sintomas de setup quebrado",
        "domain": "Database Monitoring (DBM) Configuration and Setup",
        "options": [
            [
                "Regra de firewall ou rota bloqueando o tráfego do host do Agent até a porta do banco",
                true
            ],
            [
                "O Agent só alcança bancos na mesma sub-rede e precisa ser movido ao segmento do banco",
                false
            ],
            [
                "Limite de instâncias por Agent atingido, pois cada processo monitora no máximo um banco",
                false
            ],
            [
                "DNS do Datadog indisponível, o que impede o check de resolver o nome da instância alvo",
                false
            ]
        ]
    },
    {
        "statement": "Na operadora de saúde PlenaVida, o time quer clicar numa consulta lenta e descobrir qual endpoint e request da aplicação a originou. O que habilita essa correlação entre DBM e APM?",
        "explanation": "A correlação nasce do APM instrumentado na aplicação com a configuração que propaga o contexto, de modo que o sample da consulta carrega o trace_id e liga a execução ao request e ao endpoint. Gateway de API, logs de acesso do banco e dashboards alinhados por timestamp não criam esse vínculo entre consulta e requisição.",
        "topic": "Correlação entre DBM e APM",
        "domain": "Database Monitoring (DBM) Configuration and Setup",
        "options": [
            [
                "APM instrumentado na aplicação, com o contexto propagado até o sample carregar o trace",
                true
            ],
            [
                "A importação do catálogo de rotas do gateway, cruzando endpoints com as tabelas acessadas",
                false
            ],
            [
                "O envio dos logs de acesso do banco, que registram a rota HTTP de cada consulta executada",
                false
            ],
            [
                "Um dashboard compartilhado entre APM e DBM, que alinha os timestamps dos dois produtos",
                false
            ]
        ]
    },
    {
        "statement": "A fábrica de brinquedos MadeiraViva vai habilitar o DBM num PostgreSQL auto gerenciado pela primeira vez. Quais DUAS ações fazem parte do setup correto da integração? (Selecione DUAS opções.)",
        "explanation": "O setup pede um usuário dedicado de leitura com as permissões exigidas pelo engine para enxergar a atividade do banco e a validação do check no status do Agent antes de cobrar coleta na plataforma. Nada é instalado dentro do engine, o check não grava nada no banco e a integração de logs não é pré-requisito da camada de consultas.",
        "topic": "Setup do Database Monitoring",
        "domain": "Database Monitoring (DBM) Configuration and Setup",
        "options": [
            [
                "Criar um usuário de leitura com as permissões que o engine exige para o produto",
                true
            ],
            [
                "Validar que o check do banco está saudável no status do Agent após a configuração",
                true
            ],
            [
                "Instalar um segundo Agent dentro do servidor do banco para extrair as consultas",
                false
            ],
            [
                "Conceder permissão de escrita ao usuário do check para registrar as métricas coletadas",
                false
            ],
            [
                "Habilitar a integração de logs do banco, pré-requisito obrigatório da camada de consultas",
                false
            ]
        ]
    },
    {
        "statement": "Na indústria de cosméticos AuraDour, o DBA reclama que a coleta pesa num host sensível e quer reduzir o volume de execuções individuais que o DBM coleta. Onde esse ajuste é feito?",
        "explanation": "A calibragem da coleta fica nas configurações do check no yaml do Agent, onde o time ajusta o quanto capturar de execuções para equilibrar visibilidade e custo no host. Não existe frequência global de envio da organização para esse fim, o flush do log do banco não controla o check e o intervalo do dashboard só muda a leitura, não a coleta.",
        "topic": "Ajuste de settings de coleta",
        "domain": "Database Monitoring (DBM) Configuration and Setup",
        "options": [
            [
                "Nas configurações do check no yaml do Agent, calibrando a amostragem das execuções",
                true
            ],
            [
                "Na página da organização, reduzindo a frequência global de envio definida para o site",
                false
            ],
            [
                "No banco, ampliando o intervalo de flush do log de consultas lentas do próprio engine",
                false
            ],
            [
                "No dashboard do DBM, aumentando o intervalo de atualização dos widgets de consultas",
                false
            ]
        ]
    },
    {
        "statement": "A universidade SaberMais roda o mesmo schema em produção e em staging, mas na página do DBM as métricas das consultas dos dois ambientes chegam misturadas numa lista só. O que resolve a separação?",
        "explanation": "As tags aplicadas às instâncias monitoradas, como ambiente e nome do banco, viram filtros e dimensões na página do produto, separando produção de staging sem duplicar estrutura. Organizações separadas são desnecessárias para isso, renomear bases não cria a separação automática e agendar coleta em horários diferentes não divide a visualização.",
        "topic": "Verificação de coleta e tagging",
        "domain": "Database Monitoring (DBM) Configuration and Setup",
        "options": [
            [
                "Aplicar tags de ambiente e de banco às instâncias e filtrar por elas na página do DBM",
                true
            ],
            [
                "Criar duas organizações no Datadog, uma por ambiente, e alternar entre elas na análise",
                false
            ],
            [
                "Renomear as bases com prefixos por ambiente para o produto separar as consultas sozinho",
                false
            ],
            [
                "Agendar a coleta de staging fora do horário de pico para não misturar com a produção",
                false
            ]
        ]
    },
    {
        "statement": "O varejista pet Patotta usa uma instância gerenciada compatível com MySQL e quer o caminho mais curto para habilitar o DBM. O que a documentação oferece para bancos gerenciados comuns?",
        "explanation": "Para casos gerenciados comuns existe o quick install, um fluxo guiado que prepara o check e as permissões do jeito que o provedor espera. Nenhum componente é instalado dentro da instância gerenciada, não existe um agente de consultas separado do Agent tradicional e bancos gerenciados têm sim a camada completa de consultas.",
        "topic": "Quick install para bancos gerenciados",
        "domain": "Database Monitoring (DBM) Configuration and Setup",
        "options": [
            [
                "Um quick install guiado, que prepara o check e as permissões para casos gerenciados comuns",
                true
            ],
            [
                "Um script que instala o Agent dentro da instância gerenciada pelo console do próprio provedor",
                false
            ],
            [
                "Um agente leve de consultas, separado do Agent tradicional, usado só em bancos gerenciados",
                false
            ],
            [
                "Um modo apenas de métricas de servidor, único suportado quando o banco é gerenciado",
                false
            ]
        ]
    },
    {
        "statement": "A startup de entregas ZebraGo questiona se precisa instalar algo dentro do Oracle para o DBM funcionar. Como o produto coleta a telemetria das consultas?",
        "explanation": "O check roda no Datadog Agent, fora do engine, e consulta as views de sistema pela conexão configurada; nenhum componente do Datadog é implantado dentro do banco (o setup cria apenas objetos de leitura). Não há coletor interno exportando arquivos, o produto não depende dos agentes do fabricante do banco nem usa triggers nas tabelas de sistema para alimentar filas de eventos.",
        "topic": "Arquitetura de coleta do DBM",
        "domain": "Database Monitoring (DBM) Configuration and Setup",
        "options": [
            [
                "O check roda no Datadog Agent fora do engine e consulta as views de sistema pela conexão",
                true
            ],
            [
                "Um coletor é implantado dentro do engine e exporta arquivos que o Agent lê periodicamente",
                false
            ],
            [
                "O produto usa os agentes do fabricante do banco e apenas importa os relatórios que eles geram",
                false
            ],
            [
                "A coleta depende de triggers criados nas tabelas de sistema, que alimentam uma fila de eventos",
                false
            ]
        ]
    },
    {
        "statement": "No varejista CasaMonte, o dashboard da integração padrão mostra conexões e locks do MySQL, mas a Query Metrics do DBM está vazia e o status do Agent não acusa erro algum. O que provavelmente faltou?",
        "explanation": "Métricas do servidor presentes com Query Metrics vazia e check saudável indicam que a configuração de Database Monitoring não foi habilitada no yaml do check, então só a coleta padrão roda. Não é questão de versão de dashboard nem de tempo de população, e os dois níveis de coleta convivem na mesma instância sem conflito.",
        "topic": "Sintomas de setup quebrado",
        "domain": "Database Monitoring (DBM) Configuration and Setup",
        "options": [
            [
                "Habilitar a configuração de Database Monitoring no yaml do check daquela instância",
                true
            ],
            [
                "Atualizar o dashboard para a versão do DBM, que substitui os widgets da integração padrão",
                false
            ],
            [
                "Aguardar o primeiro ciclo completo de retenção, pois a Query Metrics demora horas a popular",
                false
            ],
            [
                "Desativar a integração padrão, já que as duas coletas não podem ligar a mesma instância",
                false
            ]
        ]
    },
    {
        "statement": "A instaladora de energia solar HelioDomus tem três instâncias de PostgreSQL no mesmo host, cada uma em uma porta diferente. Como o time configura o Agent para monitorar as três?",
        "explanation": "O yaml do check aceita um bloco de configuração por instância, cada qual com host, porta e credenciais próprios, e um único Agent coleta as três. Não é preciso um processo por instância, o check não descobre automaticamente portas não configuradas e não existe campo de lista de instâncias extras em um único bloco.",
        "topic": "Múltiplas instâncias no check",
        "domain": "Database Monitoring (DBM) Configuration and Setup",
        "options": [
            [
                "Um bloco de configuração por instância no yaml, com host, porta e usuário próprios",
                true
            ],
            [
                "Três Agentes instalados, um por instância, pois cada processo monitora uma única porta",
                false
            ],
            [
                "Apenas a instância da porta padrão, já que o check descobre as outras portas sozinho",
                false
            ],
            [
                "Um bloco único com a porta principal e a lista das demais instâncias num campo anexo",
                false
            ]
        ]
    },
    {
        "statement": "Na operadora de turismo RotaMares, o time quer achar, nos últimos trinta dias, a consulta normalizada que consumiu mais tempo total do banco. Qual recurso do DBM responde isso diretamente?",
        "explanation": "A Query Metrics agrega por consulta normalizada a duração e o número de execuções, permitindo ordenar pelo tempo total acumulado no período. Samples mostram execuções individuais sem agregação, métricas de servidor não enxergam consultas e logs exigiriam agregação manual de algo que o produto já entrega pronto.",
        "topic": "Query Metrics",
        "domain": "Metrics, Performance, and Query Analysis",
        "options": [
            [
                "A Query Metrics, que agrega por consulta normalizada a duração e as execuções dela",
                true
            ],
            [
                "Os Query Samples, que listam todas as execuções individuais sem qualquer tipo de agregação",
                false
            ],
            [
                "As métricas de servidor da integração padrão, que somam o tempo de todas as consultas juntas",
                false
            ],
            [
                "Os logs do banco no Datadog, que precisam ser agrupados por consulta manualmente pelo time",
                false
            ]
        ]
    },
    {
        "statement": "O laboratório de análises LabUmbra investiga uma lentidão intermitente e quer inspecionar uma execução real da consulta, com o plano que o banco escolheu naquela ocasião exata. O que o time deve abrir?",
        "explanation": "O Query Sample registra uma execução individual com o explain plan real daquela ocorrência, que é o artefato certo para o caso. A Query Metrics agrega e não guarda plano médio diário, o dashboard de recursos infere consumo de host e monitores de anomalia não reconstroem planos em staging.",
        "topic": "Query Samples",
        "domain": "Metrics, Performance, and Query Analysis",
        "options": [
            [
                "Um Query Sample do período, que registra a execução individual e o explain plan dela",
                true
            ],
            [
                "A Query Metrics da consulta, que mostra a média diária dos planos de execução utilizados",
                false
            ],
            [
                "O dashboard de recursos do host, que infere o plano pela curva de consumo de CPU do banco",
                false
            ],
            [
                "Um monitor de anomalia sobre a consulta, que recria o plano em um ambiente de staging",
                false
            ]
        ]
    },
    {
        "statement": "Na rede de cinemas CineNova, uma mesma consulta normalizada ora roda em 40 ms, ora em 4 s, e o time suspeita de planos de execução diferentes para a mesma forma lógica. Como o DBM confirma a suspeita?",
        "explanation": "Comparando o explain plan de samples lentos e rápidos da mesma consulta normalizada, o time vê se o banco escolheu estratégias distintas em cada ocasião. Não é preciso executar explain manual em staging, a Query Metrics não guarda plano médio por dia e os literais originais não estão guardados no sample por causa da obfuscação.",
        "topic": "Comparação de explain plans",
        "domain": "Metrics, Performance, and Query Analysis",
        "options": [
            [
                "Comparando o explain plan de samples lentos e rápidos da mesma consulta normalizada",
                true
            ],
            [
                "Executando a consulta em staging com explain manual durante a janela de pico do banco",
                false
            ],
            [
                "Consultando a Query Metrics, que guarda o plano médio de cada dia para essa comparação",
                false
            ],
            [
                "Reproduzindo a consulta com os literais originais, guardados no sample pelo próprio Agent",
                false
            ]
        ]
    },
    {
        "statement": "No delivery PratoCorre, a CPU do host do banco subiu junto com a latência média das consultas, mas nenhuma query mudou de plano, de throughput ou de posição no top de tempo total. Qual é a leitura mais provável?",
        "explanation": "Sem regressão de plano, de volume ou de ranking das consultas, o quadro aponta para crescimento do workload geral, com mais execução concorrente disputando os mesmos recursos do host. A Query Metrics não subnotifica throughput por CPU alta, planos aparecem nos samples independentemente de serem lentos e a coleta não rouba CPU a ponto de explicar o quadro.",
        "topic": "Recursos e workload",
        "domain": "Metrics, Performance, and Query Analysis",
        "options": [
            [
                "O workload geral cresceu e as consultas disputam recursos, sem um vilão isolado",
                true
            ],
            [
                "A Query Metrics está subnotificando throughput e há consultas novas fora do radar",
                false
            ],
            [
                "O explain plan mudou sem registro, pois planos só aparecem nos samples mais lentos",
                false
            ],
            [
                "A coleta duplicada da integração padrão consumiu a CPU que faltava para o banco",
                false
            ]
        ]
    },
    {
        "statement": "O p95 do endpoint de checkout no aplicativo do BancoCerrado piorou e o time quer descer do request até a consulta de banco responsável pela degradação. Qual caminho o Datadog oferece?",
        "explanation": "Com o APM instrumentado e a correlação habilitada, o sample da consulta carrega o trace_id, então o time parte da trace do request e chega à consulta exata que segurou o tempo. Cruzar horários na mão, comparar CPU com rps ou garimpar logs é leitura indireta do mesmo problema que a correlação resolve com um clique.",
        "topic": "Correlação de consulta com request",
        "domain": "Metrics, Performance, and Query Analysis",
        "options": [
            [
                "Abrir a trace do request e seguir até o sample da consulta correlacionada no DBM",
                true
            ],
            [
                "Cruzar manualmente o horário do pico com o top de consultas por throughput do banco",
                false
            ],
            [
                "Comparar o dashboard de CPU do host com o gráfico de requisições por segundo do endpoint",
                false
            ],
            [
                "Procurar no Log Explorer as consultas lentas emitidas pelo processo do checkout",
                false
            ]
        ]
    },
    {
        "statement": "A tecelagem EstofaBem abriu investigação por lentidão difusa no banco de pedidos. Quais DUAS práticas combinam os recursos do DBM nessa análise? (Selecione DUAS opções.)",
        "explanation": "O fluxo recomendado começa na Query Metrics para localizar a consulta normalizada cuja latência regrediu no tempo e continua nos samples do período degradado para inspecionar os planos das execuções reais. Execuções com literais distintos pertencem à mesma consulta normalizada, atualizar dashboard não captura nada e recalcular percentis fora do produto duplica o que já vem pronto.",
        "topic": "Fluxo de análise com QM e samples",
        "domain": "Metrics, Performance, and Query Analysis",
        "options": [
            [
                "Usar a Query Metrics para achar a consulta normalizada cuja latência regrediu no tempo",
                true
            ],
            [
                "Abrir samples do período degradado para inspecionar os planos das execuções reais",
                true
            ],
            [
                "Comparar execuções com literais distintos como consultas separadas para achar padrões",
                false
            ],
            [
                "Ajustar o dashboard para atualizar a cada minuto e capturar a consulta no instante exato",
                false
            ],
            [
                "Exportar a Query Metrics para o data lake e recalcular os percentis fora do Datadog",
                false
            ]
        ]
    },
    {
        "statement": "No shopping PraçaMistica, o time ordena a lista de consultas pelo tempo total acumulado em vez da latência isolada de cada execução. Por que essa ordem prioriza melhor o trabalho de otimização?",
        "explanation": "Uma consulta mediana executada milhões de vezes pode acumular mais tempo total que uma consulta lenta e rara, então ordenar pelo acumulado aponta onde a otimização devolve mais tempo ao banco. O total não desconta paralelismo nem mede no banco enquanto a latência vem do sample; essas diferenças inventadas não sustentam a priorização.",
        "topic": "Priorização por tempo total",
        "domain": "Metrics, Performance, and Query Analysis",
        "options": [
            [
                "Uma consulta mediana muito executada pode somar mais tempo que uma lenta rara",
                true
            ],
            [
                "O tempo total já desconta o overhead das consultas que o banco executa em paralelo",
                false
            ],
            [
                "A latência isolada ignora esperas por lock, que apenas o total acumulado consegue captar",
                false
            ],
            [
                "O total é medido dentro do banco, enquanto a latência vem estimada no sample do Agent",
                false
            ]
        ]
    },
    {
        "statement": "O SaaS de folha de pagamento Nomina quer reproduzir fora do horário de pico o problema visto em um sample específico de consulta. Quais informações do sample apoiam essa reprodução?",
        "explanation": "O sample traz a consulta normalizada com seu contexto, a duração registrada e o explain plan daquela execução, o suficiente para montar um cenário equivalente de teste. Os literais originais não são guardados por causa da obfuscação, não existe snapshot do buffer pool no sample e ele não lista os endpoints que rodaram a mesma consulta na janela.",
        "topic": "Conteúdo do Query Sample",
        "domain": "Metrics, Performance, and Query Analysis",
        "options": [
            [
                "A consulta normalizada com contexto, a duração e o plano daquela execução registrada",
                true
            ],
            [
                "Os literais originais completos, guardados pelo Agent para permitir a execução idêntica",
                false
            ],
            [
                "O snapshot completo do buffer pool do banco no instante da coleta daquela execução",
                false
            ],
            [
                "A lista de todos os endpoints que executaram a mesma consulta na mesma janela de tempo",
                false
            ]
        ]
    },
    {
        "statement": "No portal de jogos NuvemJoga, as métricas de servidor mostram pico de conexões abertas no banco, mas a latência média das consultas segue estável e o top de tempo total não muda. O que esse padrão sugere?",
        "explanation": "Pressão na camada de conexões com consultas estáveis sugere problema de concorrência de sessões e não uma consulta específica regredida, o que direciona a investigação para pool e gerência de conexões. Média estável com top constante não indica regressão escondida, o quadro não é falha de coleta e saturação de disco é outra hipótese sem relação.",
        "topic": "Leitura de workload e conexões",
        "domain": "Metrics, Performance, and Query Analysis",
        "options": [
            [
                "Um problema de camada de conexões, e não uma consulta específica que regrediu",
                true
            ],
            [
                "Uma regressão de plano mascarada pela média, que esconde as execuções do horário de pico",
                false
            ],
            [
                "Uma falha de coleta, pois conexões altas com latência estável não podem coexistir no banco",
                false
            ],
            [
                "Uma saturação de disco do host, que a integração padrão deixa de expor em bancos gerenciados",
                false
            ]
        ]
    },
    {
        "statement": "A saneadora AquaSerena quer ser avisada quando a latência típica de uma consulta crítica do faturamento passar de um limite definido. Qual construção atende de forma mais direta?",
        "explanation": "Um monitor com threshold sobre a métrica de latência da consulta no DBM avisa quando o limite é violado, exatamente o pedido. Dashboard monitorado visualmente não gera aviso, anomalia de CPU do host é proxy indireto e relatório semanal chega tarde demais para uma condição de agora.",
        "topic": "Monitores sobre query metrics",
        "domain": "Dashboards, Alerts, and Visualization",
        "options": [
            [
                "Um monitor com threshold sobre a métrica de latência daquela consulta no produto DBM",
                true
            ],
            [
                "Um dashboard atualizado por minuto, inspecionado visualmente pelo plantão de fins de semana",
                false
            ],
            [
                "Um monitor de anomalia na CPU do host, como proxy do comportamento das consultas de faturamento",
                false
            ],
            [
                "Um relatório agendado semanal com o top de consultas por latência média do período fechado",
                false
            ]
        ]
    },
    {
        "statement": "O ecommerce Kapivar sofre com alertas de banco barulhentos: todo feriado e toda promoção dispara falso positivo de latência alta. Quais DUAS práticas reduzem esse ruído? (Selecione DUAS opções.)",
        "explanation": "Detectar anomalia com aprendizado da sazonalidade do workload e calibrar thresholds por faixa de horário respeitam os picos esperados do negócio, cortando falsos positivos. Elevar o limite até parar de alertar cega o monitor, alertar sample a sample transforma volume em ruído e desligar monitores no fim de semana é abandonar a cobertura.",
        "topic": "Ruído e sazonalidade de alertas",
        "domain": "Dashboards, Alerts, and Visualization",
        "options": [
            [
                "Trocar thresholds fixos por detecção de anomalia ajustada à sazonalidade do workload",
                true
            ],
            [
                "Calibrar os thresholds por faixa de horário para respeitar os picos esperados do negócio",
                true
            ],
            [
                "Elevar o limite até o alerta parar de disparar e manter o valor fixo daquele dia em diante",
                false
            ],
            [
                "Alertar sobre cada Query Sample individualmente e decidir caso a caso durante o plantão",
                false
            ],
            [
                "Desligar os monitores de banco nos fins de semana e religá-los na segunda de manhã",
                false
            ]
        ]
    },
    {
        "statement": "No consórcio RodaGrande, operações de UPDATE travam em horários aparentemente aleatórios e os timeouts se espalham pela aplicação. Onde o time confirma quem segura o lock que bloqueia as demais?",
        "explanation": "A visualização de atividade do banco no DBM mostra as sessões e o bloqueio entre elas, permitindo identificar quem segura o lock e quem espera. Somar tempo de escritas por hora não aponta a sessão bloqueante, logs da aplicação não registram transações do banco e pico de conexões do host não identifica o processo que trava os demais.",
        "topic": "Blocking e locks",
        "domain": "Database Troubleshooting and Optimization",
        "options": [
            [
                "Na atividade de consultas do DBM, identificando a sessão que bloqueia as que esperam",
                true
            ],
            [
                "Na Query Metrics somando o tempo das consultas de escrita agrupadas por hora do dia",
                false
            ],
            [
                "Nos logs da aplicação, que registram qual sessão do banco iniciou cada transação travada",
                false
            ],
            [
                "No monitor de conexões do host, cujo pico indica qual processo segura o lock no momento",
                false
            ]
        ]
    },
    {
        "statement": "A processadora de pagamentos DeltaPix teve regressão de latência depois de um deploy que trocou o lugar de uma consulta no código. Quais DUAS ações de causa raiz usam o DBM? (Selecione DUAS opções.)",
        "explanation": "Comparar a Query Metrics da consulta normalizada antes e depois do deploy marca quando a latência mudou, e abrir samples do período afetado revela se o explain plan mudou com a nova chamada. Reiniciar o banco destrói a evidência, elevar CPU apenas mascara e a consulta antiga segue coletada mesmo fora do código.",
        "topic": "Investigação de regressão de query",
        "domain": "Database Troubleshooting and Optimization",
        "options": [
            [
                "Comparar a Query Metrics da consulta normalizada antes e depois do deploy no tempo",
                true
            ],
            [
                "Abrir samples do período afetado para ver se o explain plan mudou com a nova chamada",
                true
            ],
            [
                "Reiniciar o banco para invalidar os planos em cache e medir a latência logo em seguida",
                false
            ],
            [
                "Elevar a CPU da instância para absorver a regressão enquanto o time audita o código",
                false
            ],
            [
                "Ignorar a consulta antiga, pois consultas removidas do código ficam fora da coleta",
                false
            ]
        ]
    },
    {
        "statement": "Na rede de supermercados SuperPonta, o time abriu a Query Metrics do DBM e encontra a entrada SELECT * FROM produtos WHERE setor = ?, somando milhares de execuções. O que cada entrada dessa listagem representa no produto?",
        "explanation": "Cada entrada da Query Metrics corresponde a uma query normalizada, que agrega as execuções com a mesma forma lógica, somando contagem, latência e tempo total. As execuções individuais, com seu contexto, ficam nos Query Samples. O plano vigente aparece no sample de cada execução, e sugestões de otimização são papel das DBM Recommendations.",
        "topic": "Query Metrics",
        "domain": "Datadog Database Monitoring Fundamentals",
        "options": [
            [
                "Uma query normalizada, que agrega as métricas de todas as execuções com a mesma forma lógica da consulta.",
                true
            ],
            [
                "Uma única execução real da consulta, escolhida pelo produto por ser a mais lenta dentro do período analisado.",
                false
            ],
            [
                "O plano de execução vigente da consulta no banco, atualizado sempre que o otimizador troca de estratégia de acesso.",
                false
            ],
            [
                "Uma recomendação de otimização da consulta, gerada a partir do histórico acumulado do banco monitorado.",
                false
            ]
        ]
    },
    {
        "statement": "Na Vinícola Cerro Alto, a consulta de estoque roda o dia inteiro com filtros diferentes, e o time quer acompanhar se ela fica mais lenta semana a semana. Qual característica do DBM sustenta esse acompanhamento de tendência?",
        "explanation": "A normalização substitui os literais por marcadores e agrupa na mesma entrada as execuções com a mesma forma lógica. Isso permite acompanhar a evolução de latência e tempo total da consulta ao longo do tempo, mesmo com valores diferentes a cada execução. Os valores não são gravados em relatório separado, o produto não guarda apenas a execução mais lenta do dia e não existe coleta duplicada para comparação manual.",
        "topic": "Tendência de query normalizada",
        "domain": "Datadog Database Monitoring Fundamentals",
        "options": [
            [
                "A normalização agrupa as execuções de mesma forma lógica, permitindo acompanhar a tendência da consulta ao longo do tempo.",
                true
            ],
            [
                "A gravação de todas as literais usadas em cada execução, exibidas em relatório separado para comparar semanas.",
                false
            ],
            [
                "O armazenamento apenas da execução mais lenta de cada dia, escolhida como referência para a comparação entre semanas do período.",
                false
            ],
            [
                "A coleta duplicada de cada execução com valor diferente de filtro, que o time compara manualmente no histórico do produto.",
                false
            ]
        ]
    },
    {
        "statement": "Na Seguros Baliza, o time de segurança perguntou como o DBM trata os valores das consultas coletadas: a listagem aparece agrupada e sem os literais visíveis. Como normalização e obfuscação se relacionam nessa coleta?",
        "explanation": "São mecanismos complementares que atuam sobre as literais no momento da coleta: a normalização troca os valores por marcadores para agrupar a forma lógica, e a obfuscação garante que dados sensíveis não sejam expostos. Nada é criptografado com chave da conta, os papéis não se invertem e os valores completos não ficam guardados no Agent esperando retenção.",
        "topic": "Obfuscação e normalização",
        "domain": "Datadog Database Monitoring Fundamentals",
        "options": [
            [
                "A normalização troca literais por marcadores para agrupar a forma lógica, e a obfuscação impede a exposição dos valores reais.",
                true
            ],
            [
                "A normalização criptografa os valores com chave da conta, e a obfuscação apenas esconde a exibição na interface do produto.",
                false
            ],
            [
                "A obfuscação agrupa as consultas semelhantes entre si, enquanto a normalização remove dados pessoais antes do envio ao produto.",
                false
            ],
            [
                "As duas atuam apenas na interface, pois os valores completos continuam guardados no Agent até o fim da retenção configurada.",
                false
            ]
        ]
    },
    {
        "statement": "No Hospital Vale Sereno, a aplicação propaga contexto de APM e a correlação com o DBM está ativa. Ao abrir um Query Sample de uma execução lenta do prontuário, qual informação adicional fica disponível para o time de plantão?",
        "explanation": "Com a correlação ativa, o sample carrega o vínculo com o trace da requisição, permitindo navegar até o request e o endpoint que originaram a execução. O usuário de coleta é um dado da configuração do check, a média de latência pertence às Query Metrics e sugestões de índice são entregues pelas DBM Recommendations. Nenhuma dessas fontes depende do plantão para aparecer.",
        "topic": "Correlação com APM",
        "domain": "Datadog Database Monitoring Fundamentals",
        "options": [
            [
                "A ligação com o trace, o request e o endpoint da aplicação que originaram aquela execução no banco.",
                true
            ],
            [
                "O nome do usuário de coleta que o Agent utilizou na conexão com o banco no momento daquela execução capturada.",
                false
            ],
            [
                "A média de latência da consulta normalizada na última hora de funcionamento do banco monitorado.",
                false
            ],
            [
                "A lista de índices recomendados pelo produto para reduzir o custo da consulta naquele banco monitorado.",
                false
            ]
        ]
    },
    {
        "statement": "A fintech Carteira Zetta está ativando o DBM e quer entender quais fontes compõem a camada de queries do produto. Quais DUAS fontes fazem parte dessa camada? (Selecione DUAS opções.)",
        "explanation": "A camada de queries do DBM é formada pelas Query Metrics, agregadas por query normalizada, e pelos Query Samples, execuções individuais com explain plan. Métricas de hardware do host pertencem à camada do servidor entregue pela integração padrão, eventos de RUM vêm do navegador e logs de auditoria do SGBD não são fonte do produto.",
        "topic": "Camadas de telemetria do DBM",
        "domain": "Datadog Database Monitoring Fundamentals",
        "options": [
            [
                "Query Metrics, com métricas agregadas por query normalizada, como latência e total de execuções.",
                true
            ],
            [
                "Query Samples, com execuções individuais acompanhadas do explain plan capturado na execução.",
                true
            ],
            [
                "As métricas de hardware do host do banco, como CPU, memória e uso de disco das partições do servidor.",
                false
            ],
            [
                "Os eventos de RUM coletados no navegador dos clientes nos portais públicos da companhia.",
                false
            ],
            [
                "Os logs de auditoria do SGBD, reprocessados pelo produto para reconstruir o histórico de acessos ao banco.",
                false
            ]
        ]
    },
    {
        "statement": "A Cooperativa Cabo Norte migrou o banco para uma instância gerenciada compatível com PostgreSQL, sem acesso ao host do banco. Onde o Agent que coleta os dados do DBM deve rodar nesse cenário?",
        "explanation": "O DBM nada executa dentro do engine: a coleta é feita por um check do Agent que conecta à instância por rede com usuário de leitura. Em bancos gerenciados, o Agent roda em um host externo que alcance a instância, como uma máquina da própria conta. O produto não usa API do provedor como mecanismo de coleta nem exige compartilhar o processo com a aplicação.",
        "topic": "Instalação do Agent para o DBM",
        "domain": "Database Monitoring (DBM) Configuration and Setup",
        "options": [
            [
                "Em um host externo com acesso de rede à instância, porque nada do DBM roda dentro do engine gerenciado.",
                true
            ],
            [
                "Dentro do próprio engine gerenciado, como rotina agendada que o provedor executa em cada instância do banco.",
                false
            ],
            [
                "Apenas no host da aplicação, já que o Agent precisa compartilhar o mesmo processo do servidor web principal.",
                false
            ],
            [
                "Em qualquer host da conta, sem alcançar a instância, pois a coleta do DBM usa a API pública do provedor.",
                false
            ]
        ]
    },
    {
        "statement": "Na Gráfica Ponto Final, o check do MySQL já existe no conf.d do Agent com host, porta e usuário, mas apenas as métricas de servidor chegam ao produto. Para ativar a camada de queries do DBM, o que fazer nesse arquivo?",
        "explanation": "O DBM se habilita no próprio check do banco, ativando a opção de Database Monitoring na configuração e mantendo os dados de conexão existentes. O usuário continua sendo de leitura, com os grants exigidos por engine, a integração padrão segue no arquivo convivendo com o DBM e não existe servidor de métricas separado para a camada de queries.",
        "topic": "Ativação do DBM no check",
        "domain": "Database Monitoring (DBM) Configuration and Setup",
        "options": [
            [
                "Ativar a opção de Database Monitoring na configuração do check, mantendo os dados de conexão já existentes.",
                true
            ],
            [
                "Substituir o usuário do check por uma conta com permissão de escrita, exigida pela coleta das queries do banco.",
                false
            ],
            [
                "Remover o bloco da integração padrão do arquivo, pois as duas coletas não podem conviver no mesmo check do Agent.",
                false
            ],
            [
                "Apontar o check para o servidor de métricas do produto, que é o responsável pela camada de queries do DBM.",
                false
            ]
        ]
    },
    {
        "statement": "No Estúdio Kraken Games, a aplicação é instrumentada com APM, mas os Query Samples chegam sem vínculo com traces. O que o time precisa garantir para que os samples passem a carregar o contexto do request?",
        "explanation": "A correlação entre DBM e APM exige a aplicação instrumentada, o contexto de trace propagado até as chamadas de banco e a configuração adequada da correlação. Sem isso, o sample chega sem o vínculo com o trace. Reinstalar o Agent no host do banco, ativar log collection do SGBD ou redefinir o serviço raiz dos traces não criam esse vínculo.",
        "topic": "Correlação entre DBM e APM",
        "domain": "Database Monitoring (DBM) Configuration and Setup",
        "options": [
            [
                "Garantir que o contexto do trace seja propagado pela aplicação até as chamadas de banco e que a correlação esteja configurada.",
                true
            ],
            [
                "Reinstalar o Agent no mesmo host do servidor de banco, garantindo a leitura do contexto de trace diretamente de dentro do engine.",
                false
            ],
            [
                "Ativar o log collection do banco, pois o trace_id só circula nas linhas de log geradas pelo próprio SGBD.",
                false
            ],
            [
                "Recriar o serviço de APM do zero, com o banco definido como serviço raiz de todos os traces gerados pela aplicação.",
                false
            ]
        ]
    },
    {
        "statement": "No Banco Tridente, após um rodízio de senhas, o status do Agent passou a exibir erro de autenticação do usuário do check ao alcançar o PostgreSQL. O que o time deve revisar primeiro?",
        "explanation": "Erro de autenticação aponta para a credencial: a senha do usuário de coleta trocada precisa ser atualizada no arquivo do check. Regra de firewall produz timeout, não autenticação recusada, e grants insuficientes conectam com sucesso e deixam a coleta vazia. Versão do Agent não é o caminho para senha rotativa.",
        "topic": "Troubleshooting de autenticação do check",
        "domain": "Database Monitoring (DBM) Configuration and Setup",
        "options": [
            [
                "As credenciais do usuário de coleta no arquivo de configuração do check, atualizando a senha que foi trocada.",
                true
            ],
            [
                "As regras de firewall entre o host do Agent e a instância, que passaram a bloquear a porta usada pelo banco.",
                false
            ],
            [
                "Os grants do usuário no banco, pois a autenticação falha quando faltam permissões de leitura nas views do engine.",
                false
            ],
            [
                "A versão do Agent instalada no host, pois senhas rotativas só têm suporte nas versões mais recentes do check.",
                false
            ]
        ]
    },
    {
        "statement": "No clube de assinaturas VinilBox, o time esperava encontrar todas as execuções da consulta de pesquisa, mas apenas parte delas aparece como Query Sample. Como o produto coleta esses samples?",
        "explanation": "Os samples são uma amostragem seletiva, que prioriza as execuções mais lentas e frequentes, com taxa ajustável nas configurações do check. O agregado completo da consulta fica nas Query Metrics. Ausência de sample não indica perda de transmissão, samples não se limitam a execuções com erro e não existe política de uma execução por dia.",
        "topic": "Coleta de Query Samples",
        "domain": "Database Monitoring (DBM) Configuration and Setup",
        "options": [
            [
                "De forma seletiva, priorizando as execuções mais lentas e frequentes, com taxa ajustável nas configurações.",
                true
            ],
            [
                "De forma integral, e a ausência de execuções indica perda de dados na transmissão entre o Agent e a plataforma.",
                false
            ],
            [
                "Somente as execuções que terminaram com erro no banco, já que os samples existem para investigar falhas de escrita.",
                false
            ],
            [
                "Somente a primeira execução de cada query normalizada a cada dia, escolhida pelo produto como referência do período.",
                false
            ]
        ]
    },
    {
        "statement": "No frigorífico FrigoSerra, o Agent já coleta o PostgreSQL com o DBM ativado e agora a equipe vai incluir o Oracle do ERP, que roda em outro host da rede. Como essa inclusão é feita?",
        "explanation": "Cada engine tem o próprio check no conf.d do Agent, então incluir o Oracle significa configurar o check desse engine com host, porta e usuário adequados, convivendo com o check do PostgreSQL no mesmo Agent. Trocar a porta do bloco existente não converte um check no outro, a página do produto não cadastra instâncias de banco e nada do DBM é instalado dentro do servidor do Oracle.",
        "topic": "Configuração de check por engine",
        "domain": "Database Monitoring (DBM) Configuration and Setup",
        "options": [
            [
                "Configurando o check do Oracle no conf.d do Agent, com usuário e permissões próprios desse engine.",
                true
            ],
            [
                "Trocando apenas a porta no bloco do check do PostgreSQL, porque um único check atende qualquer engine pela rede.",
                false
            ],
            [
                "Cadastrando o Oracle pelo formulário da página do DBM, que replica o check no Agent no ciclo de coleta seguinte.",
                false
            ],
            [
                "Instalando um segundo Agent dentro do servidor do Oracle, dedicado à coleta das queries do ERP em produção.",
                false
            ]
        ]
    },
    {
        "statement": "A indústria de vidros CristaLume vai ativar o DBM no SQL Server e definiu como a conta de coleta deve ser criada antes do setup. Quais DUAS práticas são corretas para essa conta? (Selecione DUAS opções.)",
        "explanation": "A conta de coleta deve ser dedicada ao monitoramento e de somente leitura, com as permissões que o engine exige sobre as views de sistema de atividade. Reutilizar a credencial da aplicação mistura responsabilidades e dificulta o rodízio de senha, superusuário viola o privilégio mínimo e escrita em schema auxiliar não existe no produto, que nada grava no banco monitorado.",
        "topic": "Usuário de coleta do DBM",
        "domain": "Database Monitoring (DBM) Configuration and Setup",
        "options": [
            [
                "Criar um usuário dedicado ao monitoramento, separado das credenciais que a aplicação usa no banco.",
                true
            ],
            [
                "Conceder acesso de somente leitura, com as permissões que o engine exige nas views de sistema.",
                true
            ],
            [
                "Conceder privilégio de superusuário desde o início, garantindo acesso a qualquer view interna do engine.",
                false
            ],
            [
                "Reutilizar a credencial da aplicação no check, reduzindo o número de contas mantidas no cofre de senhas.",
                false
            ],
            [
                "Dar permissão de escrita em um schema auxiliar, onde o Agent registra as consultas coletadas a cada ciclo.",
                false
            ]
        ]
    },
    {
        "statement": "No aerotáxi AsaNorte, a latência média da consulta de roteiro dobrou na última semana, mas o tempo total acumulado dela caiu pela metade no mesmo período. Qual é a leitura correta desse padrão?",
        "explanation": "O tempo total acumulado resulta da latência média multiplicada pelo número de execuções, então média em alta com total em queda só é possível com bem menos execuções no período. A leitura correta é que a consulta roda menos vezes e cada execução ficou mais lenta. Não há artefato de janela de coleta, paralelismo do banco dividindo o total nem perda de execuções rápidas na coleta.",
        "topic": "Latência média x tempo total",
        "domain": "Metrics, Performance, and Query Analysis",
        "options": [
            [
                "A consulta está rodando menos vezes, e cada execução ficou mais lenta que antes.",
                true
            ],
            [
                "A consulta acelerou de verdade, e a média alta é apenas um artefato da janela de coleta.",
                false
            ],
            [
                "O banco passou a rodar a consulta em paralelo, dividindo o tempo total entre os ciclos de coleta.",
                false
            ],
            [
                "A coleta perdeu as execuções rápidas, inflando a média e derrubando o total acumulado do período.",
                false
            ]
        ]
    },
    {
        "statement": "No aplicativo de mobilidade MobiLeve, um Query Sample da busca de motoristas por região demorou 6 s e o time abriu o explain plan capturado nele. O que esse plano entrega para a investigação?",
        "explanation": "O explain plan do sample mostra a estratégia de acesso que o otimizador escolheu naquela execução, como uma varredura completa onde se esperava um índice, apontando a causa da lentidão. Ele não mede as etapas da aplicação, não recupera os literais dos filtros, que foram obfuscados, e não traz contagem de execuções, dado agregado da Query Metrics.",
        "topic": "Explain plan",
        "domain": "Metrics, Performance, and Query Analysis",
        "options": [
            [
                "A estratégia de acesso escolhida pelo otimizador naquela execução, como varredura em vez de índice.",
                true
            ],
            [
                "O tempo gasto em cada etapa da requisição dentro da aplicação, medido ponto a ponto pelos spans do trace.",
                false
            ],
            [
                "A lista de valores reais usados nos filtros da consulta, recuperados do buffer do banco pelo Agent durante o ciclo.",
                false
            ],
            [
                "O número de vezes que a mesma consulta normalizada rodou na última hora no banco monitorado pelo check.",
                false
            ]
        ]
    },
    {
        "statement": "No varejo de móveis LarMontado, duas execuções da mesma consulta normalizada demoraram 30 ms e 12 s, e os explain plans capturados nos dois Query Samples são idênticos. O que esse quadro indica?",
        "explanation": "Com o mesmo plano de acesso, a diferença de duração não vem da estratégia escolhida pelo otimizador e sim do que aconteceu durante a execução, como espera por lock, contenção de recursos ou concorrência naquele momento. A investigação deve olhar a atividade do banco na janela da execução lenta. Troca de plano não ocorreu, a normalização agrupou corretamente a mesma forma lógica e o produto não demora horas a registrar os planos.",
        "topic": "Durações divergentes com mesmo plano",
        "domain": "Metrics, Performance, and Query Analysis",
        "options": [
            [
                "A diferença vem de espera ou contenção na execução, e não da estratégia de acesso do plano.",
                true
            ],
            [
                "O otimizador trocou de plano entre as execuções, e o sample mais rápido não registrou a troca.",
                false
            ],
            [
                "A normalização agrupou formas lógicas distintas, comparando execuções que não são equivalentes.",
                false
            ],
            [
                "O plano capturado está desatualizado, pois o produto só renova os explain plans a cada poucas horas.",
                false
            ]
        ]
    },
    {
        "statement": "A galeria online Pincelada quer acompanhar, semana a semana, se a consulta de listagem de obras está sendo executada mais ou menos vezes pelos visitantes do site. Onde essa informação aparece no DBM?",
        "explanation": "A Query Metrics agrega por consulta normalizada o número de execuções ao longo do tempo, exatamente o dado de volume semanal pedido. Samples são amostragem de execuções individuais e não servem de censo, métricas de servidor somam todos os tipos de consulta juntos e Recommendations estimam melhorias, não o volume futuro de execuções.",
        "topic": "Volume de execuções na Query Metrics",
        "domain": "Metrics, Performance, and Query Analysis",
        "options": [
            [
                "Na Query Metrics, na série de execuções da consulta normalizada ao longo do tempo.",
                true
            ],
            [
                "Nos Query Samples, somando manualmente as execuções individuais capturadas a cada semana.",
                false
            ],
            [
                "Nas métricas de servidor da integração padrão, que contam as consultas de todos os tipos juntas.",
                false
            ],
            [
                "Nas DBM Recommendations, que estimam o volume esperado de execuções para as próximas semanas.",
                false
            ]
        ]
    },
    {
        "statement": "Na telecom SinalForte, a latência média da consulta de faturamento aparece em 180 ms, mas os clientes reclamam de travamentos de vários segundos e os Query Samples do período mostram execuções de 40 ms e de 4 s. Por que a média sozinha engana nesse caso?",
        "explanation": "A média dilui as execuções lentas entre as rápidas e pode ficar num valor que não representa nenhuma execução típica, escondendo exatamente a cauda que afeta os clientes. O caminho é olhar a distribuição nos samples do período para enxergar o comportamento bimodal. A amostragem não é aleatória, a média não inclui tempo de rede da aplicação e não existe descarte fixo de execuções acima de limite.",
        "topic": "Distribuição de latências",
        "domain": "Metrics, Performance, and Query Analysis",
        "options": [
            [
                "Porque a média dilui as execuções lentas entre as rápidas, escondendo a cauda que afeta os clientes.",
                true
            ],
            [
                "Porque a média é calculada apenas sobre os samples, escolhidos de forma aleatória pelo produto no período.",
                false
            ],
            [
                "Porque a média inclui o tempo de rede entre a aplicação e o banco, inchando o valor das consultas rápidas.",
                false
            ],
            [
                "Porque a média descarta as execuções acima de um limite fixo do produto para não distorcer o total acumulado.",
                false
            ]
        ]
    },
    {
        "statement": "Na rede de restaurantes Saboreio, a latência média das consultas sobe toda sexta à noite e normaliza na madrugada, sem mudança de plano, de deploy ou de posição no top de tempo total. Qual é a leitura mais provável?",
        "explanation": "Padrão recorrente que aparece e some junto com o movimento do negócio é sazonalidade de workload: na sexta à noite há mais acesso simultâneo disputando os mesmos recursos do banco, o que eleva a latência sem que alguma consulta tenha regredido. Regressão progressiva não normalizaria sozinha, falha de coleta não apareceria como curva limpa e os samples continuam sendo capturados nos picos.",
        "topic": "Sazonalidade de workload",
        "domain": "Metrics, Performance, and Query Analysis",
        "options": [
            [
                "É a sazonalidade do workload: mais acesso simultâneo disputa os mesmos recursos do banco.",
                true
            ],
            [
                "É uma regressão progressiva de consulta, que piora a cada semana sem relação com o movimento.",
                false
            ],
            [
                "É uma falha de coleta nas sextas, quando o volume alto derruba parte dos dados enviados ao produto.",
                false
            ],
            [
                "É uma troca de plano nas sextas, invisível porque o produto deixa de capturar samples no pico.",
                false
            ]
        ]
    },
    {
        "statement": "Na central da Vigilância Sentinela, o p95 do endpoint de abertura de ocorrências está alto e o time quer saber quanto do tempo de cada requisição é gasto dentro do banco. Como responder isso com a correlação do DBM?",
        "explanation": "Com a correlação ativa, a trace da requisição traz os spans de banco, e comparar a duração deles com a duração total do request mostra a fatia consumida pelo banco. A Query Metrics agrega por consulta e não por endpoint, o dashboard de recursos do host é proxy indireto e o log de acesso da aplicação não registra o tempo de banco de cada requisição.",
        "topic": "Impacto do banco no request",
        "domain": "Metrics, Performance, and Query Analysis",
        "options": [
            [
                "Na trace da requisição, comparando o tempo dos spans de banco com a duração total do request.",
                true
            ],
            [
                "Na Query Metrics, dividindo o tempo total do banco pelo número de requisições do endpoint no período.",
                false
            ],
            [
                "No dashboard de recursos do host do banco, estimando a fatia de CPU consumida pelo endpoint no pico.",
                false
            ],
            [
                "No log de acesso da aplicação, somando as linhas geradas pelo endpoint durante todo o pico de uso.",
                false
            ]
        ]
    },
    {
        "statement": "Na papeleira PapelVerde, um batch noturno de 0h às 4h concentra relatórios pesados e o time quer saber quais consultas dominam essa janela específica do dia. Como obter essa resposta no DBM?",
        "explanation": "A Query Metrics permite restringir a análise à janela de tempo desejada e ordenar pelo tempo total acumulado no período, revelando as consultas que dominam o batch noturno. Samples não precisam ser somados à mão, Recommendations sugerem melhorias e não rankeiam consumo, e a CPU do host não diz qual consulta consumiu o banco na janela.",
        "topic": "Análise por janela de tempo",
        "domain": "Metrics, Performance, and Query Analysis",
        "options": [
            [
                "Filtrando a Query Metrics na janela de tempo e ordenando pelo tempo total acumulado no período.",
                true
            ],
            [
                "Somando manualmente os Query Samples da janela, porque o agregado do produto só existe para o dia completo.",
                false
            ],
            [
                "Consultando as DBM Recommendations da janela, que ordenam as consultas pelo tempo estimado de execução.",
                false
            ],
            [
                "Comparando a CPU do host do banco na janela com a lista completa das consultas registradas no dia seguinte.",
                false
            ]
        ]
    },
    {
        "statement": "Na Viação Poente, depois de um deploy a consulta de busca de passagens ganhou uma coluna no SELECT e a listagem do DBM passou a mostrar duas entradas parecidas para essa busca. Por que o produto não agrupou as duas em uma só?",
        "explanation": "A normalização agrupa apenas as execuções com a mesma forma lógica, e a consulta reescrita, com uma coluna a mais, tem forma distinta, então recebe entrada própria na listagem. Isso é útil: a entrada nova permite acompanhar a migração do tráfego após o deploy. A lista não separa consultas por usuário do banco, não existe limite de variações por consulta e a obfuscação não isola entradas na listagem.",
        "topic": "Variantes de consulta normalizada",
        "domain": "Metrics, Performance, and Query Analysis",
        "options": [
            [
                "Porque a normalização agrupa apenas a mesma forma lógica, e a consulta nova tem forma distinta.",
                true
            ],
            [
                "Porque a listagem separa consultas por usuário do banco, e o deploy passou a usar outro usuário.",
                false
            ],
            [
                "Porque o produto limita o agrupamento a um número fixo de variações por consulta dentro do período.",
                false
            ],
            [
                "Porque a obfuscação classificou a consulta nova como sensível e passou a isolá-la na listagem.",
                false
            ]
        ]
    },
    {
        "statement": "A plataforma de agendamentos MarcaAqui quer saber qual serviço da aplicação mais executa a consulta de horários, para direcionar a otimização ao time responsável. Como o DBM responde a essa pergunta?",
        "explanation": "Com a correlação entre DBM e APM ativa, os samples da consulta carregam a origem no trace, e agrupá-los por serviço e endpoint mostra quem mais executa a consulta. Métricas de servidor não têm serviço como dimensão, grants do banco dizem permissão e não volume, e o log do banco não é fonte de contagem por serviço no produto.",
        "topic": "Origem das execuções por serviço",
        "domain": "Metrics, Performance, and Query Analysis",
        "options": [
            [
                "Abrindo os samples correlacionados da consulta e agrupando pelos serviços e endpoints de origem.",
                true
            ],
            [
                "Ordenando as métricas de servidor por serviço, que aparecem junto com as conexões de cada processo.",
                false
            ],
            [
                "Pedindo ao DBA a lista de grants da consulta no banco, que mostra os serviços com permissão de execução.",
                false
            ],
            [
                "Contando as linhas de log do banco geradas por cada serviço da aplicação durante a janela de pico.",
                false
            ]
        ]
    },
    {
        "statement": "Na metalúrgica Limalha, o time está aprendendo a ler a página de queries do DBM e perguntou o que a Query Metrics entrega para cada consulta normalizada. Quais DUAS informações fazem parte desse agregado? (Selecione DUAS opções.)",
        "explanation": "A Query Metrics agrega por consulta normalizada o número de execuções e o tempo total acumulado, junto da latência média, ao longo do tempo. O explain plan por execução pertence aos Query Samples, os literais originais não são guardados por causa da obfuscação e o trace_id individual aparece na correlação dos samples, não como linha do agregado.",
        "topic": "Conteúdo da Query Metrics",
        "domain": "Metrics, Performance, and Query Analysis",
        "options": [
            [
                "O número de execuções da consulta normalizada ao longo do tempo no período analisado.",
                true
            ],
            [
                "O tempo total acumulado pela consulta, somando a duração de todas as execuções dela.",
                true
            ],
            [
                "O explain plan individual de cada execução capturada, com o custo estimado de cada operação.",
                false
            ],
            [
                "Os literais originais dos filtros, mantidos no agregado para auditoria dos valores de consulta.",
                false
            ],
            [
                "O trace_id de cada execução, listado linha a linha dentro da própria consulta normalizada.",
                false
            ]
        ]
    },
    {
        "statement": "No atacadista de moda ModaPronta, um Query Sample lento da consulta de estoque foi aberto e o explain plan está na tela. Quais DOIS sinais nesse plano ajudam a explicar a lentidão daquela execução? (Selecione DUAS opções.)",
        "explanation": "Uma varredura completa em tabela grande mostra que o otimizador não usou um caminho seletivo, e uma estimativa de linhas muito acima do retorno real indica estatísticas desatualizadas guiando escolhas ruins. Quantidade de índices existentes não mede custo, nomes de banco e schema não revelam fila de execução e o número de colunas do SELECT não é proporcional ao tempo gasto.",
        "topic": "Leitura de explain plan",
        "domain": "Metrics, Performance, and Query Analysis",
        "options": [
            [
                "Uma varredura completa de tabela grande, lendo a tabela inteira em vez de usar o índice.",
                true
            ],
            [
                "Uma estimativa de linhas muito acima do retorno real, sinal de estatísticas desatualizadas.",
                true
            ],
            [
                "A quantidade de índices existentes na tabela, pois quanto mais índices mais lenta a consulta.",
                false
            ],
            [
                "O nome do banco e do schema onde a consulta rodou, que revelam a fila de execução do período.",
                false
            ],
            [
                "O número de colunas devolvidas pelo SELECT, proporcional ao tempo gasto no armazenamento.",
                false
            ]
        ]
    },
    {
        "statement": "Na rede de sorveterias FrioBom, o time quer um painel fixo no dashboard da operação mostrando a evolução da latência média das consultas mais importantes do banco ao longo do dia. Qual visualização usar?",
        "explanation": "Uma série temporal construída sobre query metrics mostra a latência média das consultas escolhidas ao longo do tempo, perfeita para acompanhamento contínuo no dashboard. Stream de logs não agrega latência, mapa de hosts resume infraestrutura e não consultas, e lista de traces mostra requisições individuais em vez da curva do dia.",
        "topic": "Visualização de query metrics",
        "domain": "Dashboards, Alerts, and Visualization",
        "options": [
            [
                "Uma série temporal de query metrics, com a latência média das consultas filtradas por tags.",
                true
            ],
            [
                "Um stream de logs do banco, seguindo as linhas geradas pelas consultas ao longo do dia inteiro.",
                false
            ],
            [
                "Um mapa de hosts da infraestrutura, colorido pelo volume de consultas processadas em cada nó.",
                false
            ],
            [
                "Uma lista de traces recentes, atualizada com as requisições que tocaram o banco durante a hora.",
                false
            ]
        ]
    },
    {
        "statement": "No Instituto FalaSol, o comitê de incidentes quer, em um único dashboard, o p95 do endpoint de matrícula ao lado da latência da consulta de banco que ele dispara, com os dois times olhando a mesma tela. O que sustenta essa comparação?",
        "explanation": "Dashboards aceitam tiles de produtos diferentes, então a métrica de latência do DBM e o p95 do APM convivem na mesma visão e podem ser lidos juntos na discussão do incidente. Nada precisa ser reescrito na aplicação para isso, não existe restrição que force telas separadas por produto e a exportação manual para planilha é desnecessária.",
        "topic": "Dashboard combinando APM e DBM",
        "domain": "Dashboards, Alerts, and Visualization",
        "options": [
            [
                "A latência da query do DBM e o p95 do endpoint no APM convivem como tiles do mesmo dashboard.",
                true
            ],
            [
                "O endpoint precisa ser reescrito para emitir a métrica de banco junto com a métrica de request.",
                false
            ],
            [
                "O dashboard do DBM não aceita tiles do APM, e por isso os dois times precisam de telas separadas.",
                false
            ],
            [
                "A comparação só funciona com a exportação manual dos dois produtos para uma planilha do comitê.",
                false
            ]
        ]
    },
    {
        "statement": "Na rede de oficinas ChaveFina, o time quer montar um dashboard só de banco com as visualizações disponíveis para query metrics. Quais DUAS construções consomem query metrics nesse dashboard? (Selecione DUAS opções.)",
        "explanation": "A top list ordena as consultas pelo tempo total acumulado na janela e a série temporal acompanha a latência média de uma consulta normalizada escolhida, as duas alimentadas por query metrics. Stream de logs lê o log do SGBD, mapa de calor resume hosts da infraestrutura e security signals vêm do módulo de segurança, nada disso é fonte de query metrics.",
        "topic": "Visualizações de query metrics",
        "domain": "Dashboards, Alerts, and Visualization",
        "options": [
            [
                "Uma top list das consultas por tempo total acumulado na janela escolhida da visão.",
                true
            ],
            [
                "Uma série temporal da latência média de uma consulta normalizada específica do workload.",
                true
            ],
            [
                "Um stream de logs do SGBD, exibindo as linhas gravadas pelo banco durante o expediente da rede.",
                false
            ],
            [
                "Um mapa de calor dos hosts do cluster, agrupando os servidores de banco por região de atuação.",
                false
            ],
            [
                "Um widget de security signals, listando as ameaças detectadas nas consultas do período fechado.",
                false
            ]
        ]
    },
    {
        "statement": "Na indústria de embalagens PackMestre, das 22h às 2h as telas de produção engatam e o time desconfia do relatório fiscal que roda nessa mesma janela. Como o DBM confirma que o relatório é o vilão da lentidão?",
        "explanation": "Filtrando a Query Metrics na janela, o time vê o relatório dominar o tempo total acumulado enquanto as consultas do OLTP sobem de latência no mesmo intervalo, ligando o sintoma ao causador. Número de execuções não mede consumo, queda de CPU não confirma impacto e Recommendations sugerem melhorias em vez de apontar o vilão da janela.",
        "topic": "Impacto de workload concorrente",
        "domain": "Database Troubleshooting and Optimization",
        "options": [
            [
                "Na Query Metrics da janela: o relatório domina o tempo total e o OLTP sobe de latência junto.",
                true
            ],
            [
                "Nos samples do dia inteiro: o relatório aparece com o maior número de execuções de todas as consultas.",
                false
            ],
            [
                "Nas métricas de servidor: a CPU do host cai na janela, liberando espaço para o relatório rodar solto.",
                false
            ],
            [
                "Nas DBM Recommendations: o relatório recebe a pior nota de integridade entre as consultas do schema.",
                false
            ]
        ]
    },
    {
        "statement": "Na distribuidora EtanoComb, os frentistas recebem timeout de conexão no pico, a aplicação reporta pool esgotado e, no DBM, a consulta de cupom fiscal tem execuções longas e alto tempo total na mesma janela. Qual é a explicação mais provável?",
        "explanation": "Execuções longas seguram cada conexão por mais tempo, o pool esgota e as demais telas esperam por uma conexão livre, o que casa com timeouts exatamente no pico. O Agent abre pouquíssimas conexões de coleta e não esgota pool, problema de rede derrubaria conexões em qualquer horário e a consulta em questão é de leitura, sem bloqueio exclusivo de escrita.",
        "topic": "Pool de conexões e execuções longas",
        "domain": "Database Troubleshooting and Optimization",
        "options": [
            [
                "As execuções longas seguram as conexões por mais tempo, esgotando o pool das demais telas.",
                true
            ],
            [
                "O pool é esgotado pela coleta do Agent, que abre uma conexão nova por consulta lenta detectada.",
                false
            ],
            [
                "Os timeouts vêm da rede do posto, que derruba as conexões ociosas antes do fim de cada transação.",
                false
            ],
            [
                "A consulta de cupom grava em bloqueio exclusivo, impedindo que novas conexões sejam aceitas.",
                false
            ]
        ]
    },
    {
        "statement": "Na plataforma de vagas CargoCerto, o time aplicou o índice sugerido para a consulta dominante do banco e quer provar o ganho com os recursos do DBM. Quais DUAS verificações sustentam essa prova? (Selecione DUAS opções.)",
        "explanation": "A queda da latência média da consulta normalizada na Query Metrics mostra a melhoria por execução, e a queda do tempo total do banco na janela de pico, com a consulta perdendo a liderança do ranking, mostra o ganho para o workload. Índices novos não consolidam entradas da listagem, samples continuam sendo capturados para a consulta e a CPU do Agent não acompanha o ganho do banco.",
        "topic": "Confirmação de otimização",
        "domain": "Database Troubleshooting and Optimization",
        "options": [
            [
                "A latência média da consulta normalizada caiu na Query Metrics depois da criação do índice.",
                true
            ],
            [
                "O tempo total do banco no pico caiu, com a consulta perdendo a liderança do ranking.",
                true
            ],
            [
                "O número de entradas da lista de consultas diminuiu, pois índices novos consolidam consultas.",
                false
            ],
            [
                "Os Query Samples deixaram de ser capturados para a consulta depois da criação do índice novo.",
                false
            ],
            [
                "A CPU do host do Agent caiu na mesma proporção, já que a coleta acompanha o ganho do banco.",
                false
            ]
        ]
    },
    {
        "statement": "O Rimar Atacado mantém bancos de engines diferentes em produção: PostgreSQL no catálogo, MySQL no checkout, SQL Server no ERP e Oracle no legado. O time quer visibilidade de performance de queries sem aprender uma ferramenta por engine. O que o DBM oferece a esse time?",
        "explanation": "O DBM é agnóstico de banco e entrega os mesmos conceitos de query metrics, query samples e recomendações para os engines suportados. Isso permite ao time usar um único produto e uma única linguagem de investigação em todo o parque de bancos. Não há exigência de migrar engines e tampouco ferramentas separadas por banco.",
        "topic": "Agnóstico de engine",
        "domain": "Datadog Database Monitoring Fundamentals",
        "options": [
            [
                "Os mesmos conceitos de query metrics, samples e recomendações para os engines suportados, em um produto único.",
                true
            ],
            [
                "Uma visão unificada apenas para PostgreSQL e MySQL, exigindo ferramentas próprias para SQL Server e Oracle.",
                false
            ],
            [
                "Produtos separados por engine, com telas, métricas e licenciamento completamente independentes para cada banco.",
                false
            ],
            [
                "A migração obrigatória de Oracle e SQL Server para engines abertos antes de qualquer uso do produto.",
                false
            ]
        ]
    },
    {
        "statement": "No estúdio Arcade Rubi, o time reage à lentidão de banco em três etapas: perceber o problema, investigar a causa na query e aplicar a correção. Considerando os recursos do DBM, o que o produto traz para esse ciclo?",
        "explanation": "O DBM acompanha o ciclo completo: dashboards e monitores percebem o problema, query metrics e samples investigam a causa nas queries e as recomendações orientam a correção com impacto estimado. Alternativas que reduzem o produto a uma única etapa ignoram essa integração entre recursos. O estúdio ganha detecção, investigação e otimização num só lugar.",
        "topic": "Ciclo de performance no DBM",
        "domain": "Datadog Database Monitoring Fundamentals",
        "options": [
            [
                "Dashboards e monitores para perceber, query metrics e samples para investigar e recomendações para orientar a correção.",
                true
            ],
            [
                "Somente a detecção por alertas, deixando a investigação da causa e a correção para ferramentas externas de cada engine.",
                false
            ],
            [
                "Somente sugestões de índice, sem recursos de detecção do problema nem de investigação das execuções do workload.",
                false
            ],
            [
                "Somente a investigação manual de planos, pois o produto não gera alertas nem recomendações de otimização de queries.",
                false
            ]
        ]
    },
    {
        "statement": "Na Gravura Bonina, o time vai abrir um Query Sample da coleta de ontem para entender uma execução lenta do acervo. Quais DUAS informações fazem parte de um Query Sample? (Selecione DUAS opções.)",
        "explanation": "Um Query Sample é uma execução individual capturada, com a duração e o momento em que rodou, além do explain plan escolhido pelo banco. A média agregada de longo prazo e o total de execuções pertencem às query metrics, e a sugestão de índice pertence às recomendações. Confundir essas fontes leva o time ao recurso errado na investigação.",
        "topic": "Query Samples",
        "domain": "Datadog Database Monitoring Fundamentals",
        "options": [
            [
                "A duração da execução individual capturada e o momento em que ela rodou no banco.",
                true
            ],
            [
                "O explain plan capturado para aquela execução, mostrando o plano escolhido pelo banco.",
                true
            ],
            [
                "A média agregada da latência da query normalizada ao longo dos últimos trinta dias.",
                false
            ],
            [
                "A sugestão de índice com o benefício estimado para o workload completo do banco.",
                false
            ],
            [
                "O total de execuções por segundo de todas as queries do banco naquele instante da coleta.",
                false
            ]
        ]
    },
    {
        "statement": "Nas Farmácias Prontidão, o time de segurança questionou qual acesso real a conta usada pelo check do DBM precisa ter no banco de produção. O que essa conta deve conseguir ler para a coleta funcionar?",
        "explanation": "A conta do check precisa apenas de leitura nas visões de estatísticas e de histórico de consultas que o engine oferece para esse fim. Privilégios administrativos violam o princípio do privilégio mínimo e escrita em tabelas de negócio nunca é necessária para coletar. O acesso de leitura já basta para o DBM montar a camada de queries do produto.",
        "topic": "Usuário de coleta do DBM",
        "domain": "Database Monitoring (DBM) Configuration and Setup",
        "options": [
            [
                "As visões de estatísticas e de histórico de consultas do próprio engine, com privilégios apenas de leitura.",
                true
            ],
            [
                "Acesso administrativo total ao banco, para que a coleta nunca falhe por falta de permissão em visões internas.",
                false
            ],
            [
                "Acesso de escrita nas tabelas de negócio, usado para gravar os resultados das coletas do Agent dentro do banco.",
                false
            ],
            [
                "Acesso apenas à tabela de usuários do banco, suficiente para autenticar e coletar o histórico de execuções.",
                false
            ]
        ]
    },
    {
        "statement": "Nos Móveis Prateleira, o banco PostgreSQL de produção passou por um failover e o novo primário responde em outro endereço. Desde o evento, nenhuma query métrica nova chega ao DBM. O que o time deve fazer para retomar a coleta?",
        "explanation": "O check guarda o endereço do banco na configuração do Agent; depois do failover ele segue tentando o endereço antigo e a coleta para. A correção é atualizar a configuração do check e recarregar o serviço do Agent. Não existe redescoberta automática de endereço, nem perda de permissões ou de configuração que exija reinstalação.",
        "topic": "Troubleshooting de setup",
        "domain": "Database Monitoring (DBM) Configuration and Setup",
        "options": [
            [
                "Atualizar o endereço do banco na configuração do check no Agent e recarregar o serviço para retomar a coleta.",
                true
            ],
            [
                "Reinstalar o Agent do zero em todos os hosts, pois a configuração antiga é apagada após um failover do banco.",
                false
            ],
            [
                "Recriar a conta de leitura no banco, que perde as permissões de coleta sempre que o primário muda de host.",
                false
            ],
            [
                "Aguardar o produto redescobrir o novo endereço sozinho, o que acontece no ciclo seguinte de coleta do Agent.",
                false
            ]
        ]
    },
    {
        "statement": "No FreteBravo Log, o mesmo Agent coleta duas instâncias de SQL Server: da instância de fretes as query metrics chegam, da instância de rastreamento nada aparece, embora as métricas de servidor de ambas existam. Quais DUAS causas são plausíveis para a diferença? (Selecione DUAS opções.)",
        "explanation": "As métricas de servidor das duas instâncias provam que o Agent alcança os bancos, então o problema está na camada do DBM. Permissões insuficientes do usuário de coleta na segunda instância e a configuração do check sem a camada habilitada são as causas clássicas desse sintoma. A API key é única para o Agent inteiro e múltiplas instâncias do mesmo engine convivem no mesmo host de coleta.",
        "topic": "Diagnóstico de coleta",
        "domain": "Database Monitoring (DBM) Configuration and Setup",
        "options": [
            [
                "O usuário da coleta lê o histórico na primeira instância e não tem permissão para isso na segunda.",
                true
            ],
            [
                "A configuração da instância de rastreamento no check não teve a camada do DBM habilitada da forma correta.",
                true
            ],
            [
                "A integração padrão foi desinstalada, o que zera a coleta de query metrics nas duas instâncias do mesmo Agent.",
                false
            ],
            [
                "A API key da organização expirou, interrompendo o envio apenas das query metrics da segunda instância coletada.",
                false
            ],
            [
                "O DBM não suporta duas instâncias do mesmo engine no mesmo host de coleta, o que exigiria um Agent dedicado.",
                false
            ]
        ]
    },
    {
        "statement": "No Latido Pet, o time quer encontrar a query normalizada com maior taxa de execuções por segundo no último dia, independente de ela ser rápida ou lenta. Qual recurso do DBM responde diretamente a essa pergunta?",
        "explanation": "A listagem de Query Metrics traz o volume de execuções por query normalizada e permite ordenar as entradas por esse critério no período. Samples são execuções individuais e não dão o agregado, a integração padrão não conhece queries e as recomendações priorizam impacto, não contagem. Ordenar pela coluna certa responde em segundos.",
        "topic": "Query Metrics",
        "domain": "Metrics, Performance, and Query Analysis",
        "options": [
            [
                "A listagem de Query Metrics, ordenando as queries normalizadas pela coluna de execuções no período escolhido.",
                true
            ],
            [
                "Os Query Samples, que mostram cada execução individual e permitem contar manualmente as ocorrências de cada uma.",
                false
            ],
            [
                "O dashboard da integração padrão, que resume as execuções por query normalizada do workload monitorado.",
                false
            ],
            [
                "As DBM Recommendations, que ordenam as queries pelo volume de execuções acumulado para sugerir novos índices.",
                false
            ]
        ]
    },
    {
        "statement": "Na OdontoLeve, a query normalizada da agenda tem latência média baixa, mas pacientes específicos relatam atrasos e um sample isolado mostra duração muito acima da média. O que explica melhor essa diferença dentro do DBM?",
        "explanation": "A normalização agrupa execuções com a mesma forma lógica, mas cada uma roda com literais diferentes, e a cardinalidade desses valores muda o custo real de cada execução. Por isso a média fica baixa enquanto samples individuais mostram casos bem piores. Não há corte de outliers no cálculo da média nem viés de horário na amostragem dos samples.",
        "topic": "Normalização e cardinalidade",
        "domain": "Metrics, Performance, and Query Analysis",
        "options": [
            [
                "Cada execução usa literais diferentes, e a cardinalidade dos valores varia bastante o custo de cada execução.",
                true
            ],
            [
                "A média exibida ignora execuções acima de um limite, o que esconde os piores casos da série histórica da query.",
                false
            ],
            [
                "Os samples são coletados apenas em horários de pico, então a média reflete só os momentos mais calmos do dia.",
                false
            ],
            [
                "A duração do sample inclui o tempo de coleta do Agent, que é descontado da média calculada nas query metrics.",
                false
            ]
        ]
    },
    {
        "statement": "Na Bioma Energia, a mesma query de leitura roda na instância primária e numa réplica de leitura, e o time suspeita que a réplica está mais lenta. Como comparar o comportamento dessa query entre as duas instâncias no DBM?",
        "explanation": "As query metrics carregam as tags da instância coletada, então filtrar por instância e comparar a série da mesma query normalizada é o caminho direto. O produto aceita várias instâncias no mesmo Agent e não faz comparação automática entre réplicas. A integração padrão não expõe latência por query, só métricas do servidor.",
        "topic": "Comparação entre instâncias",
        "domain": "Metrics, Performance, and Query Analysis",
        "options": [
            [
                "Filtrando a Query Metrics pela tag de cada instância e comparando a série de latência da mesma query normalizada.",
                true
            ],
            [
                "Instalando um Agent dedicado só para a réplica, pois o produto não aceita duas instâncias no mesmo host de coleta.",
                false
            ],
            [
                "Consultando a página de Recommendations, que compara automaticamente todas as réplicas do banco entre si.",
                false
            ],
            [
                "Abrindo o dashboard da integração padrão, que separa a latência por query normalizada em cada instância do banco.",
                false
            ]
        ]
    },
    {
        "statement": "No ERP Minuano, o deploy de ontem trocou a forma de uma consulta de contratos no código do ORM. Na listagem do DBM, a query antiga sumiu e uma entrada nova apareceu com o crescimento de ontem. O que explica o comportamento?",
        "explanation": "A normalização agrupa por forma lógica; ao trocar a consulta no código, a nova forma vira uma entrada nova e a antiga deixa de receber execuções. O histórico não se mescla nem reaparece, porque para o produto são duas consultas diferentes. Esse comportamento é esperado e inclusive ajuda a datar a mudança de código no produto.",
        "topic": "Normalização de queries",
        "domain": "Metrics, Performance, and Query Analysis",
        "options": [
            [
                "A mudança no código gerou uma nova forma lógica de query, que passa a ser normalizada como uma entrada própria.",
                true
            ],
            [
                "O Agent perdeu a referência da query antiga, que vai reaparecer com o mesmo histórico assim que a coleta normalizar.",
                false
            ],
            [
                "A query nova substituiu a antiga no produto, mesclando o histórico das duas formas numa única série contínua.",
                false
            ],
            [
                "A entrada antiga foi arquivada por inatividade do banco e a nova entrou no lugar por ordem alfabética da listagem.",
                false
            ]
        ]
    },
    {
        "statement": "Na Previdência Alfa, o fechamento atuarial roda todas as noites e o time quer confirmar se o pico de tempo total do banco às 3h vem desse workload. Qual análise no DBM confirma a origem do pico?",
        "explanation": "O pico das 3h aparece na série temporal do tempo total por query normalizada, e filtrar a janela mostra quais queries concentram o consumo. A contagem de conexões e a média global de latência não atribuem o trabalho a queries. As recomendações priorizam impacto estimado, não o horário do batch.",
        "topic": "Séries de query metrics",
        "domain": "Metrics, Performance, and Query Analysis",
        "options": [
            [
                "A série temporal do tempo total por query normalizada filtrada no horário, apontando as queries que dominam o pico.",
                true
            ],
            [
                "A contagem de conexões abertas do dashboard da integração padrão no mesmo horário do pico do fechamento noturno.",
                false
            ],
            [
                "A lista de recomendações de índice do produto, que marca as queries do batch noturno com prioridade máxima de impacto.",
                false
            ],
            [
                "A média global de latência do banco no dia, que isola o efeito do fechamento sobre as demais queries do período.",
                false
            ]
        ]
    },
    {
        "statement": "Na Confecção Matapa, o time quer saber o que consegue analisar direto na página de Query Metrics, sem abrir outros recursos do produto. Quais DUAS análises são possíveis nessa página? (Selecione DUAS opções.)",
        "explanation": "A página de Query Metrics entrega a tendência de latência de uma query normalizada e a comparação de volume entre queries no período escolhido. O explain plan pertence ao sample, a aplicação de índices pertence às recomendações e a navegação até o request exige sample com correlação de trace. Cada análise mora no recurso certo do produto.",
        "topic": "Query Metrics",
        "domain": "Metrics, Performance, and Query Analysis",
        "options": [
            [
                "Acompanhar a tendência da latência de uma query normalizada ao longo do tempo escolhido.",
                true
            ],
            [
                "Comparar o volume de execuções entre queries normalizadas e ordenar por tempo total acumulado.",
                true
            ],
            [
                "Examinar o explain plan capturado de uma execução individual lenta da query selecionada na página.",
                false
            ],
            [
                "Aplicar uma sugestão de índice gerada a partir do workload observado com um clique no próprio produto.",
                false
            ],
            [
                "Navegar até o request da aplicação que originou cada execução individual listada na página aberta.",
                false
            ]
        ]
    },
    {
        "statement": "No Teatro Lampião, a venda de ingressos de estreia dobrou o público e o tempo total consumido pelo banco subiu junto, mas a latência média das queries ficou estável. O time quer interpretar o quadro antes de investigar. O que ele indica?",
        "explanation": "O tempo total sobe com o número de execuções ou com o custo individual de cada uma; com a latência média estável, cada execução custa o mesmo e o que cresceu foi o volume. Não há regressão de plano nem perda de índice nesse quadro. A leitura correta evita caçar culpados no lugar errado do produto.",
        "topic": "Tempo total versus latência",
        "domain": "Metrics, Performance, and Query Analysis",
        "options": [
            [
                "O workload cresceu em volume de execuções; cada query segue com o mesmo custo e não há regressão de performance.",
                true
            ],
            [
                "As queries regrediram de plano de execução, o que dobra o tempo total mesmo com a latência estável no período.",
                false
            ],
            [
                "O banco perdeu índices durante o pico, elevando o custo individual das execuções que compõem o tempo total do dia.",
                false
            ],
            [
                "A coleta do Agent duplicou as execuções no período, inflando o tempo total sem mudança real no trabalho do banco.",
                false
            ]
        ]
    },
    {
        "statement": "No PreparaMais, um professor reclamou da lentidão da tela de provas e o time quer listar todas as queries que tocam a tabela de provas antes de investigar. Como chegar a essa lista no DBM?",
        "explanation": "A listagem de queries tem busca por texto que traz as queries normalizadas que referenciam a tabela. As recomendações não listam queries por tabela, a integração padrão não expõe queries e o produto não executa consultas. A busca por texto é o atalho para definir o escopo da investigação.",
        "topic": "Busca na listagem de queries",
        "domain": "Metrics, Performance, and Query Analysis",
        "options": [
            [
                "Usando a busca por texto da listagem com o nome da tabela, filtrando as queries normalizadas que a referenciam.",
                true
            ],
            [
                "Consultando as DBM Recommendations da tabela, que listam todas as queries do banco que acessam cada tabela do schema.",
                false
            ],
            [
                "Abrindo o dashboard da integração padrão e procurando o gráfico de execuções agregadas por tabela do schema.",
                false
            ],
            [
                "Gerando um sample da tabela direto no produto, executando a consulta de provas de dentro do próprio Datadog.",
                false
            ]
        ]
    },
    {
        "statement": "No Ingressos Camarote, o time quer um painel de saúde do banco que mostre a qualquer momento as dez queries que mais consomem tempo total na última hora. Qual visualização é a mais apropriada para esse objetivo?",
        "explanation": "A toplist é a visualização de ranking: mostra as queries que mais somam tempo total na janela escolhida. O número único esconde os responsáveis, a série temporal mostra evolução sem ranking e os eventos do Agent não agregam consumo por query. Um painel de saúde pede o topo do consumo visível de imediato.",
        "topic": "Toplist em dashboards",
        "domain": "Dashboards, Alerts, and Visualization",
        "options": [
            [
                "Uma toplist com as queries normalizadas por tempo total, atualizando o ranking conforme a janela desliza.",
                true
            ],
            [
                "Um número único com a soma do tempo total do banco, sem detalhar as queries que compõem o consumo do período.",
                false
            ],
            [
                "Uma série temporal da latência média do banco, que mostra a evolução geral mas não as queries do topo do ranking.",
                false
            ],
            [
                "Uma tabela de eventos do Agent, que registra as coletas feitas na hora sem agregar o consumo por query do workload.",
                false
            ]
        ]
    },
    {
        "statement": "Nos Refrescos Tropik, um monitor de threshold na latência de query dispara em picos curtos de segundos e volta ao normal logo em seguida, gerando alertas que o time já ignora. Como tornar esse alerta eficaz de novo?",
        "explanation": "Alertas que disparam em picos de segundos criam ruído e perdem credibilidade com o plantão. Avaliar a métrica numa janela e exigir que a condição se mantenha por alguns minutos filtra os picos passageiros. Baixar o limite, treinar o time a ignorar ou desligar o monitor nos picos só pioram o problema.",
        "topic": "Threshold de monitores",
        "domain": "Dashboards, Alerts, and Visualization",
        "options": [
            [
                "Exigir que a condição se mantenha por alguns minutos antes de notificar, avaliando a métrica numa janela do período.",
                true
            ],
            [
                "Reduzir o limite do threshold ao mínimo possível, para que o alerta dispare sempre antes dos picos do workload do dia.",
                false
            ],
            [
                "Notificar em qualquer pico de segundos e treinar o plantão a ignorar os alertas que se resolvem sozinhos no período.",
                false
            ],
            [
                "Desligar o monitor nos horários de pico e religar manualmente quando a latência do banco estabilizar novamente.",
                false
            ]
        ]
    },
    {
        "statement": "No Miramonte Transportes, uma mudança de firewall bloqueou o Agent e a coleta do DBM parou por dias sem ninguém perceber. Qual tipo de monitor evita esse período de cegueira no futuro?",
        "explanation": "Quando a coleta para, os monitores de valor ficam mudos justamente porque nada chega para avaliar; o monitor de ausência de dados avisa exatamente isso. Threshold e anomalia avaliam valores presentes e não detectam a falta deles. A mesma regra vale para qualquer métrica do produto monitorada.",
        "topic": "Monitor de ausência de dados",
        "domain": "Dashboards, Alerts, and Visualization",
        "options": [
            [
                "Um monitor de ausência de dados sobre a métrica de query metrics, avisando quando a coleta deixa de reportar.",
                true
            ],
            [
                "Um monitor de threshold sobre a latência média do banco, que dispara quando os valores param de chegar ao produto.",
                false
            ],
            [
                "Um monitor de anomalia sobre as conexões do servidor, que aprende o padrão do firewall e alerta em desvios da rede.",
                false
            ],
            [
                "Um monitor de mudanças na integração padrão, que compara as regras de firewall aplicadas no host a cada avaliação.",
                false
            ]
        ]
    },
    {
        "statement": "Na Financeira PontoCheio, os alertas de banco chegam sem contexto e, durante as manutenções, o plantão recebe disparos de bancos que nem estão em obras. Quais DUAS práticas melhoram esse cenário? (Selecione DUAS opções.)",
        "explanation": "A mensagem com o link do runbook dá ao plantão o próximo passo no momento do disparo, e o downtime com escopo por tag silencia apenas o que está em manutenção. Silêncio por tempo indeterminado e monitores desligados escondem problemas reais. Um monitor por query multiplica o ruído em vez de reduzir.",
        "topic": "Runbooks e downtimes",
        "domain": "Dashboards, Alerts, and Visualization",
        "options": [
            [
                "Incluir na mensagem do monitor o link do runbook com os primeiros passos de investigação daquele banco.",
                true
            ],
            [
                "Agendar downtime com escopo por tag, silenciando apenas os hosts do banco em manutenção no período da obra.",
                true
            ],
            [
                "Silenciar o monitor por tempo indeterminado a cada falso positivo, reativando quando sobrar tempo na agenda.",
                false
            ],
            [
                "Criar um monitor por query do sistema, para que cada disparo aponte exatamente a consulta sem mais contexto.",
                false
            ],
            [
                "Desativar os monitores de banco nos finais de semana e religá-los na segunda-feira com o time completo de volta.",
                false
            ]
        ]
    },
    {
        "statement": "Na Oficina Diesel, o time mantém dezenas de instâncias de MySQL e quer um único dashboard de saúde em que cada DBA foque na instância que lhe cabe, sem duplicar o painel. Qual recurso do produto resolve essa necessidade?",
        "explanation": "Template variables filtram todos os widgets do dashboard pelo valor escolhido, como a instância, mantendo um único painel para todos. Cópias por instância multiplicam a manutenção e os widgets fixados congelam a visão. Exportar PDF também congela a informação e não acompanha o rodízio de plantão.",
        "topic": "Template variables",
        "domain": "Dashboards, Alerts, and Visualization",
        "options": [
            [
                "Usar template variables no dashboard, filtrando os widgets pela instância escolhida pelo DBA em cada visualização.",
                true
            ],
            [
                "Criar uma cópia do dashboard para cada instância do banco, ajustando manualmente cada widget na publicação do painel.",
                false
            ],
            [
                "Fixar todos os widgets na instância mais crítica do momento e editar o painel a cada rodízio de plantão do time.",
                false
            ],
            [
                "Exportar o dashboard em PDF por instância toda manhã, distribuindo o arquivo do dia para cada DBA responsável.",
                false
            ]
        ]
    },
    {
        "statement": "No Agendly, existe um monitor sobre a latência média global do banco que quase nunca dispara, mesmo quando a query de confirmação de agendamento degrada bastante. Por que esse alerta é pouco eficaz para o sintoma?",
        "explanation": "A média do banco inteiro mistura todas as queries do workload, e a degradação de uma só pesa pouco no agregado. Monitorar a query normalizada crítica, em vez do agregado, devolve a sensibilidade ao alerta. Não há amostragem esparsa nem exclusão de queries lentas no cálculo da métrica.",
        "topic": "Escopo de monitores de query",
        "domain": "Dashboards, Alerts, and Visualization",
        "options": [
            [
                "A média do banco inteiro dilui a degradação de uma query específica, que pesa pouco no agregado das execuções.",
                true
            ],
            [
                "A latência média do banco é coletada em amostras esparças, que raramente capturam a query degradada no período.",
                false
            ],
            [
                "O monitor calcula a média apenas das queries rápidas, pois as lentas ficam fora da janela de avaliação do produto.",
                false
            ],
            [
                "A métrica global inclui os bancos de staging no agregado, o que reduz a média e mascara os picos de produção.",
                false
            ]
        ]
    },
    {
        "statement": "Na Padaria Forno de Ouro, a atividade do banco dobra entre 6h e 8h todos os dias. O time vai criar o primeiro monitor de latência e quer definir um limite que não gere alerta diário. Qual passo anterior ajuda nessa definição?",
        "explanation": "Um limite fixo definido sem conhecer o perfil sazonal dispara todo dia no pico das 6h. O histórico da série em janela longa mostra a banda normal de cada horário e embasa o valor do threshold. Copiar limite de disco, usar a madrugada como referência ou ajustar por tentativa desperdiça disparos e a paciência do time.",
        "topic": "Sazonalidade em thresholds",
        "domain": "Dashboards, Alerts, and Visualization",
        "options": [
            [
                "Analisar o histórico da série de latência em janela longa, entendendo o perfil sazonal antes de escolher o limite.",
                true
            ],
            [
                "Copiar o limite usado no monitor de disco dos servidores, mantendo um padrão único de threshold na organização.",
                false
            ],
            [
                "Definir o limite logo acima da latência do momento mais calmo da madrugada, garantindo margem para o pico seguinte.",
                false
            ],
            [
                "Criar o monitor sem threshold definido e ajustar o valor depois dos primeiros alertas diários chegarem ao canal.",
                false
            ]
        ]
    },
    {
        "statement": "Na Pousada Rio Doce, o painel de banco mostra só um número com a latência média do dia e o time não entende se o valor é bom ou ruim em cada horário. Qual mudança de visualização ajuda mais a leitura do painel?",
        "explanation": "A série temporal mostra a evolução da latência ao longo do dia e deixa evidentes os períodos de pico e de vale. O número único comprime tudo numa média sem contexto de horário. Contagem de coletas, tabela de configuração do check e eventos do host não respondem à variação por período.",
        "topic": "Escolha de visualização",
        "domain": "Dashboards, Alerts, and Visualization",
        "options": [
            [
                "Trocar o número único por uma série temporal da latência ao longo do dia, revelando os períodos de pico e vale.",
                true
            ],
            [
                "Adicionar um número com o total de coletas do dia, mostrando quantas vezes o Agent avaliou a métrica de cada banco.",
                false
            ],
            [
                "Adicionar uma tabela com as configurações do check, documentando os parâmetros usados na coleta de cada banco.",
                false
            ],
            [
                "Trocar o número por uma lista de eventos do host, acompanhando os reinícios do Agent durante o dia monitorado.",
                false
            ]
        ]
    },
    {
        "statement": "Nas Ferragens Cravo, o sintoma é difuso: o sistema lento sem dono definido e sem horário claro. O DBA vai seguir um método com os recursos do DBM. Qual sequência de investigação faz mais sentido?",
        "explanation": "O método vai do geral ao específico: o painel de saúde identifica o banco afetado, o ranking por tempo total aponta a query candidata e o sample traz o plano da execução. Aplicar recomendação antes de investigar ou reinstalar o Agent inverte a lógica do diagnóstico. Começar pelas queries mais rápidas é caminho sem hipótese nenhuma.",
        "topic": "Método de diagnóstico",
        "domain": "Database Troubleshooting and Optimization",
        "options": [
            [
                "Começar pelo painel de saúde do banco, ranquear as queries por tempo total na Query Metrics e descer ao sample.",
                true
            ],
            [
                "Começar aplicando as recomendações disponíveis e, se o problema persistir, abrir a Query Metrics para confirmar.",
                false
            ],
            [
                "Começar reinstalando o Agent de coleta e só depois olhar o painel de saúde para validar as métricas colhidas.",
                false
            ],
            [
                "Começar pelos samples das queries mais rápidas, subindo para a Query Metrics até chegar ao painel de saúde.",
                false
            ]
        ]
    },
    {
        "statement": "Na Laminação Tramela, uma query de requisição de chapas degradou na última semana e o time abriu investigação de regressão. Quais DUAS ações com o DBM apoiam essa investigação? (Selecione DUAS opções.)",
        "explanation": "Regressão se investiga comparando o explain plan de samples capturados antes e depois e datando a virada na série da query normalizada. Reinstalar o Agent, ampliar o pool de conexões ou aguardar não produzem evidência sobre a causa. As duas ações corretas cruzam a mudança de comportamento com o dado observado.",
        "topic": "Investigação de regressão",
        "domain": "Database Troubleshooting and Optimization",
        "options": [
            [
                "Comparar o explain plan de samples capturados antes e depois da degradação da query normalizada.",
                true
            ],
            [
                "Confirmar na Query Metrics o momento em que a latência da query virou, cruzando com mudanças do período.",
                true
            ],
            [
                "Reinstalar o Agent de coleta para renovar as métricas antes de qualquer comparação de plano ou de série histórica.",
                false
            ],
            [
                "Ampliar a connection pool da aplicação imediatamente, tratando a regressão como falta de conexões disponíveis.",
                false
            ],
            [
                "Aguardar alguns dias sem intervir, pois regressões de query costumam se reverter sozinhas com o trabalho do banco.",
                false
            ]
        ]
    },
    {
        "statement": "No SiloGrão, o time aplicou o índice sugerido por uma DBM Recommendation para a query de romaneio e quer comprovar o ganho real antes de fechar o incidente. Como validar o resultado da otimização no produto?",
        "explanation": "A validação vem da série da própria query no produto, comparando latência e tempo total antes e depois da aplicação do índice. A página de recomendações não mede o ganho obtido depois da aplicação, e a contagem de samples não indica velocidade. O incidente fecha com evidência, não com impressão do time.",
        "topic": "Validação de otimização",
        "domain": "Database Troubleshooting and Optimization",
        "options": [
            [
                "Acompanhando a série de latência e de tempo total da query normalizada na Query Metrics após aplicar o índice.",
                true
            ],
            [
                "Consultando a página de Recommendations, que passa a exibir o ganho efetivo medido depois de cada índice aplicado.",
                false
            ],
            [
                "Comparando a contagem de linhas da tabela antes e depois do índice no dashboard da integração padrão do servidor.",
                false
            ],
            [
                "Contando os samples da query coletados na semana seguinte, pois mais samples indicam execução mais rápida no banco.",
                false
            ]
        ]
    },
    {
        "statement": "Na Fintech Runa, a aplicação recebe erros de timeout ao abrir conexão com o banco, mas nenhuma query aparece lenta no DBM. Onde o time deve olhar primeiro para explicar esse sintoma?",
        "explanation": "Timeout na abertura de conexão é sintoma da camada do servidor, e as métricas de conexões da integração padrão mostram o esgotamento das sessões. Se nenhuma query está lenta, plano e índices não explicam o problema. Escolher a fonte pela natureza do sintoma encurta o diagnóstico.",
        "topic": "Conexões versus queries",
        "domain": "Database Troubleshooting and Optimization",
        "options": [
            [
                "Nas métricas de conexões do servidor da integração padrão, verificando o esgotamento do limite de sessões do banco.",
                true
            ],
            [
                "Na Query Metrics, procurando queries com latência alta que segurem a abertura das conexões durante o pico do dia.",
                false
            ],
            [
                "Nos explain plans dos samples recentes, medindo o custo das consultas executadas na janela dos timeouts de ontem.",
                false
            ],
            [
                "Nas DBM Recommendations, aplicando os índices sugeridos para reduzir o tempo de establishment das conexões novas do banco.",
                false
            ]
        ]
    },
    {
        "statement": "No RaioMóvel, o dashboard da integração padrão mostrou um pico de locks no MySQL durante a lentidão de ontem. O time quer identificar quais queries estavam envolvidas na contenção. Como o DBM apoia esse passo?",
        "explanation": "O gráfico de locks da integração padrão dá o quando; o DBM dá o quem, com as queries de longa duração na mesma janela via query metrics e samples. Não existe recomendação de lock nem cruzamento automático ao exportar o gráfico. O cruzamento do horário conecta as duas camadas de telemetria.",
        "topic": "Locks e camadas de telemetria",
        "domain": "Database Troubleshooting and Optimization",
        "options": [
            [
                "Cruzando o horário do pico de locks com a Query Metrics e os samples, achar as queries de longa duração na janela.",
                true
            ],
            [
                "Aplicando as DBM Recommendations de lock, que listam as queries causadoras e as vítimas de cada contenção do dia.",
                false
            ],
            [
                "Exportando o gráfico de locks do dashboard para o produto, que cruza automaticamente os eventos com as queries ativas.",
                false
            ],
            [
                "Consultando o histórico de conexões abertas no mesmo dashboard, pois cada lock corresponde a uma conexão logada.",
                false
            ]
        ]
    },
    {
        "statement": "Na Universidade Candanga, a tela de rematrícula engasga toda vez que o relatório de secretaria roda no meio da manhã. Como o DBM sustenta a hipótese de que o relatório impacta o restante do workload?",
        "explanation": "A hipótese se sustenta quando o tempo total das queries do relatório domina o banco na mesma janela das lentidões da rematrícula, o que aparece na série das query metrics no horário do pico. CPU estável e ranking de recomendações não medem a disputa de recursos na janela. O produto conecta o sintoma com o consumo real.",
        "topic": "Impacto de workload",
        "domain": "Database Troubleshooting and Optimization",
        "options": [
            [
                "Mostrando na Query Metrics que o tempo total das queries do relatório domina o banco na janela das lentidões.",
                true
            ],
            [
                "Provando que as queries da rematrícula mudam de plano sempre que o relatório termina a execução no banco do dia.",
                false
            ],
            [
                "Medindo na integração padrão que a CPU do host fica estável durante a execução do relatório da secretaria.",
                false
            ],
            [
                "Confirmando nas Recommendations que a query da rematrícula recebe nota maior que a do relatório no ranking do produto.",
                false
            ]
        ]
    },
    {
        "statement": "Na Imóveis Algaravia, a importação de imóveis trava em horários aparentemente aleatórios e o DBA suspeita de uma transação longa segurando bloqueio sobre a query de importação. Como o DBM ajuda a identificar o par envolvido?",
        "explanation": "Bloqueio deixa rastro no par query metrics e samples: a vítima aparece com duração atípica no horário e a causadora como a transação ativa no mesmo intervalo. Recomendações, gráfico de locks da integração padrão e eventos do Agent não nomeiam queries envolvidas. O cruzamento da janela é o caminho prático.",
        "topic": "Diagnóstico de bloqueio",
        "domain": "Database Troubleshooting and Optimization",
        "options": [
            [
                "Nos samples da janela do travamento, cruzando a query vítima de longa duração com a outra query ativa no intervalo.",
                true
            ],
            [
                "No painel de Recommendations, que aponta a transação causadora com o impacto estimado do bloqueio sobre a query vítima.",
                false
            ],
            [
                "Na integração padrão, cujo gráfico de locks nomeia as duas queries envolvidas em cada contenção do banco.",
                false
            ],
            [
                "Na lista de eventos do Agent, que registra o início e o fim de cada bloqueio com as queries das sessões afetadas.",
                false
            ]
        ]
    },
    {
        "statement": "No Mochilão Turismo, o time recebeu uma sugestão de índice do DBM para a busca de pacotes e questiona se vale a pena criar um índice numa tabela grande com base nela. O que fundamenta a sugestão apresentada pelo produto?",
        "explanation": "As recomendações do DBM nascem do workload observado, com o benefício estimado para as queries afetadas pela mudança proposta. Não é regra genérica de boas práticas nem ranking por tamanho de tabela. A decisão fica embasada no comportamento real do banco monitorado pelo produto.",
        "topic": "DBM Recommendations",
        "domain": "Database Troubleshooting and Optimization",
        "options": [
            [
                "O workload real observado pelo produto, com o benefício estimado para as queries afetadas pela mudança proposta.",
                true
            ],
            [
                "Uma biblioteca de boas práticas por engine, aplicada igualmente a qualquer tabela grande de qualquer cliente.",
                false
            ],
            [
                "A contagem de linhas da tabela sozinha, pois o produto prioriza índices nas maiores tabelas do schema monitorado.",
                false
            ],
            [
                "A votação dos times que usam o produto, que indica os índices mais criados por outras organizações com bancos parecidos.",
                false
            ]
        ]
    }
];
