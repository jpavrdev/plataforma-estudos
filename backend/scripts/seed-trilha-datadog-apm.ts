// Seed da trilha Datadog APM & Distributed Tracing Fundamentals. Idempotente e nao destrutivo: se a trilha ja tiver
// aulas, nao faz nada. Conteudo autorado no pipeline da campanha AWS 2026-12
// (modulos em ~/.cache/trilhas-tec, QC estrutural e de equilibrio aplicados).
//
// Rodar em prod: docker compose -f docker-compose.prod.yml exec -T backend node scripts/seed-trilha-datadog-apm.ts
import { db } from "../db.ts";
import { trails, modules, lessons, questions, questionOptions } from "../schema.ts";
import { eq } from "drizzle-orm";

const NOME = "Datadog APM & Distributed Tracing Fundamentals";
const LEVEL: "iniciante" | "intermediario" | "avancado" = "intermediario";
const DESCRICAO = "Trilha para a certificação Datadog APM & Distributed Tracing Fundamentals: o vocabulário de trace e span com propagação de contexto distribuído, instrumentação automática, manual e dinâmica com ddtrace, arquitetura do Agent, sampling contra retenção, unified service tagging e OpenTelemetry, descoberta com Services, Service Catalog, busca de traces, Live e Retained Search, trace metrics e Span Summary, Continuous Profiler, deployment tracking, error tracking, monitores e SLOs. Alinhada às quatro áreas oficiais do exame.";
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
        "titulo": "Módulo 1 - Fundamentos de APM",
        "aulas": [
            {
                "titulo": "Por que APM existe",
                "blocks": [
                    {
                        "type": "text",
                        "value": "# Por que APM existe\n\nO guia oficial da prova APM & Distributed Tracing Fundamentals começa pelo começo de novo: o racional do APM. Antes de instrumentar qualquer coisa, esta aula firma o problema que o APM resolve e por que ele virou indispensável quando os sistemas ficaram distribuídos."
                    },
                    {
                        "type": "quote",
                        "value": "A prova cobra o **porquê do APM**: monitorar a performance da APLICAÇÃO (latência, taxa de erro, throughput) ponta a ponta, coisa que métrica de infraestrutura não vê. E o que mudou com a distribuição: a requisição atravessa N serviços."
                    },
                    {
                        "type": "text",
                        "value": "## 1. O que APM monitora\n\n**APM** (Application Performance Monitoring) observa a saúde da aplicação do ponto de vista de quem usa: quanto tempo a requisição levou, quantas falharam, quantas por segundo passaram. As três métricas canônicas:\n\n- **Latência**: quanto tempo a requisição levou (média, percentis p95, p99).\n- **Taxa de erro**: fração das requisições que falhou.\n- **Throughput**: quantas requisições por segundo atravessou.\n\nMétrica de infraestrutura (CPU, memória) diz o estado da MÁQUINA; APM diz o estado da EXPERIÊNCIA. As duas juntas explicam: CPU alta E latência alta no mesmo serviço conta uma história que nenhuma das duas conta sozinha."
                    },
                    {
                        "type": "table",
                        "value": "[[\"Pergunta\",\"Quem responde\",\"Exemplo\"],[\"A máquina está saudável?\",\"Métrica de infra\",\"CPU 40%, memória ok\"],[\"O usuário espera quanto?\",\"APM\",\"p95 do checkout em 2,3s\"],[\"Quantos pedidos falham?\",\"APM\",\"1,2% de erro no pagamento\"],[\"Onde o tempo foi gasto?\",\"APM com traces\",\"a span do banco levou 800ms\"]]"
                    },
                    {
                        "type": "text",
                        "value": "## 2. O que a distribuição mudou\n\nNo monolito, investigar lentidão era olhar UM processo: o profiler apontava a função lenta. Com a requisição atravessando dezenas de serviços (gateway, autenticação, catálogo, pagamento, fila), três problemas novos apareceram:\n\n1. **A latência é a soma de pedaços espalhados**: 200ms aqui, 300ms ali; ninguém vê o total de nenhum lugar.\n2. **O erro acontece longe de onde começou**: o gateway devolve 500, mas quem falhou foi o serviço três andares abaixo.\n3. **Cada serviço tem seu próprio log**: reconstruir a ordem dos eventos entre eles, na mão, é impossível.\n\nO distributed tracing nasceu pra isso: **seguir a requisição inteira**, serviço a serviço, com o tempo gasto em cada trecho."
                    },
                    {
                        "type": "quote",
                        "value": "Pegadinha clássica: APM não é monitoramento de infraestrutura nem só de logs. Se a questão fala de seguir a requisição entre serviços com o tempo de cada trecho, é tracing. Se fala de número agregado de CPU, é infraestrutura."
                    },
                    {
                        "type": "text",
                        "value": "## 3. O fluxo de um incidente com APM\n\nO ciclo que a prática consagra:\n\n1. **O alerta dispara**: monitor de APM vê latência acima do limite.\n2. **O service screen aponta o culpado**: qual serviço está lento ou errando agora.\n3. **O trace mostra o porquê**: abre-se um trace lento e se vê a span que comeu o tempo.\n4. **A correlação confirma**: logs daquele serviço naquele minuto, métrica da dependência (banco, fila).\n\nÉ o mesmo trio da observabilidade da trilha Datadog Fundamentals, com o trace como protagonista. A prova de APM cobre exatamente esse fluxo: das features de descoberta ao troubleshooting."
                    },
                    {
                        "type": "text",
                        "value": "## 4. O custo de não ter APM\n\nO racional se fecha com a conta do outro lado: sem APM, incidente em sistema distribuído vira caça às cegas entre times (quem mexeu? qual serviço?), MTTR sobe, e regressão de performance só aparece quando o cliente reclama. O APM encurta o caminho do sintoma à causa, e o deployment tracking (módulo 5) ainda mostra qual versão introduziu o problema."
                    },
                    {
                        "type": "text",
                        "value": "## 5. Resumo da aula\n\n- APM monitora a experiência: latência, taxa de erro e throughput.\n- Distribuição espalhou o tempo e o erro por N serviços; tracing junta de novo.\n- Fluxo do incidente: alerta, service screen, trace, correlação.\n- Sem APM, MTTR alto e regressão invisível até o cliente."
                    }
                ],
                "questions": [
                    {
                        "statement": "O p95 do checkout subiu para 3 segundos e o time precisa saber qual dos sete serviços do caminho está demorando. Qual ferramenta responde isso por design?",
                        "difficulty": "facil",
                        "explanation": "O trace percorre a requisição inteira e marca a duração de cada span, apontando o serviço lento. Métrica de infra mostra máquina e log registra evento, nenhum dos dois soma o caminho.",
                        "options": [
                            {
                                "text": "Distributed tracing com APM",
                                "isCorrect": true
                            },
                            {
                                "text": "Métrica de CPU dos hosts",
                                "isCorrect": false
                            },
                            {
                                "text": "Log do gateway em texto plano",
                                "isCorrect": false
                            },
                            {
                                "text": "Backup do banco de dados",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Quais são as três medidas canônicas de APM que a prova espera?",
                        "difficulty": "facil",
                        "explanation": "Latência (quanto tempo), taxa de erro (quantos falharam) e throughput (quantos por segundo) formam o trio clássico do APM. CPU e disco são de infraestrutura.",
                        "options": [
                            {
                                "text": "Latência, taxa de erro e throughput",
                                "isCorrect": true
                            },
                            {
                                "text": "CPU, memória e disco do host monitorado",
                                "isCorrect": false
                            },
                            {
                                "text": "IOPS, banda e pacotes de rede da máquina",
                                "isCorrect": false
                            },
                            {
                                "text": "Uptime, logs e alertas do processo em execução",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Por que a latência total de uma requisição distribuída é difícil de enxergar sem tracing?",
                        "difficulty": "medio",
                        "explanation": "O tempo se soma em pedaços espalhados por N serviços, e nenhum deles vê o total; o trace costura os pedaços numa linha só. O erro pode nascer longe de onde aparece, mas a pergunta é sobre tempo.",
                        "options": [
                            {
                                "text": "Porque o tempo se soma em pedaços espalhados por vários serviços",
                                "isCorrect": true
                            },
                            {
                                "text": "Porque cada serviço grava seu log com fuso e formato diferentes",
                                "isCorrect": false
                            },
                            {
                                "text": "Porque o DNS interno resolve devagar nos saltos entre serviços",
                                "isCorrect": false
                            },
                            {
                                "text": "Porque o gateway não expõe métricas do tempo gasto nos demais",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Um incidente em produção com APM segue normalmente qual sequência?",
                        "difficulty": "medio",
                        "explanation": "Resolução: o monitor dispara com o sintoma agregado, o service screen aponta o serviço, o trace mostra a span lenta e a correlação com logs e métricas confirma a causa. Nada de backup ou ticket no caminho canônico.",
                        "options": [
                            {
                                "text": "Alerta, service screen, trace e correlação",
                                "isCorrect": true
                            },
                            {
                                "text": "Backup, restore e teste em ambiente separado",
                                "isCorrect": false
                            },
                            {
                                "text": "Reinício dos serviços um a um até o erro passar",
                                "isCorrect": false
                            },
                            {
                                "text": "Ticket, espera do time e escalonamento ao gestor",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Cenário: o gateway devolve 500 mas o problema nasceu num serviço três níveis abaixo, e cada time só vê os próprios logs. Qual capacidade do APM encurta essa investigação?",
                        "difficulty": "dificil",
                        "explanation": "O trace liga as spans dos serviços envolvidos numa mesma requisição, mostrando onde a falha nasceu de verdade. Métrica agregada diria quanto, não onde, e log isolado não cruza fronteiras de serviço.",
                        "options": [
                            {
                                "text": "O trace que atravessa os serviços com trace_id comum",
                                "isCorrect": true
                            },
                            {
                                "text": "A média de CPU do cluster na janela do incidente",
                                "isCorrect": false
                            },
                            {
                                "text": "O log do gateway compactado, sem o contexto do erro",
                                "isCorrect": false
                            },
                            {
                                "text": "O gráfico de vendas do dia com granularidade por hora",
                                "isCorrect": false
                            }
                        ]
                    }
                ]
            },
            {
                "titulo": "A abordagem Datadog",
                "blocks": [
                    {
                        "type": "text",
                        "value": "# A abordagem Datadog\n\nSegundo tópico do domínio APM Fundamentals no guia: como o Datadog encara APM. Esta aula apresenta as peças da suíte e a filosofia de instrumentação automática que difere o produto dos concorrentes."
                    },
                    {
                        "type": "quote",
                        "value": "O essencial da abordagem: **tracer na aplicação, Agent no host, plataforma na nuvem**, com instrumentação automática primeiro e correlação nativa com logs, métricas e profiles pelo mesmo conjunto de tags (env, service, version)."
                    },
                    {
                        "type": "text",
                        "value": "## 1. As três peças\n\n1. **Biblioteca de tracing (tracer)**: vive DENTRO da aplicação (ddtrace, dd-trace...); cria as spans, injeta os headers de contexto entre serviços e envia pro Agent.\n2. **Datadog Agent**: recebe os traces na porta 8126 e encaminha; é o mesmo Agent das métricas e logs, uma só instalação por host.\n3. **Plataforma**: indexa os traces, computa trace metrics, mostra services, busca e perfis.\n\nA separação importa em prova: tracer é da aplicação, Agent é da infraestrutura, e nada de tracer falando direto com a nuvem."
                    },
                    {
                        "type": "table",
                        "value": "[[\"Peça\",\"Onde roda\",\"O que faz\"],[\"Tracer (ddtrace)\",\"no processo da aplicação\",\"cria spans e propaga contexto\"],[\"Agent\",\"no host ou sidecar\",\"recebe traces na 8126 e encaminha\"],[\"Plataforma Datadog\",\"na nuvem\",\"indexa, computa métricas e visualiza\"]]"
                    },
                    {
                        "type": "text",
                        "value": "## 2. Instrumentação automática como padrão\n\nA filosofia Datadog: **instrumentação automática antes de manual**. O tracer reconhece frameworks conhecidos (Flask, Django, Express, Spring...) e gera spans sem tocar no código: um comando (`ddtrace-run python app.py`), um env var, e a aplicação já produz traces completos.\n\nInstrumentação manual entra depois, pontualmente, pra trecho de negócio que o framework não conhece. É o inverso de ferramentas antigas onde cada span era construção manual."
                    },
                    {
                        "type": "quote",
                        "value": "\"Um comando e já está instrumentado\" é a resposta de prova pra como começar com Datadog APM: automática primeiro, manual só onde falta."
                    },
                    {
                        "type": "text",
                        "value": "## 3. Trace metrics como subproduto\n\nDe todo o tráfego ingerido, a plataforma computa automaticamente **trace metrics**: latência e erro agregados por serviço. Ganho prático: dashboard e monitor de APM consomem métricas comuns (com anomaly e SLO) sem ninguém configurar instrumentação extra. O trace alimenta a métrica, que alimenta o alerta."
                    },
                    {
                        "type": "text",
                        "value": "## 4. Correlação nativa entre pilares\n\nComo a abordagem amarra tudo com as MESMAS tags (env, service, version via unified service tagging):\n\n- Do **trace lento**, pulo pros **logs** do serviço naquele minuto (trace_id injetado no log pela biblioteca).\n- Da **métrica** de latência com pico, pulo nos traces do intervalo.\n- Dos **profiles**, vejo a função que gastou CPU naquele serviço.\n\nEssa é a resposta Datadog pro problema da ferramenta isolada: uma plataforma, um conjunto de tags, saltos prontos entre pilares."
                    },
                    {
                        "type": "text",
                        "value": "## 5. O que a suíte entrega\n\nO mapa de features que a prova percorre nos domínios seguintes: **Services** (tela de saúde por serviço), busca de traces (sintaxe, Live contra Retained), **profiles** (Continuous Profiler), **Deployment Tracking** (performance por versão), **Error Tracking** (erros agrupados com issues), **Span Summary**, **Service Catalog** (inventário com metadata), monitores e SLOs. Cada uma ganha aula ou módulo próprio."
                    },
                    {
                        "type": "text",
                        "value": "## 6. Resumo da aula\n\n- Tracer na aplicação, Agent no host (8126), plataforma na nuvem.\n- Instrumentação automática como padrão; manual só o que falta.\n- Trace metrics nascem dos traces e alimentam dashboards e monitores.\n- Unified service tagging amarra traces, logs, métricas e profiles."
                    }
                ],
                "questions": [
                    {
                        "statement": "Na arquitetura do Datadog APM, onde roda a biblioteca de tracing?",
                        "difficulty": "facil",
                        "explanation": "O tracer vive no processo da aplicação (como ddtrace em Python); o Agent fica no host recebendo na 8126 e a plataforma na nuvem. Tracer no host ou na nuvem não existe.",
                        "options": [
                            {
                                "text": "Dentro do processo da aplicação",
                                "isCorrect": true
                            },
                            {
                                "text": "No Agent do host, fora do processo",
                                "isCorrect": false
                            },
                            {
                                "text": "Na plataforma na nuvem do provedor",
                                "isCorrect": false
                            },
                            {
                                "text": "No balanceador de carga da frente",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Qual é a porta TCP que o Agent usa para receber traces das bibliotecas de tracing?",
                        "difficulty": "facil",
                        "explanation": "O APM do Agent escuta na 8126 TCP; 8125 é UDP do DogStatsD e 5002 é a GUI local do Agent.",
                        "options": [
                            {
                                "text": "8126 TCP",
                                "isCorrect": true
                            },
                            {
                                "text": "8125 UDP",
                                "isCorrect": false
                            },
                            {
                                "text": "5002 TCP",
                                "isCorrect": false
                            },
                            {
                                "text": "443 TCP",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Qual é a filosofia do Datadog APM sobre instrumentação, cobrada pela prova?",
                        "difficulty": "medio",
                        "explanation": "Automática primeiro (um comando instrumenta frameworks conhecidos), manual só nos trechos de negócio que faltam. O contrário seria recriar o trabalho em cada span.",
                        "options": [
                            {
                                "text": "Automática por padrão, manual só onde falta",
                                "isCorrect": true
                            },
                            {
                                "text": "Manual em tudo, com span por span no código",
                                "isCorrect": false
                            },
                            {
                                "text": "Nenhuma instrumentação além do Agent no host",
                                "isCorrect": false
                            },
                            {
                                "text": "Somente via OpenTelemetry com SDK próprio",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "O que são trace metrics na abordagem Datadog?",
                        "difficulty": "medio",
                        "explanation": "São métricas computadas automaticamente de todo o tráfego ingerido (latência e erro por serviço), prontas pra dashboards e monitores comuns sem instrumentação extra.",
                        "options": [
                            {
                                "text": "Métricas computadas de todo o tráfego ingerido",
                                "isCorrect": true
                            },
                            {
                                "text": "Métricas custom que o dev envia por DogStatsD",
                                "isCorrect": false
                            },
                            {
                                "text": "Logs estruturados de tracing enviados pelo tracer",
                                "isCorrect": false
                            },
                            {
                                "text": "Contadores internos do próprio Agent, sem o tracer",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Cenário: o time quer que do pico de latência no dashboard se chegue aos traces lentos daquele minuto e aos logs do serviço envolvido, sem redigitar nada. Qual peça da abordagem Datadog habilita isso?",
                        "difficulty": "dificil",
                        "explanation": "Unified service tagging (env, service, version iguais nos pilares) mais o trace_id injetado nos logs criam os saltos prontos entre métrica, trace e log. Sem tags unificadas, cada pilar é uma ilha.",
                        "options": [
                            {
                                "text": "Unified service tagging com env, service e version",
                                "isCorrect": true
                            },
                            {
                                "text": "Um dashboard por serviço, cada um em tela separada",
                                "isCorrect": false
                            },
                            {
                                "text": "Exportar tudo para planilha e cruzar manualmente",
                                "isCorrect": false
                            },
                            {
                                "text": "Reiniciar o Agent de cada serviço durante o pico",
                                "isCorrect": false
                            }
                        ]
                    }
                ]
            },
            {
                "titulo": "Trace, span e o vocabulário",
                "blocks": [
                    {
                        "type": "text",
                        "value": "# Trace, span e o vocabulário\n\nAntes de instrumentar, o vocabulário que a prova usa em quase toda questão: trace, span, parent e child, contexto distribuído e service/operation/resource. Sem isso, os enunciados ficam ilegíveis."
                    },
                    {
                        "type": "quote",
                        "value": "**Trace** é o caminho completo de uma requisição; **span** é cada trecho nomeado; spans se aninham (parent/child) e se casam pelo **trace_id** propagado entre serviços. Operation é o que aconteceu; resource é em que exatamente."
                    },
                    {
                        "type": "text",
                        "value": "## 1. O trace como linha do tempo\n\nUm trace é o registro de UMA requisição atravessando o sistema: começa no primeiro toque (gateway ou handler) e termina com a resposta. Visualmente, é uma linha do tempo de barras: cada barra é uma span, o comprimento é o tempo, o encaixe é a hierarquia."
                    },
                    {
                        "type": "text",
                        "value": "## 2. A span, a unidade de trabalho\n\nCada **span** tem:\n\n- **Nome / operation**: o que aconteceu (`web.request`, `db.query`, `redis.command`).\n- **Resource**: em que exatamente (`GET /checkout`, `SELECT pedido BY id`).\n- **Timestamp e duração**: quando começou e quanto durou.\n- **Tags/serviço**: service, env, version, error e afins.\n\nA span de banco dentro da span de handler dentro da span de gateway: **parent e child**. A hierarquia é o que faz o flame graph contar história."
                    },
                    {
                        "type": "table",
                        "value": "[[\"Termo\",\"O que é\",\"Exemplo\"],[\"Trace\",\"o caminho de uma requisição\",\"checkout req 9912\"],[\"Span\",\"um trecho nomeado\",\"db.query de 120ms\"],[\"Operation\",\"o tipo do que ocorreu\",\"web.request\"],[\"Resource\",\"o alvo específico\",\"GET /checkout\"]]"
                    },
                    {
                        "type": "text",
                        "value": "## 3. Contexto distribuído: como as spans se ligam\n\nQuando a requisição sai do gateway pro serviço de pagamento, algo precisa dizer \"somos do mesmo trace\". É o **contexto distribuído**: o tracer injeta headers HTTP (trace_id, parent_id) na chamada de saída e o tracer do outro lado lê e continua. Sem essa propagação, cada serviço geraria traces soltos e o caminho não existiria."
                    },
                    {
                        "type": "quote",
                        "value": "A pergunta clássica de prova: por que o trace aparece quebrado em dois? Falta de propagação de contexto entre dois serviços (o do meio não lê/injeta os headers). Não é sampling e não é retenção."
                    },
                    {
                        "type": "text",
                        "value": "## 4. Service e o nível agregado\n\nO **service** é o nome do componente que emite as spans (checkout-api, pagamento-svc). É a unidade das telas de APM: a lista de services, os dashboards por service, o deployment tracking por version DE service. Unified tagging (`DD_SERVICE`) garante que o nome bate com logs e métricas."
                    },
                    {
                        "type": "text",
                        "value": "## 5. Erros e a span marcada\n\nUma span pode carregar **error**: exception, stack, mensagem. É isso que alimenta Error Tracking (erros agrupados em issues) e a busca `status:error` entre traces. A marca pertence à span que falhou, mas o trace inteiro herda a visibilidade do problema."
                    },
                    {
                        "type": "text",
                        "value": "## 6. Resumo da aula\n\n- Trace = requisição inteira; span = trecho nomeado; hierarquia parent/child.\n- Operation é o tipo, resource é o alvo específico.\n- Contexto distribuído liga serviços pelo trace_id nos headers.\n- Service é a unidade agregada; error marca a span que falhou."
                    }
                ],
                "questions": [
                    {
                        "statement": "O que é uma span no vocabulário de tracing?",
                        "difficulty": "facil",
                        "explanation": "Span é a unidade de trabalho nomeada com timestamp e duração, que se aninha em parent/child dentro do trace. Trace é o caminho completo, não a unidade.",
                        "options": [
                            {
                                "text": "Uma unidade de trabalho nomeada dentro do trace",
                                "isCorrect": true
                            },
                            {
                                "text": "O caminho completo da requisição no sistema",
                                "isCorrect": false
                            },
                            {
                                "text": "Um log estruturado gerado pelo handler da rota",
                                "isCorrect": false
                            },
                            {
                                "text": "Uma métrica de CPU do processo da aplicação",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Qual a diferença entre operation e resource de uma span?",
                        "difficulty": "medio",
                        "explanation": "Operation é o tipo do que ocorreu (web.request); resource é o alvo específico (GET /checkout). Service é quem emite, não parte da distinção operation/resource.",
                        "options": [
                            {
                                "text": "Operation é o tipo; resource é o alvo específico",
                                "isCorrect": true
                            },
                            {
                                "text": "Operation é o alvo; resource é o serviço que emite",
                                "isCorrect": false
                            },
                            {
                                "text": "São sinônimos na documentação oficial do produto",
                                "isCorrect": false
                            },
                            {
                                "text": "Resource marca sempre a indicação de erro na span",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "O trace de uma requisição aparece quebrado em dois traces separados no Datadog. Qual é a causa clássica?",
                        "difficulty": "medio",
                        "explanation": "Sem a propagação do contexto (headers com trace_id) entre os dois serviços, cada um abre trace próprio. Sampling reduz volume de traces, não quebra um em dois.",
                        "options": [
                            {
                                "text": "O serviço do meio não propaga o contexto distribuído",
                                "isCorrect": true
                            },
                            {
                                "text": "O Agent em outra zona não recebe os traces do serviço",
                                "isCorrect": false
                            },
                            {
                                "text": "A retenção de traces configurada está curta demais",
                                "isCorrect": false
                            },
                            {
                                "text": "O DogStatsD bloqueado pela rede do host de aplicação",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "O que propagam os headers injetados pelo tracer entre serviços?",
                        "difficulty": "facil",
                        "explanation": "Os headers carregam trace_id e parent_id: a informação que liga as spans do outro serviço ao mesmo trace. Timestamps e métricas não viajam por header.",
                        "options": [
                            {
                                "text": "Trace_id e parent_id do contexto",
                                "isCorrect": true
                            },
                            {
                                "text": "Métricas agregadas do serviço",
                                "isCorrect": false
                            },
                            {
                                "text": "Credenciais da aplicação no header",
                                "isCorrect": false
                            },
                            {
                                "text": "A configuração do Agent do host",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Cenário: o time quer agrupar por tipo de trabalho (HTTP x banco) e por alvo exato (endpoint, query) pra achar o gargalo. Qual par de campos da span resolve?",
                        "difficulty": "dificil",
                        "explanation": "Operation agrupa o tipo (web.request contra db.query) e resource detalha o alvo (GET /checkout contra a query específica); juntos localizam onde o tempo foi. Service agrupa quem emitiu, não o que fez.",
                        "options": [
                            {
                                "text": "Operation e resource",
                                "isCorrect": true
                            },
                            {
                                "text": "Service e env",
                                "isCorrect": false
                            },
                            {
                                "text": "Trace_id e timestamp",
                                "isCorrect": false
                            },
                            {
                                "text": "Hostname e porta",
                                "isCorrect": false
                            }
                        ]
                    }
                ]
            },
            {
                "titulo": "Arquiteturas de tracing",
                "blocks": [
                    {
                        "type": "text",
                        "value": "# Arquiteturas de tracing\n\nO guia lista tracing architectures como tópico de APM Fundamentals: como o tracing se estrutura por linguagem, o que muda entre agent-based e agentless, e onde o OpenTelemetry entra no desenho."
                    },
                    {
                        "type": "quote",
                        "value": "A prova cobra a fronteira: **tracer-baseado** (biblioteca no processo, o desenho Datadog) contra **collector-intermediário** (OTel Collector na frente do backend), e as diferenças de linguagem que fazem a instrumentação automática ser rica em Python/Java e mais manual em outras."
                    },
                    {
                        "type": "text",
                        "value": "## 1. O desenho padrão: tracer e Agent\n\nA arquitetura Datadog clássica que as trilhas anteriores já mostraram: tracer no processo da aplicação enviando pro Agent local (8126), que encaminha pra nuvem. Vantagens: batch local (aplicação não bloqueia em rede), um ponto de configuração por host, e o mesmo Agent servindo métricas, logs e traces."
                    },
                    {
                        "type": "text",
                        "value": "## 2. O collector no meio do caminho\n\nVariação que a prova reconhece: um **collector intermediário** entre os tracers e o backend (o caso típico do OpenTelemetry Collector). Os tracers mandam pro collector, o collector exporta pro Datadog. Motivações reais: padronização multi-vendor, controle central de enrichment e routing, e ambientes onde só se aceita um egress.\n\nCusto: uma peça a mais pra operar, e features específicas do tracer Datadog (profiling, alguns recursos de tagging) precisam de configuração extra no caminho."
                    },
                    {
                        "type": "table",
                        "value": "[[\"Desenho\",\"Fluxo\",\"Ponto forte\"],[\"Tracer + Agent\",\"tracer -> Agent local -> nuvem\",\"simples, batch local\"],[\"Com collector\",\"tracer -> Collector -> nuvem\",\"padronização e roteamento central\"],[\"Agentless\",\"tracer -> nuvem direto\",\"sem infraestrutura, raro em produção\"]]"
                    },
                    {
                        "type": "text",
                        "value": "## 3. Diferenças por linguagem\n\nO guia chama de **language level differences**: a riqueza da instrumentação automática varia por ecossistema.\n\n- **Python/Java/Node/Go**: cobertura ampla de frameworks out-of-the-box (web, db, fila, cache); um comando instrumenta a aplicação inteira.\n- **Linguagens de menos biblioteca pronta**: mais instrumentação manual ou dynamic pra preencher.\n\nÉ por isso que a prova pergunta o método certo pela linguagem citada no enunciado."
                    },
                    {
                        "type": "quote",
                        "value": "Se o enunciado cita Python com Flask ou Java com Spring, a resposta esperada é automática (ddtrace-run, javaagent). Se cita trecho de negócio específico, manual."
                    },
                    {
                        "type": "text",
                        "value": "## 4. Onde o OpenTelemetry entra\n\nO OTel é o padrão aberto de instrumentation e protocolo. A arquitetura com OTel: SDK/coletor OTel nas aplicações, exporter Datadog no fim. O Datadog ingere OTLP nativamente; a doc chama isso de caminho community tracer. O tracer oficial (ddtrace) segue first-class com features completas. A prova pode pedir quando OTel faz sentido (padronização, vendor neutro) sem virar questão de religião."
                    },
                    {
                        "type": "text",
                        "value": "## 5. Resumo da aula\n\n- Padrão Datadog: tracer + Agent local (batch, um egress).\n- Collector intermediário (OTel) padroniza e roteia, com custo de operar mais uma peça.\n- Cobertura automática varia por linguagem: rica em Python/Java/Node/Go.\n- OTel é caminho suportado; ddtrace permanece o tracer first-class."
                    }
                ],
                "questions": [
                    {
                        "statement": "Numa arquitetura com OpenTelemetry Collector intermediário, qual é o fluxo dos traces?",
                        "difficulty": "medio",
                        "explanation": "Tracer -> Collector -> nuvem: o collector fica entre as aplicações e o Datadog, centralizando enrichment e roteamento. Tracer -> Agent local é o desenho padrão sem collector.",
                        "options": [
                            {
                                "text": "Tracer para Collector para nuvem",
                                "isCorrect": true
                            },
                            {
                                "text": "Tracer para nuvem direto",
                                "isCorrect": false
                            },
                            {
                                "text": "Agent para Collector para tracer",
                                "isCorrect": false
                            },
                            {
                                "text": "Nuvem para Collector para tracer",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Qual é a vantagem do desenho tracer + Agent local sobre o envio direto pra nuvem?",
                        "difficulty": "medio",
                        "explanation": "O Agent faz batch local: a aplicação não bloqueia por rede, e há um ponto único de configuração e egress por host. O envio direto expõe cada processo à rede.",
                        "options": [
                            {
                                "text": "Batch local e um único ponto de saída por host",
                                "isCorrect": true
                            },
                            {
                                "text": "Elimina a necessidade de tracer na aplicação",
                                "isCorrect": false
                            },
                            {
                                "text": "Cifra os dados da aplicação no disco do host",
                                "isCorrect": false
                            },
                            {
                                "text": "Troca as spans por métricas já agregadas na origem",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Por que a riqueza da instrumentação automática varia por linguagem no guia da prova?",
                        "difficulty": "medio",
                        "explanation": "A cobertura out-of-the-box depende das bibliotecas instrumentadas no ecossistema: Python, Java, Node e Go têm cobertura ampla; outras exigem manual ou dynamic.",
                        "options": [
                            {
                                "text": "Porque a cobertura de frameworks prontos varia por ecossistema",
                                "isCorrect": true
                            },
                            {
                                "text": "Porque a licença do tracer muda conforme a linguagem usada",
                                "isCorrect": false
                            },
                            {
                                "text": "Porque o Agent escuta em porta diferente para cada linguagem",
                                "isCorrect": false
                            },
                            {
                                "text": "Porque a nuvem cobra preço diferente para cada linguagem suportada",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "O que significa o Datadog ingerir OTLP nativamente?",
                        "difficulty": "dificil",
                        "explanation": "Significa que aplicações instrumentadas com SDKs OpenTelemetry podem enviar traces ao Datadog sem trocar de biblioteca, via exporter/collector; o ddtrace segue first-class com as features completas. Não significa abandonar o formato próprio nem trocar o Agent por OTel obrigatoriamente.",
                        "options": [
                            {
                                "text": "Traces de SDKs OpenTelemetry chegam sem trocar de biblioteca",
                                "isCorrect": true
                            },
                            {
                                "text": "O tracer ddtrace foi descontinuado em favor do OpenTelemetry",
                                "isCorrect": false
                            },
                            {
                                "text": "O Agent passou a aceitar somente o protocolo OTLP hoje",
                                "isCorrect": false
                            },
                            {
                                "text": "Somente traces de aplicações escritas em Java são aceitos",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Cenário: a empresa exige egress único e padronização neutra de vendor para os traces. Qual desenho atende?",
                        "difficulty": "dificil",
                        "explanation": "Collector intermediário (OTel Collector) centraliza a saída e mantém o tracing neutro até o export final, que pode apontar pro Datadog. Agentless aumenta pontos de saída e tracer direto não é neutro.",
                        "options": [
                            {
                                "text": "Collector intermediário com export pro Datadog",
                                "isCorrect": true
                            },
                            {
                                "text": "Cada aplicação enviando os traces direto pra nuvem",
                                "isCorrect": false
                            },
                            {
                                "text": "Um Agent por contêiner, sem batch e sem egress único",
                                "isCorrect": false
                            },
                            {
                                "text": "Desligar o tracing por completo no egress da rede",
                                "isCorrect": false
                            }
                        ]
                    }
                ]
            },
            {
                "titulo": "Retenção dos dados de APM",
                "blocks": [
                    {
                        "type": "text",
                        "value": "# Retenção dos dados de APM\n\nÚltimo tópico de APM Fundamentals: os períodos de retenção. A prova pergunta o que fica, por quanto, e o que acontece com os dados quando a janela expira."
                    },
                    {
                        "type": "quote",
                        "value": "A chave: **traces indexados** têm retenção configurável por índice; **trace metrics** vivem como métricas (bem mais tempo); **Live Search** cobre só a janela curta do agora. Três conceitos que a prova mistura em distrator."
                    },
                    {
                        "type": "text",
                        "value": "## 1. O que acontece com um trace depois de indexado\n\nO trace que passou da ingestão vira documento indexado e pesquisável no Retained Search. Esses documentos ficam num **índice de traces** com **período de retenção configurável**; expirado o período, o trace sai da busca.\n\nPonto de prova: a retenção dos traces é mais curta que a das métricas. Quem precisa de histórico longo de performance usa a peça seguinte."
                    },
                    {
                        "type": "text",
                        "value": "## 2. Trace metrics: a memória longa\n\nComo a plataforma computa **trace metrics** de cada trace ingerido, a série histórica de latência, erro e throughput por serviço sobrevive como MÉTRICA por muito além da retenção dos traces. É assim que dashboard de 3 meses e monitor de SLO funcionam mesmo com traces de poucos dias: a métrica lembra, o trace detalha."
                    },
                    {
                        "type": "table",
                        "value": "[[\"Dado\",\"Onde vive\",\"Janela típica\"],[\"Trace indexado\",\"índice de traces\",\"dias, configurável\"],[\"Trace metrics\",\"como métrica\",\"meses\"],[\"Live Search\",\"memória curta\",\"minutos\"],[\"Profiles\",\"armazenamento de profiles\",\"períodos próprios\"]]"
                    },
                    {
                        "type": "text",
                        "value": "## 3. Live Search e a janela do agora\n\nO **Live Search** mostra os traces chegando sem depender da indexação: janela de minutos, tudo que está fluindo. Passado esse momento, o trace consultável é o retido. É a mesma dupla que o módulo 4 aprofunda, e a retenção é o motivo da fronteira existir."
                    },
                    {
                        "type": "quote",
                        "value": "\"Sumiu da busca\" com poucos minutos: ou o sampling não deixou entrar (nunca foi indexado), ou a busca está errada. Retenção expirada em minutos não é retenção, é a fronteira do Live Search."
                    },
                    {
                        "type": "text",
                        "value": "## 4. Sampling e retenção: a dupla que decide\n\nAntecipando o módulo 3: **sampling** decide o que ENTRA (ingestão); **retenção** decide o que FICA e por quanto. A prova usa os dois como distratores mútuos: menos traces na busca pode ser sampling agressivo OU retenção curta. A diferença: sampling age antes, no volume ingerido; retenção depois, no tempo de vida."
                    },
                    {
                        "type": "text",
                        "value": "## 5. Resumo da aula\n\n- Traces indexados: retenção configurável, janela de dias.\n- Trace metrics: memória longa por serem métricas.\n- Live Search: janela curta do agora, sem indexação.\n- Sampling decide quem entra; retenção, quanto fica."
                    }
                ],
                "questions": [
                    {
                        "statement": "Por que dashboards de meses de latência por serviço continuam funcionando com traces retidos por poucos dias?",
                        "difficulty": "medio",
                        "explanation": "As trace metrics são computadas de cada trace no momento da ingestão e vivem como métricas com retenção longa; o trace indexado detalha pouco tempo, a métrica lembra muito.",
                        "options": [
                            {
                                "text": "Porque trace metrics retêm a série histórica como métricas",
                                "isCorrect": true
                            },
                            {
                                "text": "Porque os traces indexados nunca expiram na plataforma",
                                "isCorrect": false
                            },
                            {
                                "text": "Porque o Live Search guarda todo o histórico de traces",
                                "isCorrect": false
                            },
                            {
                                "text": "Porque o Agent arquiva os traces antigos em disco local",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Qual é a diferença entre sampling e retenção no APM?",
                        "difficulty": "medio",
                        "explanation": "Sampling decide o que entra na ingestão (antes); retenção decide quanto tempo o trace indexado fica pesquisável (depois). Um corta volume, o outro corta tempo de vida.",
                        "options": [
                            {
                                "text": "Sampling decide quem entra; retenção, quanto tempo fica",
                                "isCorrect": true
                            },
                            {
                                "text": "São o mesmo recurso com dois nomes para a mesma coisa",
                                "isCorrect": false
                            },
                            {
                                "text": "Retenção decide quem entra; sampling, o formato final",
                                "isCorrect": false
                            },
                            {
                                "text": "Sampling se aplica somente a logs e nunca aos traces",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "O que o Live Search mostra?",
                        "difficulty": "facil",
                        "explanation": "Live Search exibe os traces chegando em janela curta de minutos, sem depender da indexação. Retained é o histórico indexado.",
                        "options": [
                            {
                                "text": "Os traces chegando agora, sem indexação",
                                "isCorrect": true
                            },
                            {
                                "text": "Todos os traces retidos do último mês inteiro",
                                "isCorrect": false
                            },
                            {
                                "text": "Somente os traces que contêm erro marcado",
                                "isCorrect": false
                            },
                            {
                                "text": "Somente as métricas, sem nenhum trace",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Um trace que estava na busca sumiu depois de alguns dias. Qual é a explicação natural?",
                        "difficulty": "facil",
                        "explanation": "O período de retenção do índice de traces expirou; o documento indexado sai da busca. Sampling agiria antes: o trace nem teria aparecido.",
                        "options": [
                            {
                                "text": "O período de retenção configurado expirou",
                                "isCorrect": true
                            },
                            {
                                "text": "O sampling começou a valer depois do incidente",
                                "isCorrect": false
                            },
                            {
                                "text": "O Agent apagou os arquivos do disco local",
                                "isCorrect": false
                            },
                            {
                                "text": "O serviço parou de rodar naquele mesmo dia",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Cenário: o time quer investigação detalhada de 30 dias atrás E monitor de SLO de 12 meses, tudo de traces. Qual combinação atende como a prova espera?",
                        "difficulty": "dificil",
                        "explanation": "Trace metrics cobrem os 12 meses de SLO como métricas, e traces indexados com retenção estendida cobrem os 30 dias de detalhe. Live Search não olha passado, e sampling só reduziria o que existe.",
                        "options": [
                            {
                                "text": "Trace metrics para o SLO e traces indexados para o detalhe",
                                "isCorrect": true
                            },
                            {
                                "text": "Live Search com filtro de data de 30 dias para o histórico",
                                "isCorrect": false
                            },
                            {
                                "text": "Sampling em 100% com retenção de apenas um dia de traces",
                                "isCorrect": false
                            },
                            {
                                "text": "Somente os logs correlacionados por trace_id dos serviços",
                                "isCorrect": false
                            }
                        ]
                    }
                ]
            }
        ]
    },
    {
        "titulo": "Módulo 2 - Instrumentando a aplicação",
        "aulas": [
            {
                "titulo": "As bibliotecas de tracing",
                "blocks": [
                    {
                        "type": "text",
                        "value": "# As bibliotecas de tracing\n\nPrimeira aula do domínio Application Instrumentation: as bibliotecas oficiais de tracing, como se instalam, como o tracer encontra o Agent e até onde vai a compatibilidade com runtimes e frameworks. É a base prática de tudo que vem neste módulo."
                    },
                    {
                        "type": "quote",
                        "value": "A prova cobra o mapa das bibliotecas: **ddtrace** (Python), **dd-trace** (Node), dd-trace-java, dd-trace-go, a gem Ruby e o pacote NuGet do .NET. Decorar o par linguagem e pacote resolve questões diretas, e a conexão com o Agent é sempre via `DD_AGENT_HOST` e a porta **8126**."
                    },
                    {
                        "type": "text",
                        "value": "## 1. Uma biblioteca por linguagem\n\nCada linguagem suportada tem uma **biblioteca de tracing oficial** mantida pelo Datadog. O tracer não é um produto separado: é uma dependência comum da aplicação, que entra pelo mesmo gerenciador de pacotes de qualquer outra lib.\n\nO ponto que a prova testa desde já: o tracer é da aplicação, o Agent é da infraestrutura. A biblioteca cria as spans, propaga o contexto entre serviços e envia os traces prontos pro Agent mais próximo."
                    },
                    {
                        "type": "table",
                        "value": "[[\"Linguagem\",\"Biblioteca\",\"Como chega\"],[\"Python\",\"ddtrace\",\"pip install ddtrace\"],[\"Node.js\",\"dd-trace\",\"npm install dd-trace\"],[\"Java\",\"dd-trace-java\",\"jar do agente na JVM, Maven ou Gradle\"],[\"Go\",\"dd-trace-go\",\"módulo no go.mod do projeto\"],[\"Ruby\",\"ddtrace\",\"gem install ddtrace\"],[\".NET\",\"Datadog.Trace\",\"pacote NuGet da aplicação\"]]"
                    },
                    {
                        "type": "code",
                        "value": "```bash\n# Python\npip install ddtrace\n\n# Node.js\nnpm install dd-trace\n\n# Ruby\ngem install ddtrace\n\n# .NET\ndotnet add package Datadog.Trace\n```"
                    },
                    {
                        "type": "text",
                        "value": "## 2. O tracer vive no processo da aplicação\n\nVale repetir porque vira pegadinha: a biblioteca de tracing roda **dentro do processo da aplicação**. Ela intercepta as chamadas de framework quando os módulos são carregados, abre e fecha spans durante a execução e faz o envio em lote pro Agent.\n\nDuas consequências operacionais: a versão do tracer acompanha o deploy da aplicação (atualizar o Agent não atualiza o tracer), e o overhead de tracing mora no processo da aplicação, não no host do Agent."
                    },
                    {
                        "type": "text",
                        "value": "## 3. A conexão com o Agent\n\nO tracer procura o Agent em **localhost na porta 8126 TCP** por padrão, o que cobre o caso clássico de Agent no mesmo host. Quando a aplicação roda em contêiner ou o Agent está em outro lugar, as variáveis resolvem:\n\n- `DD_AGENT_HOST`: host ou IP do Agent (nome do serviço do Agent no Docker, endereço do node no Kubernetes).\n- `DD_TRACE_AGENT_PORT`: porta do trace-agent, 8126 por padrão.\n- `DD_TRACE_AGENT_URL`: endereço completo numa variável só, quando preferir.\n\nDo lado do Agent em contêiner, falta aceitar tráfego que não vem do localhost: `DD_APM_NON_LOCAL_TRAFFIC=true` no ambiente do Agent. Sem isso, o tracer manda e o Agent descarta."
                    },
                    {
                        "type": "code",
                        "value": "```yaml\nservices:\n  loja-api:\n    image: loja/api:2.4\n    environment:\n      DD_AGENT_HOST: datadog-agent\n      DD_SERVICE: loja-api\n      DD_ENV: producao\n      DD_VERSION: \"2.4\"\n  datadog-agent:\n    image: datadog/agent:7\n    environment:\n      DD_APM_NON_LOCAL_TRAFFIC: \"true\"\n```"
                    },
                    {
                        "type": "text",
                        "value": "## 4. Compatibilidade com runtimes e frameworks\n\nNem toda versão de runtime e nem todo framework tem instrumentação pronta. A doc oficial mantém, por linguagem, a página de **compatibilidade**: versões mínimas do runtime, frameworks web suportados, clientes de banco, fila e cache cobertos, e o que cada integração produz de spans e tags.\n\nA regra de prova: a instrumentação automática cobre o que a integração da biblioteca conhece, na versão suportada. A cobertura é ampla nos ecossistemas maiores (Python, Java, Node, Go) e mais enxuta nos demais. Fora da matriz, o caminho é manual ou dinâmico, assunto das próximas aulas."
                    },
                    {
                        "type": "quote",
                        "value": "Pegadinha clássica de porta: o tracer conversa com o Agent na **8126 TCP**; a 8125 é UDP do DogStatsD, das métricas custom. Se o enunciado mistura as duas, é distrator."
                    },
                    {
                        "type": "text",
                        "value": "## 5. Resumo da aula\n\n- Cada linguagem tem biblioteca oficial: ddtrace, dd-trace, dd-trace-java, dd-trace-go, gem Ruby, NuGet .NET.\n- O tracer roda no processo da aplicação e envia traces pro Agent em lote.\n- Padrão de conexão: localhost:8126; `DD_AGENT_HOST` muda o destino; contêiner pede `DD_APM_NON_LOCAL_TRAFFIC` no Agent.\n- Cobertura de frameworks varia por linguagem e versão: conferir a matriz de compatibilidade antes de prometer."
                    }
                ],
                "questions": [
                    {
                        "statement": "Qual pacote se instala, com pip, para adicionar a biblioteca de tracing do Datadog a uma aplicação Python?",
                        "difficulty": "facil",
                        "explanation": "O tracer oficial de Python é o pacote ddtrace, instalado com pip install ddtrace. Os demais nomes não existem como tracer oficial no ecossistema Python.",
                        "options": [
                            {
                                "text": "ddtrace",
                                "isCorrect": true
                            },
                            {
                                "text": "datadog-trace-py",
                                "isCorrect": false
                            },
                            {
                                "text": "dd-trace-python",
                                "isCorrect": false
                            },
                            {
                                "text": "python-datadog-apm",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Depois de instalada, em qual processo a biblioteca de tracing executa?",
                        "difficulty": "facil",
                        "explanation": "O tracer vive dentro do processo da aplicação, como dependência do código. O Agent é outro processo, da infraestrutura, que recebe os traces na 8126.",
                        "options": [
                            {
                                "text": "No processo da aplicação",
                                "isCorrect": true
                            },
                            {
                                "text": "No processo do Agent no host",
                                "isCorrect": false
                            },
                            {
                                "text": "Num contêiner dedicado de tracing",
                                "isCorrect": false
                            },
                            {
                                "text": "No navegador do usuário final",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "A aplicação roda num contêiner e o Datadog Agent em outro. Qual combinação faz o tracer alcançar o Agent e o Agent aceitar os traces?",
                        "difficulty": "medio",
                        "explanation": "O tracer aponta pro Agent com DD_AGENT_HOST e, do outro lado, o Agent em contêiner precisa de DD_APM_NON_LOCAL_TRAFFIC=true para aceitar tráfego que não vem do localhost. Porta 443 é saída do Agent, e URL do Agent não aponta pro tracer.",
                        "options": [
                            {
                                "text": "DD_AGENT_HOST no tracer e DD_APM_NON_LOCAL_TRAFFIC no Agent",
                                "isCorrect": true
                            },
                            {
                                "text": "DD_TRACE_AGENT_PORT no tracer e a porta 443 aberta no Agent",
                                "isCorrect": false
                            },
                            {
                                "text": "DD_SERVICE no tracer e DD_VERSION espelhada no Agent",
                                "isCorrect": false
                            },
                            {
                                "text": "DD_TRACE_AGENT_URL no Agent apontando pro contêiner do app",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Sem nenhum env var configurado, um tracer rodando no mesmo host do Agent envia os traces para onde?",
                        "difficulty": "medio",
                        "explanation": "O padrão do tracer é localhost na porta 8126 TCP, o listener do trace-agent. 8125 é UDP do DogStatsD, 4318 é OTLP HTTP e 443 é a saída do Agent pra nuvem.",
                        "options": [
                            {
                                "text": "localhost na porta 8126 TCP",
                                "isCorrect": true
                            },
                            {
                                "text": "localhost na porta 8125 UDP",
                                "isCorrect": false
                            },
                            {
                                "text": "localhost na porta 4318 HTTP",
                                "isCorrect": false
                            },
                            {
                                "text": "localhost na porta 443 TCP",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Cenário: o time avalia se a versão do runtime e o framework web que usam têm instrumentação automática pronta. O que a doc oficial orienta conferir antes de prometer cobertura?",
                        "difficulty": "dificil",
                        "explanation": "A cobertura por versão de runtime e framework está na página de compatibilidade de cada biblioteca de tracing. O changelog do Agent trata do Agent, o painel de Services só mostra o que já foi instrumentado e retenção não tem relação com cobertura.",
                        "options": [
                            {
                                "text": "A página de compatibilidade da biblioteca da linguagem",
                                "isCorrect": true
                            },
                            {
                                "text": "O changelog do Agent, que lista frameworks suportados",
                                "isCorrect": false
                            },
                            {
                                "text": "O painel de Services depois do primeiro deploy",
                                "isCorrect": false
                            },
                            {
                                "text": "A matriz de retenção dos índices de trace do org",
                                "isCorrect": false
                            }
                        ]
                    }
                ]
            },
            {
                "titulo": "Instrumentação automática",
                "blocks": [
                    {
                        "type": "text",
                        "value": "# Instrumentação automática\n\nO primeiro tipo de instrumentação cobrado pela prova: a automática. A promessa é ligar o tracing num sistema existente sem alterar uma linha de código da aplicação."
                    },
                    {
                        "type": "quote",
                        "value": "Decore a ativação por linguagem: `ddtrace-run` prefixando a subida em Python, `-javaagent` na inicialização da JVM, `require('dd-trace').init()` antes de tudo em Node. E o limite que a prova adora: **a automática cobre só o que a integração conhece**."
                    },
                    {
                        "type": "text",
                        "value": "## 1. O caminho sem tocar no código\n\nA instrumentação automática funciona porque o tracer **interpõe as bibliotecas conhecidas** no momento em que são carregadas: o framework web, o cliente de banco, a fila, o cache. A aplicação continua chamando o mesmo código de sempre; o tracer passa a observar cada chamada e a criar spans em volta.\n\nO efeito prático: um ajuste na forma de subir o processo e o serviço já produz traces com handler, query de banco e chamada de fila, com o contexto propagando entre serviços que usam tracers compatíveis."
                    },
                    {
                        "type": "code",
                        "value": "```bash\n# Python: o prefixo instrumenta a aplicacao inteira\nddtrace-run python app.py\n\n# Java: o agente entra como javaagent na subida da JVM\njava -javaagent:/opt/dd-java-agent.jar -jar app.jar\n\n# .NET: tracer do NuGet controlado por env var\nexport DD_TRACE_ENABLED=true\n```"
                    },
                    {
                        "type": "text",
                        "value": "## 2. Como se liga em cada linguagem\n\nA mecânica varia um pouco por ecossistema:\n\n- **Python**: `ddtrace-run python app.py` é a forma padrão; o comando registra as integrações antes do código da aplicação rodar.\n- **Java**: baixa-se o `dd-java-agent.jar` e adiciona-se a flag `-javaagent` na inicialização da JVM; nada no build precisa mudar pra ligar.\n- **Node.js**: uma linha de código, `require('dd-trace').init()` na primeira linha do entrypoint, **antes de qualquer outro require**. A ordem importa: o tracer precisa interceptar os módulos quando são carregados.\n- **.NET**: o tracer chega pelo NuGet e a flag `DD_TRACE_ENABLED` controla se o tracing está ativo no processo.\n- **Go**: o runtime não permite interceptar chamadas em tempo de execução como a JVM faz; a automática é resolvida em tempo de compilação e o caminho histórico é a instrumentação mais manual."
                    },
                    {
                        "type": "code",
                        "value": "```javascript\n// primeiro arquivo carregado da aplicacao Node.js\nrequire('dd-trace').init();\n\n// somente depois vem o resto da aplicacao\nconst express = require('express');\nconst app = express();\n```"
                    },
                    {
                        "type": "text",
                        "value": "## 3. O que se ganha de graça\n\nLigada a automática, a aplicação passa a emitir spans das camadas que as integrações cobrem, sem nenhuma linha de instrumentação no código do time:"
                    },
                    {
                        "type": "table",
                        "value": "[[\"Camada\",\"Exemplos de integração\",\"O que aparece no trace\"],[\"Web\",\"Flask, Django, Express, Spring\",\"span do handler com rota e status\"],[\"Banco\",\"psycopg, SQLAlchemy, mongodb\",\"span da query com duração\"],[\"Fila\",\"Kafka, RabbitMQ, SQS\",\"span de produce e consume\"],[\"Cache\",\"Redis, Memcached\",\"span do comando executado\"]]"
                    },
                    {
                        "type": "quote",
                        "value": "Pegadinha de Node.js: traces incompletos, sem rota e com spans faltando quase sempre significam que o `init()` rodou depois de algum require. A doc é explícita: o tracer precisa ser inicializado antes dos outros módulos."
                    },
                    {
                        "type": "text",
                        "value": "## 4. Os limites\n\nO que a automática não faz, e a prova cobra exatamente essa fronteira:\n\n1. **Lógica de negócio própria**: a função `calcular_score` escrita pelo time não é biblioteca conhecida; nenhuma span nasce dela sozinha.\n2. **Versão fora da matriz**: framework ou cliente em versão sem suporte fica sem instrumentação até atualizar.\n3. **Meio não coberto**: chamada por protocolo ou client que a integração não conhece não gera span nem propaga contexto.\n\nÉ aí que entram a instrumentação manual, próxima aula, e a dinâmica, logo depois."
                    },
                    {
                        "type": "text",
                        "value": "## 5. Resumo da aula\n\n- Automática: zero código alterado; o tracer intercepta bibliotecas conhecidas na carga.\n- Ativação típica: ddtrace-run (Python), -javaagent (Java), init() antes de tudo (Node), DD_TRACE_ENABLED (.NET).\n- De graça: web, banco, fila e cache instrumentados, com propagação de contexto entre serviços.\n- Limite: só o que a integração conhece, na versão suportada; negócio próprio fica invisível."
                    }
                ],
                "questions": [
                    {
                        "statement": "Qual comando liga a instrumentação automática numa aplicação Python sem alterar o código?",
                        "difficulty": "facil",
                        "explanation": "O prefixo ddtrace-run na frente do comando original registra as integrações antes da aplicação rodar. As demais formas não existem como comando oficial do ddtrace.",
                        "options": [
                            {
                                "text": "ddtrace-run python app.py",
                                "isCorrect": true
                            },
                            {
                                "text": "python -m ddtrace app.py",
                                "isCorrect": false
                            },
                            {
                                "text": "dd-trace run python app.py",
                                "isCorrect": false
                            },
                            {
                                "text": "datadog run python app.py",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "O que a instrumentação automática passa a cobrir assim que ligada, sem código extra?",
                        "difficulty": "facil",
                        "explanation": "As integrações automáticas cobrem web frameworks, clientes de banco, filas e caches. Método de negócio escrito pelo time não é biblioteca conhecida e fica de fora.",
                        "options": [
                            {
                                "text": "Frameworks web, clientes de banco, filas e caches",
                                "isCorrect": true
                            },
                            {
                                "text": "Somente requisições HTTP vindas pelo gateway",
                                "isCorrect": false
                            },
                            {
                                "text": "Apenas queries SQL do banco principal da conta",
                                "isCorrect": false
                            },
                            {
                                "text": "Métodos de negócio escritos pelo próprio time",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Numa aplicação Node.js os traces chegam incompletos, sem URL de rota e com spans faltando. Qual é a causa clássica documentada?",
                        "difficulty": "medio",
                        "explanation": "O dd-trace precisa ser inicializado antes de qualquer outro require, senão os módulos são carregados sem interceptação e as spans somem. Versão do Agent e npm não produzem esse sintoma seletivo.",
                        "options": [
                            {
                                "text": "O tracer foi inicializado depois dos requires",
                                "isCorrect": true
                            },
                            {
                                "text": "O Agent está numa versão de linguagem errada",
                                "isCorrect": false
                            },
                            {
                                "text": "O npm instalou uma versão menor do dd-trace",
                                "isCorrect": false
                            },
                            {
                                "text": "A porta 8126 está ocupada por outro processo",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "A função de negócio calcular_score não aparece em nenhum trace, embora a span do handler Flask em volta apareça. Por quê?",
                        "difficulty": "medio",
                        "explanation": "A automática instrumenta bibliotecas que conhece, como o Flask do handler; código de negócio próprio não é integração e não gera span sozinho. Sampling não descarta seletivamente uma função interna.",
                        "options": [
                            {
                                "text": "A automática cobre só bibliotecas que conhece",
                                "isCorrect": true
                            },
                            {
                                "text": "O sampling está descartando as spans de negócio",
                                "isCorrect": false
                            },
                            {
                                "text": "A função roda num processo fora do tracer",
                                "isCorrect": false
                            },
                            {
                                "text": "O Agent filtra spans sem tag de serviço definida",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Cenário: aplicação Java rodando em JVM em produção. Qual mudação liga o tracing automático do Datadog sem alterar arquivo algum da aplicação?",
                        "difficulty": "dificil",
                        "explanation": "O caminho Java é a flag -javaagent apontando o dd-java-agent.jar na inicialização da JVM, sem tocar no build. ddtrace-run é de Python, dd-trace do npm não se aplica à JVM e DD_TRACE_ENABLED é do .NET.",
                        "options": [
                            {
                                "text": "Adicionar -javaagent:/opt/dd-java-agent.jar na subida da JVM",
                                "isCorrect": true
                            },
                            {
                                "text": "Trocar a subida por ddtrace-run java -jar app.jar",
                                "isCorrect": false
                            },
                            {
                                "text": "Instalar o pacote dd-trace do npm no classpath da aplicação",
                                "isCorrect": false
                            },
                            {
                                "text": "Habilitar a flag DD_TRACE_ENABLED no ambiente da JVM",
                                "isCorrect": false
                            }
                        ]
                    }
                ]
            },
            {
                "titulo": "Instrumentação manual",
                "blocks": [
                    {
                        "type": "text",
                        "value": "# Instrumentação manual\n\nSegundo tipo: a instrumentação manual, quando o próprio código marca os trechos que importam. A API é pequena e a prova cobra de cabeça: um decorador, um context manager e os métodos de span."
                    },
                    {
                        "type": "quote",
                        "value": "Três nomes resolvem a aula: `@tracer.wrap(\"nome\")` pra transformar função em span, `tracer.trace(\"nome\")` pra abrir span em bloco de código e `span.set_tag()` pra dar contexto. Exceção que sobe dentro do `with` marca a span como erro sozinha."
                    },
                    {
                        "type": "text",
                        "value": "## 1. Quando a manual entra\n\nA automática cobre bibliotecas; o negócio é seu. Quando o trecho que importa é uma função escrita pelo time, `calcular_score`, `gerar_contrato`, `conciliar_pagamentos`, a span só existe se o código pedir.\n\nA manual também serve pra nomear as coisas de forma útil: uma operação `checkout.processar` bem nomeada vira busca e dashboard; um bloco genérico anônimo não vira nada. **Regra prática: automática primeiro, manual nos buracos que ela deixa.**"
                    },
                    {
                        "type": "code",
                        "value": "```python\nfrom ddtrace import tracer\n\n@tracer.wrap(\"checkout.processar\")\ndef processar_pedido(pedido):\n    score = calcular_score(pedido)\n    cobrar(pedido, score)\n\n@tracer.wrap(\"checkout.score\")\ndef calcular_score(pedido):\n    return pedido.total * 0.9\n```"
                    },
                    {
                        "type": "text",
                        "value": "## 2. O decorador @tracer.wrap()\n\nO decorador é a forma mais declarativa: a função vira span **onde quer que seja chamada**, dentro ou fora de um request. O primeiro argumento é o nome da operação; `service` e `resource` são opcionais e refinam o agrupamento nas telas de APM. Como o decorador é código, a span nasce junto com o deploy da função e cobre todos os callers de uma vez."
                    },
                    {
                        "type": "code",
                        "value": "```python\n@tracer.wrap(\"checkout.score\", service=\"loja-api\", resource=\"calcular\")\ndef calcular_score(pedido):\n    return pedido.total * 0.9\n```"
                    },
                    {
                        "type": "text",
                        "value": "## 3. Blocos e child spans\n\nO context manager `tracer.trace()` abre a span no início do bloco e fecha no fim, sem decorar função nenhuma. Aninhando blocos cria-se a hierarquia **parent e child**: a span do score roda dentro da span do checkout e a waterfall mostra cada pedaço no lugar."
                    },
                    {
                        "type": "code",
                        "value": "```python\nfrom ddtrace import tracer\n\ndef handler(request):\n    with tracer.trace(\"checkout.processar\", resource=\"POST /checkout\") as span:\n        span.set_tag(\"pedido.canal\", request.canal)\n        with tracer.trace(\"checkout.score\") as score_span:\n            score = calcular_score(request.pedido)\n            score_span.set_tag(\"checkout.score.valor\", score)\n        return cobrar(request.pedido, score)\n```"
                    },
                    {
                        "type": "text",
                        "value": "## 4. Tags e erros\n\n**Tag** enriquece a span com contexto de negócio: `span.set_tag(\"pedido.canal\", \"app\")` vira filtro e facet na busca de traces. Tags de alto volume têm custo de cardinalidade, então id de pedido pede cuidado.\n\n**Erro** vem de graça no context manager: uma exceção que sobe dentro do `with` marca a span com erro, mensagem e stack trace anexados. No modo totalmente manual, `span.set_exc_info(exc_type, exc_val, exc_tb)` anexa a exceção capturada e `span.finish()` encerra a span."
                    },
                    {
                        "type": "code",
                        "value": "```python\nimport sys\nfrom ddtrace import tracer\n\nspan = tracer.trace(\"pagamento.cobrar\")\ntry:\n    resultado = gateway.cobrar(pedido)\nexcept GatewayIndisponivel:\n    span.set_exc_info(*sys.exc_info())\n    raise\nfinally:\n    span.finish()\n```"
                    },
                    {
                        "type": "quote",
                        "value": "Pegadinha recorrente: span criada sem `with` precisa de `span.finish()`. Sem o finish ela não fecha, não entra no lote do tracer e o trecho simplesmente some do trace."
                    },
                    {
                        "type": "text",
                        "value": "## 5. Resumo da aula\n\n- Manual é pra lógica de negócio que nenhuma integração cobre.\n- `@tracer.wrap(\"nome\")` transforma função em span em qualquer caller.\n- `tracer.trace(\"nome\")` abre span de bloco; blocos aninhados viram parent e child.\n- `set_tag()` dá contexto; exceção no `with` marca erro sozinha; no modo puro, `set_exc_info()` e `finish()`."
                    }
                ],
                "questions": [
                    {
                        "statement": "Qual decorador do ddtrace transforma uma função em span onde quer que ela seja chamada?",
                        "difficulty": "facil",
                        "explanation": "@tracer.wrap() é o decorador oficial do ddtrace e recebe o nome da operação como primeiro argumento. Os demais nomes não existem na API do tracer Python.",
                        "options": [
                            {
                                "text": "@tracer.wrap(\"checkout.processar\")",
                                "isCorrect": true
                            },
                            {
                                "text": "@tracer.span(\"checkout.processar\")",
                                "isCorrect": false
                            },
                            {
                                "text": "@ddtrace.trace(\"checkout.processar\")",
                                "isCorrect": false
                            },
                            {
                                "text": "@span.create(\"checkout.processar\")",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Como adicionar informação de contexto a uma span já criada durante a execução?",
                        "difficulty": "facil",
                        "explanation": "set_tag é o método de span que anexa pares de chave e valor, virando filtro na busca de traces. add_field e set_meta não existem nessa API.",
                        "options": [
                            {
                                "text": "span.set_tag(\"pedido.id\", 9912)",
                                "isCorrect": true
                            },
                            {
                                "text": "span.add_field(\"pedido.id\", 9912)",
                                "isCorrect": false
                            },
                            {
                                "text": "tracer.tag(\"pedido.id\", 9912)",
                                "isCorrect": false
                            },
                            {
                                "text": "span.set_meta(\"pedido.id\", 9912)",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "O time quer uma child span para o trecho de scoring dentro do handler já instrumentado. Qual construção do ddtrace faz isso?",
                        "difficulty": "medio",
                        "explanation": "Um with tracer.trace(\"nome\") aninhado dentro do bloco da span externa cria a child span com a hierarquia parent e child. As demais chamadas não existem na API do ddtrace.",
                        "options": [
                            {
                                "text": "with tracer.trace(\"checkout.score\"):",
                                "isCorrect": true
                            },
                            {
                                "text": "tracer.start_root(\"checkout.score\"):",
                                "isCorrect": false
                            },
                            {
                                "text": "with span.child(\"checkout.score\"):",
                                "isCorrect": false
                            },
                            {
                                "text": "tracer.wrap_block(\"checkout.score\"):",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Dentro de um bloco with tracer.trace(...) uma exceção sobe sem tratamento. O que acontece com a span?",
                        "difficulty": "medio",
                        "explanation": "O context manager captura a exceção que sobe: marca a span como erro e anexa mensagem e stack trace, sem código extra. A span não é descartada nem dividida.",
                        "options": [
                            {
                                "text": "É marcada como erro com a stack anexada",
                                "isCorrect": true
                            },
                            {
                                "text": "É descartada e o trace inteiro cancelado",
                                "isCorrect": false
                            },
                            {
                                "text": "Fica sem marcação até um set_tag manual",
                                "isCorrect": false
                            },
                            {
                                "text": "É dividida em duas spans do tipo erro",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Cenário: span criada pela API manual, sem context manager, aparece com duração zerada ou nem chega ao Agent. Qual é a causa?",
                        "difficulty": "dificil",
                        "explanation": "Span criada sem with precisa de span.finish() para fechar e entrar no lote de envio; sem isso ela fica aberta e some. O Agent não recusa span por falta de decorador nem exige tag prévia.",
                        "options": [
                            {
                                "text": "Faltou chamar span.finish() ao fim do trabalho",
                                "isCorrect": true
                            },
                            {
                                "text": "O Agent recusa spans criadas fora de context manager",
                                "isCorrect": false
                            },
                            {
                                "text": "O tracer só envia spans que tenham ao menos uma tag",
                                "isCorrect": false
                            },
                            {
                                "text": "O envio exige o decorador em toda função do módulo",
                                "isCorrect": false
                            }
                        ]
                    }
                ]
            },
            {
                "titulo": "Instrumentação dinâmica",
                "blocks": [
                    {
                        "type": "text",
                        "value": "# Instrumentação dinâmica\n\nTerceiro tipo e o mais recente: a **Dynamic Instrumentation**. A ideia é criar spans, tags e métricas em código que já está rodando em produção, sem alterar código, sem reimplantar e sem reiniciar o processo."
                    },
                    {
                        "type": "quote",
                        "value": "A prova contrasta os três tipos: automática cobre bibliotecas na subida, manual cobre o trecho dentro do código, **dinâmica cobre o método em runtime via probe criada na interface, sem redeploy**. Requisito central: tracer em versão com suporte e Agent com Remote Configuration."
                    },
                    {
                        "type": "text",
                        "value": "## 1. Spans sem reimplantar\n\nO mecanismo: na interface do Datadog cria-se uma **probe** apontada pra um método específico do serviço, localizado por classe, arquivo e assinatura. O Datadog entrega a configuração ao tracer em execução pela Remote Configuration, e o serviço passa a emitir os dados pedidos dali em diante.\n\nNada de PR, pipeline ou restart: a hipótese de incidente se testa no ambiente real, na hora. É o fecho que faltava entre \"precisava de uma span aí\" e \"não dá pra esperar o próximo deploy\"."
                    },
                    {
                        "type": "text",
                        "value": "## 2. O que uma probe produz\n\nAs probes vão além da span:\n\n- **Span probe**: o método alvo passa a aparecer como span no trace, com duração e hierarquia.\n- **Span tag**: adiciona tag em span existente, com valor calculado das variáveis do contexto de execução.\n- **Métrica**: count, gauge ou histogram derivado de expressão sobre variáveis, sem tocar no código.\n\nAs instrumentações criadas ficam ativas **até serem desabilitadas**. Diferente dos logpoints do Live Debugger, produto irmão da mesma tecnologia, que capturam logs e snapshots e expiram quando a sessão de debug termina."
                    },
                    {
                        "type": "text",
                        "value": "## 3. Requisitos\n\nA lista que a prova espera, conforme a doc oficial:\n\n- **Biblioteca de tracing em versão com suporte**: Java, Python e .NET têm cobertura documentada, com versão mínima por linguagem; PHP com limitações.\n- **Agent recente com Remote Configuration habilitada**: é o canal por onde as probes chegam ao tracer em execução.\n- **Unified service tagging** configurada, pra acertar o serviço e o ambiente alvo.\n- **Habilitação**: pela própria interface ao criar a primeira instrumentação, ou manualmente com `DD_DYNAMIC_INSTRUMENTATION_ENABLED=true`.\n- **Permissões de RBAC** específicas de leitura e escrita pra criar e modificar instrumentações."
                    },
                    {
                        "type": "code",
                        "value": "```bash\n# habilitacao manual da Dynamic Instrumentation\nexport DD_DYNAMIC_INSTRUMENTATION_ENABLED=true\nddtrace-run python app.py\n```"
                    },
                    {
                        "type": "table",
                        "value": "[[\"Forma\",\"Muda código\",\"Reimplanta\",\"Cobertura\"],[\"Automática\",\"não\",\"sim, na subida\",\"bibliotecas conhecidas\"],[\"Manual\",\"sim\",\"sim\",\"trecho marcado no código\"],[\"Dinâmica\",\"não\",\"não\",\"probe em método via interface\"]]"
                    },
                    {
                        "type": "text",
                        "value": "## 4. Casos de uso\n\nOs cenários onde a dinâmica brilha:\n\n1. **Incidente em andamento**: a hipótese aponta pra um método privado sem span; a probe confirma em minutos sem tocar no deploy.\n2. **Lacuna descoberta tarde**: o serviço roda há anos e ninguém reabre código velho só pra adicionar span; a probe tapa o buraco agora e a span definitiva entra no próximo deploy.\n3. **Telemetria temporária**: métrica de negócio derivada de variável local durante uma investigação, desligada quando o caso fecha."
                    },
                    {
                        "type": "text",
                        "value": "## 5. Cuidados\n\n- **Overhead por método**: probe em hot path tem custo; o alvo é pontual, nunca o serviço inteiro.\n- **Dados sensíveis**: variáveis capturadas podem conter dados pessoais; a doc recomenda scrubbing e critério no que se expõe.\n- **Não substitui a instrumentação permanente**: é ponte de descoberta; o que provou valor vira span no código.\n- **Alcance por linguagem**: só onde o tracer suporta; conferir a matriz antes de prometer."
                    },
                    {
                        "type": "quote",
                        "value": "Distrator clássico: \"dynamic instrumentation dispensa o tracer\". Falso: ela é uma capacidade do tracer oficial em versão com suporte, entregue ao processo em execução via Remote Configuration."
                    },
                    {
                        "type": "text",
                        "value": "## 6. Resumo da aula\n\n- Dinâmica cria spans, tags e métricas via probe na interface, sem código, reimplantação ou restart.\n- Requisitos: tracer com suporte, Agent com Remote Configuration, tagging unificada, RBAC.\n- Probes ficam ativas até serem desabilitadas; logpoints do Live Debugger expiram com a sessão.\n- Cuidados: overhead em hot path, dados sensíveis e alcance por linguagem."
                    }
                ],
                "questions": [
                    {
                        "statement": "O que a Dynamic Instrumentation permite que as outras formas de instrumentação não permitem?",
                        "difficulty": "facil",
                        "explanation": "A dinâmica cria instrumentação em código já rodando em produção, via probe na interface, sem reimplantar. As demais formas exigem a subida do processo com o tracer configurado.",
                        "options": [
                            {
                                "text": "Criar spans em produção sem reimplantar a aplicação",
                                "isCorrect": true
                            },
                            {
                                "text": "Instrumentar frameworks sem instalar biblioteca",
                                "isCorrect": false
                            },
                            {
                                "text": "Coletar traces sem nenhum Agent no ambiente",
                                "isCorrect": false
                            },
                            {
                                "text": "Analisar traces sem pagar ingestão de spans",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Qual variável de ambiente habilita a Dynamic Instrumentation no modo manual?",
                        "difficulty": "facil",
                        "explanation": "DD_DYNAMIC_INSTRUMENTATION_ENABLED=true é a flag documentada. Os demais nomes não existem na configuração do tracer Datadog.",
                        "options": [
                            {
                                "text": "DD_DYNAMIC_INSTRUMENTATION_ENABLED=true",
                                "isCorrect": true
                            },
                            {
                                "text": "DD_DYNAMIC_SPANS_ACTIVATION=true",
                                "isCorrect": false
                            },
                            {
                                "text": "DD_INSTRUMENTATION_ON_THE_FLY=true",
                                "isCorrect": false
                            },
                            {
                                "text": "DD_DYNAMIC_TRACING_INSTRUMENTATION=true",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Quais são requisitos documentados para usar Dynamic Instrumentation?",
                        "difficulty": "medio",
                        "explanation": "A doc exige a biblioteca de tracing em versão com suporte e o Agent com Remote Configuration habilitada, que entrega as probes ao tracer. Profiler dedicado, Collector OTel e SLO não entram na lista de requisitos.",
                        "options": [
                            {
                                "text": "Tracer em versão com suporte e Agent com Remote Configuration",
                                "isCorrect": true
                            },
                            {
                                "text": "Continuous Profiler pago e cluster de Kubernetes dedicado",
                                "isCorrect": false
                            },
                            {
                                "text": "Tracer comunitário open source e Collector OTel próprio",
                                "isCorrect": false
                            },
                            {
                                "text": "Log Pipeline ativo e um SLO criado pro serviço alvo",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Cenário: incidente em produção, hipótese de gargalo num método privado sem span e redeploy caro neste momento. Qual é o melhor primeiro passo?",
                        "difficulty": "medio",
                        "explanation": "A probe de span via Dynamic Instrumentation instrumenta o método em runtime, sem código nem redeploy, testando a hipótese na hora. Redeployar no meio do incidente ou esperar sprint é o caminho lento.",
                        "options": [
                            {
                                "text": "Criar uma probe de span no método via Dynamic Instrumentation",
                                "isCorrect": true
                            },
                            {
                                "text": "Redeployar com @tracer.wrap e esperar o próximo incidente",
                                "isCorrect": false
                            },
                            {
                                "text": "Reiniciar o serviço com ddtrace-run em modo verboso",
                                "isCorrect": false
                            },
                            {
                                "text": "Abrir ticket e adicionar a span na próxima sprint do time",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Qual afirmação distingue corretamente a Dynamic Instrumentation do Live Debugger, que usa a mesma tecnologia?",
                        "difficulty": "dificil",
                        "explanation": "As instrumentações da Dynamic (spans, tags, métricas) ficam ativas até serem desabilitadas; os logpoints do Live Debugger expiram quando a sessão de debug termina. Nenhum dos dois exige recompilar nada.",
                        "options": [
                            {
                                "text": "Probes de span duram até desabilitar; logpoints expiram",
                                "isCorrect": true
                            },
                            {
                                "text": "A Dynamic exige recompilar o código em tempo de build",
                                "isCorrect": false
                            },
                            {
                                "text": "O Debugger é pago por probe criada no serviço alvo",
                                "isCorrect": false
                            },
                            {
                                "text": "A Dynamic serve só pra logs e o Debugger só pra métricas",
                                "isCorrect": false
                            }
                        ]
                    }
                ]
            },
            {
                "titulo": "O tracer Datadog contra o comunitário",
                "blocks": [
                    {
                        "type": "text",
                        "value": "# O tracer Datadog contra o comunitário\n\nO guia da prova opõe dois mundos: o tracer **out-of-the-box** do Datadog, first-class, e o **community tracer**, cujo representante dominante é o OpenTelemetry. A questão nunca é qual é melhor em abstrato; é quando cada um faz sentido."
                    },
                    {
                        "type": "quote",
                        "value": "Decore a dupla: **OOTB** significa features completas com integração nativa (profiling, dynamic instrumentation, correlação total com logs e métricas); **OpenTelemetry** significa padrão aberto e neutro de vendor, que o Datadog ingere via OTLP. O híbrido é resposta comum."
                    },
                    {
                        "type": "text",
                        "value": "## 1. Dois caminhos para instrumentar\n\nO tracer out-of-the-box é mantido pelo próprio Datadog: uma biblioteca por linguagem, evoluída junto com a plataforma, com as features chegando primeiro e sem costura. É o caminho com menor atrito quando o backend é o Datadog.\n\nO community tracer é o inverso institucional: API, SDK e protocolo mantidos pela comunidade, de forma neutra para qualquer backend. O OpenTelemetry, projeto do ecossistema CNCF, é o nome que domina esse espaço e o que a prova cita. O esforço de instrumentar fica num padrão que não pertence a nenhum vendor."
                    },
                    {
                        "type": "table",
                        "value": "[[\"Aspecto\",\"Tracer Datadog\",\"OpenTelemetry\"],[\"Origem\",\"mantido pelo vendor\",\"padrão aberto da comunidade\"],[\"Features\",\"profiling e dynamic nativos\",\"depende do backend final\"],[\"Vínculo\",\"atrelado à plataforma Datadog\",\"neutro, exporta pra qualquer um\"],[\"Caso típico\",\"tudo Datadog num comando\",\"padronização multi-vendor\"]]"
                    },
                    {
                        "type": "text",
                        "value": "## 2. O tracer out-of-the-box\n\nFirst-class na prática significa três coisas:\n\n1. **Cobertura**: instrumentação automática ampla por linguagem, com as integrações mantidas pelo mesmo time que mantém a plataforma.\n2. **Features exclusivas ou primeiras**: Continuous Profiler, Dynamic Instrumentation e AppSec chegam via tracer oficial, com correlação nativa entre traces, logs, métricas e profiles.\n3. **Zero costura**: unified service tagging, trace_id nos logs e deployment tracking funcionam sem cola própria.\n\nO custo é o vínculo: o esforço de instrumentação fica preso ao ecossistema do vendor."
                    },
                    {
                        "type": "text",
                        "value": "## 3. O caminho OpenTelemetry\n\nO OpenTelemetry oferece API e SDK padronizados e o protocolo OTLP. Instrumenta-se uma vez, com API neutra ou instrumentação automática do próprio OTel, e o backend vira um detalhe de configuração de exporter: Datadog hoje, outro amanhã.\n\nO que se troca: as features mais profundas do tracer oficial exigem configuração extra no caminho, e parte do mapeamento semântico (nomes de serviço, resources, status) é feita na ingestão para que as telas de APM interpretem os dados como esperam. Não é perda de dado, é uma camada de tradução."
                    },
                    {
                        "type": "text",
                        "value": "## 4. Como o OTel chega no Datadog\n\nTrês portas de entrada documentadas:\n\n1. **OpenTelemetry Collector** com exporter Datadog no fim da pipeline, o desenho com collector intermediário do módulo 1.\n2. **OTLP direto no Agent**: o próprio Datadog Agent recebe OTLP com gRPC na 4317 e HTTP na 4318. A ingestão vem **desligada por padrão** e se liga na configuração do Agent.\n3. **Ingestão direta** no endpoint do Datadog, sem Agent nem Collector no caminho.\n\nEm qualquer porta, a plataforma aplica o mapeamento semântico e os traces aparecem nas mesmas telas de APM."
                    },
                    {
                        "type": "code",
                        "value": "```yaml\n# datadog.yaml: ligando a ingestao OTLP no Agent\notlp_config:\n  receiver:\n    protocols:\n      grpc:\n        endpoint: 0.0.0.0:4317\n      http:\n        endpoint: 0.0.0.0:4318\n```"
                    },
                    {
                        "type": "text",
                        "value": "## 5. Quando cada um faz sentido\n\n- **Tudo Datadog, time pequeno, velocidade no deploy**: OOTB; um comando por serviço e as features completas de cara.\n- **Mandato de neutralidade, multi-vendor, negociação futura**: OTel; a instrumentação sobrevive à troca de backend.\n- **Híbrido, o mais comum na prática**: serviços instrumentados com OTel exportando pro Datadog, ou mistura por serviço conforme a maturidade de cada time.\n\nA nota de prova: escolher OTel não é abrir mão do Datadog; é escolher quem instrumenta, não quem analisa."
                    },
                    {
                        "type": "quote",
                        "value": "Cuidado com o distrator \"o Datadog não aceita OpenTelemetry\": aceita, via Collector, via OTLP no Agent e via ingestão direta. O que muda é o caminho, não a possibilidade."
                    },
                    {
                        "type": "text",
                        "value": "## 6. Resumo da aula\n\n- OOTB: first-class, features completas, correlação nativa, vínculo ao vendor.\n- OTel: padrão aberto neutro, instrumenta uma vez e exporta pra qualquer backend.\n- O Datadog ingere OTLP por três portas: Collector, Agent e ingestão direta.\n- Híbrido é comum e resposta esperada quando o enunciado pede neutralidade com backend Datadog."
                    }
                ],
                "questions": [
                    {
                        "statement": "Qual é o padrão aberto e neutro de vendor citado pela prova como alternativa ao tracer Datadog?",
                        "difficulty": "facil",
                        "explanation": "O OpenTelemetry é o padrão aberto de instrumentação do ecossistema CNCF, mantido pela comunidade. Jaeger é um backend, Prometheus é métricas e OpenTracing é o projeto legado que o OTel unificou.",
                        "options": [
                            {
                                "text": "OpenTelemetry",
                                "isCorrect": true
                            },
                            {
                                "text": "OpenTracing legado",
                                "isCorrect": false
                            },
                            {
                                "text": "Jaeger com Collector",
                                "isCorrect": false
                            },
                            {
                                "text": "Prometheus Exporter",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "O Datadog consegue ingerir traces de aplicações instrumentadas com SDKs OpenTelemetry?",
                        "difficulty": "facil",
                        "explanation": "Sim: o Datadog ingere OTLP via Collector com exporter Datadog, via OTLP no Agent e via ingestão direta. Não exige trocar a instrumentação nem é exclusivo de Java.",
                        "options": [
                            {
                                "text": "Sim, via OTLP com Collector, Agent ou ingestão direta",
                                "isCorrect": true
                            },
                            {
                                "text": "Não, exige trocar toda a instrumentação por ddtrace",
                                "isCorrect": false
                            },
                            {
                                "text": "Sim, mas somente para aplicações escritas em Java",
                                "isCorrect": false
                            },
                            {
                                "text": "Não, o protocolo OTLP serve apenas para métricas",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "A empresa quer instrumentação neutra que sobreviva a uma futura troca de backend, mas continua no Datadog hoje. O que a prova espera como resposta?",
                        "difficulty": "medio",
                        "explanation": "Instrumenta-se com o SDK OpenTelemetry e exporta-se pro Datadog, que ingere OTLP normalmente. ddtrace é atrelado ao vendor e adiar o tracing desperdiça observabilidade.",
                        "options": [
                            {
                                "text": "Instrumentar com OTel e exportar pro Datadog",
                                "isCorrect": true
                            },
                            {
                                "text": "Instrumentar com ddtrace e exportar pro OTel",
                                "isCorrect": false
                            },
                            {
                                "text": "Manter ddtrace e trocar de vendor no código",
                                "isCorrect": false
                            },
                            {
                                "text": "Ficar sem tracing até decidir o backend final",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Qual conjunto acompanha o tracer out-of-the-box do Datadog como diferencial first-class?",
                        "difficulty": "medio",
                        "explanation": "O tracer oficial traz profiling, dynamic instrumentation e correlação total com logs e métricas sem cola própria. Geração de código e testes não são recursos de tracing.",
                        "options": [
                            {
                                "text": "Profiling, dynamic instrumentation e correlação total",
                                "isCorrect": true
                            },
                            {
                                "text": "Geração automática de código de negócio e testes",
                                "isCorrect": false
                            },
                            {
                                "text": "Somente tracing básico, sem profiling nem correlação",
                                "isCorrect": false
                            },
                            {
                                "text": "Compatibilidade exclusiva com runtimes de nuvem Google",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Cenário: uma aplicação já envia OTLP direto para o Datadog Agent, mas nenhum trace aparece na plataforma. Qual é a causa mais provável?",
                        "difficulty": "dificil",
                        "explanation": "A ingestão OTLP do Agent vem desligada por padrão: é preciso habilitar o receiver no datadog.yaml, com gRPC na 4317 e HTTP na 4318. OTLP não usa a 8126 nem exige exporter Datadog obrigatório.",
                        "options": [
                            {
                                "text": "A ingestão OTLP do Agent vem desligada por padrão",
                                "isCorrect": true
                            },
                            {
                                "text": "O Agent só aceita OTLP na porta 8126 do trace-agent",
                                "isCorrect": false
                            },
                            {
                                "text": "O SDK OTel exige um exporter Datadog obrigatoriamente",
                                "isCorrect": false
                            },
                            {
                                "text": "OTLP no Agent funciona apenas para logs por padrão",
                                "isCorrect": false
                            }
                        ]
                    }
                ]
            }
        ]
    },
    {
        "titulo": "Módulo 3 - O Agent e as decisões de dados",
        "aulas": [
            {
                "titulo": "Arquitetura do Agent para APM",
                "blocks": [
                    {
                        "type": "text",
                        "value": "# Arquitetura do Agent para APM\n\nO domínio Application Instrumentation da prova lista explicitamente a arquitetura do Agent. Esta aula destrincha o caminho do trace do processo da aplicação até a plataforma: quem escuta em qual porta, onde se configura e o que muda quando tudo roda em contêiner."
                    },
                    {
                        "type": "quote",
                        "value": "A prova cobra o trajeto: **tracer manda pro Agent local na 8126 TCP**, o Agent empacota e encaminha pra nuvem. O mesmo Agent serve métricas, logs e traces; em contêiner, `DD_APM_NON_LOCAL_TRAFFIC=true` libera traces de fora do localhost."
                    },
                    {
                        "type": "text",
                        "value": "## 1. O trajeto de um trace até a nuvem\n\nA biblioteca de tracing não fala com a internet. O fluxo canônico tem três passos:\n\n1. O **tracer** (ddtrace, dd-trace...) acumula as spans do processo em memória.\n2. Ele envia em lote pro **Agent local**, que escuta na porta **8126 TCP**.\n3. O Agent empacota, aplica a configuração de pipeline e encaminha pra plataforma pela saída HTTPS do host.\n\nA consequência prática: a aplicação nunca bloqueia por rede longa, e o host tem um ponto único de saída e de configuração. Um tracer que mandasse direto pra nuvem transformaria cada processo da empresa num ponto de egress."
                    },
                    {
                        "type": "table",
                        "value": "[[\"Trecho\",\"Porta e protocolo\",\"O que trafega\"],[\"Tracer para Agent\",\"8126 TCP\",\"spans em lote do tracer\"],[\"DogStatsD\",\"8125 UDP\",\"métricas e eventos customizados\"],[\"Agent para plataforma\",\"HTTPS de saída\",\"traces, métricas e logs\"],[\"GUI local do Agent\",\"5002 TCP\",\"status e diagnóstico\"]]"
                    },
                    {
                        "type": "text",
                        "value": "## 2. Um Agent, três pilares\n\nO ponto que separa quem estudou de quem chutou: **não existe um Agent só de APM**. A mesma instalação do Datadog Agent que coleta métricas de host e faz tail de logs também serve os traces. Internamente o trabalho de APM fica num componente dedicado (o **trace-agent**), mas instalar, atualizar e configurar é um só Agent por host.\n\nNa prova, questões que sugerem \"instale um segundo Agent pro APM\" ou \"o Agent de métricas não vê traces\" estão erradas por desenho."
                    },
                    {
                        "type": "code",
                        "value": "```yaml\n# datadog.yaml: configuração de APM do Agent\napm_config:\n  enabled: true\n  env: production\n  apm_non_local_traffic: true\n```"
                    },
                    {
                        "type": "text",
                        "value": "## 3. Env vars contra arquivo yaml\n\nToda chave de `apm_config` tem espelho em variável de ambiente com o prefixo `DD_APM_`: `apm_config.apm_non_local_traffic: true` no datadog.yaml equivale a `DD_APM_NON_LOCAL_TRAFFIC=true` no processo do Agent. A regra prática: arquivo yaml no host tradicional, env vars em contêiner, onde editar arquivo é inconveniente.\n\nO comando `datadog-agent status` mostra a configuração efetiva do componente de APM, inclusive a porta em que ele escuta."
                    },
                    {
                        "type": "code",
                        "value": "```bash\n# contêiner do Agent\ndocker run -d \\\n  -e DD_APM_NON_LOCAL_TRAFFIC=true \\\n  -p 8126:8126 \\\n  gcr.io/datadoghq/agent:latest\n\n# contêiner da aplicação, apontando pro Agent\nDD_AGENT_HOST=ip-do-agent ddtrace-run python app.py\n```"
                    },
                    {
                        "type": "text",
                        "value": "## 4. A pegadinha do localhost em contêiner\n\nPor padrão, o Agent só aceita traces de **localhost**. Com a aplicação num contêiner e o Agent noutro, \"localhost\" é o próprio contêiner da aplicação, e o trace morre no caminho. A receita:\n\n1. `DD_APM_NON_LOCAL_TRAFFIC=true` no Agent (ou `apm_config.apm_non_local_traffic: true`).\n2. A aplicação apontando `DD_AGENT_HOST` pro endereço do Agent.\n3. A porta 8126 alcançável entre os contêineres.\n\nNo Kubernetes, Helm ou o Datadog Operator já fazem essa ligação (com hostPort ou Unix domain socket); o erro clássico é montar tudo na mão e esquecer um dos três passos."
                    },
                    {
                        "type": "quote",
                        "value": "Distração clássica de prova: **8125 UDP é DogStatsD** (métricas customizadas), **8126 TCP é trace**. Se a questão fala de métrica enviada pela aplicação, é DogStatsD; se fala de span e trace, é a 8126."
                    },
                    {
                        "type": "text",
                        "value": "## 5. Resumo da aula\n\n- Tracer -> Agent local na 8126 TCP -> plataforma; buffer local e egress único.\n- Um Agent serve métricas, logs e traces; o componente de APM é o trace-agent.\n- `apm_config` no datadog.yaml ou env vars `DD_APM_*` equivalentes.\n- Em contêiner: `DD_APM_NON_LOCAL_TRAFFIC=true` no Agent e `DD_AGENT_HOST` na aplicação.\n- DogStatsD na 8125 UDP é outra coisa: métricas customizadas."
                    }
                ],
                "questions": [
                    {
                        "statement": "Qual porta TCP o componente de APM do Agent usa para receber os traces das bibliotecas de tracing?",
                        "difficulty": "facil",
                        "explanation": "O tracer envia os traces pro Agent local na 8126 TCP. A 8125 UDP é do DogStatsD, usada pra métricas customizadas, e a 4317 aparece no receiver OTLP do Agent, não no caminho do tracer oficial.",
                        "options": [
                            {
                                "text": "8126 TCP",
                                "isCorrect": true
                            },
                            {
                                "text": "8125 UDP",
                                "isCorrect": false
                            },
                            {
                                "text": "4317 gRPC",
                                "isCorrect": false
                            },
                            {
                                "text": "5002 TCP",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "A aplicação roda num contêiner e o Datadog Agent roda em outro, e nenhum trace chega à plataforma. Qual configuração clássica falta?",
                        "difficulty": "facil",
                        "explanation": "Por padrão o Agent aceita traces apenas de localhost, e a aplicação em outro contêiner não é localhost. DD_APM_NON_LOCAL_TRAFFIC=true (ou apm_config.apm_non_local_traffic: true) abre a escuta, com a aplicação apontando DD_AGENT_HOST pro Agent.",
                        "options": [
                            {
                                "text": "DD_APM_NON_LOCAL_TRAFFIC=true no Agent",
                                "isCorrect": true
                            },
                            {
                                "text": "DD_TRACE_SAMPLE_RATE=100 no tracer",
                                "isCorrect": false
                            },
                            {
                                "text": "DD_AGENT_HOST=localhost na aplicação",
                                "isCorrect": false
                            },
                            {
                                "text": "DD_APM_FILTER_TRAFFIC=true no Agent",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "O time envia métricas customizadas pelo DogStatsD e traces pelo tracer, no mesmo host. O que trafega pela porta 8125 UDP?",
                        "difficulty": "medio",
                        "explanation": "A 8125 UDP é a porta do DogStatsD, o canal de métricas, eventos e service checks customizados. Os traces do tracer trafegam na 8126 TCP, e logs não passam por porta de aplicação.",
                        "options": [
                            {
                                "text": "As métricas customizadas do DogStatsD",
                                "isCorrect": true
                            },
                            {
                                "text": "Os traces gerados pelo tracer da aplicação",
                                "isCorrect": false
                            },
                            {
                                "text": "Os logs coletados dos arquivos do host",
                                "isCorrect": false
                            },
                            {
                                "text": "Os checks de integração feitos pelo Agent",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "No datadog.yaml do Agent, qual configuração equivale a DD_APM_NON_LOCAL_TRAFFIC=true?",
                        "difficulty": "medio",
                        "explanation": "As env vars com prefixo DD_APM_ espelham o bloco apm_config do datadog.yaml, e a chave correspondente é apm_non_local_traffic. As outras opções misturam blocos que existem pra outros fins.",
                        "options": [
                            {
                                "text": "apm_config com apm_non_local_traffic: true",
                                "isCorrect": true
                            },
                            {
                                "text": "otlp_config com receiver na porta 4317",
                                "isCorrect": false
                            },
                            {
                                "text": "dogstatsd_config com apm_non_local_traffic: true",
                                "isCorrect": false
                            },
                            {
                                "text": "logs_config com env var DD_LOGS_ENABLED",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Cenário: o time pergunta por que o tracer entrega os traces pro Agent local em vez de enviar direto pra nuvem do Datadog. Qual é a razão de desenho?",
                        "difficulty": "dificil",
                        "explanation": "O Agent acumula em buffer local e concentra a saída: a aplicação não trava em rede longa e o host tem um único egress pra configurar. A nuvem aceita conexões de bibliotecas, e o Agent não pré-agrega spans em métricas na origem.",
                        "options": [
                            {
                                "text": "O Agent faz buffer local e concentra a saída do host",
                                "isCorrect": true
                            },
                            {
                                "text": "O tracer não consegue cifrar os traces no processo",
                                "isCorrect": false
                            },
                            {
                                "text": "A nuvem recusa conexões diretas de bibliotecas",
                                "isCorrect": false
                            },
                            {
                                "text": "O Agent compila as spans em métricas já na origem",
                                "isCorrect": false
                            }
                        ]
                    }
                ]
            },
            {
                "titulo": "Sampling contra retenção",
                "blocks": [
                    {
                        "type": "text",
                        "value": "# Sampling contra retenção\n\nO guia da prova junta os dois assuntos num mesmo domínio de Application Instrumentation, e de propósito: sampling e retenção são as duas torneiras do volume de APM, e as questões trocam uma pela outra o tempo todo. Esta aula separa as duas decisões com régua."
                    },
                    {
                        "type": "quote",
                        "value": "Memória de prova: **sampling (ingestion control) decide o que ENTRA** e conta pro consumo de APM; **retenção decide quanto tempo o trace indexado FICA pesquisável**. E as trace metrics continuam existindo como métricas, independente do sampling."
                    },
                    {
                        "type": "text",
                        "value": "## 1. Duas decisões, dois momentos\n\nUm trace passa por duas peneiras de vida diferente:\n\n1. **Ingestão (sampling)**: no caminho da aplicação pra plataforma, define quais traces chegam. O que não entra não é indexado, não aparece em busca nenhuma e não conta no consumo.\n2. **Retenção**: depois de indexado, define por quanto tempo o trace permanece pesquisável. Expirado o período, ele some da busca, mas as métricas que ele gerou continuam.\n\nA pergunta decisiva pra não cair em distrator: o dado **nunca existiu** (sampling) ou **existiu e expirou** (retenção)?"
                    },
                    {
                        "type": "table",
                        "value": "[[\"Decisão\",\"Onde acontece\",\"Controla\"],[\"Head-based sampling\",\"no tracer, na criação da span\",\"se o trace nasce\"],[\"Tail-based sampling\",\"no fim do trace, em collector ou backend\",\"se o trace completo entra\"],[\"Retenção\",\"nos índices da plataforma\",\"por quanto tempo fica pesquisável\"]]"
                    },
                    {
                        "type": "text",
                        "value": "## 2. Head-based: decide na cabeça\n\nNo **head-based sampling**, a decisão acontece quando a span raiz é criada, dentro do tracer. A taxa global vem de `DD_TRACE_SAMPLE_RATE` (deprecada em tracers como Python e Java); regras por serviço e operação vêm de `DD_TRACE_SAMPLING_RULES`, a forma preferida. A decisão viaja junto com o contexto propagado, então todos os serviços do caminho seguem a mesma sorte.\n\nA virtude é o custo baixo: nada do trace descartado precisa viajar. O defeito é a cegueira: a decisão é tomada **antes** de saber se a requisição vai errar ou demorar."
                    },
                    {
                        "type": "code",
                        "value": "```bash\n# 10% dos traces do processo (legado; preferir as rules abaixo)\nexport DD_TRACE_SAMPLE_RATE=0.1\n\n# regra específica: 100% do checkout\nexport DD_TRACE_SAMPLING_RULES='[{\"service\":\"checkout-api\",\"sample_rate\":1.0}]'\n```"
                    },
                    {
                        "type": "text",
                        "value": "## 3. Tail-based: decide no fim\n\nNo **tail-based sampling**, a decisão espera o trace terminar, com todas as spans em mãos. É a única forma de prometer \"mantenho 100% dos traces com erro e 100% dos mais lentos, e amostro o resto\", porque a decisão enxerga o desfecho. O preço: quem decide precisa segurar o trace inteiro até o fim, o que exige uma camada que vê o trace completo, tipicamente um collector com processador de tail sampling alimentando o Datadog.\n\nSem regras manuais, o Agent aplica um head sampling automático e ainda reserva espaço pra traces de erro e de tráfego raro; o **Adaptive Sampling** ajusta taxas automaticamente pra bater numa meta de volume; a página **Ingestion Control** mostra quem decidiu a amostra de cada serviço."
                    },
                    {
                        "type": "text",
                        "value": "## 4. Ingestion control: o que entra é o que se mede\n\nA página de **Ingestion Control** resume a configuração de ingestão por serviço: quantos traces por segundo entram, qual mecanismo decidiu (automático, regra local, regra remota) e onde ajustar. É a tela de trabalho de quem precisa caber no orçamento de APM sem perder visibilidade dos endpoints críticos.\n\nRegra de bolso que não envelhece: pra reduzir consumo, mexa em sampling; pra manter histórico pesquisável, mexa em retenção. Mexer no errado não resolve o problema que você tem."
                    },
                    {
                        "type": "quote",
                        "value": "Pegadinha recorrente: \"sumiu da busca\" tem duas respostas possíveis. Se nunca chegou a aparecer, foi sampling. Se apareceu e dias depois foi embora, foi retenção expirada."
                    },
                    {
                        "type": "text",
                        "value": "## 5. Trace metrics sobrevivem ao sampling\n\nAs **trace metrics** (latência, erro, throughput por serviço e recurso) são computadas a partir dos traces e vivem como métricas. A documentação é clara: as APM metrics são calculadas com base em todos os traces e não são impactadas pelos controles de ingestão. Por isso o dashboard de 3 meses e o SLO do ano continuam de pé mesmo com uma fatia pequena dos traces indexados: a métrica lembra, o trace detalha."
                    },
                    {
                        "type": "text",
                        "value": "## 6. Resumo da aula\n\n- Sampling decide o que entra (e o que conta no consumo); retenção, quanto tempo fica.\n- Head-based: decisão na criação da span raiz, barata e cega.\n- Tail-based: decisão no fim, consegue garantir erros e lentos.\n- `DD_TRACE_SAMPLING_RULES` é a forma preferida; a taxa global está deprecada em alguns tracers.\n- Trace metrics sobrevivem como métricas além da retenção dos traces."
                    }
                ],
                "questions": [
                    {
                        "statement": "Qual é a divisão de trabalho entre sampling e retenção no APM?",
                        "difficulty": "facil",
                        "explanation": "Sampling decide quais traces entram na plataforma; retenção define por quanto tempo o trace indexado permanece pesquisável. Um corta volume na entrada, o outro corta tempo de vida depois.",
                        "options": [
                            {
                                "text": "Sampling decide o que entra; retenção, quanto tempo fica",
                                "isCorrect": true
                            },
                            {
                                "text": "Sampling define o tempo de vida; retenção, o que coleta",
                                "isCorrect": false
                            },
                            {
                                "text": "Retenção decide quem entra; sampling, o formato final",
                                "isCorrect": false
                            },
                            {
                                "text": "Os dois nomes servem pro mesmo recurso da plataforma",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "No head-based sampling, em que momento a decisão de amostrar é tomada?",
                        "difficulty": "facil",
                        "explanation": "A decisão é tomada na criação da span raiz, dentro do tracer, e viaja com o contexto pro resto do caminho. Decidir no fim ou na indexação é comportamento de tail-based e de retenção, não de head-based.",
                        "options": [
                            {
                                "text": "Na criação da span raiz, dentro do tracer",
                                "isCorrect": true
                            },
                            {
                                "text": "No fim do trace, com todas as spans em mãos",
                                "isCorrect": false
                            },
                            {
                                "text": "Na indexação, já dentro da plataforma Datadog",
                                "isCorrect": false
                            },
                            {
                                "text": "No Agent, depois de receber o trace completo",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "O time quer manter 100% dos traces com erro e os traces mais lentos, com amostra baixa no restante. Qual mecanismo entrega isso por natureza?",
                        "difficulty": "medio",
                        "explanation": "O tail-based espera o trace terminar e decide com o desfecho em mãos, então pode garantir todos os erros e os mais lentos. Head-based decide antes de conhecer o resultado, e retenção e monitor não controlam ingestão.",
                        "options": [
                            {
                                "text": "Tail-based sampling, que decide no fim do trace",
                                "isCorrect": true
                            },
                            {
                                "text": "Head-based sampling com a taxa global em 100%",
                                "isCorrect": false
                            },
                            {
                                "text": "Retenção estendida no índice de traces da conta",
                                "isCorrect": false
                            },
                            {
                                "text": "Um monitor de erro com notificação em tempo real",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Depois de apertar o sampling pra controlar o consumo de APM, os dashboards de latência por serviço seguem populados. Por quê?",
                        "difficulty": "medio",
                        "explanation": "As trace metrics são computadas a partir dos traces e sobrevivem como métricas; a documentação afirma que não são impactadas pelos controles de ingestão. O dashboard bebe da métrica, não do trace indexado.",
                        "options": [
                            {
                                "text": "As trace metrics seguem computadas e retidas como métricas",
                                "isCorrect": true
                            },
                            {
                                "text": "O Live Search guarda todo o histórico bruto dos traces",
                                "isCorrect": false
                            },
                            {
                                "text": "O Agent arquiva em disco os traces que o sampling descartou",
                                "isCorrect": false
                            },
                            {
                                "text": "A retenção dos índices cresceu junto com o sampling",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Cenário: com DD_TRACE_SAMPLE_RATE em 10%, erros raros somem da busca justamente durante os incidentes. Qual é a causa e a correção natural?",
                        "difficulty": "dificil",
                        "explanation": "O head-based decide na cabeça, antes de saber que a requisição terminará em erro, então 10% joga fora incidentes inteiros. A correção natural são regras por serviço ou recurso, ou tail-based, que só descarta depois de ver o desfecho.",
                        "options": [
                            {
                                "text": "A decisão na cabeça ignora o desfecho; use regras ou tail",
                                "isCorrect": true
                            },
                            {
                                "text": "A retenção do índice expirou; estenda o período na conta",
                                "isCorrect": false
                            },
                            {
                                "text": "O Agent derruba traces de erro; abra a porta 8125",
                                "isCorrect": false
                            },
                            {
                                "text": "O Live Search desligou; troque pro Retained Search",
                                "isCorrect": false
                            }
                        ]
                    }
                ]
            },
            {
                "titulo": "Unified service tagging",
                "blocks": [
                    {
                        "type": "text",
                        "value": "# Unified service tagging\n\nTrês tags pequenas que sustentam metade das features de APM: env, service e version. Esta aula mostra o trio do unified service tagging, como configurar em código, contêiner e Kubernetes, e o que exatamente ele habilita na plataforma."
                    },
                    {
                        "type": "quote",
                        "value": "A prova cobra o trio: **env, service, version** (`DD_ENV`, `DD_SERVICE`, `DD_VERSION`) iguais em **traces, métricas, logs e profiles**. É o pré-requisito do deployment tracking e da correlação entre pilares."
                    },
                    {
                        "type": "text",
                        "value": "## 1. As três tags e o que respondem\n\n- **env**: em qual ambiente o dado nasceu (production, staging).\n- **service**: qual serviço emitiu (pagamento-api, checkout-api).\n- **version**: qual versão do build está rodando (1.42.0).\n\nSozinhas são úteis; as três juntas e **idênticas nos quatro pilares** é o que a Datadog chama de unified service tagging. Sem uniformidade, cada tela filtra por um nome diferente e a correlação quebra na mão do usuário."
                    },
                    {
                        "type": "table",
                        "value": "[[\"Tag\",\"Env var\",\"Responde a pergunta\"],[\"env\",\"DD_ENV\",\"em qual ambiente roda\"],[\"service\",\"DD_SERVICE\",\"qual serviço emitiu o dado\"],[\"version\",\"DD_VERSION\",\"qual build está em execução\"]]"
                    },
                    {
                        "type": "code",
                        "value": "```bash\nexport DD_ENV=production\nexport DD_SERVICE=pagamento-api\nexport DD_VERSION=1.42.0\n\nddtrace-run python app.py\n```"
                    },
                    {
                        "type": "text",
                        "value": "## 2. O que a unificação habilita\n\nCom o trio completo:\n\n- **Deployment Tracking** separa a performance por versão e aponta qual deploy regrediu.\n- A correlação atravessa pilares: do trace pros logs daquele serviço e minuto, da métrica pros traces do intervalo, do profile pro serviço naquela versão.\n- Dashboards e monitores filtram por env sem ambiguidade entre produção e staging.\n\nSem `version`, o deployment tracking não tem o que comparar; sem `env`, staging polui a leitura de produção. O trio é tudo ou quase nada: duas tags entregam metade da feature."
                    },
                    {
                        "type": "code",
                        "value": "```yaml\n# manifesto do pod: labels colhidas pelo Agent, env vars pro tracer\nmetadata:\n  labels:\n    env: production\n    service: pagamento-api\n    version: \"1.42.0\"\nspec:\n  containers:\n    - name: app\n      env:\n        - name: DD_ENV\n          value: production\n        - name: DD_SERVICE\n          value: pagamento-api\n        - name: DD_VERSION\n          value: \"1.42.0\"\n```"
                    },
                    {
                        "type": "text",
                        "value": "## 3. Contêineres e Kubernetes\n\nDuas vias se completam:\n\n1. **Env vars do contêiner** (`DD_ENV`, `DD_SERVICE`, `DD_VERSION`) alimentam o tracer e valem pra qualquer runtime.\n2. **Labels do pod** com as chaves `env`, `service` e `version`: o Agent do node colhe e aplica nos dados que ele mesmo coleta daquele pod, como métricas e logs.\n\nNo Docker puro, o mesmo papel é das labels de imagem e de contêiner no formato `com.datadoghq.tags.env` e irmãs. Em qualquer desenho, o valor de version deve sair do pipeline de CI, não da mão de quem sobe o pod."
                    },
                    {
                        "type": "quote",
                        "value": "Pegadinha de prova: unified service tagging pede o **trio completo**. Alternativa que cita só env e service, ou que mistura hostname no lugar de version, não habilita deployment tracking."
                    },
                    {
                        "type": "text",
                        "value": "## 4. Resumo da aula\n\n- env, service e version iguais em traces, métricas, logs e profiles.\n- `DD_ENV`, `DD_SERVICE`, `DD_VERSION` no processo; labels env, service e version no pod.\n- O trio habilita deployment tracking e a correlação entre pilares.\n- version nasce no CI; sem ela, não há comparação entre deploys."
                    }
                ],
                "questions": [
                    {
                        "statement": "Quais são as três tags do unified service tagging?",
                        "difficulty": "facil",
                        "explanation": "O unified service tagging usa env, service e version como tags padrão em todos os pilares. Host e cluster são infraestrutura, e operation e resource são campos da span, não o trio da unificação.",
                        "options": [
                            {
                                "text": "env, service e version",
                                "isCorrect": true
                            },
                            {
                                "text": "host, env e cluster",
                                "isCorrect": false
                            },
                            {
                                "text": "service, operation e resource",
                                "isCorrect": false
                            },
                            {
                                "text": "env, team e datacenter",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Qual trio de variáveis de ambiente configura o unified service tagging no tracer?",
                        "difficulty": "facil",
                        "explanation": "DD_ENV, DD_SERVICE e DD_VERSION são as variáveis canônicas do trio. As demais opções misturam nomes de campos e prefixos que não existem nesse papel.",
                        "options": [
                            {
                                "text": "DD_ENV, DD_SERVICE e DD_VERSION",
                                "isCorrect": true
                            },
                            {
                                "text": "DD_HOST, DD_CLUSTER e DD_REGION",
                                "isCorrect": false
                            },
                            {
                                "text": "DD_TAG, DD_NAME e DD_BUILD",
                                "isCorrect": false
                            },
                            {
                                "text": "DD_APP, DD_TEAM e DD_STAGE",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "O que o unified service tagging habilita quando o trio está igual nos quatro pilares?",
                        "difficulty": "medio",
                        "explanation": "Com o trio unificado, a plataforma correlaciona traces, métricas, logs e profiles e liga o deployment tracking por versão. O trio não altera retenção, coleta de logs nem troca de biblioteca.",
                        "options": [
                            {
                                "text": "A correlação entre pilares e o deployment tracking",
                                "isCorrect": true
                            },
                            {
                                "text": "O aumento automático da retenção dos traces indexados",
                                "isCorrect": false
                            },
                            {
                                "text": "A coleta de logs em contêineres sem o Agent no host",
                                "isCorrect": false
                            },
                            {
                                "text": "A troca do tracer oficial pelo SDK do OTel",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "O Deployment Tracking mostra o serviço sem separar por versão. Qual tag está faltando na prática?",
                        "difficulty": "medio",
                        "explanation": "O deployment tracking compara versões, então sem a tag version não há o que separar. Ela entra por DD_VERSION no processo ou pela label version do pod.",
                        "options": [
                            {
                                "text": "version, via DD_VERSION ou label do pod",
                                "isCorrect": true
                            },
                            {
                                "text": "env, via DD_ENV no processo do Agent",
                                "isCorrect": false
                            },
                            {
                                "text": "resource, via anotação no manifesto",
                                "isCorrect": false
                            },
                            {
                                "text": "hostname, via DD_HOST no contêiner",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Cenário: dezenas de pods em Kubernetes, sem mexer em código de aplicação. Como o time propaga env, service e version pros traces, métricas e logs?",
                        "difficulty": "dificil",
                        "explanation": "As labels env, service e version no pod são colhidas pelo Agent pros dados que ele coleta, e as env vars do contêiner alimentam o tracer. Assim os quatro pilares recebem o trio sem alterar código.",
                        "options": [
                            {
                                "text": "Labels env, service e version no pod e env vars no contêiner",
                                "isCorrect": true
                            },
                            {
                                "text": "Renomear cada pod com o trio no hostname do cluster",
                                "isCorrect": false
                            },
                            {
                                "text": "Editar o datadog.yaml de cada node com as três chaves",
                                "isCorrect": false
                            },
                            {
                                "text": "Criar um dashboard por serviço com template variable por pod",
                                "isCorrect": false
                            }
                        ]
                    }
                ]
            },
            {
                "titulo": "OpenTelemetry no caminho",
                "blocks": [
                    {
                        "type": "text",
                        "value": "# OpenTelemetry no caminho\n\nO módulo 1 apresentou o OpenTelemetry como o caminho comunitário; esta aula desce ao desenho prático. O Datadog ingere OTLP de duas formas: direto no Agent, com um receiver habilitado, ou por um OTel Collector com exporter Datadog na ponta."
                    },
                    {
                        "type": "quote",
                        "value": "A prova pergunta **quando cada desenho**: **OTLP no Agent** aproveita o Agent que já existe no host; **Collector intermediário** quando a exigência é padronização neutra, egress único e enrichment centralizado. Em ambos, os resource attributes viram service, env e version."
                    },
                    {
                        "type": "text",
                        "value": "## 1. Por que OTel entra no desenho\n\nTimes adotam OpenTelemetry por razões que não são sobre o Datadog: neutralidade de vendor, um único SDK pra vários backends, ou linguagens onde o tracer oficial é menos maduro. O desenho Datadog aceita esse mundo: o protocolo OTLP é ingerido nativamente, sem tradução manual, e segue pelo pipeline de APM como qualquer trace."
                    },
                    {
                        "type": "text",
                        "value": "## 2. OTLP direto no Agent\n\nO Agent tem um **receiver OTLP** desligado por padrão. Habilitado, ele escuta OTLP em gRPC e HTTP e traduz pro pipeline Datadog: um Agent por host passa a servir o tracer oficial e os SDKs OTel da vizinhança, com buffer local e um ponto só de configuração.\n\nA configuração vive em `otlp_config.receiver` no datadog.yaml (ou nas env vars `DD_OTLP_CONFIG_*` em contêiner), e o endpoint precisa escutar num endereço alcançável pelas aplicações, não só em localhost."
                    },
                    {
                        "type": "code",
                        "value": "```yaml\n# datadog.yaml: receiver OTLP do Agent\notlp_config:\n  receiver:\n    protocols:\n      grpc:\n        endpoint: 0.0.0.0:4317\n      http:\n        endpoint: 0.0.0.0:4318\n```"
                    },
                    {
                        "type": "text",
                        "value": "## 3. Collector com exporter Datadog\n\nA alternativa é o desenho com **OTel Collector** entre as aplicações e o Datadog: os SDKs mandam OTLP pro collector, e o exporter Datadog entrega na plataforma com a API key da conta. Ganhos: processamento central (enrichment, filtragem, tail sampling), roteamento pra mais de um destino e um egress só. Custos: uma peça a mais pra operar, versionar e monitorar.\n\nÉ o desenho natural de quem já padronizou em OTel ou tem exigência de rede que proíbe saídas espalhadas."
                    },
                    {
                        "type": "code",
                        "value": "```yaml\n# trecho do otel-collector-config.yaml\nexporters:\n  datadog:\n    api:\n      key: ${env:DD_API_KEY}\n      site: datadoghq.com\n\nservice:\n  pipelines:\n    traces:\n      receivers: [otlp]\n      exporters: [datadog]\n```"
                    },
                    {
                        "type": "table",
                        "value": "[[\"Desenho\",\"Fluxo\",\"Quando escolher\"],[\"ddtrace first-class\",\"tracer -> Agent -> Datadog\",\"features completas do tracer oficial\"],[\"OTLP no Agent\",\"SDK OTel -> Agent -> Datadog\",\"Agent já instalado, um host serve tudo\"],[\"Collector intermediário\",\"SDK OTel -> Collector -> Datadog\",\"egress único e enrichment central\"]]"
                    },
                    {
                        "type": "text",
                        "value": "## 4. O mapeamento de resource attributes\n\nO dado OTel não chega com as tags Datadog nativas; o pipeline mapeia os **resource attributes**:\n\n- `service.name` vira a tag **service**.\n- `deployment.environment.name` (antes `deployment.environment`) vira a tag **env**.\n- `service.version` vira a tag **version**.\n\nSem esses attributes, os traces caem num nome de serviço genérico, sem ambiente e sem versão: o unified service tagging da aula anterior desmorona e o deployment tracking não compara nada. Configurar resource no SDK é parte da entrega, não um enfeite."
                    },
                    {
                        "type": "quote",
                        "value": "Pegadinha: habilitar OTLP no Agent **não substitui** o tracer oficial; profiling e alguns recursos continuam no ddtrace first-class. E o Collector não é obrigatório: é uma escolha de arquitetura, não um requisito do Datadog."
                    },
                    {
                        "type": "text",
                        "value": "## 5. Resumo da aula\n\n- O Agent recebe OTLP direto com o receiver em `otlp_config.receiver` (gRPC 4317, HTTP 4318).\n- Alternativa: OTel Collector com exporter Datadog e a API key da conta.\n- `service.name`, `deployment.environment.name` e `service.version` viram service, env e version.\n- Receiver no Agent pra simplicidade; Collector pra egress único e enrichment central."
                    }
                ],
                "questions": [
                    {
                        "statement": "Além de receber traces do tracer oficial, o que o Datadog Agent pode fazer com OTLP?",
                        "difficulty": "facil",
                        "explanation": "O Agent tem um receiver OTLP que, habilitado em otlp_config.receiver, ingere OTLP de gRPC e HTTP e traduz pro pipeline Datadog. Ele não bloqueia OTLP nem exige tradução manual.",
                        "options": [
                            {
                                "text": "Receber OTLP direto por um receiver no Agent",
                                "isCorrect": true
                            },
                            {
                                "text": "Bloquear OTLP até instalar o SDK do ddtrace",
                                "isCorrect": false
                            },
                            {
                                "text": "Traduzir spans do formato Datadog pro OTel",
                                "isCorrect": false
                            },
                            {
                                "text": "Substituir o exporter Datadog do Collector",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "No caminho OTLP até o Datadog, a resource attribute service.name se torna o quê?",
                        "difficulty": "facil",
                        "explanation": "O mapeamento de resource attributes transforma service.name na tag service do Datadog. Env e version vêm de deployment.environment.name e service.version, respectivamente.",
                        "options": [
                            {
                                "text": "A tag service do Datadog",
                                "isCorrect": true
                            },
                            {
                                "text": "A tag env do Datadog",
                                "isCorrect": false
                            },
                            {
                                "text": "O nome do host no APM",
                                "isCorrect": false
                            },
                            {
                                "text": "A operation da span raiz",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Quais endpoints o receiver OTLP do Agent costuma habilitar para gRPC e HTTP?",
                        "difficulty": "medio",
                        "explanation": "Os endpoints padrão do ecossistema OTel são 4317 pra gRPC e 4318 pra HTTP, e o receiver do Agent segue esses números. A 8126 é do tracer Datadog e a 8125 é DogStatsD.",
                        "options": [
                            {
                                "text": "4317 pra gRPC e 4318 pra HTTP",
                                "isCorrect": true
                            },
                            {
                                "text": "8126 pra gRPC e 8125 pra HTTP",
                                "isCorrect": false
                            },
                            {
                                "text": "4318 pra gRPC e 4317 pra HTTP",
                                "isCorrect": false
                            },
                            {
                                "text": "9516 pra gRPC e 443 pra HTTP",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Quando o desenho com OTel Collector intermediário ganha do OTLP direto no Agent?",
                        "difficulty": "medio",
                        "explanation": "O Collector intermediário centraliza processamento, roteamento e a saída de rede num ponto só, que é o que egress único pede. Se já existe Agent no host e nada mais se quer, OTLP no Agent é mais simples.",
                        "options": [
                            {
                                "text": "Quando se quer egress único e enrichment centralizado",
                                "isCorrect": true
                            },
                            {
                                "text": "Quando a aplicação já usa o tracer ddtrace oficial",
                                "isCorrect": false
                            },
                            {
                                "text": "Quando não existe nenhum Agent no cluster inteiro",
                                "isCorrect": false
                            },
                            {
                                "text": "Quando o objetivo é reduzir a contagem de spans",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Cenário: um app com SDK OTel aparece no Datadog com nome de serviço genérico e sem ambiente. Qual é a causa provável?",
                        "difficulty": "dificil",
                        "explanation": "Sem resource attributes configurados no SDK, o pipeline não tem de onde tirar service, env e version, e tudo cai num nome genérico. Endpoint em localhost e site errado são problemas de entrega, não de identidade do dado.",
                        "options": [
                            {
                                "text": "Faltam resource attributes como service.name e deployment.environment.name",
                                "isCorrect": true
                            },
                            {
                                "text": "O receiver OTLP do Agent está escutando apenas em localhost na 4317",
                                "isCorrect": false
                            },
                            {
                                "text": "O Collector intermediário não tem o processador de batching configurado",
                                "isCorrect": false
                            },
                            {
                                "text": "A API key do exporter Datadog está apontando pro site errado da conta",
                                "isCorrect": false
                            }
                        ]
                    }
                ]
            },
            {
                "titulo": "Segurança dos dados de tracing",
                "blocks": [
                    {
                        "type": "text",
                        "value": "# Segurança dos dados de tracing\n\nÚltimo tópico pesado do domínio Application Instrumentation: data security. A instrumentação enxerga tudo que a aplicação toca, e o trace sai da borda da empresa. Esta aula é sobre o que vaza, o que a plataforma mascara por padrão e o que cabe a você configurar."
                    },
                    {
                        "type": "quote",
                        "value": "Princípio de prova: **instrumentação é código que vê tudo; trate o que ela emite**. Query strings, headers, corpo e queries de banco podem conter segredos. Obfuscar no Agent e no SDK age antes do dado sair; o Sensitive Data Scanner age na ingestão, como rede de segurança."
                    },
                    {
                        "type": "text",
                        "value": "## 1. O que pode vazar num trace\n\nSem cuidado, a span carrega mais do que duração:\n\n- **URL com query string**: tokens e emails em `http.url`.\n- **Headers** coletados como tags de span.\n- **Query de banco** com literais de CPF, email e cartão.\n- **Stack traces** com dados do negócio no meio.\n- **Tags custom** que o próprio time pendura com valores da request.\n\nA pergunta de arquitetura é sempre a mesma: esse dado precisa viajar, ou ele só está aí porque foi fácil pendurar?"
                    },
                    {
                        "type": "text",
                        "value": "## 2. Query string: máscara por padrão, regex própria se preciso\n\nPor padrão, o tracer analisa a query string da URL e mascara os pares chave-valor de cara suspeita. Quem quiser a própria heurística define a regex em `DD_TRACE_OBFUSCATION_QUERY_STRING_REGEXP`: o que casar vira `<redacted>`. E se a query string não interessa em absoluto, `DD_HTTP_SERVER_TAG_QUERY_STRING=false` faz o tracer nem coletá-la."
                    },
                    {
                        "type": "code",
                        "value": "```bash\n# máscara customizada de chaves sensíveis na query string\nexport DD_TRACE_OBFUSCATION_QUERY_STRING_REGEXP='(?i)(token|password|api_key|senha)=[^&]*'\n\n# ou nem coletar a query string nas spans de servidor HTTP\nexport DD_HTTP_SERVER_TAG_QUERY_STRING=false\n```"
                    },
                    {
                        "type": "text",
                        "value": "## 3. Obfuscação no Agent: o que já vem ligado\n\nO Agent limpa boa parte antes de encaminhar:\n\n- **SQL**: literais numéricos e strings viram `?` no resource da span.\n- **MongoDB, Redis, Elasticsearch e Memcached**: obfuscados por padrão.\n- **Números de cartão**: varredura padrão nos metadados da span.\n- **HTTP URL**: não é obfuscada por padrão; dá pra ligar `remove_query_string` e `remove_paths_with_digits`.\n\nO bloco mora em `apm_config.obfuscation` no datadog.yaml, com espelho em env vars `DD_APM_OBFUSCATION_*`."
                    },
                    {
                        "type": "code",
                        "value": "```yaml\napm_config:\n  obfuscation:\n    http:\n      remove_query_string: true\n      remove_paths_with_digits: true\n    credit_cards:\n      enabled: true\n```"
                    },
                    {
                        "type": "text",
                        "value": "## 4. Replace tags: regras de substituição e remoção\n\nPra lavar tags específicas, o Agent aplica regras `replace_tags` (no datadog.yaml ou `DD_APM_REPLACE_TAGS` em contêiner). Cada regra tem `name` (a tag, `*` pra todas, `resource.name` pro resource), `pattern` (regex) e `repl` (o substituto); **sem repl, o valor some**.\n\nÉ a ferramenta certa quando o segredo já está numa tag conhecida, como mascarar tokens em `http.url` ou sequências de dígitos em `error.message`."
                    },
                    {
                        "type": "code",
                        "value": "```yaml\napm_config:\n  replace_tags:\n    - name: \"http.url\"\n      pattern: \"token/(.*)\"\n      repl: \"?\"\n    - name: \"error.message\"\n      pattern: \"[0-9]{10}\"\n      repl: \"[REDACTED]\"\n```"
                    },
                    {
                        "type": "text",
                        "value": "## 5. A span custom é responsabilidade de quem a escreve\n\nA obfuscação padrão cobre o que as integrações conhecem; ela não adivinha o que o seu código pendura na span. Regra de código: dado sensível não vira tag, ponto. E pra tráfego que não presta pra observabilidade, como health checks, o `ignore_resources` no Agent nem deixa o trace seguir."
                    },
                    {
                        "type": "code",
                        "value": "```python\nwith tracer.trace(\"pagamento.processar\") as span:\n    # errado: segredo viajando dentro do trace\n    span.set_tag(\"cartao.numero\", numero)\n\n    # certo: só o que agrega na investigação\n    span.set_tag(\"cartao.bandeira\", bandeira)\n    span.set_tag(\"checkout.pais\", pais)\n```"
                    },
                    {
                        "type": "quote",
                        "value": "Pegadinha de prova: a obfuscação padrão do Agent **não cobre tags customizadas** da aplicação. Se a questão fala de dado sensível em span criada pelo próprio time, a resposta envolve código, replace_tags ou Sensitive Data Scanner, nunca \"o padrão já resolve\"."
                    },
                    {
                        "type": "text",
                        "value": "## 6. Resumo da aula\n\n- Trace carrega query string, headers, corpo e query de banco: risco real de PII.\n- Query string mascarada por padrão; regex própria em `DD_TRACE_OBFUSCATION_QUERY_STRING_REGEXP`.\n- Agent obfusca SQL, Redis, MongoDB, Elasticsearch, Memcached e cartões por padrão.\n- `replace_tags` substitui ou remove valores de tags específicas.\n- Span custom com segredo é bug do código, não problema da plataforma."
                    }
                ],
                "questions": [
                    {
                        "statement": "Que tipo de dado sensível um trace pode carregar se ninguém configurar segurança?",
                        "difficulty": "facil",
                        "explanation": "URLs com query string, headers, trechos de corpo e queries de banco podem virar metadados de span com dados sensíveis. Duração e timestamp não carregam PII.",
                        "options": [
                            {
                                "text": "Query strings, headers e trechos de corpo",
                                "isCorrect": true
                            },
                            {
                                "text": "Somente nomes de serviço e de operação",
                                "isCorrect": false
                            },
                            {
                                "text": "Apenas duração e timestamp das spans",
                                "isCorrect": false
                            },
                            {
                                "text": "Nada além de métricas agregadas do host",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Qual variável de ambiente customiza a regex que mascara valores suspeitos na query string?",
                        "difficulty": "facil",
                        "explanation": "DD_TRACE_OBFUSCATION_QUERY_STRING_REGEXP define a regex que substitui os pares suspeitos por <redacted>. A DD_APM_OBFUSCATION_HTTP_REMOVE_QUERY_STRING remove a query inteira no Agent, e DD_HTTP_SERVER_TAG_QUERY_STRING desliga a coleta.",
                        "options": [
                            {
                                "text": "DD_TRACE_OBFUSCATION_QUERY_STRING_REGEXP",
                                "isCorrect": true
                            },
                            {
                                "text": "DD_APM_OBFUSCATION_HTTP_REMOVE_QUERY_STRING",
                                "isCorrect": false
                            },
                            {
                                "text": "DD_TRACE_OBFUSCATION_QUERY_STRING_RULES",
                                "isCorrect": false
                            },
                            {
                                "text": "DD_HTTP_SERVER_TAG_QUERY_STRING_REGEXP",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "A query SELECT data FROM table WHERE key=123 LIMIT 10 vira o que no resource da span após a obfuscação do Agent?",
                        "difficulty": "medio",
                        "explanation": "A obfuscação SQL do Agent troca literais por ?, preservando a forma da query sem os valores. As opções com 123 mantêm o valor, e a que troca tudo por ? perde a forma.",
                        "options": [
                            {
                                "text": "SELECT data FROM table WHERE key = ? LIMIT ?",
                                "isCorrect": true
                            },
                            {
                                "text": "SELECT data FROM table WHERE key = 123 LIMIT ?",
                                "isCorrect": false
                            },
                            {
                                "text": "SELECT ? FROM ? WHERE key = ? LIMIT ?",
                                "isCorrect": false
                            },
                            {
                                "text": "A query original, sem nenhuma alteração",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "O time precisa eliminar o valor da tag error.stack antes que o trace chegue ao Datadog. Qual configuração resolve no Agent?",
                        "difficulty": "medio",
                        "explanation": "Uma regra em apm_config.replace_tags com name error.stack e um pattern que casa tudo remove o valor; sem repl, a tag some. Desligar o APM ou criar monitor não altera o conteúdo do trace.",
                        "options": [
                            {
                                "text": "Uma regra em apm_config.replace_tags pra tag error.stack",
                                "isCorrect": true
                            },
                            {
                                "text": "Desligar a coleta com apm_config.enabled: false no Agent",
                                "isCorrect": false
                            },
                            {
                                "text": "Criar um monitor de trace analytics com filtro de tag",
                                "isCorrect": false
                            },
                            {
                                "text": "Reenviar os traces pelo DogStatsD na porta UDP 8125",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Cenário: um token de API aparece em http.url de spans que o próprio time cria. Qual é a primeira linha de defesa?",
                        "difficulty": "dificil",
                        "explanation": "A primeira linha é não pendurar o segredo na span custom, e a segunda é uma regra replace_tags na tag http.url. A obfuscação padrão cobre integrações conhecidas, não tags que o próprio time cria.",
                        "options": [
                            {
                                "text": "Tirar o segredo do código da span e aplicar replace_tags na http.url",
                                "isCorrect": true
                            },
                            {
                                "text": "Confiar na obfuscação padrão, que também cobre tags customizadas",
                                "isCorrect": false
                            },
                            {
                                "text": "Aumentar a retenção do índice e aguardar o token expirar",
                                "isCorrect": false
                            },
                            {
                                "text": "Criar um dashboard restrito só pra equipe de segurança visualizar",
                                "isCorrect": false
                            }
                        ]
                    }
                ]
            }
        ]
    },
    {
        "titulo": "Módulo 4 - Descobrindo com APM",
        "aulas": [
            {
                "titulo": "Services e o Service Catalog",
                "blocks": [
                    {
                        "type": "text",
                        "value": "# Services e o Service Catalog\n\nO domínio Insight Discovery da prova começa pela porta de entrada do APM: a lista de serviços e o catálogo que organiza eles. Esta aula percorre o caminho que o examinador espera: da lista APM > Services, passando pelo service page, até o Service Catalog com metadata de dono e pipeline."
                    },
                    {
                        "type": "quote",
                        "value": "A prova cobra a leitura da lista (**requests, errors, latency** por serviço), o que abre ao clicar num serviço, e o **Service Catalog** como inventário central com metadata. No guia oficial, o nome do tópico é **Software Catalog**."
                    },
                    {
                        "type": "text",
                        "value": "## 1. A lista de services\n\nTodo serviço que emite spans aparece na lista **APM > Services**, hoje integrada ao Catalog da plataforma. Para cada serviço, a lista resume as três medidas canônicas:\n\n- **Requests**: quantas requisições atravessaram o serviço (hits).\n- **Errors**: quantas falharam.\n- **Latency**: quanto tempo levou, nos percentis que você escolher.\n\nA lista nasce da telemetria, sem cadastro manual. O Datadog identifica o **tipo** do serviço pelo `span.type` (web, db, cache, custom, entre outros), o que separa web services de bancos e caches na filtragem."
                    },
                    {
                        "type": "table",
                        "value": "[[\"Coluna da lista\",\"O que mostra\",\"De onde vem\"],[\"Requests (hits)\",\"volume de requisições\",\"trace metrics\"],[\"Errors\",\"quantidade e taxa de erro\",\"trace metrics\"],[\"Latency (p95/p99)\",\"tempo de resposta por percentil\",\"trace metrics\"],[\"Type\",\"web, db, cache, custom\",\"span.type da span\"]]"
                    },
                    {
                        "type": "text",
                        "value": "## 2. Ao clicar num serviço\n\nO service page concentra as visões que a investigação precisa:\n\n- **Resources**: endpoints e queries do serviço, ordenáveis por requests, latency e errors.\n- **Traces**: a busca de traces já filtrada por service, env e operation.\n- **Dependencies**: o mapa de dependências com o tráfego de subida e descida, alimentado por APM metrics.\n- **Deployments**: versões ativas no período, com tipos de erro novos por versão (aprofundado no módulo 5).\n- **Error Tracking e Security**: issues agrupadas e sinais de ataque do serviço.\n\nÉ o hub da descoberta: do agregado (gráficos) ao detalhe (trace) sem sair da tela."
                    },
                    {
                        "type": "text",
                        "value": "## 3. Os gráficos prontos\n\nO service page traz out of the box: **Requests and Errors** (hits e erros ao longo do tempo), **Errors** (por versão, por segundo, em porcentagem), **Latency** (percentis, distribuição, Apdex) e **Avg time per request** (tempo gasto em cada serviço downstream). Cada gráfico exporta pra um dashboard existente com um clique no canto superior."
                    },
                    {
                        "type": "quote",
                        "value": "Pegadinha: o service page mostra o AGREGADO por serviço. A resposta do tipo \"qual span comeu o tempo\" nunca está na lista; está no trace. A lista aponta QUEM, o trace mostra PORQUÊ."
                    },
                    {
                        "type": "text",
                        "value": "## 4. O Service Catalog\n\nO **Service Catalog** é o inventário central da organização. Cada serviço aparece com a saúde de APM E com **metadata**: team dono, contato de oncall, repositório, pipelines de CI/CD, links de documentação. Essa metadata chega de três formas:\n\n1. **Descoberta por telemetria**: serviços detectados pelos próprios traces que emitem.\n2. **Declaração**: entity definition em YAML ou pela API, com dono e links.\n3. **Importação**: de fontes como Backstage ou ServiceNow.\n\nSem o catálogo, a pergunta \"quem cuida desse serviço?\" em pleno incidente depende da memória das pessoas."
                    },
                    {
                        "type": "table",
                        "value": "[[\"Metadata\",\"Pergunta que responde\"],[\"Team / owner\",\"quem é o dono do serviço\"],[\"On-call\",\"quem acionar durante o incidente\"],[\"Repository\",\"onde está o código do serviço\"],[\"CI/CD pipeline\",\"onde o deploy é construído\"]]"
                    },
                    {
                        "type": "text",
                        "value": "## 5. Saúde do serviço contra catálogo\n\nDuas telas que a prova mistura em distrator:\n\n- A **saúde do serviço** (service health) resume sinais operacionais em tempo real: monitors disparados, incidentes ativos e Watchdog Insights, com status Critical, Warning ou Ok. Aparece na lista, no service page e nos mapas de dependência.\n- O **Service Catalog** guarda a metadata declarativa: dono, oncall, repositório, pipelines, e visões de reliability, performance e security por entidade.\n\nSaúde responde \"como o serviço está?\"; catálogo responde \"de quem é e onde vive?\"."
                    },
                    {
                        "type": "quote",
                        "value": "Na prova, Software Catalog é o nome do tópico do guia e cobre o inventário com metadata. Se a questão pedir oncall, repositório ou pipeline, é catálogo. Se pedir taxa de erro e latência agora, é a lista ou o service page."
                    },
                    {
                        "type": "text",
                        "value": "## 6. Resumo da aula\n\n- Lista APM > Services: requests, errors e latency por serviço, nascida da telemetria.\n- Clicar abre resources, traces, dependências, deployments e error tracking.\n- Service Catalog: inventário com dono, oncall, repositório e pipelines.\n- Saúde mostra sinais operacionais; catálogo mostra metadata declarativa."
                    }
                ],
                "questions": [
                    {
                        "statement": "Na lista APM > Services, quais medidas resumem cada serviço por padrão?",
                        "difficulty": "facil",
                        "explanation": "Resolução: a lista mostra requests (hits), errors e latency por serviço, as medidas canônicas do APM vindas das trace metrics. CPU, disco e uptime são medidas de infraestrutura, não dessa lista.",
                        "options": [
                            {
                                "text": "Requests, errors e latency",
                                "isCorrect": true
                            },
                            {
                                "text": "CPU, memória e disco do host",
                                "isCorrect": false
                            },
                            {
                                "text": "Uptime, threads e GC do processo",
                                "isCorrect": false
                            },
                            {
                                "text": "Logs, traces e profiles do dia",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Um novo engenheiro precisa descobrir quem é o time responsável e qual o repositório de um serviço que começou a falhar. Onde o APM guarda essa metadata?",
                        "difficulty": "facil",
                        "explanation": "Resolução: dono, oncall, repositório e pipeline são metadata declarativa, e o Service Catalog (Software Catalog no guia da prova) é o inventário que as guarda. Lista de traces e gráficos de APM mostram performance, não posse.",
                        "options": [
                            {
                                "text": "No Service Catalog, o inventário central de serviços",
                                "isCorrect": true
                            },
                            {
                                "text": "Na lista de traces indexados pela última hora do serviço",
                                "isCorrect": false
                            },
                            {
                                "text": "No gráfico de latência comparado entre as versões",
                                "isCorrect": false
                            },
                            {
                                "text": "No painel de CPU do host onde o processo está rodando",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Ao clicar em um serviço na lista de Services, quais visões ficam disponíveis para a investigação?",
                        "difficulty": "medio",
                        "explanation": "Resolução: o service page reúne resources (endpoints e queries), a busca de traces já filtrada, o mapa de dependências e o deployment tracking, entre outras abas. Flame graph abre por trace, e editor de código não existe no APM.",
                        "options": [
                            {
                                "text": "Resources, traces, dependências e deployments",
                                "isCorrect": true
                            },
                            {
                                "text": "Somente o flame graph de um trace escolhido",
                                "isCorrect": false
                            },
                            {
                                "text": "A lista de hosts e o inventário de rede física",
                                "isCorrect": false
                            },
                            {
                                "text": "O editor de código do repositório do projeto",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Qual é a diferença entre a tela de saúde do serviço e o Service Catalog?",
                        "difficulty": "medio",
                        "explanation": "Resolução: a saúde condensa sinais operacionais (monitors, incidentes, Watchdog Insights) num status; o catálogo registra a metadata declarativa do serviço, como dono, oncall e repositório. Uma responde como está, a outra de quem é.",
                        "options": [
                            {
                                "text": "A saúde resume sinais operacionais; o catálogo guarda metadata",
                                "isCorrect": true
                            },
                            {
                                "text": "A saúde mostra erros de código; o catálogo já corrige o deploy",
                                "isCorrect": false
                            },
                            {
                                "text": "A saúde fica no Agent local; o catálogo fica na aplicação",
                                "isCorrect": false
                            },
                            {
                                "text": "A saúde lista requisições; o catálogo armazena os traces",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Cenário: num incidente, o time quer ver se o estado do serviço piorou por monitor disparado, incidente ativo ou anomalia detectada, e de qual dependência vem o tráfego. Onde isso aparece sem sair do APM?",
                        "difficulty": "dificil",
                        "explanation": "Resolução: o service health integra monitors, incidentes e Watchdog Insights nos status Critical, Warning e Ok, e o mapa de dependências da mesma tela mostra o tráfego de cada dependência. Live Tail de logs não consolida estado, e custo não é sinal de incidente.",
                        "options": [
                            {
                                "text": "No service page, com service health e o mapa de dependências",
                                "isCorrect": true
                            },
                            {
                                "text": "No Live Tail de logs do processo, filtrado pelo hostname do host",
                                "isCorrect": false
                            },
                            {
                                "text": "No dashboard de custo do serviço dentro da aba de cloud spend",
                                "isCorrect": false
                            },
                            {
                                "text": "No export dos traces recentes para o notebook do time de SRE",
                                "isCorrect": false
                            }
                        ]
                    }
                ]
            },
            {
                "titulo": "Sintaxe de busca de traces",
                "blocks": [
                    {
                        "type": "text",
                        "value": "# Sintaxe de busca de traces\n\nO Trace Explorer aceita buscar por qualquer tag em qualquer span. Esta aula cobre a sintaxe que a prova cobra: filtros de atributo, tags customizadas, booleanos, curingas e ranges. É a mesma gramática que você já usa na busca de logs da plataforma."
                    },
                    {
                        "type": "quote",
                        "value": "Decore o conjunto: `service:`, `env:`, `operation_name:`, `resource_name:`, `status:error`, `duration:>2s`, tag customizada com `@` (ex. `@cart.total`), operadores **AND OR NOT** e curinga `*`. A sintaxe é compartilhada com a busca de logs."
                    },
                    {
                        "type": "text",
                        "value": "## 1. A estrutura chave:valor\n\nUma query é feita de termos `chave:valor` e de texto livre. Os **atributos reservados** dispensam o `@`: `service`, `env`, `operation_name`, `resource_name`, `status`, `type` e `trace_id`, entre outros. Vários termos lado a lado se unem por AND implícito."
                    },
                    {
                        "type": "code",
                        "value": "```text\nservice:checkout-api env:prod status:error\nresource_name:GET /api/cart\noperation_name:web.request duration:>2s\n```"
                    },
                    {
                        "type": "text",
                        "value": "## 2. Tags customizadas com @\n\nAtributo que não é reservado se busca com `@` na frente. Se o código marca o valor do carrinho com `span.set_tag`, a busca vira `@cart.total`, e valores numéricos aceitam comparação: `@cart.total:>=100`. Tags herdadas da infraestrutura (como `hostname:` e `container_name:`) também entram sem `@`, porque enriquecem o contexto da span."
                    },
                    {
                        "type": "code",
                        "value": "```python\nfrom ddtrace import tracer\n\n@tracer.wrap()\ndef finalizar_pedido(pedido):\n    span = tracer.current_span()\n    span.set_tag('cart.total', pedido.total)\n    span.set_tag('cart.itens', len(pedido.itens))\n    return pedido.confirmar()\n```"
                    },
                    {
                        "type": "code",
                        "value": "```text\n@cart.total:>=100 @cart.itens:>3 service:checkout-api\n```"
                    },
                    {
                        "type": "text",
                        "value": "## 3. Operadores booleanos e curingas\n\n- **AND**: interseção dos critérios, e é o default entre termos.\n- **OR**: união de valores alternativos.\n- **NOT**: exclusão; na barra de traces a negação se escreve com o sinal de menos (`-status:ok`).\n- `*`: curinga multicaractere, vale no valor, como em `service:web*`."
                    },
                    {
                        "type": "table",
                        "value": "[[\"Operador\",\"Exemplo\",\"Retorna\"],[\"AND (default)\",\"env:prod status:error\",\"os dois critérios\"],[\"OR\",\"service:web-api OR service:web-store\",\"qualquer um dos dois\"],[\"NOT (ou -)\",\"-operation_name:healthcheck\",\"exclui o termo\"],[\"Curinga *\",\"service:web*\",\"todo serviço que começa com web\"]]"
                    },
                    {
                        "type": "text",
                        "value": "## 4. Valores numéricos e ranges\n\nComparadores `<`, `>`, `<=` e `>=` servem pra duração e medidas: `duration:>2s` acha traces lentos, `@http.response_time:<100ms` os rápidos. Ranges usam `TO`: `@http.status_code:[400 TO 499]` pega todos os erros 4xx de uma vez, sem listar status por status."
                    },
                    {
                        "type": "code",
                        "value": "```text\nservice:pagamento duration:>2s status:error\n@http.status_code:[400 TO 499] env:prod\n(service:web-api OR service:web-store) -operation_name:healthcheck\n```"
                    },
                    {
                        "type": "text",
                        "value": "## 5. Facets e a sintaxe compartilhada\n\n**Facets** listam os valores distintos de um atributo com contagem, e funcionam como filtro de clique: selecionar na barra lateral escreve o `chave:valor` na query. **Measures** são facets de valor numérico, com agregação no query time. Toda essa gramática (`key:value`, `@`, booleanos, curingas, ranges) é a mesma da busca de logs e de RUM: aprendeu uma, sabe todas."
                    },
                    {
                        "type": "quote",
                        "value": "Pegadinha clássica: `@` é pra atributo CUSTOMIZADO. `@service:checkout` está errado porque `service` é reservado; o certo é `service:checkout`. O contrário também cai: `cart.total:>100` sem `@` não encontra a tag customizada."
                    },
                    {
                        "type": "text",
                        "value": "## 6. Resumo da aula\n\n- Reservados sem `@`: service, env, operation_name, resource_name, status.\n- Customizados com `@`: @cart.total, @git.commit.sha.\n- AND é o default, OR une, NOT vira `-termo`, curinga `*` no valor.\n- Numéricos com `>`, `<=` e ranges `[400 TO 499]`.\n- Sintaxe idêntica à de logs; facets filtram com um clique."
                    }
                ],
                "questions": [
                    {
                        "statement": "Qual query retorna somente traces do serviço checkout-api no ambiente de produção?",
                        "difficulty": "facil",
                        "explanation": "Resolução: service e env são atributos reservados, buscados direto como service:checkout-api env:prod, com AND implícito. O @ é para atributo customizado, e resource com status não filtram serviço e ambiente.",
                        "options": [
                            {
                                "text": "service:checkout-api env:prod",
                                "isCorrect": true
                            },
                            {
                                "text": "@service:checkout-api @env:prod",
                                "isCorrect": false
                            },
                            {
                                "text": "resource:checkout-api status:prod",
                                "isCorrect": false
                            },
                            {
                                "text": "checkout-api AND prod em texto livre",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Como buscar traces de todos os serviços cujo nome começa com web, como web-api e web-store?",
                        "difficulty": "facil",
                        "explanation": "Resolução: o curinga multicaractere resolve: service:web* casa web-api, web-store e qualquer outro nome com prefixo web. O sinal de igual não existe nessa sintaxe e ? não é o curinga de múltiplos caracteres.",
                        "options": [
                            {
                                "text": "service:web*",
                                "isCorrect": true
                            },
                            {
                                "text": "service:=web",
                                "isCorrect": false
                            },
                            {
                                "text": "service:web?",
                                "isCorrect": false
                            },
                            {
                                "text": "operation_name:web*",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "O time marca spans com a tag customizada cart.total, o valor do carrinho. Qual query acha traces com carrinho a partir de 100?",
                        "difficulty": "medio",
                        "explanation": "Resolução: atributo customizado se busca com @ e aceita comparador numérico: @cart.total:>=100. Sem o @ a chave não é lida como atributo de span, e tag: não é a sintaxe de atributo.",
                        "options": [
                            {
                                "text": "@cart.total:>=100",
                                "isCorrect": true
                            },
                            {
                                "text": "cart.total:>=100",
                                "isCorrect": false
                            },
                            {
                                "text": "tag:@cart.total:100",
                                "isCorrect": false
                            },
                            {
                                "text": "@cart.total:100 OR mais",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Em qual situação o @ é obrigatório na busca de traces?",
                        "difficulty": "medio",
                        "explanation": "Resolução: o @ é obrigatório para atributo customizado de span, como @git.commit.sha ou @cart.total. Atributos reservados como service, env e status dispensam o @, e curinga não muda a regra.",
                        "options": [
                            {
                                "text": "Ao buscar um atributo customizado como @git.commit.sha",
                                "isCorrect": true
                            },
                            {
                                "text": "Ao filtrar o atributo reservado service em um span",
                                "isCorrect": false
                            },
                            {
                                "text": "Ao usar o filtro de env ou status nos traces retidos",
                                "isCorrect": false
                            },
                            {
                                "text": "Ao usar curinga no valor de qualquer faceta do painel",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Qual query corresponde a: traces do serviço checkout em produção, com erro, duração acima de 2 segundos, excluindo a operação de healthcheck?",
                        "difficulty": "dificil",
                        "explanation": "Resolução: service e env como reservados, status:error e duration:>2s como medidas, e a exclusão com o sinal de menos em -operation_name:healthcheck. O @ em atributo reservado é erro de sintaxe, e texto livre sem chave:valor não filtra.",
                        "options": [
                            {
                                "text": "service:checkout env:prod status:error duration:>2s -operation_name:healthcheck",
                                "isCorrect": true
                            },
                            {
                                "text": "@service:checkout @env:prod @status:error @duration:>2s -operation_name:healthcheck",
                                "isCorrect": false
                            },
                            {
                                "text": "service:checkout env:prod status:error duration:>2s operation_name:healthcheck",
                                "isCorrect": false
                            },
                            {
                                "text": "checkout env prod error duration 2s exclude healthcheck",
                                "isCorrect": false
                            }
                        ]
                    }
                ]
            },
            {
                "titulo": "Live Search contra Retained Search",
                "blocks": [
                    {
                        "type": "text",
                        "value": "# Live Search contra Retained Search\n\nA mesma barra de busca do Trace Explorer consulta dois universos: os traces chegando agora (Live) e os traces indexados e retidos (Retained). A prova cobra quando usar cada um e por que a fronteira existe."
                    },
                    {
                        "type": "quote",
                        "value": "**Live**: tudo o que foi ingerido numa janela curta rolante de minutos, sem depender de indexação, ideal durante o incidente. **Retained**: só o que os retention filters indexaram, com o filtro completo e histórico de dias."
                    },
                    {
                        "type": "text",
                        "value": "## 1. Por que dois modos existem\n\nIndexar TODO span de TODO trace custa caro. O Datadog separa as fases: a **ingestão** (controlada pelo sampling e pelos ingestion controls) traz os traces pra plataforma, e a **indexação** (controlada pelos retention filters) decide quais spans ficam pesquisáveis por mais tempo. O Live Search consulta o que chegou; o Retained consulta o que foi indexado. A fronteira nasce do custo, não de limitação técnica."
                    },
                    {
                        "type": "text",
                        "value": "## 2. Live Search em detalhe\n\nNo modo Live, os spans aparecem assim que o Agent envia, ANTES de qualquer indexação, cobrindo tudo o que foi ingerido na janela rolante de minutos (15 minutos na documentação atual), exibido sem sampling. A interface mostra o indicador de Live, a contagem de spans por segundo recebidos e o botão de pausar e retomar o stream. Em throughput alto, a lista amostra só a exibição pra ficar legível; a query continua buscando tudo o que chegou."
                    },
                    {
                        "type": "text",
                        "value": "## 3. O caso do incidente\n\nÉ aqui que o Live brilha, e a prova sabe:\n\n- Ver um outage em tempo real buscando 100% dos traces ingeridos por `@customer_id` ou `org_id` de um cliente afetado.\n- Acompanhar um deploy novo filtrando pela `version`.\n- Medir o impacto de um load test nos endpoints.\n- Conferir se um processo subiu, buscando o `process_id` novo.\n\nNada disso pode esperar a indexação: ou o filtro não teria indexado aquele trace, ou o minuto crítico já passou."
                    },
                    {
                        "type": "quote",
                        "value": "Enunciado com \"agora\", \"em tempo real\" ou \"cliente específico durante o incidente\": Live. Enunciado com \"ontem\", \"semana passada\" ou \"exportar para monitor\": Retained."
                    },
                    {
                        "type": "text",
                        "value": "## 4. Retained Search em detalhe\n\nNo modo Retained, a busca consulta os spans **indexados** pelos retention filters: o filtro inteligente padrão, que mantém um conjunto diverso de traces, e os filtros customizados que você cria. É a busca com o filtro completo e a janela de dias (15 dias por filtro custom, 30 pelo inteligente na documentação atual). É nele que você exporta a query pra dashboard, monitor ou notebook. A contrapartida: spans que nenhum filtro indexou simplesmente não aparecem."
                    },
                    {
                        "type": "table",
                        "value": "[[\"Aspecto\",\"Live Search\",\"Retained Search\"],[\"Universo\",\"tudo o que foi ingerido\",\"só spans indexados\"],[\"Janela\",\"minutos, rolante\",\"dias, por retention filter\"],[\"Depende de filtro\",\"não\",\"sim\"],[\"Export p/ monitor\",\"não\",\"sim\"],[\"Caso típico\",\"incidente agora\",\"histórico e alerta\"]]"
                    },
                    {
                        "type": "text",
                        "value": "## 5. O que muda na interface\n\nO Live é a visão padrão da página de traces, com o indicador de Live Search no topo. A troca de modo acontece no seletor de tempo do canto superior direito: janela curta mantém o Live; escolher um período maior comuta pra busca de dados indexados, trocando o indicador. A barra de query é a mesma nos dois modos; o conjunto de dados por trás dela é que muda."
                    },
                    {
                        "type": "quote",
                        "value": "Pegadinha: buscar no Retained uma tag que só existe em spans não indexadas retorna VAZIO, mesmo com a query certa. No Live ela encontraria, porque lá está tudo o que chegou."
                    },
                    {
                        "type": "text",
                        "value": "## 6. Resumo da aula\n\n- Dois modos porque indexar tudo custa caro: ingestão contra indexação.\n- Live: janela rolante de minutos, sem indexação, 100% do ingerido, ideal no incidente.\n- Retained: retention filters, filtro completo, export pra dashboards e monitores.\n- A troca de modo é o seletor de tempo; a sintaxe da query é a mesma."
                    }
                ],
                "questions": [
                    {
                        "statement": "O que o Live Search mostra no Trace Explorer?",
                        "difficulty": "facil",
                        "explanation": "Resolução: o Live exibe os traces chegando, tudo o que foi ingerido na janela rolante de minutos, antes e independentemente da indexação. Histórico de dias e export para monitor são do modo Retained.",
                        "options": [
                            {
                                "text": "Os traces chegando agora, sem depender de indexação",
                                "isCorrect": true
                            },
                            {
                                "text": "Todos os traces indexados e retidos dos últimos 15 dias",
                                "isCorrect": false
                            },
                            {
                                "text": "Somente os traces com erro marcado na span do serviço",
                                "isCorrect": false
                            },
                            {
                                "text": "Somente as métricas agregadas por serviço e ambiente",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Um incidente começou há dez minutos e o time precisa ver TODOS os traces ingeridos de um cliente específico, inclusive os que nenhum filtro indexou. Qual modo atende?",
                        "difficulty": "facil",
                        "explanation": "Resolução: só o Live cobre 100% do que foi ingerido na janela curta, sem depender de retention filter. O Retained devolve apenas spans indexadas, e trace metrics não abrem o trace de um cliente.",
                        "options": [
                            {
                                "text": "Live Search, que cobre tudo o que foi ingerido",
                                "isCorrect": true
                            },
                            {
                                "text": "Retained Search, que cobre o histórico longo",
                                "isCorrect": false
                            },
                            {
                                "text": "Trace metrics com filtro de service do cliente",
                                "isCorrect": false
                            },
                            {
                                "text": "Service Catalog com o cliente anotado no catálogo",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Por que o Trace Explorer trabalha com dois modos de busca?",
                        "difficulty": "medio",
                        "explanation": "Resolução: indexar todo span custa caro, então a plataforma separa o que chega (Live, sem indexação) do que é indexado e retido (Retained). Não há dois formatos de envio no Agent nem incapacidade da interface.",
                        "options": [
                            {
                                "text": "Porque indexar 100% dos traces sai caro",
                                "isCorrect": true
                            },
                            {
                                "text": "Porque o Agent envia os traces em dois formatos",
                                "isCorrect": false
                            },
                            {
                                "text": "Porque a interface não agrega traces muito antigos",
                                "isCorrect": false
                            },
                            {
                                "text": "Porque a retenção de logs segue outra regra",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "No modo Retained, uma busca por uma tag que só existe em spans que nenhum retention filter indexou retorna o quê?",
                        "difficulty": "medio",
                        "explanation": "Resolução: o Retained consulta apenas spans indexadas; sem índice, a query certa ainda assim retorna vazio. No Live ela encontraria, porque lá está tudo o que chegou na janela.",
                        "options": [
                            {
                                "text": "Nada, porque só spans indexados são pesquisáveis",
                                "isCorrect": true
                            },
                            {
                                "text": "Tudo, porque a busca cobre todos os traces ingeridos",
                                "isCorrect": false
                            },
                            {
                                "text": "Um aviso de query inválida emitido pela interface",
                                "isCorrect": false
                            },
                            {
                                "text": "Resultados aproximados com base no sampling",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "O time quer exportar uma query de traces para um monitor e analisar um pico que aconteceu há duas horas. O que a documentação orienta?",
                        "difficulty": "dificil",
                        "explanation": "Resolução: exportar para dashboards e monitores e consultar janelas passadas exigem spans retidas, ou seja, o modo Retained com dados indexados. A janela rolante do Live não alcança duas horas nem permite export.",
                        "options": [
                            {
                                "text": "Usar Retained: export e histórico dependem de spans indexados",
                                "isCorrect": true
                            },
                            {
                                "text": "Usar Live: a janela rolante alcança qualquer hora do passado",
                                "isCorrect": false
                            },
                            {
                                "text": "Usar trace metrics geradas na hora pelo Agent do host local",
                                "isCorrect": false
                            },
                            {
                                "text": "Exportar do Service Map o gráfico de dependências do serviço",
                                "isCorrect": false
                            }
                        ]
                    }
                ]
            },
            {
                "titulo": "Trace metrics",
                "blocks": [
                    {
                        "type": "text",
                        "value": "# Trace metrics\n\nCada trace ingerido vira mais que um documento pesquisável: a plataforma computa métricas dele automaticamente. São as trace metrics, a base dos dashboards, monitores e SLOs de APM."
                    },
                    {
                        "type": "quote",
                        "value": "A fórmula da aula: **hits, errors e duration** (latência) com tags de **service, env, version, resource_name e operation**. A retenção de métrica é bem maior que a de traces. O detalhe vive no trace; a tendência vive na métrica."
                    },
                    {
                        "type": "text",
                        "value": "## 1. O que são e como se chamam\n\nAs **trace metrics** são computadas automaticamente dos traces ingeridos, sem instrumentação extra. O namespace segue `trace.<SPAN_NAME>.<METRIC_SUFFIX>`: a span `redis.command` gera `trace.redis.command.hits`, `trace.redis.command.errors` e a distribuição de latência `trace.redis.command`. Os sufixos cobrem as medidas canônicas do APM."
                    },
                    {
                        "type": "code",
                        "value": "```text\ntrace.rails.request.hits      count of requests\ntrace.rails.request.errors    count of errors\ntrace.rails.request          latency distribution\ntrace.rails.request.apdex    satisfaction score\n```"
                    },
                    {
                        "type": "table",
                        "value": "[[\"Sufixo\",\"O que mede\",\"Tipo de métrica\"],[\"hits\",\"contagem de spans por nome\",\"COUNT\"],[\"errors\",\"contagem de erros\",\"COUNT\"],[\"(nenhum)\",\"distribuição de latência\",\"DISTRIBUTION\"],[\"apdex\",\"satisfação por tempo de resposta\",\"GAUGE\"]]"
                    },
                    {
                        "type": "text",
                        "value": "## 2. As tags que carregam\n\nCada trace metric vem etiquetada com `env`, `service`, `version`, `resource_name`, `operation` e tags de host, além de `http.status_code` quando existe. É isso que permite fatiar a latência por serviço, por endpoint ou por versão no dashboard. Atenção: tags customizadas da span (como `cart.total`) NÃO viram tags da trace metric; o valor detalhado continua só no trace."
                    },
                    {
                        "type": "text",
                        "value": "## 3. Sampling não distorce\n\nPonto que a prova adora: as trace metrics são calculadas sobre **100% do tráfego da aplicação**, independentemente do sampling de ingestão configurado. Reduzir a ingestão economiza indexação sem furar os gráficos. As exceções ficam onde o corte acontece antes de a span ser contada: application-side sampling em alguns SDKs, sampling no SDK OpenTelemetry e traces vindos do X-Ray."
                    },
                    {
                        "type": "quote",
                        "value": "Pegadinha em duas partes: \"reduzi a ingestão e o p95 do dashboard continua correto?\" Sim, porque a trace metric cobre todo o tráfego ingerido. \"E se o OTel SDK amostra antes de enviar?\" Aí sim distorce, porque o corte foi antes da contagem."
                    },
                    {
                        "type": "text",
                        "value": "## 4. A memória longa\n\nTraces indexados ficam pesquisáveis por dias (15 por filtro custom, 30 pelo inteligente na documentação atual). Trace metrics vivem como MÉTRICAS, com retenção de meses. É por isso que o dashboard de seis meses e o SLO anual continuam de pé com traces de poucos dias: a métrica lembra a tendência, o trace detalha o caso."
                    },
                    {
                        "type": "text",
                        "value": "## 5. A base de dashboards, monitores e SLOs\n\nComo são métricas comuns, as trace metrics alimentam direto:\n\n- **Dashboards**: timeseries de latência e erro por service, env ou resource.\n- **Monitores**: metric monitors com threshold, anomaly e forecast.\n- **SLOs**: metas de latência e erro calculadas sobre a série histórica.\n\nNinguém constrói alerta em cima de busca de trace; constrói em cima da métrica que o trace gerou."
                    },
                    {
                        "type": "text",
                        "value": "## 6. Resumo da aula\n\n- trace.<SPAN_NAME>.hits / .errors / distribuição de latência, automáticas.\n- Tags: service, env, version, resource_name, operation; custom não passa.\n- 100% do tráfego, imune ao sampling de ingestão (com exceções documentadas).\n- Retenção de métrica em meses; base de dashboards, monitores e SLOs."
                    }
                ],
                "questions": [
                    {
                        "statement": "O que são trace metrics no Datadog APM?",
                        "difficulty": "facil",
                        "explanation": "Resolução: são métricas de hits, errors e latência computadas automaticamente dos traces ingeridos, sem instrumentação extra. DogStatsD e contadores do Agent são outros caminhos, não este.",
                        "options": [
                            {
                                "text": "Métricas computadas automaticamente dos traces ingeridos",
                                "isCorrect": true
                            },
                            {
                                "text": "Métricas de CPU enviadas pelo DogStatsD da aplicação ao Agent",
                                "isCorrect": false
                            },
                            {
                                "text": "Contadores internos do Agent sobre o próprio processo dele",
                                "isCorrect": false
                            },
                            {
                                "text": "Logs agregados por serviço dentro da plataforma de logs",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Por que um dashboard de seis meses de latência por serviço segue populado com traces retidos por poucos dias?",
                        "difficulty": "facil",
                        "explanation": "Resolução: as trace metrics guardam a série histórica como métricas, com retenção bem maior que a dos traces. Trace expira, métrica fica; nem o Live nem o disco local guardam esse histórico.",
                        "options": [
                            {
                                "text": "Porque a trace metric retém a série histórica como métrica",
                                "isCorrect": true
                            },
                            {
                                "text": "Porque os traces indexados na nuvem nunca expiram de fato",
                                "isCorrect": false
                            },
                            {
                                "text": "Porque o Live Search guarda todo o histórico antigo",
                                "isCorrect": false
                            },
                            {
                                "text": "Porque o Agent arquiva traces antigos no disco do host",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Quais tags as trace metrics carregam por padrão?",
                        "difficulty": "medio",
                        "explanation": "Resolução: env, service, version e resource_name (além de operation e tags de host) etiquetam as trace metrics. Tags customizadas da span não viram tags da métrica, ficam só no trace.",
                        "options": [
                            {
                                "text": "service, env, version e resource_name, entre outras",
                                "isCorrect": true
                            },
                            {
                                "text": "service e host somente, sem granularidade de resource",
                                "isCorrect": false
                            },
                            {
                                "text": "todas as tags customizadas das spans que as originou",
                                "isCorrect": false
                            },
                            {
                                "text": "nenhuma tag, só o nome da métrica e o timestamp",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "O time apertou o sampling de ingestão no Agent para economizar. O que acontece com as trace metrics?",
                        "difficulty": "medio",
                        "explanation": "Resolução: trace metrics são calculadas sobre todo o tráfego ingerido e não distorcem com o controle de ingestão do Agent. O corte que distorce é o que acontece antes da contagem, como sampling no SDK; elas não somem nem viram outra cobrança.",
                        "options": [
                            {
                                "text": "Seguem cobrindo 100% do tráfego, sem distorção",
                                "isCorrect": true
                            },
                            {
                                "text": "Passam a refletir só a fração que foi amostrada",
                                "isCorrect": false
                            },
                            {
                                "text": "Somem até que o filtro volte ao padrão da conta",
                                "isCorrect": false
                            },
                            {
                                "text": "Viram métricas custom cobradas à parte na fatura",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Cenário: SLO de latência avaliado sobre um ano e investigação de um trace específico de ontem. Qual peça atende cada parte?",
                        "difficulty": "dificil",
                        "explanation": "Resolução: o SLO de longo prazo calcula sobre trace metrics, que retêm a série por meses; o trace de ontem exige span indexada dentro do período de retenção. A relação inversa troca o agregado pelo detalhe, onde nenhuma das duas serve.",
                        "options": [
                            {
                                "text": "Trace metric para o SLO; trace indexado para o detalhe",
                                "isCorrect": true
                            },
                            {
                                "text": "Trace indexado para o SLO; trace metric para o detalhe",
                                "isCorrect": false
                            },
                            {
                                "text": "Live Search para o SLO; Span Summary para o detalhe",
                                "isCorrect": false
                            },
                            {
                                "text": "Trace metric para ambos, com spans anexadas na métrica",
                                "isCorrect": false
                            }
                        ]
                    }
                ]
            },
            {
                "titulo": "Span Summary",
                "blocks": [
                    {
                        "type": "text",
                        "value": "# Span Summary\n\nEntre o agregado do serviço e o detalhe do trace individual existe um meio termo que a prova chama de **span summary**: o resumo por span dentro de um resource. É a ferramenta de achar o endpoint lento e entender o que ele faz, sem abrir trace por trace."
                    },
                    {
                        "type": "quote",
                        "value": "**Span Summary** resume, pra cada span dos traces de um resource, a duração média, a presença (% of Traces) e o tempo ativo (Avg % Exec Time). Achar o endpoint lento: lista de resources por latência. Entender o porquê: span summary."
                    },
                    {
                        "type": "text",
                        "value": "## 1. Resource, a unidade da análise\n\nUm **resource** é uma ação específica de um serviço: um endpoint HTTP (`GET /api/checkout`) ou uma query de banco. O service page lista os resources com requests, latency (avg, p75, p90, p95, p99, max), errors e error rate, tudo ordenável. O caminho prático: o p95 do serviço subiu, você ordena a lista de resources pela coluna de latência, e o endpoint culpado aparece no topo sem abrir um trace sequer."
                    },
                    {
                        "type": "table",
                        "value": "[[\"Coluna\",\"Significado\"],[\"Requests\",\"volume de requisições do resource\"],[\"p95 / p99 Latency\",\"percentis de tempo de resposta\"],[\"Errors / Error Rate\",\"quantidade e percentual de falhas\"],[\"Total time\",\"soma do tempo gasto no resource\"]]"
                    },
                    {
                        "type": "text",
                        "value": "## 2. A Resource Page\n\nClicar num resource abre a página dele: gráficos prontos de requests, errors e latência (com distribuição de latência e seletores de percentil), o dependency map do fluxo que passa por aquele resource, a lista de traces já filtrada por env, service, operation e resource, e o **Span Summary** como tabela de análise."
                    },
                    {
                        "type": "text",
                        "value": "## 3. A tabela do Span Summary\n\nPara cada span presente nos traces do resource, a tabela mostra:\n\n- **Avg Spans/trace**: média de ocorrências da span por trace que a contém.\n- **% of Traces**: em que porcentagem dos traces do resource a span aparece.\n- **Avg Duration**: duração média da span.\n- **Avg % Exec Time**: fração média do tempo de execução em que a span estava ATIVA.\n\nAtiva significa não esperar child span: as spans ativas num instante são as leaf spans (sem filhos). Uma span de 900ms que espera um filho de 850ms tem duração de 900ms, mas executou 50ms."
                    },
                    {
                        "type": "quote",
                        "value": "A pegadinha do Avg % Exec Time: ele mede tempo ATIVO, não duração. Span longa esperando filho tem duração alta e exec time baixo. É assim que o summary separa quem espera de quem trabalha."
                    },
                    {
                        "type": "text",
                        "value": "## 4. Lendo o summary na prática\n\nCenário: `GET /relatorio` está lento. O summary mostra a span `postgres.query` com % of Traces em 98%, Avg Duration de 700ms e Avg % Exec Time de 85%: a query aparece em quase todo trace, o tempo dela é execução de verdade e domina o endpoint. Otimizar ali rende; otimizar uma span com exec time baixo, não. A decisão de otimização sai da tabela, e os traces individuais confirmam depois."
                    },
                    {
                        "type": "text",
                        "value": "## 5. Onde o summary existe\n\nA tabela de span summary está disponível para resources que contêm **service entry spans** (a porta de entrada do serviço), que é o caso dos endpoints web. Já os painéis de p95 e p99 por resource existem na lista de resources e nos gráficos de latência da resource page, ambos alimentados por trace metrics."
                    },
                    {
                        "type": "text",
                        "value": "## 6. Resumo da aula\n\n- Resource: endpoint ou query; a lista ordenável acha o lento sem abrir traces.\n- Span Summary: Avg Spans/trace, % of Traces, Avg Duration, Avg % Exec Time.\n- Exec time mede tempo ativo (leaf span), não duração total.\n- A decisão de otimização sai do summary; o trace individual confirma."
                    }
                ],
                "questions": [
                    {
                        "statement": "O que o Span Summary apresenta para um resource?",
                        "difficulty": "facil",
                        "explanation": "Resolução: é a tabela que resume, por span, as métricas dos traces que passam pelo resource: presença, duração média e tempo ativo. Hosts, código fonte e custo não fazem parte desse painel.",
                        "options": [
                            {
                                "text": "Métricas por span dos traces que passam pelo resource",
                                "isCorrect": true
                            },
                            {
                                "text": "A lista de hosts que servem o resource ao longo do período",
                                "isCorrect": false
                            },
                            {
                                "text": "O código fonte completo da função que atende o endpoint",
                                "isCorrect": false
                            },
                            {
                                "text": "O gráfico de custo do recurso de nuvem usado pelo serviço",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "O p95 de um serviço subiu e o time quer achar qual endpoint está lento sem abrir trace por trace. Qual é o caminho?",
                        "difficulty": "facil",
                        "explanation": "Resolução: a lista de resources do serviço, ordenada pela coluna de latência (p95 ou p99), coloca o endpoint lento no topo. Abrir traces na mão funciona, mas é justamente o caminho que a questão pede para evitar.",
                        "options": [
                            {
                                "text": "Ordenar a lista de resources pela coluna de latência",
                                "isCorrect": true
                            },
                            {
                                "text": "Abrir cada trace do serviço na mão até achar o lento",
                                "isCorrect": false
                            },
                            {
                                "text": "Ler o log do balanceador na janela do pico de p95",
                                "isCorrect": false
                            },
                            {
                                "text": "Comparar a CPU dos hosts nos últimos 15 minutos",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "No Span Summary, o que a coluna Avg % Exec Time mede?",
                        "difficulty": "medio",
                        "explanation": "Resolução: é a fração média do tempo de execução em que a span estava ativa, ou seja, sem esperar child span. Duração alta com exec time baixo revela uma span que espera, não que trabalha.",
                        "options": [
                            {
                                "text": "A fração do tempo em que a span estava ativa de verdade",
                                "isCorrect": true
                            },
                            {
                                "text": "A fração dos requests que resultaram em erro na span",
                                "isCorrect": false
                            },
                            {
                                "text": "A porcentagem de traces em que a span aparece",
                                "isCorrect": false
                            },
                            {
                                "text": "O tempo total gasto pela span somado por intervalo",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "O que a coluna % of Traces do Span Summary informa?",
                        "difficulty": "medio",
                        "explanation": "Resolução: é a porcentagem dos traces do resource em que a span aparece ao menos uma vez. A contagem de ocorrências por trace é o Avg Spans/trace, e erro e percentil são outras colunas.",
                        "options": [
                            {
                                "text": "Em quantos traces do resource a span aparece",
                                "isCorrect": true
                            },
                            {
                                "text": "Quantas spans o trace tem no total somado",
                                "isCorrect": false
                            },
                            {
                                "text": "A taxa de erro das spans nesse intervalo",
                                "isCorrect": false
                            },
                            {
                                "text": "O percentil de latência da span no período",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Cenário: no endpoint GET /relatorio toda requisição executa a mesma query de banco. Antes de otimizar, o time quer evidência de que ela domina o trabalho. Qual leitura do Span Summary sustenta a decisão?",
                        "difficulty": "dificil",
                        "explanation": "Resolução: % of Traces perto de 100 prova presença quase universal e Avg % Exec Time alto prova que o tempo é trabalho ativo, não espera de child span. Presença baixa ou exec time baixo apontariam outro culpado.",
                        "options": [
                            {
                                "text": "Avg % Exec Time alto com % of Traces perto de 100",
                                "isCorrect": true
                            },
                            {
                                "text": "Avg Spans/trace igual a um com % of Traces baixo",
                                "isCorrect": false
                            },
                            {
                                "text": "% of Traces baixo com Avg Duration elevada",
                                "isCorrect": false
                            },
                            {
                                "text": "Avg Duration baixa com Avg % Exec Time em zero",
                                "isCorrect": false
                            }
                        ]
                    }
                ]
            }
        ]
    },
    {
        "titulo": "Módulo 5 - Profiles e diagnóstico contínuo",
        "aulas": [
            {
                "titulo": "Continuous Profiler",
                "blocks": [
                    {
                        "type": "text",
                        "value": "# Continuous Profiler\n\nO guia da prova coloca profile collection no domínio Application Instrumentation e o uso dos profilers no domínio Insight Discovery. Esta aula apresenta o Continuous Profiler: o que ele coleta, como se habilita e por que ele vê o que o trace não vê."
                    },
                    {
                        "type": "quote",
                        "value": "A prova cobra o desenho: perfis de **CPU e alocações coletados sempre**, com overhead baixo, **sempre on** em vez de profiler sob demanda. E a divisão de trabalho: o trace acha a requisição lenta; o profile acha a **função** que gasta."
                    },
                    {
                        "type": "text",
                        "value": "## 1. Profiler sempre ligado\n\nO **Continuous Profiler** é a biblioteca que coleta perfis do processo em produção, o tempo todo: CPU, wall time e alocação de memória, conforme a linguagem. O nome carrega a ideia central: **sempre on**. O profiler tradicional era sob demanda: você suspeitava de um problema, ligava o profiler, tentava reproduzir e torcia pra pegar o momento. Com problema intermitente, o momento já tinha passado.\n\nNo desenho contínuo, quando o incidente acontece, o perfil daquele intervalo **já foi coletado**. O overhead é mantido baixo por design, com mecanismos como o JDK Flight Recorder na JVM, e por isso roda em produção na malha toda, não só em ambiente de teste."
                    },
                    {
                        "type": "text",
                        "value": "## 2. O que o profile vê e o trace não vê\n\nO trace responde: qual **requisição** está lenta, span a span, com a duração de cada trecho. Se a lentidão é espera de banco, a span `db.query` de 800ms entrega o culpado. Mas quando o gasto é **CPU dentro do próprio serviço** (parse, serialização, regex mal escrita), o trace só mostra que a requisição demorou; ele não nomeia o código.\n\nO profile complementa exatamente aí: mostra **qual função** consumiu CPU ou alocou memória. Processos com tracing e profiling ligados são vinculados automaticamente: a span ganha uma aba de profiles, e dá pra ir do endpoint lento direto ao perfil daquele resource."
                    },
                    {
                        "type": "code",
                        "value": "```bash\nDD_PROFILING_ENABLED=true \\\nDD_ENV=prod \\\nDD_SERVICE=my-web-app \\\nDD_VERSION=1.0.3 \\\nddtrace-run python app.py\n```"
                    },
                    {
                        "type": "text",
                        "value": "## 3. Como habilitar\n\nO profiler vem **dentro do SDK de tracing**: em Python, o mesmo `ddtrace` que gera spans também perfila; basta a env var `DD_PROFILING_ENABLED=true` junto do `ddtrace-run`. O padrão se repete nas outras linguagens: em Java, o `-javaagent` com `-Ddd.profiling.enabled=true`. Requisitos: Agent instalado e, passados uns minutos, os perfis aparecem em APM > Profiler.\n\nPra controlar o ciclo de vida na mão, existe a API de `Profiler`:"
                    },
                    {
                        "type": "code",
                        "value": "```python\nfrom ddtrace.profiling import Profiler\n\nprof = Profiler(\n    env=\"prod\",\n    service=\"my-web-app\",\n    version=\"1.0.3\",\n)\nprof.start()  # o mais cedo possível, antes dos outros imports\n```"
                    },
                    {
                        "type": "table",
                        "value": "[[\"Profile\",\"O que mede\",\"Pergunta que responde\"],[\"CPU\",\"tempo de cada função em CPU\",\"quem está queimando o processador\"],[\"Wall Time\",\"tempo decorrido, incluindo espera\",\"onde o tempo passa fora da CPU\"],[\"Allocated Memory\",\"bytes alocados no heap no período\",\"quem gera pressão de GC\"],[\"Live Heap\",\"alocações vivas, ainda não coletadas\",\"onde pode haver vazamento\"]]"
                    },
                    {
                        "type": "quote",
                        "value": "Pegadinha: o profiler se configura **na aplicação** (env var do tracer), não é check do Agent nem processo separado. E continuous é a palavra-chave: always on contra sob demanda é o contraste que a prova adora."
                    },
                    {
                        "type": "text",
                        "value": "## 4. Sobre o overhead\n\nA doc oficial descreve o impacto como mínimo no CPU e na memória do host, com tecnologias de coleta leves por linguagem. Pra prova, o que fica: **roda em produção, em todos os serviços, o tempo todo**, porque o custo foi projetado pra isso. E as coletas são independentes: ligar o profiler não muda o sampling dos traces."
                    },
                    {
                        "type": "text",
                        "value": "## 5. Resumo da aula\n\n- Continuous Profiler: perfis de CPU e alocações sempre coletados, overhead baixo, always on.\n- O trace acha a requisição lenta; o profile nomeia a função que gasta.\n- Habilitação: env var do tracer, como `DD_PROFILING_ENABLED=true` com `ddtrace-run`.\n- Vem no mesmo SDK do tracing; perfis e traces ficam vinculados por service e version."
                    }
                ],
                "questions": [
                    {
                        "statement": "O que o Continuous Profiler coleta, por design, em produção?",
                        "difficulty": "facil",
                        "explanation": "Resolução: o Continuous Profiler coleta perfis de CPU e de alocação de memória continuamente, com overhead baixo. Logs, métricas de host e traces são outros pilares, não o que o profiler produz.",
                        "options": [
                            {
                                "text": "Perfis de CPU e de alocação de memória, de forma contínua",
                                "isCorrect": true
                            },
                            {
                                "text": "Logs estruturados de cada requisição tratada pelo serviço",
                                "isCorrect": false
                            },
                            {
                                "text": "Métricas de infraestrutura dos hosts onde o serviço roda",
                                "isCorrect": false
                            },
                            {
                                "text": "Traces de todas as requisições, sem nenhuma amostragem",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Qual variável de ambiente habilita o profiler no tracer Python da Datadog?",
                        "difficulty": "facil",
                        "explanation": "Resolução: no tracer Python, DD_PROFILING_ENABLED=true liga o profiler, normalmente junto do ddtrace-run. As outras variáveis citadas não existem no SDK.",
                        "options": [
                            {
                                "text": "DD_PROFILING_ENABLED=true",
                                "isCorrect": true
                            },
                            {
                                "text": "DD_APM_PROFILING_ENABLED=true",
                                "isCorrect": false
                            },
                            {
                                "text": "DD_TRACE_PROFILER_ACTIVE=true",
                                "isCorrect": false
                            },
                            {
                                "text": "DD_PROFILER_COLLECTION=true",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "O trace mostra uma span web.request de 900ms sem dependência lenta nenhuma, e a CPU do pod está no talo. O que o profile acrescenta que o trace não mostra?",
                        "difficulty": "medio",
                        "explanation": "Resolução: o trace quantifica a requisição (900ms na span), mas não nomeia código; o profile aponta a função que consumiu CPU. Lista de requisições e taxa de erro vêm de outras telas.",
                        "options": [
                            {
                                "text": "O nome da função que consome CPU dentro do serviço",
                                "isCorrect": true
                            },
                            {
                                "text": "A lista de requisições que passaram pelo endpoint",
                                "isCorrect": false
                            },
                            {
                                "text": "A taxa de erro do serviço agregada por minuto",
                                "isCorrect": false
                            },
                            {
                                "text": "A quantidade de hosts que atenderam cada requisição",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "O time já usa ddtrace para tracing. O que falta instalar para ter profiling em Python?",
                        "difficulty": "medio",
                        "explanation": "Resolução: o ddtrace fornece tracing e profiling no mesmo pacote; basta habilitar por env var. Não existe Agent de profiling dedicado nem biblioteca extra.",
                        "options": [
                            {
                                "text": "Nada: o profiler faz parte do mesmo SDK ddtrace",
                                "isCorrect": true
                            },
                            {
                                "text": "Um Agent dedicado de profiling em cada host",
                                "isCorrect": false
                            },
                            {
                                "text": "Uma biblioteca extra de perfil separada do tracer",
                                "isCorrect": false
                            },
                            {
                                "text": "Um collector com exporter próprio de profiles",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Um pico intermitente de CPU acontece há dias e sempre some antes de alguém reproduzir. Qual argumento justifica o profiler contínuo em vez do sob demanda nesse caso?",
                        "difficulty": "dificil",
                        "explanation": "Resolução: o valor do always-on é o histórico: o perfil do instante do pico já existe, sem precisar reproduzir nada. O sob demanda depende de reprodução, e o pico intermitente escapa dele.",
                        "options": [
                            {
                                "text": "O perfil do momento do pico já foi coletado, sem reprodução",
                                "isCorrect": true
                            },
                            {
                                "text": "O profiler sob demanda não lê código compilado da linguagem",
                                "isCorrect": false
                            },
                            {
                                "text": "O profiling contínuo desativa o sampling dos traces do serviço",
                                "isCorrect": false
                            },
                            {
                                "text": "O profiler sob demanda exige reiniciar o processo a cada coleta",
                                "isCorrect": false
                            }
                        ]
                    }
                ]
            },
            {
                "titulo": "Flame graphs",
                "blocks": [
                    {
                        "type": "text",
                        "value": "# Flame graphs\n\nO flame graph é a visualização padrão dos profiles no Datadog: é ele que transforma a nuvem de amostras num gráfico legível. A prova cobra a leitura: o que a largura significa, o que o empilhamento significa e como separar ruído de sinal."
                    },
                    {
                        "type": "quote",
                        "value": "Decore: **largura é o recurso consumido** (tempo de CPU, no profile de CPU), **empilhamento é call stack** (o frame de cima chamou o de baixo) e a **ordem alfabética agrupa chamadas iguais**: posição no gráfico não é ordem no tempo."
                    },
                    {
                        "type": "text",
                        "value": "## 1. Anatomia do gráfico\n\nCada retângulo é um **frame**, uma função executada. A **largura** representa quanto do total aquela função consumiu: no profile de CPU, a fração do processador que ela queimou, contando o que chamou. O **empilhamento** é a call stack: no Datadog a raiz fica no topo, e cada nível abaixo foi chamado pelo nível acima; `Thread.run()` chamou `runWith()`, que chamou o handler, e assim por diante.\n\nUm esboço ajuda a fixar a ideia:"
                    },
                    {
                        "type": "code",
                        "value": "```text\nhandle_request         ##########################\n  parse_body          ######\n    json.loads        ######\n  calculate_total     ##################\n    tax_table.lookup  ##############\n```"
                    },
                    {
                        "type": "text",
                        "value": "## 2. Largura total e self time\n\nA largura conta o **total**: a função somada a tudo que ela invocou. O que interessa na caça é o **self time**, o tempo que a função passou consumindo recurso **sem chamar outra função**. A lista ao lado do gráfico (CPU time by Method) ordena justamente por self time.\n\nLeitura prática: frame larguíssimo com self time mínimo significa que a culpa está **nos filhos**: abra a pilha e compare. Frames mais escuros indicam maior consumo, e os métodos mais pesados ficam agrupados à esquerda."
                    },
                    {
                        "type": "text",
                        "value": "## 3. Ordem alfabética e agrupamento\n\nCaminhos de chamada idênticos são **agrupados** num único frame, não dispostos cronologicamente. O efeito bom: caminhos de chamada idênticos se somam num único frame, e o sinal de um hot path repetido aparece com toda a largura. O efeito que engana: dois frames lado a lado **não** significam antes e depois; o eixo horizontal não é linha do tempo."
                    },
                    {
                        "type": "quote",
                        "value": "Pegadinha recorrente: interpretar posição como tempo. Se a questão afirmar que a ordem dos frames marca a sequência em que as funções rodaram, está errada: a ordenação serve pra agrupar chamadas iguais."
                    },
                    {
                        "type": "text",
                        "value": "## 4. Wall time contra CPU time\n\n**CPU time** conta só o tempo em que a função esteve executando no processador. **Wall time** é tempo decorrido: inclui espera de I/O, lock, sleep, qualquer coisa que aconteça enquanto a função estava viva. Por isso os dois profiles respondem perguntas diferentes, e abrir o errado esconde o problema."
                    },
                    {
                        "type": "table",
                        "value": "[[\"Sintoma\",\"Profile pra abrir\",\"O que deve aparecer\"],[\"CPU do serviço no talo\",\"CPU\",\"função com self time alto\"],[\"Endpoint lento, CPU tranquila\",\"Wall Time\",\"espera de I/O, lock ou sleep\"],[\"GC frequente, pausas longas\",\"Allocated Memory\",\"função que aloca demais\"],[\"Memória só cresce\",\"Live Heap\",\"alocações que não são liberadas\"]]"
                    },
                    {
                        "type": "text",
                        "value": "## 5. Ruído e sinal\n\nEm qualquer flame graph, frames do runtime e dos frameworks aparecem largos: são o custo de entrada do processo, **ruído esperado**. O sinal é o frame do seu código incomumente largo, o que mudou entre dois períodos, o que aparece quando você filtra por service, env e version. Compare o perfil de antes e depois do deploy: o que era fino e engordou é o suspeito."
                    },
                    {
                        "type": "text",
                        "value": "## 6. Resumo da aula\n\n- Largura é recurso consumido; empilhamento é call stack (o de cima chamou o de baixo).\n- Largura é total; self time é o consumo sem os filhos, e é ele que a lista ordena.\n- Ordem alfabética agrupa chamadas iguais; posição não é cronologia.\n- CPU time mede processador; wall time inclui espera. Ruído é a base comum; sinal é o que mudou."
                    }
                ],
                "questions": [
                    {
                        "statement": "No flame graph de um profile de CPU, o que a largura de um frame representa?",
                        "difficulty": "facil",
                        "explanation": "Resolução: a largura representa a fração do CPU total que a função consumiu, contando suas chamadas. Ordem, profundidade e threads não são o que a largura codifica.",
                        "options": [
                            {
                                "text": "A fração do CPU total que a função consumiu",
                                "isCorrect": true
                            },
                            {
                                "text": "A ordem cronológica em que a função foi chamada",
                                "isCorrect": false
                            },
                            {
                                "text": "A profundidade da call stack até chegar nela",
                                "isCorrect": false
                            },
                            {
                                "text": "A quantidade de threads que executaram a função",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "O que significa o empilhamento vertical dos frames no flame graph?",
                        "difficulty": "facil",
                        "explanation": "Resolução: o empilhamento é a call stack: o frame de cima chamou o de baixo, com a raiz no topo. Ordem alfabética e agrupamento por serviço são outros mecanismos.",
                        "options": [
                            {
                                "text": "A call stack: o frame de cima chamou o de baixo",
                                "isCorrect": true
                            },
                            {
                                "text": "A ordem alfabética das funções do código-fonte",
                                "isCorrect": false
                            },
                            {
                                "text": "A hierarquia de prioridades das threads do processo",
                                "isCorrect": false
                            },
                            {
                                "text": "O agrupamento por serviço que emitiu cada frame",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Um frame de handle_request é larguíssimo, mas o self time dele é mínimo. Onde está o problema, provavelmente?",
                        "difficulty": "medio",
                        "explanation": "Resolução: largura é total e self time é o consumo próprio; largura alta com self baixo empurra a culpa pros filhos. Abra a pilha e compare as funções chamadas.",
                        "options": [
                            {
                                "text": "Em uma das funções filhas, que devem ser abertas",
                                "isCorrect": true
                            },
                            {
                                "text": "Na própria handle_request, que precisa de otimização",
                                "isCorrect": false
                            },
                            {
                                "text": "No Agent do host, que coleta os perfis com atraso",
                                "isCorrect": false
                            },
                            {
                                "text": "Na escala do gráfico, que está mal calibrada",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Um endpoint está lento, a CPU do serviço está ociosa e nenhuma span de dependência está lenta. Qual profile abre?",
                        "difficulty": "medio",
                        "explanation": "Resolução: com CPU ociosa, o tempo está fora do processador, e só o wall time enxerga espera de I/O, lock e sleep. Os perfis de memória respondem a outras perguntas.",
                        "options": [
                            {
                                "text": "Wall Time, porque inclui a espera fora da CPU",
                                "isCorrect": true
                            },
                            {
                                "text": "CPU, porque mede o consumo real do processador",
                                "isCorrect": false
                            },
                            {
                                "text": "Live Heap, porque mostra o que não foi coletado",
                                "isCorrect": false
                            },
                            {
                                "text": "Allocated Memory, porque soma as alocações do período",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Duas execuções idênticas de parse_payload aparecem como um único frame, mais largo. Por quê?",
                        "difficulty": "dificil",
                        "explanation": "Resolução: a ordenação alfabética agrupa caminhos de chamada iguais e soma as larguras, exatamente pra que hot paths repetidos fiquem visíveis. Não é deduplicação de nomes nem ordenação por tempo.",
                        "options": [
                            {
                                "text": "A ordem alfabética agrupa caminhos iguais e soma as larguras",
                                "isCorrect": true
                            },
                            {
                                "text": "O profiler deduplica funções vindas de módulos com o mesmo nome",
                                "isCorrect": false
                            },
                            {
                                "text": "A largura conta só o self time, somado sempre no topo",
                                "isCorrect": false
                            },
                            {
                                "text": "O gráfico ordena os frames por tempo decrescente de uso",
                                "isCorrect": false
                            }
                        ]
                    }
                ]
            },
            {
                "titulo": "Deployment Tracking",
                "blocks": [
                    {
                        "type": "text",
                        "value": "# Deployment Tracking\n\nTerceira parada da reta de Insight Discovery: o Deployment Tracking correlaciona a performance do serviço com a versão deployada. É a feature que responde à pergunta clássica do plantão: foi o deploy de ontem que piorou tudo?"
                    },
                    {
                        "type": "quote",
                        "value": "Decore a dependência: o Deployment Tracking vive da tag **version** do **unified service tagging** (env, service, version). Sem version no tracer, não existe comparação entre versões: a feature não tem o que agregar."
                    },
                    {
                        "type": "text",
                        "value": "## 1. A tag version\n\nA `version` é tag **reservada** no unified service tagging: vai pras trace metrics, traces, profiles e logs do serviço, setada por `DD_VERSION` na aplicação. Quando um novo build sobe com version diferente, a plataforma passa a enxergar **duas versões do mesmo serviço**, cada uma com suas curvas."
                    },
                    {
                        "type": "code",
                        "value": "```yaml\nenv:\n  - name: DD_SERVICE\n    value: \"checkout-api\"\n  - name: DD_ENV\n    value: \"prod\"\n  - name: DD_VERSION\n    value: \"1.42.0\"\n```"
                    },
                    {
                        "type": "text",
                        "value": "## 2. O que a tela de Service mostra\n\nCom a tag no lugar, os widgets de requests e erros ganham escopos por versão: Total Requests by Version, Requests Per Second by Version, Total Errors by Version, Errors Per Second by Version e % Error Rate by Version.\n\nAbaixo dos gráficos, a seção de versões lista as que reportaram traces no intervalo: primeira e última vez vistas, tipos de erro que não apareciam na versão imediatamente anterior, requests por segundo e taxa de erro. A seção só aparece quando **mais de uma versão** reporta no intervalo escolhido."
                    },
                    {
                        "type": "text",
                        "value": "## 3. A página de comparação\n\nClicar numa versão abre a comparação com outra (por padrão, a imediatamente anterior). Lá estão os gráficos de requests e erros com as duas versões destacadas, a comparação de erros (tipos que surgiram, sumiram ou seguiram), a comparação de endpoints (latência e erro por rota) e, com o Continuous Profiler ligado, CPU time e memória alocada por resource, com atalho pra comparação de profiles."
                    },
                    {
                        "type": "table",
                        "value": "[[\"Seção da comparação\",\"O que responde\"],[\"Gráficos por versão\",\"quando cada versão recebeu tráfego\"],[\"Comparação de erros\",\"que tipo de erro surgiu ou sumiu\"],[\"Comparação de endpoints\",\"latência e erro por rota entre versões\"],[\"Profiles por versão\",\"CPU e memória por resource da versão\"]]"
                    },
                    {
                        "type": "text",
                        "value": "## 4. Rollback e estratégias de deploy\n\nO efeito de um **rollback** fica visível na hora: o tráfego migra de volta pra versão anterior e as curvas por versão contam a história da troca. O mesmo mecanismo sustenta as estratégias clássicas: **rolling** (hosts um a um), **blue/green** (dois clusters, compara erro entre eles), **canary** (fração do tráfego na versão nova) e **shadow** (candidata recebe cópia do tráfego, só a produção responde ao usuário). Em todas, é a tag version que separa as curvas."
                    },
                    {
                        "type": "text",
                        "value": "## 5. Detecção automática de deploy ruim\n\nCom a version configurada, a análise de deploys potencialmente defeituosos ganha o cruzamento de que precisa, e é possível montar monitor sobre esses eventos pra ser notificado. O fluxo de prova segue o de sempre: sintoma na métrica, suspeita no deploy, confirmação na comparação de versões."
                    },
                    {
                        "type": "quote",
                        "value": "Pegadinha do indicador de tipos de erro novos: ele mostra erros que não apareceram nos traces da versão anterior. É ótimo ponto de partida, mas não prova que a versão os introduziu (um erro raro pode simplesmente não ter sido visto ainda)."
                    },
                    {
                        "type": "text",
                        "value": "## 6. Resumo da aula\n\n- Deployment Tracking correlaciona performance com a tag version do unified service tagging.\n- Service page: requests, erros e taxa de erro por versão; seção de versões do intervalo.\n- Comparação: gráficos, erros que surgiram ou sumiram, endpoints e profiles por versão.\n- Rollback aparece como troca de tráfego entre as curvas das versões."
                    }
                ],
                "questions": [
                    {
                        "statement": "O que o Deployment Tracking requer para existir?",
                        "difficulty": "facil",
                        "explanation": "Resolução: a feature vive da tag version, configurada via unified service tagging (DD_VERSION junto de DD_SERVICE e DD_ENV). Sem ela, não há versões pra comparar.",
                        "options": [
                            {
                                "text": "A tag version configurada via unified service tagging",
                                "isCorrect": true
                            },
                            {
                                "text": "Um monitor de APM ativo no serviço analisado",
                                "isCorrect": false
                            },
                            {
                                "text": "A janela do Live Search aberta no momento do deploy",
                                "isCorrect": false
                            },
                            {
                                "text": "Um collector OpenTelemetry na frente do serviço",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "O que a página de comparação de versões mostra?",
                        "difficulty": "facil",
                        "explanation": "Resolução: a comparação cruza as duas versões do serviço: gráficos de tráfego, erros que surgiram ou sumiram e desempenho por endpoint. Código, logs brutos e PRs não fazem parte dessa página.",
                        "options": [
                            {
                                "text": "Latência e erro dos endpoints entre duas versões",
                                "isCorrect": true
                            },
                            {
                                "text": "O código-fonte completo das duas builds do serviço",
                                "isCorrect": false
                            },
                            {
                                "text": "Os logs brutos de todos os hosts das duas versões",
                                "isCorrect": false
                            },
                            {
                                "text": "A fila de pull requests que geraram cada versão",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "O time nunca configurou DD_VERSION no tracer. O que acontece com o deployment tracking?",
                        "difficulty": "medio",
                        "explanation": "Resolução: sem a tag version, o Datadog não tem como distinguir as versões do serviço, e a comparação simplesmente não existe. Não há dedução por hash de imagem nem substituição por hostname.",
                        "options": [
                            {
                                "text": "Não há comparação: sem a tag version não existe o que agregar",
                                "isCorrect": true
                            },
                            {
                                "text": "A plataforma deduz a versão pelo hash da imagem usada no build",
                                "isCorrect": false
                            },
                            {
                                "text": "O tracking passa a usar o hostname como se fosse versão",
                                "isCorrect": false
                            },
                            {
                                "text": "Funciona apenas para a release mais recente do serviço",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Um deploy canary da versão 2.11.0 recebe 5% do tráfego. Como o Datadog mostra se ela é pior que a anterior?",
                        "difficulty": "medio",
                        "explanation": "Resolução: com a version tag, as curvas de erro e latência ficam separadas por versão, e a comparação canary contra a anterior é direto na tela. Pipeline e Git respondem outras perguntas.",
                        "options": [
                            {
                                "text": "Comparando taxa de erro e latência da 2.11.0 com a anterior",
                                "isCorrect": true
                            },
                            {
                                "text": "Reexecutando os testes de carga da build no pipeline de integração",
                                "isCorrect": false
                            },
                            {
                                "text": "Somando o erro das duas versões numa curva única",
                                "isCorrect": false
                            },
                            {
                                "text": "Consultando o repositório Git pelos commits da release",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Após um rollback imediato, o que se espera ver no deployment tracking?",
                        "difficulty": "dificil",
                        "explanation": "Resolução: o rollback aparece como troca de tráfego: a versão antiga volta a responder e as curvas por versão registram a mudança. O histórico da versão problemática continua visível, e o erro dela não é zerado.",
                        "options": [
                            {
                                "text": "O tráfego volta pra versão anterior nas curvas por versão",
                                "isCorrect": true
                            },
                            {
                                "text": "As duas versões passam a dividir o tráfego de forma estável",
                                "isCorrect": false
                            },
                            {
                                "text": "A versão problemática some do histórico de versões do serviço",
                                "isCorrect": false
                            },
                            {
                                "text": "A contagem de erros da versão anterior zera no rollback",
                                "isCorrect": false
                            }
                        ]
                    }
                ]
            },
            {
                "titulo": "Error Tracking",
                "blocks": [
                    {
                        "type": "text",
                        "value": "# Error Tracking\n\nQuarta feature de Insight Discovery: o Error Tracking transforma milhares de eventos de erro individuais em **issues** agrupadas, com estado, histórico e notificação. É a resposta estruturada pra pergunta de todo plantão: qual erro eu resolvo primeiro?"
                    },
                    {
                        "type": "quote",
                        "value": "O mecanismo da prova: erros com o mesmo **fingerprint** viram uma única **issue**, com estado e notas. Error Tracking **não** é monitor (alerta sobre condição) nem busca `status:error` (lista crua de traces): é agrupamento com ciclo de vida."
                    },
                    {
                        "type": "text",
                        "value": "## 1. O problema do ruído\n\nUm serviço em produção cospe milhares de error events; sem agrupamento, é impossível priorizar. O Error Tracking agrupa erros semelhantes **numa única issue** que já resume: quantos usuários foram impactados, quando o erro começou, com que frequência ocorre e qual commit provavelmente o causou. O efeito direto é **reduzir o ruído** dos erros repetidos: mil ocorrências, um lugar pra olhar."
                    },
                    {
                        "type": "text",
                        "value": "## 2. Fingerprint e a span de erro\n\nA matéria-prima são as **error spans**: spans com `error.type`, `error.message` e `error.stack`, que o tracer emite quando uma exceção atravessa a instrumentação. Pra cada uma, o Error Tracking calcula um **fingerprint** a partir do tipo do erro, da mensagem e dos frames do stack; **mesmo fingerprint, mesma issue**. Se um serviço reporta vários erros no mesmo trace, só o mais externo entra.\n\nSetup zero: disponível pra todas as linguagens do APM, sem SDK adicional e sem mudança de configuração."
                    },
                    {
                        "type": "code",
                        "value": "```python\nfrom ddtrace import tracer\n\n@tracer.wrap()\ndef cobrar(cartao_id: str):\n    # a exceção que escapar daqui marca a span com\n    # error.type, error.message e error.stack\n    raise GatewayIndisponivel(\"timeout no acquirer\")\n```"
                    },
                    {
                        "type": "text",
                        "value": "## 3. Estados e ciclo de vida\n\nToda issue nasce **FOR REVIEW**. Daí em diante: **REVIEWED** (triada; automática quando recebe dono ou work item), **RESOLVED** (corrigida ou sem ocorrências recentes), **IGNORED** (sem ação, com opção de snooze) e **EXCLUDED** (deixa de coletar e sai da conta de uso).\n\nA resolução automática usa a tag version: issue cuja última ocorrência ficou numa versão antiga se resolve quando uma versão mais nova para de reportá-la. E se o mesmo erro voltar numa versão nova, a detecção de regressão **reabre** a issue."
                    },
                    {
                        "type": "table",
                        "value": "[[\"Estado\",\"Quando usa\"],[\"FOR REVIEW\",\"estado inicial de toda issue nova ou regredida\"],[\"REVIEWED\",\"triada, com dono ou work item criado\"],[\"RESOLVED\",\"corrigida ou sem ocorrências recentes\"],[\"IGNORED\",\"sem ação necessária, com opção de snooze\"],[\"EXCLUDED\",\"deixa de coletar e não conta no uso\"]]"
                    },
                    {
                        "type": "text",
                        "value": "## 4. Issue, monitor e busca status:error\n\nTrês ferramentas que a prova mistura de propósito:\n\n- **Busca `status:error`**: lista crua de traces com erro; sem agrupamento, sem estado, sem ciclo de vida.\n- **Monitor**: alerta sobre uma **condição** (volume alto de erros, issue nova); não agrupa stacks.\n- **Error Tracking**: agrupa por fingerprint, dá estado, notas e notificações de issue nova.\n\nOs três se combinam: dá pra criar monitor **sobre** eventos de error tracking (volume alto, issues novas) e pular da issue direto pros traces impactados."
                    },
                    {
                        "type": "quote",
                        "value": "Frase que decide questão: reduzir o ruído de erros repetidos aponta Error Tracking. Se o enunciado pedir alerta sobre condição, é monitor; se pedir a lista de traces com erro, é a busca."
                    },
                    {
                        "type": "text",
                        "value": "## 5. Resumo da aula\n\n- Issue = agrupamento de erros pelo fingerprint (tipo + mensagem + stack).\n- Estados: FOR REVIEW, REVIEWED, RESOLVED, IGNORED, EXCLUDED; regressão reabre.\n- Sem SDK adicional: funciona sobre as error spans que o tracer já emite.\n- Distinto de monitor (condição) e de busca status:error (lista crua)."
                    }
                ],
                "questions": [
                    {
                        "statement": "Como o Error Tracking agrupa erros em issues?",
                        "difficulty": "facil",
                        "explanation": "Resolução: cada error span gera um fingerprint calculado do tipo do erro, da mensagem e dos frames do stack; mesmo fingerprint, mesma issue. Host, Agent e endpoint não entram nesse cálculo.",
                        "options": [
                            {
                                "text": "Por fingerprint do tipo, da mensagem e do stack do erro",
                                "isCorrect": true
                            },
                            {
                                "text": "Pelo hostname do host onde o erro ocorreu pela primeira vez",
                                "isCorrect": false
                            },
                            {
                                "text": "Pela versão do Agent que coletou cada error event",
                                "isCorrect": false
                            },
                            {
                                "text": "Pelo nome do serviço somado ao nome do endpoint",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Qual é o estado inicial de toda issue no Error Tracking?",
                        "difficulty": "facil",
                        "explanation": "Resolução: toda issue nasce FOR REVIEW, aguardando triagem; REVIEWED vem depois da triagem e RESOLVED depois da correção. EXCLUDED é decisão explícita de parar de coletar.",
                        "options": [
                            {
                                "text": "FOR REVIEW, aguardando triagem do time",
                                "isCorrect": true
                            },
                            {
                                "text": "RESOLVED, até um novo erro reaparecer",
                                "isCorrect": false
                            },
                            {
                                "text": "REVIEWED, já com dono atribuído",
                                "isCorrect": false
                            },
                            {
                                "text": "EXCLUDED, fora da coleta por padrão",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Qual é a diferença entre uma issue do Error Tracking e um monitor de APM?",
                        "difficulty": "medio",
                        "explanation": "Resolução: a issue agrupa erros com stack semelhante num só lugar com ciclo de vida; o monitor avalia uma condição e dispara alerta. Um não substitui o outro, e monitores podem vigiar as próprias issues.",
                        "options": [
                            {
                                "text": "A issue agrupa erros por stack; o monitor alerta sobre condição",
                                "isCorrect": true
                            },
                            {
                                "text": "O monitor agrupa stacks; a issue avalia condições de alerta",
                                "isCorrect": false
                            },
                            {
                                "text": "A issue substitui os monitores em qualquer organização",
                                "isCorrect": false
                            },
                            {
                                "text": "O monitor trabalha só com logs, a issue só com trace metrics",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Por que a busca status:error não substitui o Error Tracking?",
                        "difficulty": "medio",
                        "explanation": "Resolução: a busca devolve a lista crua de traces com erro, sem agrupar ocorrências repetidas nem manter estado. O Error Tracking existe justamente pra converter essa lista em issues priorizáveis.",
                        "options": [
                            {
                                "text": "Ela devolve lista crua, sem agrupamento nem estado de issue",
                                "isCorrect": true
                            },
                            {
                                "text": "Ela só funciona no Live Search, nunca no Retained",
                                "isCorrect": false
                            },
                            {
                                "text": "Ela exige um SDK adicional instalado junto do tracer da aplicação",
                                "isCorrect": false
                            },
                            {
                                "text": "Ela oculta erros de serviços sem unified tagging",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Uma issue foi resolvida, mas o erro volta a aparecer em um build novo. O que o Error Tracking faz?",
                        "difficulty": "dificil",
                        "explanation": "Resolução: a detecção de regressão reabre a issue, preservando o histórico e chamando atenção de novo. Não é criada issue órfã nem é exigida revisão manual para a reabertura.",
                        "options": [
                            {
                                "text": "Reabre a issue por regressão e ela volta a pedir atenção",
                                "isCorrect": true
                            },
                            {
                                "text": "Cria uma issue nova sem histórico, ignorando a antiga",
                                "isCorrect": false
                            },
                            {
                                "text": "Mantém a issue resolvida até revisão manual do time",
                                "isCorrect": false
                            },
                            {
                                "text": "Converte a regressão em monitor de infraestrutura",
                                "isCorrect": false
                            }
                        ]
                    }
                ]
            },
            {
                "titulo": "Correlação com logs e métricas",
                "blocks": [
                    {
                        "type": "text",
                        "value": "# Correlação com logs e métricas\n\nA aula que fecha o módulo amarra os pilares: como o trace_id chega ao log, como a métrica leva de volta ao trace e como tudo se junta no ciclo completo de investigação, do sintoma à confirmação."
                    },
                    {
                        "type": "quote",
                        "value": "O mecanismo: a **biblioteca de tracing injeta trace_id e span_id nos logs** (MDC em Java, logging/structlog em Python), e as **trace metrics carregam as mesmas tags dos spans** (env, service, version). Do pico na métrica aos traces do intervalo; do trace lento aos logs daquele momento."
                    },
                    {
                        "type": "text",
                        "value": "## 1. Como o trace_id chega ao log\n\nA correlação nasce na **biblioteca de tracing**: ela injeta `trace_id`, `span_id`, `env`, `service` e `version` como atributos do registro de log. Requisito: os logs precisam chegar como JSON ou ser parseados por processador de linguagem, virando atributos Datadog, com `dd.trace_id` e `dd.span_id` remapeados como ids de trace.\n\nEm Python, com `ddtrace-run` ativo, o logging padrão ganha os campos prontos:"
                    },
                    {
                        "type": "code",
                        "value": "```python\nimport logging\n\nFORMAT = ('%(asctime)s %(levelname)s [%(name)s] '\n          '[dd.service=%(dd.service)s dd.env=%(dd.env)s '\n          'dd.version=%(dd.version)s dd.trace_id=%(dd.trace_id)s '\n          'dd.span_id=%(dd.span_id)s] - %(message)s')\nlogging.basicConfig(format=FORMAT)\n```"
                    },
                    {
                        "type": "text",
                        "value": "## 2. Java com MDC\n\nNo Java, os ids vivem no **MDC** (Mapped Diagnostic Context) do SLF4J/Logback. Com o javaagent e um framework de log suportado, a injeção é automática; na mão, é `MDC.put` e `MDC.remove`:"
                    },
                    {
                        "type": "code",
                        "value": "```java\nMDC.put(\"dd.trace_id\", spanContext.getTraceId());\nMDC.put(\"dd.span_id\", spanContext.getSpanId());\ntry {\n    log.info(\"processando pagamento\");\n} finally {\n    MDC.remove(\"dd.trace_id\");\n    MDC.remove(\"dd.span_id\");\n}\n```"
                    },
                    {
                        "type": "text",
                        "value": "## 3. Do trace lento aos logs\n\nCom o trace_id no log, o caminho fica pronto nos dois sentidos: no trace view, os logs daquele trace aparecem ligados ao momento de cada span; no log, o trace_id clicável reabre o trace. O dev sai do vago \"serviço lento às 14h\" e chega ao **registro exato daquela requisição**, sem caçar timestamp em arquivo."
                    },
                    {
                        "type": "quote",
                        "value": "Pegadinha: traces e logs são **amostrados de forma independente**. Um log pode carregar o trace_id de um trace que não foi ingerido ou retido; isso não indica erro de configuração."
                    },
                    {
                        "type": "text",
                        "value": "## 4. Da métrica aos traces\n\nAs **trace metrics** são computadas dos traces e carregam as mesmas tags dos spans: service, env, version, resource. É isso que faz o dashboard conversar com o trace explorer: no pico de latência do gráfico, o pivot leva aos traces daquele serviço e intervalo. Sem unified service tagging as tags não casam, o salto não existe e cada pilar vira ilha."
                    },
                    {
                        "type": "text",
                        "value": "## 5. structlog em Python\n\nSem o logging padrão, o tracer expõe o contexto de correlação direto; no structlog, um processor adiciona os campos ao event dict:"
                    },
                    {
                        "type": "code",
                        "value": "```python\nfrom ddtrace import tracer\nimport structlog\n\ndef tracer_injection(logger, log_method, event_dict):\n    event_dict.update(tracer.get_log_correlation_context())\n    return event_dict\n\nstructlog.configure(\n    processors=[tracer_injection, structlog.processors.JSONRenderer()]\n)\n```"
                    },
                    {
                        "type": "table",
                        "value": "[[\"Etapa\",\"Pilar\",\"Resposta\"],[\"Sintoma\",\"métrica em monitor\",\"quando e onde doeu\"],[\"Localização\",\"service screen e trace\",\"qual serviço e qual span\"],[\"Causa fina\",\"profile\",\"qual função gastou\"],[\"Contexto\",\"logs com trace_id\",\"o que o sistema registrou\"],[\"Confirmação\",\"deployment tracking\",\"qual versão introduziu\"]]"
                    },
                    {
                        "type": "text",
                        "value": "## 6. O ciclo completo\n\nJunte o módulo todo: a **métrica** aciona (monitor de latência dispara), o **trace** localiza (span a span, o trecho lento), o **profile** nomeia (a função que gastou), os **logs** confirmam o contexto (o que o sistema disse naquele trace_id) e o **deployment tracking** explica (qual versão introduziu). Sintoma, causa e confirmação num fluxo só, sem trocar de ferramenta nem redigitar consulta."
                    }
                ],
                "questions": [
                    {
                        "statement": "Quem injeta o trace_id no registro de log da aplicação?",
                        "difficulty": "facil",
                        "explanation": "Resolução: a injeção é feita pela biblioteca de tracing, dentro do processo da aplicação. Agent, plataforma e pipelines entram depois, quando o log já carrega os ids.",
                        "options": [
                            {
                                "text": "A biblioteca de tracing, dentro do processo da aplicação",
                                "isCorrect": true
                            },
                            {
                                "text": "O Agent do host, no momento de encaminhar o log",
                                "isCorrect": false
                            },
                            {
                                "text": "A plataforma, ao indexar o log que acabou de chegar",
                                "isCorrect": false
                            },
                            {
                                "text": "O pipeline de logs, com um processor de remapeamento",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Quais campos a injeção da biblioteca adiciona ao log?",
                        "difficulty": "facil",
                        "explanation": "Resolução: entram trace_id e span_id, mais env, service e version do unified tagging. Percentis e status de span não são campos de correlação de log.",
                        "options": [
                            {
                                "text": "trace_id e span_id, além de env, service e version",
                                "isCorrect": true
                            },
                            {
                                "text": "host e caminho do arquivo de log de origem",
                                "isCorrect": false
                            },
                            {
                                "text": "p95 e throughput do serviço naquele momento",
                                "isCorrect": false
                            },
                            {
                                "text": "nome da operação e status do span pai do trace",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Um log carrega trace_id, mas o trace não abre na plataforma. Qual é a causa provável?",
                        "difficulty": "medio",
                        "explanation": "Resolução: logs e traces são amostrados de forma independente; o log pode referenciar um trace que não foi ingerido ou retido, sem que haja erro de configuração.",
                        "options": [
                            {
                                "text": "O trace foi amostrado fora; logs e traces são independentes",
                                "isCorrect": true
                            },
                            {
                                "text": "O Agent descartou o log por limite diário de indexação da org",
                                "isCorrect": false
                            },
                            {
                                "text": "O tracer injetou o id num formato que a busca ignora",
                                "isCorrect": false
                            },
                            {
                                "text": "O serviço está sem a tag version no unified tagging",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Como se chega do pico de latência num dashboard aos traces daquele intervalo?",
                        "difficulty": "medio",
                        "explanation": "Resolução: as trace metrics carregam as mesmas tags dos spans (service, env, version), então o pivot do gráfico leva aos traces do intervalo. Nada precisa ser exportado nem reiniciado.",
                        "options": [
                            {
                                "text": "Pelas trace metrics: as tags casam com os spans e há o pivot",
                                "isCorrect": true
                            },
                            {
                                "text": "Exportando o gráfico e buscando cada trace no Live Search",
                                "isCorrect": false
                            },
                            {
                                "text": "Recriando a query com o id da métrica do dashboard",
                                "isCorrect": false
                            },
                            {
                                "text": "Reiniciando o serviço e capturando os traces do warm-up",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Qual sequência descreve o ciclo completo de investigação com APM?",
                        "difficulty": "dificil",
                        "explanation": "Resolução: a ordem é sintoma na métrica, localização no trace, causa fina no profile e contexto nos logs com trace_id (com o deployment tracking explicando a versão). As outras sequências invertem quem aciona e quem detalha.",
                        "options": [
                            {
                                "text": "Métrica aciona, trace localiza, profile nomeia, logs confirmam",
                                "isCorrect": true
                            },
                            {
                                "text": "Logs acionam, métrica localiza, trace nomeia, profile confirma",
                                "isCorrect": false
                            },
                            {
                                "text": "Trace aciona, profile localiza, métrica confirma, log nomeia",
                                "isCorrect": false
                            },
                            {
                                "text": "Profile aciona, logs localizam, métrica nomeia, trace confirma",
                                "isCorrect": false
                            }
                        ]
                    }
                ]
            }
        ]
    },
    {
        "titulo": "Módulo 6 - Medindo e alertando",
        "aulas": [
            {
                "titulo": "Service Performance Dashboards",
                "blocks": [
                    {
                        "type": "text",
                        "value": "# Service Performance Dashboards\n\nA trilha chega ao funil de descoberta: os painéis que transformam traces em visão de performance. Esta aula cobre o Service Performance Dashboard, o painel que o Datadog gera sozinho a partir dos dados de APM, o nível de serviço e endpoint dele, os percentis de p50 a p99 e o lugar dele no domínio Insight Discovery da prova."
                    },
                    {
                        "type": "quote",
                        "value": "A prova lista **service performance dashboards** no domínio **Insight Discovery**. O ponto central: o painel nasce **dos próprios dados de APM** (trace metrics), mostra **latência, erro e throughput por serviço e por endpoint** com percentis de p50 a p99, e não exige montar widget nenhum na mão."
                    },
                    {
                        "type": "text",
                        "value": "## 1. O painel que já vem pronto\n\nQuando as spans começam a fluir, a plataforma computa as **trace metrics** (latência, taxa de erro e throughput por serviço e por endpoint) e alimenta uma visão de performance pronta. O Service Performance Dashboard é essa visão: endpoints listados com os três sinais e cores de status que mudam conforme a performance se aproxima ou passa dos limiares definidos.\n\nO ganho prático: zero configuração de dashboard. O time não monta gráfico, não escreve query, não escolhe widget; o painel existe porque o tracing existe."
                    },
                    {
                        "type": "table",
                        "value": "[[\"Sinal\",\"O painel mostra\",\"Pergunta que responde\"],[\"Latência\",\"percentis de p50 a p99\",\"quanto o usuário espera\"],[\"Taxa de erro\",\"erros sobre o total\",\"quantas requisições falham\"],[\"Throughput\",\"requisições por segundo\",\"qual volume está passando\"],[\"Status\",\"cor por endpoint\",\"o que piorou agora\"]]"
                    },
                    {
                        "type": "text",
                        "value": "## 2. Do serviço ao endpoint\n\nA leitura segue a hierarquia do APM: o **service** agrega tudo que o componente emite; cada **endpoint** (o resource da requisição, como `GET /checkout`) tem a própria linha com os três sinais.\n\nNa prática: o serviço aparece com latência ruim, você detalha e ordena os endpoints por latência ou por erro, e o culpado salta aos olhos. Do endpoint pior, o próximo passo é abrir os traces daquele resource, caminho que o módulo 7 aprofunda no troubleshooting."
                    },
                    {
                        "type": "text",
                        "value": "## 3. Por que percentis e não média\n\nLatência é uma distribuição com cauda: a maioria das requisições é rápida, poucas são muito lentas. A **média** resume tudo num número e esconde exatamente a cauda que o usuário sente. Os **percentis** contam a história certa:\n\n- **p50**: metade das requisições foi mais rápida que isso (a mediana).\n- **p95**: só 5% foram mais lentas.\n- **p99**: só 1% foi mais lentas.\n\nUm serviço com média de 320ms pode ter p99 de 4 segundos: nenhuma experiência média, mas clientes reais esperando 4 segundos. Por isso o painel de performance e os monitores de APM trabalham com percentis de p50 a p99, sempre disponíveis como trace metrics."
                    },
                    {
                        "type": "code",
                        "value": "```text\n# forma da visão: um endpoint por linha, três sinais\nservice: checkout-api    env: production\n\nendpoint            p95      error rate   req/s\nGET /checkout       2.4s     3.1%         120\nPOST /cart          310ms    0.2%         480\nGET /product        95ms     0.0%         2100\n```"
                    },
                    {
                        "type": "quote",
                        "value": "Pegadinha recorrente: questão que diz que o painel precisa ser montado widget por widget. Falso, ele é gerado dos dados de APM. E outra: média boa NÃO garante experiência boa, o percentil alto conta a verdade da cauda."
                    },
                    {
                        "type": "text",
                        "value": "## 4. Onde entra no fluxo de descoberta\n\nNo mapa da prova, o domínio **Insight Discovery** reúne as features que respondem o que está acontecendo de errado agora: Software Catalog, busca de traces, span summary e o service performance dashboard. O fluxo típico de descoberta:\n\n1. O painel de performance mostra qual **serviço** está com status ruim.\n2. O detalhamento aponta o **endpoint** pior.\n3. Do endpoint, abrem-se os **traces** e o resumo daquele resource.\n4. O trace mostra a span que comeu o tempo; começa o troubleshooting.\n\nO dashboard é a porta de entrada: transforma o mar de traces num ranking acionável sem nenhuma montagem manual."
                    },
                    {
                        "type": "text",
                        "value": "## 5. Resumo da aula\n\n- Service Performance Dashboard nasce pronto dos dados de APM (trace metrics).\n- Mostra latência, erro e throughput por serviço e por endpoint.\n- Percentis de p50 a p99 contam a cauda que a média esconde.\n- É a porta do domínio Insight Discovery: do painel ao trace em poucos cliques."
                    }
                ],
                "questions": [
                    {
                        "statement": "O time acabou de habilitar APM num serviço novo e quer ver latência, taxa de erro e throughput sem montar nada. O que a prova espera como resposta?",
                        "difficulty": "facil",
                        "explanation": "O Service Performance Dashboard é gerado a partir dos dados de APM assim que as spans fluem, com latência, erro e throughput por serviço e endpoint. Widget manual, exportação de log e script próprio são trabalho que o painel pronto elimina.",
                        "options": [
                            {
                                "text": "O Service Performance Dashboard gerado dos dados de APM",
                                "isCorrect": true
                            },
                            {
                                "text": "Um dashboard manual com um widget por métrica de infra",
                                "isCorrect": false
                            },
                            {
                                "text": "Um relatório semanal exportado do log do gateway de API",
                                "isCorrect": false
                            },
                            {
                                "text": "Um script próprio que consulta a API a cada cinco minutos",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Por que o painel de performance mostra percentis como p95 e p99 em vez de só a média de latência?",
                        "difficulty": "facil",
                        "explanation": "A média dilui a cauda: poucas requisições muito lentas quase não movem o número, e o usuário dessas requisições sente o atraso. p95 e p99 expõem essa cauda, por isso o painel trabalha com percentis.",
                        "options": [
                            {
                                "text": "Porque a média esconde a cauda lenta que o usuário sente",
                                "isCorrect": true
                            },
                            {
                                "text": "Porque a média não pode ser calculada a partir de traces",
                                "isCorrect": false
                            },
                            {
                                "text": "Porque percentis ocupam menos espaço no dashboard montado",
                                "isCorrect": false
                            },
                            {
                                "text": "Porque a média só funciona para métricas de CPU do host",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "O painel mostra o serviço web-store com latência alta. Como chegar ao endpoint exato que puxou o número pra cima?",
                        "difficulty": "medio",
                        "explanation": "O painel de performance detalha o serviço em endpoints (os resources) e permite ordenar por latência ou por erro, apontando o endpoint ruim. Profile, log do gateway e reinício ignoram a hierarquia serviço -> endpoint do APM.",
                        "options": [
                            {
                                "text": "Detalhar o serviço e ordenar os endpoints por latência",
                                "isCorrect": true
                            },
                            {
                                "text": "Abrir o profile de CPU do host onde o serviço roda agora",
                                "isCorrect": false
                            },
                            {
                                "text": "Filtrar os logs do gateway pelo nome do serviço afetado",
                                "isCorrect": false
                            },
                            {
                                "text": "Reiniciar o serviço e aguardar o painel recalcular tudo",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "No mapa da prova, service performance dashboards pertencem a qual domínio e com que objetivo?",
                        "difficulty": "medio",
                        "explanation": "Service performance dashboards estão listados em Insight Discovery, o domínio das features de descoberta de problemas. Instrumentação gera spans, fundamentos justifica o tracing e troubleshooting cobre a busca durante o incidente.",
                        "options": [
                            {
                                "text": "Insight Discovery, para descobrir problemas de performance",
                                "isCorrect": true
                            },
                            {
                                "text": "Application Instrumentation, para gerar spans no código",
                                "isCorrect": false
                            },
                            {
                                "text": "APM Fundamentals, para justificar o custo do tracing",
                                "isCorrect": false
                            },
                            {
                                "text": "Troubleshooting, para buscar traces durante o incidente",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Cenário: a latência média do checkout está em 320ms, dentro do normal, mas clientes reclamam de demora. O que o painel de percentis mostra?",
                        "difficulty": "dificil",
                        "explanation": "Resolução: média boa com reclamação real é o clássico da cauda escondida; o p99 alto revela que uma fração das requisições demora muito. Throughput e taxa de erro não explicam a lentidão sentida por parte dos clientes.",
                        "options": [
                            {
                                "text": "O p99 alto revela que uma fração das requisições demora muito",
                                "isCorrect": true
                            },
                            {
                                "text": "A média está correta e nenhuma requisição passou do limite",
                                "isCorrect": false
                            },
                            {
                                "text": "O throughput caiu, o que puxou a média para baixo no período",
                                "isCorrect": false
                            },
                            {
                                "text": "A taxa de erro subiu e disfarçou a latência no período",
                                "isCorrect": false
                            }
                        ]
                    }
                ]
            },
            {
                "titulo": "Monitores de APM",
                "blocks": [
                    {
                        "type": "text",
                        "value": "# Monitores de APM\n\nPainel mostra, monitor avisa. Esta aula cobre os dois tipos de monitor de APM que a prova distingue, o momento em que cada um serve, a armadilha do sampling no monitor de analytics e o Service health, o status que resume a saúde de um serviço a partir dos monitors dele."
                    },
                    {
                        "type": "quote",
                        "value": "A prova separa com cuidado: **trace analytics monitor** avalia uma **query sobre traces indexados**, com condição sobre as spans filtradas; **metric monitor** sobre **trace metrics** avalia a série agregada, que tem retenção longa e suporta anomaly, forecast, outlier e SLO."
                    },
                    {
                        "type": "text",
                        "value": "## 1. O que todo monitor faz\n\nUm **monitor** avalia uma condição numa janela de tempo e dispara notificação quando ela é satisfeita: valor acima do limiar por 5 minutos, erro acima de 2%, e assim por diante. Os estados seguem o padrão da plataforma: **OK**, **alerta** e **aviso**, com limiares separados para cada um.\n\nNo APM, a decisão número um é a fonte de dado que o monitor vai olhar: o dado detalhado das spans indexadas ou a série agregada das trace metrics."
                    },
                    {
                        "type": "text",
                        "value": "## 2. Trace analytics monitor\n\nO **trace analytics monitor** avalia uma **query de busca sobre os traces indexados**, com a mesma sintaxe do trace search vista no módulo 4. A condição roda sobre as spans filtradas pela query: contagem de traces, contagem de valores únicos de um facet, ou agregação de uma measure (média, soma, percentis).\n\nÉ o monitor do **incidente pontual no dado detalhado**: a query `service:pagamento-svc status:error duration:>1s` com aviso quando passar de 20 ocorrências em 5 minutos pega exatamente as requisições lentas e erradas, com o filtro fino que só a span oferece."
                    },
                    {
                        "type": "code",
                        "value": "```text\n# query do trace analytics monitor\nservice:pagamento-svc env:production status:error duration:>1s\n\n# condicao sobre as spans filtradas\nacima de 20 nos ultimos 5 minutos -> alerta\nacima de 10 nos ultimos 5 minutos -> aviso\n```"
                    },
                    {
                        "type": "text",
                        "value": "## 3. Metric monitor sobre trace metrics\n\nO **metric monitor** de APM avalia as **trace metrics**: a série agregada de requests per second, error rate, apdex e latência (média e percentis p50 a p99) por serviço e endpoint. Como toda métrica, tem **retenção longa**: o monitor enxerga semanas e meses de histórico, não só a janela curta dos traces indexados.\n\nÉ o monitor da **tendência**: p95 acima de 800ms por 15 minutos, error rate acima de 2%, throughput despencando. E é nele que os tipos avançados da próxima aula (anomaly, forecast, outlier) e os SLOs se apoiam."
                    },
                    {
                        "type": "table",
                        "value": "[[\"Aspecto\",\"Trace analytics\",\"Metric monitor\"],[\"Fonte\",\"spans indexadas\",\"trace metrics\"],[\"Filtro\",\"query fina por span\",\"serviço, endpoint e tags\"],[\"Retenção\",\"a dos traces indexados\",\"longa, de métrica\"],[\"Serve para\",\"incidente pontual detalhado\",\"tendência e histórico\"],[\"Extras\",\"agrupamento por facets\",\"anomaly, forecast e SLO\"]]"
                    },
                    {
                        "type": "quote",
                        "value": "Armadilha de prova: o trace analytics monitor só avalia **spans retidas por retention filters custom**; spans que sobrevivem só no intelligent retention filter não alimentam o monitor. Sampling agressivo ou filtro que descarta as spans do evento deixam o monitor cego. As trace metrics, computadas de tudo que é ingerido, continuam vendo."
                    },
                    {
                        "type": "text",
                        "value": "## 4. Quando cada um serve\n\nA regra de bolso da prova:\n\n- **Filtro fino no detalhe da span** (erro E duração E resource específico): trace analytics monitor. Responde se aquilo específico está acontecendo agora.\n- **Série agregada com histórico** (tendência do p95, error rate, SLO): metric monitor sobre trace metrics. Responde como o serviço vem se comportando.\n\nOs dois convivem: o metric monitor cuida da régua do serviço, o trace analytics cuida dos eventos que a régua sozinha não descreve."
                    },
                    {
                        "type": "text",
                        "value": "## 5. Service health: a saúde agregada\n\nO APM também resume a saúde de um serviço no **Service health**: o status (Critical, Warning, Ok) deriva dos **monitors já configurados para aquele serviço**, dos incidentes ativos e dos insights do Watchdog. Se os monitors de latência e de erro do serviço disparam, a saúde do serviço fica crítica; com os monitors em OK, a saúde fica verde.\n\nAtenção à pegadinha: Service health é um status de saúde exibido na Service Page e no Service Catalog, não um tipo de monitor. O monitor que combina outros monitores numa expressão booleana é o **composite monitor**, entidade própria da lista de tipos.\n\nÉ o nível agregado do alerta: em vez de acompanhar monitor por monitor, o time olha o health do serviço e sabe quando o conjunto indica que o serviço em si está com problema."
                    },
                    {
                        "type": "text",
                        "value": "## 6. Resumo da aula\n\n- Trace analytics monitor: query sobre traces indexados, condição sobre spans filtradas.\n- Metric monitor: trace metrics, série agregada com retenção longa.\n- Detalhe pontual pede analytics; tendência pede métrica.\n- Service crítica (health) deriva dos monitors configurados para o serviço."
                    }
                ],
                "questions": [
                    {
                        "statement": "Qual tipo de monitor de APM avalia uma query de busca sobre as spans indexadas?",
                        "difficulty": "facil",
                        "explanation": "O trace analytics monitor avalia a query sobre os traces indexados, com condição sobre as spans filtradas. CPU e process check são de infraestrutura, e monitor de log consulta índice de logs.",
                        "options": [
                            {
                                "text": "Trace analytics monitor",
                                "isCorrect": true
                            },
                            {
                                "text": "Metric monitor de CPU do host",
                                "isCorrect": false
                            },
                            {
                                "text": "Monitor de process check do Agent",
                                "isCorrect": false
                            },
                            {
                                "text": "Monitor de log index do serviço",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Para alertar sobre o p95 de latência com semanas de histórico, qual fonte o monitor deve usar?",
                        "difficulty": "facil",
                        "explanation": "As trace metrics são computadas de tudo que é ingerido e vivem como métricas, com retenção longa; percentil com semanas de histórico é o caso delas. Live Search cobre minutos e spans indexadas retêm poucos dias.",
                        "options": [
                            {
                                "text": "Trace metrics, pela retenção longa de métrica",
                                "isCorrect": true
                            },
                            {
                                "text": "Live Search, pela janela curta de minutos",
                                "isCorrect": false
                            },
                            {
                                "text": "Spans indexadas, pelo detalhe de cada trecho",
                                "isCorrect": false
                            },
                            {
                                "text": "Logs correlacionados, pelo trace_id injetado",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "O time quer um alerta quando o serviço pagamento passar de 20 spans com erro acima de 1 segundo nos últimos 5 minutos. Qual monitor?",
                        "difficulty": "medio",
                        "explanation": "A condição combina status de erro com duração da span numa janela curta, filtro que só a query sobre spans indexadas expressa; é o caso típico do trace analytics monitor. Métrica agregada não tem esse filtro fino.",
                        "options": [
                            {
                                "text": "Trace analytics com query de status:error e @duration",
                                "isCorrect": true
                            },
                            {
                                "text": "Metric monitor sobre a média de CPU do host do serviço",
                                "isCorrect": false
                            },
                            {
                                "text": "Monitor de service check do Agent daquele endpoint",
                                "isCorrect": false
                            },
                            {
                                "text": "Forecast sobre o throughput diário do serviço inteiro",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Um trace analytics monitor parou de disparar depois que o sampling ficou agressivo. Por quê?",
                        "difficulty": "medio",
                        "explanation": "O trace analytics monitor só avalia spans indexadas e retidas; com sampling agressivo, as spans do evento nem chegam ao índice. As trace metrics seguem computadas do que é ingerido, então o metric monitor continuaria vendo.",
                        "options": [
                            {
                                "text": "As spans do evento deixaram de ser indexadas e retidas",
                                "isCorrect": true
                            },
                            {
                                "text": "O Agent passou a agregar as métricas antes do envio",
                                "isCorrect": false
                            },
                            {
                                "text": "A retenção de métricas ficou curta nesse índice novo",
                                "isCorrect": false
                            },
                            {
                                "text": "O tracer deixou de propagar o contexto entre serviços",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Como o status de Service health de um serviço é derivado, no modelo que a prova descreve?",
                        "difficulty": "dificil",
                        "explanation": "Resolução: o Service health resume a saúde do serviço a partir dos monitors configurados para ele, mais incidentes e insights do Watchdog; monitors em alerta levam o health a crítico. O composite monitor combina outros monitores num alerta, mas não é a fonte do status, e média de CPU e volume de logs também não são.",
                        "options": [
                            {
                                "text": "Dos monitors já configurados para aquele serviço",
                                "isCorrect": true
                            },
                            {
                                "text": "Da média de CPU dos hosts onde o serviço roda",
                                "isCorrect": false
                            },
                            {
                                "text": "Do volume de logs de erro gravados no período",
                                "isCorrect": false
                            },
                            {
                                "text": "Da expressão booleana do composite monitor do serviço",
                                "isCorrect": false
                            }
                        ]
                    }
                ]
            },
            {
                "titulo": "Anomaly, outlier e forecast",
                "blocks": [
                    {
                        "type": "text",
                        "value": "# Anomaly, outlier e forecast\n\nLimiar fixo resolve muito, mas três situações escapam dele: métrica que respira (sazonalidade), métrica que sobe devagar rumo ao abismo e grupo onde só um membro enlouquece. Esta aula cobre os três tipos avançados de metric monitor que a prova cobra em cenário."
                    },
                    {
                        "type": "quote",
                        "value": "São os três, todos sobre trace metrics: **anomaly detection** para comportamento fora do padrão sazonal; **forecast** para tendência que vai cruzar o limiar; **outlier** para achar o desviante comparando os membros de um grupo (hosts, pods, serviços)."
                    },
                    {
                        "type": "text",
                        "value": "## 1. O limite do threshold fixo\n\nUm metric monitor comum compara a série com um número: p95 acima de 800ms dispara. Simples e certeiro quando o normal é estável.\n\nO limiar fixo quebra em três casos: a métrica tem **ritmo próprio** (a madrugada cai, o horário de almoço sobe), a métrica **deriva aos poucos** (nunca cruza o limiar de repente) e o valor agregado **esconde um membro ruim** dentro de um grupo sadio. Existe um tipo avançado para cada caso."
                    },
                    {
                        "type": "text",
                        "value": "## 2. Anomaly detection\n\nO monitor de **anomaly** aprende o comportamento passado da série, incluindo a **sazonalidade** (ciclos de hora do dia e dia da semana), e desenha a faixa esperada. O alerta dispara quando os valores recentes se desviam demais da previsão, na direção configurada (acima, abaixo ou ambas) e com o número de desvios ajustado pela sensibilidade.\n\nO ponto que a prova cobra: a anomalia é medida **contra o padrão esperado daquele momento**, não contra um número absoluto. Erro dobrar numa madrugada quieta é anomalia; erro subir no pico diário que sempre sobe o erro é normal, a menos que passe do desvio tolerado."
                    },
                    {
                        "type": "text",
                        "value": "## 3. Forecast\n\nO monitor de **forecast** projeta pra onde a série caminha a partir da tendência recente e dispara quando a **previsão** cruza o limiar, antes que o valor real cruze. É o aviso antecipado: se seguir assim, o limite estoura em breve.\n\nCasos clássicos com dados de APM: p95 subindo alguns milissegundos por dia rumo ao limite, throughput crescendo semana a semana na direção da capacidade, error rate derivando devagar. Nenhum pico, nenhum susto, só uma tendência que o threshold fixo deixaria passar até ser tarde."
                    },
                    {
                        "type": "text",
                        "value": "## 4. Outlier\n\nO monitor de **outlier** compara os **membros de um grupo** medidos pela mesma métrica (hosts de um cluster, pods de um deployment, réplicas de um serviço) e aponta quem foge do comportamento dos demais.\n\nO caso de uso: vinte réplicas sadias e uma com leak de memória; a latência média do serviço nem mudou, mas um membro já está muito acima dos outros. Agregar esconde, comparar revela. No APM, agrupar a trace metric por host ou por instância e deixar o outlier apontar o desviante economiza a caça manual."
                    },
                    {
                        "type": "table",
                        "value": "[[\"Tipo\",\"Pergunta do cenário\",\"Exemplo com APM\"],[\"Anomaly\",\"fugiu do padrão de sempre?\",\"erro sobe fora do horário previsto\"],[\"Forecast\",\"vai cruzar o limite?\",\"p95 sobe 10ms por dia\"],[\"Outlier\",\"quem foge do grupo?\",\"uma réplica lenta entre vinte\"],[\"Threshold\",\"passou do número?\",\"p95 acima de 800ms agora\"]]"
                    },
                    {
                        "type": "quote",
                        "value": "Dica de cenário: o enunciado descreve sazonalidade (horário de pico, dia da semana) e um desvio: anomaly. Descreve crescimento gradual rumo ao limite: forecast. Descreve um membro destoando entre vários: outlier."
                    },
                    {
                        "type": "text",
                        "value": "## 5. Escolhendo em cenário\n\nLeitura passo a passo do enunciado típico:\n\n1. Existe **ritmo conhecido** e o problema é fugir dele? Anomaly.\n2. O valor ainda não passou do limiar, mas **vai passar** se continuar? Forecast.\n3. O grupo inteiro está bom e **um membro** destoa? Outlier.\n4. Nada disso, é valor contra número? Threshold simples.\n\nE lembrando: os três são metric monitors, então rodam sobre trace metrics (ou qualquer métrica), com a retenção longa que a série precisa para aprender o padrão."
                    },
                    {
                        "type": "text",
                        "value": "## 6. Resumo da aula\n\n- Anomaly: desvio contra o padrão sazonal previsto, com direção e sensibilidade ajustáveis.\n- Forecast: a projeção cruza o limiar antes do valor real cruzar.\n- Outlier: compara os membros de um grupo e acha o desviante.\n- Os três são metric monitors sobre trace metrics."
                    }
                ],
                "questions": [
                    {
                        "statement": "O throughput do serviço cai toda madrugada e sobe no almoço, sempre. Alertar quando fugir desse ritmo usa qual monitor?",
                        "difficulty": "facil",
                        "explanation": "O anomaly detection aprende a sazonalidade e alerta no desvio do padrão previsto, não num número fixo. Threshold dispararia em toda madrugada; outlier e forecast resolvem outros cenários.",
                        "options": [
                            {
                                "text": "Anomaly detection sobre o padrão sazonal",
                                "isCorrect": true
                            },
                            {
                                "text": "Threshold fixo acima de um valor único",
                                "isCorrect": false
                            },
                            {
                                "text": "Outlier comparando os hosts do cluster",
                                "isCorrect": false
                            },
                            {
                                "text": "Forecast do pico de erro semanal",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Vinte réplicas do mesmo serviço e a suspeita de que uma está ruim. Qual monitor acha o membro desviante?",
                        "difficulty": "facil",
                        "explanation": "O outlier compara os membros de um grupo pela mesma métrica e aponta o desviante, exatamente o caso de uma réplica ruim entre vinte. Anomaly exigiria um monitor por réplica.",
                        "options": [
                            {
                                "text": "Outlier sobre o grupo de réplicas",
                                "isCorrect": true
                            },
                            {
                                "text": "Anomaly sobre uma réplica escolhida",
                                "isCorrect": false
                            },
                            {
                                "text": "Forecast da latência média geral",
                                "isCorrect": false
                            },
                            {
                                "text": "Threshold único no total do cluster",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "A latência p95 sobe 10ms por dia há duas semanas e deve cruzar o limite em alguns dias. Qual monitor avisa antes?",
                        "difficulty": "medio",
                        "explanation": "O forecast projeta a tendência e dispara quando a projeção cruza o limiar, avisando antes do valor real passar. Threshold só reagiria depois, e anomaly olha desvio, não destino.",
                        "options": [
                            {
                                "text": "Forecast, quando a projeção cruza o limiar",
                                "isCorrect": true
                            },
                            {
                                "text": "Anomaly, no primeiro desvio do padrão",
                                "isCorrect": false
                            },
                            {
                                "text": "Outlier, no desvio da réplica pior",
                                "isCorrect": false
                            },
                            {
                                "text": "Threshold, só quando o valor já passou",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Um metric monitor com anomaly detection dispara o alerta a partir de quê?",
                        "difficulty": "medio",
                        "explanation": "O monitor de anomaly dispara quando a série se desvia além do tolerado da faixa prevista, na direção configurada. Valor absoluto é o threshold comum, e ausência de dados é a condição de no data.",
                        "options": [
                            {
                                "text": "Do desvio da série contra o padrão previsto",
                                "isCorrect": true
                            },
                            {
                                "text": "Do valor absoluto cruzando um número fixo qualquer",
                                "isCorrect": false
                            },
                            {
                                "text": "Da ausência total de dados no período avaliado",
                                "isCorrect": false
                            },
                            {
                                "text": "Da contagem de spans com erro indexadas na query",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Cenário: o erro do serviço dobra exatamente no pico de uso diário, horário em que o erro sempre sobe um pouco. Qual configuração pega o problema sem virar ruído nos picos normais?",
                        "difficulty": "dificil",
                        "explanation": "Resolução: erro que sempre sobe no pico pede baseline sazonal; o dobro do usual do horário é desvio acima do previsto, e a sensibilidade calibrada separa isso do ruído normal. Threshold fixo dispararia em todo pico.",
                        "options": [
                            {
                                "text": "Anomaly com direção acima e sensibilidade ajustada",
                                "isCorrect": true
                            },
                            {
                                "text": "Threshold fixo no dobro do valor de madrugada",
                                "isCorrect": false
                            },
                            {
                                "text": "Forecast da queda de throughput do fim de semana",
                                "isCorrect": false
                            },
                            {
                                "text": "Outlier comparando os serviços do mesmo domínio",
                                "isCorrect": false
                            }
                        ]
                    }
                ]
            },
            {
                "titulo": "SLOs com dados de APM",
                "blocks": [
                    {
                        "type": "text",
                        "value": "# SLOs com dados de APM\n\nMonitor avisa do sintoma; SLO responde à pergunta do negócio: o serviço cumpriu a promessa que fez? Esta aula monta SLOs em cima dos dados de APM, do SLI ao burn rate, e fecha com o alerta que dispara antes do orçamento acabar."
                    },
                    {
                        "type": "quote",
                        "value": "Vocabulário que a prova exige: **SLI** é a medida, **SLO** é o alvo na janela, **error budget** é o que sobra pra errar (100% menos o alvo) e **burn rate** é a velocidade de consumo desse orçamento. O alerta de SLO existe pra queimar o orçamento antes de ele acabar."
                    },
                    {
                        "type": "text",
                        "value": "## 1. SLI e SLO\n\nO **SLI** (Service Level Indicator) é a medida quantitativa da confiabilidade; o **SLO** (Service Level Objective) é o alvo percentual do SLI numa janela de tempo. Com dados de APM, os dois SLI clássicos:\n\n- **Latência**: a fração das requisições que respondeu abaixo do limiar (por exemplo, 95% dos requests abaixo de 300ms).\n- **Taxa de erro**: a fração das requisições concluída sem erro.\n\nO SLI mora no dado do usuário: não é CPU abaixo de 70%, é a requisição que foi rápida e certa. O tracing é a fonte natural disso, porque mede cada requisição de ponta a ponta."
                    },
                    {
                        "type": "text",
                        "value": "## 2. As fontes do SLI\n\nNo Datadog, um SLO desses se apoia em **trace metrics**: o cálculo vira bons eventos divididos por eventos totais (as requisições rápidas sobre todas, as sem erro sobre todas), com a janela rolando por cima da série. O caminho alternativo é o **monitor-based SLO** apoiado num trace analytics monitor, quando a definição de bom evento só se expressa como query fina sobre spans.\n\nNa prática a métrica resolve quase tudo; a query sobre spans entra quando o SLI tem filtro que a métrica agregada não descreve."
                    },
                    {
                        "type": "code",
                        "value": "```yaml\n# SLO de latência do checkout alimentado por trace metrics\nindicator: fração de requisições abaixo do limiar\ngood_event: requisição com duração menor que 300ms\nwindow: 30 dias (rolling)\ntarget: 99%\n```"
                    },
                    {
                        "type": "text",
                        "value": "## 3. Janela e alvo\n\nA janela do SLO é **rolante** (o passado recente sempre reavaliado), com as opções clássicas de 7, 30 e 90 dias; pode haver mais de uma janela no mesmo SLO, com uma marcada como principal. O **alvo** é a porcentagem que a promessa exige, e a orientação da documentação é clara: alvo **estritamente abaixo de 100%**.\n\nO motivo é o conceito seguinte: alvo total não deixa margem pra nada, nem pros erros do dia a dia nem pros alertas que medem o orçamento."
                    },
                    {
                        "type": "text",
                        "value": "## 4. Error budget\n\nO **error budget** é o complemento do alvo: 100% menos a porcentagem prometida. SLO de 99% de requisições boas deixa 1% de orçamento de erro na janela. É esse 1% que o time gasta com deploys, incidentes e experimentos.\n\nO orçamento muda a conversa: em vez de zero erro (impossível), a regra é pausar a entrega de features e investir em confiabilidade quando o orçamento ameaça acabar. Alvo de 100% zera o orçamento e quebra a própria lógica, inclusive o cálculo dos alertas."
                    },
                    {
                        "type": "text",
                        "value": "## 5. Burn rate\n\nO **burn rate** mede a **velocidade** de consumo do orçamento: ritmo 1 significa gastar o orçamento exatamente ao longo da janela; burn rate 6 significa queimar seis vezes mais rápido, ou seja, esgotar antes do fim. A plataforma sinaliza na lista de SLOs o consumo das últimas duas horas: queima acima de 6 é crítica, entre 1 e 6 é elevada.\n\nPor que não olhar só o restante acumulado? Porque um incidente de uma hora pode estar queimando o orçamento de 30 dias inteiro enquanto o percentual restante ainda parece confortável. Ritmo avisa antes."
                    },
                    {
                        "type": "table",
                        "value": "[[\"Termo\",\"O que é\",\"Exemplo com alvo de 99%\"],[\"SLI\",\"a medida da confiabilidade\",\"97% dos requests rápidos\"],[\"SLO\",\"o alvo na janela\",\"99% em 30 dias\"],[\"Error budget\",\"o que pode errar\",\"1% da janela\"],[\"Burn rate\",\"a velocidade do gasto\",\"queima 6 vezes mais rápido\"]]"
                    },
                    {
                        "type": "quote",
                        "value": "A prova pergunta quando o alerta de SLO dispara em duas versões: o **error budget alert** avisa quando o restante do orçamento cruza o limiar configurado; o **burn rate alert** avisa quando o ritmo de consumo indica que o orçamento acaba antes do fim da janela. Os dois existem pra disparar ANTES do SLO quebrar, não depois."
                    },
                    {
                        "type": "text",
                        "value": "## 6. Resumo da aula\n\n- SLI de latência e de erro nascem dos dados de APM (trace metrics ou query sobre spans).\n- Janela rolante de 7, 30 ou 90 dias e alvo estritamente abaixo de 100%.\n- Error budget: 100% menos o alvo, o espaço pra errar na janela.\n- Burn rate: velocidade do gasto; os alertas de SLO disparam antes de quebrar."
                    }
                ],
                "questions": [
                    {
                        "statement": "Um SLO de latência tem alvo de 99% numa janela de 30 dias. Qual é o error budget dessa janela?",
                        "difficulty": "facil",
                        "explanation": "O error budget é o complemento do alvo: 100% menos 99% deixam 1% da janela pra falhar. É esse espaço que deploys e incidentes consomem ao longo dos 30 dias.",
                        "options": [
                            {
                                "text": "1%, a fração que pode falhar sem quebrar",
                                "isCorrect": true
                            },
                            {
                                "text": "99%, o mesmo valor do alvo escolhido",
                                "isCorrect": false
                            },
                            {
                                "text": "50%, metade do alvo por segurança",
                                "isCorrect": false
                            },
                            {
                                "text": "0%, porque o alvo já é bem rigoroso",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Como se constrói um SLI de latência com dados de APM?",
                        "difficulty": "facil",
                        "explanation": "SLI de latência é a fração de bons eventos: requisições abaixo do limiar divididas pelo total, cálculo natural sobre trace metrics. CPU e retenção não medem experiência, e somar durações não é taxa.",
                        "options": [
                            {
                                "text": "Requisições rápidas divididas pelo total de requisições",
                                "isCorrect": true
                            },
                            {
                                "text": "Média de CPU do serviço dividida pelo número de hosts",
                                "isCorrect": false
                            },
                            {
                                "text": "Total de traces indexados multiplicado pela retenção",
                                "isCorrect": false
                            },
                            {
                                "text": "Soma das durações das spans dividida pelas spans de erro",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Por que a documentação orienta alvos de SLO estritamente abaixo de 100%?",
                        "difficulty": "medio",
                        "explanation": "Alvo de 100% deixa o error budget igual a zero, sem margem pra nenhum erro e sem base pros cálculos dos alertas de SLO. Por isso a orientação é alvo estritamente menor que 100%.",
                        "options": [
                            {
                                "text": "Porque o error budget ficaria igual a zero",
                                "isCorrect": true
                            },
                            {
                                "text": "Porque a UI bloqueia alvos com esse valor",
                                "isCorrect": false
                            },
                            {
                                "text": "Porque janelas de 7 dias não suportam alto alvo",
                                "isCorrect": false
                            },
                            {
                                "text": "Porque o burn rate seria sempre zero no período",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "O que o burn rate de um SLO mede?",
                        "difficulty": "medio",
                        "explanation": "O burn rate é a velocidade de consumo do orçamento em relação ao ritmo que o esgotaria no fim da janela. Total acumulado, alvo cumprido e contagem de alertas são outras medidas, não o ritmo.",
                        "options": [
                            {
                                "text": "A velocidade de consumo do error budget",
                                "isCorrect": true
                            },
                            {
                                "text": "O total de erro acumulado na janela",
                                "isCorrect": false
                            },
                            {
                                "text": "A porcentagem do alvo já cumprida",
                                "isCorrect": false
                            },
                            {
                                "text": "O número de alertas disparados no mês",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Cenário: SLO de 30 dias ainda com quase todo o orçamento, mas um incidente começou a gastá-lo rápido. O time quer ser avisado antes do fim da janela. Qual alerta?",
                        "difficulty": "dificil",
                        "explanation": "Resolução: orçamento ainda cheio sendo gasto rápido é o caso do burn rate alert, que dispara no consumo acelerado antes do fim da janela. O error budget alert olha o restante acumulado e avisaria mais tarde.",
                        "options": [
                            {
                                "text": "Burn rate alert, no consumo acelerado do orçamento",
                                "isCorrect": true
                            },
                            {
                                "text": "Error budget alert, no restante acumulado do período",
                                "isCorrect": false
                            },
                            {
                                "text": "Threshold no p95 diário, independente do SLO",
                                "isCorrect": false
                            },
                            {
                                "text": "Anomaly no throughput, sem olhar o alvo",
                                "isCorrect": false
                            }
                        ]
                    }
                ]
            },
            {
                "titulo": "Notificações e o ciclo de alerta",
                "blocks": [
                    {
                        "type": "text",
                        "value": "# Notificações e o ciclo de alerta\n\nO melhor monitor do mundo fracassa se o aviso chega errado: texto genérico, destinatário errado, ninguém acordado. A última aula do módulo fecha o ciclo: mensagem com template variables, prioridade, renotify com escalonamento, integrações de destino e as boas práticas que evitam a fadiga de alerta."
                    },
                    {
                        "type": "quote",
                        "value": "O ciclo que a prova descreve: **detectar -> notificar -> responder -> resolver**. A mensagem do monitor usa **template variables**, tem **prioridade** de P1 a P5, pode **renotificar** com escalation message e chega por **Slack, PagerDuty, email** e afins. Boa prática: alertar no sintoma, direcionar pra pessoa certa e não gerar ruído."
                    },
                    {
                        "type": "text",
                        "value": "## 1. A mensagem do monitor\n\nA mensagem é markdown com **template variables** que a plataforma preenche no disparo: o valor medido (`{{value}}`), o limiar cruzado (`{{threshold}}`) e as tags do escopo (`{{host.name}}`, `{{service.name}}`). As **conditional variables** mudam o texto conforme o estado: o bloco `{{#is_alert}}` só vai na notificação de alerta, `{{#is_warning}}` só no aviso, `{{#is_renotify}}` só na renotificação.\n\nO resultado: uma mensagem que diz o que aconteceu, onde e com quais números, em vez de um aviso genérico de monitor disparado."
                    },
                    {
                        "type": "code",
                        "value": "```text\n{{#is_alert}}\nLatência p95 em {{service.name}} (env {{env.name}}): {{value}} acima de {{threshold}}.\nRunbook: https://wiki.exemplo/runbook-latencia\n@slack-sre-alertas @pagamento-oncall@empresa.com\n{{/is_alert}}\n{{#is_renotify}}\nSegundo aviso: incidente segue aberto, escalar pro gerente de plantão.\n{{/is_renotify}}\n```"
                    },
                    {
                        "type": "text",
                        "value": "## 2. Prioridade e roteamento\n\nCada monitor carrega uma **prioridade** de **P1 a P5** (P1 a mais alta), que orienta a triagem e pode ser sobrescrita na própria mensagem com `{{override_priority 'P1'}}`, por exemplo para dar pesos diferentes a alerta e aviso.\n\nOs **destinatários** entram como handles na mensagem ou por **notification rules**, que roteiam por tags: monitor com tag `team:pagamentos` notifica o canal do time de pagamentos sem ninguém configurar monitor por monitor. Email direto (`@pessoa@empresa.com`) segue válido pra casos pontuais."
                    },
                    {
                        "type": "text",
                        "value": "## 3. Renotify e escalonamento\n\nO **renotify** repete a notificação em intervalo configurado enquanto o monitor segue nos estados escolhidos (alerta, aviso ou sem dados), com limite opcional de repetições. Junto vem o **escalation message**: um texto extra, normalmente no bloco `{{#is_renotify}}`, que sobe o tom ou troca o destinatário (como `@pagerduty-gestor`) quando o problema persiste.\n\nÉ o mecanismo de escalonamento embutido: o primeiro aviso vai pro canal; se ninguém resolver, o segundo acorda quem decide."
                    },
                    {
                        "type": "table",
                        "value": "[[\"Peça\",\"O que faz\",\"Exemplo\"],[\"Template variable\",\"preenche valor e contexto\",\"{{value}} e {{threshold}}\"],[\"Conditional block\",\"muda o texto por estado\",\"{{#is_alert}}\"],[\"Prioridade\",\"classifica a urgência\",\"P1 a P5\"],[\"Renotify\",\"repete até resolver\",\"a cada 30 minutos\"],[\"Escalation message\",\"sobe o tom na repetição\",\"avisar o gestor\"]]"
                    },
                    {
                        "type": "text",
                        "value": "## 4. Integrações de destino\n\nO mesmo monitor notifica vários destinos: **Slack** pra discussão do time (com threading dos avisos de um mesmo ciclo), **PagerDuty** pra acordar o plantonista de verdade, **email** pra registro e stakeholders, além de webhooks, Microsoft Teams e integrações de ticket. O formato `@pagerduty-servico` na mensagem decide qual integração recebe.\n\nA regra prática: page no PagerDuty é pra sintoma de usuário que derruba a promessa; Slack é pra investigar junto; email é pra quem precisa saber, não pra quem precisa agir."
                    },
                    {
                        "type": "quote",
                        "value": "Três boas práticas que a prova repete: alertar no **sintoma** que o usuário sente (latência, erro), não na causa interna; direcionar o aviso para a **pessoa certa** (dono do serviço, não o time todo); e evitar **fadiga**, porque alerta ignorado é alerta morto. Downtime programado silencia janelas conhecidas de manutenção."
                    },
                    {
                        "type": "text",
                        "value": "## 5. O ciclo completo\n\n1. **Detectar**: o monitor avalia a condição na cadência configurada.\n2. **Notificar**: a mensagem com variáveis preenchidas vai pro destino certo, com a prioridade certa.\n3. **Responder**: quem recebe investiga com o painel, os traces e o runbook linkado; o renotify cobra se a resposta demorar.\n4. **Resolver**: a condição volta ao normal, o monitor envia a notificação de recuperação e o ciclo fecha.\n\nCada peça da aula tem lugar no ciclo: template variable na notificação, prioridade e integração no roteamento, renotify na resposta, downtime e limiares calibrados na saúde do ciclo."
                    },
                    {
                        "type": "text",
                        "value": "## 6. Resumo da aula\n\n- Mensagem em markdown com template variables e blocos condicionais por estado.\n- Prioridade de P1 a P5, handles e notification rules roteiam o aviso.\n- Renotify com escalation message escala a resposta que não vem.\n- Detectar, notificar, responder, resolver, com alerta no sintoma e sem ruído."
                    }
                ],
                "questions": [
                    {
                        "statement": "No texto do monitor, o que uma template variable como {{value}} faz na notificação?",
                        "difficulty": "facil",
                        "explanation": "A template variable é preenchida no momento do disparo com o valor medido e o contexto das tags, montando mensagem específica. Ela não bloqueia envio, não esconde query e não converte formato.",
                        "options": [
                            {
                                "text": "Preenche o valor medido no momento do disparo",
                                "isCorrect": true
                            },
                            {
                                "text": "Bloqueia o envio enquanto o alerta estiver ativo",
                                "isCorrect": false
                            },
                            {
                                "text": "Esconde a query do monitor para o destinatário",
                                "isCorrect": false
                            },
                            {
                                "text": "Converte a mensagem para o formato do Slack",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Qual recurso acorda o plantonista de madrugada com um page de verdade?",
                        "difficulty": "facil",
                        "explanation": "PagerDuty é a integração de page que acorda o plantonista, acionada com @pagerduty no aviso. Slack informa o time, email registra e webhook integra sistemas.",
                        "options": [
                            {
                                "text": "Integração PagerDuty com @pagerduty no aviso",
                                "isCorrect": true
                            },
                            {
                                "text": "Email transacional enviado pela integração SMTP",
                                "isCorrect": false
                            },
                            {
                                "text": "Mensagem no canal do Slack com thread agrupada",
                                "isCorrect": false
                            },
                            {
                                "text": "Webhook que grava o alerta num arquivo de log",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Para que serve o renotify configurado num monitor?",
                        "difficulty": "medio",
                        "explanation": "O renotify repete a notificação nos estados escolhidos até o problema ser resolvido, com escalation message opcional. Recuperação é outro aviso, trocar destinatário é roteamento e silenciar manutenção é downtime.",
                        "options": [
                            {
                                "text": "Repetir o aviso enquanto o problema não é resolvido",
                                "isCorrect": true
                            },
                            {
                                "text": "Enviar a notificação só quando o estado se recupera",
                                "isCorrect": false
                            },
                            {
                                "text": "Trocar o destinatário a cada novo disparo do alerta",
                                "isCorrect": false
                            },
                            {
                                "text": "Silenciar o monitor durante a janela de manutenção",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Qual prática reduz a fadiga de alerta no ciclo de detectar, notificar, responder e resolver?",
                        "difficulty": "medio",
                        "explanation": "Alertar no sintoma que o usuário sente e rotear ao dono do serviço gera avisos acionáveis e poucos. Disparar em toda mudança de valor e notificar o time todo fabricam o ruído que vira fadiga.",
                        "options": [
                            {
                                "text": "Alertar no sintoma do usuário e rotear ao dono do serviço",
                                "isCorrect": true
                            },
                            {
                                "text": "Disparar em toda mudança de valor das métricas coletadas",
                                "isCorrect": false
                            },
                            {
                                "text": "Notificar todo o time de engenharia em cada alerta crítico",
                                "isCorrect": false
                            },
                            {
                                "text": "Aumentar o intervalo de avaliação até o alerta sumir",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Cenário: o time parou de ler os alertas porque metade dispara em janelas de deploy agendadas. Qual ajuste ataca a causa sem perder sinal real?",
                        "difficulty": "dificil",
                        "explanation": "Resolução: alertas de janela agendada e conhecida são exatamente o caso do downtime programado, que silencia o monitor no período sem perder sinal real fora dela. Desligar monitores e dobrar limiares escondem problema de verdade.",
                        "options": [
                            {
                                "text": "Downtime programado nas janelas de manutenção conhecidas",
                                "isCorrect": true
                            },
                            {
                                "text": "Desligar os monitores com mais falsos disparos no mês",
                                "isCorrect": false
                            },
                            {
                                "text": "Trocar todos os limiares para o dobro do valor atual",
                                "isCorrect": false
                            },
                            {
                                "text": "Mover as notificações para um canal que ninguém acompanha",
                                "isCorrect": false
                            }
                        ]
                    }
                ]
            }
        ]
    },
    {
        "titulo": "Módulo 7 - Troubleshooting e fechamento",
        "aulas": [
            {
                "titulo": "Trace Search durante o incidente",
                "blocks": [
                    {
                        "type": "text",
                        "value": "# Trace Search durante o incidente\n\nO último domínio do guia se chama Troubleshooting Application using APM e a primeira habilidade dele é achar o trace certo com o relógio correndo. Esta aula monta o ritual do Trace Search durante um incidente: por onde entrar, o que filtrar, como ordenar e como não cair na armadilha do outlier."
                    },
                    {
                        "type": "quote",
                        "value": "A prova cobra a **sequência do incidente**: página do serviço envolvido, filtro de `status` e `duration`, ordenação por duração, o trace REPRESENTATIVO e o Live Search pro agora. Dado o momento da investigação, escolher a próxima parada é a questão inteira."
                    },
                    {
                        "type": "text",
                        "value": "## 1. Comece na página do serviço envolvido\n\nO erro clássico é abrir o Trace Explorer do zero e digitar uma busca genérica enquanto o incidente corre. O caminho que a prática consagra começa na **página do serviço** (APM > Services > o serviço em questão): ela mostra latência, throughput e taxa de erro na janela, lista os **recursos** (endpoints) do serviço e já entrega o atalho pra busca de traces filtrada por ele.\n\nEntrar pela página do serviço responde duas perguntas de uma vez: o problema é DESTE serviço mesmo, e em qual endpoint ele se concentra. Só depois disso a busca de traces entra, já com metade dos filtros pronta."
                    },
                    {
                        "type": "text",
                        "value": "## 2. A query do incidente\n\nDois filtros dominam o ritual de busca. O **status** separa falha de lentidão: `status:error` traz os traces cuja requisição terminou em erro. A **duration** isola os lentos: `duration:>2s` traz o que passou do limite que importa (o X da query vem do seu SLO ou do p95 que disparou o alerta).\n\nCombinados com o serviço e o ambiente, eles formam a query canônica do incidente:"
                    },
                    {
                        "type": "code",
                        "value": "```text\n# falhas do serviço em produção\nservice:checkout-api env:production status:error\n\n# lentidão acima do limite que disparou o alerta\nservice:checkout-api env:production duration:>2s\n\n# o endpoint específico que a página do serviço apontou\nservice:checkout-api resource_name:\"GET /checkout\" duration:>2s\n```"
                    },
                    {
                        "type": "text",
                        "value": "## 3. Ordene pela duração e procure o padrão\n\nCom a query certa, **ordene a lista pela duração**: os piores traces vêm primeiro. E aqui mora a disciplina que a prova cobra: o objetivo NÃO é achar o trace mais lento de todos, é achar o **trace representativo**, aquele que mostra o padrão que se repete.\n\nO método: abra três a cinco traces lentos, um depois do outro, e observe o que aparece em todos. Se cada um deles mostra a mesma span de banco com 800ms, esse é o padrão e a investigação tem endereço. Se só um trace isolado tem um timeout gigante e os outros contam outra história, o outlier é um acidente raro, não a causa do p95 alto."
                    },
                    {
                        "type": "quote",
                        "value": "Pegadinha recorrente: o trace mais lento de todos costuma ser um evento raro (timeout de rede, cliente que abandonou a requisição). A causa do p95 alto mora no padrão dos traces lentos, não no outlier único."
                    },
                    {
                        "type": "text",
                        "value": "## 4. Live Search durante o incidente\n\nIncidente em andamento é uma corrida contra a indexação. O **Retained Search** consulta os traces indexados e retidos; o **Live Search** mostra o que está chegando agora, numa janela curta, sem esperar a indexação completa. Durante o incidente ativo, o Live responde as perguntas urgentes: a lentidão continua depois do restart? o erro parou depois da correção? o deploy canário está errando?\n\nPassada a urgência, a investigação de padrão volta pro Retained, onde a busca completa vale. São duas ferramentas do mesmo Trace Explorer servindo dois momentos do mesmo incidente."
                    },
                    {
                        "type": "table",
                        "value": "[[\"Momento\",\"Ferramenta ou filtro\",\"Pergunta que responde\"],[\"Triagem inicial\",\"página do serviço\",\"é este serviço e qual endpoint\"],[\"Falha\",\"status:error\",\"quais requisições falharam\"],[\"Lentidão\",\"duration:>2s\",\"quais passaram do limite\"],[\"Incidente em curso\",\"Live Search\",\"o que está acontecendo agora\"],[\"Depois de estabilizado\",\"Retained Search\",\"qual o padrão do que ficou indexado\"],[\"Toda segunda-feira\",\"visão salva\",\"a mesma investigação sem redigitar\"]]"
                    },
                    {
                        "type": "text",
                        "value": "## 5. Salve a busca pra reuso\n\nA investigação que salvou o dia de hoje vai salvar o de novo na próxima semana. O Trace Explorer deixa **salvar a consulta como uma visão salva (saved view)**: query, janela de tempo e configuração de colunas ficam guardadas com nome, prontas pra reabrir com um clique e compartilhar com o time.\n\nO hábito que separa times maduros: cada incidente relevante termina com uma visão salva nomeada (checkout erros, pagamento lento, relatorio p95) e o plantonista da próxima semana começa a investigação de onde a de hoje parou, não do zero."
                    },
                    {
                        "type": "text",
                        "value": "## 6. Resumo da aula\n\n- Comece na página do serviço envolvido; a busca de traces entra já filtrada.\n- `status:error` pra falha, `duration:>Xs` pra lentidão, `resource_name` pra endpoint específico.\n- Ordene por duração, abra três a cinco traces e persiga o padrão, não o outlier.\n- Live Search no calor do incidente; Retained Search pro padrão depois.\n- Salve a busca como visão salva: investigação é assinatura que se reusa."
                    }
                ],
                "questions": [
                    {
                        "statement": "O p95 do checkout subiu e o plantonista abriu o Trace Explorer com uma busca genérica sem serviço nem ambiente. Segundo o ritual da aula, onde a investigação deveria começar?",
                        "difficulty": "facil",
                        "explanation": "A sequência canônica começa na página do serviço envolvido, que já entrega latência por endpoint e o atalho pra busca filtrada. Dashboard de infraestrutura e Log Explorer pertencem a outra fase, depois do serviço ser confirmado.",
                        "options": [
                            {
                                "text": "Na página do serviço, com os recursos e o atalho de busca",
                                "isCorrect": true
                            },
                            {
                                "text": "No dashboard de infraestrutura, olhando a CPU dos hosts",
                                "isCorrect": false
                            },
                            {
                                "text": "No Log Explorer, filtrando a severidade error do dia",
                                "isCorrect": false
                            },
                            {
                                "text": "Na lista de monitores, ordenando pelos alertas mais antigos",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Qual par de filtros isola, na busca de traces, as requisições lentas do serviço em produção?",
                        "difficulty": "facil",
                        "explanation": "A query do incidente combina o serviço com o ambiente e o limite de duração, como `service:checkout-api env:production duration:>2s`. trace_id serve pra um evento específico e retention não é filtro de busca.",
                        "options": [
                            {
                                "text": "service com env e duration acima do limite",
                                "isCorrect": true
                            },
                            {
                                "text": "trace_id com span_id de um evento isolado",
                                "isCorrect": false
                            },
                            {
                                "text": "operation_name com hostname do host do Agent",
                                "isCorrect": false
                            },
                            {
                                "text": "retention com live e a régua de trinta dias",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "O time abriu o trace mais lento de todos e a span de banco domina a duração. Antes de otimizar a query, o que o método da aula manda fazer?",
                        "difficulty": "medio",
                        "explanation": "O trace mais lento pode ser um outlier raro; a confirmação vem de abrir mais traces lentos e verificar que o mesmo padrão se repete. Otimizar de imediato, reiniciar o banco ou mexer em retenção agem antes da confirmação da causa.",
                        "options": [
                            {
                                "text": "Abrir mais traces lentos e confirmar que o padrão se repete",
                                "isCorrect": true
                            },
                            {
                                "text": "Otimizar a query na hora, pois o outlier é sempre a causa",
                                "isCorrect": false
                            },
                            {
                                "text": "Reiniciar o banco de dados e ver se o p95 cai no gráfico",
                                "isCorrect": false
                            },
                            {
                                "text": "Aumentar a retenção do índice e aguardar o p95 baixar",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "O incidente está em andamento e o time quer enxergar os traces que chegam neste momento, inclusive os que ainda não foram indexados. O que usar?",
                        "difficulty": "medio",
                        "explanation": "O Live Search mostra o que está chegando numa janela curta, sem depender da indexação; o Retained consulta o histórico indexado. Monitor de métrica e export CSV olham agregados, não o fluxo do agora.",
                        "options": [
                            {
                                "text": "Live Search, que mostra o agora sem esperar indexação",
                                "isCorrect": true
                            },
                            {
                                "text": "Retained Search com a régua de tempo ampliada em dias",
                                "isCorrect": false
                            },
                            {
                                "text": "Um monitor de métrica com janela de avaliação mais longa",
                                "isCorrect": false
                            },
                            {
                                "text": "O export em CSV do histórico completo do serviço",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Cenário: o p95 subiu, alguns traces lentos já aparecem na busca indexada, mas o time suspeita que ela não reflete tudo o que está acontecendo neste exato momento. Qual é a leitura correta sobre as duas buscas?",
                        "difficulty": "dificil",
                        "explanation": "Retained e Live leem camadas diferentes: o Retained consulta os traces indexados e retidos, enquanto o Live cobre a janela do agora, incluindo o que ainda não passou pela indexação. Dizer que os dois leem o mesmo índice ou que o Live indexa primeiro inverte o desenho.",
                        "options": [
                            {
                                "text": "O Retained lê o indexado; o Live cobre o agora, sem indexação",
                                "isCorrect": true
                            },
                            {
                                "text": "O Retained cobre tudo que o Agent enviou; o Live é visual",
                                "isCorrect": false
                            },
                            {
                                "text": "O Live indexa primeiro; o Retained lê o que ele descartou",
                                "isCorrect": false
                            },
                            {
                                "text": "Os dois leem o mesmo índice mudando só a régua de tempo",
                                "isCorrect": false
                            }
                        ]
                    }
                ]
            },
            {
                "titulo": "A investigação passo a passo",
                "blocks": [
                    {
                        "type": "text",
                        "value": "# A investigação passo a passo\n\nAchei o trace representativo, começa a parte que separa o diagnóstico do achismo: descer da hierarquia de spans até a culpada, classificar o tipo dela e confirmar a causa nos outros pilares. Esta aula monta o passo a passo completo, do serviço lento à confirmação."
                    },
                    {
                        "type": "quote",
                        "value": "A regra de ouro que amarra a trilha: **sintoma agregado, trace exemplar, causa na span, confirmação nos pilares**. A prova de troubleshooting é essa ordem embaralhada em distratores."
                    },
                    {
                        "type": "text",
                        "value": "## 1. Do serviço lento à span culpada\n\nAberto o trace, a linha do tempo de barras conta a história: cada barra é uma span, o encaixe é a hierarquia parent/child. A **span culpada** é a que concentra a maior parte da duração da requisição: uma barra larga de `db.query` dentro de um handler enxuto conta mais que dez chamadas rápidas.\n\nDois cuidados de leitura. Primeiro, uma span longa com filhas longas dentro é um contêiner, não a causa: desça até a barra larga que não tem filhas gordas. Segundo, atenção ao paralelismo: chamadas concorrentes contam uma vez no total, não somadas."
                    },
                    {
                        "type": "text",
                        "value": "## 2. O tipo da span diz a família da causa\n\nAchada a span, classifique o tipo: **db** (banco), **http** (chamada a outro serviço), **cache** (redis e afins), **fila** (produce e consume). Cada tipo tem suspeito padrão, e é aqui que a investigação ganha endereço:"
                    },
                    {
                        "type": "table",
                        "value": "[[\"Tipo de span\",\"Suspeito típico\",\"Confirmação\"],[\"db.query\",\"query sem índice ou volume que cresceu\",\"logs com a query e métrica do banco\"],[\"http.request\",\"dependência lenta ou retry em cascata\",\"traces do serviço chamado\"],[\"redis.command\",\"cache miss em cascata ou expiração\",\"taxa de acerto e logs do cache\"],[\"fila consume\",\"consumer atrasado ou acúmulo\",\"lag da fila e logs do consumidor\"]]"
                    },
                    {
                        "type": "text",
                        "value": "## 3. Correlacione com logs pelo trace_id\n\nA span aponta o dedo; os logs fecham o caso. Com a **injeção de logs ativa**, a biblioteca de tracing carimba cada linha de log da requisição com o **trace_id**, e a busca no Log Explorer por esse id devolve exatamente as linhas daquela requisição, na ordem dos eventos.\n\nÉ a confirmação que transforma suspeita em causa: a span `db.query` de 900ms vira uma linha de log com a query real, o erro do banco ou o timeout que explica os 900ms."
                    },
                    {
                        "type": "code",
                        "value": "```bash\n# liga a injeção do contexto do trace nos logs (ddtrace Python)\nexport DD_LOGS_INJECTION=true\n```\n\n```text\n# no Log Explorer: as linhas de log da mesma requisição\nservice:pagamento @dd.trace_id:1234567890123456789\n```"
                    },
                    {
                        "type": "text",
                        "value": "## 4. Coincidiu com deploy: deployment tracking\n\nSe a linha do tempo do incidente coincide com um deploy, a próxima parada é o **Deployment Tracking** do serviço: alimentado pela tag `version` do unified service tagging, ele separa a performance por versão e permite comparar a nova com a anterior. Latência que sobe num degrau exato na troca de versão é o desenho clássico de regressão introduzida pelo deploy.\n\nSem a tag `version` emitida pela aplicação, o degrau existe mas não tem rótulo: é mais um motivo pra unified tagging completo (env, service, version)."
                    },
                    {
                        "type": "text",
                        "value": "## 5. CPU e alocação em vez de espera: quando o profiler entra\n\nHá um tipo de lentidão que a span não explica sozinha: o tempo está no **próprio código** do serviço, sem db, http nem fila gordos no caminho. Nesse caso o suspeito é consumo de CPU ou alocação de memória, e a ferramenta é o **Continuous Profiler**: o flame graph mostra qual função gastou CPU ou alocou memória naquele serviço naquele período.\n\nA distinção que a prova cobra: **espera** (banco, rede, fila) se investiga pela span e pela dependência; **execução** (CPU, alocação) se investiga pelo profiler. Escolher a ferramenta errada é o distrator favorito das questões de diagnóstico."
                    },
                    {
                        "type": "quote",
                        "value": "Pergunta de decisão clássica: o tempo do trace está dentro de uma span de dependência ou dentro do código do próprio serviço? Dependência é span; código próprio é profiler."
                    },
                    {
                        "type": "text",
                        "value": "## 6. Resumo da aula\n\n- A span culpada é a barra larga sem filhas gordas; cuidado com contêiner e com paralelismo.\n- Tipo de span dá a família da causa: db, http, cache e fila, cada um com suspeito e confirmação.\n- trace_id nos logs fecha o caso com a linha da requisição real.\n- Coincidência com deploy vai pro Deployment Tracking, pela tag version.\n- Tempo no código próprio vai pro profiler: CPU e alocação, não espera.\n- A regra: sintoma agregado, trace exemplar, causa na span, confirmação nos pilares."
                    }
                ],
                "questions": [
                    {
                        "statement": "Num trace de requisição lenta, como identificar a span culpada?",
                        "difficulty": "facil",
                        "explanation": "A culpada é a span que concentra a maior parte da duração, tipicamente uma barra larga sem filhas gordas dentro. A primeira e a última span são contêineres do caminho, não a causa.",
                        "options": [
                            {
                                "text": "A barra que concentra a maior parte da duração",
                                "isCorrect": true
                            },
                            {
                                "text": "A primeira span do trace, que abre a requisição",
                                "isCorrect": false
                            },
                            {
                                "text": "A span do serviço que recebeu o alerta de latência",
                                "isCorrect": false
                            },
                            {
                                "text": "A última span do trace, que fecha a resposta ao cliente",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Depois de achar o trace exemplar, como pular direto pros logs da mesma requisição?",
                        "difficulty": "facil",
                        "explanation": "Com a injeção ativa, a biblioteca carimba o trace_id em cada linha de log da requisição, e a busca por ele devolve as linhas certas. Hostname, versão e p95 do dashboard não identificam uma requisição específica.",
                        "options": [
                            {
                                "text": "Pelo trace_id injetado nos logs do serviço",
                                "isCorrect": true
                            },
                            {
                                "text": "Pelo hostname do host onde o Agent roda",
                                "isCorrect": false
                            },
                            {
                                "text": "Pelo nome da versão publicada no deploy",
                                "isCorrect": false
                            },
                            {
                                "text": "Pelo timestamp do p95 exibido no dashboard",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "A span culpada é uma db.query de 900ms num endpoint que piorou nas últimas semanas. Qual é a família de causa mais provável?",
                        "difficulty": "medio",
                        "explanation": "Span de banco lenta aponta pra query sem índice adequado ou volume de dados que cresceu; a confirmação vem dos logs com a query e das métricas do banco. Propagação de contexto e sampling não afetam a duração da span.",
                        "options": [
                            {
                                "text": "Query sem índice ou volume que cresceu na tabela",
                                "isCorrect": true
                            },
                            {
                                "text": "Falta de propagação de contexto entre os serviços",
                                "isCorrect": false
                            },
                            {
                                "text": "Erro de configuração do Agent na porta 8126",
                                "isCorrect": false
                            },
                            {
                                "text": "Sampling agressivo cortando os traces do serviço",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "A latência do serviço subiu num degrau exato na noite anterior e o time desconfia do deploy que saiu no mesmo horário. Qual é a primeira parada da investigação?",
                        "difficulty": "medio",
                        "explanation": "Degrau coincidente com deploy vai pro Deployment Tracking, que separa a performance por version e permite comparar a versão nova com a anterior. Profiler e Error Tracking entram se a comparação apontar execução ou erro, não antes.",
                        "options": [
                            {
                                "text": "Deployment Tracking, comparando a versão nova com a anterior",
                                "isCorrect": true
                            },
                            {
                                "text": "Continuous Profiler, procurando a função que mais aloca memória",
                                "isCorrect": false
                            },
                            {
                                "text": "Error Tracking, abrindo a issue mais recente do serviço",
                                "isCorrect": false
                            },
                            {
                                "text": "Service Catalog, atualizando os donos do serviço",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Cenário: p95 alto, o trace exemplar mostra o tempo concentrado no próprio código do serviço, sem spans gordas de db, http nem fila. Qual é o próximo passo do método?",
                        "difficulty": "dificil",
                        "explanation": "Tempo dentro do próprio código é execução, não espera: o Continuous Profiler mostra qual função consome CPU ou aloca memória naquele período. Filtrar erro, comparar versões e mexer em sampling respondem outras perguntas, não essa.",
                        "options": [
                            {
                                "text": "Abrir o profiler do serviço e achar a função que consome",
                                "isCorrect": true
                            },
                            {
                                "text": "Filtrar status:error e contar os traces com erro no período",
                                "isCorrect": false
                            },
                            {
                                "text": "Comparar as versões no deployment tracking do serviço",
                                "isCorrect": false
                            },
                            {
                                "text": "Aumentar a amostragem de traces e reavaliar o p95",
                                "isCorrect": false
                            }
                        ]
                    }
                ]
            },
            {
                "titulo": "Cenários de prova",
                "blocks": [
                    {
                        "type": "text",
                        "value": "# Cenários de prova\n\nEsta aula junta a trilha inteira no formato da prova: um sintoma, quatro opções, uma correta. São os seis arquétipos que se repetem em questões de troubleshooting de APM, cada um com causa canônica e primeira parada definida. Treine o casamento sintomo, causa, parada."
                    },
                    {
                        "type": "quote",
                        "value": "O distrator favorito da prova é a **resposta certa de outro problema**: opção bonita, tecnicamente verdadeira, que resolve um cenário que não é o do enunciado. Marque o sintoma antes de ler as opções."
                    },
                    {
                        "type": "table",
                        "value": "[[\"Sintoma do enunciado\",\"Causa canônica\",\"Primeira parada\"],[\"Lento logo após o deploy\",\"regressão na versão nova\",\"Deployment Tracking por version\"],[\"Erro só em produção\",\"divergência de ambiente\",\"filtro por env nas buscas\"],[\"Trace quebrado em dois\",\"contexto não propagado\",\"chamada entre os dois serviços\"],[\"Traces sumindo da busca\",\"sampling ou retenção\",\"o que entra e o que fica\"],[\"Lentidão só num endpoint\",\"recurso específico lento\",\"Span Summary do resource\"],[\"Erro repetido afogando o time\",\"mil eventos, uma causa\",\"Error Tracking com issues\"]]"
                    },
                    {
                        "type": "text",
                        "value": "## 1. Lento logo após o deploy\n\nO enunciado clássico: a aplicação ficou lenta minutos depois de um deploy. A resposta canônica é **Deployment Tracking**: com a tag `version` no lugar, a tela separa latência, erro e throughput por versão e a comparação entre a nova e a anterior mostra o degrau. Se a versão nova regrediu, o degrau aparece exatamente na troca.\n\nDistrator recorrente: reiniciar os pods ou escalar horizontalmente. Ambos podem aliviar o sintoma sem tocar na causa, e a questão pede investigação, não paliativo."
                    },
                    {
                        "type": "text",
                        "value": "## 2. Erro só em produção, nunca em staging\n\nO enunciado: o erro reproduz em produção e não em staging. Antes de culpar o código, confira se os dois ambientes estão corretamente **separados pela tag `env`** do unified service tagging. Buscas sem `env` misturam os mundos; com `env:production` e `env:staging` explícitos, você compara os mesmos recursos nos dois ambientes e isola a diferença (configuração, dados, volume, dependência).\n\nA pegadinha: o erro que só existe em produção muitas vezes nasce de dado ou configuração que staging não tem, e a forma de provar é comparar os traces dos dois ambientes lado a lado, filtrando `version` igual."
                    },
                    {
                        "type": "text",
                        "value": "## 3. Trace quebrado entre dois serviços\n\nO enunciado: a requisição atravessa o gateway e o serviço de pagamento, mas aparecem **dois traces separados** em vez de um. A causa clássica é a **falta de propagação de contexto**: o tracer injeta os headers com trace_id na chamada de saída e o tracer do outro lado precisa ler e continuar; quando um dos lados não faz isso, cada serviço abre trace próprio.\n\nNão é sampling (que reduziria o volume, não quebraria um trace em dois) nem retenção (que apagaria depois, não dividiria). Suspeite da chamada entre exatamente os dois serviços citados: cliente HTTP não instrumentado, fila sem propagação de headers, proxy que descarta headers."
                    },
                    {
                        "type": "text",
                        "value": "## 4. Traces sumindo da busca\n\nO enunciado: o serviço roda, mas os traces não aparecem no Trace Explorer como antes. Duas famílias de causa, e a prova usa as duas como distratores mútuos: o **sampling** decidiu que menos traces entram (o dado nunca foi ingerido) ou a **retenção** do índice expirou (o dado entrou e saiu da janela pesquisável).\n\nA discriminação temporal resolve: sumiram minutos depois de acontecer é sampling ou a fronteira do Live Search; sumiram dias depois é retenção. E trace metrics continuam contando a história como métricas mesmo com menos traces indexados."
                    },
                    {
                        "type": "text",
                        "value": "## 5. Latência alta só num endpoint\n\nO enunciado: o serviço está saudável no agregado, mas um endpoint específico demora. A parada é o **Span Summary** do recurso: o painel por resource reúne latência por percentil, taxa de erro e throughput daquele endpoint específico, e a busca com `resource_name` traz os traces só dele.\n\nO erro comum: investigar o serviço inteiro e se perder no ruído dos endpoints sadios. A palavra que decide a questão é só: o problema é DESTE recurso, e a ferramenta tem que ter essa granularidade."
                    },
                    {
                        "type": "text",
                        "value": "## 6. Erro repetido afogando o time\n\nO enunciado: o mesmo erro dispara milhares de eventos por hora e o time se perde no volume. A resposta canônica é o **Error Tracking**: erros com o mesmo fingerprint (tipo, mensagem e stack) são **agrupados num único issue**, com contagem, primeira ocorrência, impacto e estado de triagem. Mil alertas viram um cartão de trabalho.\n\nO issue ainda conecta ao que importa: a stack trace com o quadro culpado e, com a integração de código, o commit suspeito. Silenciar o serviço ou aumentar sampling joga o problema pra baixo do tapete."
                    },
                    {
                        "type": "code",
                        "value": "```text\n# os arquétipos em uma query cada\nservice:pagamento env:production status:error      # erro só em produção\nservice:pagamento version:\"2.14.0\" duration:>2s   # lento após o deploy\nservice:pagamento resource_name:\"GET /relatorio\"  # lentidão num endpoint\n```"
                    },
                    {
                        "type": "quote",
                        "value": "Método de eliminação em duas passadas: fora as opções de categoria errada (paliativo contra investigação, plataforma contra aplicação), fora as que resolvem outro sintoma. A que sobra responde ao requisito do enunciado."
                    },
                    {
                        "type": "text",
                        "value": "## 7. Resumo da aula\n\n- Lento após deploy: Deployment Tracking comparando versões pela tag version.\n- Erro só em produção: env do unified tagging separando mundos na mesma busca.\n- Trace quebrado em dois: propagação de contexto ausente na fronteira citada.\n- Traces sumindo: sampling (nunca entrou) ou retenção (entrou e expirou).\n- Lentidão num endpoint: Span Summary e resource_name, granularidade de recurso.\n- Erro em massa: Error Tracking agrupa por fingerprint num issue único."
                    }
                ],
                "questions": [
                    {
                        "statement": "Uma requisição que atravessa gateway e pagamento aparece como dois traces separados no Datadog. Qual é a causa clássica?",
                        "difficulty": "facil",
                        "explanation": "Sem a propagação do contexto (headers com trace_id) na fronteira entre os dois serviços, cada um abre trace próprio. Sampling reduziria volume e retenção apagaria depois; nenhum dos dois divide um trace em dois.",
                        "options": [
                            {
                                "text": "Falta de propagação de contexto entre os dois serviços",
                                "isCorrect": true
                            },
                            {
                                "text": "Retenção curta dos índices de traces da organização",
                                "isCorrect": false
                            },
                            {
                                "text": "Sampling head baseado no volume alto do gateway",
                                "isCorrect": false
                            },
                            {
                                "text": "Agent do pagamento em versão mais antiga que a do gateway",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Um erro reproduz em produção e nunca em staging. Como isolar corretamente a diferença entre os ambientes na investigação?",
                        "difficulty": "facil",
                        "explanation": "A tag env do unified tagging separa os ambientes nas mesmas buscas: compare os traces de env:production e env:staging com a mesma version e o mesmo resource. Trocar nomes ou desligar tracing de staging destrói justamente a comparação.",
                        "options": [
                            {
                                "text": "Filtrar env:production e env:staging nas mesmas buscas",
                                "isCorrect": true
                            },
                            {
                                "text": "Trocar o nome do service em produção pra diferenciar",
                                "isCorrect": false
                            },
                            {
                                "text": "Desligar o tracing de staging até o erro ser resolvido",
                                "isCorrect": false
                            },
                            {
                                "text": "Comparar o volume ingerido nos dois ambientes apenas",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Traces de um serviço que antes apareciam no Trace Explorer sumiram. Qual par de explicações cobre o caso?",
                        "difficulty": "medio",
                        "explanation": "As duas famílias canônicas: sampling que cortou a ingestão (o trace nunca entrou) e retenção do índice que expirou (entrou e saiu da janela pesquisável). Quebra de contexto divide traces, não os faz desaparecer da busca.",
                        "options": [
                            {
                                "text": "Sampling que cortou a ingestão ou retenção que expirou",
                                "isCorrect": true
                            },
                            {
                                "text": "Erro de propagação de contexto entre dois serviços",
                                "isCorrect": false
                            },
                            {
                                "text": "Falta de unified tagging na conta ou no Service Catalog",
                                "isCorrect": false
                            },
                            {
                                "text": "Live Search desligado ou régua de tempo em minutos",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "O serviço está saudável no agregado, mas o endpoint GET /relatorio está com latência alta. Onde concentrar a investigação?",
                        "difficulty": "medio",
                        "explanation": "Problema de um recurso específico pede granularidade de recurso: o Span Summary do endpoint reúne percentis, erros e throughput daquele resource, e a busca com resource_name traz só os traces dele. Service Catalog cuida de inventário, não de latência.",
                        "options": [
                            {
                                "text": "No Span Summary do recurso, com a busca por resource_name",
                                "isCorrect": true
                            },
                            {
                                "text": "No Service Catalog, atualizando donos e pipelines",
                                "isCorrect": false
                            },
                            {
                                "text": "No deployment tracking, comparando as versões do serviço",
                                "isCorrect": false
                            },
                            {
                                "text": "No Error Tracking, seguindo a issue do erro mais recente",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "O mesmo erro de exceção dispara milhares de spans com erro por hora e o time se afoga em notificações. O que o Error Tracking faz com esse volume?",
                        "difficulty": "dificil",
                        "explanation": "Erros com o mesmo fingerprint (tipo, mensagem e stack) são agrupados num único issue, com impacto, primeira ocorrência e estado de triagem, transformando mil eventos num cartão de trabalho. Silenciar o serviço ou mexer em sampling esconde o problema em vez de tratá-lo.",
                        "options": [
                            {
                                "text": "Agrupa os erros num único issue pelo fingerprint comum",
                                "isCorrect": true
                            },
                            {
                                "text": "Silencia o serviço inteiro até alguém resolver a causa",
                                "isCorrect": false
                            },
                            {
                                "text": "Aumenta o sampling dos traces com erro do serviço",
                                "isCorrect": false
                            },
                            {
                                "text": "Converte os erros em métricas e descarta os traces",
                                "isCorrect": false
                            }
                        ]
                    }
                ]
            },
            {
                "titulo": "Estratégia de prova",
                "blocks": [
                    {
                        "type": "text",
                        "value": "# Estratégia de prova\n\nConteúdo estudado, agora o jogo muda: conhecer o formato, os domínios e o ritmo da prova APM & Distributed Tracing Fundamentals. Esta aula reúne os fatos oficiais do exame e a estratégia de execução nas duas horas."
                    },
                    {
                        "type": "quote",
                        "value": "Formato oficial: **2 horas**, **90 questões totais** com **75 pontuadas e 15 pré-teste** que não contam pra nota, somente **múltipla escolha**, disponível **em português** (entre outros idiomas), com recomendação de **6 meses ou mais de experiência**. Cada um desses fatos já foi questão."
                    },
                    {
                        "type": "text",
                        "value": "## 1. O formato oficial\n\nA prova tem **2 horas de duração** e **90 questões no total**, das quais **75 são pontuadas** e **15 são pré-teste**: questões novas misturadas sem marcação, que o Datadog usa pra calibrar exames futuros e que não valem nota. Todas as questões são de **múltipla escolha**, sem discursiva nem laboratório.\n\nO exame é oferecido **em vários idiomas, incluindo português**, o que remove a barreira de leitura em inglês que ainda travava parte dos candidatos. Duas consequências práticas do formato: você não sabe quais são as pré-teste, então cada questão merece o mesmo cuidado; e são 90 itens em 120 minutos, cerca de **80 segundos por questão**, ritmo que premia quem treinou contra o relógio."
                    },
                    {
                        "type": "table",
                        "value": "[[\"Item\",\"Fato oficial\"],[\"Duração\",\"2 horas\"],[\"Questões\",\"90 totais: 75 pontuadas e 15 pré-teste\"],[\"Tipo\",\"somente múltipla escolha\"],[\"Idiomas\",\"vários, incluindo português\"],[\"Experiência recomendada\",\"6 meses ou mais de uso\"],[\"Domínios\",\"quatro, sem pesos publicados\"]]"
                    },
                    {
                        "type": "text",
                        "value": "## 2. Os quatro domínios\n\nO guia oficial organiza o conteúdo em quatro domínios: **APM Fundamentals** (o racional do APM, a abordagem Datadog, arquiteturas de tracing, diferenças por linguagem, unified tagging e retenção), **Application Instrumentation** (bibliotecas de tracing, tipos de instrumentação, arquitetura do Agent, sampling contra retenção, segurança de dados, coleta de profiles), **Insight Discovery** (Software Catalog, sintaxe de busca, Live contra Retained, profilers, deployment tracking, error tracking, span summary, dashboards de performance) e **Troubleshooting Application using APM** (busca de traces durante o incidente, monitores e alerta).\n\n**Nenhum peso é publicado** entre eles: a prova não anuncia quantas questões vêm de cada área."
                    },
                    {
                        "type": "text",
                        "value": "## 3. Como estudar por domínio\n\nSem pesos publicados, apostar num domínio dominante é chute; a estratégia é cobrir os quatro com profundidade parecida. O mapeamento natural desta trilha:\n\n- **APM Fundamentals**: módulo 1, os porquês e o vocabulário que sustentam o resto.\n- **Application Instrumentation**: módulos 2 e 3, do tracer no código às decisões de dados no Agent.\n- **Insight Discovery**: módulos 4 e 5, das buscas e telas aos profiles e diagnóstico.\n- **Troubleshooting Application using APM**: módulos 6 e 7, de medir e alertar ao ritual de incidente.\n\nUse o mapeamento pra calibrar o estudo: errou questões de um domínio no quiz, revisitou o módulo correspondente. Se um domínio fica fraco na reta final, é nele que a última semana investe."
                    },
                    {
                        "type": "text",
                        "value": "## 4. O que NÃO cai\n\nO guia é explícito sobre o fora de escopo: **programação, arquitetura de sistemas e testes**. A prova não pede pra escrever código, desenhar a arquitetura de um sistema do zero nem planejar suítes de teste. O que ela mede é a decisão operacional: dado o sintoma, qual ferramenta, qual filtro, qual primeira parada.\n\nIsso calibra a preparação: profundidade de código desnecessária, vocabulário e fluxo de decisão indispensáveis. Questão que gira em torno de escrever middleware ou escolher padrão de projeto está fora do desenho do exame."
                    },
                    {
                        "type": "text",
                        "value": "## 5. O ritmo nas duas horas\n\n1. Primeira passada: responda na hora o que está firme, na média de 80 segundos por questão.\n2. Marque as longas, de cenário com muitas telas descritas, pra voltar depois.\n3. **Não existe penalidade por erro**: questão em branco e questão errada valem o mesmo zero, então nenhuma fica sem resposta.\n4. Nas questões de cenário, leia o requisito antes das opções e elimine por categoria, como na aula passada.\n5. Reserve os minutos finais pra conferir que nenhuma ficou em branco."
                    },
                    {
                        "type": "quote",
                        "value": "Questão sem certeza: marque a melhor opção e siga. Sem crédito negativo, a marcada tem chance de acerto e a em branco não tem nenhuma."
                    },
                    {
                        "type": "text",
                        "value": "## 6. O simulado como ensaio de ritmo\n\nO simulado desta prova na plataforma é o ensaio mais fiel que você tem: questões no formato do exame, contra o relógio, com resolução comentada em cada uma. Faça pelo menos uma passada inteira cronometrada, como se fosse o dia: sem pausa, sem consulta, com as dúvidas marcadas pra revisão posterior.\n\nO resultado vale menos como nota e mais como radiografia: onde o tempo escorreu, quais domínios seguraram as erradas, que tipo de enunciado te pegou. Caderno de erradas com o porquê de cada erro, e a segunda passada do simulado algumas semanas depois deve mostrar outro candidato."
                    },
                    {
                        "type": "text",
                        "value": "## 7. Resumo da aula\n\n- 2 horas, 90 questões: 75 pontuadas e 15 pré-teste sem marcação, só múltipla escolha, em português entre outros idiomas.\n- Recomendação oficial: 6 meses ou mais de experiência com APM no dia a dia.\n- Quatro domínios sem pesos publicados: cobrir todos, mapeando cada um aos módulos da trilha.\n- Não cai: programação, arquitetura de sistemas, testes.\n- Ritmo: 80 segundos por questão, responder tudo, sem penalidade por erro.\n- Simulado cronometrado como ensaio de ritmo e radiografia das lacunas."
                    }
                ],
                "questions": [
                    {
                        "statement": "Quantas questões pontuadas a prova APM & Distributed Tracing Fundamentals tem e qual a duração?",
                        "difficulty": "facil",
                        "explanation": "São 75 questões pontuadas em 2 horas, além de 15 pré-teste misturadas que não valem nota, totalizando 90 itens em 120 minutos. As demais combinações de número e tempo são distratores de formato.",
                        "options": [
                            {
                                "text": "75 pontuadas em 2 horas, com 15 pré-teste",
                                "isCorrect": true
                            },
                            {
                                "text": "90 pontuadas em 2 horas, sem pré-teste",
                                "isCorrect": false
                            },
                            {
                                "text": "75 pontuadas em 90 minutos, com 15 pré-teste",
                                "isCorrect": false
                            },
                            {
                                "text": "60 pontuadas em 1 hora, com 30 pré-teste",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Quais temas estão explicitamente FORA do escopo da prova, segundo o guia oficial?",
                        "difficulty": "facil",
                        "explanation": "O guia lista programação, arquitetura de sistemas e testes como fora de escopo: a prova mede decisão operacional com o produto, não código, desenho de sistema nem suítes de teste. Os demais itens são conteúdo central do exame.",
                        "options": [
                            {
                                "text": "Programação, arquitetura de sistemas e testes",
                                "isCorrect": true
                            },
                            {
                                "text": "Sintaxe de busca, Live Search e retenção de traces",
                                "isCorrect": false
                            },
                            {
                                "text": "Instrumentação, Agent e decisões de sampling",
                                "isCorrect": false
                            },
                            {
                                "text": "Deployment tracking, Error Tracking e Span Summary",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "O que são as 15 questões pré-teste da prova?",
                        "difficulty": "medio",
                        "explanation": "As pré-teste estão misturadas sem marcação e não contam pra nota: servem pra calibrar questões de exames futuros. Como você não sabe quais são, todas as 90 merecem o mesmo cuidado.",
                        "options": [
                            {
                                "text": "Não pontuam e servem pra calibrar provas futuras",
                                "isCorrect": true
                            },
                            {
                                "text": "Valem ponto dobrado quando a prova é longa",
                                "isCorrect": false
                            },
                            {
                                "text": "Ficam marcadas com um ícone na tela do candidato",
                                "isCorrect": false
                            },
                            {
                                "text": "Substituem questões anuladas no fim da correção",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "O guia lista quatro domínios sem pesos publicados e a recomendação oficial fala em 6 meses ou mais de experiência. Como distribuir o estudo?",
                        "difficulty": "medio",
                        "explanation": "Sem pesos publicados, qualquer aposta em área dominante é chute: o caminho seguro é cobrir os quatro domínios com profundidade parecida, mapeando cada um aos módulos da trilha. A experiência recomendada é de uso real do produto, não de memorização de manual.",
                        "options": [
                            {
                                "text": "Cobrir os quatro domínios e validar na prática de uso",
                                "isCorrect": true
                            },
                            {
                                "text": "Focar no domínio que historicamente tem mais questões",
                                "isCorrect": false
                            },
                            {
                                "text": "Priorizar o primeiro domínio por ser o mais extenso",
                                "isCorrect": false
                            },
                            {
                                "text": "Estudar só dois domínios e chutar os demais na prova",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Cenário: faltam 30 minutos e restam 40 questões, algumas longas de cenário. Qual é a tática correta de execução?",
                        "difficulty": "dificil",
                        "explanation": "Com 45 segundos por questão restante, a tática é varrer as diretas primeiro, marcar as longas pra voltar se sobrar tempo e garantir que nenhuma fique em branco, já que não há penalidade por erro. Entregar antes ou travar numa questão longa destrói a chance das demais.",
                        "options": [
                            {
                                "text": "Responder as diretas, marcar as longas, zerar em branco",
                                "isCorrect": true
                            },
                            {
                                "text": "Gastar todos os minutos que restam na questão mais longa",
                                "isCorrect": false
                            },
                            {
                                "text": "Deixar em branco todas as que não tiver certeza absoluta",
                                "isCorrect": false
                            },
                            {
                                "text": "Entregar a prova na hora e remarcar o exame pra outra data",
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
                        "value": "# Fechamento\n\nÚltima aula da trilha: um passeio pela linha que você construiu nos sete módulos, o perfil profissional que a prova certifica e as direções naturais de continuidade. Curto e direto, como fechamento deve ser."
                    },
                    {
                        "type": "quote",
                        "value": "Antes de agendar a prova: simulado cronometrado feito, caderno de erradas revisado e os quizzes desta trilha acima da linha. O resto é confiança no repertório que você acabou de construir."
                    },
                    {
                        "type": "text",
                        "value": "## 1. A linha da trilha\n\nOs sete módulos contam uma história só, a mesma do fluxo de um incidente real. O módulo 1 respondeu **por que APM existe** e firmou o vocabulário de trace e span. O 2 colocou a mão no código: **instrumentar**, do automático ao dinâmico. O 3 desceu pra infraestrutura: o **Agent e as decisões de dados**, de sampling a unified tagging. O 4 abriu os olhos: **descobrir** com services, busca e Span Summary. O 5 aprofundou o diagnóstico: **perfilar e diagnosticar** com Continuous Profiler, Deployment Tracking e Error Tracking. O 6 fechou o ciclo de operação: **medir e alertar** com dashboards, monitores e SLOs. E este 7 selou o propósito: **troubleshootar**, do sintoma agregado à causa confirmada.\n\nRepare que a trilha não é uma lista de telas: é o caminho que uma requisição percorre e o caminho que uma investigação percorre, os dois na mesma ordem."
                    },
                    {
                        "type": "table",
                        "value": "[[\"Módulo\",\"Tema central\",\"Marca que fica\"],[\"M1\",\"por que APM existe\",\"trace como caminho da requisição\"],[\"M2\",\"instrumentar a aplicação\",\"automática primeiro, manual onde falta\"],[\"M3\",\"Agent e decisões de dados\",\"sampling decide quem entra, retenção o que fica\"],[\"M4\",\"descobrir com APM\",\"busca com filtros e Live contra Retained\"],[\"M5\",\"perfilar e diagnosticar\",\"profiler pra execução, span pra espera\"],[\"M6\",\"medir e alertar\",\"trace metrics alimentando monitor e SLO\"],[\"M7\",\"troubleshootar\",\"sintoma, trace exemplar, causa na span\"]]"
                    },
                    {
                        "type": "text",
                        "value": "## 2. O profissional que a prova certifica\n\nA certificação APM & Distributed Tracing Fundamentals valida um perfil específico: quem **instrumenta** serviços com as bibliotecas de tracing, entende as **decisões de dados** que o Agent toma, **descobre** problemas com as telas de APM e conduz a **investigação até a causa** quando o alerta dispara. Não é a prova do especialista em uma linguagem, nem do arquiteto de plataforma: é a prova de quem opera APM no dia a dia com propriedade.\n\nÉ também a prova de quem fala a língua do time: discutir p95 com percentil na mesa certa, propor unified tagging antes do incidente, pedir profiler quando o trace apontar pra execução. Esse vocabulário compartilhado é boa parte do valor da certificação."
                    },
                    {
                        "type": "text",
                        "value": "## 3. Caminhos seguintes na plataforma\n\nSe fizer sentido pro seu momento, a plataforma tem continuidades naturais daqui. As **trilhas irmãs de Datadog** cobrem o resto do mundo que esta trilha tocou de leve: a **Datadog Fundamentals**, com a visão geral da plataforma e dos demais pilares, e a **Log Management Fundamentals**, que desce fundo no pilar de logs, do pipeline à investigação. Como o unified tagging amarra os pilares, o que você aprendeu aqui transfere direto pra lá.\n\nE pra esta prova especificamente, o **simulado** da plataforma é o ensaio de ritmo da reta final: 90 questões do formato do exame, contra o relógio, com resolução comentada. Nada aqui é obrigatório nem sequencial: a escolha vem da pergunta que mais incomoda o seu dia a dia."
                    },
                    {
                        "type": "quote",
                        "value": "A diferença entre o time que apaga incêndio no escuro e o que chega na causa em minutos não é sorte: é repertório de decisão. Você acabou de construir o seu, módulo a módulo."
                    },
                    {
                        "type": "text",
                        "value": "## 4. Resumo da trilha\n\n- A linha: por que APM, instrumentar, Agent e dados, descobrir, perfilar e diagnosticar, medir e alertar, troubleshootar.\n- O perfil certificado: quem instrumenta, decide, descobre e investiga com APM no dia a dia.\n- Continuidades na plataforma: trilhas irmãs Datadog Fundamentals e Log Management Fundamentals, e o simulado desta prova.\n- Antes de agendar: simulado cronometrado, caderno de erradas, quizzes acima da linha.\n- O que sobra é o que você levou: um método pra transformar sintoma agregado em causa confirmada."
                    }
                ],
                "questions": [
                    {
                        "statement": "Qual sequência resume o fluxo de investigação que a trilha construiu, do alerta até a causa?",
                        "difficulty": "facil",
                        "explanation": "O fluxo canônico vai do sintoma agregado (métrica e alerta) ao trace exemplar, desce à span que concentra o tempo e confirma nos pilares, com logs pelo trace_id. Restart e planilha local não fazem parte do método.",
                        "options": [
                            {
                                "text": "Sintoma agregado, trace exemplar, causa na span, confirmação",
                                "isCorrect": true
                            },
                            {
                                "text": "Log do gateway, restart do serviço, espera do decaimento",
                                "isCorrect": false
                            },
                            {
                                "text": "Dashboard global, ticket pro time, escalonamento ao gestor",
                                "isCorrect": false
                            },
                            {
                                "text": "Busca de logs, export em CSV, análise em planilha local",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Que perfil profissional a prova APM & Distributed Tracing Fundamentals certifica?",
                        "difficulty": "facil",
                        "explanation": "A prova valida quem instrumenta serviços, entende as decisões de dados, descobre problemas nas telas de APM e investiga até a causa. Escrever tracers próprios, desenhar datacenter e operar só infraestrutura ficam fora do recorte.",
                        "options": [
                            {
                                "text": "Quem instrumenta, investiga e alerta com APM no dia a dia",
                                "isCorrect": true
                            },
                            {
                                "text": "Quem escreve um tracer próprio em linguagem de sistema",
                                "isCorrect": false
                            },
                            {
                                "text": "Quem desenha a arquitetura de rede do datacenter",
                                "isCorrect": false
                            },
                            {
                                "text": "Quem administra apenas infraestrutura sem aplicação",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "O que habilita o pulo do trace exemplar direto pros logs da mesma requisição?",
                        "difficulty": "medio",
                        "explanation": "Com a injeção ativa, a biblioteca de tracing carimba o trace_id em cada linha de log da requisição, e a busca por ele devolve as linhas certas. Hostname, versão do Agent e Service Catalog não identificam uma requisição específica.",
                        "options": [
                            {
                                "text": "O trace_id injetado nos logs pela biblioteca de tracing",
                                "isCorrect": true
                            },
                            {
                                "text": "O hostname compartilhado entre o Agent e a aplicação",
                                "isCorrect": false
                            },
                            {
                                "text": "A versão do Agent publicada junto com o deploy do serviço",
                                "isCorrect": false
                            },
                            {
                                "text": "O nome do serviço cadastrado no Service Catalog",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "O que a reta final recomenda antes de agendar a prova?",
                        "difficulty": "medio",
                        "explanation": "O ensaio fiel do dia do exame é o simulado cronometrado, complementado pelo caderno de erradas e pela revisão dos quizzes fracos. Changelog, preços e perfis de linguagens que você não usa não mudam o resultado.",
                        "options": [
                            {
                                "text": "Simulado cronometrado, erradas revisadas, quizzes na linha",
                                "isCorrect": true
                            },
                            {
                                "text": "Ler o changelog completo do produto na véspera do exame",
                                "isCorrect": false
                            },
                            {
                                "text": "Decorar os preços e cotas de cada plano da plataforma",
                                "isCorrect": false
                            },
                            {
                                "text": "Focar só nos perfis das linguagens que você não usa",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Incidente real: o p95 sobe, o Deployment Tracking aponta o degrau na versão nova, o trace exemplar mostra uma db.query lenta e os logs do trace_id trazem a query com timeout. Qual foi a ordem correta da investigação?",
                        "difficulty": "dificil",
                        "explanation": "A ordem do método: a métrica agregada deu o sintoma, a versão deu a correlação temporal, a span deu o endereço da causa e os logs confirmaram com o fato. Inverter a ordem desperdiça o que cada camada informa primeiro.",
                        "options": [
                            {
                                "text": "Métrica, versão, span e logs: do sintoma à confirmação",
                                "isCorrect": true
                            },
                            {
                                "text": "Logs primeiro, métrica depois e versão por último na fila",
                                "isCorrect": false
                            },
                            {
                                "text": "Span primeiro, métrica depois e versão só se sobrar tempo",
                                "isCorrect": false
                            },
                            {
                                "text": "Versão primeiro, logs depois e span apenas no postmortem",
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
