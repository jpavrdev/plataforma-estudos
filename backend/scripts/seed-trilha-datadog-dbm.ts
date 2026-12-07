// Seed da trilha Datadog Database Monitoring Fundamentals. Idempotente e nao destrutivo: se a trilha ja tiver
// aulas, nao faz nada. Conteudo autorado no pipeline da campanha AWS 2026-12
// (modulos em ~/.cache/trilhas-tec, QC estrutural e de equilibrio aplicados).
//
// Rodar em prod: docker compose -f docker-compose.prod.yml exec -T backend node scripts/seed-trilha-datadog-dbm.ts
import { db } from "../db.ts";
import { trails, modules, lessons, questions, questionOptions } from "../schema.ts";
import { eq } from "drizzle-orm";

const NOME = "Datadog Database Monitoring Fundamentals";
const LEVEL: "iniciante" | "intermediario" | "avancado" = "intermediario";
const DESCRICAO = "Trilha para a certificação Datadog Database Monitoring Fundamentals: o DBM como camada de queries por cima da integração de banco, telemetria com métricas do servidor, Query Metrics e Query Samples com explain plans, normalização e obfuscação de queries, setup do Agent com check de banco, permissões e verificação de coleta, correlação com traces do APM, análise de performance e workload, dashboards e monitores, troubleshooting de latência, carga e blocking, regressões e Recommendations. Alinhada às cinco áreas oficiais do exame.";
type Bloco = { type: "text" | "code" | "quote" | "table"; value: string };
type Questao = {
    statement: string;
    difficulty: "facil" | "medio" | "dificil";
    explanation: string;
    options: { text: string; isCorrect: boolean }[];
};
type Aula = { titulo: string; blocks: Bloco[]; questions: Questao[] };
type Modulo = { titulo: string; aulas: Aula[] };

const MODULOS: Modulo[] = [
    {
        "titulo": "Módulo 1 - Fundamentos do DBM",
        "aulas": [
            {
                "titulo": "Por que monitorar o banco",
                "blocks": [
                    {
                        "type": "text",
                        "value": "# Por que monitorar o banco\n\nO guia da prova Database Monitoring Fundamentals abre com o motivo da ferramenta existir. Antes de configurar qualquer check, esta aula firma o problema que o DBM resolve: o banco é a peça que tudo atravessa e a última a ser observada com profundidade."
                    },
                    {
                        "type": "quote",
                        "value": "A prova cobra o **racional**: o banco degrada devagar (crescimento de dados, queries que envelhecem mal) e o sintoma aparece primeiro na aplicação. Sem a camada de queries, o time vê CPU alta mas não vê **qual query** está causando."
                    },
                    {
                        "type": "text",
                        "value": "## 1. O lugar do banco na pilha\n\nQuase todo request toca o banco: a latência do usuário é, em boa parte, a soma das latências das queries do caminho. Quando o banco sofre, a aplicação sofre junto, e o incidente costuma nascer longe do sintoma:\n\n- **Crescimento silencioso**: a tabela dobrou de tamanho e a query de sempre ficou lenta sem ninguém mexer.\n- **Deploy inocente**: o código novo chama a mesma query num loop.\n- **Workload que muda**: o pico das 20h virou o pico das 22h com a campanha nova.\n\nMétrica de aplicação diz QUE a página está lenta; dado de banco diz POR QUÊ."
                    },
                    {
                        "type": "table",
                        "value": "[[\"Pergunta\",\"Quem responde\",\"Exemplo\"],[\"A página está lenta?\",\"APM\",\"p95 do endpoint em 3s\"],[\"O banco é o culpado?\",\"métricas do banco\",\"CPU do host em 95%\"],[\"Qual query custa caro?\",\"DBM (queries)\",\"SELECT pedido BY loja no topo\"],[\"Por que essa query?\",\"explain plan\",\"scan full na tabela grande\"]]"
                    },
                    {
                        "type": "text",
                        "value": "## 2. O que degrada um banco\n\nOs vilões clássicos que a prova usa em cenário:\n\n1. **Latência de query**: execução lenta, índice faltando, plano ruim.\n2. **Carga (load)**: muitas execuções simultâneas, conexões se acumulando.\n3. **Blocking e locks**: uma transação segura a outra; tudo espera.\n4. **Recursos**: CPU, memória, I/O do disco e da rede no limite.\n\nCada vilão deixa assinatura diferente nos dados, e a prova pergunta qual dado aponta qual vilão."
                    },
                    {
                        "type": "quote",
                        "value": "Pegadinha clássica: métrica do banco alta (CPU, conexões) responde o estado do SERVIDOR; Query Metrics e Samples respondem o comportamento das QUERIES. A prova troca um pelo outro em distrator."
                    },
                    {
                        "type": "text",
                        "value": "## 3. O ciclo de saúde do banco\n\nA operação saudável de um banco monitorado:\n\n1. **Baseline**: qual é o normal de latência, throughput e recursos.\n2. **Detecção**: monitor ou dashboard mostra desvio do normal.\n3. **Diagnóstico**: qual query (ou lock, ou recurso) explica o desvio.\n4. **Ação**: índice, configuração, ajuste de código, plano melhor.\n5. **Verificação**: o dado volta pro baseline depois da mudança.\n\nO DBM cobre os passos 2 a 5; o passo 1 vem do histórico que ele acumula."
                    },
                    {
                        "type": "text",
                        "value": "## 4. O custo de não observar queries\n\nSem a camada de queries, a investigação vira arqueologia: DBA caça no log lento do engine (se estiver ligado), compara com o código no repositório e reza pra achar o culpado antes do cliente ligar. Regressão de performance só aparece quando alguém reclama, e otimização é chute (cria índice que talvez ninguém use). O DBM encurta o caminho do sintoma à query culpada e ainda sugere a correção nas Recommendations."
                    },
                    {
                        "type": "text",
                        "value": "## 5. Resumo da aula\n\n- A latência do usuário carrega a latência das queries do caminho.\n- Vilões: latência, carga, blocking, recursos; cada um com assinatura própria.\n- Métrica do banco mostra o servidor; dados de query mostram as queries.\n- Ciclo: baseline, detecção, diagnóstico, ação, verificação."
                    }
                ],
                "questions": [
                    {
                        "statement": "O p95 do endpoint de listagem subiu e o APM mostra a span de banco gorda. Qual dado aponta a query culpada?",
                        "difficulty": "facil",
                        "explanation": "A camada de queries do DBM (Query Metrics e Samples) mostra quais queries consomem tempo e executam demais, apontando a culpada. Métrica de CPU mostra o servidor e o trace mostra o caminho, não a query agregada.",
                        "options": [
                            {
                                "text": "Query Metrics e Query Samples do DBM",
                                "isCorrect": true
                            },
                            {
                                "text": "Métrica de CPU e memória do host do banco",
                                "isCorrect": false
                            },
                            {
                                "text": "O trace completo do caminho da requisição",
                                "isCorrect": false
                            },
                            {
                                "text": "O log de acesso do balanceador de entrada",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Por que o sintoma de banco degradado costuma aparecer primeiro na aplicação?",
                        "difficulty": "facil",
                        "explanation": "A aplicação é o que o usuário toca: quando as queries ficam lentas, o endpoint fica lento e o alarme dispara lá. O banco raramente reclama por conta própria antes disso.",
                        "options": [
                            {
                                "text": "Porque o usuário sente a latência somada das queries",
                                "isCorrect": true
                            },
                            {
                                "text": "Porque o banco nunca falha sem avisar antes o DBA",
                                "isCorrect": false
                            },
                            {
                                "text": "Porque a aplicação da casa cachearia tudo antes disso",
                                "isCorrect": false
                            },
                            {
                                "text": "Porque o banco não teria métricas próprias hoje",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Uma transação longa segurando locks fez várias queries esperarem. Qual vilão clássico é esse?",
                        "difficulty": "medio",
                        "explanation": "Blocking e locks: uma transação segura recursos e as demais esperam, acumulando latência sem nenhuma query individualmente lenta. Carga seria volume alto e recursos seria CPU/I/O no limite.",
                        "options": [
                            {
                                "text": "Blocking e locks entre transações",
                                "isCorrect": true
                            },
                            {
                                "text": "Carga alta de execuções simultâneas",
                                "isCorrect": false
                            },
                            {
                                "text": "Recurso de CPU no limite do host",
                                "isCorrect": false
                            },
                            {
                                "text": "Índice ausente numa tabela nova",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Qual sequência descreve o ciclo de saúde de um banco monitorado?",
                        "difficulty": "medio",
                        "explanation": "Resolução: o baseline dá o normal, a detecção vê o desvio, o diagnóstico acha a query ou lock culpado, a ação corrige e a verificação confere o retorno ao normal. Backup não faz parte do ciclo de performance.",
                        "options": [
                            {
                                "text": "Baseline, detecção, diagnóstico, ação e verificação",
                                "isCorrect": true
                            },
                            {
                                "text": "Backup, restore, teste e auditoria do dado",
                                "isCorrect": false
                            },
                            {
                                "text": "Provisionar, migrar, cortar e desligar o antigo",
                                "isCorrect": false
                            },
                            {
                                "text": "Reiniciar, observar, escalar e repetir de novo",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Cenário: a tabela de pedidos dobrou de tamanho em um ano e a query de relatório, sem mudar de código, passou a estourar o tempo. Qual explicação o racional do DBM dá pra isso?",
                        "difficulty": "dificil",
                        "explanation": "É o crescimento silencioso: a mesma query envelhece mal porque o volume de dados muda o plano de execução (o scan que era barato virou caro). Ninguém mexeu no código; o mundo embaixo da query mudou.",
                        "options": [
                            {
                                "text": "Crescimento dos dados mudou o custo do plano da query",
                                "isCorrect": true
                            },
                            {
                                "text": "A query foi reescrita por alguém do time de madrugada",
                                "isCorrect": false
                            },
                            {
                                "text": "O banco inteiro foi trocado de engine sem aviso",
                                "isCorrect": false
                            },
                            {
                                "text": "O relatório passou a processar menos linhas agora",
                                "isCorrect": false
                            }
                        ]
                    }
                ]
            },
            {
                "titulo": "O DBM do Datadog",
                "blocks": [
                    {
                        "type": "text",
                        "value": "# O DBM do Datadog\n\nSegundo passo do domínio de fundamentos: o produto. O que é o Database Monitoring, do que ele é feito e onde ele mora na plataforma. Esta aula também planta a distinção que a prova mais testa: o DBM em cima da integração, não em vez dela."
                    },
                    {
                        "type": "quote",
                        "value": "O essencial: **DBM é a camada de queries por cima da coleta de banco que já existia**. A integração padrão segue coletando métricas do servidor; o DBM acrescenta Query Metrics, Query Samples, explain plans, correlação com traces e Recommendations."
                    },
                    {
                        "type": "text",
                        "value": "## 1. As três entregas do produto\n\n1. **Ver as queries**: quais executam, quanto custam, com que frequência (Query Metrics) e execuções individuais com plano de execução (Query Samples).\n2. **Conectar ao contexto**: a query ligada ao trace da aplicação, ao host, às tags do serviço.\n3. **Sugerir correção**: Recommendations apontam, com impacto estimado, o que os dados mostram: índice faltante ou não usado, query longa, regressão, blocker.\n\nSem DBM, o Datadog vê o banco como um servidor com métricas; com DBM, vê como um sistema de queries com história."
                    },
                    {
                        "type": "text",
                        "value": "## 2. Onde as peças moram\n\n- **Query Metrics**: página de métricas de query, agregadas por query normalizada, fatiável por banco, host e tag.\n- **Query Samples**: execuções individuais capturadas, com duração, linhas e o explain plan quando o engine fornece.\n- **Recommendations**: lista de sugestões geradas dos dados do banco.\n- **Dashboards e monitores**: consumindo as métricas do banco e das queries como qualquer métrica do Datadog.\n\nTudo entra na plataforma com as tags da organização (env, banco, host), o que permite fatiar por ambiente e por instância."
                    },
                    {
                        "type": "table",
                        "value": "[[\"Peça\",\"O que mostra\",\"Pergunta típica\"],[\"Query Metrics\",\"estatísticas por query normalizada\",\"qual query mais consome?\"],[\"Query Samples\",\"execuções individuais com plano\",\"por que essa execução doeu?\"],[\"Recommendations\",\"sugestões com impacto\",\"o que otimizar primeiro?\"],[\"Dashboards e monitores\",\"saúde e alerta\",\"o banco está saudável agora?\"]]"
                    },
                    {
                        "type": "text",
                        "value": "## 3. O que o DBM não é\n\n- **Não é ferramenta de administrar banco**: não roda migration, não executa DDL, não provisiona instância (o guia lista provisionamento fora de escopo).\n- **Não substitui o APM**: a correlação liga os dois, mas cada um mantém o seu papel (caminho da requisição contra comportamento das queries).\n- **Não é só dashboard pronto**: a entrega principal é o dado de query consultável, não uma tela fixa.\n\nA prova é agnóstica de banco: cita comportamento que vale pra qualquer engine suportado, sem detalhe de implementação específico."
                    },
                    {
                        "type": "quote",
                        "value": "Fora de escopo na letra do guia: escrever queries (a prova só interpreta), código de banco, serviços específicos de nuvem e configuração profunda de engine. Se a questão pede SQL pra escrever, não é desta prova."
                    },
                    {
                        "type": "text",
                        "value": "## 4. Quem opera o DBM\n\nO público do guia: DBA, SRE, DevOps, engenharia de dados, suporte de aplicação. O candidato ideal tem 6+ meses com a plataforma e 6+ meses com DBM em produção: configurou o check, validou a coleta, leu query metrics e samples, montou monitor. É prova de operação do produto, não de teoria de banco."
                    },
                    {
                        "type": "text",
                        "value": "## 5. Resumo da aula\n\n- DBM: camada de queries (QM, Samples, plans), correlação e Recommendations.\n- A integração padrão continua: métricas do servidor seguem coletadas.\n- Não administra, não provisiona, não substitui APM.\n- Prova agnóstica de banco, focada em operar o produto."
                    }
                ],
                "questions": [
                    {
                        "statement": "O que o Datadog Database Monitoring acrescenta sobre a integração de banco padrão?",
                        "difficulty": "facil",
                        "explanation": "A camada de queries: Query Metrics agregadas por query normalizada, Query Samples individuais com explain plan, correlação com traces e Recommendations. As métricas do servidor a integração já coletava.",
                        "options": [
                            {
                                "text": "Query Metrics, Samples, plans e Recommendations",
                                "isCorrect": true
                            },
                            {
                                "text": "Métricas de CPU e memória do host do banco",
                                "isCorrect": false
                            },
                            {
                                "text": "Provisionamento automático de instâncias",
                                "isCorrect": false
                            },
                            {
                                "text": "Execução de migrations versionadas no banco",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Qual peça do DBM mostra UMA execução individual de query com o plano de execução?",
                        "difficulty": "facil",
                        "explanation": "O Query Sample captura execuções individuais com duração, linhas e o explain plan quando o engine fornece. Query Metrics agrega por query normalizada e não carrega plano.",
                        "options": [
                            {
                                "text": "O Query Sample com explain plan",
                                "isCorrect": true
                            },
                            {
                                "text": "A Query Metric agregada da query",
                                "isCorrect": false
                            },
                            {
                                "text": "A métrica de conexões do host",
                                "isCorrect": false
                            },
                            {
                                "text": "O dashboard pronto de saúde do banco",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Qual destas tarefas está FORA do escopo do DBM e da prova?",
                        "difficulty": "medio",
                        "explanation": "Provisionar e instalar bancos está fora de escopo na letra do guia, junto com código SQL, detalhe de engine e serviços de nuvem específicos. Validar coleta, ler samples e criar monitores são o dia a dia cobrado.",
                        "options": [
                            {
                                "text": "Provisionar e instalar instâncias de banco",
                                "isCorrect": true
                            },
                            {
                                "text": "Validar a coleta e o tagging do Agent no host",
                                "isCorrect": false
                            },
                            {
                                "text": "Interpretar o explain plan de um sample lento",
                                "isCorrect": false
                            },
                            {
                                "text": "Criar um monitor sobre a query metric certa",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Por que a prova do DBM é chamada de agnóstica de banco?",
                        "difficulty": "medio",
                        "explanation": "O guia exclui detalhes de implementação específicos de engine: a prova cobre o comportamento do produto (normalização, samples, correlação) que vale pra qualquer banco suportado. Não cai sintaxe nem particularidade de um engine.",
                        "options": [
                            {
                                "text": "Cobra o produto sem detalhe específico de engine",
                                "isCorrect": true
                            },
                            {
                                "text": "Cobrir somente bancos sem engine de SQL aberto",
                                "isCorrect": false
                            },
                            {
                                "text": "Ignorar os bancos de nuvem gerenciados da casa",
                                "isCorrect": false
                            },
                            {
                                "text": "Exigir conhecer todos os engines em detalhe igual",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Cenário: o time quer saber por que uma execução específica do relatório noturno doeu ontem, com o plano que o engine escolheu. Qual peça responde exatamente isso?",
                        "difficulty": "dificil",
                        "explanation": "O Query Sample é a execução individual capturada, com duração, linhas e o explain plan real daquela execução; é o registro forense do momento. Query Metric dá a agregação e Recommendations sugerem correção, mas o plano daquela execução está no sample.",
                        "options": [
                            {
                                "text": "O Query Sample da execução com o plano",
                                "isCorrect": true
                            },
                            {
                                "text": "A Query Metric média do dia anterior",
                                "isCorrect": false
                            },
                            {
                                "text": "A Recommendation de índice da tabela",
                                "isCorrect": false
                            },
                            {
                                "text": "O monitor de latência do endpoint",
                                "isCorrect": false
                            }
                        ]
                    }
                ]
            },
            {
                "titulo": "Bancos suportados e capacidades",
                "blocks": [
                    {
                        "type": "text",
                        "value": "# Bancos suportados e capacidades\n\nO guia lista \"supported databases and core DBM capabilities\" como primeiro subdomínio. Esta aula organiza quais engines o DBM cobre, o que muda de um pro outro e como a prova cobra isso sem virar curso de DBA."
                    },
                    {
                        "type": "quote",
                        "value": "Decore a família: **PostgreSQL, MySQL, SQL Server e Oracle** são os clássicos do DBM (com as variantes gerenciadas que falam os mesmos protocolos). A prova não cai em versão mínima: cobra o que cada CAPACIDADE entrega, não o changelog do engine."
                    },
                    {
                        "type": "text",
                        "value": "## 1. A família de engines\n\nO DBM cobre os engines relacionais principais:\n\n- **PostgreSQL** (e as variantes compatíveis, como as instâncias gerenciadas que falam o protocolo).\n- **MySQL** (e compatíveis).\n- **SQL Server**.\n- **Oracle**.\n\nInstâncias gerenciadas de nuvem desses engines entram pelo mesmo caminho (Agent enxergando o endpoint), e existe quick install pra casos comuns. A prova não exige decorar matriz de versão: exige saber que a capacidade central (queries) vale pra todos. A lista de engines suportados cresceu e inclui hoje também MongoDB, ClickHouse, MariaDB e Db2; o núcleo clássico que a prova espera são os relacionais."
                    },
                    {
                        "type": "table",
                        "value": "[[\"Engine\",\"Entrada no DBM\",\"Observação\"],[\"PostgreSQL\",\"Agent com check de banco\",\"explain plans nativos\"],[\"MySQL\",\"Agent com check de banco\",\"samples e métricas de query\"],[\"SQL Server\",\"Agent com check de banco\",\"planos via views do engine\"],[\"Oracle\",\"Agent com check de banco\",\"capacidades conforme a doc\"]]"
                    },
                    {
                        "type": "text",
                        "value": "## 2. O que varia de engine pra engine\n\nA mecânica do produto é a mesma (Agent lê as views de sistema do engine, normaliza, envia), mas a riqueza do dado depende do que o engine expõe:\n\n- **Explain plan**: cada engine expõe o plano de um jeito; onde não há plano no sample, as métricas seguem.\n- **Views de sistema**: as estatísticas que alimentam Query Metrics vêm das tabelas internas de cada engine.\n- **Permissões**: os grants que o usuário de leitura precisa variam por engine (aula do módulo 4).\n\nPor isso a prova é agnóstica: o conceito é estável, o detalhe de engine não cai."
                    },
                    {
                        "type": "quote",
                        "value": "Distrator clássico: \"o DBM exige instalar um agente DENTRO do banco\". Falso: o Agent do Datadog conversa com o banco pela rede, com usuário de leitura; nada roda dentro do engine."
                    },
                    {
                        "type": "text",
                        "value": "## 3. Casos de uso que o guia cita\n\n\"DBM use cases\" na letra do outline:\n\n1. **Achar a query cara**: o topo do consumo por latência agregada ou executando demais.\n2. **Explicar regressão**: a query que ficava em 80ms e virou 800ms após deploy ou crescimento.\n3. **Ligar sintoma a request**: a correlação com traces mostra qual endpoint sofre com qual query.\n4. **Guiar otimização**: Recommendations com índice e configuração de impacto estimado.\n5. **Sustentar capacity**: tendências de workload e recursos pra decidir escala."
                    },
                    {
                        "type": "text",
                        "value": "## 4. Indicadores de saúde\n\n\"Interpret database health indicators\": o painel de saúde do banco combina métricas do servidor (CPU, memória, I/O, conexões) com sinais de query (latência média, throughput, tempo de lock). Banco saudável é o que mantém latência estável sob a workload de sempre com folga de recurso; a leitura de saúde é relativa ao baseline da casa, não a um número universal."
                    },
                    {
                        "type": "text",
                        "value": "## 5. Resumo da aula\n\n- Engines: PostgreSQL, MySQL, SQL Server e Oracle (e compatíveis gerenciados).\n- A mecânica é a mesma; o que varia é o que cada engine expõe (plano, views).\n- Casos de uso: query cara, regressão, correlação, otimização, capacity.\n- Saúde = métricas do servidor + sinais de query contra o baseline."
                    }
                ],
                "questions": [
                    {
                        "statement": "Qual família de engines o DBM cobre classicamente?",
                        "difficulty": "facil",
                        "explanation": "Os relacionais principais: PostgreSQL, MySQL, SQL Server e Oracle, incluindo variantes gerenciadas compatíveis. Engines além dos relacionais entraram na lista com o tempo; o núcleo clássico que a prova cobra são os quatro relacionais.",
                        "options": [
                            {
                                "text": "PostgreSQL, MySQL, SQL Server e Oracle",
                                "isCorrect": true
                            },
                            {
                                "text": "Somente colunares analíticos de Big Data",
                                "isCorrect": false
                            },
                            {
                                "text": "Qualquer engine, sem configuração nenhuma",
                                "isCorrect": false
                            },
                            {
                                "text": "Apenas bancos gerenciados de uma nuvem",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Como o DBM coleta os dados do banco, fisicamente?",
                        "difficulty": "facil",
                        "explanation": "O Agent do Datadog conversa com o banco pela rede usando um usuário de leitura e lê as views de sistema do engine; nada é instalado dentro do banco. O quick install só automatiza essa configuração.",
                        "options": [
                            {
                                "text": "Agent conversando com o banco por rede, com usuário de leitura",
                                "isCorrect": true
                            },
                            {
                                "text": "Instalando um binário dentro do engine, no disco do servidor",
                                "isCorrect": false
                            },
                            {
                                "text": "Lendo somente os backups noturnos gravados no disco",
                                "isCorrect": false
                            },
                            {
                                "text": "Capturando pacotes de rede do host onde roda a aplicação",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Por que a riqueza do dado do DBM pode variar entre engines?",
                        "difficulty": "medio",
                        "explanation": "Cada engine expõe estatísticas e planos de execução de um jeito: as views de sistema e o explain diferem, então o sample tem plano onde o engine fornece. O conceito do produto é o mesmo; o detalhe variável é do engine, e por isso não cai na prova.",
                        "options": [
                            {
                                "text": "Porque cada engine expõe views e planos de forma diferente",
                                "isCorrect": true
                            },
                            {
                                "text": "Porque o Agent trocaria de linguagem por cada banco usado",
                                "isCorrect": false
                            },
                            {
                                "text": "Porque a normalização existiria em um engine só",
                                "isCorrect": false
                            },
                            {
                                "text": "Porque a nuvem limitaria toda a coleta por região da conta",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "O time quer ligar o sofrimento de um endpoint à query específica que causa. Qual caso de uso do DBM é esse?",
                        "difficulty": "medio",
                        "explanation": "É a correlação com traces: o sample carrega o trace_id e mostra qual request sofre com qual query. Achar query cara é o topo agregado e regressão é a comparação no tempo, sem o lado do endpoint.",
                        "options": [
                            {
                                "text": "Correlação entre query e trace da aplicação",
                                "isCorrect": true
                            },
                            {
                                "text": "Ranking de queries por custo agregado",
                                "isCorrect": false
                            },
                            {
                                "text": "Comparação da query contra o próprio histórico",
                                "isCorrect": false
                            },
                            {
                                "text": "Sugestão automática de índice novo",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Cenário: o novo DBA quer um número universal de latência que defina banco saudável pra qualquer empresa. O que a leitura de saúde do DBM diz disso?",
                        "difficulty": "dificil",
                        "explanation": "Saúde é relativa ao baseline da casa: latência estável sob a workload habitual com folga de recurso. Um número universal não existe porque workload, dados e exigência variam; o que a prova cobra é interpretar os indicadores contra o histórico próprio.",
                        "options": [
                            {
                                "text": "Saúde se mede contra o baseline da própria operação",
                                "isCorrect": true
                            },
                            {
                                "text": "Existe um número único válido pra todas as casas",
                                "isCorrect": false
                            },
                            {
                                "text": "Saúde depende só da CPU do host do banco",
                                "isCorrect": false
                            },
                            {
                                "text": "Banco saudável não precisa de baseline nenhum",
                                "isCorrect": false
                            }
                        ]
                    }
                ]
            },
            {
                "titulo": "Integração padrão contra DBM",
                "blocks": [
                    {
                        "type": "text",
                        "value": "# Integração padrão contra DBM\n\nO subdomínio \"feature differences\" pede a comparação exata: o que a integração de banco padrão já fazia e o que só existe com DBM ligado. Esta é a aula-âncora pra metade dos distratores da prova."
                    },
                    {
                        "type": "quote",
                        "value": "A conta que decora: **integração padrão = métricas do servidor do banco** (conexões, throughput, locks do engine, recursos do host). **DBM = tudo isso MAIS a camada de queries** (QM, Samples, plans, correlação, Recommendations). Um não briga com o outro: o DBM senta em cima."
                    },
                    {
                        "type": "text",
                        "value": "## 1. O que a integração padrão entrega\n\nA integração de banco (o check clássico do Agent) coleta do engine:\n\n- **Conexões**: abertas, por estado, contra o limite.\n- **Throughput**: queries e transações por segundo (contagem, sem identificar quais).\n- **Locks e waits** agregados do engine.\n- **Replicação, cache e buffers** conforme o banco.\n- **Métricas do host** quando o banco roda numa máquina visível.\n\nÉ o retrato do SERVIDOR: ótimo pra saber que algo está errado, mudo sobre qual query."
                    },
                    {
                        "type": "table",
                        "value": "[[\"Pergunta\",\"Integração padrão\",\"Com DBM\"],[\"Quantas conexões agora?\",\"sim\",\"sim\"],[\"Queries por segundo no total?\",\"sim\",\"sim\"],[\"Qual query mais consome?\",\"não\",\"Query Metrics\"],[\"Plano da execução lenta?\",\"não\",\"Sample com plan\"],[\"Índice sugerido com impacto?\",\"não\",\"Recommendations\"]]"
                    },
                    {
                        "type": "text",
                        "value": "## 2. O que só o DBM traz\n\n1. **Query Metrics**: a estatística por query normalizada (latência, execução, linhas) com história pra comparar.\n2. **Query Samples**: a execução individual com o plano real.\n3. **Correlação com traces**: a query amarrada ao request da aplicação.\n4. **Recommendations**: otimização sugerida dos próprios dados.\n5. **A leitura de workload por query**: qual语句 grupo de queries cresceu junto com o incidente.\n\nA pegadinha inversa também existe: questão que oferece \"correlação com traces\" como se a integração padrão entregasse. Só com DBM e APM configurados."
                    },
                    {
                        "type": "quote",
                        "value": "Se o enunciado fala de número agregado (conexões, qps), é integração padrão. Se fala de query específica, plano ou correlação, é DBM. Essa régua resolve a maioria das questões de feature difference."
                    },
                    {
                        "type": "text",
                        "value": "## 3. Por que os dois juntos\n\nO incidente real atravessa as camadas: conexões sobem (padrão), CPU do host sobe (host), a query X piora (DBM), o endpoint Y sofre (APM). Desligar a integração padrão ao ligar o DBM é erro de operativo: perde o retrato do servidor que ainda explica metade dos sintomas. O setup saudável mantém as duas coletas apontando pro mesmo banco, com as mesmas tags."
                    },
                    {
                        "type": "text",
                        "value": "## 4. Resumo da aula\n\n- Padrão: métricas do servidor (conexões, qps, locks, recursos).\n- DBM: camada de queries (QM, Samples, plans, correlação, Recommendations).\n- Régua de prova: agregado é padrão; query específica é DBM.\n- Os dois convivem no setup saudável, com as mesmas tags."
                    }
                ],
                "questions": [
                    {
                        "statement": "O que a integração de banco padrão coleta, SEM o DBM?",
                        "difficulty": "facil",
                        "explanation": "Métricas do servidor do banco: conexões, throughput total, locks e waits agregados e recursos do host. Identificar quais queries custam caro é papel da camada do DBM.",
                        "options": [
                            {
                                "text": "Métricas do servidor, como conexões e throughput",
                                "isCorrect": true
                            },
                            {
                                "text": "Estatísticas por query já normalizada pelo DBM",
                                "isCorrect": false
                            },
                            {
                                "text": "Explain plan das execuções individuais capturadas",
                                "isCorrect": false
                            },
                            {
                                "text": "Sugestões de índice novo com impacto estimado",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Qual régua resolve a maioria das questões de feature difference na prova?",
                        "difficulty": "facil",
                        "explanation": "Dado agregado do servidor (conexões, qps) vem da integração padrão; dado de query específica (custo, plano, correlação) vem do DBM. A régua separa os lados da comparação.",
                        "options": [
                            {
                                "text": "Agregado do servidor é padrão; query específica é DBM",
                                "isCorrect": true
                            },
                            {
                                "text": "Todo dado de banco viria do DBM, sem exceção",
                                "isCorrect": false
                            },
                            {
                                "text": "A integração padrão entregaria plans e samples de graça",
                                "isCorrect": false
                            },
                            {
                                "text": "O DBM desligaria a integração padrão ao ativar",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "O time ligou o DBM e desligou a integração padrão do mesmo banco. Qual perda concreta?",
                        "difficulty": "medio",
                        "explanation": "Perde o retrato do servidor: contagem de conexões, throughput total e locks agregados que a integração padrão coleta seguem úteis no diagnóstico. O DBM acrescenta queries; não substitui as métricas de engine.",
                        "options": [
                            {
                                "text": "As métricas de conexões e throughput do engine",
                                "isCorrect": true
                            },
                            {
                                "text": "Os Query Samples capturados pelo próprio DBM",
                                "isCorrect": false
                            },
                            {
                                "text": "As Recommendations geradas dos dados do banco",
                                "isCorrect": false
                            },
                            {
                                "text": "A correlação com os traces da aplicação toda",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Uma questão oferece \"correlação entre a query e o trace do request\" como recurso. De qual produto ela está falando?",
                        "difficulty": "medio",
                        "explanation": "A correlação trace-to-query é do DBM com APM instrumentado: o sample carrega o trace_id. A integração padrão não enxerga queries nem traces, e o CSM cuida de configuração, não de banco.",
                        "options": [
                            {
                                "text": "Do DBM com o APM da aplicação",
                                "isCorrect": true
                            },
                            {
                                "text": "Da integração padrão de banco",
                                "isCorrect": false
                            },
                            {
                                "text": "Do Cloud Security Management",
                                "isCorrect": false
                            },
                            {
                                "text": "Do Log Management sem APM",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Cenário: as conexões do banco subiram, a CPU do host subiu, a query de busca piorou e o endpoint de listagem sofre, tudo no mesmo incidente. O que a régua da aula diz sobre onde cada dado mora?",
                        "difficulty": "dificil",
                        "explanation": "Cada camada tem seu dono: conexões e CPU vêm da integração padrão e do host, a query piorando é Query Metric do DBM, e o endpoint sofrendo é APM. O incidente se conta juntando as camadas com as mesmas tags, não escolhendo uma só.",
                        "options": [
                            {
                                "text": "Padrão e host pro servidor, DBM pra query, APM pro endpoint",
                                "isCorrect": true
                            },
                            {
                                "text": "Tudo se resolveria no APM, que enxerga o banco inteiro",
                                "isCorrect": false
                            },
                            {
                                "text": "Somente o DBM importaria em qualquer incidente de banco",
                                "isCorrect": false
                            },
                            {
                                "text": "Conexão e CPU seriam dados do DBM somente",
                                "isCorrect": false
                            }
                        ]
                    }
                ]
            },
            {
                "titulo": "O escopo da prova",
                "blocks": [
                    {
                        "type": "text",
                        "value": "# O escopo da prova\n\nFechando o módulo 1, o retrato do exame: formato, domínios e o recorte que economiza semanas de estudo. O formato espelha o da prova irmã Cloud SIEM: piloto curto, múltipla escolha e pré-teste embutido."
                    },
                    {
                        "type": "quote",
                        "value": "Números do guia: **120 minutos** de seat time, **60 questões** de múltipla escolha com **50 pontuadas** e **10 pré-teste** não identificadas, branco conta erro. Experiência recomendada: **6+ meses de plataforma e 6+ meses com DBM** em produção."
                    },
                    {
                        "type": "text",
                        "value": "## 1. Formato e mecânica\n\n- **Só múltipla escolha**: uma correta e dois ou mais distratores plausíveis.\n- **10 pré-teste** não valem nota e não vêm marcadas: trate todas com o mesmo cuidado.\n- **Branco conta erro**: responda tudo, mesmo no chute informado.\n- **Ritmo**: 120 minutos pra 60 questões, 2 minutos por questão com folga.\n- **Agnóstica de banco**: conceito estável do produto, sem detalhe de engine."
                    },
                    {
                        "type": "table",
                        "value": "[[\"Item\",\"Valor do guia\"],[\"Formato\",\"60 múltipla escolha\"],[\"Pontuadas\",\"50\"],[\"Pré-teste\",\"10 não identificadas\"],[\"Seat time\",\"120 minutos\"],[\"Experiência\",\"6+ meses de plataforma e DBM\"]]"
                    },
                    {
                        "type": "text",
                        "value": "## 2. Os cinco domínios\n\n1. **Datadog Database Monitoring Fundamentals**: engines e capacidades, casos de uso e diferenças de feature, indicadores de saúde, tipos de telemetria (metrics, Query Metrics, Query Samples), normalização e obfuscação, correlação com APM. Módulos 1 a 3 desta trilha.\n2. **Database Monitoring (DBM) Configuration and Setup**: configurar o Agent, validar conectividade, permissões e componentes, ajustar configuração, verificar coleta e tagging, habilitar correlação, troubleshoot de setup. Módulo 4.\n3. **Metrics, Performance, and Query Analysis**: identificar problemas, usar QM e Samples, interpretar queries normalizadas e explain plans, recursos e workload, impacto na aplicação. Módulo 5.\n4. **Dashboards, Alerts, and Visualization**: dashboards de saúde, monitores de performance, visualizações apropriadas, alertas ineficazes e ruidosos. Módulo 6.\n5. **Database Troubleshooting and Optimization**: latência, carga e blocking, causa raiz com dados, regressões, Recommendations. Módulo 7.\n\nO guia não publica pesos; o volume de subtópicos concentra a prova em fundamentos, setup e análise."
                    },
                    {
                        "type": "quote",
                        "value": "Fora de escopo na letra do guia: implementação específica de banco, programação ou SQL pra escrever, interpretação de query é o que cai, serviços específicos de nuvem, configuração profunda, provisionar banco. Estudar isso pra esta prova é tempo perdido."
                    },
                    {
                        "type": "text",
                        "value": "## 3. Como estudar por domínio\n\nA prova é de operação: pergunta o próximo passo no produto pra um sintema dado. O caminho que funciona:\n\n1. **Trilha com o produto aberto**: reconhecer cada tela citada (Query Metrics, Samples, Recommendations, monitores).\n2. **Praticar o fluxo**: configurar um check, validar coleta, investigar uma query lenta até o plano.\n3. **Simulado cronometrado**: 2 minutos por questão com correção comentada.\n4. **Learning paths recomendados** pelo guia (Datadog Fundamentals e APM são prerequisito natural: DBM correlaciona com APM)."
                    },
                    {
                        "type": "text",
                        "value": "## 4. Resumo da aula\n\n- 120 min, 60 questões, 50 pontuadas, 10 pré-teste, branco conta erro.\n- Cinco domínios: fundamentos, setup, análise, dashboards/alertas, troubleshooting.\n- Agnóstica de banco: conceito de produto, não detalhe de engine.\n- Fora de escopo: escrever SQL, nuvem específica, provisionar banco."
                    }
                ],
                "questions": [
                    {
                        "statement": "Quantas questões pontuadas tem o exame DBM Fundamentals e o que são as demais?",
                        "difficulty": "facil",
                        "explanation": "São 50 pontuadas de 60; as outras 10 são pré-teste em avaliação, sem valor na nota e sem marcação visual. Errar pré-teste não prejudica o resultado.",
                        "options": [
                            {
                                "text": "50 pontuadas e 10 pré-teste sem marcação",
                                "isCorrect": true
                            },
                            {
                                "text": "60 pontuadas sem pré-teste nenhum",
                                "isCorrect": false
                            },
                            {
                                "text": "40 pontuadas e 20 pré-teste marcadas",
                                "isCorrect": false
                            },
                            {
                                "text": "45 pontuadas e 15 pré-teste visíveis",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Qual é o seat time do exame de DBM Fundamentals?",
                        "difficulty": "facil",
                        "explanation": "O guia define 120 minutos de seat time pra 60 questões, o mesmo ritmo de 2 minutos por questão das provas irmãs da série.",
                        "options": [
                            {
                                "text": "120 minutos",
                                "isCorrect": true
                            },
                            {
                                "text": "90 minutos",
                                "isCorrect": false
                            },
                            {
                                "text": "150 minutos",
                                "isCorrect": false
                            },
                            {
                                "text": "60 minutos",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Qual domínio da prova reúne normalização de queries, tipos de telemetria e correlação com APM?",
                        "difficulty": "medio",
                        "explanation": "É o domínio Datadog Database Monitoring Fundamentals, que cobre engines, capacidades, telemetria (metrics, QM, Samples), normalização e obfuscação e a correlação com traces. Setup é outro domínio.",
                        "options": [
                            {
                                "text": "Datadog Database Monitoring Fundamentals",
                                "isCorrect": true
                            },
                            {
                                "text": "Database Monitoring (DBM) Configuration and Setup",
                                "isCorrect": false
                            },
                            {
                                "text": "Metrics, Performance, and Query Analysis",
                                "isCorrect": false
                            },
                            {
                                "text": "Dashboards, Alerts, and Visualization",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Qual destes está FORA do escopo da prova, na letra do guia?",
                        "difficulty": "medio",
                        "explanation": "Escrever queries e código de banco está fora: a prova INTERPRETA queries e planos, não pede SQL. Interpretar explain plan, configurar Agent e criar monitor são conteúdo central dos domínios.",
                        "options": [
                            {
                                "text": "Escrever queries SQL de otimização",
                                "isCorrect": true
                            },
                            {
                                "text": "Interpretar um explain plan de sample",
                                "isCorrect": false
                            },
                            {
                                "text": "Configurar o Agent para o check de banco",
                                "isCorrect": false
                            },
                            {
                                "text": "Criar monitor sobre métrica de query",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Cenário: faltam duas semanas e o candidato escolhe entre decorar sintaxe de tuning de um engine específico ou praticar o fluxo de investigação no produto. O guia apoia qual caminho?",
                        "difficulty": "dificil",
                        "explanation": "A prova é agnóstica de banco e operacional: detalhe de engine está fora de escopo e o guia recomenda meses de uso do produto. Praticar a investigação (métricas, samples, planos, monitores) é o alinhado.",
                        "options": [
                            {
                                "text": "Praticar o fluxo de investigação no produto",
                                "isCorrect": true
                            },
                            {
                                "text": "Decorar sintaxe de tuning de um engine",
                                "isCorrect": false
                            },
                            {
                                "text": "Estudar os serviços de nuvem específicos",
                                "isCorrect": false
                            },
                            {
                                "text": "Montar laboratório de provisionamento de banco",
                                "isCorrect": false
                            }
                        ]
                    }
                ]
            }
        ]
    },
    {
        "titulo": "Módulo 2 - A telemetria do DBM",
        "aulas": [
            {
                "titulo": "Os três tipos de dado",
                "blocks": [
                    {
                        "type": "text",
                        "value": "# Os três tipos de dado\n\nO subdomínio \"telemetry data types\" é o coração do primeiro domínio da prova. Esta aula organiza a telemetria do DBM em três camadas (sistema do banco, Query Metrics e Query Samples) e treina a habilidade que mais cai: diante de um sintoma, saber qual tipo de dado responde qual pergunta."
                    },
                    {
                        "type": "quote",
                        "value": "Decore a régua: **métricas do sistema mostram o SERVIDOR, Query Metrics mostram o comportamento AGREGADO das queries, Query Samples mostram EXECUÇÕES INDIVIDUAIS com plano**. A prova troca uma camada por outra em quase toda questão de telemetria."
                    },
                    {
                        "type": "text",
                        "value": "## 1. As três camadas de telemetria\n\nA doc Data Collected organiza o que o DBM enxerga em grupos distintos, e a prova cobra a distinção com precisão:\n\n1. **Métricas do sistema e do host do banco**: o retrato do servidor (CPU, memória, I/O, conexões, throughput, locks, buffers), coletado pela integração de banco que já existia antes do DBM.\n2. **Query Metrics**: estatísticas **agregadas por query normalizada** (latência média, número de execuções, tempo total, percentual do tempo do banco, linhas envolvidas).\n3. **Query Samples**: **execuções individuais** capturadas, com duração, linhas e o explain plan quando o engine fornece.\n\nCada camada responde uma pergunta diferente; nenhuma substitui a outra."
                    },
                    {
                        "type": "table",
                        "value": "[[\"Pergunta\",\"Tipo de dado\",\"Exemplo de resposta\"],[\"O servidor está saudável?\",\"métricas do sistema\",\"CPU em 95%, conexões no limite\"],[\"Qual query mais consome?\",\"Query Metrics\",\"topo por tempo total no período\"],[\"Como doeu essa execução?\",\"Query Sample\",\"duração de 8s e plano com scan\"],[\"Que caminho o engine escolheu?\",\"explain plan do sample\",\"Seq Scan na tabela de pedidos\"]]"
                    },
                    {
                        "type": "text",
                        "value": "## 2. Métricas do sistema e do host\n\nÉ a camada mais antiga e continua valendo: o check de banco coleta do engine as conexões (abertas e por estado), o throughput total, os locks e waits agregados, replicação, cache e buffers, além dos recursos do host quando o banco roda numa máquina visível. É o retrato do **servidor**: excelente pra saber QUE algo está errado, mudo sobre QUAL query explica. O DBM não aposenta essa camada; senta em cima dela."
                    },
                    {
                        "type": "text",
                        "value": "## 3. Query Metrics: o agregado por query normalizada\n\nAqui começa a camada exclusiva do DBM. O Agent lê as estatísticas internas do engine e agrupa as execuções por **query normalizada** (o digest, explicado no módulo 3): todas as variações da mesma forma lógica somam numa linha só, com **latência média**, **execuções**, **tempo total**, **percentual do tempo do banco** e **linhas**. Como são séries de métricas padrão do Datadog (por exemplo `postgresql.queries.*`), alimentam dashboards, monitores e notebooks como qualquer métrica, e mantêm história longa pra comparar períodos."
                    },
                    {
                        "type": "text",
                        "value": "## 4. Query Samples: a execução individual\n\nA terceira camada desce ao nível da execução: um **sample** é a foto de UMA execução, com a duração dela, as linhas que devolveu ou afetou, a query normalizada e, quando o engine fornece, o **explain plan real daquela execução**. É o registro forense do momento: quando o relatório noturno doeu ontem às 2h14, é o sample dessa execução que conta como foi."
                    },
                    {
                        "type": "code",
                        "value": "```sql\n-- três execuções que chegam no banco\nSELECT * FROM customers WHERE id = 13345;\nSELECT * FROM customers WHERE id = 24435;\nSELECT * FROM customers WHERE id = 34322;\n\n-- viram UMA query normalizada nas métricas\nSELECT * FROM customers WHERE id = ?;\n```"
                    },
                    {
                        "type": "text",
                        "value": "## 5. Quando cada camada responde\n\nO fluxo de investigação que a prova espera, na ordem:\n\n1. **Sintoma de servidor** (CPU, conexões, locks): métricas do sistema confirmam o desvio.\n2. **Qual query explica** o desvio: Query Metrics apontam o topo do consumo e o que mudou de patamar.\n3. **Por que essa execução doeu**: o sample traz duração, linhas e o plano real.\n4. **Ligar ao request do usuário**: o sample carrega o trace_id quando a correlação com APM está configurada (módulo 5).\n\nPular etapas custa caro: olhar sample sem passar pela métrica é procurar agulha sem saber o palheiro; olhar só métrica sem sample é diagnosticar sem necropsia."
                    },
                    {
                        "type": "quote",
                        "value": "Pegadinha dupla: as camadas não são redundantes nem equivalentes. Um sample pode existir de uma query que nunca entrou no topo das Query Metrics (pico curto de lentidão), e métrica alta de CPU não identifica query nenhuma. Trate métrica como padrão e sample como foto, nunca um pelo outro."
                    },
                    {
                        "type": "text",
                        "value": "## 6. Resumo da aula\n\n- Três camadas: sistema/host (servidor), Query Metrics (agregado por query normalizada), Query Samples (execução individual com plano).\n- Métrica diz QUE; query metric diz QUAL; sample diz COMO.\n- Fluxo: servidor, depois query, depois execução e plano.\n- Camadas se completam; ausência de métrica não anula o sample."
                    }
                ],
                "questions": [
                    {
                        "statement": "Qual tipo de dado do DBM traz estatísticas agregadas por query normalizada, como latência média e número de execuções?",
                        "difficulty": "facil",
                        "explanation": "Resolução: Query Metrics agregam por query normalizada as estatísticas de latência, execuções, tempo total e percentual do tempo do banco. Samples são execuções individuais e métricas de CPU descrevem o servidor.",
                        "options": [
                            {
                                "text": "Query Metrics",
                                "isCorrect": true
                            },
                            {
                                "text": "Métricas de CPU do host",
                                "isCorrect": false
                            },
                            {
                                "text": "Query Samples",
                                "isCorrect": false
                            },
                            {
                                "text": "Logs de acesso do banco",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "O DBA pergunta como foi a execução específica do relatório de ontem à noite, com o plano que o engine escolheu. Qual dado responde exatamente isso?",
                        "difficulty": "facil",
                        "explanation": "Resolução: o Query Sample é a foto da execução individual, com duração, linhas e o explain plan real daquele momento. A média agregada e as métricas do host não carregam o plano daquela execução.",
                        "options": [
                            {
                                "text": "O Query Sample da execução",
                                "isCorrect": true
                            },
                            {
                                "text": "A latência média agregada da query",
                                "isCorrect": false
                            },
                            {
                                "text": "A métrica de conexões do host",
                                "isCorrect": false
                            },
                            {
                                "text": "O throughput total do banco",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "A CPU do host do banco está em 95% e ninguém sabe qual query causou. Por que as métricas do sistema não fecham esse diagnóstico sozinhas?",
                        "difficulty": "medio",
                        "explanation": "Resolução: as métricas do sistema retratam o servidor (CPU, conexões, locks) sem identificar quais queries explicam o consumo. Fechar o diagnóstico exige a camada de queries, com Query Metrics apontando o topo do consumo.",
                        "options": [
                            {
                                "text": "Retratam o servidor sem identificar as queries",
                                "isCorrect": true
                            },
                            {
                                "text": "Só existem quando o DBM está desligado por completo",
                                "isCorrect": false
                            },
                            {
                                "text": "Medem somente a aplicação e o frontend da entrega",
                                "isCorrect": false
                            },
                            {
                                "text": "Param de coletar dados durante os incidentes graves",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Qual sequência usa as camadas de telemetria na ordem correta de uma investigação de banco?",
                        "difficulty": "medio",
                        "explanation": "Resolução: primeiro o sintoma do servidor aparece nas métricas de sistema, depois as Query Metrics apontam qual query explica, e o sample com o plano fecha o porquê daquela execução. Qualquer outra ordem pula etapa de detecção ou de diagnóstico.",
                        "options": [
                            {
                                "text": "Métricas do servidor, Query Metrics, sample com plano",
                                "isCorrect": true
                            },
                            {
                                "text": "Sample com plano, métricas do servidor, Query Metrics",
                                "isCorrect": false
                            },
                            {
                                "text": "Query Metrics, sample com plano, métricas do servidor",
                                "isCorrect": false
                            },
                            {
                                "text": "Métricas do servidor, sample, Query Metrics no fim",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Sobre as três camadas de telemetria do DBM, qual afirmação é a correta?",
                        "difficulty": "dificil",
                        "explanation": "Resolução: as camadas foram feitas pra se completar: a métrica detecta, a query metric localiza, o sample explica. Samples não substituem métricas de host e Query Metrics não carregam plano de execução.",
                        "options": [
                            {
                                "text": "As camadas se completam; nenhuma fecha o diagnóstico sozinha",
                                "isCorrect": true
                            },
                            {
                                "text": "Query Samples substituem métricas de host quando ativas",
                                "isCorrect": false
                            },
                            {
                                "text": "Query Metrics cobrem o papel dos samples com plano incluso",
                                "isCorrect": false
                            },
                            {
                                "text": "Métricas do sistema identificam a query culpada do incidente",
                                "isCorrect": false
                            }
                        ]
                    }
                ]
            },
            {
                "titulo": "Query Metrics em detalhe",
                "blocks": [
                    {
                        "type": "text",
                        "value": "# Query Metrics em detalhe\n\nSaber que a camada existe não basta: a prova cobra a leitura da página. Esta aula percorre as colunas, a granularidade por query normalizada, o fatiamento por banco, host e tag, e a comparação no tempo que revela tendência e regressão."
                    },
                    {
                        "type": "quote",
                        "value": "A página lista o **topo de 200 queries normalizadas por tempo total** no período escolhido. Colunas que caem na prova: **Total time** (tempo acumulado), **Average latency**, **Requests** (execuções) e **Percent time** (fatia do tempo do banco)."
                    },
                    {
                        "type": "text",
                        "value": "## 1. A página de Query Metrics\n\nNo topo, o seletor de fonte escolhe o banco (Postgres, MySQL e assim por diante) e o período. A lista mostra as 200 queries com mais tempo total de execução no período; o resto do banco soma na linha de **Other Queries**. Clique no cabeçalho de qualquer coluna pra ordenar por ela, passe o mouse pra ver a descrição da métrica e use o menu Options pra escolher quais colunas aparecem. Uma query pode entrar e sair do topo conforme o período: o que é top numa janela pode estar em Other Queries em outra."
                    },
                    {
                        "type": "table",
                        "value": "[[\"Coluna\",\"O que mede\",\"Pergunta que responde\"],[\"Total time\",\"tempo acumulado de execução\",\"onde está o maior consumo?\"],[\"Average latency\",\"duração média por execução\",\"qual query é lenta por si?\"],[\"Requests\",\"número de execuções no período\",\"qual executa demais?\"],[\"Percent time\",\"fatia do tempo do banco\",\"qual merece prioridade?\"]]"
                    },
                    {
                        "type": "text",
                        "value": "## 2. A granularidade: a query normalizada\n\nCada linha da página é um **digest**: a query bruta foi normalizada e os literais viraram `?`, então mil execuções com ids diferentes somam numa única linha com estatísticas próprias. É essa granularidade que faz a página ser pequena o bastante pra ler e estável o bastante pra comparar semanas. A obfuscação que cria o digest também protege valores sensíveis de aparecerem no produto (o módulo 3 abre isso em detalhe)."
                    },
                    {
                        "type": "code",
                        "value": "```sql\n-- query com literais, como chega no banco\nSELECT * FROM timeperiods\nWHERE start >= '2022-01-01'\n  AND end <= '2022-12-31'\n  AND num = 5;\n\n-- a mesma query já normalizada no DBM\nSELECT * FROM timeperiods\nWHERE start >= ? AND end <= ? AND num = ?;\n```"
                    },
                    {
                        "type": "text",
                        "value": "## 3. Fatiando por banco, host e tag\n\nA página aceita agrupar por até três critérios ao mesmo tempo (por exemplo host, env e datacenter), e as facetas da esquerda filtram por Services, hosts, environments e tags de banco (Postgres expõe `database` e `user`; MySQL expõe `schema`). Um detalhe que separa candidato aprovado: o texto da query como tag é truncado em 200 caracteres e pode não ser único. Pra filtrar numa query só, use o **`query_signature`**, o hash da query normalizada que funciona como ID único. A página de detalhes da query (clicando nela) traz o texto completo, as tags, os hosts que a executam e atalhos pros samples dela."
                    },
                    {
                        "type": "text",
                        "value": "## 4. Comparando no tempo: tendência e regressão\n\nO valor da história aparece aqui: mude o período e compare a mesma query antes e depois do deploy ou do crescimento da tabela. Na página de detalhes, os gráficos comparam a query contra todas as outras, o que separa \"a query piorou\" de \"o banco inteiro piorou\". Regressões clássicas que essa comparação pega: Average latency subindo com o mesmo código (dado cresceu), Requests explodindo (código novo chamando em loop) e Percent time engolindo o banco (a query virou o gargalo)."
                    },
                    {
                        "type": "quote",
                        "value": "Pegadinha da média: latência média alta com poucas execuções por dia pode ter impacto pequeno no banco. Quem prioriza olha Total time e Percent time; Average latency sozinha indica dor por execução, não peso no conjunto."
                    },
                    {
                        "type": "text",
                        "value": "## 5. Resumo da aula\n\n- Página: topo 200 por tempo total, colunas Total time, Average latency, Requests, Percent time.\n- Linha = query normalizada (digest); o resto soma em Other Queries.\n- Fatiar: agrupamento até três critérios; pra uma query só, filtre por query_signature.\n- Comparar períodos revela tendência e regressão; priorize pelo tempo total, não só pela média."
                    }
                ],
                "questions": [
                    {
                        "statement": "Na página de Query Metrics, o que mostra a coluna Percent time?",
                        "difficulty": "facil",
                        "explanation": "Resolução: Percent time é a fatia do tempo total do banco que a query consumiu no período. É a coluna de priorização: quem domina o percentual é o melhor candidato a otimização.",
                        "options": [
                            {
                                "text": "A fatia do tempo do banco que a query consome",
                                "isCorrect": true
                            },
                            {
                                "text": "A duração média de cada execução da query",
                                "isCorrect": false
                            },
                            {
                                "text": "O número de execuções no período escolhido",
                                "isCorrect": false
                            },
                            {
                                "text": "O total de linhas devolvidas por execução",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Como o DBM junta execuções de mesma forma lógica numa única linha de Query Metrics?",
                        "difficulty": "facil",
                        "explanation": "Resolução: a query é normalizada em digest, com os literais trocados por ?, e todas as execuções da mesma forma lógica somam juntas. Não há linha por variação de parâmetro nem arredondamento de latência.",
                        "options": [
                            {
                                "text": "Normaliza a query trocando literais por ?",
                                "isCorrect": true
                            },
                            {
                                "text": "Guarda cada variação de parâmetro em linha própria",
                                "isCorrect": false
                            },
                            {
                                "text": "Arredonda a latência de cada execução até milissegundos",
                                "isCorrect": false
                            },
                            {
                                "text": "Somando todas as queries do mesmo host numa linha",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "A query A tem latência média de 900ms e roda 50 vezes por dia; a query B tem 12ms e roda milhões de vezes. Qual coluna evita priorizar errado?",
                        "difficulty": "medio",
                        "explanation": "Resolução: Total time acumula o tempo consumido no período, e é nele que B aparece como o maior custo do banco. A média alta de A com poucas execuções indica dor por execução, mas impacto pequeno no total.",
                        "options": [
                            {
                                "text": "Total time, o tempo acumulado no período",
                                "isCorrect": true
                            },
                            {
                                "text": "Average latency, a duração média por execução",
                                "isCorrect": false
                            },
                            {
                                "text": "Requests, a contagem bruta de execuções",
                                "isCorrect": false
                            },
                            {
                                "text": "Rows/Query, as linhas devolvidas por execução",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Qual forma correta de filtrar a página de Query Metrics numa única query normalizada específica?",
                        "difficulty": "medio",
                        "explanation": "Resolução: o facet query_signature é o hash da query normalizada e serve de ID único. A tag de texto da query é truncada em 200 caracteres e pode colidir entre queries diferentes.",
                        "options": [
                            {
                                "text": "Pelo facet query_signature, hash único da query",
                                "isCorrect": true
                            },
                            {
                                "text": "Pelo texto completo da query no campo de busca",
                                "isCorrect": false
                            },
                            {
                                "text": "Pela tag query, que identifica cada query",
                                "isCorrect": false
                            },
                            {
                                "text": "Pela métrica postgresql.queries.count",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Depois de um deploy de quinta, um endpoint piorou e nada mudou no banco. Qual uso de Query Metrics confirma a regressão e aponta a causa?",
                        "difficulty": "dificil",
                        "explanation": "Resolução: comparar o período anterior e posterior na mesma página mostra qual query normalizada mudou de patamar (latência, execuções ou tempo total). O deploy que chama a mesma query com mais frequência aparece como crescimento de Requests, sem mudança no banco.",
                        "options": [
                            {
                                "text": "Comparar períodos e achar a query que mudou de patamar",
                                "isCorrect": true
                            },
                            {
                                "text": "Agrupar por datacenter e ver qual região tem mais queries",
                                "isCorrect": false
                            },
                            {
                                "text": "Ordenar por Requests e culpar a query mais executada",
                                "isCorrect": false
                            },
                            {
                                "text": "Buscar o trace_id da requisição na página de samples",
                                "isCorrect": false
                            }
                        ]
                    }
                ]
            },
            {
                "titulo": "Query Samples em detalhe",
                "blocks": [
                    {
                        "type": "text",
                        "value": "# Query Samples em detalhe\n\nA métrica diz qual query pesa; o sample conta a história de uma execução. Esta aula entra na página de samples: o que cada captura carrega, quando ela acontece, o valor forense do plano real e o limite de trabalhar com amostra."
                    },
                    {
                        "type": "quote",
                        "value": "Sample é FOTO de uma execução: duração, linhas, query normalizada e o **explain plan real daquela execução**. A página mostra todos os bancos juntos e é um retrato do momento, não um censo."
                    },
                    {
                        "type": "text",
                        "value": "## 1. O que é um sample\n\nA página de samples é um **snapshot no tempo** de queries rodando e recém terminadas: cada linha é UMA execução, com duração, linhas retornadas ou afetadas e a query normalizada. Diferente da página de métricas, onde você escolhe a fonte, aqui os bancos suportados aparecem juntos; filtre pelo facet `source` pra isolar um. No detalhe do sample, os tiles de Source, Host e Client IP levam pro dashboard do host e pro tráfego de rede do cliente, o que responde quem estava rodando a query."
                    },
                    {
                        "type": "text",
                        "value": "## 2. Quando o sample é capturado\n\nA coleta não tem limite de queries únicas, mas é **enviesada pra execuções lentas ou frequentes**: o que dói ou repete tem mais chance de vira sample. Por isso uma query pode ter sample sem nunca ter entrado no topo das Query Metrics (o pico foi curto demais pra sustentar vaga no topo) e uma query rápida de uso único pode aparecer como sample sem existir nas métricas agregadas."
                    },
                    {
                        "type": "table",
                        "value": "[[\"Facet da página\",\"Uso típico\"],[\"duration\",\"achar as execuções mais longas\"],[\"row count\",\"achar queries que movimentam muitas linhas\"],[\"explain plan cost\",\"comparar custo entre execuções\"],[\"client IP\",\"descobrir qual aplicação rodou a query\"],[\"indexes\",\"ver quais índices as queries usam\"]]"
                    },
                    {
                        "type": "text",
                        "value": "## 3. O valor forense: o plano real daquela execução\n\nNo detalhe do sample, a seção de explain plan traz a duração e o custo **desta execução** e, ao lado, a média e o p90 de todos os snapshots capturados no período: dá pra ver na hora se aquela execução foi um outlier. As medidas aparecem por nó do plano: **startup cost**, **total cost**, **plan rows** e **plan width**. É o exame de corpo delito: a métrica pode dizer que a query tem 12ms de média; o sample prova que aquela execução levou 8s e mostra o plano que o engine escolheu naquele momento."
                    },
                    {
                        "type": "code",
                        "value": "```text\nSample: 2026-11-30 02:14:07 UTC\nDuração: 8.4 s    Linhas: 1.2 M    Host: db-prod-03\nstatement: SELECT * FROM orders WHERE customer_id = ?\n\nExplain plan (medidas por nó)\n  Seq Scan on orders\n    startup cost: 0.00      total cost: 48231.00\n    plan rows:   1204551     plan width: 214\n\ndeste sample: 8.4 s   média do período: 1.1 s   p90: 3.2 s\n```"
                    },
                    {
                        "type": "text",
                        "value": "## 4. Limitações: é amostra, não censo\n\nO snapshot não mostra TODAS as queries: indica proporções, não inventário completo. Ausência de sample não prova que a query não rodou; prova apenas que nenhuma captura foi selecionada. No detalhe, os gráficos de execuções, duração e linhas só aparecem se a query for top (com métricas associadas); fora do topo, os gráficos vêm vazios e o sample segue valendo como evidência da execução. Pra padrão e volume, quem responde é a métrica; o sample responde o caso individual."
                    },
                    {
                        "type": "quote",
                        "value": "Pegadinha de prova: enunciados que tratam samples como censo completo do banco. A doc é explícita: é um snapshot no tempo que não representa todas as queries. Outra: sample sem gráficos não é bug, é query fora do topo."
                    },
                    {
                        "type": "text",
                        "value": "## 5. Resumo da aula\n\n- Sample: execução individual com duração, linhas, query normalizada e plano real.\n- Coleta enviesada pra lentas e frequentes; sample pode existir sem métrica associada.\n- Detalhe: custo e duração da execução contra média e p90 do período; medidas por nó.\n- É amostra, não censo: ausência de sample não prova ausência de execução."
                    }
                ],
                "questions": [
                    {
                        "statement": "O que é um Query Sample no DBM?",
                        "difficulty": "facil",
                        "explanation": "Resolução: o sample é a captura de uma execução individual, com duração, linhas e o plano quando disponível. Média, total de execuções e soma do tempo são estatísticas das Query Metrics.",
                        "options": [
                            {
                                "text": "Uma execução individual capturada com contexto",
                                "isCorrect": true
                            },
                            {
                                "text": "A média de latência da query no período",
                                "isCorrect": false
                            },
                            {
                                "text": "O total de execuções da query por host",
                                "isCorrect": false
                            },
                            {
                                "text": "A soma do tempo de todas as queries do banco",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Qual informação do sample entrega o valor forense que a métrica não tem?",
                        "difficulty": "facil",
                        "explanation": "Resolução: o sample carrega o explain plan real daquela execução, junto da duração e das linhas. A métrica agrega e não guarda o plano de execução individual.",
                        "options": [
                            {
                                "text": "O explain plan real daquela execução",
                                "isCorrect": true
                            },
                            {
                                "text": "O número de conexões abertas no host",
                                "isCorrect": false
                            },
                            {
                                "text": "A contagem total de execuções no dia",
                                "isCorrect": false
                            },
                            {
                                "text": "A taxa de acerto do cache do banco",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "No detalhe de um sample, os gráficos de execuções e duração vieram vazios. Qual explicação correta?",
                        "difficulty": "medio",
                        "explanation": "Resolução: os gráficos só existem quando a query é top e tem métricas associadas; fora do topo, vêm em branco e o sample continua válido como evidência. Não é falha de coleta nem exige correlação com traces.",
                        "options": [
                            {
                                "text": "A query não é top, então não há métricas dela",
                                "isCorrect": true
                            },
                            {
                                "text": "O Agent perdeu a conexão com o banco naquele dia",
                                "isCorrect": false
                            },
                            {
                                "text": "A query roda somente em horário de manutenção",
                                "isCorrect": false
                            },
                            {
                                "text": "Os gráficos exigem correlação com traces habilitada",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Qual facet da página de samples ajuda a descobrir qual aplicação rodou a query capturada?",
                        "difficulty": "medio",
                        "explanation": "Resolução: o facet de client IP (com a porta) identifica quem conectou; cruzando o IP com o tráfego de rede agrupado por serviço, vê-se qual serviço executou a query. Duration, env e rows não identificam o cliente.",
                        "options": [
                            {
                                "text": "O facet de client IP da conexão",
                                "isCorrect": true
                            },
                            {
                                "text": "O facet de duration da execução",
                                "isCorrect": false
                            },
                            {
                                "text": "O facet de env do host do banco",
                                "isCorrect": false
                            },
                            {
                                "text": "O facet de rows devolvidas na execução",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Por que o DBM pode ter um sample de uma query que não aparece nas Query Metrics?",
                        "difficulty": "dificil",
                        "explanation": "Resolução: o sampling é enviesado pra execuções lentas ou frequentes, e um pico breve gera sample sem sustentar a query no topo por tempo total. Métricas e samples têm critérios próprios de seleção; um não é pré-requisito do outro.",
                        "options": [
                            {
                                "text": "A lentidão foi breve demais pra virar top query",
                                "isCorrect": true
                            },
                            {
                                "text": "Samples ignoram a normalização de queries",
                                "isCorrect": false
                            },
                            {
                                "text": "Só queries sem índice geram samples no DBM",
                                "isCorrect": false
                            },
                            {
                                "text": "A página de métricas oculta queries com plano",
                                "isCorrect": false
                            }
                        ]
                    }
                ]
            },
            {
                "titulo": "Explain plans",
                "blocks": [
                    {
                        "type": "text",
                        "value": "# Explain plans\n\nO plano de execução é a língua que o engine fala quando explica o que fez. A prova cobra leitura: dado o plano, achar o sintoma clássico. Não vira aula de tuning; o guia deixa explícito que escrever queries está fora de escopo."
                    },
                    {
                        "type": "quote",
                        "value": "O plano mostra o caminho que o engine escolheu: **método de acesso, estratégia de join, custo estimado e linhas estimadas**. Os sintomas clássicos: scan completo em tabela grande e join caro. Você LÊ o plano; não reescreve a query."
                    },
                    {
                        "type": "text",
                        "value": "## 1. O que o plano mostra\n\nO plano é uma árvore de nós, cada nó um passo da execução:\n\n- **Método de acesso**: como cada tabela é lida (scan completo, leitura por índice).\n- **Estratégia de join**: como as tabelas se combinam (loop aninhado, hash, merge).\n- **Custo estimado**: o número sem unidade que o engine usa pra comparar caminhos.\n- **Linhas estimadas**: a previsão de quantas linhas cada passo produz, calculada das estatísticas do dado."
                    },
                    {
                        "type": "code",
                        "value": "```text\nNested Loop  (cost=0.86..12045.30 rows=512)\n  ->  Index Scan using idx_orders_customer on orders\n        (cost=0.43..8902.10 rows=512)\n        Index Cond: customer_id = ?\n  ->  Seq Scan on customers\n        (cost=0.00..3120.00 rows=120400)\n```"
                    },
                    {
                        "type": "table",
                        "value": "[[\"Elemento do plano\",\"Leitura prática\"],[\"Seq Scan em tabela grande\",\"leitura completa, candidato a índice\"],[\"Index Scan ou Index Seek\",\"acesso seletivo pela chave\"],[\"Join entre duas tabelas grandes\",\"custo cresce com as linhas dos lados\"],[\"rows estimado muito acima do retorno\",\"estatística velha ou filtro pouco seletivo\"]]"
                    },
                    {
                        "type": "text",
                        "value": "## 2. As medidas por nó\n\nNo DBM, o plano do sample traz por nó: **startup cost** (custo até a primeira linha sair), **total cost** (custo até a última linha), **plan rows** (linhas estimadas) e **plan width** (largura média da linha). O custo é **sem unidade e relativo**: serve pra o engine comparar dois planos e pra você comparar variações da mesma query, não como nota absoluta de desempenho."
                    },
                    {
                        "type": "text",
                        "value": "## 3. Os sintomas clássicos\n\nTrês achados cobrem a maioria das questões:\n\n1. **Scan completo em tabela grande**: o engine lê a tabela inteira porque não há caminho seletivo; em tabela pequena o mesmo scan é barato e normal.\n2. **Join caro**: combinar duas tabelas grandes sem filtro antes faz o custo crescer com o produto das linhas.\n3. **Estimativa estourada**: rows estimado muito maior que o retorno real sugere estatísticas desatualizadas ou falta de seletividade no filtro."
                    },
                    {
                        "type": "text",
                        "value": "## 4. O plano muda quando o dado muda\n\nO plano não é propriedade da query, é decisão do engine sobre o estado do dado: a tabela dobrou, a estatística envelheceu, o engine troca de caminho. Por isso o DBM coleta planos continuamente e a mesma query normalizada pode exibir **múltiplos planos**, normalizados e listados separadamente, cada um com seu custo. A troca de plano é explicação clássica de regressão sem mudança de código."
                    },
                    {
                        "type": "quote",
                        "value": "Pegadinha do custo: 8.5 contra 8.7 não significa nada isolado; custo é comparação relativa. O que manda investigar é diferença GRANDE entre planos que deveriam ser parecidos."
                    },
                    {
                        "type": "text",
                        "value": "## 5. Interpretação, não tuning\n\nO guia é claro: a prova interpreta, não escreve SQL. Diante do plano, a tarefa é nomear o sintoma (scan completo? join caro? estimativa fora?) e indicar a direção (índice, estatística, filtro), que as Recommendations do DBM formalizam com impacto estimado. Sintaxe de tuning de um engine específico está fora de escopo."
                    },
                    {
                        "type": "text",
                        "value": "## 6. Resumo da aula\n\n- Plano: método de acesso, join, custo estimado e linhas estimadas por nó.\n- Medidas do DBM: startup cost, total cost, plan rows, plan width.\n- Sintomas: scan completo em tabela grande, join caro, estimativa estourada.\n- Plano muda com o dado; múltiplos planos por query são normais e comparáveis por custo relativo."
                    }
                ],
                "questions": [
                    {
                        "statement": "O que o explain plan anexado a um Query Sample mostra?",
                        "difficulty": "facil",
                        "explanation": "Resolução: o plano é o caminho de execução escolhido pelo engine naquela execução, com métodos de acesso, joins e estimativas. Ele não carrega literais nem dados de conexão.",
                        "options": [
                            {
                                "text": "O caminho de execução escolhido pelo engine",
                                "isCorrect": true
                            },
                            {
                                "text": "O texto original da query com os literais",
                                "isCorrect": false
                            },
                            {
                                "text": "A lista de usuários conectados ao banco",
                                "isCorrect": false
                            },
                            {
                                "text": "O horário exato da próxima execução",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "No plano de uma query lenta sobre uma tabela grande, qual é o sintoma clássico que a prova cobra?",
                        "difficulty": "facil",
                        "explanation": "Resolução: scan completo (Seq Scan) em tabela grande indica leitura inteira sem caminho seletivo, o candidato clássico a índice. Acesso por índice e joins pequenos são sinais de plano saudável.",
                        "options": [
                            {
                                "text": "Scan completo (Seq Scan) na tabela grande",
                                "isCorrect": true
                            },
                            {
                                "text": "Index Scan usando a chave primária",
                                "isCorrect": false
                            },
                            {
                                "text": "Retorno de poucas linhas pelo índice",
                                "isCorrect": false
                            },
                            {
                                "text": "Join entre tabelas pequenas em memória",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Dois planos da mesma query custam 8.5 e 8.7. O que a doc do DBM diz sobre esse tipo de comparação?",
                        "difficulty": "medio",
                        "explanation": "Resolução: o custo é uma medida sem unidade, útil em comparação relativa entre planos, e diferenças mínimas não significam melhor ou pior. O sinal de investigação é diferença grande entre planos que deveriam ser parecidos.",
                        "options": [
                            {
                                "text": "Custo é relativo, não um número absoluto",
                                "isCorrect": true
                            },
                            {
                                "text": "Custo 8.7 é sempre 2% pior que 8.5",
                                "isCorrect": false
                            },
                            {
                                "text": "Custo mede milissegundos de execução real",
                                "isCorrect": false
                            },
                            {
                                "text": "Custo alto garante query lenta na prática",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "A mesma query normalizada mostra dois planos diferentes no DBM, em semanas distintas. Qual a explicação correta?",
                        "difficulty": "medio",
                        "explanation": "Resolução: o plano depende das estatísticas e do volume do dado; quando mudam, o engine pode trocar de caminho, e o DBM lista os múltiplos planos separadamente. Ninguém reescreveu a query nem o Agent trocou de usuário.",
                        "options": [
                            {
                                "text": "O dado e as estatísticas mudaram o custo dos caminhos",
                                "isCorrect": true
                            },
                            {
                                "text": "O DBM reescreveu a query entre as duas semanas",
                                "isCorrect": false
                            },
                            {
                                "text": "O Agent alternou o usuário de leitura da coleta",
                                "isCorrect": false
                            },
                            {
                                "text": "A query foi executada por serviços distintos do APM",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "O plano mostra Seq Scan com plan rows de 1.2 milhão numa tabela de pedidos que triplicou no ano, e a query devolve 40 linhas. Qual leitura correta?",
                        "difficulty": "dificil",
                        "explanation": "Resolução: estimativa alta com retorno pequeno é falta de seletividade: o engine não tem caminho que reduza as linhas cedo, então varre a tabela grande. É o caso clássico de índice ausente ou filtro pouco seletivo, não de bug do engine.",
                        "options": [
                            {
                                "text": "Estimativa alta com retorno pequeno: falta seletividade",
                                "isCorrect": true
                            },
                            {
                                "text": "O engine devolve menos linhas que o estimado por bug",
                                "isCorrect": false
                            },
                            {
                                "text": "A tabela cresceu e o índice ficou maior que os dados",
                                "isCorrect": false
                            },
                            {
                                "text": "O plano usa índice mas as estatísticas duplicaram",
                                "isCorrect": false
                            }
                        ]
                    }
                ]
            },
            {
                "titulo": "Retenção dos dados de query",
                "blocks": [
                    {
                        "type": "text",
                        "value": "# Retenção dos dados de query\n\nCada tipo de dado do DBM tem sua própria janela de retenção, e a prova testa a implicação prática disso. Esta aula firma os números atuais da doc oficial, o hábito de conferir antes de cravar e o que muda no runbook de investigação."
                    },
                    {
                        "type": "quote",
                        "value": "Números da doc oficial (Data Collected, seção de retenção): **Query Metrics ficam 15 meses; Query Samples ficam 15 dias**. A referência citada pelo guia é a doc **Query Retention Periods**: confira lá antes de cravar número em prova, runbook ou estimativa."
                    },
                    {
                        "type": "text",
                        "value": "## 1. Janelas próprias pra cada tipo de dado\n\nO DBM não guarda tudo pelo mesmo prazo. As Query Metrics, por serem séries agregadas, mantêm história longa; os Query Samples, eventos individuais ricos (com plano, duração e linhas), têm janela bem menor; e os explain plans vivem ligados aos samples que os carregam. As métricas de sistema e host seguem as janelas próprias da plataforma, separadas dessa discussão."
                    },
                    {
                        "type": "table",
                        "value": "[[\"Dado\",\"Janela na doc atual\",\"Implicação prática\"],[\"Query Metrics\",\"15 meses\",\"tendência longa e regressão anual\"],[\"Query Samples\",\"15 dias\",\"investigação de sample tem prazo\"],[\"Explain plans\",\"sem número na doc\",\"viajam com os samples\"],[\"Métricas de host\",\"janelas da plataforma\",\"saúde do servidor à parte\"]]"
                    },
                    {
                        "type": "text",
                        "value": "## 2. A janela longa das Query Metrics\n\nCom 15 meses de métrica por query normalizada, dá pra comparar sazonalidade (o pico de fim de ano contra o do ano passado), crescimento de workload e regressões antigas, além de sustentar planejamento de capacity. É nela que vive a história: quando alguém pergunta se a query piorou desde março, é a métrica que responde, não o sample."
                    },
                    {
                        "type": "text",
                        "value": "## 3. A janela curta dos Query Samples\n\nOs samples duram 15 dias: a investigação forense (o plano real daquela execução, o client IP, o cruzamento com traces) tem que acontecer enquanto a evidência existe. Incidente de sexta se investiga na semana; quem deixa pra depois encontra a métrica da query, mas não a foto da execução. Quando a evidência precisa sobreviver ao prazo, o caminho é exportar o sample ou anexá-lo ao registro do incidente, porque o link deixa de resolver quando o dado expira."
                    },
                    {
                        "type": "text",
                        "value": "## 4. O hábito que a prova testa\n\nJanela de retenção é o tipo de número que muda com o produto: a doc oficial é a fonte, e a página citada pelo guia é a Query Retention Periods (com a seção de retenção na doc Data Collected). O comportamento esperado do candidato: cravar o número só depois de conferir a doc vigente e, na dúvida, escrever o runbook em conceito (métrica longa, sample curto) em vez de em número fixo. O que não envelhece é o contraste entre as janelas e suas implicações."
                    },
                    {
                        "type": "quote",
                        "value": "Pegadinha: o alerta de segunda não pode esperar o comitê do mês. O sample expira em dias; o que sobra depois da janela é a métrica. Runbook de banco sério marca o prazo de sample no próprio fluxo de incidente."
                    },
                    {
                        "type": "text",
                        "value": "## 5. Resumo da aula\n\n- Query Metrics: 15 meses na doc atual; Query Samples: 15 dias; planos seguem os samples.\n- Tendência longa mora na métrica; forense de execução mora no sample, com prazo.\n- Fonte oficial: Query Retention Periods; confira antes de cravar número.\n- Evidência que precisa durar mais que a janela: exporte ou anexe ao incidente."
                    }
                ],
                "questions": [
                    {
                        "statement": "Qual dado de query tem a janela de retenção maior no DBM, segundo a doc atual?",
                        "difficulty": "facil",
                        "explanation": "Resolução: Query Metrics são retidas por 15 meses, contra 15 dias dos Query Samples. O explain plan vive ligado ao sample e segue a janela curta.",
                        "options": [
                            {
                                "text": "Query Metrics, por serem agregadas",
                                "isCorrect": true
                            },
                            {
                                "text": "Query Samples, por terem planos",
                                "isCorrect": false
                            },
                            {
                                "text": "Explain plans, por serem texto puro",
                                "isCorrect": false
                            },
                            {
                                "text": "Other Queries, por somarem o resto",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Um incidente de sexta deixou samples com o plano da execução lenta. Qual prática alinhada à retenção?",
                        "difficulty": "facil",
                        "explanation": "Resolução: como os samples expiram em dias, a investigação e o export da evidência devem acontecer dentro da janela. Esperar reunião mensal deixa só a métrica, sem a foto da execução.",
                        "options": [
                            {
                                "text": "Investigar e exportar a evidência em dias",
                                "isCorrect": true
                            },
                            {
                                "text": "Esperar o comitê mensal pra abrir o plano",
                                "isCorrect": false
                            },
                            {
                                "text": "Guardar o link do sample no backlog do time",
                                "isCorrect": false
                            },
                            {
                                "text": "Reproduzir a query no banco de produção",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "O relatório anual de capacity precisa de 12 meses de histórico por query. Qual fonte correta?",
                        "difficulty": "medio",
                        "explanation": "Resolução: Query Metrics retêm meses de história (15 na doc atual) e sustentam tendência longa. Samples expiram em dias e não servem de base pra série histórica anual.",
                        "options": [
                            {
                                "text": "Query Metrics, que retêm meses de história",
                                "isCorrect": true
                            },
                            {
                                "text": "Query Samples, com exports mensais salvos",
                                "isCorrect": false
                            },
                            {
                                "text": "Explain plans, com custos acumulados",
                                "isCorrect": false
                            },
                            {
                                "text": "Other Queries, com a tendência do resto",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Um incidente de 20 dias atrás precisa do plano da execução lenta de então. O que existe hoje?",
                        "difficulty": "medio",
                        "explanation": "Resolução: com samples retidos por 15 dias, a foto da execução (e o plano dela) já expirou; o que resta é a métrica da query, que mostra a tendência daquele dia. Nem tudo se perde, mas o forense se perdeu.",
                        "options": [
                            {
                                "text": "A métrica da query; o sample já expirou",
                                "isCorrect": true
                            },
                            {
                                "text": "O sample completo com plano e duração",
                                "isCorrect": false
                            },
                            {
                                "text": "Nada: todo dado de query expira em dias",
                                "isCorrect": false
                            },
                            {
                                "text": "Só o explain plan, guardado à parte",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Antes de cravar os prazos de retenção num runbook de investigação, qual atitude é a correta?",
                        "difficulty": "dificil",
                        "explanation": "Resolução: retenção é número que muda com o produto; a referência é a doc oficial (Query Retention Periods, seção de retenção da doc Data Collected). O runbook durável escreve o conceito, métrica longa e sample curto, e marca a conferência na doc vigente.",
                        "options": [
                            {
                                "text": "Conferir a doc oficial e escrever o conceito",
                                "isCorrect": true
                            },
                            {
                                "text": "Copiar os números de um blog antigo do fabricante",
                                "isCorrect": false
                            },
                            {
                                "text": "Usar a mesma janela das métricas de host sempre",
                                "isCorrect": false
                            },
                            {
                                "text": "Cravar os números atuais sem revisão futura",
                                "isCorrect": false
                            }
                        ]
                    }
                ]
            }
        ]
    },
    {
        "titulo": "Módulo 3 - Queries normalizadas",
        "aulas": [
            {
                "titulo": "Por que normalizar",
                "blocks": [
                    {
                        "type": "text",
                        "value": "# Por que normalizar\n\nO subdomínio de telemetria da prova traz \"query normalization and obfuscation\" como conceito central, e esta aula firma por que ele existe. Sem normalização, o dado de query do DBM seria inútil na prática: cada execução com um literal diferente viraria uma \"query\" distinta e o agregado não existiria."
                    },
                    {
                        "type": "quote",
                        "value": "A prova cobra o racional: **normalização é o que torna a estatística de query possível**. Ela agrupa execuções da mesma FORMA lógica numa linha só, e é sobre essa linha que latência média, execuções e percentual de tempo passam a significar algo."
                    },
                    {
                        "type": "text",
                        "value": "## 1. O problema da query com literal\n\nQuase toda query de aplicação carrega parâmetros: o id do pedido, o email do usuário, o período do relatório. O banco vê cada execução com o valor concreto:\n\n- Usuário A busca o pedido 13345.\n- Usuário B busca o pedido 24435.\n- O batch busca o pedido 34322.\n\nSão três execuções da MESMA intenção, com três textos diferentes. Sem um tratamento prévio, cada uma seria contada como uma query distinta."
                    },
                    {
                        "type": "code",
                        "value": "```sql\n-- o que o banco viu: três execuções com literais diferentes\nSELECT * FROM customers WHERE id = 13345;\nSELECT * FROM customers WHERE id = 24435;\nSELECT * FROM customers WHERE id = 34322;\n```"
                    },
                    {
                        "type": "text",
                        "value": "## 2. Uma linha só pra a mesma forma lógica\n\nA normalização troca os literais por `?` e agrupa tudo que tem a mesma forma lógica. As três execuções acima passam a ser uma única entrada, com a estatística somada e a latência calculada sobre o conjunto:"
                    },
                    {
                        "type": "code",
                        "value": "```sql\n-- a forma normalizada que representa as três execuções\nSELECT * FROM customers WHERE id = ?;\n```"
                    },
                    {
                        "type": "table",
                        "value": "[[\"Pergunta\",\"Sem normalização\",\"Com normalização\"],[\"Entradas no ranking\",\"uma por literal diferente\",\"uma por forma lógica\"],[\"Latência média da busca por id\",\"não existe, execuções isoladas\",\"calculada sobre o grupo\"],[\"Tendência ao longo do dia\",\"invisível, texto sempre novo\",\"curva por query estável\"],[\"Comparar com a semana passada\",\"textos diferentes não comparam\",\"mesma forma, comparação direta\"]]"
                    },
                    {
                        "type": "text",
                        "value": "## 3. Estatística útil exige agregação\n\nOs números que a prova cobra fazem sentido só sobre um grupo de execuções:\n\n1. **Execuções**: quantas vezes aquela forma rodou.\n2. **Latência média e quantis**: como o grupo se comporta, não uma execução sorteada.\n3. **Total time e percent time**: quanto do tempo do banco essa forma consumiu.\n4. **Rows**: volume de linhas típico do grupo.\n\nSem o agrupamento, cada número nasceria de uma amostra de tamanho um, e o ranking de consumo seria um sorteio."
                    },
                    {
                        "type": "quote",
                        "value": "Pegadinha: a linha do ranking NÃO é uma execução. É a FORMA normalizada de milhares de execuções somadas. Quem lê a linha como se fosse uma query individual erra questão de interpretação."
                    },
                    {
                        "type": "text",
                        "value": "## 4. O conceito no domínio da prova\n\nO guia lista \"query normalization and obfuscation\" junto dos tipos de telemetria do domínio Datadog Database Monitoring Fundamentals. A prova não pede implementação: pede que você explique POR QUE a normalização existe, O QUE ela preserva (a forma lógica) e O QUE ela descarta (os valores). É ela também que sustenta a comparação de performance ao longo do tempo e o comportamento estável do ranking entre hoje e ontem."
                    },
                    {
                        "type": "text",
                        "value": "## 5. Resumo da aula\n\n- Sem normalização, cada literal geraria uma \"query\" distinta e o agregado não existiria.\n- Normalizar é agrupar execuções da mesma forma lógica numa linha só.\n- Latência média, execuções e percent time só fazem sentido sobre o grupo.\n- A linha do ranking é a forma, não uma execução individual."
                    }
                ],
                "questions": [
                    {
                        "statement": "Por que o DBM normaliza queries antes de montar o ranking de Query Metrics?",
                        "difficulty": "facil",
                        "explanation": "Resolução: a normalização existe pra agrupar. Sem ela, execuções da mesma forma lógica ficariam fragmentadas em linhas sem estatística útil; com ela, o ranking mostra uma linha por forma com os números somados. Encurtar texto, cortar queries lentas e converter sintaxe não são objetivos dela.",
                        "options": [
                            {
                                "text": "Pra agrupar execuções da mesma forma lógica numa estatística única",
                                "isCorrect": true
                            },
                            {
                                "text": "Pra reduzir o tamanho do texto enviado pra plataforma a cada execução",
                                "isCorrect": false
                            },
                            {
                                "text": "Pra impedir que queries lentas apareçam no topo do consumo do banco",
                                "isCorrect": false
                            },
                            {
                                "text": "Pra transformar queries antigas na sintaxe mais recente do engine",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "O que aconteceria com a estatística de latência de uma busca por id se não houvesse normalização?",
                        "difficulty": "facil",
                        "explanation": "Resolução: sem normalização, cada execução com literal diferente seria uma \"query\" distinta e não haveria conjunto sobre o qual calcular média. As demais opções descrevem efeitos que não decorrem da ausência de agrupamento.",
                        "options": [
                            {
                                "text": "Cada execução com id diferente contaria como query separada",
                                "isCorrect": true
                            },
                            {
                                "text": "A latência média subiria porque o texto ficaria maior em cada envio",
                                "isCorrect": false
                            },
                            {
                                "text": "O DBM mostraria apenas a execução mais lenta entre todas as buscas",
                                "isCorrect": false
                            },
                            {
                                "text": "A busca por id sairia do ranking por não ter texto fixo no filtro",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Uma query de busca roda 40 mil vezes por dia com literais diferentes. O que a normalização garante a ela no DBM?",
                        "difficulty": "medio",
                        "explanation": "Resolução: as 40 mil execuções têm a mesma forma lógica, então a normalização as soma numa linha com a estatística agregada. Amostras individuais vivem no nível de sample, e a troca de literal não gera alerta nem descarte.",
                        "options": [
                            {
                                "text": "Uma linha única com a estatística agregada das 40 mil execuções",
                                "isCorrect": true
                            },
                            {
                                "text": "Quarenta mil linhas com a latência individual de cada execução",
                                "isCorrect": false
                            },
                            {
                                "text": "Uma amostra obrigatória de cada valor usado no filtro do dia",
                                "isCorrect": false
                            },
                            {
                                "text": "Um alerta automático sempre que o literal trocar de valor",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Qual propriedade da estatística de query depende diretamente do agrupamento por forma lógica?",
                        "difficulty": "medio",
                        "explanation": "Resolução: percent time é a fatia do tempo total do banco consumida por aquela forma, cálculo que só existe sobre o grupo agregado. Conexões, locks do engine e versão do Agent não dependem do agrupamento por forma.",
                        "options": [
                            {
                                "text": "O percentual de tempo do banco consumido por aquela query",
                                "isCorrect": true
                            },
                            {
                                "text": "A quantidade de conexões abertas no host onde roda o banco",
                                "isCorrect": false
                            },
                            {
                                "text": "O número de locks ativos no engine durante a coleta do dado",
                                "isCorrect": false
                            },
                            {
                                "text": "A versão do Agent que coletou as métricas daquele host",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Cenário: o time reclama que o relatório de queries mostra uma linha só para a busca por email, mesmo com cada usuário buscando o próprio email. O que explica?",
                        "difficulty": "dificil",
                        "explanation": "Resolução: a busca por email de cada usuário tem a mesma forma lógica; a normalização troca os emails por ? e agrupa tudo numa linha. Não houve descarte nem falha: é o comportamento esperado do agrupamento.",
                        "options": [
                            {
                                "text": "A normalização trocou os emails por ? e agrupou a mesma forma lógica",
                                "isCorrect": true
                            },
                            {
                                "text": "O Agent só capturou a primeira busca por email de cada dia útil",
                                "isCorrect": false
                            },
                            {
                                "text": "O banco devolveu somente o plano da última execução ao Agent na coleta",
                                "isCorrect": false
                            },
                            {
                                "text": "O DBM arredondou os filtros por causa do limite de 200 queries",
                                "isCorrect": false
                            }
                        ]
                    }
                ]
            },
            {
                "titulo": "Como a normalização funciona",
                "blocks": [
                    {
                        "type": "text",
                        "value": "# Como a normalização funciona\n\nAula de mecânica: o que exatamente o produto faz com o texto da query antes de agrupar. A prova cobra o efeito de cada transformação e, principalmente, o que permanece intacto: estrutura, tabelas e filtros continuam visíveis na forma normalizada."
                    },
                    {
                        "type": "quote",
                        "value": "Decore o par: **literais viram `?`** (números e strings) e o resto da estrutura continua. Comentário não gera grupo novo, casing e aliases são considerados, e o resultado é a assinatura que agrupa milhares de execuções numa linha."
                    },
                    {
                        "type": "text",
                        "value": "## 1. O mecanismo passo a passo\n\nO caminho do texto, da execução à linha do ranking:\n\n1. O Agent lê a atividade do banco e vê o texto da execução com os literais.\n2. A normalização troca cada literal por `?`: números, strings e datas param de distinguir as execuções.\n3. Diferenças cosméticas são tratadas: comentários e espaçamentos não geram grupos novos.\n4. O texto resultante, a forma normalizada, é a base do agrupamento."
                    },
                    {
                        "type": "code",
                        "value": "```sql\n-- execução bruta com três literais (data, data e número)\nSELECT * FROM timeperiods\nWHERE start >= '2026-01-01' AND end <= '2026-12-31' AND num = 5;\n\n-- a mesma execução depois da normalização\nSELECT * FROM timeperiods\nWHERE start >= ? AND end <= ? AND num = ?;\n```"
                    },
                    {
                        "type": "text",
                        "value": "## 2. O que a transformação alcança\n\nCada tipo de diferença recebe um tratamento:\n\n- **Números e strings**: viram `?`, sejam ids, nomes, emails ou datas.\n- **Comentários**: o texto de comentário não deve criar grupo separado pra mesma query.\n- **Espaçamento e formatação**: quebras de linha e indentação não distinguem execuções.\n- **Casing e aliases**: considerados no processamento, pra que a mesma intenção não vire grupos à toa.\n\nO objetivo é constante: duas execuções com a mesma forma lógica caem no mesmo grupo."
                    },
                    {
                        "type": "table",
                        "value": "[[\"Elemento da query\",\"Na forma normalizada\",\"Exemplo\"],[\"Literal numérico\",\"vira ?\",\"id = 5 vira id = ?\"],[\"String e data\",\"vira ?\",\"2026-01-01 vira ?\"],[\"Nome de tabela\",\"permanece\",\"FROM customers segue\"],[\"Nome de coluna\",\"permanece\",\"WHERE id segue\"],[\"Espaçamento\",\"tratado\",\"quebras de linha somem\"]]"
                    },
                    {
                        "type": "text",
                        "value": "## 3. A assinatura que agrupa execuções\n\nDa forma normalizada o produto deriva a **query signature**, um hash que funciona como identificador único da query normalizada. Milhares de execuções de usuários diferentes, com literais diferentes, caem sob a mesma assinatura: é ela que mantém a linha estável no ranking entre hoje e a semana passada. Por isso, no produto, isolar uma query específica usa a assinatura e não o texto puro."
                    },
                    {
                        "type": "code",
                        "value": "```sql\n-- duas execuções brutas, de usuários e valores diferentes\nSELECT * FROM orders WHERE customer_id = 91 AND status = 'paid';\nSELECT * FROM orders WHERE customer_id = 512 AND status = 'paid';\n\n-- uma forma normalizada, uma assinatura, uma linha de Query Metrics\nSELECT * FROM orders WHERE customer_id = ? AND status = ?;\n```"
                    },
                    {
                        "type": "quote",
                        "value": "O que NÃO muda: a estrutura da query, as tabelas, as colunas, os filtros e a lógica. A forma normalizada ainda mostra o caminho completo que a query percorre no banco; só os valores sumiram."
                    },
                    {
                        "type": "text",
                        "value": "## 4. O que a normalização não é\n\n- **Não é minificação**: o objetivo é agrupar, não encurtar texto pra economizar bytes.\n- **Não é cache**: nada do resultado de uma execução é reaproveitado como o de outra.\n- **Não reescreve a query no banco**: a transformação acontece na telemetria, depois da execução; o engine recebeu o texto original.\n\nEssas três confusões são distratores recorrentes de prova."
                    },
                    {
                        "type": "text",
                        "value": "## 5. Resumo da aula\n\n- Literais (números, strings, datas) viram `?`; comentários e espaçamentos são tratados.\n- Estrutura, tabelas, colunas e filtros permanecem na forma normalizada.\n- A query signature é o hash que identifica o grupo e estabiliza a linha no tempo.\n- Normalizar não é minificar, cachear nem reescrever a query no banco."
                    }
                ],
                "questions": [
                    {
                        "statement": "Na forma normalizada, o que acontece com um literal de string como '2026-01-01'?",
                        "difficulty": "facil",
                        "explanation": "Resolução: strings, datas e números são literais e todos viram ? na forma normalizada. Data não é exceção; manter ou truncar o valor violaria o propósito de agrupar e proteger.",
                        "options": [
                            {
                                "text": "É substituído por ? como qualquer outro literal",
                                "isCorrect": true
                            },
                            {
                                "text": "É mantido intacto porque datas não são dado sensível",
                                "isCorrect": false
                            },
                            {
                                "text": "É convertido no tipo timestamp pelo Agent",
                                "isCorrect": false
                            },
                            {
                                "text": "É truncado nos primeiros dez caracteres do valor",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "O que permanece visível numa query normalizada?",
                        "difficulty": "facil",
                        "explanation": "Resolução: a estrutura permanece: tabelas, colunas, filtros e a lógica continuam visíveis na forma normalizada. Os valores desaparecem, e horário de coleta e usuário de execução não fazem parte do texto.",
                        "options": [
                            {
                                "text": "Tabelas, colunas, filtros e a estrutura da query",
                                "isCorrect": true
                            },
                            {
                                "text": "Os valores exatos usados em cada execução da query",
                                "isCorrect": false
                            },
                            {
                                "text": "O horário exato em que o Agent fez cada coleta",
                                "isCorrect": false
                            },
                            {
                                "text": "O usuário de banco que rodou a última execução",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Qual é o papel da query signature no produto?",
                        "difficulty": "medio",
                        "explanation": "Resolução: a query signature é o hash da forma normalizada e funciona como identificador único do grupo; é ela que filtra a query certa e estabiliza a linha no tempo. Ela não guarda texto bruto nem criptografa literais.",
                        "options": [
                            {
                                "text": "Servir de identificador único da query normalizada no grupo",
                                "isCorrect": true
                            },
                            {
                                "text": "Guardar o texto bruto da última execução completa por segurança",
                                "isCorrect": false
                            },
                            {
                                "text": "Criptografar os literais antes de enviar ao Datadog",
                                "isCorrect": false
                            },
                            {
                                "text": "Contar execuções por host pra gerar o faturamento",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Duas execuções diferem só num comentário interno e na indentação. Como o DBM as trata?",
                        "difficulty": "medio",
                        "explanation": "Resolução: comentários e espaçamento são tratados justamente pra que diferenças cosméticas não criem grupos separados; as duas execuções caem na mesma forma normalizada. Não há erro de coleta nem de sintaxe.",
                        "options": [
                            {
                                "text": "Como a mesma forma normalizada, num grupo só",
                                "isCorrect": true
                            },
                            {
                                "text": "Como duas queries distintas no ranking do host",
                                "isCorrect": false
                            },
                            {
                                "text": "Como um erro de sintaxe na coleta do Agent",
                                "isCorrect": false
                            },
                            {
                                "text": "Como samples sem nenhuma métrica associada",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Cenário: o DBA suspeita que a normalização esteja reescrevendo as queries no banco porque viu ? no lugar dos valores. O que está acontecendo de fato?",
                        "difficulty": "dificil",
                        "explanation": "Resolução: a transformação acontece na telemetria, depois da execução; o engine recebeu e rodou o texto original com os literais. O ? que o DBA viu é a forma exibida no produto, não o que rodou no banco.",
                        "options": [
                            {
                                "text": "A transformação é só na telemetria, após a execução no banco",
                                "isCorrect": true
                            },
                            {
                                "text": "O Agent reescreve a query no engine antes de cada execução",
                                "isCorrect": false
                            },
                            {
                                "text": "O banco devolve o texto já sem literais pra qualquer cliente",
                                "isCorrect": false
                            },
                            {
                                "text": "O Datadog envia a forma normalizada de volta pro engine rodar",
                                "isCorrect": false
                            }
                        ]
                    }
                ]
            },
            {
                "titulo": "Obfuscação e dados sensíveis",
                "blocks": [
                    {
                        "type": "text",
                        "value": "# Obfuscação e dados sensíveis\n\nA mesma transformação que agrupa execuções protege valores: a obfuscação faz com que documentos, emails e chaves passem de literais a `?` antes de chegar ao produto. Esta aula separa o que a obfuscação cobre, o que pode escapar e o cuidado que a operação de banco exige."
                    },
                    {
                        "type": "quote",
                        "value": "A prova cobra a consequência prática: **literais não são visíveis em Query Metrics, Query Samples nem explain plans**. Senhas e PII guardados no banco não aparecem nesses dados porque a obfuscação troca os bind parameters por `?`."
                    },
                    {
                        "type": "text",
                        "value": "## 1. O que a obfuscação protege\n\nTudo que viaja como literal na query desaparece da telemetria:\n\n- **Documentos e ids** de pessoas: `WHERE cpf = '...'` vira `WHERE cpf = ?`.\n- **Emails** de busca: `WHERE email = '...'` vira `WHERE email = ?`.\n- **Chaves e segredos** digitados na cláusula: viram `?` como qualquer string.\n- **Valores de negócio**: preços, saldos, períodos, nenhum valor atravessa.\n\nO dado sensível continua no banco, onde sempre esteve; ele apenas não vira conteúdo de ferramenta de observabilidade."
                    },
                    {
                        "type": "code",
                        "value": "```sql\n-- execução com dado pessoal no filtro\nSELECT id, name FROM users WHERE email = 'ana@empresa.com.br';\n\n-- o que chega ao produto: o valor virou ?\nSELECT id, name FROM users WHERE email = ?;\n```"
                    },
                    {
                        "type": "text",
                        "value": "## 2. O que pode escapar da obfuscação\n\nA obfuscação cobre literais, não a identidade do schema. Três fontes clássicas de risco:\n\n1. **Nomes de schema**: tabelas, colunas, índices e bancos com nome sensível aparecem como são, porque não são obfuscados.\n2. **Logs do banco**: o log do engine pode trazer o SQL completo com os literais; se você envia logs ao Datadog, o texto chega inteiro por esse caminho.\n3. **Comentários de query**: comentários extraídos do SQL não passam pela obfuscação.\n\nO primeiro ponto é o mais cobrado: uma tabela chamada `clientes_lgpd_rj` expõe exatamente o que o nome diz."
                    },
                    {
                        "type": "table",
                        "value": "[[\"Fonte\",\"Passa pela obfuscação?\",\"Risco típico\"],[\"Literal na cláusula WHERE\",\"sim, vira ?\",\"nenhum, o valor some\"],[\"Nome de tabela ou coluna\",\"não\",\"schema revela contexto\"],[\"Log do banco enviado ao Datadog\",\"não nesse caminho\",\"SQL completo com literais\"],[\"Comentário dentro da query\",\"não\",\"texto livre do dev\"]]"
                    },
                    {
                        "type": "text",
                        "value": "## 3. A query manual de negócio\n\nO cuidado extra: query escrita à mão que monta dado sensível na ESTRUTURA. Se o valor entra como literal, a obfuscação protege; se o valor entra como nome de tabela, coluna ou parte de comentário, escapa. Um relatório que filtra `AND regiao = 'sudeste'` está seguro como `?`, mas uma query que codifica o CNPJ do cliente no nome da tabela consultada deixa o valor visível no schema. Em time com dado regulado, o hábito saudável é parâmetro no filtro, nunca no identificador."
                    },
                    {
                        "type": "quote",
                        "value": "Privacidade por design: a obfuscação é comportamento padrão da coleta, não uma flag que o time liga depois do incidente. O que depende da casa é revisar nomes de schema, comentários e o que os logs do banco carregam."
                    },
                    {
                        "type": "text",
                        "value": "## 4. Resumo da aula\n\n- Literais (documentos, emails, chaves) viram `?` e não aparecem em Query Metrics, Samples nem plans.\n- Escapam: nomes de tabela, coluna e banco, comentários e o texto completo em logs de banco.\n- Query manual que monta dado sensível na estrutura burla a proteção do literal.\n- Obfuscação é padrão do produto; a revisão de schema e logs é da casa."
                    }
                ],
                "questions": [
                    {
                        "statement": "Onde um email usado como filtro de execução aparece no DBM?",
                        "difficulty": "facil",
                        "explanation": "Resolução: o email é um literal de string, então a obfuscação o troca por ? antes de o dado chegar ao produto; não aparece em sample nem em plan. Ele também não vira tag de query.",
                        "options": [
                            {
                                "text": "No lugar do email, um ? na forma normalizada",
                                "isCorrect": true
                            },
                            {
                                "text": "No sample, se a execução for lenta o bastante",
                                "isCorrect": false
                            },
                            {
                                "text": "Na tag da query, truncado em 200 caracteres",
                                "isCorrect": false
                            },
                            {
                                "text": "No explain plan, mascarado com asteriscos",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Quais dados NÃO passam pela obfuscação e podem aparecer no produto?",
                        "difficulty": "facil",
                        "explanation": "Resolução: a obfuscação cobre literais, não a identidade do schema: nomes de tabelas e colunas aparecem como são, e comentários também não passam por ela. Bind parameters, senhas e emails são literais e somem.",
                        "options": [
                            {
                                "text": "Nomes de tabelas, colunas e comentários da query",
                                "isCorrect": true
                            },
                            {
                                "text": "Valores de bind parameters usados no filtro da query",
                                "isCorrect": false
                            },
                            {
                                "text": "Senhas digitadas em cláusulas de atualização",
                                "isCorrect": false
                            },
                            {
                                "text": "Emails usados em buscas por usuário ativo",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "O time envia logs do banco pro Datadog e o auditor perguntou se os literais das queries vazam por aí. Qual é a resposta correta?",
                        "difficulty": "medio",
                        "explanation": "Resolução: logs do engine podem conter o SQL completo com literais, e esse caminho não é a telemetria do DBM; a obfuscação que protege Query Metrics e Samples não alcança o log enviado separadamente. Por isso a doc cita logs como fonte de risco.",
                        "options": [
                            {
                                "text": "Sim, logs do engine podem trazer o SQL completo com literais",
                                "isCorrect": true
                            },
                            {
                                "text": "Não, porque a obfuscação do DBM cobriria também os logs do banco",
                                "isCorrect": false
                            },
                            {
                                "text": "Não, logs de banco jamais contêm texto de query",
                                "isCorrect": false
                            },
                            {
                                "text": "Sim, mas apenas em queries mais lentas que um segundo",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Uma query manual usa o CNPJ do cliente como parte do NOME da tabela consultada. O que a obfuscação faz com esse valor?",
                        "difficulty": "medio",
                        "explanation": "Resolução: nomes de tabela, coluna e banco não são obfuscados; se o dado sensível foi parar no identificador, ele escapa da proteção. O hábito correto é parâmetro no filtro, onde vira ?.",
                        "options": [
                            {
                                "text": "Nada, nomes de tabela não são obfuscados",
                                "isCorrect": true
                            },
                            {
                                "text": "Troca o CNPJ por ? dentro do nome",
                                "isCorrect": false
                            },
                            {
                                "text": "Bloqueia a coleta dessa query manual",
                                "isCorrect": false
                            },
                            {
                                "text": "Trunca o nome da tabela em 200 caracteres",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Cenário: a casa é regulada e o DBA quer garantir que PII nunca apareça nas ferramentas de observabilidade do banco. Qual combinação está correta?",
                        "difficulty": "dificil",
                        "explanation": "Resolução: literais são cobertos por padrão, mas schema com nome sensível, comentários e logs de banco são as fontes de risco que exigem revisão da casa. Obfuscação não é flag opcional e PII não aparece em Samples.",
                        "options": [
                            {
                                "text": "Literais são obfuscados; schema, comentários e logs exigem revisão",
                                "isCorrect": true
                            },
                            {
                                "text": "Praticamente tudo que toca o banco é obfuscado pelo DBM sem exceção",
                                "isCorrect": false
                            },
                            {
                                "text": "Literais aparecem em Samples, mas não em Query Metrics agregadas",
                                "isCorrect": false
                            },
                            {
                                "text": "PII some apenas depois de ligar a obfuscação no conf.d do Agent",
                                "isCorrect": false
                            }
                        ]
                    }
                ]
            },
            {
                "titulo": "Lendo uma query normalizada",
                "blocks": [
                    {
                        "type": "text",
                        "value": "# Lendo uma query normalizada\n\nA parte operacional: navegar da forma normalizada até as execuções que a compõem e ler os números com a origem certa. A prova mistura, no mesmo enunciado, dado que vem da FORMA e dado que vem da EXECUÇÃO, e distinguir os dois é meio caminho pra resposta."
                    },
                    {
                        "type": "quote",
                        "value": "Régua de leitura: a **forma** dá o texto normalizado, a assinatura e as tags; a **execução** (sample) dá duração, linhas, timestamp e trace. A média e o percentual vivem no agregado da forma; o plano e o momento exato vivem na execução."
                    },
                    {
                        "type": "text",
                        "value": "## 1. Da forma às execuções\n\nO caminho no produto: clicar numa linha do ranking abre a página de detalhes daquela query normalizada, com o texto completo e a união das tags dos hosts onde ela roda. Dali é possível pular direto pros Query Samples daquela forma e ver execuções individuais, cada uma com sua duração e, quando disponível, seu explain plan. A ponte entre os dois níveis é a assinatura."
                    },
                    {
                        "type": "code",
                        "value": "```sql\n-- linha do ranking (a forma, com a estatística do grupo)\nSELECT * FROM orders WHERE customer_id = ? AND status = ?;\n\n-- sample individual (uma execução concreta dessa forma)\n-- duration: 842ms | rows: 12504 | explain plan disponível\n```"
                    },
                    {
                        "type": "table",
                        "value": "[[\"Dado\",\"Nível\",\"Origem\"],[\"Texto com ?\",\"forma\",\"normalização da query\"],[\"Assinatura e tags\",\"forma\",\"hash e hosts onde roda\"],[\"Duração de uma execução\",\"execução\",\"sample capturado\"],[\"Latência média do grupo\",\"agregado\",\"Query Metrics da forma\"],[\"Explain plan\",\"execução\",\"plano do sample, quando há\"]]"
                    },
                    {
                        "type": "text",
                        "value": "## 2. Os números agregados da forma\n\nA lista de Query Metrics traz, pra cada forma normalizada:\n\n- **Execuções**: quantas vezes a forma rodou no período.\n- **Latência média**: o centro do grupo, leitura de tendência, não de pior caso.\n- **Total time e percent time**: o peso da forma no tempo total do banco; é o que ordena o topo do ranking.\n- **Rows por execução**: volume típico de linhas devolvidas.\n\nPercent time alto com poucas execuções denuncia a query cara; execuções altas com latência baixa denuncia a query chatadora."
                    },
                    {
                        "type": "text",
                        "value": "## 3. Filtrando por assinatura, não por texto\n\nO texto da query é longo e a tag de texto é truncada em 200 caracteres: duas formas diferentes podem compartilhar o começo do texto. Pra isolar UMA query normalizada, o produto filtra pela `query_signature`, o hash que identifica a forma. É ela também que mantém a comparação no tempo coerente: mesma assinatura, mesma linha de histórico."
                    },
                    {
                        "type": "quote",
                        "value": "Pegadinha de enunciado: \"a latência média subiu pra 842ms\" vem do agregado da forma; \"a execução de ontem às 3h14 rodou 842ms\" vem de um sample. A prova troca as origens nos distratores."
                    },
                    {
                        "type": "text",
                        "value": "## 4. O caminho completo de investigação\n\n1. **Ranking por percent time**: qual forma pesa mais no banco.\n2. **Detalhes da forma**: texto normalizado, tags, hosts e histórico das métricas.\n3. **Samples da forma**: execuções individuais com duração e linhas.\n4. **Explain plan do sample**: onde o tempo foi gasto naquela execução.\n5. **Correlação com trace**: quando configurada, o sample liga ao request da aplicação.\n\nSamples e métricas são coletas distintas: pode existir sample de uma forma que não sustentou tempo suficiente pra entrar no topo de métricas."
                    },
                    {
                        "type": "text",
                        "value": "## 5. Resumo da aula\n\n- Da forma: texto com `?`, assinatura, tags e estatística agregada (média, percent time).\n- Da execução: duração, linhas, timestamp, explain plan e trace.\n- Filtrar query específica é filtrar por `query_signature`, nunca por texto truncado.\n- Sample sem métrica associada é possível, porque são coletas distintas."
                    }
                ],
                "questions": [
                    {
                        "statement": "O que a latência média de uma linha de Query Metrics representa?",
                        "difficulty": "facil",
                        "explanation": "Resolução: a latência média resume o conjunto das execuções daquela forma normalizada; é leitura de tendência do grupo. O pior caso está nos samples individuais, não na média.",
                        "options": [
                            {
                                "text": "O centro da distribuição das execuções daquela forma",
                                "isCorrect": true
                            },
                            {
                                "text": "A duração registrada na execução mais lenta do período",
                                "isCorrect": false
                            },
                            {
                                "text": "O tempo gasto pela coleta do Agent naquele host do banco",
                                "isCorrect": false
                            },
                            {
                                "text": "A média das latências de todas as queries do banco no host",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Como isolar uma única query normalizada na visão de Query Metrics?",
                        "difficulty": "facil",
                        "explanation": "Resolução: o texto como tag é truncado em 200 caracteres e pode coincidir entre formas diferentes; a query signature é o hash único que isola a forma certa. Ordenar por latência não filtra nada.",
                        "options": [
                            {
                                "text": "Filtrando pela query signature da forma",
                                "isCorrect": true
                            },
                            {
                                "text": "Buscando o texto completo com literais",
                                "isCorrect": false
                            },
                            {
                                "text": "Agrupando por host e ordenando por latência",
                                "isCorrect": false
                            },
                            {
                                "text": "Filtrando pela tag de texto truncada em 200",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Um sample mostra 842ms, mas a média da forma está em 95ms. O que a prova quer que você conclua?",
                        "difficulty": "medio",
                        "explanation": "Resolução: média e sample medem níveis diferentes: 842ms é uma execução concreta e 95ms é o centro do grupo, então a execução está acima do típico. Não há erro de cálculo nem sample de outra query.",
                        "options": [
                            {
                                "text": "A execução do sample está acima do centro do grupo",
                                "isCorrect": true
                            },
                            {
                                "text": "A média da forma da query foi calculada de forma errada",
                                "isCorrect": false
                            },
                            {
                                "text": "O sample pertence a outra query normalizada",
                                "isCorrect": false
                            },
                            {
                                "text": "O Agent perdeu execuções rápidas naquela coleta",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Qual dado de uma execução individual existe apenas no Query Sample?",
                        "difficulty": "medio",
                        "explanation": "Resolução: a duração de uma execução específica e o explain plan dela vivem no sample individual; total de execuções, percent time e média de linhas são agregados da forma, não da execução.",
                        "options": [
                            {
                                "text": "A duração daquela execução com o explain plan",
                                "isCorrect": true
                            },
                            {
                                "text": "O total acumulado de execuções da forma no período",
                                "isCorrect": false
                            },
                            {
                                "text": "O percentual de tempo do banco consumido pela forma",
                                "isCorrect": false
                            },
                            {
                                "text": "A média de linhas devolvidas por execução do grupo",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Cenário: uma query lenta aparece na lista de Query Samples com plan, mas não tem linha própria em Query Metrics. Qual é a explicação plausível?",
                        "difficulty": "dificil",
                        "explanation": "Resolução: a coleta de samples é independente e pode capturar execução lenta de uma forma que não sustentou tempo suficiente pra virar top query no intervalo de coleta. Não indica falha de permissão nem substituição pelo plano.",
                        "options": [
                            {
                                "text": "Foi lenta ou frequente só por um período curto, sem sustentar o topo",
                                "isCorrect": true
                            },
                            {
                                "text": "Samples só existem para queries que já têm métricas agregadas",
                                "isCorrect": false
                            },
                            {
                                "text": "A ausência de métrica indica falha de permissão do usuário de leitura",
                                "isCorrect": false
                            },
                            {
                                "text": "O explain plan substituiu a coleta de métricas daquela execução",
                                "isCorrect": false
                            }
                        ]
                    }
                ]
            },
            {
                "titulo": "O que a prova pergunta disso",
                "blocks": [
                    {
                        "type": "text",
                        "value": "# O que a prova pergunta disso\n\nFechamento do módulo com os arquétipos de questão sobre normalização e obfuscação. Reconhecer o arquétipo no enunciado acelera a resposta e blinda contra os distratores que confundem normalização com minificação, cache ou reescrita no banco."
                    },
                    {
                        "type": "quote",
                        "value": "Os quatro arquétipos: \"por que só vejo ?\", \"onde foram os valores\", \"como virou uma linha só\" e \"a query dos dois usuários aparece agregada?\". A resposta de todos passa pela mesma ideia: mesma forma lógica, mesmo grupo."
                    },
                    {
                        "type": "text",
                        "value": "## 1. Arquétipo 1: por que só vejo ? na query\n\nEnunciado típico: alguém abre o Query Metrics ou um sample e estranha o `?` no filtro. A resposta é a normalização: literais foram trocados pra agrupar execuções da mesma forma lógica e proteger valores. O distrator comum oferece bug de renderização, truncamento de texto ou perda de dados na coleta."
                    },
                    {
                        "type": "text",
                        "value": "## 2. Arquétipo 2: onde foram os valores que passei\n\nVariante de privacidade do mesmo tema: o valor do filtro não está no produto porque a obfuscação o transformou em `?` antes do envio, e isso vale pra Query Metrics, Samples e explain plans. O distrator comum acusa perda de configuração ou bug do Agent."
                    },
                    {
                        "type": "table",
                        "value": "[[\"Arquétipo\",\"Resposta em uma frase\"],[\"Por que só vejo ? na query\",\"a normalização trocou os literais\"],[\"Onde foram os valores\",\"a obfuscação os removeu da telemetria\"],[\"Como virou uma linha só\",\"mesma forma lógica, mesma assinatura\"],[\"Dois usuários, uma linha\",\"sim, o literal de cada um virou ?\"]]"
                    },
                    {
                        "type": "text",
                        "value": "## 3. Arquétipo 3: como o produto agrupou execuções diferentes\n\nO enunciado descreve execuções com literais, comentários ou formatação diferente e pergunta por que estão numa linha só. A mecânica: a normalização trata as diferenças cosméticas, deriva a assinatura da forma e soma a estatística sob ela. O distrator comum inventa deduplicação no banco ou amostragem que descarta repetições."
                    },
                    {
                        "type": "text",
                        "value": "## 4. Arquétipo 4: a query de um usuário aparece com a de outro?\n\nSim, quando têm a mesma forma lógica: o filtro `WHERE id = ?` agrupa a execução do id 91 e a do id 512, de usuários diferentes, na mesma linha de estatística. Isso não é vazamento: nenhum valor atravessa, e a linha mostra comportamento agregado. Se o enunciado quiser separar por origem, o caminho são as tags (host, serviço, env), não os literais."
                    },
                    {
                        "type": "quote",
                        "value": "Distratores pra rejeitar na hora: normalização NÃO é minificação, NÃO é cache de resultado e NÃO reescreve a query no banco. Ela é transformação do texto na telemetria, depois da execução."
                    },
                    {
                        "type": "text",
                        "value": "## 5. Estratégia de leitura do enunciado\n\n1. Identifique se a questão fala da FORMA (texto, assinatura, agregados) ou da EXECUÇÃO (duração, linhas, plano).\n2. Se aparecer `?`, a resposta quase sempre é normalização ou obfuscação; decida qual pelo foco: agrupamento contra privacidade.\n3. Se a questão mostrar duas origens numa linha, confirme mesma forma lógica e tags diferentes.\n4. Rejeite distrator que transforme normalização em otimização, cache ou alteração no engine.\n\nCom essa régua, o subdomínio inteiro se resolve em leitura calma do enunciado."
                    },
                    {
                        "type": "text",
                        "value": "## 6. Resumo da aula\n\n- Arquétipos: o `?` explicado, os valores removidos, o agrupamento por assinatura e a agregação entre usuários.\n- Mesma forma lógica, mesmo grupo, independentemente de quem executou.\n- Separar por origem é papel de tags, não de literais.\n- Normalização não minifica, não faz cache e não reescreve a query no banco."
                    }
                ],
                "questions": [
                    {
                        "statement": "Um dev abre um sample e pergunta por que o filtro mostra id = ? em vez do valor que ele passou. O que você responde?",
                        "difficulty": "facil",
                        "explanation": "Resolução: o ? é a normalização: literais são trocados pra agrupar a forma lógica e proteger valores. Não houve perda na coleta nem truncamento de interface.",
                        "options": [
                            {
                                "text": "A normalização trocou o literal pra agrupar a forma lógica",
                                "isCorrect": true
                            },
                            {
                                "text": "O valor foi perdido na coleta por falha do Agent",
                                "isCorrect": false
                            },
                            {
                                "text": "A interface da web truncou o texto da query em 200 caracteres",
                                "isCorrect": false
                            },
                            {
                                "text": "O banco não devolve o texto completo pra segurança",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Qual distrator deve ser rejeitado de imediato numa questão sobre normalização?",
                        "difficulty": "facil",
                        "explanation": "Resolução: reescrever a query no banco é exatamente o que a normalização não faz, porque a transformação acontece na telemetria, depois da execução. As outras três opções são propriedades reais do mecanismo.",
                        "options": [
                            {
                                "text": "Que a normalização reescreve a query dentro do banco",
                                "isCorrect": true
                            },
                            {
                                "text": "Que literais diferentes viram o mesmo grupo agregado",
                                "isCorrect": false
                            },
                            {
                                "text": "Que o texto normalizado mantém tabelas e filtros",
                                "isCorrect": false
                            },
                            {
                                "text": "Que a assinatura identifica a query normalizada",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Execuções de dois usuários, com ids diferentes no filtro, aparecem na mesma linha de Query Metrics. Por quê?",
                        "difficulty": "medio",
                        "explanation": "Resolução: ids diferentes são literais diferentes da mesma forma lógica, então caem no mesmo grupo com a mesma assinatura. Nada foi descartado nem mesclado por host nem por conta de banco.",
                        "options": [
                            {
                                "text": "Têm a mesma forma lógica após a troca dos literais",
                                "isCorrect": true
                            },
                            {
                                "text": "O DBM mescla por padrão os hosts onde elas rodaram",
                                "isCorrect": false
                            },
                            {
                                "text": "Uma das execuções foi descartada pela amostragem",
                                "isCorrect": false
                            },
                            {
                                "text": "Os dois usuários compartilham a mesma conta de banco",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "A questão diz que o time quer ver separadamente o consumo da mesma query entre dois ambientes. Qual é o caminho correto?",
                        "difficulty": "medio",
                        "explanation": "Resolução: a separação por ambiente vem das tags (env, host, serviço) anexadas na coleta, porque os literais não distinguem origem. Depurar a normalização ou agrupar por texto completo não é caminho do produto.",
                        "options": [
                            {
                                "text": "Filtrar e agrupar por tags de ambiente, como env",
                                "isCorrect": true
                            },
                            {
                                "text": "Depurar a normalização pra manter os literais visíveis",
                                "isCorrect": false
                            },
                            {
                                "text": "Criar dois bancos separados para os dois ambientes",
                                "isCorrect": false
                            },
                            {
                                "text": "Agrupar pelo texto completo com literais no produto",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Cenário de prova: o enunciado afirma que a query normalizada \"otimiza o banco porque o banco passa a rodar a versão curta com ?\". O que está errado nessa afirmação?",
                        "difficulty": "dificil",
                        "explanation": "Resolução: a forma com ? existe apenas na telemetria; o engine executou o texto original com os literais. A premissa de que o banco roda a versão curta é o erro da questão.",
                        "options": [
                            {
                                "text": "A forma com ? existe só na telemetria; o engine rodou o texto original",
                                "isCorrect": true
                            },
                            {
                                "text": "Nada está errado, porque o banco de fato roda sempre a versão curta com ?",
                                "isCorrect": false
                            },
                            {
                                "text": "O que muda é que o Agent passa a executar a query curta no lugar do banco",
                                "isCorrect": false
                            },
                            {
                                "text": "A versão curta com ? roda apenas nas queries do topo do ranking do host",
                                "isCorrect": false
                            }
                        ]
                    }
                ]
            }
        ]
    },
    {
        "titulo": "Módulo 4 - Setup e configuração",
        "aulas": [
            {
                "titulo": "O Agent pra DBM",
                "blocks": [
                    {
                        "type": "text",
                        "value": "# O Agent pra DBM\n\nO segundo domínio da prova abre com a peça central do setup: o Agent. Nada do DBM existe sem ele, e a prova cobra o desenho dessa arquitetura: onde o Agent roda, como ele fala com o banco e o que exatamente fica configurado em cada lado. Esta aula monta esse mapa."
                    },
                    {
                        "type": "quote",
                        "value": "A conta que não pode errar: **o DBM é o check de banco dentro do Agent Datadog**, configurado num yaml em `conf.d`. O Agent conversa com o banco pela rede, com usuário de leitura. **Nada do Datadog roda dentro do engine**."
                    },
                    {
                        "type": "text",
                        "value": "## 1. O check de banco no Agent\n\nO DBM não é um produto separado que se instala no banco: ele é o **check de integração de banco** do Agent com a camada de queries ligada. A configuração mora num arquivo yaml dentro do diretório `conf.d` da configuração do Agent, um diretório por engine, e o campo que acorda a camada de queries é o `dbm: true`:\n\n- **PostgreSQL**: `conf.d/postgres.d/conf.yaml`\n- **MySQL**: `conf.d/mysql.d/conf.yaml`\n- **SQL Server**: `conf.d/sqlserver.d/conf.yaml`\n\nO yaml aponta pro lugar certo e credencia o acesso: host, port, username e password do usuário de leitura. Depois de editar, **reinicia o Agent** pra valer."
                    },
                    {
                        "type": "code",
                        "value": "```yaml\ninit_config:\ninstances:\n  - dbm: true\n    host: localhost\n    port: 5432\n    username: datadog\n    password: 'ENC[datadog_user_database_password]'\n```"
                    },
                    {
                        "type": "text",
                        "value": "## 2. Nada roda dentro do engine\n\nO Agent **abre uma conexão de cliente** com o banco, como qualquer aplicação, e faz login com um usuário próprio de leitura. As estatísticas saem das estruturas internas que o engine já mantém (no PostgreSQL, o `pg_stat_statements`; no MySQL, o Performance Schema; no SQL Server, as DMVs).\n\nNão há binário do Datadog no servidor do banco, não há trigger, não há tabela de métricas. A prova adora o distrator que inventa um agente interno do banco: ele não existe. A sobrecarga fica do lado do Agent e das queries de leitura, e a doc descreve a configuração padrão como conservadora, com ajustes possíveis de intervalo e amostragem."
                    },
                    {
                        "type": "table",
                        "value": "[[\"Engine\",\"Arquivo do check\",\"Porta padrão\"],[\"PostgreSQL\",\"conf.d/postgres.d/conf.yaml\",\"5432\"],[\"MySQL\",\"conf.d/mysql.d/conf.yaml\",\"3306\"],[\"SQL Server\",\"conf.d/sqlserver.d/conf.yaml\",\"1433\"]]"
                    },
                    {
                        "type": "text",
                        "value": "## 3. Onde o Agent roda\n\nO lugar do Agent muda com o lugar do banco:\n\n1. **Banco self-hosted**: a doc recomenda instalar o Agent no próprio host do banco, que ainda colhe as métricas de sistema da máquina (CPU, memória, disco).\n2. **Banco gerenciado de nuvem** (RDS, Aurora, Cloud SQL, Azure): não dá pra instalar nada na instância gerenciada; o Agent roda num **host separado** (uma VM, por exemplo) configurado pra conectar em cada instância pela rede.\n3. **Kubernetes**: o **Cluster Agent** coordena cluster checks e distribui as instâncias de banco entre os Agents do pool, garantindo que cada check rode uma única vez.\n\nEm todos os casos vale a mesma régua: **o alcance de rede do Agent define o que dá pra monitorar**. Se o Agent não alcança o endpoint do banco pela rede, não existe coleta."
                    },
                    {
                        "type": "quote",
                        "value": "Pegadinha recorrente: em Aurora, o Agent deve conectar na **instância individual**, não no endpoint do cluster. Endpoint de cluster, load balancer e pooler como `pgbouncer` podem trocar o host debaixo do Agent no meio da coleta."
                    },
                    {
                        "type": "text",
                        "value": "## 4. Quick install pra gerenciados\n\nPra casos gerenciados comuns existe o **Quick Install**: pra RDS, o Datadog gera um template **CloudFormation** que sobe o Agent em **ECS** com a configuração recomendada, e a própria Datadog passa a manter esse Agent. Ele funciona melhor quando:\n\n- O número de instâncias é pequeno (a doc fala em torno de vinte ou menos pro PostgreSQL).\n- O time quer o Agent deployado e mantido sem construir automação própria.\n- Basta a configuração padrão, sem ajustes custom.\n\nFora desse cenário, a instalação padrão (standard) com o yaml no conf.d continua sendo o caminho. Os dois desembocam no mesmo lugar: um check de banco com `dbm: true` e um usuário de leitura."
                    },
                    {
                        "type": "text",
                        "value": "## 5. Um Agent, vários bancos\n\nUm Agent pode monitorar **várias instâncias**: cada uma vira um bloco `instances` no mesmo yaml. O limite prático da doc é **no máximo umas 30 instâncias de banco por Agent**; acima disso, o recomendado é espalhar por mais Agents, senão a coleta atrasa. Esse número volta a aparecer na aula de troubleshooting."
                    },
                    {
                        "type": "text",
                        "value": "## 6. Resumo da aula\n\n- O DBM vive no check de banco do Agent: yaml em `conf.d/<engine>.d/conf.yaml` com `dbm: true`.\n- O Agent conecta no banco pela rede, com usuário de leitura; nada roda no engine.\n- Self-hosted: Agent no host do banco. Gerenciado: host separado. Kubernetes: Cluster Agent.\n- Quick Install (CloudFormation + ECS) cobre os casos gerenciados comuns.\n- Até umas 30 instâncias por Agent; acima disso, espalhar."
                    }
                ],
                "questions": [
                    {
                        "statement": "Onde o DBM é habilitado no Datadog Agent?",
                        "difficulty": "facil",
                        "explanation": "A camada de queries do DBM liga no arquivo do check de banco (como postgres.d/conf.yaml) com o campo dbm: true, dentro do conf.d do Agent. O engine não guarda configuração do Datadog, e monitor e dashboard consomem dados, não habilitam coleta.",
                        "options": [
                            {
                                "text": "No yaml do check, com dbm: true, em conf.d",
                                "isCorrect": true
                            },
                            {
                                "text": "Numa tabela de configuração dentro do engine",
                                "isCorrect": false
                            },
                            {
                                "text": "Na tela de monitores, criando um monitor de query",
                                "isCorrect": false
                            },
                            {
                                "text": "No dashboard pronto, ao instalar a integração",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "O que o DBM instala dentro do engine do banco monitorado?",
                        "difficulty": "facil",
                        "explanation": "Nada do Datadog roda dentro do engine: o Agent abre conexão de cliente e lê estruturas de estatística com usuário de leitura. Extensões como pg_stat_statements são mecanismo do próprio engine, não software do Datadog instalado no banco.",
                        "options": [
                            {
                                "text": "Nada; o Agent consulta o banco pela rede",
                                "isCorrect": true
                            },
                            {
                                "text": "Uma extensão de coleta que roda no engine",
                                "isCorrect": false
                            },
                            {
                                "text": "Um binário de monitoração no disco do banco",
                                "isCorrect": false
                            },
                            {
                                "text": "Um trigger que grava métricas em tabela",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Cenário: banco PostgreSQL em instância gerenciada RDS. Onde o Agent deve rodar?",
                        "difficulty": "medio",
                        "explanation": "Instância gerenciada não aceita instalação: o Agent roda num host à parte (uma VM na mesma nuvem, por exemplo) configurado pra conectar no endpoint da instância. O que define a viabilidade é o alcance de rede entre esse host e o banco.",
                        "options": [
                            {
                                "text": "Num host separado com rede até a instância",
                                "isCorrect": true
                            },
                            {
                                "text": "Direto dentro da instância gerenciada da AWS",
                                "isCorrect": false
                            },
                            {
                                "text": "No endpoint do cluster, servindo de proxy",
                                "isCorrect": false
                            },
                            {
                                "text": "Em qualquer rede, sem preocupar com alcance",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "O que o Quick Install do DBM pra RDS entrega?",
                        "difficulty": "medio",
                        "explanation": "O Quick Install gera um template CloudFormation que implanta o Agent em ECS com a configuração recomendada, e a Datadog mantém esse Agent. Indicado pra poucas instâncias (a doc cita em torno de vinte ou menos) e setup sem customização.",
                        "options": [
                            {
                                "text": "Um stack CloudFormation com o Agent em ECS",
                                "isCorrect": true
                            },
                            {
                                "text": "Um agente instalado dentro do banco pela AWS",
                                "isCorrect": false
                            },
                            {
                                "text": "Um acesso direto da Datadog ao seu banco",
                                "isCorrect": false
                            },
                            {
                                "text": "Um clone do banco pra análise no Datadog",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Por que a doc pede que o Agent conecte direto na instância, sem pooler como pgbouncer e sem endpoint de cluster?",
                        "difficulty": "dificil",
                        "explanation": "O Agent calcula as métricas como diferença entre leituras sucessivas do mesmo host; se um pooler ou endpoint de cluster troca o host debaixo dele (failover, balanceamento), a conta mistura dois hosts e o número sai impreciso. Não é questão de autenticação nem de protocolo.",
                        "options": [
                            {
                                "text": "O Agent compararia estatísticas de hosts diferentes",
                                "isCorrect": true
                            },
                            {
                                "text": "O pooler não conseguiria autenticar o usuário de leitura",
                                "isCorrect": false
                            },
                            {
                                "text": "A conexão intermediada seria cobrada em dobro no plano",
                                "isCorrect": false
                            },
                            {
                                "text": "O protocolo do pooler não é suportado pelo check de banco",
                                "isCorrect": false
                            }
                        ]
                    }
                ]
            },
            {
                "titulo": "Conectividade e permissões",
                "blocks": [
                    {
                        "type": "text",
                        "value": "# Conectividade e permissões\n\nO guia do exame chama este subdomínio de connectivity, permissions and required components: depois de saber onde o Agent roda, a prova pergunta o que o Agent precisa pra de fato enxergar o banco. São três frentes: a rede até o banco, o usuário com os grants certos e os componentes do engine ligados."
                    },
                    {
                        "type": "quote",
                        "value": "A régua de diagnóstico que a prova cobra: **problema de rede** aparece antes do login (timeout, conexão recusada); **problema de permissão** aparece depois (login negado, consulta negada em views). Saber o momento em que a conexão morre já é metade do diagnóstico."
                    },
                    {
                        "type": "text",
                        "value": "## 1. O usuário de leitura\n\nO Agent faz login no banco com um **usuário dedicado**, criado só pra monitoração, com acesso de **leitura**. O nome clássico dos exemplos da doc é `datadog`. Ele não precisa e não deve ter poder de escrita: as queries do DBM são SELECTs nas estruturas de estatística do engine.\n\nBoas práticas que valem pra qualquer engine:\n\n- Um usuário só pra isso, com senha guardada como segredo (a doc mostra `ENC[...]` com um backend de secrets).\n- Restringir de onde o usuário aceita login (só do host ou da rede do Agent).\n- Limitar conexões simultâneas desse usuário, pra nunca competir com a aplicação."
                    },
                    {
                        "type": "code",
                        "value": "```sql\nCREATE USER datadog WITH password '<PASSWORD>';\nCREATE SCHEMA datadog;\nGRANT USAGE ON SCHEMA datadog TO datadog;\nGRANT pg_monitor TO datadog;\nCREATE EXTENSION IF NOT EXISTS pg_stat_statements;\n```"
                    },
                    {
                        "type": "text",
                        "value": "## 2. Grants por engine\n\nCada engine expõe suas estatísticas num lugar, então o conjunto de permissões muda. O que não muda é o papel: **ler estatísticas, não escrever**.\n\n- **PostgreSQL**: o papel `pg_monitor` abre as views de monitoração, e a extensão `pg_stat_statements` alimenta as query metrics.\n- **MySQL**: os grants clássicos são `PROCESS`, `REPLICATION CLIENT` e `SELECT` no `performance_schema`, de onde sai tudo.\n- **SQL Server**: `VIEW SERVER STATE` e `VIEW ANY DEFINITION` dão acesso às DMVs e metadados; `CONNECT ANY DATABASE` deixa entrar nos bancos.\n\nA prova é agnóstica de banco: cobra o conceito de leitura com grants específicos, não a letra do GRANT de um engine."
                    },
                    {
                        "type": "table",
                        "value": "[[\"Engine\",\"De onde sai a telemetria\",\"Grant típico do usuário\"],[\"PostgreSQL\",\"views de sistema e pg_stat_statements\",\"pg_monitor\"],[\"MySQL\",\"Performance Schema\",\"PROCESS e SELECT no schema\"],[\"SQL Server\",\"DMVs do servidor\",\"VIEW SERVER STATE\"]]"
                    },
                    {
                        "type": "text",
                        "value": "## 3. Componentes exigidos por engine\n\nAlém do grant, cada engine exige uma estrutura interna ligada, sem a qual o DBM até coleta métricas de servidor mas **fica sem a camada de queries**:\n\n- **PostgreSQL**: `pg_stat_statements` carregado em `shared_preload_libraries` (exige restart do banco) e criado com `CREATE EXTENSION` no banco monitorado.\n- **MySQL**: o **Performance Schema** habilitado, com os consumers de eventos de statement ativos.\n- **SQL Server**: as permissões de view de estado que abrem as DMVs.\n\nÉ o subdomínio required components do guia: rede + usuário + componente do engine. Faltando qualquer um, a coleta sai incompleta de um jeito específico, e a aula 5 mapeia cada sintoma."
                    },
                    {
                        "type": "text",
                        "value": "## 4. Validando conectividade e permissão\n\nAntes de culpar o produto, valide na ordem:\n\n1. **O Agent enxerga o banco?** O status do Agent (`datadog-agent status`) mostra o check na seção Checks com o estado da instância.\n2. **O usuário conecta e lê?** A doc de cada engine traz queries de verificação, como um SELECT de teste nas views de estatística com o próprio usuário `datadog`.\n3. **O check entrega dado?** No status, as linhas de Database Monitoring Query Metrics e Query Samples com contadores acima de zero."
                    },
                    {
                        "type": "code",
                        "value": "```bash\n# status do Agent: procure o check do banco na seção Checks\nsudo datadog-agent status\n\n# teste de leitura com o usuário do Agent (PostgreSQL)\npsql -h localhost -U datadog -d postgres \\\n  -c \"select * from pg_stat_statements limit 1;\"\n```"
                    },
                    {
                        "type": "text",
                        "value": "## 5. Rede contra permissão\n\nOs dois erros clássicos do setup se distinguem pelo momento em que a conexão morre:\n\n- **Rede**: porta errada no yaml, firewall da VPC bloqueando, security group sem liberação, rota inexistente. O sintoma é timeout ou conexão recusada, antes de qualquer autenticação.\n- **Permissão**: usuário ou senha errados, grant faltando, usuário sem permissão de login pelo host do Agent. O sintoma é login negado ou consulta negada numa view específica, depois da conexão estabelecida.\n\nNa prova, se o enunciado menciona security group ou firewall, a resposta é rede; se menciona mensagem do engine negando acesso a uma view, é permissão."
                    },
                    {
                        "type": "table",
                        "value": "[[\"Sintoma\",\"Causa típica\",\"Camada\"],[\"Timeout ou conexão recusada\",\"porta, firewall ou VPC\",\"rede\"],[\"Login negado ao conectar\",\"usuário ou senha no yaml\",\"permissão\"],[\"Conexão ok, view negada\",\"grant faltando pro usuário\",\"permissão\"],[\"Só queries do próprio datadog\",\"falta papel de monitor de queries\",\"permissão\"],[\"Host visível, queries não\",\"componente do engine desligado\",\"configuração\"]]"
                    },
                    {
                        "type": "text",
                        "value": "## 6. Resumo da aula\n\n- Usuário dedicado de leitura, senha como segredo, login restrito à rede do Agent.\n- Grants variam por engine (pg_monitor, PROCESS, VIEW SERVER STATE); o papel não varia.\n- Componente por engine: pg_stat_statements, Performance Schema, DMVs.\n- Rede mata antes do login; permissão mata depois. O momento do erro denuncia a camada."
                    }
                ],
                "questions": [
                    {
                        "statement": "Que tipo de acesso o usuário de banco criado pro Agent precisa ter?",
                        "difficulty": "facil",
                        "explanation": "O usuário é dedicado e de leitura: as queries do DBM são SELECTs nas estruturas de estatística do engine. Escrita e superusuário violam o princípio de menor privilégio que a doc segue em todos os engines.",
                        "options": [
                            {
                                "text": "Somente leitura, com os grants do engine",
                                "isCorrect": true
                            },
                            {
                                "text": "Escrita total pra gravar as métricas coletadas",
                                "isCorrect": false
                            },
                            {
                                "text": "Superusuário do engine, sem restrição nenhuma",
                                "isCorrect": false
                            },
                            {
                                "text": "Nenhum, a coleta acontece por fora da rede",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "O check do Agent tenta conectar e recebe timeout de TCP antes de qualquer autenticação. Que camada investigar?",
                        "difficulty": "facil",
                        "explanation": "Timeout antes do login aponta pra camada de rede: porta errada, security group ou firewall bloqueando, rota de VPC inexistente. Erro de permissão só existe depois da conexão acontecer, com login ou consulta negados.",
                        "options": [
                            {
                                "text": "Rede: porta, firewall ou rota de VPC",
                                "isCorrect": true
                            },
                            {
                                "text": "Permissão: falta de grant no usuário",
                                "isCorrect": false
                            },
                            {
                                "text": "Configuração: seção dbm ausente no yaml",
                                "isCorrect": false
                            },
                            {
                                "text": "Limitação: engine sem suporte a samples",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "De onde o DBM tira as query metrics no MySQL?",
                        "difficulty": "medio",
                        "explanation": "No MySQL, tudo nasce do Performance Schema, que precisa estar habilitado com os consumers de statements ativos, e o usuário do Agent lê esse schema. Slow log e binlog não são a fonte das query metrics do produto.",
                        "options": [
                            {
                                "text": "Do Performance Schema do próprio engine",
                                "isCorrect": true
                            },
                            {
                                "text": "Do slow query log gravado no disco do banco",
                                "isCorrect": false
                            },
                            {
                                "text": "Da replicação de binlog entre primário e réplica",
                                "isCorrect": false
                            },
                            {
                                "text": "Das métricas de sistema do host do MySQL",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Como validar que o check de banco responde depois do setup?",
                        "difficulty": "medio",
                        "explanation": "O status do Agent traz a seção Checks com o estado da instância do banco (OK ou erro) e os contadores de DBM. O banco não guarda métrica do Datadog em tabela, e monitor é consumidor do dado, não validador de setup.",
                        "options": [
                            {
                                "text": "Rodar o status do Agent e achar o check",
                                "isCorrect": true
                            },
                            {
                                "text": "Reiniciar o banco e conferir o log do engine",
                                "isCorrect": false
                            },
                            {
                                "text": "Criar um monitor e esperar o alerta disparar",
                                "isCorrect": false
                            },
                            {
                                "text": "Olhar as tabelas de métrica dentro do banco",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Cenário PostgreSQL: o check conecta, mas o DBM só mostra queries executadas pelo próprio usuário datadog. Causa típica?",
                        "difficulty": "dificil",
                        "explanation": "Sem pg_monitor, o usuário não enxerga as views de atividade dos demais usuários, e o DBM só registra o que o próprio datadog executa. A doc aponta exatamente esse grant pra acessar tabelas como a pg_stat_activity.",
                        "options": [
                            {
                                "text": "Falta o papel pg_monitor no usuário",
                                "isCorrect": true
                            },
                            {
                                "text": "Falta a extensão pg_stat_statements no banco",
                                "isCorrect": false
                            },
                            {
                                "text": "Falta reiniciar o Agent depois do setup",
                                "isCorrect": false
                            },
                            {
                                "text": "Falta liberar a porta do banco no firewall",
                                "isCorrect": false
                            }
                        ]
                    }
                ]
            },
            {
                "titulo": "Ajustando a configuração",
                "blocks": [
                    {
                        "type": "text",
                        "value": "# Ajustando a configuração\n\nO subdomínio adjust configuration settings when needed tem essa nuance: a configuração padrão do DBM já nasce pronta pra maioria dos casos, e o que a prova cobra é saber **o que ajustar, onde e quando**, sem reinventar o setup. Esta aula percorre os ajustes do dia a dia e a diferença entre configurar por arquivo e por variável de ambiente."
                    },
                    {
                        "type": "quote",
                        "value": "Decore o espírito: **ajustar é exceção, não ponto de partida**. A doc chama a configuração padrão de conservadora (custo típico abaixo de 1% de tempo de execução e de CPU), e mexe-se em intervalo de amostragem, tags e opções por engine quando o workload pede."
                    },
                    {
                        "type": "text",
                        "value": "## 1. Onde moram os ajustes\n\nTudo acontece no mesmo yaml da instância do check, dentro de `instances`. A referência dos campos é o arquivo de exemplo da integração (o `conf.yaml.example` de cada check), e qualquer mudança segue o mesmo ciclo: editar o yaml, **reiniciar o Agent**, conferir no status."
                    },
                    {
                        "type": "text",
                        "value": "## 2. Intervalos e amostragem\n\nO ajuste mais comum é a **taxa de amostragem de samples e plans**. O padrão coleta query metrics num intervalo curto e amostra execuções com viés pra queries lentas ou frequentes. Quando uma query rápida e rara não aparece:\n\n- Baixe o `collection_interval` dentro de `query_samples` pra capturar execuções com mais frequência.\n- Lembre do teto: a doc rastreia o **top 200 queries normalizadas por host** no intervalo de coleta; o que sobra vira a linha de Other Queries.\n- Custo e cobertura andam juntos: intervalo menor significa mais queries de leitura no banco."
                    },
                    {
                        "type": "code",
                        "value": "```yaml\ninstances:\n  - dbm: true\n    host: localhost\n    port: 5432\n    username: datadog\n    password: 'ENC[datadog_user_database_password]'\n    query_samples:\n      collection_interval: 0.1\n```"
                    },
                    {
                        "type": "text",
                        "value": "## 3. Tags do banco na configuração\n\nAs tags declaradas na instância viajam com todos os dados daquele banco e são o que permite fatiar depois. A doc amarra `env` e `service` ao esquema de **unified service tagging**, o mesmo vocabulário do resto da plataforma: é ele que permite cruzar o banco com traces e hosts do mesmo serviço.\n\nDois cuidados:\n\n- Tag `db` customizada **sobrepõe** o valor por banco que o Datadog preenche sozinho e funde bancos diferentes numa única entrada na página Databases.\n- Com conexão via proxy, o hostname reportado é o do proxy; a opção `reported_hostname` corrige isso na mão."
                    },
                    {
                        "type": "code",
                        "value": "```yaml\ninstances:\n  - dbm: true\n    host: example-primary.example.com\n    port: 5432\n    username: datadog\n    password: 'ENC[datadog_user_database_password]'\n    tags:\n      - 'env:prod'\n      - 'service:pagamentos'\n      - 'team:team-discovery'\n```"
                    },
                    {
                        "type": "text",
                        "value": "## 4. Opções por engine\n\nCada check expõe opções próprias, sempre no mesmo yaml. Três exemplos clássicos do PostgreSQL que a operação usa de verdade:\n\n- `obfuscator_options` com `replace_digits: true`: tabelas particionadas por data (`vendas_2024_01`, `vendas_2024_02`) geram uma query normalizada por partição; com dígitos substituídos, tudo agrupa numa única query `vendas_?`.\n- `collect_database_size_metrics: false`: bancos com milhares de relações ganham alívio ao dispensar a coleta de tamanho por database.\n- `database_autodiscovery`: o Agent descobre sozinho os bancos lógicos do host, com filtros de include e exclude.\n\nNo MySQL, `custom_queries` e opções de replicação por instância; no SQL Server, driver de conexão e tags custom. A lista completa muda com a versão do Agent: o exemplo do check é a fonte."
                    },
                    {
                        "type": "text",
                        "value": "## 5. Env vars contra yaml\n\nA mesma configuração chega ao check por veículos diferentes conforme o formato do Agent:\n\n- **Agent em host**: arquivo yaml em `conf.d`, editado no disco. É o formato clássico dos exemplos.\n- **Agent em contêiner**: sem acesso estável ao sistema de arquivos, a configuração vem por **variáveis de ambiente** (as `DD_*` do Agent) e pelas **anotações de autodiscovery** (labels do Docker ou annotations do Kubernetes), que o Datadog resolve pro check equivalente.\n\nA prova não cobra sintaxe de um ou outro: cobra saber que **o conteúdo é o mesmo (instância, credencial, tags) e o veículo muda**. Quem só decorou o caminho do arquivo se perde num cenário de contêiner, e vice-versa."
                    },
                    {
                        "type": "table",
                        "value": "[[\"Situação\",\"Onde ajustar\"],[\"Agent de host com yaml no disco\",\"conf.d do engine no Agent\"],[\"Agent de contêiner em orquestração\",\"env vars e anotações de autodiscovery\"],[\"Senha fora do texto plano\",\"ENC[...] com backend de secrets\"],[\"Muitas partições gerando queries\",\"obfuscator_options com replace_digits\"]]"
                    },
                    {
                        "type": "text",
                        "value": "## 6. Resumo da aula\n\n- Padrão conservador: ajuste é exceção com motivo.\n- Amostragem: `query_samples.collection_interval`; teto de 200 queries normalizadas por host.\n- Tags `env` e `service` no yaml, no esquema de tagging unificado; cuidado com a tag `db` custom.\n- Opções por engine no mesmo arquivo; exemplos: replace_digits, database_autodiscovery.\n- Host: yaml. Contêiner: env vars e autodiscovery. Conteúdo igual, veículo diferente."
                    }
                ],
                "questions": [
                    {
                        "statement": "Queries rápidas e pouco frequentes não estão sendo amostradas. Qual ajuste da configuração ajuda?",
                        "difficulty": "facil",
                        "explanation": "A doc recomenda baixar o collection_interval dentro de query_samples pra capturar execuções com mais frequência. Intervalo maior amostra menos ainda, e chave de API ou superusuário não mudam a amostragem.",
                        "options": [
                            {
                                "text": "Baixar o intervalo de coleta dos samples",
                                "isCorrect": true
                            },
                            {
                                "text": "Aumentar o intervalo de coleta dos samples",
                                "isCorrect": false
                            },
                            {
                                "text": "Reinstalar o Agent com outra chave de API",
                                "isCorrect": false
                            },
                            {
                                "text": "Trocar o usuário do check pra superusuário",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Onde se definem as tags env e service do banco monitorado?",
                        "difficulty": "facil",
                        "explanation": "As tags viajam declaradas no bloco tags da instância no yaml do check, seguindo o esquema de tagging unificado. O banco e o dashboard consomem essas tags; não as definem.",
                        "options": [
                            {
                                "text": "No bloco tags do yaml da instância",
                                "isCorrect": true
                            },
                            {
                                "text": "Na tabela de configuração dentro do banco",
                                "isCorrect": false
                            },
                            {
                                "text": "No arquivo de hosts da máquina do Agent",
                                "isCorrect": false
                            },
                            {
                                "text": "No dashboard, depois que os dados chegam",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Tabelas particionadas geram centenas de queries normalizadas quase iguais. Qual opção do check agrupa tudo numa query só?",
                        "difficulty": "medio",
                        "explanation": "Com replace_digits, os dígitos do nome da partição viram ? na normalização e vendas_2024_01 e vendas_2024_02 somam numa única query. As outras opções tratam coleta de tamanho, descoberta de bancos e cadência, não agrupamento.",
                        "options": [
                            {
                                "text": "obfuscator_options com replace_digits",
                                "isCorrect": true
                            },
                            {
                                "text": "collect_database_size_metrics em false",
                                "isCorrect": false
                            },
                            {
                                "text": "database_autodiscovery com include",
                                "isCorrect": false
                            },
                            {
                                "text": "min_collection_interval maior no check",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Como a doc recomenda tratar a senha do usuário de banco no yaml do Agent?",
                        "difficulty": "medio",
                        "explanation": "A doc recomenda secret management: a senha mora num cofre e o yaml referencia com ENC[nome_do_segredo]. Texto plano funciona mas é desaconselhado, e usuário sem senha é buraco de segurança.",
                        "options": [
                            {
                                "text": "Usar ENC[...] apontando pro segredo",
                                "isCorrect": true
                            },
                            {
                                "text": "Deixar a senha em texto plano no arquivo",
                                "isCorrect": false
                            },
                            {
                                "text": "Criar um usuário sem senha só pro Agent",
                                "isCorrect": false
                            },
                            {
                                "text": "Guardar a senha numa tabela do próprio banco",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Cenário: Agent em contêiner, sem acesso estável ao sistema de arquivos do host. Como entregar a configuração do check de banco?",
                        "difficulty": "dificil",
                        "explanation": "Em contêiner, a configuração chega por env vars do Agent e por anotações de autodiscovery (labels do Docker ou annotations do Kubernetes), que viram a mesma instância de check. Arquivo editado dentro do contêiner se perde no restart.",
                        "options": [
                            {
                                "text": "Por variáveis de ambiente e anotações de autodiscovery",
                                "isCorrect": true
                            },
                            {
                                "text": "Editando o conf.d dentro do contêiner a cada reinício dele",
                                "isCorrect": false
                            },
                            {
                                "text": "Montando o disco do banco como volume no contêiner",
                                "isCorrect": false
                            },
                            {
                                "text": "Copiando o yaml por scp pro servidor do banco",
                                "isCorrect": false
                            }
                        ]
                    }
                ]
            },
            {
                "titulo": "Verificando coleta e tagging",
                "blocks": [
                    {
                        "type": "text",
                        "value": "# Verificando coleta e tagging\n\nSetup montado não é setup validado. O subdomínio verify DBM data collection and tagging pede o contraste entre configurei e os dados chegaram certos: query metrics visíveis, samples capturados e as tags corretas pra fatiar. Esta aula é o checklist pós-instalação."
                    },
                    {
                        "type": "quote",
                        "value": "O sinal definitivo de coleta está no **status do Agent**: as linhas `Database Monitoring Query Metrics` e `Database Monitoring Query Samples` com contadores acima de zero. Sem isso, o problema é de setup; com isso, o próximo suspeito é o filtro da tela."
                    },
                    {
                        "type": "text",
                        "value": "## 1. O status do Agent como fonte de verdade\n\nO comando de status traz, pra cada check, a seção com a instância rodando. Nele dá pra confirmar:\n\n- **Instance ID com estado OK**: o check carregou, conectou e rodou.\n- **Configuration Source**: qual yaml (ou fonte) alimentou o check, útil quando existem configurações concorrentes.\n- **Database Monitoring Query Metrics** e **Database Monitoring Query Samples**: contadores da última execução e totais; acima de zero, a camada de queries está entregando.\n- **Config Errors**: se o yaml estiver inválido ou sem instâncias válidas, o erro aparece aqui, com o nome do check."
                    },
                    {
                        "type": "code",
                        "value": "```text\n=========\nCollector\n=========\n  Running Checks\n  ==============\n    postgres (8.0.5)\n    ----------------\n      Instance ID: postgres:d3dceb9fd36fd57e [OK]\n      Configuration Source: file:/etc/datadog-agent/conf.d/postgres.d/conf.yaml\n      Total Runs: 16,538\n      Metric Samples: Last Run: 186, Total: 2,844,362\n      Database Monitoring Query Metrics: Last Run: 2, Total: 24,274\n      Database Monitoring Query Samples: Last Run: 1, Total: 17,921\n      Service Checks: Last Run: 1, Total: 16,538\n      Average Execution Time: 1.765s\n```"
                    },
                    {
                        "type": "text",
                        "value": "## 2. Conferindo no produto\n\nDo lado do Datadog, a porta de entrada é a **página Databases**. O que se espera ver depois de um setup saudável:\n\n- O banco na lista, com o hostname esperado (ou o `reported_hostname`).\n- **Query Metrics** por query normalizada, com latência, throughput e tempo acumulado.\n- **Query Samples** sendo capturados, com explain plans onde o engine fornece.\n\nPaciência na primeira hora: samples e plans dependem de captura, e a doc observa que query metrics só aparecem depois de execuções em intervalos distintos de coleta. Ausência persistente é sintoma; ausência de minutos, não."
                    },
                    {
                        "type": "text",
                        "value": "## 3. As tags certas\n\nVerificar tagging é conferir o vocabulário que vai fatiar tudo depois:\n\n- **env**: qual ambiente (prod, staging) o banco alimenta.\n- **service**: a qual serviço pertence a aplicação que usa esse banco, no esquema de tagging unificado.\n- **instância e banco**: o Datadog preenche a identificação por banco e host; tag `db` custom por cima disso funde entradas.\n\nTag errada no setup vira cegueira seletiva: os dados existem, mas ninguém os acha no filtro. É o tipo de falha que passa horas sendo tratada como problema de coleta."
                    },
                    {
                        "type": "quote",
                        "value": "Sintoma clássico de tag errada: a equipe jura que não há dados, e ao remover os filtros da tela eles aparecem. Antes de reabrir o setup, confira com que env e service os dados chegaram."
                    },
                    {
                        "type": "text",
                        "value": "## 4. Checklist de verificação pós-setup\n\n1. `datadog-agent status`: check do banco presente, Instance ID OK, sem Config Errors.\n2. Contadores de **Database Monitoring Query Metrics e Samples** acima de zero.\n3. Página Databases: o banco aparece com o hostname esperado.\n4. Query Metrics visíveis por query normalizada.\n5. Samples capturados, com explain plans onde o engine suporta.\n6. Tags env e service conferidas contra o padrão da organização.\n7. Filtro da tela testado com os valores reais das tags.\n\nEsse roteiro responde o que o subdomínio pede: verificação de coleta e de tagging, nessa ordem, porque tags erradas só aparecem depois que a coleta funciona."
                    },
                    {
                        "type": "table",
                        "value": "[[\"Checagem\",\"O que confirma\",\"Onde\"],[\"Instance ID com OK\",\"check carregou e conecta\",\"status do Agent\"],[\"Query Metrics maior que zero\",\"camada de queries entregando\",\"status do Agent\"],[\"Banco na lista\",\"hostname reportado certo\",\"página Databases\"],[\"Samples com plans\",\"captura de execuções ativa\",\"página de samples\"],[\"Tags env e service\",\"fatiamento e correlação futura\",\"filtros da página\"]]"
                    },
                    {
                        "type": "text",
                        "value": "## 5. Resumo da aula\n\n- Status do Agent primeiro: OK, sem Config Errors, contadores DBM acima de zero.\n- Produto depois: banco listado, query metrics visíveis, samples com plans.\n- Tagging é parte da verificação: env e service no padrão unificado.\n- Dados que só aparecem sem filtro indicam tag errada, não falha de coleta."
                    }
                ],
                "questions": [
                    {
                        "statement": "Depois do setup, qual evidência do status do Agent confirma a coleta da camada de queries?",
                        "difficulty": "facil",
                        "explanation": "As linhas Database Monitoring Query Metrics e Query Samples com contadores acima de zero provam que a camada de queries entregou dado na última execução. Config Errors presente é problema, e tempo de execução não valida coleta.",
                        "options": [
                            {
                                "text": "Database Monitoring Query Metrics acima de zero",
                                "isCorrect": true
                            },
                            {
                                "text": "Average Execution Time abaixo de um segundo no check",
                                "isCorrect": false
                            },
                            {
                                "text": "Config Errors listando o nome do check de banco",
                                "isCorrect": false
                            },
                            {
                                "text": "Metric Samples do check zerado por vários runs",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Quais tags o setup precisa garantir pra fatiar os dados de banco por ambiente depois?",
                        "difficulty": "facil",
                        "explanation": "env e service fazem parte do unified service tagging e permitem cruzar o banco com traces e hosts do mesmo serviço. Região e preço não são tags de fatiamento de ambiente do DBM.",
                        "options": [
                            {
                                "text": "env e service, do tagging unificado",
                                "isCorrect": true
                            },
                            {
                                "text": "host e container, geradas automaticamente",
                                "isCorrect": false
                            },
                            {
                                "text": "região e zona, vindas da nuvem do banco",
                                "isCorrect": false
                            },
                            {
                                "text": "preço e cota, calculadas pela plataforma",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "O time aplicou uma tag db customizada igual pra todos os bancos no yaml do check. Efeito na página Databases?",
                        "difficulty": "medio",
                        "explanation": "A tag db custom sobrepõe o valor por banco que o Datadog preenche sozinho; com o mesmo valor pra todos, a lista colapsa numa entrada e bancos individuais somem. Remover a tag devolve o valor por banco.",
                        "options": [
                            {
                                "text": "Os bancos se fundem numa entrada só",
                                "isCorrect": true
                            },
                            {
                                "text": "Nada muda, a tag é apenas decorativa",
                                "isCorrect": false
                            },
                            {
                                "text": "Cada banco ganha uma entrada por réplica",
                                "isCorrect": false
                            },
                            {
                                "text": "A coleta para até remover a tag custom",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "O host do banco aparece com métricas de sistema, mas a página de queries vem vazia. Onde procurar primeiro?",
                        "difficulty": "medio",
                        "explanation": "Métrica de host chegando prova que Agent e chave funcionam; o que falta é a camada de queries, então a doc manda revisar o yaml do check (dbm: true presente, arquivo no lugar) e o componente do engine. Firewall bloquearia tudo, não só queries.",
                        "options": [
                            {
                                "text": "Na configuração do check: dbm: true e o yaml",
                                "isCorrect": true
                            },
                            {
                                "text": "No firewall de saída entre o Agent e a internet",
                                "isCorrect": false
                            },
                            {
                                "text": "Na chave de API usada pelo Agent da conta",
                                "isCorrect": false
                            },
                            {
                                "text": "No tamanho do disco do host onde roda o Agent",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Cenário: o status mostra contadores de DBM subindo, mas a tela filtrada por env:staging não mostra nada; sem filtro, os dados aparecem. O que verificar?",
                        "difficulty": "dificil",
                        "explanation": "Dado que aparece sem filtro e some com filtro é questão de tag: os dados chegaram com valor diferente de env e o filtro staging exclui tudo. É falha de tagging no setup, não de coleta nem de conectividade.",
                        "options": [
                            {
                                "text": "Se as tags enviadas batem com o filtro da tela",
                                "isCorrect": true
                            },
                            {
                                "text": "Se o banco aceita conexões de um usuário superusuário",
                                "isCorrect": false
                            },
                            {
                                "text": "Se o disco do host do banco está prestes a encher",
                                "isCorrect": false
                            },
                            {
                                "text": "Se o Agent roda a mesma versão do engine do banco",
                                "isCorrect": false
                            }
                        ]
                    }
                ]
            },
            {
                "titulo": "Troubleshooting do setup",
                "blocks": [
                    {
                        "type": "text",
                        "value": "# Troubleshooting do setup\n\nFechando o domínio de configuração, o subdomínio de troubleshoot de setup. A prova monta cenários com sintoma e pergunta a causa típica e o próximo passo. Esta aula organiza os sintomas clássicos por camada: configuração, rede, permissão e limitação do engine."
                    },
                    {
                        "type": "quote",
                        "value": "Duas docs norteadoras citadas pelo guia: **Troubleshooting Database Monitoring** (a página agnóstica de banco) e **Troubleshoot an Agent Check** (o método geral de check do Agent). Cada engine ainda tem sua página própria de troubleshooting de setup."
                    },
                    {
                        "type": "text",
                        "value": "## 1. O método\n\nA ordem que resolve quase tudo:\n\n1. **Status do Agent**: o check aparece? Está OK? O que diz a seção Config Errors?\n2. **Logs do Agent**: avisos e erros do check aparecem no log do serviço.\n3. **Executar o check na mão**: o comando `check` roda o check uma vez e imprime o resultado, com log em nível debug se pedido.\n4. **Fora do Agent**: se o Agent coleta mas nada chega ao produto, testa-se a saída de rede pro intake do Datadog.\n\nEsse degrau é a espinha dorsal da doc Troubleshoot an Agent Check, e vale pra qualquer integração, não só banco."
                    },
                    {
                        "type": "code",
                        "value": "```bash\n# rodar o check uma vez, com log verboso (PostgreSQL)\nsudo -u dd-agent datadog-agent check postgres -t 2\n\n# variante da doc de DBM, com o job de DBM em modo síncrono\nDD_LOG_LEVEL=debug DBM_THREADED_JOB_RUN_SYNC=true \\\n  datadog-agent check postgres -t 2\n\n# estado do serviço do Agent\nsudo systemctl status datadog-agent\n```"
                    },
                    {
                        "type": "text",
                        "value": "## 2. Check vermelho no status\n\nQuando o status mostra erro no check, as causas vivem no yaml:\n\n- **Configuration file contains no valid instances**: arquivo inválido, vazio ou sem bloco de instância; confira o caminho em Configuration Source.\n- Indentação errada, campo digitado errado, senha com caractere especial sem aspas simples.\n- Arquivo na pasta errada (o clássico: conf.d do usuário em vez do conf.d do Agent).\n\nAjustou o yaml? **Reinicia o Agent**; o check só relê a configuração no restart. E pra desabilitar um check em investigação, a doc sugere renomear o yaml pra outra extensão."
                    },
                    {
                        "type": "text",
                        "value": "## 3. Sem query metrics\n\nO check verde, o banco na lista, mas a página de queries vazia. As causas típicas por engine:\n\n- **PostgreSQL**: `pg_stat_statements` fora do `shared_preload_libraries` (ou sem restart depois da mudança), extensão não criada no banco monitorado, ou falta do papel `pg_monitor`, que abre as views de atividade.\n- **MySQL**: Performance Schema desligado ou consumers de statements desativados.\n- **Geral**: a query existe mas não está no top 200 do host, ou roda em banco ignorado pela configuração (`ignore_databases`).\n\nA doc também lembra: query metrics só saem depois de execuções em intervalos distintos de coleta; uma única execução desde o restart do Agent não basta."
                    },
                    {
                        "type": "text",
                        "value": "## 4. Sem samples ou sem plans\n\nSamples dependem de amostragem; plans dependem de explicar a query. Sintomas e causas:\n\n- **Sample sem explain plan**: no PostgreSQL, falta a função `datadog.explain_statement` no banco (criada no setup); no MySQL, falta a procedure equivalente no schema datadog.\n- **Comandos de controle**: BEGIN, COMMIT, SHOW e ALTER não geram plano válido em engine nenhum; só os comandos de dados (SELECT, INSERT, UPDATE, DELETE) geram.\n- **Protocolo extendido e prepared statements**: o plano pode ficar indisponível quando a query e os parâmetros viajam separados; a doc lista as opções por cliente.\n- **Query rara ou rápida**: fica fora da amostra por não pesar no total; subir a taxa de amostragem resolve.\n- **Agent antigo**: versões abaixo do mínimo do DBM têm cobertura menor de plans e samples."
                    },
                    {
                        "type": "table",
                        "value": "[[\"Sintoma\",\"Causa típica\"],[\"Check vermelho no status\",\"yaml inválido ou fora do lugar\"],[\"Nada chega, nem métrica de host\",\"API key ou saída de rede do Agent\"],[\"Host visível, queries não\",\"config do check ou componente do engine\"],[\"Samples sem explain plan\",\"função de explain ausente ou query rara\"],[\"Coleta atrasando em muitos bancos\",\"Agent acima do limite de instâncias\"]]"
                    },
                    {
                        "type": "quote",
                        "value": "Número da doc pra decorar: **no máximo umas 30 instâncias de banco por Agent**. Acima disso a coleta atrasa, e o log chega a avisar com mensagens de job parando por inatividade do check."
                    },
                    {
                        "type": "text",
                        "value": "## 5. Quando o problema é fora do Agent\n\nExiste o caso em que tudo está certo no host e nada chega: a saída de rede do Agent até o Datadog. A doc agnóstica de troubleshooting recomenda, do host onde o Agent roda:\n\n1. Testar TCP nos endpoints de intake de DBM (dbm-metrics-intake e dbquery-intake, porta 443).\n2. Postar um payload vazio com chave inválida: resposta **403** significa que o caminho até o intake está aberto (ele negou a chave, mas o pedido chegou); timeout significa bloqueio.\n3. Com proxy ou firewall na frente, liberar os ranges de IP do intake na allowlist.\n\nÉ a distinção final do domínio: coleta travada dentro do host (config, permissão, engine) contra entrega travada fora dele (rede e intake)."
                    },
                    {
                        "type": "text",
                        "value": "## 6. Resumo da aula\n\n- Método: status, logs, check na mão, teste de intake, nessa ordem.\n- Check vermelho: problema de yaml; editar e reiniciar.\n- Sem query metrics: componente do engine (pg_stat_statements, Performance Schema) ou grant.\n- Sem plans: função de explain, comando não explicável, prepared statement ou query rara.\n- Atraso geral: Agent com bancos demais (umas 30 é o teto)."
                    }
                ],
                "questions": [
                    {
                        "statement": "Qual o primeiro comando pra diagnosticar um check de banco que não está coletando?",
                        "difficulty": "facil",
                        "explanation": "O método da doc começa no status do Agent: mostra o estado da instância, os Config Errors e os contadores de coleta. Só depois vêm logs, execução manual do check e teste de rede.",
                        "options": [
                            {
                                "text": "O status do Agent, na seção do check",
                                "isCorrect": true
                            },
                            {
                                "text": "Reiniciar o banco antes de qualquer análise",
                                "isCorrect": false
                            },
                            {
                                "text": "Reinstalar o Agent com a última versão",
                                "isCorrect": false
                            },
                            {
                                "text": "Abrir um ticket pro suporte do provedor",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Os samples chegam, mas queries BEGIN e COMMIT nunca aparecem com explain plan. Por quê?",
                        "difficulty": "facil",
                        "explanation": "Comandos de controle como BEGIN, COMMIT e SHOW não produzem plano de execução válido em nenhum engine; só os comandos de dados têm explain plan. Não é defeito de versão nem de permissão.",
                        "options": [
                            {
                                "text": "Comandos de controle não geram plano",
                                "isCorrect": true
                            },
                            {
                                "text": "O Agent está numa versão antiga demais",
                                "isCorrect": false
                            },
                            {
                                "text": "Falta grant de execução no usuário",
                                "isCorrect": false
                            },
                            {
                                "text": "A extensão de samples não carregou",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "O log do Agent mostra avisos de job parando por inatividade e a coleta atrasa com dezenas de bancos num Agent só. Causa?",
                        "difficulty": "medio",
                        "explanation": "A doc recomenda no máximo umas 30 instâncias de banco por Agent; acima disso o Agent sobrecarrega, a coleta atrasa e aparecem avisos de job parando por inatividade. A saída é espalhar os bancos em mais Agents.",
                        "options": [
                            {
                                "text": "Agent sobrecarregado de instâncias demais",
                                "isCorrect": true
                            },
                            {
                                "text": "Versão do banco abaixo da mínima suportada",
                                "isCorrect": false
                            },
                            {
                                "text": "Falta de memória no servidor do banco",
                                "isCorrect": false
                            },
                            {
                                "text": "Chave de API inválida no datadog.yaml",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Métricas de sistema do host chegam, mas nenhuma query metric aparece no produto. Onde a doc manda olhar primeiro?",
                        "difficulty": "medio",
                        "explanation": "Com sistema chegando, a doc aponta problema na configuração do Agent ou do banco: o yaml do check (dbm: true, caminho do arquivo) e o componente do engine (pg_stat_statements, Performance Schema). Rede e navegador não explicam a diferença.",
                        "options": [
                            {
                                "text": "No yaml do check e na config do banco",
                                "isCorrect": true
                            },
                            {
                                "text": "Na placa de rede do host do Agent",
                                "isCorrect": false
                            },
                            {
                                "text": "No relatório de faturamento da conta Datadog",
                                "isCorrect": false
                            },
                            {
                                "text": "Na versão do navegador usado na tela do produto",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Setup conferido e status verde, mas nada do DBM chega ao produto; o POST de teste com chave inválida nos endpoints de intake devolve timeout em vez de 403. Causa?",
                        "difficulty": "dificil",
                        "explanation": "O teste com chave inválida espera 403: o pedido chegou ao intake e foi negado. Timeout indica que a saída de rede não chega, tipicamente firewall ou proxy bloqueando os endpoints de DBM na porta 443; a doc manda liberar os ranges de IP.",
                        "options": [
                            {
                                "text": "Firewall ou proxy bloqueando a saída pro intake",
                                "isCorrect": true
                            },
                            {
                                "text": "Usuário do banco sem os grants de leitura exigidos",
                                "isCorrect": false
                            },
                            {
                                "text": "Yaml do check sem a opção dbm: true habilitada",
                                "isCorrect": false
                            },
                            {
                                "text": "Versão do Agent abaixo da mínima suportada pela doc",
                                "isCorrect": false
                            }
                        ]
                    }
                ]
            }
        ]
    },
    {
        "titulo": "Módulo 5 - Correlação e análise de performance",
        "aulas": [
            {
                "titulo": "Habilitando a correlação com traces",
                "blocks": [
                    {
                        "type": "text",
                        "value": "# Habilitando a correlação com traces\n\nO DBM sozinho mostra o que o banco executou; o APM sozinho mostra o caminho da requisição. A correlação trace-to-query costura os dois: com ela, a execução da query no banco liga ao request do usuário que a provocou. Esta aula cobre o que precisa existir, como o identificador viaja até o sample e como conferir que o link funcionou."
                    },
                    {
                        "type": "quote",
                        "value": "A prova cobra os dois lados: **correlação exige aplicação instrumentada com APM E Agent com o DBM configurado**. Nenhum dos lados sozinho entrega o link. A verificação que a doc descreve é o badge de APM aparecendo no Query Sample depois de uma query real."
                    },
                    {
                        "type": "text",
                        "value": "## 1. O que precisa existir\n\nA correlação não é um botão do DBM: ela funciona quando duas condições vagam juntas:\n\n1. **Aplicação instrumentada com APM**: o tracer da linguagem ativo no serviço que fala com o banco, com o **unified service tagging** declarado (`DD_SERVICE`, `DD_ENV`, `DD_VERSION`).\n2. **Agent com o DBM ligado**: o check de banco com `dbm: true` no `conf.d` do engine (módulo 4), coletando samples do banco que a aplicação usa.\n3. **Versões com suporte**: a doc lista piso de versão do Agent e de cada tracer; tracer antigo simplesmente não propaga nada.\n\nFalta um dos lados e o sample chega órfão: mostra a execução, mas não mostra o trace."
                    },
                    {
                        "type": "code",
                        "value": "```bash\nDD_SERVICE=pagamentos-api\nDD_ENV=prod\nDD_VERSION=2.31.0\nDD_DBM_PROPAGATION_MODE=full\n```"
                    },
                    {
                        "type": "text",
                        "value": "## 2. Como o trace_id chega ao sample\n\nO mecanismo é elegante e a prova cobra o princípio: **o tracer anexa à query um comentário de SQL com os identificadores** (trace e serviço) antes de enviá-la ao banco. O Agent do DBM, ao coletar a execução, lê esse comentário, extrai o `trace_id` e casa com o trace do APM. O comentário não diferencia o agrupamento da query normalizada (e a doc nota que comentários podem ser coletados sem passar pela obfuscação), mas o vínculo já ficou registrado no sample.\n\nO transporte varia com o engine (comentário na própria query ou atributo de sessão), e o comportamento é controlado pelo modo de propagação do tracer."
                    },
                    {
                        "type": "code",
                        "value": "```sql\nSELECT status FROM pedidos WHERE cliente = ?\n/* comment injetado pelo tracer com trace_id e service (estilizado) */\n```"
                    },
                    {
                        "type": "text",
                        "value": "## 3. Os modos de propagação\n\nA variável `DD_DBM_PROPAGATION_MODE` controla o que viaja na query:\n\n- **`full`** (o recomendado da doc): propaga o suficiente pra ligar o sample ao trace individual do request.\n- **`service`**: propaga o nome do serviço; o dado de banco fica atribuído ao serviço chamador, sem o link do trace específico.\n- **`dynamic_service`**: variante que envia um hash que identifica o serviço em vez do nome; disponível nos tracers Java e .NET.\n- **`disabled`**: nada é propagado; não existe correlação.\n\nA configuração mora no lado da aplicação (variável de ambiente ou init do tracer, conforme a linguagem), não no yaml do check de banco."
                    },
                    {
                        "type": "table",
                        "value": "[[\"Modo\",\"O que propaga\",\"O que o DBM ganha\"],[\"full\",\"trace e serviço\",\"sample ligado ao trace\"],[\"service\",\"nome do serviço\",\"query atribuída ao serviço\"],[\"dynamic_service\",\"hash do serviço\",\"atribuição sem expor o nome; só Java e .NET\"],[\"disabled\",\"nada\",\"sem correlação\"]]"
                    },
                    {
                        "type": "text",
                        "value": "## 4. Verificando que funcionou\n\nO passo a passo da doc:\n\n1. Rode a aplicação instrumentada e execute uma query de verdade.\n2. Abra **Database Monitoring > Query Samples**.\n3. Procure o sample da execução: a correlação aparece como **badge de APM** no sample, com o atalho pro trace.\n\nSe o badge não vem, a lista de suspeitos é curta: conferir se o modo de propagação foi aplicado de fato no deploy, se o tracer atende a versão mínima e se o Agent que coleta aquele banco está com o DBM ativo. Cada linguagem liga o modo do seu jeito, mas o efeito no banco é o mesmo."
                    },
                    {
                        "type": "quote",
                        "value": "Pegadinha dupla: ligar o DBM NÃO instrumenta a aplicação (a configuração da correlação mora no tracer, não no yaml do banco), e o comentário propagado fica gravado no próprio banco, então nome de serviço é dado que pode ser sensível. A doc chama atenção pra isso."
                    },
                    {
                        "type": "text",
                        "value": "## 5. Resumo da aula\n\n- Correlação exige os dois lados: APM no serviço, DBM no Agent, versões com suporte.\n- O tracer injeta comentário com identificadores; o Agent lê e casa com o trace.\n- Modos: `full` (recomendado), `service`, `dynamic_service` (só Java e .NET), `disabled`.\n- Verificação: badge de APM no Query Sample depois de rodar uma query real."
                    }
                ],
                "questions": [
                    {
                        "statement": "O que precisa existir pra que a correlação trace-to-query funcione?",
                        "difficulty": "facil",
                        "explanation": "Resolução: a correlação nasce da combinação: o tracer propaga os identificadores na query e o Agent com DBM os coleta e casa com o trace. Qualquer dos lados sozinho deixa o sample sem o link, e dashboard não cria correlação.",
                        "options": [
                            {
                                "text": "APM no serviço da aplicação e DBM ativo no Agent",
                                "isCorrect": true
                            },
                            {
                                "text": "Somente o check de banco ligado no conf.d do Agent",
                                "isCorrect": false
                            },
                            {
                                "text": "Somente o tracer da aplicação com as env preenchidas",
                                "isCorrect": false
                            },
                            {
                                "text": "Um dashboard que una métricas de banco e de APM",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Como verificar que a correlação entre DBM e traces ficou ativa?",
                        "difficulty": "facil",
                        "explanation": "Resolução: a verificação da doc é ponta a ponta: executar uma query real na aplicação instrumentada e conferir no Query Samples o badge de APM no sample. O status do check prova coleta, não correlação.",
                        "options": [
                            {
                                "text": "Rodar a query e ver o badge de APM no Query Sample",
                                "isCorrect": true
                            },
                            {
                                "text": "Consultar o status do check de banco no host do Agent",
                                "isCorrect": false
                            },
                            {
                                "text": "Comparar a latência do endpoint com a CPU do banco",
                                "isCorrect": false
                            },
                            {
                                "text": "Procurar o trace_id nas métricas de sistema do banco",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Como o trace_id chega até o Query Sample?",
                        "difficulty": "medio",
                        "explanation": "Resolução: o tracer da aplicação injeta na query um comentário de SQL com os identificadores de trace e serviço; o Agent do DBM lê esse comentário na coleta e registra o vínculo. Nada é consultado depois nem gravado pelo engine.",
                        "options": [
                            {
                                "text": "O tracer anexa um comment de SQL com os identificadores",
                                "isCorrect": true
                            },
                            {
                                "text": "O Agent consulta a API de traces pra casar cada execução",
                                "isCorrect": false
                            },
                            {
                                "text": "O engine grava o trace do cliente no log interno dele",
                                "isCorrect": false
                            },
                            {
                                "text": "O DBM calcula um hash da query e inventa um trace",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "O time usa DD_DBM_PROPAGATION_MODE=service. O que o DBM ganha com isso?",
                        "difficulty": "medio",
                        "explanation": "Resolução: no modo service o tracer propaga o nome do serviço, então o dado de banco fica atribuído ao chamador, mas sem o vínculo ao trace específico. O link ao trace individual é do modo full, e o hash anônimo é do dynamic_service.",
                        "options": [
                            {
                                "text": "A query fica atribuída ao serviço, sem link do trace",
                                "isCorrect": true
                            },
                            {
                                "text": "O sample liga ao trace individual de cada request",
                                "isCorrect": false
                            },
                            {
                                "text": "Um hash anônimo substitui o nome do serviço no dado",
                                "isCorrect": false
                            },
                            {
                                "text": "Nada muda, pois o modo desliga a propagação inteira",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Cenário: o serviço recebeu DD_DBM_PROPAGATION_MODE=full, os samples do banco chegam normais, mas nenhum mostra badge de APM. O tracer em produção é de uma versão bem antiga. Qual a causa mais provável?",
                        "difficulty": "dificil",
                        "explanation": "Resolução: cada tracer tem versão mínima pra propagar identificadores; tracer antigo ignora a variável, a query sai sem o comentário e os samples seguem normais porém órfãos. Se o banco rejeitasse o comentário, a execução falharia e não geraria sample.",
                        "options": [
                            {
                                "text": "O tracer é anterior ao suporte à propagação do modo",
                                "isCorrect": true
                            },
                            {
                                "text": "O Agent não tem rede pra alcançar a API do APM agora",
                                "isCorrect": false
                            },
                            {
                                "text": "O banco rejeitou o comentário e dropou a query inteira",
                                "isCorrect": false
                            },
                            {
                                "text": "O modo full exige dashboard próprio pra exibir o badge",
                                "isCorrect": false
                            }
                        ]
                    }
                ]
            },
            {
                "titulo": "O que a correlação revela",
                "blocks": [
                    {
                        "type": "text",
                        "value": "# O que a correlação revela\n\nCom o link no lugar, o diagnóstico muda de patamar: sai a arqueologia de cruzar log de banco com código no repositório, entra o fio que puxa do request do usuário até a query exata que travou. Esta aula percorre o fio nos dois sentidos e monta o ciclo completo que o subdomínio de avaliar impacto do banco na performance da aplicação pede."
                    },
                    {
                        "type": "quote",
                        "value": "A prova cobra o caminho nas DUAS direções: do **endpoint lento** (APM) até a **query culpada** (DBM), e do **banco que sofre** até o **request afetado**. O elo é sempre o trace_id carregado no sample."
                    },
                    {
                        "type": "text",
                        "value": "## 1. Do request à query exata\n\nA cadeia completa, ponta a ponta:\n\n1. O usuário chama o endpoint; o APM abre o **trace** com a span do web server e as spans internas.\n2. O serviço executa a query; o tracer injeta os identificadores no envio.\n3. No DBM, o **Query Sample** da execução carrega o mesmo trace_id.\n4. Do sample, o badge abre o trace; do trace, a span de banco aponta a execução.\n\nCom isso, responder qual endpoint sofre com qual query vira navegação, não investigação manual."
                    },
                    {
                        "type": "table",
                        "value": "[[\"Camada\",\"O dado\",\"A pergunta que responde\"],[\"Endpoint (APM)\",\"p95 de latência\",\"onde o usuário sente?\"],[\"Serviço (APM)\",\"trace com as spans\",\"que caminho demora?\"],[\"Span de banco\",\"duração da execução\",\"quanto do tempo é banco?\"],[\"Sample (DBM)\",\"query normalizada com trace_id\",\"qual a query exata?\"]]"
                    },
                    {
                        "type": "text",
                        "value": "## 2. Do trace lento à span gorda\n\nNo outro sentido, o ponto de partida é o trace que demorou. A leitura do waterfall: a barra de cada span mostra onde o tempo foi, e **span de banco gorda** é a execução dominando a duração do request. Clicando na span com correlação, você cai no sample da execução, com duração, linhas e o explain plan real.\n\nSem correlação, a span mostra a query obfuscada do lado da aplicação, mas sem o atalho ao comportamento dela no banco."
                    },
                    {
                        "type": "code",
                        "value": "```text\nGET /api/pedidos               3.2s (duração total do request)\n  web.handler                 3.2s\n    cache.get                  12ms\n    postgres.query            3.1s  (span de banco domina o trace)\n      query normalizada: SELECT status FROM pedidos WHERE cliente = ?\n      sample com trace_id: explica a execução e o plano dela\n```"
                    },
                    {
                        "type": "text",
                        "value": "## 3. Quanto do endpoint é banco\n\nAvaliar o impacto do banco na aplicação é uma conta de proporção: some a duração das spans de banco do trace e divida pela duração total do request. Se 3.1s de 3.2s são banco, o endpoint é praticamente reflexo do banco; se 300ms de 3.2s, o banco não explica e o tempo está em outro lugar do caminho. No agregado, a mesma conta sobre os traces do endpoint (a fatia de banco do p95) separa incidente de banco de incidente de aplicação que só arrasta o banco junto."
                    },
                    {
                        "type": "text",
                        "value": "## 4. O ciclo completo de diagnóstico\n\n1. **Sintoma**: monitor de APM aponta endpoint com p95 fora do normal.\n2. **Caminho**: o trace típico mostra onde o tempo foi; a span de banco confirma a participação.\n3. **Query**: do sample ligado, a query normalizada e o volume dela nas Query Metrics.\n4. **Por quê**: o explain plan do sample nomeia o sintoma (scan completo, join caro, estimativa furada).\n5. **Ação e verificação**: corrige, e o p95 do endpoint confirma; o ciclo fecha no APM, onde o sintoma nasceu.\n\nCada etapa consome o dado da fonte certa, régua que a última aula do módulo fecha."
                    },
                    {
                        "type": "quote",
                        "value": "Pegadinha: o trace conta o lado da APLICAÇÃO (a query como o serviço a enviou, obfuscada) e o DBM conta o lado do BANCO (a execução como o engine viveu). A correlação liga os dois; confundir os lados inverte causa e efeito."
                    },
                    {
                        "type": "text",
                        "value": "## 5. O que mais o link destrava\n\nAlém do sample com badge, a doc lista o que a correlação acrescenta na prática: conexões ativas quebradas por serviço chamador, hosts de banco filtráveis pelos serviços que os usam, traces amostrados vistos junto dos samples com plano e wait events, e a página do serviço no APM mostrando o banco como dependência downstream com as queries dele. O banco deixa de ser uma caixa preta chamada por quem não se sabe quem é."
                    },
                    {
                        "type": "text",
                        "value": "## 6. Resumo da aula\n\n- Do request: endpoint, serviço, trace, span de banco, sample com trace_id, query exata.\n- Do banco: o sample com trace leva de volta ao request afetado.\n- Impacto se mede em proporção: fatia de banco na duração do request.\n- Ciclo: sintoma, caminho, query, por quê, ação, verificação."
                    }
                ],
                "questions": [
                    {
                        "statement": "Com a correlação ativa, o que o Query Sample passa a mostrar além da execução?",
                        "difficulty": "facil",
                        "explanation": "Resolução: o sample com correlação carrega o trace_id: o badge de APM abre o trace do request que originou a execução. Segredo de conexão e arquivo de log do engine não fazem parte do sample.",
                        "options": [
                            {
                                "text": "O link pro trace do request que provocou a query",
                                "isCorrect": true
                            },
                            {
                                "text": "A senha usada pela aplicação ao conectar no banco",
                                "isCorrect": false
                            },
                            {
                                "text": "O nome do arquivo de log do engine naquele momento",
                                "isCorrect": false
                            },
                            {
                                "text": "A tradução da query pro dialect de outro engine",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "No waterfall de um trace lento, o que caracteriza a span de banco como suspeita?",
                        "difficulty": "facil",
                        "explanation": "Resolução: a leitura é de proporção: quando a barra da span de banco ocupa quase toda a duração do request, a execução explica a lentidão. Span curta indica tempo gasto fora do banco.",
                        "options": [
                            {
                                "text": "Ela domina a duração total do request no waterfall",
                                "isCorrect": true
                            },
                            {
                                "text": "Ela aparece sempre como a primeira span do trace",
                                "isCorrect": false
                            },
                            {
                                "text": "Ela tem a menor duração entre as spans internas",
                                "isCorrect": false
                            },
                            {
                                "text": "Ela some do trace quando a query usa índice certo",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Como estimar o impacto do banco na latência de um endpoint?",
                        "difficulty": "medio",
                        "explanation": "Resolução: o impacto é a fatia de banco na duração: soma das spans de banco dividida pela duração total do request. Comparar CPU de servidores mede máquinas, não participação no caminho.",
                        "options": [
                            {
                                "text": "Somar as spans de banco e dividir pela duração do request",
                                "isCorrect": true
                            },
                            {
                                "text": "Comparar a CPU do host do banco com a do host da aplicação",
                                "isCorrect": false
                            },
                            {
                                "text": "Contar quantas spans o trace tem no total do caminho",
                                "isCorrect": false
                            },
                            {
                                "text": "Dividir o throughput do endpoint pelo número de conexões",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Qual ordem descreve o ciclo completo de diagnóstico que começa no sintoma do usuário?",
                        "difficulty": "medio",
                        "explanation": "Resolução: o ciclo segue o fio do sintoma: endpoint no APM, trace mostra o caminho, span de banco isola a execução, sample traz query e plano, e a verificação fecha no p95 que denunciou. Começar pelo sample pula a confirmação de onde dói.",
                        "options": [
                            {
                                "text": "Endpoint, trace, span, sample com plano e verificação",
                                "isCorrect": true
                            },
                            {
                                "text": "Sample, plano, endpoint, trace e verificação do p95",
                                "isCorrect": false
                            },
                            {
                                "text": "CPU do host, conexões, trace, endpoint e plano da query",
                                "isCorrect": false
                            },
                            {
                                "text": "Verificação, trace, endpoint, plano e sample da execução",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Cenário: o p95 do endpoint subiu, mas os traces mostram spans de banco magras; no mesmo horário, o DBM registra uma query de relatório batendo 40s de duração. O que concluir?",
                        "difficulty": "dificil",
                        "explanation": "Resolução: se as spans de banco dos traces são magras, o tempo daquele request está fora do banco; a query de 40s pertence a outro caminho, o do relatório. Ausência de correlação não distorce a duração de span.",
                        "options": [
                            {
                                "text": "A query lenta não explica o p95 daquele endpoint",
                                "isCorrect": true
                            },
                            {
                                "text": "O relatório trava o endpoint por rodar no mesmo banco",
                                "isCorrect": false
                            },
                            {
                                "text": "As spans mentem quando a correlação não está ativa",
                                "isCorrect": false
                            },
                            {
                                "text": "O p95 do endpoint é sempre culpa do banco nesse caso",
                                "isCorrect": false
                            }
                        ]
                    }
                ]
            },
            {
                "titulo": "Recursos e workload",
                "blocks": [
                    {
                        "type": "text",
                        "value": "# Recursos e workload\n\nO subdomínio de utilização de recursos e tendências de workload pede a leitura casada de dois eixos: o que o banco consome (CPU, memória, I/O) e o que o banco processa (queries por segundo, mix de queries). Um número isolado de qualquer dos eixos não diagnóstica nada; a relação entre eles, lida no tempo, diagnóstica quase tudo."
                    },
                    {
                        "type": "quote",
                        "value": "A pergunta-chave da prova: **o recurso está escasso ou a workload cresceu?** CPU alta com qps estável diz uma coisa; CPU alta colada num qps que dobrou diz outra completamente diferente."
                    },
                    {
                        "type": "text",
                        "value": "## 1. Recurso: o que o banco consome\n\nDo lado do consumo, os indicadores clássicos:\n\n- **CPU**: processamento do engine e do host quando a máquina é visível.\n- **Memória**: buffers e cache do engine pressionando o disponível.\n- **I/O de disco e rede**: leituras e escritas saturando o caminho do dado.\n- **Conexões**: quantas e em que estado, contra o limite do engine.\n\nEsses sinais moram na página **Databases** (aba Metrics) e nas métricas do host, vindas da coleta que já existia antes do DBM."
                    },
                    {
                        "type": "text",
                        "value": "## 2. Workload: o que o banco processa\n\nDo lado da demanda:\n\n- **Throughput**: queries e transações por segundo no total do engine.\n- **Mix de queries**: proporção entre leitura, escrita e cargas analíticas.\n- **Execuções por query normalizada**: quantas vezes cada forma lógica rodou.\n- **Simultaneidade**: execuções concorrentes e sessões ativas.\n\nO total vem das métricas do engine; a quebra por query é terreno exclusivo do DBM (Query Metrics)."
                    },
                    {
                        "type": "table",
                        "value": "[[\"Pergunta\",\"Onde olhar\",\"Sinal típico\"],[\"CPU do host saiu do normal?\",\"página Databases, Metrics\",\"série fora do baseline\"],[\"O throughput total subiu?\",\"métricas do engine\",\"qps acima do período anterior\"],[\"Qual query cresceu?\",\"Query Metrics\",\"execuções e tempo total subindo\"],[\"A execução individual doeu?\",\"Query Samples\",\"duração muito acima do p90\"]]"
                    },
                    {
                        "type": "text",
                        "value": "## 3. Tendência e sazonalidade no tempo\n\nA leitura ganha poder com história. As Query Metrics mantêm meses de série por query normalizada, o que permite:\n\n1. **Crescimento**: execuções e tempo total subindo degrau a degrau conforme a base de usuários cresce.\n2. **Sazonalidade**: picos que se repetem (fechamento do mês, campanha, horário comercial) e que precisam ser comparados com o período análogo, não com uma janela qualquer.\n3. **Regressão**: quebra de patamar numa data específica, que casa com deploy ou crescimento de tabela.\n\nComparar o período errado fabrica falso alarme: pico de segunda de manhã contra domingo parece incidente e é calendário."
                    },
                    {
                        "type": "text",
                        "value": "## 4. Recurso escasso ou query que cresceu\n\nA decisão que a prova cobra, com a régua de leitura:\n\n- **Recurso cresce junto com a workload**: qps dobrou, CPU dobrou, latência por execução estável. O banco está saudável e cheio: problema de **capacity** (escala, configuração de recursos).\n- **Recurso cresce com workload estável**: mesma demanda, mais CPU e latência subindo. Alguma execução ficou mais cara: **query que regrediu** (plano trocou, estatística velha, dado cresceu).\n- **I/O saturado com mix mudado**: mesmo volume total, mais escrita no lugar de leitura. A workload **mudou de natureza**, não de tamanho.\n\nLatência por execução contra volume de execuções é o par que separa os mundos."
                    },
                    {
                        "type": "quote",
                        "value": "Pegadinha: CPU alta é SINTOMA, não diagnóstico. A questão que oferece CPU alta como causa raiz está vendendo o termômetro como se fosse a febre."
                    },
                    {
                        "type": "text",
                        "value": "## 5. Resumo da aula\n\n- Dois eixos: recurso (CPU, memória, I/O, conexões) e workload (qps, mix, execuções, simultaneidade).\n- Tendência precisa de história e do período comparável certo (crescimento, sazonalidade, regressão).\n- Régua: recurso que acompanha a workload é capacity; recurso que sobe sozinho é query regredida.\n- Latência por execução contra volume de execuções separa os casos."
                    }
                ],
                "questions": [
                    {
                        "statement": "Onde os indicadores de CPU, memória e I/O do banco aparecem no DBM?",
                        "difficulty": "facil",
                        "explanation": "Resolução: estado do servidor é a camada antiga: a página Databases com a aba de métricas traz CPU, memória e I/O do host do banco. Sample mostra execução e o APM mostra o caminho do request.",
                        "options": [
                            {
                                "text": "Na página Databases, na aba de métricas do host",
                                "isCorrect": true
                            },
                            {
                                "text": "No Query Sample, junto do explain plan da execução",
                                "isCorrect": false
                            },
                            {
                                "text": "No texto da query normalizada pelo digest do engine",
                                "isCorrect": false
                            },
                            {
                                "text": "Só no APM, nas spans de banco do trace do request",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "O qps dobrou desde a campanha, a CPU dobrou junto e a latência média por execução segue estável. Qual leitura?",
                        "difficulty": "facil",
                        "explanation": "Resolução: consumo acompanhando demanda com execução estável é banco saudável e cheio: questão de escala. Query regredida mostraria a latência por execução subindo com a workload parada.",
                        "options": [
                            {
                                "text": "Workload cresceu e o banco chegou no limite de capacity",
                                "isCorrect": true
                            },
                            {
                                "text": "Uma query regrediu de plano e ficou mais cara por execução",
                                "isCorrect": false
                            },
                            {
                                "text": "O engine está com estatísticas internas desatualizadas",
                                "isCorrect": false
                            },
                            {
                                "text": "O mix de queries virou escrita sem ninguém ter notado",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "A CPU sobe, o qps segue estável e a Query Metric da query X mostra a latência média subindo. Qual explicação?",
                        "difficulty": "medio",
                        "explanation": "Resolução: recurso subindo com demanda parada aponta execução mais cara: plano trocado, estatística velha ou dado crescido encareceram a mesma query. Volume dobrado apareceria no qps.",
                        "options": [
                            {
                                "text": "A query X regrediu e ficou mais cara por execução",
                                "isCorrect": true
                            },
                            {
                                "text": "A campanha dobrou o volume geral de chamadas do dia",
                                "isCorrect": false
                            },
                            {
                                "text": "O horário de pico mudou pra outra faixa da madrugada",
                                "isCorrect": false
                            },
                            {
                                "text": "O banco ganhou mais memória disponível pra usar",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Todo fim de mês a CPU do banco dispara e o time abre incidente. Como o dado do DBM confirma que é sazonalidade?",
                        "difficulty": "medio",
                        "explanation": "Resolução: sazonalidade se confirma no histórico: o mesmo padrão repetido nos fins de mês anteriores, visível na série das Query Metrics e das métricas do host. Sample explica execução, não padrão de calendário.",
                        "options": [
                            {
                                "text": "Comparando o período com os fins de mês anteriores da série",
                                "isCorrect": true
                            },
                            {
                                "text": "Olhando a CPU do último dia útil contra a de domingo",
                                "isCorrect": false
                            },
                            {
                                "text": "Chamando o sample mais lento do dia pra ver o plano dele",
                                "isCorrect": false
                            },
                            {
                                "text": "Criando um monitor de CPU com threshold ainda mais baixo",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Cenário: o qps total segue igual, mas o I/O do disco satura e a latência sobe. As Query Metrics mostram o tempo total de queries de escrita crescendo e o de leitura caindo. O que aconteceu?",
                        "difficulty": "dificil",
                        "explanation": "Resolução: volume igual com natureza diferente: mais escrita no lugar de leitura satura o I/O mesmo sem o qps subir, porque o custo por execução muda com o mix. Capacidade de disco não encolhe sozinha.",
                        "options": [
                            {
                                "text": "O mix da workload mudou pra escrita, mais custosa em I/O",
                                "isCorrect": true
                            },
                            {
                                "text": "O banco perdeu capacidade de disco com a mesma demanda",
                                "isCorrect": false
                            },
                            {
                                "text": "A leitura caiu porque as queries sumiram do banco agora",
                                "isCorrect": false
                            },
                            {
                                "text": "O qps total mentiu e a workload de fato diminuiu no dia",
                                "isCorrect": false
                            }
                        ]
                    }
                ]
            },
            {
                "titulo": "O impacto do banco na aplicação",
                "blocks": [
                    {
                        "type": "text",
                        "value": "# O impacto do banco na aplicação\n\nFechando o domínio de análise, a pergunta que organiza incidentes inteiros: quando a aplicação sofre e o banco aparece no meio, o banco CAUSOU o problema ou só SOFREU junto? A resposta muda o dono da correção, e ela se lê nos dois lados da telemetria."
                    },
                    {
                        "type": "quote",
                        "value": "A prova cobra a leitura dos DOIS lados: endpoints lentos com span de banco gorda (APM) e queries caras no agregado (DBM). A régua que separa causa de vítima: **latência por execução contra volume de execuções**."
                    },
                    {
                        "type": "text",
                        "value": "## 1. Lendo o lado da aplicação (APM)\n\n- **Endpoint lento**: p95 fora do normal, apontado por monitor ou dashboard.\n- **Trace típico**: onde o tempo foi; a span de banco mostra a participação do banco.\n- **Serviço e versão**: o unified service tagging marca qual deploy estava no ar.\n- **Dependência downstream**: a página do serviço no APM lista o banco e as queries dele quando a correlação existe.\n\nEsse lado responde ONDE o usuário sente e QUANDO começou."
                    },
                    {
                        "type": "text",
                        "value": "## 2. Lendo o lado do banco (DBM)\n\n- **Query Metrics**: qual query normalizada pesa no tempo total, e o que mudou de patamar.\n- **Query Samples**: a execução individual, com duração, linhas e explain plan.\n- **Página Databases**: estado do host e a aba Calling Services, que lista os serviços que chamam o banco, com o momento do deploy deles e as requisições por segundo de cada um.\n\nEsse lado responde QUAL query e POR QUE doeu naquela execução."
                    },
                    {
                        "type": "text",
                        "value": "## 3. O caso clássico: o deploy que mudou o padrão\n\nTerça-feira, 14h10: o p95 do endpoint dispara sem nenhuma mudança no banco. A sequência que resolve:\n\n1. O trace mostra a span de banco gorda: o tempo virou banco.\n2. As Query Metrics mostram a mesma query normalizada com **execuções explodindo** e **latência média por execução estável**.\n3. A versão do serviço nas tags do APM, junto do deploy marcado em Calling Services, casa a virada com o release 2.31.0.\n4. O código novo chama a query num loop: o clássico **N+1**, um SELECT por item em vez de uma busca.\n\nO banco não regrediu nada; ele passou a receber dez vezes mais chamadas."
                    },
                    {
                        "type": "code",
                        "value": "```text\nGET /api/pedidos (serviço pedidos-api, versão 2.31.0)\nantes do deploy:    120 execuções/min da query de cliente\ndepois do deploy: 9.400 execuções/min da mesma query normalizada\nlatência média por execução: estável em 6ms\np95 do endpoint: 210ms virou 3.4s\n```"
                    },
                    {
                        "type": "text",
                        "value": "## 4. Banco causou ou só sofreu\n\nA régua de decisão:\n\n- **Banco causou**: latência POR EXECUÇÃO subiu (plano trocou, estatística velha, dado cresceu). A correção é no banco: índice, estatística, configuração, plano melhor. O volume de chamadas nem mudou.\n- **Banco só sofreu**: volume de execuções explodiu com execução estável. A correção é na aplicação: loop, N+1, cache desligado, retry em cascata. O banco estava saudável até o tráfego anômalo chegar.\n\nNo N+1 do caso acima, mexer no banco (índice novo, mais CPU) alivia o sintoma e não toca a causa: as chamadas continuarão múltiplas."
                    },
                    {
                        "type": "quote",
                        "value": "Pegadinha: p95 do endpoint alto com spans de banco MAGRAS não é incidente de banco. Se o tempo não está nas spans, está no resto do caminho (aplicação, filas, dependências externas); insistir no banco queima o tempo do plantão."
                    },
                    {
                        "type": "text",
                        "value": "## 5. Resumo da aula\n\n- Dois lados: APM (onde dói, quando, qual versão) e DBM (qual query, por que doeu).\n- Deploy que muda padrão: execuções explodem, execução estável, versão marca a virada.\n- Régua: execução cara é causa no banco; volume alto com execução ok é causa na aplicação.\n- Span magra com endpoint lento: o problema está fora do banco."
                    }
                ],
                "questions": [
                    {
                        "statement": "Como um padrão N+1 criado por um deploy aparece nas Query Metrics do DBM?",
                        "difficulty": "facil",
                        "explanation": "Resolução: no N+1 a mesma query normalizada roda muitas vezes mais, então as execuções explodem enquanto a execução individual segue barata. Latência disparando com volume parado é regressão de plano.",
                        "options": [
                            {
                                "text": "Execuções da query explodem com latência média estável",
                                "isCorrect": true
                            },
                            {
                                "text": "Latência média da query dispara com execuções estáveis",
                                "isCorrect": false
                            },
                            {
                                "text": "A query some do ranking e entra em Other Queries",
                                "isCorrect": false
                            },
                            {
                                "text": "O digest da query muda de assinatura a cada request",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "O p95 do endpoint subiu e o trace mostra a span de banco dominando o request. Qual o próximo passo no DBM?",
                        "difficulty": "facil",
                        "explanation": "Resolução: com a span confirmando a participação do banco, o sample traz a query exata e o explain plan da execução, que nomeiam o sintoma. Reiniciar o banco destrói a evidência antes do diagnóstico.",
                        "options": [
                            {
                                "text": "Abrir o sample ligado à execução pra ver query e plano",
                                "isCorrect": true
                            },
                            {
                                "text": "Reiniciar o banco pra descartar causa de memória presa",
                                "isCorrect": false
                            },
                            {
                                "text": "Criar um monitor de CPU no host do banco imediatamente",
                                "isCorrect": false
                            },
                            {
                                "text": "Comparar o qps do engine com o da semana passada só",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "A latência média por execução seguiu estável, o volume de execuções quintuplicou e o endpoint sofre. O banco causou ou só sofreu?",
                        "difficulty": "medio",
                        "explanation": "Resolução: execução estável com volume alto é aplicação chamando demais (loop, N+1, cache frio); o banco processa cada chamada no tempo de sempre. Causa no banco exigiria execução mais cara.",
                        "options": [
                            {
                                "text": "Só sofreu: o problema é o padrão de chamadas da aplicação",
                                "isCorrect": true
                            },
                            {
                                "text": "Causou: o plano das queries piorou com o dado crescendo",
                                "isCorrect": false
                            },
                            {
                                "text": "Causou: as estatísticas do engine envelheceram de repente",
                                "isCorrect": false
                            },
                            {
                                "text": "Nem um nem outro: é problema de rede entre app e banco",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "O que permite amarrar a virada de padrão das queries ao momento exato de um deploy?",
                        "difficulty": "medio",
                        "explanation": "Resolução: o unified service tagging carrega a versão do serviço nos traces, e a aba Calling Services da página Databases mostra os serviços que chamam o banco com o momento do deploy deles. Juntos, eles datam a virada do padrão.",
                        "options": [
                            {
                                "text": "A tag de versão do serviço e o deploy em Calling Services",
                                "isCorrect": true
                            },
                            {
                                "text": "A ordem alfabética das queries no ranking de tempo total",
                                "isCorrect": false
                            },
                            {
                                "text": "O número de conexões abertas no host no mesmo horário",
                                "isCorrect": false
                            },
                            {
                                "text": "A assinatura de query fixa que o digest nunca recria",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Cenário: p95 do endpoint dispara às 14h, os traces mostram spans de banco magras e o DBM não registra regressão em query nenhuma. Qual conclusão e próximo passo?",
                        "difficulty": "dificil",
                        "explanation": "Resolução: span magra e DBM limpo isentam o banco: a latência mora no resto do caminho (aplicação, fila, dependência externa), e o próximo passo é ler as demais spans do trace. Duração de span não mente por falta de correlação.",
                        "options": [
                            {
                                "text": "O tempo está fora do banco; seguir o resto do trace",
                                "isCorrect": true
                            },
                            {
                                "text": "O banco causou e o plano das queries deve ser revisado",
                                "isCorrect": false
                            },
                            {
                                "text": "O DBM falhou em coletar as regressões daquele horário",
                                "isCorrect": false
                            },
                            {
                                "text": "As spans do APM mentem sobre a duração real do banco",
                                "isCorrect": false
                            }
                        ]
                    }
                ]
            },
            {
                "titulo": "Escolhendo a fonte certa",
                "blocks": [
                    {
                        "type": "text",
                        "value": "# Escolhendo a fonte certa\n\nAula de fechamento do módulo: a régua de decisão que a prova aplica em quase todo cenário de análise. Quatro fontes, quatro perguntas, e a habilidade cobrada é escolher a fonte pela pergunta que se quer responder, não pelo hábito de quem investiga."
                    },
                    {
                        "type": "quote",
                        "value": "Decore a tabela: **estado do servidor** (integração padrão), **comportamento agregado por query** (Query Metrics), **execução individual com plano** (Query Sample), **caminho do request** (APM com correlação). Cada distrator de prova mora na troca de uma por outra."
                    },
                    {
                        "type": "text",
                        "value": "## 1. As quatro fontes\n\n1. **Integração padrão e métricas do sistema**: o retrato do servidor (conexões, throughput total, locks, CPU, memória, I/O). Responde como está a máquina do banco.\n2. **Query Metrics**: o agregado por query normalizada (tempo total, latência média, execuções, percent time). Responde qual query pesa e o que mudou no tempo.\n3. **Query Samples**: a execução individual com duração, linhas e explain plan. Responde por que aquela execução doeu.\n4. **APM com correlação**: o trace do request ligado ao sample. Responde que caminho do usuário passou por aquela execução."
                    },
                    {
                        "type": "table",
                        "value": "[[\"Pergunta\",\"Fonte certa\",\"O dado que responde\"],[\"Como está o servidor do banco?\",\"integração padrão\",\"conexões, qps total, CPU, locks\"],[\"Qual query pesa no agregado?\",\"Query Metrics\",\"tempo total, latência média, execuções\"],[\"Por que essa execução doeu?\",\"Query Sample\",\"duração, linhas, explain plan\"],[\"Que request provocou a query?\",\"APM com correlação\",\"trace_id ligando ao trace\"]]"
                    },
                    {
                        "type": "text",
                        "value": "## 2. A sequência de um incidente\n\nO fluxo que usa as quatro fontes na ordem certa:\n\n1. **Sintoma de servidor** (métricas): conexões e CPU confirmam que algo mudou.\n2. **Agregado** (Query Metrics): qual query normalizada explica o desvio.\n3. **Execução** (Sample): a prova individual com o plano real.\n4. **Request** (APM): qual endpoint e serviço sofrem com ela, pela correlação.\n\nPular etapas custa: sample sem métrica é procurar agulha sem saber o palheiro; métrica sem sample é diagnóstico sem necropsia; tudo isso sem APM é corrigir sem saber quem sofre."
                    },
                    {
                        "type": "text",
                        "value": "## 3. Os trocos errados que a prova testa\n\n- **CPU pra achar culpado**: estado do servidor não nomeia query; é ponto de partida, nunca veredito.\n- **Sample pra medir tendência**: sample é amostra enviesada de janela curta; tendência mora na série das Query Metrics.\n- **Média pra explicar outlier**: a média estável da query não nega a execução de 40s; outlier se prova no sample.\n- **Span pra ler o banco**: a span é o lado da aplicação; o comportamento no banco é o dado do DBM.\n\nCada troco produz resposta confiantemente errada, o formato favorito de distrator."
                    },
                    {
                        "type": "quote",
                        "value": "Na dúvida, classifique a pergunta: número do servidor, padrão no tempo, caso individual ou caminho do usuário. A classificação sozinha já escolhe a fonte."
                    },
                    {
                        "type": "text",
                        "value": "## 4. Resumo da aula e do módulo\n\n- Servidor: integração padrão; agregado: Query Metrics; execução: Sample; request: APM.\n- Fluxo do incidente: servidor, agregado, execução, request.\n- Os trocos errados (CPU como veredito, sample como tendência, média contra outlier) são os distratores favoritos.\n- O módulo fechou o ciclo: habilitar a correlação, puxar o fio até a query, pesar recurso contra workload, decidir se o banco causou ou só sofreu, e escolher a fonte pela pergunta."
                    }
                ],
                "questions": [
                    {
                        "statement": "Qual fonte responde se as conexões e a CPU do servidor do banco estão saudáveis?",
                        "difficulty": "facil",
                        "explanation": "Resolução: estado do servidor é a camada da integração padrão: conexões, throughput, locks, CPU e memória. Samples mostram execuções e o trace mostra o caminho do request.",
                        "options": [
                            {
                                "text": "As métricas da integração padrão de banco",
                                "isCorrect": true
                            },
                            {
                                "text": "Os Query Samples das execuções capturadas",
                                "isCorrect": false
                            },
                            {
                                "text": "O trace do APM do serviço que mais sofre",
                                "isCorrect": false
                            },
                            {
                                "text": "A aba de Recommendations do próprio DBM",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "O time precisa saber por que UMA execução específica de ontem levou 40s. Qual fonte responde?",
                        "difficulty": "facil",
                        "explanation": "Resolução: caso individual é sample: duração, linhas e o plano real daquela execução. A média das Query Metrics esconderia o outlier atrás do agregado estável.",
                        "options": [
                            {
                                "text": "O Query Sample da execução, com o explain plan",
                                "isCorrect": true
                            },
                            {
                                "text": "A latência média da query nas Query Metrics do dia",
                                "isCorrect": false
                            },
                            {
                                "text": "A métrica de CPU do host no mesmo horário",
                                "isCorrect": false
                            },
                            {
                                "text": "O dashboard de conexões do engine no período",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Qual sequência usa as fontes na ordem certa num incidente de banco?",
                        "difficulty": "medio",
                        "explanation": "Resolução: o fluxo confirma o desvio no servidor, acha a query no agregado, prova a execução no sample e liga ao request pelo APM. Inverter a ordem pula confirmação ou trabalha sem palheiro.",
                        "options": [
                            {
                                "text": "Servidor, agregado por query, execução, request",
                                "isCorrect": true
                            },
                            {
                                "text": "Request, execução, agregado por query, servidor",
                                "isCorrect": false
                            },
                            {
                                "text": "Execução, servidor, request, agregado por query",
                                "isCorrect": false
                            },
                            {
                                "text": "Agregado por query, request, servidor, execução",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "A latência média das queries do serviço segue estável, mas usuários reclamam de timeouts esporádicos. Qual fonte prova o outlier?",
                        "difficulty": "medio",
                        "explanation": "Resolução: média estável não nega outlier; a execução individual lenta aparece no sample, com duração e plano. A média é justamente o dado que mascara o caso esporádico.",
                        "options": [
                            {
                                "text": "Query Samples, pelas execuções individuais capturadas",
                                "isCorrect": true
                            },
                            {
                                "text": "Query Metrics, pela latência média do dia do serviço",
                                "isCorrect": false
                            },
                            {
                                "text": "Integração padrão, pelo throughput total do engine",
                                "isCorrect": false
                            },
                            {
                                "text": "O dashboard de recursos do host do banco no período",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Cenário: o time quer saber se o mix de queries do banco mudou desde ontem (mais escrita, menos leitura). Qual fonte responde?",
                        "difficulty": "dificil",
                        "explanation": "Resolução: mix e comportamento no tempo é agregado por query normalizada: as séries de execuções mostram qual forma cresceu e qual caiu. Samples são casos individuais e CPU é sintoma sem autoria.",
                        "options": [
                            {
                                "text": "Query Metrics, pelo agregado por query no tempo",
                                "isCorrect": true
                            },
                            {
                                "text": "Query Samples, comparando os planos das execuções",
                                "isCorrect": false
                            },
                            {
                                "text": "O trace médio do APM, somando spans de banco dele",
                                "isCorrect": false
                            },
                            {
                                "text": "A CPU do host, medida hora a hora desde ontem",
                                "isCorrect": false
                            }
                        ]
                    }
                ]
            }
        ]
    },
    {
        "titulo": "Módulo 6 - Dashboards e alertas",
        "aulas": [
            {
                "titulo": "Dashboards de saúde do banco",
                "blocks": [
                    {
                        "type": "text",
                        "value": "# Dashboards de saúde do banco\n\nO quarto domínio da prova abre com a vista de saúde. Dashboard é onde as duas camadas que a trilha separou desde o módulo 1 se encontram num mesmo punhado de grafos: o retrato do servidor (conexões, recursos) e o comportamento das queries (latência, throughput). Esta aula monta esse painel."
                    },
                    {
                        "type": "quote",
                        "value": "A prova cobra a **combinação**: painel de saúde de banco reúne **métricas do servidor** com **sinais de query**, e o DBM entrega **dashboards prontos** que o time clona e customiza em vez de começar do zero."
                    },
                    {
                        "type": "text",
                        "value": "## 1. Os dashboards prontos do DBM\n\nO caminho curto: o link **Dashboards** no topo das páginas de **Query Metrics** e **Query Samples** leva aos dashboards de Database Monitoring. Eles já mostram métricas de banco e de sistema juntas, pra instâncias self-hosted e gerenciadas de nuvem.\n\nO fluxo recomendado é **clonar** o dashboard pronto e customizar o clone: adicionar widgets, filtrar com as tags da casa e enriquecer com **custom metrics** coletadas das próprias tabelas via `custom_queries`. O original fica intacto como referência."
                    },
                    {
                        "type": "code",
                        "value": "```text\nPainel de saúde por banco (filtros: env, db, host)\nConexões por estado:   avg:postgresql.connections{env:prod,db:pagamentos} by {state}\nLimite do engine:      avg:postgresql.max_connections{env:prod,db:pagamentos}\nTempo total de query:  sum:postgresql.queries.time{env:prod,db:pagamentos} by {query_signature}\nExecuções de query:    sum:postgresql.queries.count{env:prod,db:pagamentos} by {query_signature}\n```"
                    },
                    {
                        "type": "text",
                        "value": "## 2. As duas camadas num painel só\n\nO painel que a prova chama de **saúde do banco** equilibra:\n\n- **Camada do servidor**: conexões abertas e por estado (com DBM a métrica carrega as tags `state`, `app`, `db` e `user`), uso contra o limite, CPU, memória e I/O do host.\n- **Camada de query**: tempo total de execução, latência média, throughput de execuções, linhas tocadas e percentual do tempo do banco, por query normalizada.\n\nSó a primeira responde se o banco está apertado; só a segunda diz qual query aperta."
                    },
                    {
                        "type": "table",
                        "value": "[[\"Camada\",\"Exemplos\",\"Pergunta que responde\"],[\"Servidor\",\"conexões, CPU, memória, I/O\",\"o banco está apertado?\"],[\"Query\",\"latência, throughput, total time\",\"qual query custa caro?\"],[\"Contexto\",\"trace no sample, deploy marcado\",\"quem sofre com isso?\"]]"
                    },
                    {
                        "type": "text",
                        "value": "## 3. O painel por banco com as tags certas\n\nPainel útil é painel fatiável. As **template variables** transformam um dashboard genérico num painel por banco: `env` separa prod de staging, `db` isola o banco lógico, `host` pinça a instância.\n\nPra query individual, a tag certa é `query_signature`, o hash que serve de ID único da query normalizada. Filtrar pelo texto da query (`query`) é armadilha: o texto é truncado em 200 caracteres e queries longas colidem."
                    },
                    {
                        "type": "table",
                        "value": "[[\"Tag\",\"Uso típico no painel\"],[\"db\",\"fatiar por banco lógico\"],[\"host\",\"isolar uma instância\"],[\"env\",\"separar ambientes\"],[\"query_signature\",\"pinar uma query normalizada\"],[\"service\",\"achar o time dono\"]]"
                    },
                    {
                        "type": "quote",
                        "value": "Pegadinha recorrente: dashboard é visual, monitor é alerta, Recommendation é sugestão. A prova oferece uma quando pede a outra; só o monitor avisa de madrugada."
                    },
                    {
                        "type": "text",
                        "value": "## 4. O que monitorar primeiro\n\nComeçando do zero, a ordem que paga a conta:\n\n1. **Latência**: tempo total e médio por query, porque é o que o usuário sente.\n2. **Conexões**: uso contra o máximo do engine, porque estourar conexão derruba a aplicação toda.\n3. **Erros**: falhas de execução e timeouts, porque incidente silencioso vira reclamação.\n4. **Recursos**: CPU, memória e I/O do host, porque explicam o resto.\n\nSó depois entram refinamentos como bloat, índices por tabela e replicação."
                    },
                    {
                        "type": "text",
                        "value": "## 5. Resumo da aula\n\n- O link Dashboards no topo das páginas de query leva aos painéis prontos; clone e customize.\n- Saúde = camada do servidor + camada de query no mesmo painel.\n- Template variables (`env`, `db`, `host`) e `query_signature` pra query única.\n- Primeiro latência, conexões, erros e recursos; o resto é refinamento."
                    }
                ],
                "questions": [
                    {
                        "statement": "Onde o time encontra dashboards prontos do DBM que já mostram métricas de banco e de sistema juntas?",
                        "difficulty": "facil",
                        "explanation": "O link Dashboards no topo das páginas de Query Metrics e Query Samples leva aos dashboards prontos do DBM, que combinam métricas de banco e de sistema e podem ser clonados pra customização. Recommendations é sugestão de otimização e Schema Explorer é estrutura de tabelas, nenhum dos dois fornece painel de saúde.",
                        "options": [
                            {
                                "text": "No link Dashboards no topo das páginas de Query Metrics e Samples",
                                "isCorrect": true
                            },
                            {
                                "text": "Criando cada dashboard do zero dentro da página de Recommendations",
                                "isCorrect": false
                            },
                            {
                                "text": "Baixando templates públicos da comunidade no Dashboard List",
                                "isCorrect": false
                            },
                            {
                                "text": "No Schema Explorer, exportando a estrutura como gráfico",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "O que não pode faltar num painel de saúde de banco, pela leitura de saúde do DBM?",
                        "difficulty": "facil",
                        "explanation": "A leitura de saúde do DBM é a combinação das camadas: métricas do servidor (conexões, recursos) com sinais de query (latência, throughput). Só a primeira metade ou só logs deixam o painel mudo sobre a causa.",
                        "options": [
                            {
                                "text": "Métricas do servidor combinadas com sinais de query",
                                "isCorrect": true
                            },
                            {
                                "text": "Somente métricas de CPU e disco do host do banco",
                                "isCorrect": false
                            },
                            {
                                "text": "Apenas logs de acesso filtrados por serviço",
                                "isCorrect": false
                            },
                            {
                                "text": "Somente o throughput agregado do engine do banco",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "O time quer pinar no painel a métrica de uma query normalizada específica. Qual tag usa no filtro?",
                        "difficulty": "medio",
                        "explanation": "O query_signature é o hash da query normalizada e funciona como ID único pra filtrar a query. O texto da query é truncado em 200 caracteres e pode colidir entre queries longas, e db e host fatiam por instância, não por query.",
                        "options": [
                            {
                                "text": "query_signature, o hash que identifica a query",
                                "isCorrect": true
                            },
                            {
                                "text": "query, o texto da query truncado em 200 caracteres",
                                "isCorrect": false
                            },
                            {
                                "text": "db, o nome do banco lógico da instância",
                                "isCorrect": false
                            },
                            {
                                "text": "host, o nome da máquina onde roda o banco",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Um time recém-chegado ao DBM vai montar o primeiro painel de saúde. O que monitorar primeiro?",
                        "difficulty": "medio",
                        "explanation": "A ordem da aula: latência (o que o usuário sente), conexões (o que derruba a aplicação inteira), erros e recursos. Bloat, índices e versão de Agent são refinamento de quem já cobriu o essencial.",
                        "options": [
                            {
                                "text": "Latência, conexões, erros e recursos do banco",
                                "isCorrect": true
                            },
                            {
                                "text": "Contagem de tabelas e colunas por esquema",
                                "isCorrect": false
                            },
                            {
                                "text": "Tamanho de cada índice e bloat das tabelas",
                                "isCorrect": false
                            },
                            {
                                "text": "Versão do Agent e do check em cada host",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Cenário: o painel custom mostra CPU, conexões e disco, mas o incidente de sexta foi uma query que regrediu após deploy e não apareceu em grafo nenhum. Qual a lição pro painel?",
                        "difficulty": "dificil",
                        "explanation": "Painel só com métricas de servidor mostra o sintoma agregado e não a causa: a query regredida só aparece com sinais de query, como tempo e execuções por query_signature. A lição é adicionar a camada de query ao painel, não trocar as métricas de host.",
                        "options": [
                            {
                                "text": "Painel sem sinais de query é mudo sobre a causa",
                                "isCorrect": true
                            },
                            {
                                "text": "O deploy deveria ter sido bloqueado por política",
                                "isCorrect": false
                            },
                            {
                                "text": "A CPU do host não serve como indicador de saúde",
                                "isCorrect": false
                            },
                            {
                                "text": "Faltou ampliar a janela de tempo do painel",
                                "isCorrect": false
                            }
                        ]
                    }
                ]
            },
            {
                "titulo": "Monitores de performance",
                "blocks": [
                    {
                        "type": "text",
                        "value": "# Monitores de performance\n\nDo visual pro ativo: o monitor transforma métrica em página de madrugada. O subdomínio de alertas da prova gira em torno de duas escolhas: qual métrica observar e qual método de detecção aplicar nela."
                    },
                    {
                        "type": "quote",
                        "value": "Decore a régua: **threshold** quando o valor esperado é conhecido e estável; **anomaly** quando o workload tem ritmo próprio e a regressão não tem número fixo. As métricas do DBM são métricas comuns do Datadog e alimentam qualquer monitor."
                    },
                    {
                        "type": "text",
                        "value": "## 1. Métrica de banco vira monitor\n\nTudo que o DBM e a integração coletam é métrica padrão do Datadog: serve pra dashboard, notebook e monitor do mesmo jeito. Os nomes seguem o engine:\n\n- **Postgres**: `postgresql.queries.*`\n- **MySQL**: `mysql.queries.*`\n- **SQL Server**: `sqlserver.queries.*`\n- **Oracle**: `oracle.queries.*`\n\nNo Postgres, `postgresql.queries.time` é o tempo total de execução, `postgresql.queries.count` é o número de execuções e `postgresql.queries.rows` as linhas tocadas, tudo carimbado por `query_signature`, `db` e `user`."
                    },
                    {
                        "type": "code",
                        "value": "```yaml\n# Monitor de threshold: uso de conexões do banco de pagamentos\ntype: metric alert\nname: \"[dbm] Conexões acima de 90% do máximo em pagamentos\"\nquery: avg(last_10m):avg:postgresql.percent_usage_connections{env:prod,db:pagamentos} > 0.9\n```"
                    },
                    {
                        "type": "text",
                        "value": "## 2. Threshold: o limiar que você conhece\n\nO **threshold alert** compara a métrica contra um valor fixo: acima, abaixo, igual. É o método certo quando o normal é conhecido e estável, como uso de conexões contra o máximo do engine.\n\nDois ajustes carregam a qualidade: a **janela de avaliação** (quanto tempo de dado entra na conta) e a agregação (`average`, `max`, `sum`). Exigir janela cheia de dado (`require full window`) evita disparar com avaliação incompleta."
                    },
                    {
                        "type": "text",
                        "value": "## 3. Anomaly: a régua que aprende o normal\n\nO **anomaly monitor** calcula uma faixa esperada a partir do comportamento passado da métrica, levando em conta tendência, hora do dia e dia da semana, e alerta quando o valor escapa da faixa.\n\nÉ a resposta pra regressão sem limiar fixo: a latência que dobra num domingo de tráfego parado. Só exige um detalhe: a função aprende do passado, então métrica recém-criada, sem histórico, rende faixa ruim e falso alerta."
                    },
                    {
                        "type": "code",
                        "value": "```yaml\n# Monitor de anomalia: tempo total de execução (query estilizada)\ntype: query alert\nname: \"[dbm] Anomalia no tempo de execução em pagamentos\"\nquery: avg(last_30m):anomalies(avg:postgresql.queries.time{env:prod,db:pagamentos}, 'robust', 2) >= 1\n```"
                    },
                    {
                        "type": "table",
                        "value": "[[\"Situação\",\"Método\",\"Exemplo de banco\"],[\"Valor esperado conhecido\",\"threshold\",\"conexões acima de 90% do máximo\"],[\"Workload com sazonalidade\",\"anomaly\",\"latência que sobe no pico\"],[\"Um host diverge do grupo\",\"outlier\",\"réplica mais lenta que as demais\"],[\"Tendência rumo ao limite\",\"forecast\",\"disco enchendo em semanas\"]]"
                    },
                    {
                        "type": "text",
                        "value": "## 4. Onde cada métrica mora\n\nNa hora de montar a query do monitor, a régua do módulo 1 continua valendo:\n\n- **Servidor**: métricas da integração, como `postgresql.connections`, `postgresql.max_connections` e recursos do host.\n- **Query**: métricas do DBM, como `postgresql.queries.time`, `.count` e `.rows`, sempre carimbadas com `query_signature`.\n\nAlertar no agregado quando a dor é de query específica (e o contrário) é o erro de escolha de fonte que a prova mais cobra."
                    },
                    {
                        "type": "quote",
                        "value": "Cuidado com a janela curta: a própria doc de monitores avisa que janela de disparo pequena gera falso alarme por ruído esporádico. Janela curta é cheiro de alerta barulhento, tema da aula 4."
                    },
                    {
                        "type": "text",
                        "value": "## 5. Resumo da aula\n\n- Métricas de banco e de query do DBM alimentam monitores como qualquer métrica do Datadog.\n- Threshold pra valor conhecido; anomaly pra workload com ritmo e sazonalidade.\n- Anomaly precisa de histórico; métrica nova não tem faixa confiável.\n- Servidor mora na integração, query mora no DBM: escolha a fonte certa do alerta."
                    }
                ],
                "questions": [
                    {
                        "statement": "Qual método de monitor aprende o comportamento passado da métrica e considera hora do dia e dia da semana?",
                        "difficulty": "facil",
                        "explanation": "Anomaly detection calcula a faixa esperada a partir do comportamento passado, considerando tendência, hora do dia e dia da semana. Threshold usa valor fixo, outlier compara membros de um grupo e forecast projeta o futuro contra um limiar estático.",
                        "options": [
                            {
                                "text": "Anomaly detection",
                                "isCorrect": true
                            },
                            {
                                "text": "Threshold alert",
                                "isCorrect": false
                            },
                            {
                                "text": "Outlier detection",
                                "isCorrect": false
                            },
                            {
                                "text": "Forecast alert",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "O que pode alimentar um monitor de performance de banco no Datadog?",
                        "difficulty": "facil",
                        "explanation": "Qualquer métrica enviada ao Datadog alimenta monitores, incluindo as do DBM (postgresql.queries.* e as irmãs por engine) e as da integração de banco. APM e logs são outras fontes, não exigência do monitor de banco.",
                        "options": [
                            {
                                "text": "Qualquer métrica enviada, inclusive as do DBM",
                                "isCorrect": true
                            },
                            {
                                "text": "Somente métricas de trace do APM da aplicação",
                                "isCorrect": false
                            },
                            {
                                "text": "Apenas o service check do Agent do banco",
                                "isCorrect": false
                            },
                            {
                                "text": "Somente logs indexados de queries do engine",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "O time quer alertar quando o uso de conexões passar de 90% do máximo do engine, valor conhecido e estável. Qual método?",
                        "difficulty": "medio",
                        "explanation": "Com valor esperado conhecido e estável, o threshold alert compara a métrica contra o número fixo numa janela de avaliação. Anomaly é pra workload com sazonalidade, que não tem um número único de normal.",
                        "options": [
                            {
                                "text": "Threshold alert, comparando contra o valor fixo",
                                "isCorrect": true
                            },
                            {
                                "text": "Anomaly detection, aprendendo o pico histórico",
                                "isCorrect": false
                            },
                            {
                                "text": "Outlier detection, comparando entre os hosts",
                                "isCorrect": false
                            },
                            {
                                "text": "Forecast alert, prevendo a tendência futura",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Para monitorar o número de execuções de uma query normalizada específica no Postgres, onde a métrica mora?",
                        "difficulty": "medio",
                        "explanation": "O número de execuções mora em postgresql.queries.count, carimbada por query_signature (e db e user). Connections mede o servidor agregado e Query Samples são eventos individuais, não série pra avaliar limiar.",
                        "options": [
                            {
                                "text": "postgresql.queries.count por query_signature",
                                "isCorrect": true
                            },
                            {
                                "text": "postgresql.connections agregada por host",
                                "isCorrect": false
                            },
                            {
                                "text": "trace_metrics do APM por nome de serviço",
                                "isCorrect": false
                            },
                            {
                                "text": "Query Samples capturados nos últimos dias",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Cenário: o banco de analytics tem pico de ETL toda madrugada e o monitor de latência com limiar fixo dispara toda noite no pico normal. Qual correção a aula recomenda?",
                        "difficulty": "dificil",
                        "explanation": "A correção é trocar o método por anomaly detection, que aprende o ciclo de hora do dia e dia da semana e só alerta no desvio real. Subir o limiar engole regressões verdadeiras e desligar o monitor à noite deixa o banco cego justamente no pico.",
                        "options": [
                            {
                                "text": "Trocar por anomaly que aprende a sazonalidade",
                                "isCorrect": true
                            },
                            {
                                "text": "Subir o limiar até o pico parar de disparar",
                                "isCorrect": false
                            },
                            {
                                "text": "Desligar o monitor durante a noite inteira",
                                "isCorrect": false
                            },
                            {
                                "text": "Remover a métrica e alertar só o host do banco",
                                "isCorrect": false
                            }
                        ]
                    }
                ]
            },
            {
                "titulo": "Visualizações apropriadas",
                "blocks": [
                    {
                        "type": "text",
                        "value": "# Visualizações apropriadas\n\nO subdomínio de selecionar visualizações apropriadas parece cosmético e é estratégico: a mesma métrica conta histórias diferentes conforme o widget, e a prova dá a pergunta pra você escolher a visualização."
                    },
                    {
                        "type": "quote",
                        "value": "A régua de quatro casas: **timeseries** pra tendência no tempo, **top list** pra ranking, **query value** pro número do momento, **heatmap** pra distribuição. A pergunta vem primeiro, o widget vem depois."
                    },
                    {
                        "type": "text",
                        "value": "## 1. Timeseries pra tendência\n\nA linha no tempo responde como a métrica evoluiu: a latência média do banco subiu junto com o deploy de quinta? O ciclo diário de workload apareceu no gráfico?\n\nÉ o widget da investigação de regressão e do planejamento de capacidade, porque mostra o antes e o depois no mesmo eixo."
                    },
                    {
                        "type": "text",
                        "value": "## 2. Top list pra ranking de queries\n\nA **top list** mostra os N primeiros de uma métrica e se reordena sozinha quando a classificação muda. É o widget natural das queries: as dez que mais consomem tempo total de execução no banco.\n\nO valor está em notar a mudança de ordem: a query nova que apareceu no topo do ranking é a primeira suspeita do incidente."
                    },
                    {
                        "type": "code",
                        "value": "```text\nTop list: queries que mais consomem tempo no banco\nsum:postgresql.queries.time{env:prod} by {query_signature}\n\nQuery value: conexões ativas agora no banco\navg:postgresql.connections{env:prod,db:pagamentos}\n```"
                    },
                    {
                        "type": "table",
                        "value": "[[\"Pergunta\",\"Widget\",\"História que conta\"],[\"Como evoluiu no tempo?\",\"timeseries\",\"tendência e ciclo\"],[\"Quais são as piores?\",\"top list\",\"ranking que se reordena\"],[\"Quanto está agora?\",\"query value\",\"número único do momento\"],[\"Como se espalha?\",\"heatmap\",\"distribuição e cauda\"]]"
                    },
                    {
                        "type": "text",
                        "value": "## 3. Query value pro número do momento\n\nO **query value** exibe um valor único e atual: quantas conexões ativas agora, qual o percentual do limite neste instante. É compacto e vive no topo do painel de saúde, ao lado do nome do banco.\n\nO que ele não conta é histórico: um número bonito agora pode esconder uma subida forte na última hora. Pra isso, timeseries."
                    },
                    {
                        "type": "text",
                        "value": "## 4. Heatmap pra distribuição\n\nO **heatmap** plota cada valor como cor por densidade: cada coluna é um instante, cada tom uma faixa de valor. É o widget da dispersão: latência por host ao longo do dia, mostrando quais instâncias arrastam a cauda.\n\nOnde a média e o p95 escondem, o heatmap mostra: poucos hosts muito lentos num mar de hosts rápidos."
                    },
                    {
                        "type": "quote",
                        "value": "Distrator clássico da prova: oferecer heatmap quando a pergunta é qual query mais consome (ranking pede top list), ou top list quando a pergunta é como evoluiu (tendência pede timeseries). Leia a pergunta antes do widget."
                    },
                    {
                        "type": "text",
                        "value": "## 5. Resumo da aula\n\n- Timeseries: tendência e regressão no tempo.\n- Top list: ranking de queries que se reordena sozinho.\n- Query value: número único do momento, topo de painel.\n- Heatmap: distribuição e cauda, densidade por instante."
                    }
                ],
                "questions": [
                    {
                        "statement": "O time quer ver como a latência média das queries evoluiu nas últimas duas semanas. Qual visualização?",
                        "difficulty": "facil",
                        "explanation": "Evolução ao longo do tempo é a história do timeseries: a linha mostra tendência, ciclo e regressão no mesmo eixo. Ranking, número único e densidade são histórias de outros widgets.",
                        "options": [
                            {
                                "text": "Timeseries, a linha no tempo",
                                "isCorrect": true
                            },
                            {
                                "text": "Top list, o ranking de piores",
                                "isCorrect": false
                            },
                            {
                                "text": "Query value, o número do momento",
                                "isCorrect": false
                            },
                            {
                                "text": "Heatmap, a densidade por instante",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Qual visualização mostra as dez queries que mais consomem tempo de execução no banco?",
                        "difficulty": "facil",
                        "explanation": "Ranking dos maiores consumidores é o papel da top list, que se reordena quando a classificação muda e revela a query nova no topo. Os outros widgets respondem tendência, momento e distribuição.",
                        "options": [
                            {
                                "text": "Top list por tempo total",
                                "isCorrect": true
                            },
                            {
                                "text": "Query value por consulta",
                                "isCorrect": false
                            },
                            {
                                "text": "Heatmap por query_signature",
                                "isCorrect": false
                            },
                            {
                                "text": "Timeseries empilhada por host",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "O topo do painel de saúde precisa mostrar quantas conexões o banco tem agora, um número único. Qual widget?",
                        "difficulty": "medio",
                        "explanation": "Query value exibe um valor único e corrente, ideal pro número de conexões no topo do painel. Os demais mostram série temporal, ranking ou densidade, não o número do momento.",
                        "options": [
                            {
                                "text": "Query value com a métrica de conexões",
                                "isCorrect": true
                            },
                            {
                                "text": "Top list com as conexões por estado",
                                "isCorrect": false
                            },
                            {
                                "text": "Heatmap das conexões por hora",
                                "isCorrect": false
                            },
                            {
                                "text": "Timeseries de conexões por host",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "A latência média do fleet parece estável, mas hosts individuais têm picos em momentos distintos. Qual visualização expõe essa dispersão?",
                        "difficulty": "medio",
                        "explanation": "Dispersão entre hosts ao longo do tempo é o papel do heatmap: a cor codifica a densidade de valores e os outliers aparecem como manchas fora da banda. Média e ranking escondem a cauda da distribuição.",
                        "options": [
                            {
                                "text": "Heatmap, com a cor codificando a densidade",
                                "isCorrect": true
                            },
                            {
                                "text": "Top list, ordenando os hosts pela média geral",
                                "isCorrect": false
                            },
                            {
                                "text": "Query value, agregando todos os hosts",
                                "isCorrect": false
                            },
                            {
                                "text": "Timeseries só da média de todos os hosts",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Cenário: o p95 de latência está estável, mas usuários reclamam de lentidão esporádica em momentos aleatórios do dia. Qual visualização ajuda a enxergar a cauda?",
                        "difficulty": "dificil",
                        "explanation": "Lentidão esporádica com p95 estável é cauda de distribuição: o heatmap mostra a densidade de valores por instante e expõe os picos raros que a média esconde. Agregados únicos e rankings por período não revelam esse padrão.",
                        "options": [
                            {
                                "text": "Heatmap da latência, mostrando outliers",
                                "isCorrect": true
                            },
                            {
                                "text": "Query value com o p95 agregado do dia",
                                "isCorrect": false
                            },
                            {
                                "text": "Top list do p95 por dia da semana",
                                "isCorrect": false
                            },
                            {
                                "text": "Timeseries só da média global do período",
                                "isCorrect": false
                            }
                        ]
                    }
                ]
            },
            {
                "titulo": "Alertas ineficazes e ruído",
                "blocks": [
                    {
                        "type": "text",
                        "value": "# Alertas ineficazes e ruído\n\nO subdomínio de identificar alertas ineficazes ou ruidosos dá o sintoma e pede o defeito, ou dá o defeito e pede a correção. O fundo é sempre o mesmo: alerta que não gera ação é ruído, e ruído ensina o time a ignorar alarme."
                    },
                    {
                        "type": "quote",
                        "value": "Os três cheiros que a prova mais usa: **limiar fixo contra workload sazonal**, **estado normal alertado como incidente** e **janela curta demais** que dispara em pico isolado. Manutenção programada sem downtime é a quarta fonte clássica de falso positivo."
                    },
                    {
                        "type": "text",
                        "value": "## 1. Os cheiros do alerta ruim de banco\n\n1. **Limiar fixo em workload sazonal**: o pico das 20h é o normal do negócio, mas o limiar foi calibrado às 10h.\n2. **Estado normal como incidente**: a régua do alerta não conhece o ciclo, então páginas todo dia no mesmo horário.\n3. **Janela curta demais**: um minuto de avaliação dispara com pico pontual que se resolve sozinho.\n4. **Sem dono e sem runbook**: quando dispara, ninguém sabe o que fazer, e o alerta vira curiosidade.\n5. **Causa sem sintoma**: alertar contador interno que o usuário nunca sentiu enche o canal sem incidente."
                    },
                    {
                        "type": "table",
                        "value": "[[\"Cheiro\",\"Sintoma no canal\",\"Correção\"],[\"Limiar fixo com sazonalidade\",\"dispara no pico normal\",\"anomaly com hora e dia\"],[\"Estado normal alertado\",\"página no mesmo horário\",\"aprender o ciclo do workload\"],[\"Janela curta\",\"dispara em pico isolado\",\"ampliar a janela de avaliação\"],[\"Manutenção programada\",\"dispara em evento planejado\",\"downtime na janela marcada\"]]"
                    },
                    {
                        "type": "text",
                        "value": "## 2. Sazonalidade de workload\n\nBanco de e-commerce com pico às 20h, banco de analytics com pico no ETL da madrugada, relatório de segunda que dobra o volume. Esse é o **workload sazonal**, e limiar estático é cego pra ele.\n\nDuas saídas alinhadas com a aula 2: **anomaly detection** que aprende hora do dia e dia da semana, ou reavaliar se o limiar faz sentido pra cada janela do dia. Ignorar a sazonalidade transforma o normal em alarme diário."
                    },
                    {
                        "type": "text",
                        "value": "## 3. Janela de manutenção\n\nBackup noturno, manutenção de índices, upgrade planejado: eventos esperados que movem a métrica de propósito. Monitor bom também dispara neles.\n\nA resposta é o **downtime agendado**: silencia alerta e notificação na janela marcada, sem apagar o monitor nem perder a coleta. Desligar o monitor e esquecer de religar é o erro que deixa o banco cego na semana seguinte."
                    },
                    {
                        "type": "quote",
                        "value": "Falso positivo crônico tem custo: o time aprende a ignorar o canal, e o dia em que o alerta é real ninguém olha. Alerta bom é raro e verdadeiro."
                    },
                    {
                        "type": "text",
                        "value": "## 4. Tornando o alerta acionável\n\nO alerta que merece acordar gente tem quatro marcas:\n\n1. **Sintoma que dói**: o que o usuário ou o negócio sente, não contador interno.\n2. **Dono certo**: chega em quem pode agir, com roteamento por serviço ou time.\n3. **Runbook ligado**: a mensagem carrega o próximo passo, não só o número.\n4. **Dado filtrado**: janela e método que cortam o ruído antes da página.\n\nAjuste fino vale mais que volume: menos alertas, cada um com ação óbvia."
                    },
                    {
                        "type": "text",
                        "value": "## 5. Resumo da aula\n\n- Cheiros: limiar fixo com sazonalidade, normal alertado, janela curta, manutenção sem downtime.\n- Sazonalidade de workload e janela de manutenção são as fontes clássicas de falso positivo.\n- Acionável é sintoma, dono, runbook e janela que filtra ruído."
                    }
                ],
                "questions": [
                    {
                        "statement": "O monitor de conexões dispara todo dia às 20h, o horário do pico normal de vendas. Qual o defeito do alerta?",
                        "difficulty": "facil",
                        "explanation": "O defeito é o limiar fixo contra workload sazonal: o pico das 20h é estado normal do negócio, mas o threshold foi calibrado fora do ciclo. A correção é anomaly que aprende o ritmo.",
                        "options": [
                            {
                                "text": "Limiar fixo contra workload sazonal",
                                "isCorrect": true
                            },
                            {
                                "text": "Janela de avaliação longa demais",
                                "isCorrect": false
                            },
                            {
                                "text": "Métrica errada no monitor do banco",
                                "isCorrect": false
                            },
                            {
                                "text": "Notificação sem template variable",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "O backup noturno conhecido derruba o banco por quinze minutos e o monitor dispara toda noite. Qual a ferramenta certa?",
                        "difficulty": "facil",
                        "explanation": "Evento planejado se cobre com downtime agendado na janela do backup: silencia o alerta sem apagar o monitor nem a coleta. Desligar o monitor deixa o banco cego se ninguém religar.",
                        "options": [
                            {
                                "text": "Downtime agendado na janela do backup",
                                "isCorrect": true
                            },
                            {
                                "text": "Desligar o monitor durante a noite",
                                "isCorrect": false
                            },
                            {
                                "text": "Excluir a métrica do painel de saúde",
                                "isCorrect": false
                            },
                            {
                                "text": "Trocar o threshold por um mais alto",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Um monitor com janela de avaliação de um minuto dispara com picos pontuais que se resolvem sozinhos. Qual correção?",
                        "difficulty": "medio",
                        "explanation": "Janela de um minuto captura pico isolado como se fosse condição persistente; ampliar a janela de avaliação exige que o desvio se sustente antes de pagear. As demais opções aumentam o ruído em vez de cortar.",
                        "options": [
                            {
                                "text": "Ampliar a janela pra filtrar ruído passageiro",
                                "isCorrect": true
                            },
                            {
                                "text": "Reduzir ainda mais a janela de avaliação",
                                "isCorrect": false
                            },
                            {
                                "text": "Trocar a métrica de query por uma de host",
                                "isCorrect": false
                            },
                            {
                                "text": "Adicionar mais gente na notificação",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Qual conjunto descreve um alerta de banco de fato acionável?",
                        "difficulty": "medio",
                        "explanation": "Alerta acionável tem sintoma que dói, dono que age e runbook ligado na mensagem, sobre dado já filtrado por janela decente. Lista ampla e limiar apertado são receita de ruído, não de ação.",
                        "options": [
                            {
                                "text": "Sintoma que dói, dono que age, runbook ligado",
                                "isCorrect": true
                            },
                            {
                                "text": "Métrica interna, lista ampla, limiar apertado",
                                "isCorrect": false
                            },
                            {
                                "text": "Causa técnica, aviso geral, janela mínima",
                                "isCorrect": false
                            },
                            {
                                "text": "Contador bruto, e-mail difuso, grafo anexo",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Cenário: o banco de pedidos tem pico sazonal de manhã, manutenção programada às 3h e monitor de latência que dispara com pico isolado de um minuto. Qual combinação de correções?",
                        "difficulty": "dificil",
                        "explanation": "São três defeitos independentes: a sazonalidade pede anomaly, a manutenção pede downtime agendado e o pico isolado pede janela maior de avaliação. A combinação das três correções é a única que ataca cada fonte de falso positivo.",
                        "options": [
                            {
                                "text": "Anomaly com sazonalidade, downtime na manutenção e janela maior",
                                "isCorrect": true
                            },
                            {
                                "text": "Limiar mais alto pela manhã, monitor desligado à noite e aviso extra",
                                "isCorrect": false
                            },
                            {
                                "text": "Outlier entre hosts, mute permanente e janela menor",
                                "isCorrect": false
                            },
                            {
                                "text": "Forecast de tendência, troca de métrica e aviso geral",
                                "isCorrect": false
                            }
                        ]
                    }
                ]
            },
            {
                "titulo": "O ciclo de alerta do banco",
                "blocks": [
                    {
                        "type": "text",
                        "value": "# O ciclo de alerta do banco\n\nAlerta não é o fim da linha, é o gatilho de um ciclo: **detectar**, **avisar o dono certo**, **responder** e **verificar**. Esta aula fecha o domínio de dashboards e alertas e entrega a ponte pro troubleshooting do módulo 7."
                    },
                    {
                        "type": "quote",
                        "value": "A prova cobra o papel de cada peça: o **monitor** detecta, a **notificação roteada** acorda quem age, o **runbook** guia a resposta e o **dado** confirma a volta ao normal. Downtime é a ferramenta da manutenção programada dentro desse ciclo."
                    },
                    {
                        "type": "text",
                        "value": "## 1. Detectar\n\nA detecção é o monitor bem escolhido da aula 2: métrica certa, método certo, janela que filtra ruído. O dashboard sozinho não detecta nada: ele é o mapa que a resposta vai usar, não o vigia que acorda o time."
                    },
                    {
                        "type": "text",
                        "value": "## 2. Avisar o dono certo\n\nA notificação precisa chegar em quem consegue agir naquele banco: roteamento por serviço ou time, menção direta ao grupo de plantão e escalonamento quando ninguém responde.\n\nA mensagem boa carrega contexto: quais tags dispararam, o link do painel de saúde, o caminho pros samples da query suspeita. Notificação sem contexto gera investigação do zero às 3h da manhã."
                    },
                    {
                        "type": "table",
                        "value": "[[\"Etapa\",\"Ferramenta\",\"Pergunta\"],[\"Detectar\",\"monitor calibrado\",\"algo está errado?\"],[\"Avisar\",\"notificação roteada\",\"quem pode agir?\"],[\"Responder\",\"runbook do alerta\",\"qual o próximo passo?\"],[\"Verificar\",\"painel e query metrics\",\"voltou ao normal?\"]]"
                    },
                    {
                        "type": "text",
                        "value": "## 3. Responder com runbook\n\n**Runbook** é o roteiro de resposta que vive colado ao alerta: o que olhar, em que ordem e quando escalar. Um runbook de monitor de banco típico desce pelas camadas da trilha, do servidor até o explain plan."
                    },
                    {
                        "type": "code",
                        "value": "```text\nRunbook do monitor [dbm] Conexões acima de 90%\n1. Abrir o painel de saúde do banco afetado (tags do alerta)\n2. Olhar conexões por estado: onde as conexões acumulam\n3. Top list de queries: qual domina o tempo de execução\n4. Query Samples da suspeita: execução individual e explain plan\n5. Checar deploys e mudanças nas últimas duas horas\n6. Conter, escalar se preciso e conferir o painel depois\n```"
                    },
                    {
                        "type": "text",
                        "value": "## 4. Downtime pra manutenção programada\n\nDentro do ciclo, manutenção planejada não é incidente: é exceção agendada. O **downtime** silencia os alertas na janela marcada, por monitor específico ou por escopo de tags, e o monitor volta a alertar sozinho no fim.\n\nDetalhe fino que a prova aprecia: downtime silencia alerta e notificação, mas não impede a transição de estado do monitor. O histórico continua contando a verdade do período."
                    },
                    {
                        "type": "text",
                        "value": "## 5. Verificar e a ponte pro módulo 7\n\nA ação não fecha o incidente: o dado fecha. Depois de conter ou corrigir, a verificação confere no painel e nas query metrics que a latência voltou ao baseline e o monitor recuperou.\n\nÉ aqui que o ciclo entrega a bola pro módulo 7: o troubleshooting profundo de latência, carga e blocking, a busca de causa raiz com os dados do DBM e as Recommendations que transformam incidente em otimização permanente."
                    },
                    {
                        "type": "text",
                        "value": "## 6. Resumo da aula\n\n- Ciclo: detectar, avisar o dono certo, responder com runbook, verificar no dado.\n- Downtime cobre manutenção programada sem apagar monitor nem coleta.\n- A verificação fecha o ciclo e abre o troubleshooting do módulo 7."
                    }
                ],
                "questions": [
                    {
                        "statement": "Qual recurso silencia os alertas durante uma manutenção programada sem apagar o monitor?",
                        "difficulty": "facil",
                        "explanation": "O downtime agendado silencia alerta e notificação na janela marcada, sem apagar o monitor; ao fim da janela, ele volta a alertar sozinho. Deletar e recriar o monitor perde histórico e configuração.",
                        "options": [
                            {
                                "text": "Downtime agendado na janela da manutenção",
                                "isCorrect": true
                            },
                            {
                                "text": "Deletar o monitor e recriar depois da janela",
                                "isCorrect": false
                            },
                            {
                                "text": "Mover o monitor pra outro ambiente",
                                "isCorrect": false
                            },
                            {
                                "text": "Renomear o monitor com sufixo mudo",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "O que um runbook de banco entrega quando o monitor dispara?",
                        "difficulty": "facil",
                        "explanation": "Runbook é o roteiro de resposta: passos ordenados do que verificar e fazer quando o alerta dispara. Coleta de samples e retenção de métricas são papel do produto, não da resposta ao alerta.",
                        "options": [
                            {
                                "text": "Os passos de resposta prontos pra executar",
                                "isCorrect": true
                            },
                            {
                                "text": "A coleta automática de novos query samples",
                                "isCorrect": false
                            },
                            {
                                "text": "O histórico de retenção das query metrics",
                                "isCorrect": false
                            },
                            {
                                "text": "A lista de hosts com o Agent desatualizado",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Quem deve receber a notificação do monitor de um banco específico?",
                        "difficulty": "medio",
                        "explanation": "A notificação vai pra quem consegue agir naquele banco, roteada por serviço ou time de plantão, com escalonamento se ninguém responder. Lista ampla dilui a responsabilidade e atrasa a resposta.",
                        "options": [
                            {
                                "text": "O time que consegue agir naquele banco",
                                "isCorrect": true
                            },
                            {
                                "text": "Todos os usuários da organização no Datadog",
                                "isCorrect": false
                            },
                            {
                                "text": "O time de marketing que usa o produto",
                                "isCorrect": false
                            },
                            {
                                "text": "Qualquer pessoa que abriu o dashboard",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "O que a etapa de verificação do ciclo de alerta exige depois da ação de contenção?",
                        "difficulty": "medio",
                        "explanation": "Verificar é confirmar no dado, no painel e nas query metrics, que a métrica voltou ao baseline e o monitor recuperou. Fechar sem olhar deixa regressão solta e o incidente volta.",
                        "options": [
                            {
                                "text": "Confirmar no dado que voltou ao baseline",
                                "isCorrect": true
                            },
                            {
                                "text": "Fechar o alerta sem olhar métrica nenhuma",
                                "isCorrect": false
                            },
                            {
                                "text": "Reiniciar o banco pra garantir o estado",
                                "isCorrect": false
                            },
                            {
                                "text": "Abrir um ticket de compra de hardware",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Cenário: um incidente foi contido, ninguém conferiu o dado depois e a mesma regressão voltou dias depois, maior. Qual etapa do ciclo falhou?",
                        "difficulty": "dificil",
                        "explanation": "A etapa que falhou é a verificação: sem confirmar no dado a volta ao normal, a causa continuou ativa e voltou maior. Detecção e aviso funcionaram, e a resposta conteve o sintoma sem fechar o ciclo.",
                        "options": [
                            {
                                "text": "A verificação, que confirma o retorno ao normal",
                                "isCorrect": true
                            },
                            {
                                "text": "A detecção, que escolheu a métrica errada do alerta",
                                "isCorrect": false
                            },
                            {
                                "text": "O aviso, que não chegou ao dono do banco",
                                "isCorrect": false
                            },
                            {
                                "text": "A resposta, que não seguiu o runbook salvo",
                                "isCorrect": false
                            }
                        ]
                    }
                ]
            }
        ]
    },
    {
        "titulo": "Módulo 7 - Troubleshooting, otimização e fechamento",
        "aulas": [
            {
                "titulo": "Latência, carga e blocking",
                "blocks": [
                    {
                        "type": "text",
                        "value": "# Latência, carga e blocking\n\nO último domínio técnico da prova, Database Troubleshooting and Optimization, abre com os três vilões clássicos do banco e com a assinatura que cada um deixa nos dados do DBM. A prova não pede tuning de engine: pede ler o sintoma e apontar o vilão certo com o dado certo."
                    },
                    {
                        "type": "quote",
                        "value": "A prova cobra a **assinatura de cada vilão**: latência é a execução piorando (query metric subindo, plano ruim no sample); carga é o volume crescendo (execuções e conexões subindo); blocking é a espera (locks e waits, uma transação segurando outra). Diagnosticar o vilão errado é o distrator favorito."
                    },
                    {
                        "type": "text",
                        "value": "## 1. Latência: a execução que ficou lenta\n\nNo vilão **latência**, cada execução da query custa mais do que custava:\n\n- A **query metric** da query normalizada mostra o tempo médio por execução subindo no período, mesmo com o número de execuções estável.\n- A fatia de **% de tempo** do banco consumida por ela cresce: o servidor passa a viver em função dessa query.\n- O **sample** confirma com o explain plan: scan full numa tabela que cresceu, índice ignorado, join mal escolhido pelo engine.\n\nCausas típicas: crescimento da tabela, estatísticas velhas, troca de plano pelo engine, dados mal distribuídos. A assinatura é simples: a mesma query, executando o tanto de sempre, ficou lenta."
                    },
                    {
                        "type": "text",
                        "value": "## 2. Carga: o volume que cresceu\n\nNo vilão **carga**, a execução individual segue barata; o problema é a quantidade:\n\n- O **throughput** da query normalizada sobe: mais execuções por segundo na mesma assinatura.\n- O consumo total do banco cresce porque tempo total é latência multiplicado por execuções: uma query de 2 ms executando 40 mil vezes por minuto domina o servidor.\n- As **conexões** acumulam (métrica do servidor contra o limite do engine) e a CPU sobe com o volume.\n\nCausas típicas: código novo chamando a query em loop, tráfego da aplicação crescendo, pool de conexões mal dimensionado. A assinatura: latência por execução estável com execuções e conexões subindo juntas."
                    },
                    {
                        "type": "text",
                        "value": "## 3. Blocking: a espera imposta\n\nNo vilão **blocking**, uma transação segura um recurso e as demais esperam por ele:\n\n- O **tempo de espera** e os locks sobem nas métricas do engine; a latência observada das vítimas infla porque inclui a espera.\n- Dezenas de queries ficam lentas **ao mesmo tempo**, sem que nenhuma seja intrinsecamente pesada.\n- O sample de uma vítima mostra o tempo dominado por espera, não por trabalho.\n\nA pegadinha do vilão: quem aparece no topo da latência é a vítima, e o algoz pode nem estar lento. Causas típicas: transação longa de relatório rodando em horário de pico, sessão aberta sem fechar, batch concorrendo com a operação."
                    },
                    {
                        "type": "code",
                        "value": "```sql\n-- vitima: lenta por esperar o lock de outra transacao\nUPDATE pedidos SET status = ? WHERE id = ?;\n\n-- algoz: transacao longa que segura o lock\nSELECT id, cliente_id FROM pedidos\nWHERE criado_em > ?\nFOR UPDATE;\n```"
                    },
                    {
                        "type": "table",
                        "value": "[[\"Vilão\",\"Primeiro sinal\",\"Onde confirmar\"],[\"Latência\",\"tempo por execução subindo\",\"explain plan no sample\"],[\"Carga\",\"execuções e conexões subindo\",\"query metric de throughput e métricas do servidor\"],[\"Blocking\",\"tempo de espera e locks subindo\",\"waits do engine e samples das vítimas\"]]"
                    },
                    {
                        "type": "text",
                        "value": "## 4. Distinguindo os três no mesmo incidente\n\nOs vilões coexistem: blocking encarece a latência observada das vítimas, e carga sustentada degrada tudo por contenção. A ordem de leitura que separa:\n\n1. **Métricas do servidor** primeiro: o retrato (conexões, throughput, CPU, waits) diz qual vilão domina o quadro.\n2. **Query Metrics** depois: qual query normalizada explica o retrato (a mais lenta, a mais executada, a que mais espera).\n3. **Sample** por último: o porquê daquela query (plano ruim, volume, espera por lock).\n\nNas métricas, distinga tempo de trabalho de tempo de espera: a query que é lenta executando é latência; a query que é lenta esperando é blocking."
                    },
                    {
                        "type": "quote",
                        "value": "Pegadinha de prova: latência alta no topo não significa query mal escrita. Sob blocking, a estrela do topo é a vítima; a questão às vezes quer que você aponte o algoz, não a vítima."
                    },
                    {
                        "type": "text",
                        "value": "## 5. Resumo da aula\n\n- Latência: execução piorando, confirmação no explain plan do sample.\n- Carga: execuções e conexões crescendo com latência estável por execução.\n- Blocking: espera por lock, vítimas lentas em bloco, algoz em outra transação.\n- Ordem de leitura: servidor, query metrics, sample.\n- Tempo de trabalho contra tempo de espera separa latência de blocking."
                    }
                ],
                "questions": [
                    {
                        "statement": "A latência média de uma query normalizada subiu de 80 ms para 900 ms em duas semanas, com o número de execuções estável. O sample mostra scan full numa tabela que dobrou de tamanho. Qual é o vilão?",
                        "difficulty": "facil",
                        "explanation": "Resolução: execuções estáveis com tempo por execução subindo é a assinatura de latência, e o scan full no plano confirma a execução piorada. Carga exigiria execuções crescendo e blocking exigiria espera por lock.",
                        "options": [
                            {
                                "text": "Latência: a execução da query piorou",
                                "isCorrect": true
                            },
                            {
                                "text": "Carga: o volume de execuções cresceu demais",
                                "isCorrect": false
                            },
                            {
                                "text": "Blocking: uma transação segura a outra query",
                                "isCorrect": false
                            },
                            {
                                "text": "Recurso: a memória do host do banco esgotou",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "As execuções por segundo de uma query de lookup triplicaram, a latência por execução segue estável e as conexões do banco acumulam. Qual é o vilão?",
                        "difficulty": "facil",
                        "explanation": "Resolução: latência por execução estável com volume crescendo é carga: a query em si continua rápida, mas o total consumido e as conexões sobem. Latência e blocking mudariam o tempo por execução.",
                        "options": [
                            {
                                "text": "Carga: mais execuções do mesmo trabalho",
                                "isCorrect": true
                            },
                            {
                                "text": "Latência: cada execução ficou mais lenta",
                                "isCorrect": false
                            },
                            {
                                "text": "Blocking: locks seguram as transações",
                                "isCorrect": false
                            },
                            {
                                "text": "Regressão: o plano de execução piorou",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Numa janela de 10 minutos, dezenas de queries diferentes ficam lentas ao mesmo tempo, o tempo de espera por lock sobe no engine e nenhuma query é intrinsecamente pesada. O quadro descreve qual vilão?",
                        "difficulty": "medio",
                        "explanation": "Resolução: lentidão em bloco com espera alta e sem query pesada é blocking: uma transação segura o recurso e as demais esperam. Carga faria o volume subir e latência se concentraria numa query específica.",
                        "options": [
                            {
                                "text": "Blocking: uma transação segura as outras",
                                "isCorrect": true
                            },
                            {
                                "text": "Carga: o número de execuções cresceu muito",
                                "isCorrect": false
                            },
                            {
                                "text": "Latência: uma query pesada no topo do consumo",
                                "isCorrect": false
                            },
                            {
                                "text": "Recurso: o disco do host chegou ao limite",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Qual confirmação nos dados combina com o vilão de carga?",
                        "difficulty": "medio",
                        "explanation": "Resolução: carga se confirma pelo volume crescendo com o custo individual intacto: execuções subindo e latência por execução estável. Plano ruim confirma latência e espera alta confirma blocking.",
                        "options": [
                            {
                                "text": "Execuções crescendo com latência estável por execução",
                                "isCorrect": true
                            },
                            {
                                "text": "Plano de execução ruim no sample da query mais lenta hoje",
                                "isCorrect": false
                            },
                            {
                                "text": "Tempo de espera alto em queries vítimas de lock",
                                "isCorrect": false
                            },
                            {
                                "text": "CPU do host caindo junto do throughput total",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Cenário: o UPDATE de status aparece no topo da latência, mas os samples dele mostram quase todo o tempo como espera pelo lock de uma transação longa de relatório. O que a investigação correta persegue?",
                        "difficulty": "dificil",
                        "explanation": "Resolução: o UPDATE é a vítima; a causa está no algoz que segura o lock, então a investigação persegue a transação do relatório. Índice na vítima ou mais conexões não resolvem espera imposta por outro.",
                        "options": [
                            {
                                "text": "A transação de relatório que segura o lock",
                                "isCorrect": true
                            },
                            {
                                "text": "Um índice novo para acelerar o UPDATE da vítima",
                                "isCorrect": false
                            },
                            {
                                "text": "Mais conexões no pool para a aplicação respirar",
                                "isCorrect": false
                            },
                            {
                                "text": "Reescrever o UPDATE com uma query mais enxuta",
                                "isCorrect": false
                            }
                        ]
                    }
                ]
            },
            {
                "titulo": "Causa raiz com dados do DBM",
                "blocks": [
                    {
                        "type": "text",
                        "value": "# Causa raiz com dados do DBM\n\nAchar o vilão é metade do diagnóstico; achar a causa raiz é fechar. Esta aula monta o método em quatro passos e o executa em dois casos completos, do sintoma à confirmação, com o dado certo de cada camada."
                    },
                    {
                        "type": "quote",
                        "value": "A prova cobra o **método**: sintoma (endpoint lento ou alerta), camada (servidor, query, aplicação), dado certo (métrica, Query Metric, sample, trace) e confirmação (plano, execução individual). O salto direto pra otimização sem diagnóstico é o erro que ela pune."
                    },
                    {
                        "type": "text",
                        "value": "## 1. O método em quatro passos\n\n1. **Sintoma**: onde dói e desde quando. Endpoint lento no APM, monitor disparado, reclamação de usuário. Define a janela da investigação.\n2. **Camada**: servidor, query ou aplicação. As métricas do host e do engine dão o retrato; o APM mostra o lado da aplicação; a dor decide qual camada suspeitar primeiro.\n3. **Dado certo**: da camada suspeitada, escolher a fonte: métricas do servidor (retrato), Query Metrics (quem), sample (por quê), trace (quem chamou).\n4. **Confirmação**: o explain plan e a execução individual transformam hipótese em causa. Até aqui, nada foi mudado.\n\nO método é curto de decorar e largo de aplicar: cada caso abaixo percorre os quatro passos até o fechamento."
                    },
                    {
                        "type": "table",
                        "value": "[[\"Passo\",\"Pergunta que responde\",\"Dado típico\"],[\"Sintoma\",\"onde dói e desde quando?\",\"APM, monitor, reclamação\"],[\"Camada\",\"servidor, query ou aplicação?\",\"métricas do host e do engine\"],[\"Dado certo\",\"quem especificamente?\",\"Query Metrics e Samples\"],[\"Confirmação\",\"por que exatamente essa?\",\"explain plan e trace ligado\"]]"
                    },
                    {
                        "type": "text",
                        "value": "## 2. Caso 1: o endpoint que ficou lento\n\n**Sintoma**: o p95 de `GET /api/pedidos` subiu nas últimas duas semanas (APM).\n\n**Camada**: o trace mostra a span de banco comendo o tempo do request; aplicação e cache seguem normais. A camada é a query.\n\n**Dado certo**: nas Query Metrics do banco daquele serviço, filtrando pela janela, a query de listagem lidera o % de tempo e a latência média subiu junto com a curva do endpoint.\n\n**Confirmação**: o sample mais recente, com o trace_id do próprio endpoint, traz o explain plan: scan full na tabela de pedidos com filtro por cliente. A tabela dobrou no período e o plano virou scan. Ação: índice para o filtro; depois de aplicado, a query metric volta ao baseline e o p95 acompanha."
                    },
                    {
                        "type": "code",
                        "value": "```sql\n-- a query do caso 1, como aparece no DBM ja normalizada\nSELECT id, status, total FROM pedidos\nWHERE cliente_id = ?\nORDER BY criado_em DESC\nLIMIT ?;\n```"
                    },
                    {
                        "type": "text",
                        "value": "## 3. Caso 2: o alerta de CPU do banco\n\n**Sintoma**: o monitor de CPU do banco dispara às 14h, sem deploy no dia.\n\n**Camada**: as métricas do servidor mostram conexões acumulando e throughput total subindo, com I/O estável. Não é lentidão de execução; é volume. A camada suspeita vira aplicação.\n\n**Dado certo**: Query Metrics ordenado por execuções: uma query de lookup com execuções explodindo e latência por execução baixa e estável.\n\n**Confirmação**: o sample é rápido e o plano é bom; o trace correlato mostra o endpoint novo chamando a query uma vez por item do carrinho, o padrão N+1. A causa raiz está na aplicação. Ação: corrigir o código para buscar em lote. Índice não resolveria: a query já é rápida."
                    },
                    {
                        "type": "text",
                        "value": "## 4. O anti-método: otimizar antes de diagnosticar\n\nOs erros que o método evita:\n\n- **Índice sem ler o plano**: pode piorar a escrita sem resolver a leitura.\n- **Reiniciar ou escalar sem causa**: o sintoma volta porque a causa segue viva.\n- **Culpar a vítima de blocking**: acelerar quem espera não solta o lock do algoz.\n- **Hipótese sem confirmação**: vira aposta com a janela de mudança gasta nela.\n\nDiagnóstico fecha com dado: plano, execução individual, trace correlato. Intuição orienta a suspeita; o dado assina a causa."
                    },
                    {
                        "type": "quote",
                        "value": "Até a confirmação no plano e na execução individual, nenhuma causa foi estabelecida de verdade. O método existe pra não gastar janela de mudança com chute."
                    },
                    {
                        "type": "text",
                        "value": "## 5. Resumo da aula\n\n- Método: sintoma, camada, dado certo, confirmação.\n- Caso 1 fechou no explain plan do sample: scan full após crescimento.\n- Caso 2 fechou no trace correlato: N+1 na aplicação, não no banco.\n- Otimização sem diagnóstico é o anti-método que a prova pune.\n- A causa raiz vira ação só depois de confirmada no dado."
                    }
                ],
                "questions": [
                    {
                        "statement": "Qual é a ordem do método de causa raiz montado nesta aula?",
                        "difficulty": "facil",
                        "explanation": "Resolução: a ordem é sintoma, camada, dado certo e confirmação, cada passo estreitando a investigação até a causa. As outras sequências pulam o diagnóstico ou pertencem a outro ciclo.",
                        "options": [
                            {
                                "text": "Sintoma, camada, dado certo, confirmação",
                                "isCorrect": true
                            },
                            {
                                "text": "Otimizar, medir, validar e documentar tudo",
                                "isCorrect": false
                            },
                            {
                                "text": "Monitor, dashboard, alerta e revisão do time",
                                "isCorrect": false
                            },
                            {
                                "text": "Backup, restore, teste de carga e auditoria",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Depois de apontar a query culpada nas Query Metrics, qual dado fecha o porquê da lentidão?",
                        "difficulty": "facil",
                        "explanation": "Resolução: o explain plan trazido no sample mostra o que a execução fez de caro, como scan full ou índice ignorado. Contagem de conexões e throughput são retrato agregado, não o porquê daquela query.",
                        "options": [
                            {
                                "text": "O explain plan no sample da execução",
                                "isCorrect": true
                            },
                            {
                                "text": "A contagem de conexões do host do banco",
                                "isCorrect": false
                            },
                            {
                                "text": "O throughput total do engine naquele dia",
                                "isCorrect": false
                            },
                            {
                                "text": "O número de réplicas ativas da instância",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Caso da aula: o p95 de /api/pedidos subiu e o trace mostra a span de banco gorda. Qual é o próximo passo do método?",
                        "difficulty": "medio",
                        "explanation": "Resolução: a camada já aponta para a query, então o passo seguinte é o dado certo: filtrar as Query Metrics daquele banco na janela para achar quem consome. Mudar índice ou conexão seria pular para a ação sem diagnóstico.",
                        "options": [
                            {
                                "text": "Filtrar Query Metrics pelo banco daquele serviço",
                                "isCorrect": true
                            },
                            {
                                "text": "Criar um índice na tabela mais escrita do banco",
                                "isCorrect": false
                            },
                            {
                                "text": "Reiniciar o banco agora para limpar os planos em cache",
                                "isCorrect": false
                            },
                            {
                                "text": "Subir o limite de conexões do pool da aplicação",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Caso da aula: CPU do banco em alerta, conexões acumulando, uma query de lookup com execuções explodindo e execução rápida nos samples. O trace correlato mostra um endpoint chamando a query num loop por item. Onde está a causa raiz?",
                        "difficulty": "medio",
                        "explanation": "Resolução: o sample é rápido e o plano é bom, então o banco executa bem; o loop por item no endpoint é o padrão N+1, causa na aplicação. Estatísticas ou memória do host não explicam volume multiplicado por item.",
                        "options": [
                            {
                                "text": "Na aplicação, no padrão de chamadas em loop",
                                "isCorrect": true
                            },
                            {
                                "text": "No engine, nas estatísticas internas desatualizadas",
                                "isCorrect": false
                            },
                            {
                                "text": "Na query, no plano de execução degradado",
                                "isCorrect": false
                            },
                            {
                                "text": "No host, na memória insuficiente do banco",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "O time quer criar um índice assim que vê a query no topo da latência, sem abrir sample nem plano. O que o método da aula diz disso?",
                        "difficulty": "dificil",
                        "explanation": "Resolução: é o salto para a otimização com a causa não confirmada: o topo pode ser vítima de blocking ou de volume, casos em que índice não resolve. O método exige confirmar no plano e na execução antes de mudar.",
                        "options": [
                            {
                                "text": "É salto pra otimização com causa não confirmada",
                                "isCorrect": true
                            },
                            {
                                "text": "É correto, pois o topo sempre indica o culpado",
                                "isCorrect": false
                            },
                            {
                                "text": "É lento demais, pois o índice resolve na hora",
                                "isCorrect": false
                            },
                            {
                                "text": "É seguro, pois índice novo nunca tem custo algum",
                                "isCorrect": false
                            }
                        ]
                    }
                ]
            },
            {
                "titulo": "Regressões e Recommendations",
                "blocks": [
                    {
                        "type": "text",
                        "value": "# Regressões e Recommendations\n\nMetade final do domínio de troubleshooting: reconhecer a regressão de performance no tempo e consumir as Recommendations do DBM. Uma é a leitura da história; a outra é a sugestão gerada dessa história."
                    },
                    {
                        "type": "quote",
                        "value": "A prova cobra dois movimentos: **achar quando a query piorou** (comparar Query Metrics no período e casar com deploy ou crescimento) e **saber o que é uma Recommendation** (sugestão com impacto estimado; a decisão e a aplicação são do time, nunca automáticas)."
                    },
                    {
                        "type": "text",
                        "value": "## 1. O que é uma regressão de performance\n\n**Regressão** é a query que era estável e passou a custar mais, sem mudar de lógica: a mesma assinatura normalizada, outro comportamento. Ela difere da query cara de sempre: o topo estável é prioridade conhecida; a regressão é mudança de estado que pede explicação.\n\nO DBM torna a regressão visível porque guarda a história por query normalizada: latência, execuções e consumo ao longo do tempo, prontos para comparar. Sem essa história, a piora só aparece quando alguém reclama do endpoint."
                    },
                    {
                        "type": "text",
                        "value": "## 2. Caçando o momento em que mudou\n\nO caminho nas Query Metrics:\n\n1. Abrir a query normalizada e comparar o período: a janela de antes contra a janela de depois do sintoma.\n2. Achar o **ponto de virada** no gráfico de latência: um degrau (mudou numa hora) ou uma rampa (piorou devagar).\n3. Casar a virada com eventos do mesmo instante: deploy, migration, janela de manutenção, crescimento da tabela.\n\nA forma da curva já suspeita da causa, e a tabela resume a leitura."
                    },
                    {
                        "type": "table",
                        "value": "[[\"Sinal no período\",\"Causa provável\"],[\"virada na hora do deploy\",\"mudança de código ou de query\"],[\"rampa lenta ao longo de semanas\",\"crescimento do volume de dados\"],[\"degrau após janela de manutenção\",\"mudança de configuração ou de estatísticas\"],[\"picos recorrentes no mesmo horário\",\"workload sazonal, não regressão\"]]"
                    },
                    {
                        "type": "code",
                        "value": "```text\nQuery Metrics: SELECT * FROM pedidos WHERE cliente_id = ?\n\nsample 12/05  duracao 82 ms   plano: index scan em idx_pedidos_cliente\nsample 19/05  duracao 1.9 s   plano: seq scan full na tabela pedidos\n```"
                    },
                    {
                        "type": "text",
                        "value": "## 3. Regressão de plano de execução\n\nO engine escolhe o plano pelo custo que estima, e a estimativa muda quando os dados ou as estatísticas mudam. A regressão mais clássica: a mesma query normalizada aparece com **planos diferentes** em samples de momentos distintos, como no bloco acima, com o index scan virando scan full.\n\nA leitura correta compara os dois planos e pergunta o que mudou (tabela cresceu, estatísticas velhas, índice deixou de ser escolhido). A correção típica é índice ou atualização de estatísticas; o detalhe de como cada engine faz isso está fora da prova, que é agnóstica de banco."
                    },
                    {
                        "type": "text",
                        "value": "## 4. Recommendations: o que são\n\nAs **DBM Recommendations** são sugestões de otimização geradas dos dados coletados do próprio banco monitorado. Os tipos que a doc lista:\n\n- **Missing Index**: índice que falta pra uma query que sofre.\n- **Unused Index**: índice que existe e ninguém usa, custo sem benefício.\n- **Long Running Query** e **Query Regression**: a query longa crônica e a que piorou.\n- **High Row Count** e **High Impact Blocker**: queries que varrem muitas linhas e transações que bloqueiam os outros.\n- **Disk**: espaço e fila de disco, nas instâncias gerenciadas onde o dado está disponível.\n\nCada recomendação vem com contexto e **impacto estimado**, o ganho esperado, para o time priorizar. Ela não é monitor (que alerta sobre condição) nem dashboard (que visualiza): é insumo de decisão de otimização."
                    },
                    {
                        "type": "text",
                        "value": "## 5. O ciclo da recomendação\n\nA recomendação fecha o ciclo do diagnóstico, mas não o executa:\n\n1. O DBM **sugere** a partir dos dados, com impacto estimado.\n2. O time **avalia** no contexto: custo de escrita, espaço, aplicação, janela de mudança.\n3. O time **decide e aplica** a mudança, fora do produto.\n4. O dado **valida**: as Query Metrics da query afetada mostram se voltou ao baseline.\n\nNada é alterado no banco automaticamente: sem a ação do time, a recomendação continua na lista."
                    },
                    {
                        "type": "quote",
                        "value": "Pegadinha recorrente: a prova troca 'sugere' por 'aplica'. Recommendation é proposta com impacto estimado; a mudança no banco é sempre decisão e ação do time."
                    },
                    {
                        "type": "text",
                        "value": "## 6. Resumo da aula\n\n- Regressão: a mesma query normalizada piorando no tempo.\n- Caçar a virada comparando o período e casando com deploy, manutenção ou crescimento.\n- Plano pode regredir: dois samples, dois planos, uma causa.\n- Recommendations: índice faltante ou não usado, query longa, regressão e blocker, com impacto estimado.\n- O ciclo é sugere, avalia, aplica (o time) e valida (o dado)."
                    }
                ],
                "questions": [
                    {
                        "statement": "O que são as DBM Recommendations?",
                        "difficulty": "facil",
                        "explanation": "Resolução: são sugestões de otimização geradas dos dados do próprio banco, como índice faltante ou não usado, query longa e blocker de alto impacto, sempre com impacto estimado. Não alertam como monitor nem mudam o banco sozinhas.",
                        "options": [
                            {
                                "text": "Sugestões de otimização geradas dos dados",
                                "isCorrect": true
                            },
                            {
                                "text": "Alertas de threshold sobre métricas de query",
                                "isCorrect": false
                            },
                            {
                                "text": "Painéis visuais de saúde do banco em tempo real",
                                "isCorrect": false
                            },
                            {
                                "text": "Mudanças aplicadas por padrão no banco monitorado",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Como achar quando uma query regrediu, com os dados do DBM?",
                        "difficulty": "facil",
                        "explanation": "Resolução: comparando as Query Metrics da query normalizada no período, o que revela o ponto de virada da latência. Conexões e CPU são retrato do servidor, sem a história da query.",
                        "options": [
                            {
                                "text": "Comparando as Query Metrics no período",
                                "isCorrect": true
                            },
                            {
                                "text": "Lendo o log de acesso do balanceador",
                                "isCorrect": false
                            },
                            {
                                "text": "Contando as conexões abertas no engine",
                                "isCorrect": false
                            },
                            {
                                "text": "Medindo a CPU média do host do banco",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "A latência de uma query virou um degrau exatamente no horário do deploy da aplicação, na sexta à tarde. Qual é a causa provável?",
                        "difficulty": "medio",
                        "explanation": "Resolução: virada casando com o instante do deploy aponta para mudança de código ou de query lançada nele. Crescimento seria rampa lenta e sazonalidade seria pico recorrente, não degrau único.",
                        "options": [
                            {
                                "text": "Mudança de código ou de query no deploy",
                                "isCorrect": true
                            },
                            {
                                "text": "Crescimento lento e contínuo da tabela",
                                "isCorrect": false
                            },
                            {
                                "text": "Estatísticas do engine na janela de manutenção",
                                "isCorrect": false
                            },
                            {
                                "text": "Workload sazonal do fim de semana",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Qual diferença separa uma Recommendation de um monitor do DBM?",
                        "difficulty": "medio",
                        "explanation": "Resolução: a recomendação sugere uma ação de otimização com impacto estimado; o monitor vigia uma condição e dispara alerta quando ela cruza o limite. Um propõe mudança, o outro avisa estado.",
                        "options": [
                            {
                                "text": "A recommendation sugere ação; o monitor alerta",
                                "isCorrect": true
                            },
                            {
                                "text": "O monitor sugere índices; a recommendation notifica",
                                "isCorrect": false
                            },
                            {
                                "text": "A recommendation é visual; o monitor é um relatório",
                                "isCorrect": false
                            },
                            {
                                "text": "O monitor muda o banco; a recommendation só observa",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Cenário: a mesma query normalizada aparece com 82 ms num sample antigo e 1,9 s num novo, e os explain plans dos dois samples são diferentes. O que esse quadro descreve?",
                        "difficulty": "dificil",
                        "explanation": "Resolução: a mesma assinatura com planos distintos e custo diferente é regressão por troca de plano de execução, típica de crescimento ou estatísticas velhas. Volume de execuções e bloqueio não mudam o plano entre samples.",
                        "options": [
                            {
                                "text": "Regressão por troca de plano de execução",
                                "isCorrect": true
                            },
                            {
                                "text": "Regressão por crescimento do volume de execuções",
                                "isCorrect": false
                            },
                            {
                                "text": "Bloqueio crescente entre transações concorrentes",
                                "isCorrect": false
                            },
                            {
                                "text": "Perda de dados sensíveis na obfuscação de literais",
                                "isCorrect": false
                            }
                        ]
                    }
                ]
            },
            {
                "titulo": "Cenários e estratégia de prova",
                "blocks": [
                    {
                        "type": "text",
                        "value": "# Cenários e estratégia de prova\n\nÚltima aula técnica da trilha: os arquétipos de cenário que a prova repete, o mapa de domínios contra os módulos e a estratégia para o dia do exame. Reconhecer o arquétipo no enunciado economiza metade do tempo da questão."
                    },
                    {
                        "type": "quote",
                        "value": "A prova de DBM é **operacional e agnóstica de banco**: quase toda questão é um cenário curto pedindo o próximo passo no produto. Decorar o arquétipo e sua resposta típica vale mais que qualquer detalhe de engine."
                    },
                    {
                        "type": "text",
                        "value": "## 1. Os arquétipos de cenário\n\n- **Query lenta no topo**: o enunciado dá a query dominando latência ou % de tempo; a resposta segue para o sample e o plano.\n- **Plano ruim no sample**: scan full em tabela grande; a resposta aponta índice ou estatística, confirmada no dado.\n- **Regressão pós-deploy**: a query piorou na hora do deploy; a resposta compara o período nas Query Metrics.\n- **Blocking por waits**: espera alta com vítimas lentas; a resposta persegue a transação que segura o lock.\n- **Sem samples após setup**: métricas do servidor chegam, queries não; a resposta revisa permissões e configuração da coleta.\n- **Monitor ruidoso por sazonalidade**: dispara toda madrugada no batch; a resposta trata a sazonalidade, com monitor de anomalia ou reavaliação de threshold."
                    },
                    {
                        "type": "table",
                        "value": "[[\"Arquétipo\",\"Pista no enunciado\",\"Resposta típica\"],[\"Query lenta no topo\",\"latência ou % de tempo alto\",\"abrir o sample e ler o plano\"],[\"Plano ruim no sample\",\"scan full em tabela grande\",\"índice ou estatística com impacto\"],[\"Regressão pós-deploy\",\"virada na hora do deploy\",\"comparar o período nas Query Metrics\"],[\"Blocking por waits\",\"lock alto e vítimas lentas\",\"achar a transação que segura\"],[\"Sem samples\",\"queries ausentes no produto\",\"revisar permissões e configuração\"],[\"Monitor ruidoso\",\"dispara toda madrugada\",\"anomalia ou threshold repensado\"]]"
                    },
                    {
                        "type": "text",
                        "value": "## 2. O formato do exame\n\n- **120 minutos** de seat time para **60 questões** de múltipla escolha.\n- **50 pontuadas** e **10 pré-teste** não identificadas, que não valem nota.\n- **Branco conta erro**: responda tudo, mesmo no chute informado.\n- **Agnóstica de banco**: cobre o comportamento do produto, sem detalhe de engine.\n\nO ritmo é de 2 minutos por questão com folga; a experiência recomendada pelo guia é 6+ meses de plataforma e 6+ meses com DBM."
                    },
                    {
                        "type": "text",
                        "value": "## 3. Os cinco domínios mapeados aos módulos\n\nCada domínio do guia foi coberto por um trecho da trilha. A tabela é o mapa de revisão: errar questões de um domínio indica reler os módulos correspondentes."
                    },
                    {
                        "type": "table",
                        "value": "[[\"Domínio do guia\",\"Módulos desta trilha\"],[\"Datadog Database Monitoring Fundamentals\",\"1 a 3\"],[\"Database Monitoring (DBM) Configuration and Setup\",\"4\"],[\"Metrics, Performance, and Query Analysis\",\"5\"],[\"Dashboards, Alerts, and Visualization\",\"6\"],[\"Database Troubleshooting and Optimization\",\"7\"]]"
                    },
                    {
                        "type": "text",
                        "value": "## 4. O que está fora do escopo\n\nNa letra do guia, não cai:\n\n- **Escrever SQL** ou código de banco: a prova interpreta queries e planos, não pede otimização escrita.\n- **Detalhe de implementação por engine**: a prova é agnóstica de banco.\n- **Serviços específicos de nuvem**: o produto, não a nuvem.\n- **Configuração profunda de banco e provisionamento**: nada de instalar instância.\n\nSe uma opção oferece sintaxe de engine, serviço de nuvem específico ou passo de provisionamento, ela vende fora de escopo."
                    },
                    {
                        "type": "quote",
                        "value": "Régua de prova: o enunciado sempre entrega a camada e o dado citados. Ache no texto se fala de servidor agregado, de query específica ou de aplicação, e a fonte certa aparece sozinha."
                    },
                    {
                        "type": "text",
                        "value": "## 5. Estratégia no dia da prova\n\n1. **Leia o cenário procurando a camada**: as palavras do enunciado (endpoint, CPU, lock, deploy) já dizem onde a pergunta mora.\n2. **Case com o arquétipo**: reconhecido o arquétipo, a resposta típica está a um passo.\n3. **Administre o ritmo**: 2 minutos por questão; travou, marque e volte depois.\n4. **Responda tudo**: branco conta erro e não existe penalidade extra por errar.\n5. **Feche com o simulado**: treine o formato cronometrado antes do dia."
                    },
                    {
                        "type": "text",
                        "value": "## 6. Resumo da aula\n\n- Seis arquétipos: topo, plano ruim, regressão, blocking, sem samples, ruído.\n- Formato: 120 min, 60 questões, 50 pontuadas, 10 pré-teste, branco conta erro.\n- Domínios mapeados: fundamentos 1 a 3, setup 4, análise 5, alertas 6, troubleshooting 7.\n- Fora de escopo: escrever SQL, engine específico, nuvem, provisionar.\n- Estratégia: camada no enunciado, arquétipo na memória, ritmo e nenhuma em branco."
                    }
                ],
                "questions": [
                    {
                        "statement": "Qual é o formato do exame DBM Fundamentals?",
                        "difficulty": "facil",
                        "explanation": "Resolução: são 120 minutos de seat time, 60 questões de múltipla escolha, das quais 50 pontuadas e 10 pré-teste não identificadas. As demais opções trocam tempo, total ou contagem.",
                        "options": [
                            {
                                "text": "120 minutos, 60 questões, 50 pontuadas",
                                "isCorrect": true
                            },
                            {
                                "text": "90 minutos, 50 questões, todas pontuadas",
                                "isCorrect": false
                            },
                            {
                                "text": "120 minutos, 75 questões, 10 pré-teste",
                                "isCorrect": false
                            },
                            {
                                "text": "150 minutos, 60 questões, 40 pontuadas",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Arquétipo de prova: depois do setup, as métricas do servidor chegam mas nenhum sample de query é capturado. O que revisar primeiro?",
                        "difficulty": "facil",
                        "explanation": "Resolução: queries ausentes com servidor visível é sintoma de setup: revisar permissões do usuário e a configuração da coleta no Agent. Plano, threshold e sazonalidade pressupõem dados que nem chegaram.",
                        "options": [
                            {
                                "text": "Permissões e configuração da coleta",
                                "isCorrect": true
                            },
                            {
                                "text": "O plano de execução da query do topo",
                                "isCorrect": false
                            },
                            {
                                "text": "O threshold do monitor de latência do banco",
                                "isCorrect": false
                            },
                            {
                                "text": "A sazonalidade da workload do banco",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Um monitor de latência dispara toda madrugada, sempre na janela do batch. Qual resposta está alinhada ao arquétipo do ruído?",
                        "difficulty": "medio",
                        "explanation": "Resolução: disparo recorrente no mesmo horário é sazonalidade conhecida: trate com monitor de anomalia ou janela, mantendo o alerta útil. Subir threshold às cegas ou trocar a métrica só esconde o comportamento.",
                        "options": [
                            {
                                "text": "Tratar a sazonalidade, com anomaly ou janela",
                                "isCorrect": true
                            },
                            {
                                "text": "Subir o threshold até o alerta parar de vez",
                                "isCorrect": false
                            },
                            {
                                "text": "Desligar o monitor fora do horário comercial",
                                "isCorrect": false
                            },
                            {
                                "text": "Trocar a métrica de latência por CPU do host",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Latência, carga e blocking, causa raiz com dados do DBM, regressões e Recommendations pertencem a qual domínio da prova?",
                        "difficulty": "medio",
                        "explanation": "Resolução: é o domínio Database Troubleshooting and Optimization, o da detecção dos vilões, do método de causa raiz, das regressões e das recomendações. Análise e visualização são domínios vizinhos.",
                        "options": [
                            {
                                "text": "Database Troubleshooting and Optimization",
                                "isCorrect": true
                            },
                            {
                                "text": "Metrics, Performance, and Query Analysis",
                                "isCorrect": false
                            },
                            {
                                "text": "Dashboards, Alerts, and Visualization",
                                "isCorrect": false
                            },
                            {
                                "text": "Datadog Database Monitoring Fundamentals",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Cenário: o p95 do endpoint sobe, o trace mostra a span de banco gorda, o lock time está alto no engine e a query do topo é vítima de espera. Qual sequência resolve?",
                        "difficulty": "dificil",
                        "explanation": "Resolução: com espera dominante, resolver é achar o algoz nos waits e confirmar no sample de quem segura o lock. Índice na vítima, reinício e escala não atacam a causa do bloqueio.",
                        "options": [
                            {
                                "text": "Achar o algoz nos waits e confirmar no sample",
                                "isCorrect": true
                            },
                            {
                                "text": "Criar índice na vítima e validar o p95 do endpoint",
                                "isCorrect": false
                            },
                            {
                                "text": "Reiniciar o banco e zerar os planos cache do engine",
                                "isCorrect": false
                            },
                            {
                                "text": "Escalar o banco de dados e aguardar o dado baixar",
                                "isCorrect": false
                            }
                        ]
                    }
                ]
            },
            {
                "titulo": "Fechamento",
                "blocks": [
                    {
                        "type": "text",
                        "value": "# Fechamento\n\nÚltima aula da trilha Datadog Database Monitoring Fundamentals. Ela recapitula a linha percorrida, desenha o profissional que a certificação descreve e aponta as continuidades que a plataforma oferece, sem cravar o próximo passo: essa escolha é de quem estudou."
                    },
                    {
                        "type": "quote",
                        "value": "O fechamento é **neutro de propósito**: a trilha não define roadmap nem empurra continuidade. O que ficou firmado aqui são os fundamentos do DBM; o que vem depois depende do que cada um precisa operar."
                    },
                    {
                        "type": "text",
                        "value": "## 1. A linha da trilha\n\nA trilha foi contada como uma investigação que se amplia:\n\n1. **Por que monitorar o banco** (M1): o sintoma nasce na aplicação, a causa mora nas queries; produto, engines e a conta da integração padrão contra o DBM.\n2. **Telemetria** (M2): métricas do sistema, Query Metrics e Query Samples, explain plans e a janela de retenção de cada dado.\n3. **Normalização** (M3): literais viram `?`, execuções da mesma lógica se agrupam, obfuscação protege valores sensíveis.\n4. **Setup** (M4): o Agent com o check de banco, permissões de leitura, validação de coleta e tagging.\n5. **Correlação e análise** (M5): o sample carregando o trace_id, recursos e workload, o impacto do banco na aplicação.\n6. **Dashboards e alertas** (M6): saúde visível, monitores úteis e o combate ao ruído.\n7. **Troubleshooting** (M7): vilões, causa raiz, regressões e Recommendations.\n\nCada módulo depende do anterior: sem normalização não se lê Query Metrics; sem setup não há dado; sem telemetria não há diagnóstico."
                    },
                    {
                        "type": "table",
                        "value": "[[\"Módulo\",\"O que firmou\"],[\"1\",\"o problema, o produto e o escopo da prova\"],[\"2\",\"a telemetria: métricas, Query Metrics e Samples\"],[\"3\",\"normalização e obfuscação de queries\"],[\"4\",\"setup, permissões e verificação da coleta\"],[\"5\",\"correlação com traces e análise de performance\"],[\"6\",\"dashboards, monitores e alertas sem ruído\"],[\"7\",\"vilões, causa raiz, regressões e Recommendations\"]]"
                    },
                    {
                        "type": "text",
                        "value": "## 2. O profissional certificado\n\nA certificação descreve quem **opera o DBM**, não quem faz pesquisa de banco: DBA que adicionou a camada de queries ao dia a dia, SRE e DevOps que respondem por incidentes que atravessam a aplicação e chegam ao banco.\n\nNa prática, esse profissional configura o check no Agent, valida coleta e tagging, lê Query Metrics e samples, interpreta explain plans, investiga latência, carga e blocking até a causa raiz, monta dashboards e monitores que não gritam à toa e avalia Recommendations com o time. A experiência recomendada do guia, 6+ meses de plataforma e 6+ meses com DBM, espelha esse repertório de operação."
                    },
                    {
                        "type": "text",
                        "value": "## 3. O que você já sabe fazer\n\nFechada a trilha, a lista de habilidades construídas:\n\n- Distinguir a integração padrão do DBM e escolher a fonte certa para cada pergunta.\n- Ler uma query normalizada e explicar o que a obfuscação protege.\n- Configurar o Agent, conferir permissões e validar a coleta com tagging.\n- Correlacionar sample e trace para ligar query, endpoint e request.\n- Diagnosticar latência, carga e blocking com o dado de cada camada.\n- Investigar regressões no tempo e consumir Recommendations com impacto estimado.\n- Montar visualização e alerta que respeitem a sazonalidade do workload."
                    },
                    {
                        "type": "text",
                        "value": "## 4. Continuidades na plataforma\n\nA plataforma reúne caminhos que conversam com o que foi estudado aqui, para quem escolher seguir:\n\n- **Datadog Fundamentals**: a base da plataforma inteira, que contextualiza hosts, métricas e a navegação comum a todos os produtos.\n- **APM e distributed tracing**: o par da correlação; entender traces por dentro enriquece a leitura do lado do DBM.\n- **O simulado desta prova**: treino do formato real, com questões dos cinco domínios e correção para calibrar o que revisar.\n\nA ordem depende da necessidade de cada um; as continuidades existem para escolher, não para cumprir."
                    },
                    {
                        "type": "quote",
                        "value": "Fecho honesto: a trilha termina aqui e o essencial ficou firmado. O próximo passo, se houver um, é decisão de quem agora entende o território."
                    },
                    {
                        "type": "text",
                        "value": "## 5. Resumo da aula\n\n- A linha da trilha: problema, telemetria, normalização, setup, correlação, alertas e troubleshooting.\n- O certificado descreve quem opera o DBM: DBA, SRE e DevOps de incidente ponta a ponta.\n- Continuidades disponíveis: Fundamentals, APM e o simulado desta prova.\n- Escolha de continuidade é livre: a trilha não crava roadmap nem próxima parada."
                    }
                ],
                "questions": [
                    {
                        "statement": "Quais temas o módulo 7, e o domínio que ele cobre, reúnem?",
                        "difficulty": "facil",
                        "explanation": "Resolução: o módulo 7 fecha o domínio de troubleshooting com os vilões de latência, carga e blocking, o método de causa raiz, as regressões e as Recommendations. Normalização é do módulo 3 e setup do 4.",
                        "options": [
                            {
                                "text": "Vilões, causa raiz, regressões e Recommendations",
                                "isCorrect": true
                            },
                            {
                                "text": "Normalização, obfuscação e retenção de queries",
                                "isCorrect": false
                            },
                            {
                                "text": "Permissões, conectividade e verificação de coleta",
                                "isCorrect": false
                            },
                            {
                                "text": "Dashboards, visualizações e alertas ruidosos",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Quem é o profissional que a certificação do DBM descreve?",
                        "difficulty": "facil",
                        "explanation": "Resolução: o perfil é operacional: DBA, SRE ou DevOps que configura, valida e investiga com o DBM no dia a dia. Escrever SQL de tuning e provisionar banco estão fora do escopo do exame.",
                        "options": [
                            {
                                "text": "DBA, SRE ou DevOps que opera o DBM",
                                "isCorrect": true
                            },
                            {
                                "text": "Desenvolvedor que escreve SQL de otimização",
                                "isCorrect": false
                            },
                            {
                                "text": "Arquiteto que provisiona bancos na nuvem",
                                "isCorrect": false
                            },
                            {
                                "text": "Analista que cuida só de dashboards visuais",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Por que o APM aparece como continuidade natural de quem fechou esta trilha?",
                        "difficulty": "medio",
                        "explanation": "Resolução: porque a correlação do DBM liga a query ao trace: entender APM por dentro enriquece a leitura do lado do banco. APM não substitui o DBM nem cuida de métricas do host do banco.",
                        "options": [
                            {
                                "text": "Porque a correlação liga query e trace",
                                "isCorrect": true
                            },
                            {
                                "text": "Porque o APM substitui o DBM na operação",
                                "isCorrect": false
                            },
                            {
                                "text": "Porque ensina a escrever SQL mais rápido",
                                "isCorrect": false
                            },
                            {
                                "text": "Porque provê as métricas do host do banco",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Qual ordem descreve a linha narrativa desta trilha?",
                        "difficulty": "medio",
                        "explanation": "Resolução: a trilha vai do problema (por que monitorar banco) para a telemetria, o setup, a análise, os alertas e o troubleshooting. As outras ordens invertem dependências, como alertas antes de existir dado.",
                        "options": [
                            {
                                "text": "Problema, telemetria, setup, análise, alertas",
                                "isCorrect": true
                            },
                            {
                                "text": "Alertas, análise, setup, telemetria e problema",
                                "isCorrect": false
                            },
                            {
                                "text": "Setup, problema, alertas, telemetria e análise",
                                "isCorrect": false
                            },
                            {
                                "text": "Análise, telemetria, problema, alertas e setup",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Cenário final: um alerta de latência dispara, a investigação passa pelas métricas do servidor, pelas Query Metrics e por um sample com plano ruim, e termina com índice aplicado pelo time e dado de volta ao baseline. O que o ciclo inteiro demonstra?",
                        "difficulty": "dificil",
                        "explanation": "Resolução: cada camada recebeu o dado certo no momento certo, do sintoma à confirmação e à validação pós-mudança. Isso é diagnóstico por evidência, não sorte, intuição ou dispensa da camada de queries.",
                        "options": [
                            {
                                "text": "Diagnóstico com dado certo em cada camada",
                                "isCorrect": true
                            },
                            {
                                "text": "Sorte de achar a query certa na primeira tentativa",
                                "isCorrect": false
                            },
                            {
                                "text": "Otimização guiada por intuição do time sênior",
                                "isCorrect": false
                            },
                            {
                                "text": "Monitoramento que dispensa a camada de queries",
                                "isCorrect": false
                            }
                        ]
                    }
                ]
            }
        ]
    }
];
;

async function seed() {
    let [trilha] = await db.select().from(trails).where(eq(trails.name, NOME));
    if (!trilha) {
        [trilha] = await db
            .insert(trails)
            .values({ name: NOME, trailLevel: LEVEL, description: DESCRICAO })
            .returning();
        console.log("Trilha criada: " + NOME);
    } else {
        console.log("Trilha " + NOME + " ja existente.");
    }
    const existentes = await db.select().from(lessons).where(eq(lessons.trailId, trilha.id));
    if (existentes.length > 0) {
        console.log("Trilha " + NOME + " ja tem " + existentes.length + " aulas. Nada a fazer.");
        return;
    }

    let totalAulas = 0;
    let totalQuestoes = 0;
    for (let mi = 0; mi < MODULOS.length; mi++) {
        const m = MODULOS[mi];
        const [mod] = await db
            .insert(modules)
            .values({ trailId: trilha.id, title: m.titulo, position: mi + 1 })
            .returning();
        for (let li = 0; li < m.aulas.length; li++) {
            const a = m.aulas[li];
            const [lesson] = await db
                .insert(lessons)
                .values({
                    trailId: trilha.id,
                    moduleId: mod.id,
                    title: a.titulo,
                    content: null,
                    contentBlocks: a.blocks,
                    position: li + 1,
                    published: true,
                })
                .returning();
            for (let qi = 0; qi < a.questions.length; qi++) {
                const q = a.questions[qi];
                const [questao] = await db
                    .insert(questions)
                    .values({
                        lessonId: lesson.id,
                        statement: q.statement,
                        difficulty: q.difficulty,
                        explanation: q.explanation,
                        position: qi + 1,
                    })
                    .returning();
                await db.insert(questionOptions).values(
                    q.options.map((o, k) => ({
                        questionId: questao.id,
                        text: o.text,
                        isCorrect: o.isCorrect,
                        position: k + 1,
                    })),
                );
            }
            totalAulas++;
            totalQuestoes += a.questions.length;
        }
    }
    console.log("Seed concluido: " + MODULOS.length + " modulos, " + totalAulas + " aulas, " + totalQuestoes + " questoes.");
}

seed()
    .then(() => process.exit(0))
    .catch((e) => {
        console.error("Falha no seed:", e);
        process.exit(1);
    });
