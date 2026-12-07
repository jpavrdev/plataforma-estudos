// Seed da trilha Datadog Log Management Fundamentals. Idempotente e nao destrutivo: se a trilha ja tiver
// aulas, nao faz nada. Conteudo autorado no pipeline da campanha AWS 2026-12
// (modulos em ~/.cache/trilhas-tec, QC estrutural e de equilibrio aplicados).
//
// Rodar em prod: docker compose -f docker-compose.prod.yml exec -T backend node scripts/seed-trilha-datadog-logs.ts
import { db } from "../db.ts";
import { trails, modules, lessons, questions, questionOptions } from "../schema.ts";
import { eq } from "drizzle-orm";

const NOME = "Datadog Log Management Fundamentals";
const LEVEL: "iniciante" | "intermediario" | "avancado" = "intermediario";
const DESCRICAO = "Trilha para a certificação Datadog Log Management Fundamentals: fundamentos de logging com formatos e canais de emissão, coleta com o Agent, contêineres e AWS, processamento com pipelines, Grok e remappers, standard attributes, busca e filtro no Explorer com facets e índices, análise com patterns e agregações, correlação com métricas e traces, monitores, métricas geradas, arquivamento e o troubleshooting de ingestão. Alinhada às seis áreas oficiais do exame piloto.";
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
        "titulo": "Módulo 1 - Fundamentos de logging",
        "aulas": [
            {
                "titulo": "Por que logs existem",
                "blocks": [
                    {
                        "type": "text",
                        "value": "# Por que logs existem\n\nO guia oficial da prova Log Management Fundamentals começa pelo começo: entender logging, sistemas, formatos e emissão. Antes de ligar qualquer coleta no Datadog, esta aula firma o que é um log, por que todo sistema sério os produz e o que os distingue das métricas e dos traces."
                    },
                    {
                        "type": "quote",
                        "value": "A prova cobra o **racional do log**: registro imutável de evento discreto, a fonte da verdade do que já aconteceu. Saber o que um log É e o que ele NÃO É resolve metade das questões do primeiro domínio."
                    },
                    {
                        "type": "text",
                        "value": "## 1. O log como testemunho\n\nUm **log** é o registro de um evento que já aconteceu: uma linha (ou objeto) escrito no momento do fato, com carimbo de tempo, e que não muda mais depois. Essa é a diferença de fundo pra métrica: a métrica é a **medida de um estado** amostrada ao longo do tempo (CPU em 42% agora), enquanto o log é o **relato de uma ocorrência** (a requisição 9912 falhou com timeout às 10:03:12).\n\nEssa natureza de testemunho justifica três propriedades que a prova reconhece:\n\n1. **Imutável**: escreveu, acabou; corrigir log é escrever outro log.\n2. **Discreto**: cada entrada é um evento individual, não uma série contínua.\n3. **Contextual**: pode carregar junto quem fez, o quê, de onde e com qual resultado."
                    },
                    {
                        "type": "text",
                        "value": "## 2. Por que todo sistema sério emite logs\n\nO racional que o guia pede, em quatro necessidades:\n\n- **Detecção**: o erro apareceu no log antes de alguém reclamar; um monitor sobre logs acorda o plantonista.\n- **Diagnóstico**: depois do incidente, o log é o que permite reconstruir a linha do tempo: o que aconteceu, em qual ordem, com quais valores.\n- **Auditoria e compliance**: quem acessou o quê e quando é pergunta que só um registro imutável responde; retenção longa de logs é exigência regulatória em muitos setores.\n- **Análise de comportamento**: padrões de uso, erros recorrentes e ataques aparecem agregando logs, mesmo sem métrica dedicada."
                    },
                    {
                        "type": "table",
                        "value": "[[\"Necessidade\",\"O que o log entrega\",\"Exemplo\"],[\"Detecção\",\"erro registrado no ato\",\"monitor dispara sobre status:error\"],[\"Diagnóstico\",\"linha do tempo do incidente\",\"sequência de eventos até o crash\"],[\"Auditoria\",\"trilha imutável de acesso\",\"quem alterou a configuração\"],[\"Comportamento\",\"padrões agregados\",\"taxa de erro por versão da app\"]]"
                    },
                    {
                        "type": "text",
                        "value": "## 3. Logs contra métricas contra traces\n\nRevisando o trio da observabilidade pelo ângulo do log:\n\n- **Métrica** diz **quanto**: número agregado ao longo do tempo, barata e pronta pra gráfico e alerta. Não diz o porquê.\n- **Log** diz **o que aconteceu**: riqueza e contexto no detalhe do evento. Custo e volume são o preço.\n- **Trace** diz **por onde**: o caminho de uma requisição entre serviços.\n\nO fluxo real de incidente usa os três em sequência: a **métrica** acorda alguém (latência subiu), o **trace** aponta o serviço demorado, o **log** daquele serviço naquele minuto mostra a causa. A prova do Log Management cobra o log como peça desse fluxo, não como ilha."
                    },
                    {
                        "type": "quote",
                        "value": "Pegadinha clássica: trocar log por métrica na questão. Se o enunciado pede o registro do evento individual com contexto, é log; se pede número ao longo do tempo, é métrica."
                    },
                    {
                        "type": "text",
                        "value": "## 4. O custo de logar tudo\n\nA mesma riqueza que faz o log valioso faz ele **volumoso**: um serviço movimentado gera milhões de linhas por dia. É por isso que a disciplina de logs inclui, desde a emissão:\n\n1. **Logar o que importa**: evento de negócio, erro, decisão de segurança; não o loop interno que roda mil vezes por segundo.\n2. **Nível certo**: DEBUG existe pra diagnóstico pontual, não pra produção ligada o tempo todo.\n3. **Filtrar cedo**: log ruidoso descartado perto da origem (assunto do módulo de coleta e dos exclusion filters).\n\nO Datadog cobra por ingestão e indexação de logs, então o volume é decisão de engenharia e de bolso: o tema volta inteiro no módulo 6."
                    },
                    {
                        "type": "text",
                        "value": "## 5. Sistemas de logging\n\nO guia fala em **logging systems**: o conjunto de peças que leva o log da origem ao consumo:\n\n1. **Emissor**: a aplicação ou serviço que escreve o log (stdout, arquivo, syslog).\n2. **Coletor**: quem transporta e centraliza; no Datadog, o Agent (ou encaminhadores de nuvem).\n3. **Processamento**: parse, enriquecimento e estruturação (os pipelines da trilha).\n4. **Armazenamento e consulta**: índices, retenção e busca (o Log Explorer).\n5. **Consumo**: monitores, dashboards, exportação.\n\nEsta trilha percorre as cinco peças nessa ordem: emissão aqui, coleta no módulo 2, processamento no 3, busca no 4, análise no 5 e consumo no 6."
                    },
                    {
                        "type": "text",
                        "value": "## 6. Resumo da aula\n\n- Log é registro imutável de evento discreto; métrica é estado amostrado.\n- Quatro necessidades justificam: detecção, diagnóstico, auditoria e comportamento.\n- O fluxo de incidente usa métrica, trace e log em sequência.\n- Volume é custo: logar o que importa e filtrar cedo.\n- O sistema de logging tem cinco peças, do emissor ao consumo."
                    }
                ],
                "questions": [
                    {
                        "statement": "O plantonista recebeu alerta de latência alta, achou o serviço demorado no trace e agora precisa saber qual erro aquele serviço registrou naquele minuto. Qual fonte responde?",
                        "difficulty": "facil",
                        "explanation": "O log registra o evento individual com contexto: filtrando os logs daquele serviço naquele minuto, o erro aparece com mensagem e detalhes. A métrica daria o número agregado e o trace já foi usado pra achar o serviço.",
                        "options": [
                            {
                                "text": "Os logs do serviço naquele intervalo",
                                "isCorrect": true
                            },
                            {
                                "text": "O gráfico de latência da métrica",
                                "isCorrect": false
                            },
                            {
                                "text": "O mapa de hosts do Datadog",
                                "isCorrect": false
                            },
                            {
                                "text": "A lista de integrações instaladas",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Qual propriedade é própria do log e justifica seu uso em auditoria e compliance?",
                        "difficulty": "facil",
                        "explanation": "O log é imutável: escrito no momento do fato, não muda depois, o que sustenta trilha de auditoria. Métrica e trace não têm essa garantia de registro imutável do evento.",
                        "options": [
                            {
                                "text": "É um registro imutável do evento",
                                "isCorrect": true
                            },
                            {
                                "text": "É agregado ao longo do tempo",
                                "isCorrect": false
                            },
                            {
                                "text": "Sempre é numérico",
                                "isCorrect": false
                            },
                            {
                                "text": "Substitui o backup do banco",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Um time deixou logs de nível DEBUG ligados em produção e a conta de ingestão disparou. Além de ajustar o nível, qual prática da emissão reduz volume sem perder o que importa?",
                        "difficulty": "medio",
                        "explanation": "Logar seletivamente o que importa (evento de negócio, erro, decisão) e descartar o ruido de loop interno corta volume na origem. Comprimir ou aumentar retenção mexem no custo de outra ponta e não reduzem o que entra.",
                        "options": [
                            {
                                "text": "Emitir seletivamente: negócio e erro sim, loop interno não",
                                "isCorrect": true
                            },
                            {
                                "text": "Comprimir todos os arquivos locais de log em disco no servidor",
                                "isCorrect": false
                            },
                            {
                                "text": "Aumentar a retenção dos índices",
                                "isCorrect": false
                            },
                            {
                                "text": "Duplicar a coleta com dois Agents",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Na sequência natural de investigação de um incidente, qual é o papel do log?",
                        "difficulty": "medio",
                        "explanation": "O log entra depois da métrica (que acorda o plantonista com o sintoma agregado) e do trace (que aponta o serviço), mostrando a causa no detalhe do evento. Ele abre a investigação com contexto final.",
                        "options": [
                            {
                                "text": "Mostrar a causa no detalhe do evento, depois de métrica e trace",
                                "isCorrect": true
                            },
                            {
                                "text": "Acordar o plantonista com o número agregado",
                                "isCorrect": false
                            },
                            {
                                "text": "Apontar apenas o caminho inteiro da requisição entre os serviços",
                                "isCorrect": false
                            },
                            {
                                "text": "Substituir a métrica de alerta",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Cenário: o auditor exige comprovar, três anos depois, quem alterou uma permissão crítica e quando. Qual combinação de características do log sustenta essa exigência?",
                        "difficulty": "dificil",
                        "explanation": "A exigência combina registro imutável (o fato não muda) com retenção longa configurada no armazenamento. Volume alto e formato JSON ajudam a operação mas não sustentam a garantia; nível DEBUG é o oposto do desejado.",
                        "options": [
                            {
                                "text": "Imutabilidade do registro com retenção longa do armazenamento",
                                "isCorrect": true
                            },
                            {
                                "text": "Alto volume de ingestão diária",
                                "isCorrect": false
                            },
                            {
                                "text": "Formato JSON com uma quantidade grande de atributos por linha de log",
                                "isCorrect": false
                            },
                            {
                                "text": "Nível DEBUG gravado em produção",
                                "isCorrect": false
                            }
                        ]
                    }
                ]
            },
            {
                "titulo": "Formatos: texto, JSON e syslog",
                "blocks": [
                    {
                        "type": "text",
                        "value": "# Formatos: texto, JSON e syslog\n\nO segundo tópico do domínio Logging Fundamentals é format. A prova mostra uma linha de log e espera que você reconheça o formato e saiba o que ele facilita ou dificulta no parse."
                    },
                    {
                        "type": "quote",
                        "value": "Três formatos cobrados: **texto plano** (legível, sem estrutura), **JSON estruturado** (atributos prontos, o melhor caso) e **syslog** (padrão RFC 3164/5424 com PRI, timestamp e host). Reconhecer o formato é o primeiro passo do parse."
                    },
                    {
                        "type": "text",
                        "value": "## 1. Texto plano (unstructured)\n\nO formato mais comum em aplicações antigas: uma frase por linha, feita pra humano ler.\n\n```text\n2026-12-06 10:03:12 ERROR pagamento-service Falha no cartao id=9912 motivo=timeout_gateway\n```\n\nVantagem: simples de emitir e ler no terminal. Desvantagem: **nenhum atributo é endereçável**; pra filtrar por `motivo`, alguém precisa quebrar a linha com regras de parse (o Grok Parser do módulo 3 existe pra isso). Até a severidade está embutida na frase, sem campo próprio."
                    },
                    {
                        "type": "text",
                        "value": "## 2. JSON estruturado\n\nO log estruturado em JSON traz os atributos como campos nomeados:\n\n```json\n{\"timestamp\":\"2026-12-06T10:03:12Z\",\"level\":\"error\",\"service\":\"pagamento\",\"msg\":\"Falha no cartao\",\"cartao_id\":9912,\"motivo\":\"timeout_gateway\"}\n```\n\nÉ o melhor caso pro Datadog: o Agent reconhece JSON e cada atributo vira campo consultável de graça, sem regra de parse (a facet do painel de filtros ainda precisa ser criada na interface, como mostra o módulo 4). A prática moderna de aplicação é logar em JSON: o custo é uma biblioteca de logging configurada, o ganho é pular o parse inteiro."
                    },
                    {
                        "type": "table",
                        "value": "[[\"Formato\",\"Estrutura\",\"Parse no Datadog\",\"Indicado pra\"],[\"Texto plano\",\"nenhuma, frase corrida\",\"precisa Grok Parser\",\"sistema legado que não muda\"],[\"JSON\",\"campos nomeados\",\"automático, atributo consultável\",\"aplicação moderna\"],[\"Syslog\",\"PRI, timestamp, host padronizados\",\"reconhecido pelo padrão\",\"infraestrutura e daemon syslog\"]]"
                    },
                    {
                        "type": "text",
                        "value": "## 3. Syslog: o padrão da infraestrutura\n\nO **syslog** é o formato clássico de rede definido em RFC: cada mensagem carrega **facility** (quem originou: kernel, daemon, auth...) e **severity** (nível) num campo PRI, timestamp, host e mensagem. O RFC 3164 é o formato original; o RFC 5424 trouxe structured data.\n\n```text\n<38>Dec  6 10:03:12 web-01 sshd[2841]: Accepted publickey for deploy\n```\n\nO `38` é PRI: facility 4 (auth) vezes 8 mais severity 6 (informational). Não é preciso calcular na prova; é preciso saber que **PRI codifica facility e severity juntos** e que o daemon syslog (rsyslog, syslog-ng) encaminha essas mensagens por UDP 514 ou TCP."
                    },
                    {
                        "type": "quote",
                        "value": "CEF (Common Event Format) e formatos de firewall aparecem como reconhecimento: são variantes estruturadas de segurança. A prova de fundamentos distingue principalmente texto, JSON e syslog."
                    },
                    {
                        "type": "text",
                        "value": "## 4. Uma linha ou muitas: single line e multiline\n\nDois comportamentos de emissão que afetam a coleta:\n\n- **Single line**: cada evento é uma linha; o padrão e o caso simples.\n- **Multiline**: um evento ocupa várias linhas (o stack trace de exceção é o exemplo clássico). A coleta precisa de regra de agrupamento (o Agent tem processador de multiline) senão cada linha do trace vira um log separado e a busca perde o contexto."
                    },
                    {
                        "type": "text",
                        "value": "## 5. Escolhendo o formato na emissão\n\nPra uma aplicação nova, a ordem de preferência que a prática consagra:\n\n1. **JSON com atributos padrão**: timestamp ISO, level, service, mensagem curta e atributos de contexto. Parse zero.\n2. **Texto plano com padrão fixo**: aceitável, mas exige Grok e quebra quando alguém muda a frase.\n3. **Syslog**: pra infraestrutura que já fala syslog; aplicação nova não escolhe syslog por conta.\n\nO detalhe que paga dividendos: padronizar os **nomes dos atributos** desde a emissão (timestamp, level, service) reduz o trabalho dos remappers do módulo 3."
                    },
                    {
                        "type": "text",
                        "value": "## 6. Resumo da aula\n\n- Texto plano: legível, sem campos, exige parse.\n- JSON: atributos prontos, facet automático, o formato ideal.\n- Syslog: PRI codifica facility e severity; RFC 3164 e 5424.\n- Multiline (stack trace) exige agrupamento na coleta.\n- Padronizar nomes de atributos na emissão economiza pipeline depois."
                    }
                ],
                "questions": [
                    {
                        "statement": "Uma aplicação emite logs em JSON com campos timestamp, level e service. Qual é a vantagem imediata no Datadog?",
                        "difficulty": "facil",
                        "explanation": "O Agent reconhece JSON e cada campo vira atributo consultável, com facet disponível sem regra de parse. Texto plano precisaria de Grok e syslog depende do padrão de infraestrutura.",
                        "options": [
                            {
                                "text": "Os campos viram atributos consultáveis sem regra de parse",
                                "isCorrect": true
                            },
                            {
                                "text": "O log passa a ocupar bem menos espaço dentro do índice dele",
                                "isCorrect": false
                            },
                            {
                                "text": "Dispensa o Agent na coleta",
                                "isCorrect": false
                            },
                            {
                                "text": "A severidade deixa de existir",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "No syslog, o que o campo PRI carrega?",
                        "difficulty": "medio",
                        "explanation": "O PRI codifica juntos a facility (origem da mensagem) e a severity (nível), formando aquele número no início da linha syslog. Host e timestamp são campos separados da mensagem.",
                        "options": [
                            {
                                "text": "Facility e severity codificadas juntas",
                                "isCorrect": true
                            },
                            {
                                "text": "Só o hostname do emissor",
                                "isCorrect": false
                            },
                            {
                                "text": "O tamanho total da mensagem contado em bytes",
                                "isCorrect": false
                            },
                            {
                                "text": "A porta de origem do UDP",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Stack traces de exceção aparecem como uma linha por frame do trace na busca, quebrando o contexto. Qual comportamento de emissão está envolvido e o que resolve?",
                        "difficulty": "medio",
                        "explanation": "É emissão multiline: um evento em várias linhas. A coleta precisa agrupar as linhas (processador de multiline do Agent) pra o stack trace virar um único log. Trocar pra JSON não agrupa linha e gzip não afeta busca.",
                        "options": [
                            {
                                "text": "Multiline na emissão, resolvido com agrupamento na coleta",
                                "isCorrect": true
                            },
                            {
                                "text": "Single line resolvido apenas com a troca do formato pra JSON",
                                "isCorrect": false
                            },
                            {
                                "text": "PRI ausente, resolvido no syslog",
                                "isCorrect": false
                            },
                            {
                                "text": "Fuso horário, resolvido com gzip",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Qual formato facilita MAIS o trabalho de parsing no Datadog?",
                        "difficulty": "facil",
                        "explanation": "JSON estruturado dispensa parse: os campos nomeados viram atributos direto. Texto plano exige Grok e syslog tem estrutura rígida de infraestrutura, não de aplicação.",
                        "options": [
                            {
                                "text": "JSON estruturado",
                                "isCorrect": true
                            },
                            {
                                "text": "Texto plano",
                                "isCorrect": false
                            },
                            {
                                "text": "Syslog bruto",
                                "isCorrect": false
                            },
                            {
                                "text": "Binário comprimido",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Cenário: o time vai padronizar a emissão de uma aplicação nova e quer minimizar o trabalho futuro no pipeline do Datadog. Qual combinação a prova considera a melhor decisão?",
                        "difficulty": "dificil",
                        "explanation": "JSON com nomes de atributo padronizados (timestamp, level, service) desde a emissão elimina o parse e reduz o trabalho dos remappers. Syslog é de infraestrutura, texto com frase variável quebra o Grok e manter dupla emissão dobra o volume.",
                        "options": [
                            {
                                "text": "JSON com nomes de atributo padronizados desde o início",
                                "isCorrect": true
                            },
                            {
                                "text": "Syslog com PRI customizado da aplicação",
                                "isCorrect": false
                            },
                            {
                                "text": "Texto plano com frase variável conforme o desenvolvedor",
                                "isCorrect": false
                            },
                            {
                                "text": "Texto e JSON juntos para cada evento",
                                "isCorrect": false
                            }
                        ]
                    }
                ]
            },
            {
                "titulo": "A anatomia de um log",
                "blocks": [
                    {
                        "type": "text",
                        "value": "# A anatomia de um log\n\nDesmontar um log nas suas partes é o que permite conversar com o pipeline do Datadog: cada peça tem um processor dedicado no módulo 3. Esta aula nomeia as peças que a prova pressupõe."
                    },
                    {
                        "type": "quote",
                        "value": "As cinco peças cobradas: **timestamp**, **origem** (host e serviço), **severidade**, **mensagem** e **atributos** (metadados). O Datadog trata timestamp, status e service como atributos oficiais: por isso existem remappers dedicados."
                    },
                    {
                        "type": "text",
                        "value": "## 1. Timestamp: quando aconteceu\n\nO carimbo de tempo é o que ordena a linha do tempo do incidente. Duas decisões de emissão importam:\n\n- **Formato**: ISO 8601 (`2026-12-06T10:03:12Z`) é inequívoco; formatos locais variados (`12/06/26 10:03`) exigem regra de parse e podem trocar dia por mês.\n- **Fuso**: log sem fuso declarado vira ambíguo; o padrão seguro é emitir em UTC com o sufixo `Z`.\n\nNo Datadog, o timestamp oficial do log vem do **date remapper**: o processador que diz qual atributo é a data. Sem ele e sem um atributo de data reconhecido por padrão (timestamp, date e afins), vale a hora de recebimento, que pode diferir quando há buffer no caminho."
                    },
                    {
                        "type": "text",
                        "value": "## 2. Origem: host e serviço\n\nQuem emitiu o log tem duas dimensões:\n\n- **Host**: a máquina ou instância; o Agent anexa o hostname automaticamente na coleta.\n- **Serviço**: a aplicação ou componente responsável (`pagamento-service`). É o atributo que amarra log, métrica e trace no Datadog, e também é tratado por remapper dedicado (service remapper).\n\nA dupla responde perguntas diferentes: o erro é de um host específico (problema de máquina) ou aparece em todos os hosts do serviço (problema de código)?"
                    },
                    {
                        "type": "text",
                        "value": "## 3. Severidade: o quanto importa\n\nO nível do evento (DEBUG, INFO, WARNING, ERROR, FATAL) vira o **status** do log no Datadog, e é o que filtros como `status:error` usam. A emissão honesta do nível é o que permite buscar só o que doeu; nível sempre INFO esconde o problema no meio do ruído. O status também tem remapper dedicado."
                    },
                    {
                        "type": "table",
                        "value": "[[\"Peça\",\"Exemplo\",\"No Datadog\",\"Remapper dedicado\"],[\"Timestamp\",\"2026-12-06T10:03:12Z\",\"data oficial do log\",\"date remapper\"],[\"Serviço\",\"pagamento-service\",\"liga aos outros pilares\",\"service remapper\"],[\"Severidade\",\"error\",\"status do log\",\"status remapper\"],[\"Mensagem\",\"Falha no cartao\",\"texto principal da busca\",\"não precisa\"],[\"Atributos\",\"cartao_id=9912\",\"facets e measures\",\"não precisa\"]]"
                    },
                    {
                        "type": "text",
                        "value": "## 4. Mensagem: o texto do evento\n\nA **mensagem** é o conteúdo humano do log: o que aconteceu, em uma frase curta. Boas mensagens dizem o evento e carregam o identificador (`Falha no cartao id=9912`), em vez de texto vago (`erro`)\nque força quem busca a abrir cada linha."
                    },
                    {
                        "type": "text",
                        "value": "## 5. Atributos: o metadado estruturado\n\n**Atributos** são os campos estruturados além da mensagem: `cartao_id`, `usuario`, `duracao_ms`, `http.status_code`. É neles que a busca fica cirúrgica (facet por valor exato) e que as **measures** (atributo numérico agregável) nascem. O conjunto recomendado de nomes é a convenção de **standard attributes** do Datadog, assunto da aula 5 do módulo 3."
                    },
                    {
                        "type": "quote",
                        "value": "Tags de origem (env, host, service) aplicadas na coleta e atributos do próprio log são coisas diferentes: tag filtra a origem, atributo descreve o evento. A prova mistura os dois em distrator."
                    },
                    {
                        "type": "text",
                        "value": "## 6. Resumo da aula\n\n- Timestamp em ISO 8601 com fuso; o date remapper define a data oficial.\n- Host e serviço são a origem; serviço é a cola com métrica e trace.\n- Severidade vira status e habilita busca por status:error.\n- Mensagem curta com identificador; atributos carregam o metadado estruturado."
                    }
                ],
                "questions": [
                    {
                        "statement": "Logs chegaram com hora de recebimento em vez da hora do fato após um período de buffer na rede. Qual peça da anatomia resolve isso no Datadog?",
                        "difficulty": "medio",
                        "explanation": "O date remapper aponta qual atributo é o timestamp oficial do log; com ele, vale a hora do fato mesmo que a recepção atrase. Service e status remappers resolvem outras peças.",
                        "options": [
                            {
                                "text": "O timestamp com date remapper configurado",
                                "isCorrect": true
                            },
                            {
                                "text": "O serviço com service remapper",
                                "isCorrect": false
                            },
                            {
                                "text": "A severidade com o status remapper do pipeline",
                                "isCorrect": false
                            },
                            {
                                "text": "A mensagem com facet manual",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Qual peça do log é a cola que amarra logs, métricas e traces de um mesmo componente no Datadog?",
                        "difficulty": "facil",
                        "explanation": "O atributo service identifica o componente nos três pilares, permitindo pular de um pro outro. Host é a máquina e só existe em log e métrica de infraestrutura.",
                        "options": [
                            {
                                "text": "O serviço",
                                "isCorrect": true
                            },
                            {
                                "text": "O hostname",
                                "isCorrect": false
                            },
                            {
                                "text": "O nível de severidade",
                                "isCorrect": false
                            },
                            {
                                "text": "O tamanho da mensagem",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "A busca `status:error` não encontra os erros da aplicação porque ela registra tudo com o mesmo nível. Qual peça foi negligenciada na emissão?",
                        "difficulty": "medio",
                        "explanation": "A severidade honesta do evento é o que alimenta o status; nível sempre INFO esconde o erro no ruído. A mensagem continua existindo, mas sem o campo certo não há filtro cirúrgico.",
                        "options": [
                            {
                                "text": "A severidade, emitida sempre no mesmo nível",
                                "isCorrect": true
                            },
                            {
                                "text": "O timestamp, emitido sem fuso",
                                "isCorrect": false
                            },
                            {
                                "text": "A mensagem, escrita em português",
                                "isCorrect": false
                            },
                            {
                                "text": "Os atributos nomeados em português pela equipe",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Qual é a diferença entre tag de origem e atributo do log?",
                        "difficulty": "medio",
                        "explanation": "Tag descreve a origem (env, host, service aplicados na coleta); atributo descreve o evento em si (cartao_id, duracao_ms). Confundir os dois quebra a estratégia de facet.",
                        "options": [
                            {
                                "text": "Tag marca a origem; atributo descreve o evento",
                                "isCorrect": true
                            },
                            {
                                "text": "Tag é sempre numérica; atributo é texto",
                                "isCorrect": false
                            },
                            {
                                "text": "Tag vive no índice; atributo vive no arquivo",
                                "isCorrect": false
                            },
                            {
                                "text": "São a mesma coisa com nomes diferentes",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Cenário: numa investigação, o time precisa cruzar o log do pagamento com a métrica de latência do serviço e o trace da requisição que falhou. Qual decisão de emissão, tomada lá atrás, faz esse cruzamento funcionar de graça?",
                        "difficulty": "dificil",
                        "explanation": "Emitir o serviço como atributo padronizado em logs, métricas e traces (a mesma tag service) amarra os três pilares sem trabalho posterior. Timestamp correto ordena mas não cruza pilares, e mensagem detalhada não existe nos outros dois.",
                        "options": [
                            {
                                "text": "O mesmo nome de serviço nos três pilares",
                                "isCorrect": true
                            },
                            {
                                "text": "Timestamp com precisão de milissegundo",
                                "isCorrect": false
                            },
                            {
                                "text": "Mensagem longa com contexto completo",
                                "isCorrect": false
                            },
                            {
                                "text": "Severidade WARNING em tudo",
                                "isCorrect": false
                            }
                        ]
                    }
                ]
            },
            {
                "titulo": "Níveis e severidade",
                "blocks": [
                    {
                        "type": "text",
                        "value": "# Níveis e severidade\n\nO nível é a peça da anatomia que merece aula própria: é ele que separa sinal de ruído, alimenta o status do Datadog e aparece em questão de prova disfarçado de decisão de emissão."
                    },
                    {
                        "type": "quote",
                        "value": "A escala clássica em ordem: **DEBUG, INFO, WARNING, ERROR, FATAL** (syslog chama de Emergency a Debug). O Datadog mapeia tudo para o **status** do log (error, warning, info) e é nele que a busca trabalha."
                    },
                    {
                        "type": "text",
                        "value": "## 1. A escala e o que cada nível afirma\n\n- **DEBUG**: detalhe interno pra diagnóstico pontual; volume alto, valor baixo em operação normal.\n- **INFO**: acontecimento normal do negócio (pedido criado, job rodou). O nível do dia a dia.\n- **WARNING**: algo estranho que ainda não quebrou: retry que funcionou, fila crescendo. Sinal precoce.\n- **ERROR**: a operação falhou de fato e alguém precisa saber.\n- **FATAL/CRITICAL**: a falha derruba o processo; o nível mais grave da escala.\n\nA regra de ouro da emissão: o nível afirma a verdade do evento. Retry bem-sucedido é WARNING (quase foi erro), não ERROR. Nível inflado gera fadiga de alerta; nível defasado esconde incêndio."
                    },
                    {
                        "type": "table",
                        "value": "[[\"Nível\",\"O que afirma\",\"Exemplo\"],[\"DEBUG\",\"detalhe interno\",\"valor da variável no loop\"],[\"INFO\",\"evento normal do negócio\",\"pedido 9912 criado\"],[\"WARNING\",\"anomalia sem quebra\",\"retry funcionou na 3a tentativa\"],[\"ERROR\",\"falha da operação\",\"pagamento do cartao recusado\"],[\"FATAL\",\"falha que derruba o processo\",\"banco sumiu, processo termina\"]]"
                    },
                    {
                        "type": "text",
                        "value": "## 2. Do nível ao status no Datadog\n\nO Datadog mantém a escala completa da severidade no **status** do log: **emergency**, **alert**, **critical**, **error**, **warning**, **notice**, **info** e **debug**, além de **ok**. Na busca, `status:error` casa apenas com error, sem estender para critical. O mapeamento acontece por padrão com atributos conhecidos (level, severity) e pode ser explícito no **status remapper** quando a aplicação usa outro nome de campo (por exemplo, `gravidade`).\n\nA partir do status, a busca vira cirúrgica: `status:error`, `status:(warning OR error)`, e os monitores de log alertam sobre o que importa."
                    },
                    {
                        "type": "quote",
                        "value": "Pergunta de prova clássica: aplicação usa o campo `gravidade` com valores 1 a 5. Quem ensina o Datadog a ler isso é o status remapper; sem ele, o log cai em status padrão e a busca por status:error não acha nada."
                    },
                    {
                        "type": "text",
                        "value": "## 3. DEBUG em produção: quando sim, quando não\n\nDEBUG ligado em produção é o inimigo do bolso e da busca: volume explode e o erro se afoga. O correto da operação é INFO (ou WARNING) como piso, com DEBUG **ativado pontualmente** durante diagnóstico e desligado depois. Algumas casas fazem amostragem de DEBUG: uma fração entra, o resto é descartado na origem."
                    },
                    {
                        "type": "text",
                        "value": "## 4. Nível e alerta\n\nO monitor de log costuma nascer do status: alertar quando aparecer `status:error` num serviço crítico. Por isso o nível honesto na emissão é requisito de alerta: ERROR inflado acorda plantonista sem incidente; ERROR omitido deixa o cliente avisar antes do monitor."
                    },
                    {
                        "type": "text",
                        "value": "## 5. Syslog severity: a numeração por trás\n\nNo syslog, as severidades são numeradas de 0 (Emergency) a 7 (Debug), e o PRI do módulo passado carrega facility vezes 8 mais severity. Não precisa aritmética na prova: basta saber que **severity 0 é a mais grave** e 7 é debug, o inverso da intuição de \"7 é pior\"."
                    },
                    {
                        "type": "text",
                        "value": "## 6. Resumo da aula\n\n- Escala: DEBUG, INFO, WARNING, ERROR, FATAL; nível afirma a verdade do evento.\n- O Datadog normaliza no status (error, warning, info); remapper ensina campos fora do padrão.\n- DEBUG em produção só pontual; o piso normal é INFO.\n- Monitor de log nasce do status; syslog numera severity de 0 (pior) a 7."
                    }
                ],
                "questions": [
                    {
                        "statement": "Um retry funcionou na terceira tentativa após duas falhas. Qual nível é o honesto para o evento?",
                        "difficulty": "facil",
                        "explanation": "Anomalia sem quebra é WARNING: sinal precoce de instabilidade. ERROR afirmaria falha que não houve e INFO apagaria o sinal.",
                        "options": [
                            {
                                "text": "WARNING",
                                "isCorrect": true
                            },
                            {
                                "text": "ERROR",
                                "isCorrect": false
                            },
                            {
                                "text": "INFO",
                                "isCorrect": false
                            },
                            {
                                "text": "FATAL",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "A aplicação registra a severidade num campo chamado gravidade com valores 1 a 5. A busca status:error não encontra nada. O que falta?",
                        "difficulty": "medio",
                        "explanation": "O status remapper ensina o Datadog a ler o campo gravidade como severidade oficial; sem ele, o status do log não reflete o nível da aplicação. Grok parser quebraria texto, não mapeia campo já estruturado.",
                        "options": [
                            {
                                "text": "Um status remapper apontando o campo gravidade",
                                "isCorrect": true
                            },
                            {
                                "text": "Um Grok Parser sobre a mensagem",
                                "isCorrect": false
                            },
                            {
                                "text": "Um exclusion filter que descarta logs de nível info",
                                "isCorrect": false
                            },
                            {
                                "text": "Trocar o nome do serviço",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Qual prática correta sobre DEBUG em produção?",
                        "difficulty": "facil",
                        "explanation": "DEBUG é ferramenta de diagnóstico pontual: liga pra investigar, desliga depois. Piso permanente de DEBUG infla volume e custo e afoga o erro na busca.",
                        "options": [
                            {
                                "text": "Ativar pontualmente durante o diagnóstico e desligar",
                                "isCorrect": true
                            },
                            {
                                "text": "Manter o DEBUG sempre ligado para não perder nada",
                                "isCorrect": false
                            },
                            {
                                "text": "Nunca existir em código de produção",
                                "isCorrect": false
                            },
                            {
                                "text": "Ligar só nas sextas de pico",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "No syslog, qual numeração de severity é a mais grave?",
                        "difficulty": "medio",
                        "explanation": "A escala syslog vai de 0 (Emergency, o pior) a 7 (Debug). A intuição de número alto ser pior engana; a prova explora isso.",
                        "options": [
                            {
                                "text": "0, Emergency",
                                "isCorrect": true
                            },
                            {
                                "text": "7, Debug",
                                "isCorrect": false
                            },
                            {
                                "text": "5, Notice",
                                "isCorrect": false
                            },
                            {
                                "text": "3, Error",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Cenário: o monitor de log do serviço crítico nunca dispara, mas o cliente reclamou de falha antes do plantonista notar. Os logs do evento existem, gravados como INFO com a palavra erro no texto. Qual correção de emissão a prova espera?",
                        "difficulty": "dificil",
                        "explanation": "O evento falho foi emitido com nível errado: falha de operação é ERROR, que vira status:error e alimenta o monitor. Buscar palavra no texto é frágil e o monitor sobre texto não é o caminho canônico.",
                        "options": [
                            {
                                "text": "Emitir falha de operação como ERROR para o status refletir",
                                "isCorrect": true
                            },
                            {
                                "text": "Trocar o monitor para buscar a palavra erro dentro do texto",
                                "isCorrect": false
                            },
                            {
                                "text": "Subir tudo para FATAL",
                                "isCorrect": false
                            },
                            {
                                "text": "Desligar o monitor e vigiar manualmente",
                                "isCorrect": false
                            }
                        ]
                    }
                ]
            },
            {
                "titulo": "Emissão: stdout, arquivo e syslog",
                "blocks": [
                    {
                        "type": "text",
                        "value": "# Emissão: stdout, arquivo e syslog\n\nFechando o domínio Logging Fundamentals: **log emission**, os três canais por onde a aplicação entrega o log ao mundo. A escolha do canal decide como o coletor do módulo 2 vai achá-lo."
                    },
                    {
                        "type": "quote",
                        "value": "Três canais cobrados: **stdout** (o padrão de contêiner, o driver entrega), **arquivo** no disco (o Agent segue o path) e **syslog** (o daemon encaminha). O Datadog coleta dos três; o que muda é a configuração de cada um."
                    },
                    {
                        "type": "text",
                        "value": "## 1. stdout: escrever na saída padrão\n\nA aplicação escreve na saída padrão e não se preocupa com mais nada. Em contêiner, esse é o canal canônico: o **runtime (Docker/Kubernetes) captura o stdout do processo** e grava no arquivo de log do contêiner, de onde o Agent do node coleta.\n\nVantagens: a aplicação não conhece arquivo, rotação nem rede; o mesmo binário roda em qualquer lugar. Desvantagem: sem o runtime por perto (VM tradicional), stdout vai pro vazio; aplicações de host ainda precisam de arquivo ou syslog."
                    },
                    {
                        "type": "text",
                        "value": "## 2. Arquivo no disco\n\nO canal clássico de host: a aplicação grava em `/var/log/app/pagamento.log` e a **rotação** (logrotate ou política interna) impede o disco de encher. É o canal que o Agent mais coleta com a seção `logs:` do conf.d:\n\n```yaml\n# /etc/datadog-agent/conf.d/pagamento.d/conf.yaml\nlogs:\n  - type: file\n    path: /var/log/app/pagamento.log\n    service: pagamento\n    source: pagamento\n```\n\nO caminho e a **permissão de leitura** (o usuário dd-agent precisa ler o arquivo) são os dois tropeços clássicos que o troubleshooting do módulo 7 revisita."
                    },
                    {
                        "type": "table",
                        "value": "[[\"Canal\",\"Quem entrega\",\"Coleta no Datadog\",\"Casa natural\"],[\"stdout\",\"o runtime do contêiner\",\"Agent do node, automática\",\"Docker e Kubernetes\"],[\"Arquivo\",\"a aplicação grava no disco\",\"seção logs: com type: file\",\"VM e host tradicional\"],[\"Syslog\",\"o daemon syslog encaminha\",\"Agent ouvindo syslog ou relay\",\"infraestrutura clássica\"]]"
                    },
                    {
                        "type": "text",
                        "value": "## 3. Syslog como canal\n\nA aplicação (ou o rsyslog do host) encaminha pro daemon syslog, que manda adiante por rede (UDP 514, TCP) ou entrega a um listener. O Agent pode receber syslog diretamente (ouvindo a porta) ou a fonte pode apontar um relay. O formato foi aula 2; aqui importa o papel: **syslog é canal de encaminhamento com padrão próprio**, forte em infraestrutura herdada."
                    },
                    {
                        "type": "quote",
                        "value": "stdout pertence ao runtime: se o contêiner reinicia, os logs antigos vão com ele. Persistência de log além do ciclo do contêiner é trabalho do coletor (ou de um volume), não do stdout."
                    },
                    {
                        "type": "text",
                        "value": "## 4. journald: o systemd entra na fila\n\nEm hosts Linux modernos, serviços do **systemd** escrevem no **journald**, o journal central do sistema (`journalctl -u app`). É um quarto canal que a doc do Datadog trata como integração: o Agent coleta do journald configurando a fonte. Pra prova, saiba que journald é o syslog moderno do systemd e que dá pra coletar dele."
                    },
                    {
                        "type": "text",
                        "value": "## 5. Rotação e o que o coletor precisa\n\nCom arquivo em disco, a **rotação** renomeia o arquivo cheio (`pagamento.log.1`) e abre outro. O emissor decide a política; o coletor precisa lidar (o Agent segue o arquivo pela rotação). As decisões de emissão que atravessam os canais:\n\n1. Emitir com timestamp ISO e nível honesto (aulas anteriores).\n2. Garantir que o coletor tenha permissão e caminho certos.\n3. Não delegar ao stdout o que precisa sobreviver ao contêiner."
                    },
                    {
                        "type": "text",
                        "value": "## 6. Resumo da aula\n\n- stdout: canal de contêiner, o runtime captura, o Agent do node coleta.\n- Arquivo: canal de host com path e permissão; rotação é do emissor.\n- Syslog: daemon encaminha com padrão RFC; journald é o journal do systemd.\n- O canal decide a configuração de coleta do módulo 2."
                    }
                ],
                "questions": [
                    {
                        "statement": "Uma aplicação roda em Kubernetes e escreve logs no stdout. Quem captura esses logs para o Datadog Agent coletar?",
                        "difficulty": "facil",
                        "explanation": "O runtime do contêiner captura o stdout do processo no arquivo de log do contêiner, de onde o Agent do node coleta automaticamente. A aplicação não grava arquivo e o syslog não entra no fluxo.",
                        "options": [
                            {
                                "text": "O runtime do contêiner captura e o Agent do node coleta",
                                "isCorrect": true
                            },
                            {
                                "text": "A aplicação grava também uma cópia em arquivo próprio",
                                "isCorrect": false
                            },
                            {
                                "text": "O syslog do host intercepta o stdout",
                                "isCorrect": false
                            },
                            {
                                "text": "O Datadog lê o stdout pela rede",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Qual canal é a casa natural de uma aplicação legada em VM que já grava em /var/log/app/app.log?",
                        "difficulty": "facil",
                        "explanation": "Arquivo em disco é o canal do host tradicional: o Agent coleta com type: file apontando o path. Stdout sem runtime vai pro vazio e syslog exigiria reconfigurar a aplicação.",
                        "options": [
                            {
                                "text": "Arquivo com coleta type: file",
                                "isCorrect": true
                            },
                            {
                                "text": "stdout com o driver de log do runtime",
                                "isCorrect": false
                            },
                            {
                                "text": "Syslog por UDP 514",
                                "isCorrect": false
                            },
                            {
                                "text": "journald do systemd",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Os logs de um contêiner sumiram da busca depois que ele reiniciou. Qual característica do stdout explica?",
                        "difficulty": "medio",
                        "explanation": "stdout pertence ao ciclo do contêiner: reiniciou, os arquivos de log antigos vão embora com ele. Persistência além do ciclo exige o coletor enviando antes, ou volume dedicado.",
                        "options": [
                            {
                                "text": "stdout é efêmero como o contêiner",
                                "isCorrect": true
                            },
                            {
                                "text": "stdout comprime os logs antigos",
                                "isCorrect": false
                            },
                            {
                                "text": "stdout criptografa o conteúdo",
                                "isCorrect": false
                            },
                            {
                                "text": "stdout desliga com o Agent",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Qual é o papel do journald na emissão de logs?",
                        "difficulty": "medio",
                        "explanation": "journald é o journal central do systemd, onde os serviços do host escrevem; o Agent pode coletar dele como fonte. Não é arquivo da aplicação nem daemon de rede clássico.",
                        "options": [
                            {
                                "text": "É o journal do systemd, colecionável como fonte",
                                "isCorrect": true
                            },
                            {
                                "text": "É o arquivo de log escrito direto pela aplicação",
                                "isCorrect": false
                            },
                            {
                                "text": "É o daemon syslog de rede",
                                "isCorrect": false
                            },
                            {
                                "text": "É o driver de log do Docker",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Cenário: migração de VM pra contêiner; a aplicação gravava em arquivo com rotação própria e agora roda em Kubernetes. O que muda no canal de emissão recomendado?",
                        "difficulty": "dificil",
                        "explanation": "Em contêiner, o canal recomendado é stdout: o runtime captura e o Agent do node coleta sem path nem rotação da aplicação. Manter arquivo exige volume e rotação dentro do contêiner, e syslog é infraestrutura herdada.",
                        "options": [
                            {
                                "text": "Passar a escrever em stdout e deixar o runtime cuidar",
                                "isCorrect": true
                            },
                            {
                                "text": "Continuar gravando arquivo com rotação no contêiner",
                                "isCorrect": false
                            },
                            {
                                "text": "Enviar syslog direto pro Datadog",
                                "isCorrect": false
                            },
                            {
                                "text": "Desligar logs até migrar por completo",
                                "isCorrect": false
                            }
                        ]
                    }
                ]
            }
        ]
    },
    {
        "titulo": "Módulo 2 - Coletando logs no Datadog",
        "aulas": [
            {
                "titulo": "Ativando a coleta no Agent",
                "blocks": [
                    {
                        "type": "text",
                        "value": "# Ativando a coleta no Agent\n\nO primeiro tópico do domínio Log Collection é enabling: ligar a coleta. Parece um passo trivial, e a prova sabe disso: as questões brincam com o que acontece antes e depois do interruptor. Esta aula percorre o caminho completo, do `datadog.yaml` até o primeiro log no Explorer."
                    },
                    {
                        "type": "quote",
                        "value": "Decore a sequência: **logs_enabled** no datadog.yaml, **restart do Agent** e fontes declaradas no conf.d. A prova adora o detalhe de que ativar a coleta NÃO coleta nada sozinho: o Agent só envia o que alguma fonte declarar."
                    },
                    {
                        "type": "text",
                        "value": "## 1. O papel do Agent na coleta\n\nO Agent é o coletor oficial do Datadog: o processo leve instalado no host que já reúne métricas e eventos e que, com a coleta de logs habilitada, passa a atuar como **forwarder**: ele abre as fontes declaradas, segue as linhas novas e envia em lote pro intake do Datadog.\n\nO detalhe que a prova cobra: a coleta de logs vem **desabilitada por padrão**. Mesmo com o Agent saudável e a API key correta, nenhum log sai do host até alguém ligar o interruptor e declarar fontes. É decisão de projeto: logs têm volume e custo, então a plataforma exige escolha explícita."
                    },
                    {
                        "type": "text",
                        "value": "## 2. logs_enabled no datadog.yaml\n\nA chave mora no arquivo principal de configuração do Agent, o `datadog.yaml`:"
                    },
                    {
                        "type": "code",
                        "value": "```yaml\n# /etc/datadog-agent/datadog.yaml\nlogs_enabled: true\n```"
                    },
                    {
                        "type": "text",
                        "value": "## 3. Restart e verificação\n\nConfiguração do Agent não é hot reload: depois de editar o datadog.yaml (ou qualquer conf.d), o processo precisa reiniciar pra aplicar. A verificação canônica é o comando de status, que traz a seção **Logs Agent** com as fontes carregadas, contadores de linhas processadas e enviadas e os erros de coleta. É a primeira parada do troubleshooting (módulo 7) e a resposta de prova pra \"como confirmar que a coleta está ativa\"."
                    },
                    {
                        "type": "code",
                        "value": "```bash\nsudo systemctl restart datadog-agent\nsudo datadog-agent status\n# procure a seção \"Logs Agent\" na saída\n```"
                    },
                    {
                        "type": "table",
                        "value": "[[\"Onde\",\"Configuração\",\"Efeito\"],[\"datadog.yaml\",\"logs_enabled: true\",\"liga o coletor de logs\"],[\"conf.d da fonte\",\"seção logs:\",\"declara o que coletar\"],[\"Env var do contêiner\",\"DD_LOGS_ENABLED=true\",\"equivale ao logs_enabled\"],[\"Comando\",\"datadog-agent status\",\"mostra a seção Logs Agent\"]]"
                    },
                    {
                        "type": "text",
                        "value": "## 4. Ativar não basta: as fontes declaram\n\nO erro clássico de quem liga `logs_enabled` e espera mágica: nada chega, porque **o Agent coleta apenas o que as fontes declaram**. Uma fonte é uma entrada `logs:` num arquivo dentro de `/etc/datadog-agent/conf.d/<nome>.d/conf.yaml`. Os tipos suportados cobrem os canais da aula 5 do módulo 1: `file` pra arquivo em disco, `tcp` e `udp` pra rede, `docker` pra contêiner, `journald` pro journal do systemd (e `windows_event` pra canais do Windows).\n\nContêiner é a exceção que parece regra: com a integração Docker ativa e a coleta de todos habilitada, o Agent descobre os contêineres sozinho (aula 3 deste módulo). No host, toda fonte é declaração explícita no conf.d."
                    },
                    {
                        "type": "quote",
                        "value": "Pegadinha recorrente: logs_enabled não varre o disco atrás de arquivos .log. Sem entrada logs: apontando o path (ou coleta de contêiner ativa), o Logs Agent fica ligado e ocioso."
                    },
                    {
                        "type": "text",
                        "value": "## 5. Resumo da aula\n\n- Coleta de logs vem desabilitada por padrão; logs_enabled: true no datadog.yaml liga.\n- Restart aplica; datadog-agent status mostra a seção Logs Agent.\n- O Agent só coleta o que as fontes declaram no conf.d.\n- Tipos de fonte: file, tcp, udp, docker, journald (e windows_event).\n- Em contêiner, DD_LOGS_ENABLED=true equivale à chave do datadog.yaml."
                    }
                ],
                "questions": [
                    {
                        "statement": "Um host Linux tem o Agent instalado e nenhum log chega ao Datadog. Onde se ativa a coleta de logs?",
                        "difficulty": "facil",
                        "explanation": "A coleta vem desabilitada por padrão e liga no arquivo principal do Agent, o datadog.yaml, com logs_enabled: true e restart em seguida. Pipeline processa o que já chegou, busca consulta o que já foi ingerido e a API key só autentica.",
                        "options": [
                            {
                                "text": "Com logs_enabled: true no datadog.yaml e restart",
                                "isCorrect": true
                            },
                            {
                                "text": "Num pipeline de processamento criado no site",
                                "isCorrect": false
                            },
                            {
                                "text": "Na query de busca salva do Log Explorer",
                                "isCorrect": false
                            },
                            {
                                "text": "Na env var DD_API_KEY da instalação do Agent",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Depois de logs_enabled: true aplicado e Agent reiniciado, o que passa a ser coletado?",
                        "difficulty": "facil",
                        "explanation": "O Agent é declarativo: com o coletor ligado, ele envia exatamente o que as fontes declararem no conf.d (ou os contêineres descobertos). Varredura automática do disco em busca de arquivos de log não existe; é a pegadinha clássica do domínio.",
                        "options": [
                            {
                                "text": "Somente o que as fontes declaradas configurarem",
                                "isCorrect": true
                            },
                            {
                                "text": "Todos os arquivos de log existentes no disco",
                                "isCorrect": false
                            },
                            {
                                "text": "Somente linhas com status error dos serviços",
                                "isCorrect": false
                            },
                            {
                                "text": "Todo o tráfego de rede que passa pelo host",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Como confirmar que o coletor de logs do Agent está ativo e lendo as fontes?",
                        "difficulty": "medio",
                        "explanation": "O comando datadog-agent status traz a seção Logs Agent com as fontes carregadas e contadores de linhas enviadas. Reiniciar e medir CPU não prova nada e a busca no Explorer só mostra o que já chegou.",
                        "options": [
                            {
                                "text": "datadog-agent status e a seção Logs Agent",
                                "isCorrect": true
                            },
                            {
                                "text": "Reiniciar o Agent e medir o uso de CPU",
                                "isCorrect": false
                            },
                            {
                                "text": "Buscar com curinga no Log Explorer",
                                "isCorrect": false
                            },
                            {
                                "text": "Abrir um pipeline e simular um log",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "O Agent roda como contêiner Docker. Qual env var equivale ao logs_enabled do datadog.yaml?",
                        "difficulty": "medio",
                        "explanation": "DD_LOGS_ENABLED=true é a forma de env var do logs_enabled, ligando o coletor de logs no Agent em contêiner. DD_LOGS_CONFIG_CONTAINER_COLLECT_ALL é outro mecanismo: estende a coleta a todos os contêineres.",
                        "options": [
                            {
                                "text": "DD_LOGS_ENABLED=true",
                                "isCorrect": true
                            },
                            {
                                "text": "DD_LOGS_CONFIG_CONTAINER_COLLECT_ALL",
                                "isCorrect": false
                            },
                            {
                                "text": "DD_API_KEY com valor logs",
                                "isCorrect": false
                            },
                            {
                                "text": "DD_LOGS_AGENT_ENABLED=true",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Cenário: a equipe setou logs_enabled: true, reiniciou o Agent e nenhum log novo apareceu. A aplicação grava em /var/log/app/app.log com permissão correta de leitura. Qual passo faltou?",
                        "difficulty": "dificil",
                        "explanation": "Ligar o coletor não cria fonte: falta declarar a entrada logs: com type: file e o path no conf.d da fonte. Grok Parser estrutura o que já chegou e trocar transporte não faz o Agent descobrir o arquivo sozinho.",
                        "options": [
                            {
                                "text": "Declarar a fonte num conf.d com a seção logs:",
                                "isCorrect": true
                            },
                            {
                                "text": "Criar um pipeline com Grok Parser no site",
                                "isCorrect": false
                            },
                            {
                                "text": "Trocar o transporte do Agent pra TCP na rede",
                                "isCorrect": false
                            },
                            {
                                "text": "Reinstalar o Agent com a API key da conta",
                                "isCorrect": false
                            }
                        ]
                    }
                ]
            },
            {
                "titulo": "Coletando de arquivos",
                "blocks": [
                    {
                        "type": "text",
                        "value": "# Coletando de arquivos\n\nO canal mais clássico do host: a aplicação grava em disco e o Agent segue o arquivo. A prova cobra essa configuração linha por linha, porque cada campo da seção `logs:` tem papel próprio e reaparece nas questões de troubleshooting."
                    },
                    {
                        "type": "quote",
                        "value": "O quarteto da seção: **type: file**, **path**, **service** e **source**. Source liga a integração e seus pipelines; service nomeia o dono do log. Path sem permissão de leitura pro dd-agent é o tropeço número um."
                    },
                    {
                        "type": "text",
                        "value": "## 1. A seção logs: no conf.d\n\nToda coleta de arquivo nasce de um YAML dentro do diretório conf.d do Agent: `/etc/datadog-agent/conf.d/<nome>.d/conf.yaml`. O `<nome>` é seu; o que importa é o conteúdo. Depois de criar o arquivo, restart do Agent: a fonte aparece no status, na seção Logs Agent, e as linhas novas começam a fluir."
                    },
                    {
                        "type": "code",
                        "value": "```yaml\n# /etc/datadog-agent/conf.d/pagamento.d/conf.yaml\nlogs:\n  - type: file\n    path: /var/log/app/pagamento.log\n    service: pagamento\n    source: pagamento\n```"
                    },
                    {
                        "type": "table",
                        "value": "[[\"Campo\",\"Papel\",\"Exemplo\"],[\"type\",\"tipo da fonte\",\"file, tcp, udp, journald\"],[\"path\",\"caminho do arquivo\",\"/var/log/app/pagamento.log\"],[\"service\",\"dono do log, cruza pilares\",\"pagamento\"],[\"source\",\"tecnologia de origem\",\"nginx, redis, postgres\"]]"
                    },
                    {
                        "type": "text",
                        "value": "## 2. source e service: os campos que ensinam o Datadog\n\nO par mais cobrado. `service` é o nome do componente dono do log, a cola que amarra log, métrica e trace. `source` declara de que tecnologia o log vem: quando o valor bate no nome de uma integração (nginx, redis, postgres), o Datadog aplica os **pipelines da integração**, com parse e facets prontos. Source errado é log coletado mas mal processado: chega como texto sem atributo."
                    },
                    {
                        "type": "text",
                        "value": "## 3. Permissão: o dd-agent precisa ler\n\nO Agent roda com o usuário **dd-agent**, sem privilégios de root. Se a aplicação grava o log como root com permissão restritiva, o Agent vê o arquivo e não consegue abri-lo: fonte carregada, zero linha coletada. A correção padrão é dar leitura ao grupo do arquivo (ou ajustar a política de criação do log na aplicação) e reiniciar o Agent."
                    },
                    {
                        "type": "code",
                        "value": "```bash\nls -l /var/log/app/pagamento.log\n# -rw------- 1 root root ... pagamento.log  (dd-agent não lê)\n\nsudo usermod -a -G app dd-agent\nsudo systemctl restart datadog-agent\n```"
                    },
                    {
                        "type": "quote",
                        "value": "Sintoma clássico de prova: a fonte aparece no datadog-agent status, mas o contador de linhas não anda. Path certo sem permissão é a dupla mais cobrada junto com logs que não chegam."
                    },
                    {
                        "type": "text",
                        "value": "## 4. Rotação e wildcards\n\nDuas operações do dia a dia que a doc menciona:\n\n1. **Rotação**: quando o logrotate troca pagamento.log por pagamento.log.1 e abre um novo, o Agent **segue o arquivo pela rotação**, sem perder a cauda nem duplicar. Não é preciso entrada nova por arquivo rotacionado.\n2. **Wildcards**: aplicações que criam arquivo por dia (app-2026-12-06.log) aceitam curinga no path, como `/var/log/app/app-*.log`. O Agent passa a enxergar cada arquivo novo que casa com o padrão, sem edição de conf."
                    },
                    {
                        "type": "text",
                        "value": "## 5. Integração pronta contra arquivo manual\n\nSe existe integração oficial pra sua tecnologia, a ordem correta é usá-la: a conf.d da integração já chega com os paths e sources certos, e o source liga os pipelines oficiais de parse. O arquivo manual (custom log collection) fica pras aplicações próprias e legados: funciona igual, mas você responde pelos campos e pelo parse no pipeline. Em ambos os casos vale a regra da aula passada: restart depois de criar ou editar."
                    },
                    {
                        "type": "text",
                        "value": "## 6. Resumo da aula\n\n- Fonte de arquivo: conf.d/<nome>.d/conf.yaml com logs:, type: file, path, service, source.\n- source liga pipelines de integração; service nomeia o dono e cruza os pilares.\n- dd-agent precisa de permissão de leitura; fonte carregada sem linha é sintoma disso.\n- O Agent segue a rotação; wildcard no path cobre arquivo por dia.\n- Integração pronta primeiro; arquivo manual pra aplicação própria."
                    }
                ],
                "questions": [
                    {
                        "statement": "Quais campos completam uma coleta de arquivo na seção logs: de um conf.d?",
                        "difficulty": "facil",
                        "explanation": "A coleta de arquivo usa type: file com path do arquivo, service do dono e source da origem. Port pertence às fontes tcp e udp, e level e format não são campos da seção logs.",
                        "options": [
                            {
                                "text": "type: file, path, service e source",
                                "isCorrect": true
                            },
                            {
                                "text": "type: file, port, service e tags",
                                "isCorrect": false
                            },
                            {
                                "text": "type: tcp, path, service e status",
                                "isCorrect": false
                            },
                            {
                                "text": "type: file, source, level e format",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Qual é o papel do campo source numa coleta de arquivo?",
                        "difficulty": "facil",
                        "explanation": "O source declara a tecnologia de origem: quando bate no nome de uma integração, os pipelines oficiais de parse são aplicados no log. O service nomeia o dono e o path aponta o arquivo, papéis diferentes.",
                        "options": [
                            {
                                "text": "Declarar a integração de origem do log",
                                "isCorrect": true
                            },
                            {
                                "text": "Nomear o time dono da aplicação",
                                "isCorrect": false
                            },
                            {
                                "text": "Apontar o caminho do arquivo no disco",
                                "isCorrect": false
                            },
                            {
                                "text": "Definir o formato da linha de log",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "O Agent não coleta /var/log/app/app.log. O path está certo e a fonte aparece no status, mas o contador de linhas não anda. Um ls -l mostra root:root com permissão 640. Qual é a causa?",
                        "difficulty": "medio",
                        "explanation": "O Agent roda como dd-agent, usuário sem root: arquivo 640 de root é ilegível pra ele. A correção é dar permissão de leitura (por grupo, por exemplo) e reiniciar o Agent.",
                        "options": [
                            {
                                "text": "O dd-agent não tem permissão de leitura",
                                "isCorrect": true
                            },
                            {
                                "text": "O arquivo rota rápido demais pro Agent",
                                "isCorrect": false
                            },
                            {
                                "text": "O Agent só coleta arquivos em JSON",
                                "isCorrect": false
                            },
                            {
                                "text": "Falta logs_enabled no conf.d da fonte",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "O logrotate renomeia pagamento.log para pagamento.log.1 toda noite e abre um arquivo novo. O que o Agent faz com a coleta?",
                        "difficulty": "medio",
                        "explanation": "O Agent segue o arquivo pela rotação, mantendo a posição da cauda sem perder nem duplicar linhas. Não exige entrada nova no conf.d nem restart a cada giro do logrotate.",
                        "options": [
                            {
                                "text": "Segue o arquivo pela rotação sem perder linhas",
                                "isCorrect": true
                            },
                            {
                                "text": "Perde o arquivo até o próximo restart",
                                "isCorrect": false
                            },
                            {
                                "text": "Coleta os dois arquivos e duplica tudo",
                                "isCorrect": false
                            },
                            {
                                "text": "Para a coleta e exige entrada nova no conf",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Cenário: a aplicação cria um arquivo novo por dia, como app-2026-12-06.log, app-2026-12-07.log e assim por diante, sempre no mesmo diretório. Como coletar todos sem editar a configuração a cada dia?",
                        "difficulty": "dificil",
                        "explanation": "O path aceita curingas: app-*.log faz o Agent enxergar cada arquivo novo que casa, sem editar a conf. Entrada por arquivo não escala e type: dir não existe como fonte de coleta.",
                        "options": [
                            {
                                "text": "path com wildcard: /var/log/app/app-*.log",
                                "isCorrect": true
                            },
                            {
                                "text": "Uma entrada nova no conf a cada arquivo",
                                "isCorrect": false
                            },
                            {
                                "text": "Reiniciar o Agent na virada de cada dia",
                                "isCorrect": false
                            },
                            {
                                "text": "Coletar o diretório com type: dir na fonte",
                                "isCorrect": false
                            }
                        ]
                    }
                ]
            },
            {
                "titulo": "Containers e Kubernetes",
                "blocks": [
                    {
                        "type": "text",
                        "value": "# Containers e Kubernetes\n\nEm contêiner, a coleta muda de forma: ninguém edita conf.d por pod. O Agent roda junto do runtime, descobre os contêineres e lê o stdout que o runtime capturou. A prova cobra os mecanismos de descoberta e os nomes exatos das labels e env vars."
                    },
                    {
                        "type": "quote",
                        "value": "Memorize os nomes: label **com.datadoghq.ad.logs**, env var **DD_LOGS_CONFIG_CONTAINER_COLLECT_ALL** e DaemonSet com **um Agent por node**. O stdout é capturado pelo runtime; o Agent lê o que o runtime escreveu."
                    },
                    {
                        "type": "text",
                        "value": "## 1. Um Agent por node, stdout por baixo\n\nO desenho canônico: **um Agent por node**, instalado como DaemonSet no Kubernetes ou como contêiner do Agent no host Docker. A aplicação emite no stdout/stderr, o runtime (containerd, Docker) captura e grava no arquivo de log do contêiner (no Kubernetes, sob `/var/log/pods`), e o Agent do node lê esses arquivos, que escalam bem com a vida efêmera dos pods. Nada de sidecar por pod nem de aplicação saber do Datadog.\n\nDetalhe de comportamento: linhas vindas do **stderr** chegam com status **error** por padrão, e sem declaração o Agent usa o **short_image** (nome curto da imagem) como source e service do log."
                    },
                    {
                        "type": "text",
                        "value": "## 2. Docker: ligar e estender pra todos\n\nNo Agent em contêiner, env vars fazem o trabalho do datadog.yaml: `DD_LOGS_ENABLED` liga a coleta; `DD_LOGS_CONFIG_CONTAINER_COLLECT_ALL` estende a coleta a **todos os contêineres** descobertos; o volume `run` guarda a posição da cauda pra não perder nem duplicar linhas entre restarts; e o exclude impede o Agent de coletar os próprios logs."
                    },
                    {
                        "type": "code",
                        "value": "```bash\ndocker run -d --name datadog-agent \\\n  -e DD_API_KEY=<SUA_API_KEY> \\\n  -e DD_LOGS_ENABLED=true \\\n  -e DD_LOGS_CONFIG_CONTAINER_COLLECT_ALL=true \\\n  -e DD_CONTAINER_EXCLUDE=\"name:datadog-agent\" \\\n  -v /var/run/docker.sock:/var/run/docker.sock:ro \\\n  -v /var/lib/docker/containers:/var/lib/docker/containers:ro \\\n  -v /opt/datadog-agent/run:/opt/datadog-agent/run:rw \\\n  registry.datadoghq.com/agent:latest\n```"
                    },
                    {
                        "type": "text",
                        "value": "## 3. A label de autodiscovery\n\nSem o collect all, ou pra sobrepor os padrões, cada contêiner declara sua configuração com a label de **autodiscovery**. O valor é JSON com a mesma configuração que iria no conf.d, incluindo processamento extra (multiline pra stack trace, filtragem e ofuscação da aula 5). A label existe justamente pra corrigir o short_image quando a imagem custom não bate com o nome da integração."
                    },
                    {
                        "type": "code",
                        "value": "```yaml\n# docker-compose.yml (ou LABEL no Dockerfile)\nlabels:\n  com.datadoghq.ad.logs: '[{\"source\": \"nginx\", \"service\": \"webapp\"}]'\n```"
                    },
                    {
                        "type": "table",
                        "value": "[[\"Onde\",\"Chave\",\"Efeito\"],[\"docker run\",\"DD_LOGS_ENABLED=true\",\"liga o coletor de logs\"],[\"docker run\",\"DD_LOGS_CONFIG_CONTAINER_COLLECT_ALL\",\"coleta de todos os contêineres\"],[\"Helm\",\"datadog.logs.enabled\",\"liga a coleta no DaemonSet\"],[\"Label do contêiner\",\"com.datadoghq.ad.logs\",\"source e service por contêiner\"]]"
                    },
                    {
                        "type": "text",
                        "value": "## 4. Kubernetes: DaemonSet com Helm ou Operator\n\nNo cluster, o Agent vem do Helm chart ou do Datadog Operator, sempre como DaemonSet: um pod de Agent por node, coletando os pods daquele node. A coleta de logs liga nos values:\n\n```yaml\n# datadog-values.yaml (Helm)\ndatadog:\n  logs:\n    enabled: true\n    containerCollectAll: true\n```\n\nCom `containerCollectAll`, todo contêiner descoberto é coletado com um conjunto padrão de tags; sem ela, só os que declaram configuração, pela anotação de pod `ad.datadoghq.com/<container>.logs`, o equivalente Kubernetes da label Docker. O Operator tem os pares equivalentes em `features.logCollection`."
                    },
                    {
                        "type": "quote",
                        "value": "A pegadinha da dupla: DD_LOGS_ENABLED liga o coletor; DD_LOGS_CONFIG_CONTAINER_COLLECT_ALL estende a coleta a todos os contêineres. Questão que troca os efeitos das duas aparece toda hora."
                    },
                    {
                        "type": "text",
                        "value": "## 5. Resumo da aula\n\n- Um Agent por node (DaemonSet ou contêiner); o runtime grava o stdout e o Agent lê.\n- Docker: DD_LOGS_ENABLED liga, DD_LOGS_CONFIG_CONTAINER_COLLECT_ALL estende pra todos.\n- Label com.datadoghq.ad.logs sobrepõe source, service e processamento por contêiner.\n- Kubernetes: Helm datadog.logs.enabled e containerCollectAll, ou o Operator.\n- Sem declaração, source e service caem no short_image; stderr vira error por padrão."
                    }
                ],
                "questions": [
                    {
                        "statement": "Qual label de um contêiner Docker configura a coleta de logs dele no Agent?",
                        "difficulty": "facil",
                        "explanation": "com.datadoghq.ad.logs carrega o JSON de configuração de logs do contêiner, com source, service e processamento. check_names e instances são labels de integração de métricas, não de logs.",
                        "options": [
                            {
                                "text": "com.datadoghq.ad.logs",
                                "isCorrect": true
                            },
                            {
                                "text": "com.datadoghq.ad.check_names",
                                "isCorrect": false
                            },
                            {
                                "text": "com.datadoghq.ad.instances",
                                "isCorrect": false
                            },
                            {
                                "text": "com.datadoghq.tags",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Como o Agent se posiciona num cluster Kubernetes para coletar logs?",
                        "difficulty": "facil",
                        "explanation": "O desenho canônico é o DaemonSet: um pod de Agent por node, cada um coletando os pods do próprio node. Sidecar por pod e Agent central são os distratores clássicos da prova.",
                        "options": [
                            {
                                "text": "DaemonSet com um Agent por node",
                                "isCorrect": true
                            },
                            {
                                "text": "Um sidecar de Agent em cada pod",
                                "isCorrect": false
                            },
                            {
                                "text": "Um Agent central num node único",
                                "isCorrect": false
                            },
                            {
                                "text": "Agent externo lendo a API do cluster",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Qual env var faz o Agent coletar logs de todos os contêineres, não apenas os que declaram label?",
                        "difficulty": "medio",
                        "explanation": "DD_LOGS_CONFIG_CONTAINER_COLLECT_ALL=true adiciona a configuração que coleta todos os contêineres descobertos. DD_LOGS_ENABLED apenas liga o coletor de logs do Agent.",
                        "options": [
                            {
                                "text": "DD_LOGS_CONFIG_CONTAINER_COLLECT_ALL=true",
                                "isCorrect": true
                            },
                            {
                                "text": "DD_LOGS_ENABLED=true no Agent do node",
                                "isCorrect": false
                            },
                            {
                                "text": "DD_CONTAINER_EXCLUDE=name:datadog-agent",
                                "isCorrect": false
                            },
                            {
                                "text": "DD_LOGS_CONFIG_CONTAINER_COLLECT=true",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Um contêiner usa imagem custom chamada meu-app, e os logs chegam com source meu-app em vez de nginx, que é a tecnologia real. Como corrigir isso na coleta?",
                        "difficulty": "medio",
                        "explanation": "A label de autodiscovery com.datadoghq.ad.logs carrega o JSON com source e service, sobrepondo o padrão de short_image. Editar o datadog.yaml do host não alcança a coleta do contêiner e pipeline é paliativo na plataforma.",
                        "options": [
                            {
                                "text": "Label com.datadoghq.ad.logs com o JSON de config",
                                "isCorrect": true
                            },
                            {
                                "text": "Editar o datadog.yaml do host declarando a fonte",
                                "isCorrect": false
                            },
                            {
                                "text": "Criar um pipeline com service remapper no site",
                                "isCorrect": false
                            },
                            {
                                "text": "Renomear a imagem do contêiner no registry",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Cenário: cluster Kubernetes instalado com o Helm chart do Datadog. Qual par de valores habilita a coleta de logs de todos os pods?",
                        "difficulty": "dificil",
                        "explanation": "No Helm, datadog.logs.enabled liga a coleta no DaemonSet e containerCollectAll estende a todos os pods descobertos. É o par equivalente às env vars DD_LOGS_ENABLED e DD_LOGS_CONFIG_CONTAINER_COLLECT_ALL do Docker.",
                        "options": [
                            {
                                "text": "datadog.logs.enabled e containerCollectAll",
                                "isCorrect": true
                            },
                            {
                                "text": "datadog.metrics.enabled e collectAll",
                                "isCorrect": false
                            },
                            {
                                "text": "datadog.apm.enabled e socketEnabled",
                                "isCorrect": false
                            },
                            {
                                "text": "datadog.logs.enabled com valor de API key",
                                "isCorrect": false
                            }
                        ]
                    }
                ]
            },
            {
                "titulo": "Logs da AWS",
                "blocks": [
                    {
                        "type": "text",
                        "value": "# Logs da AWS\n\nServiço gerenciado não tem host: não existe onde instalar o Agent pra ler o log do CloudTrail ou do VPC Flow Logs. A doc oficial descreve os caminhos de nuvem que entregam esses logs ao Datadog, e a prova pergunta justamente quando cada um se aplica."
                    },
                    {
                        "type": "quote",
                        "value": "Três nomes: **Amazon Data Firehose** (delivery stream com destino Datadog), **Datadog Forwarder** (Lambda de encaminhamento) e **Lambda Extension** (envia da própria execução). Todos entregam logs de serviços AWS sem Agent."
                    },
                    {
                        "type": "text",
                        "value": "## 1. Nuvem sem host\n\nA coleta por Agent pressupõe um sistema operacional com arquivo ou stdout pra ler. CloudTrail, VPC Flow Logs e ELB são serviços cujos logs nascem dentro da AWS (em grupos de CloudWatch Logs ou em buckets S3), sem instância acessível. Pra eles, a doc descreve **encaminhamento nativo de nuvem**: a própria AWS entrega no intake do Datadog."
                    },
                    {
                        "type": "text",
                        "value": "## 2. Amazon Data Firehose com destino Datadog\n\nO caminho preferido pra fluxo contínuo: o **Amazon Data Firehose** (antes Kinesis Data Firehose) é o serviço de entrega gerenciado da AWS, e o Datadog é um dos destinos padrão do delivery stream. O fluxo típico: o serviço da AWS escreve no grupo de CloudWatch Logs, um **subscription filter** encaminha pro delivery stream, e o stream entrega no endpoint de logs do Datadog. Sem servidor, sem Agent, sem função pra manter: a AWS gerencia o transporte de ponta a ponta."
                    },
                    {
                        "type": "text",
                        "value": "## 3. Datadog Forwarder: a Lambda de encaminhamento\n\nO **Datadog Forwarder** é uma função Lambda que embarca logs da AWS pro Datadog: você cria triggers nele, em grupos de log do CloudWatch ou buckets S3 (e ele trata também eventos SNS e Kinesis), e ele encaminha o que chega. É a ferramenta clássica quando o fluxo passa por S3 ou quando se quer controle fino de gatilho por fonte. Nada de Agent no caminho: a função fala direto com o intake."
                    },
                    {
                        "type": "text",
                        "value": "## 4. Lambda Extension\n\nPra telemetria das próprias funções Lambda, a doc recomenda a **Lambda Extension**: uma extensão que roda junto da função e envia logs, traces e métricas direto da execução, sem assinar grupo de log nem manter Forwarder. Forwarder e Extension dividem o trabalho: o primeiro encaminha logs de serviços, a segunda instrumenta a própria função."
                    },
                    {
                        "type": "table",
                        "value": "[[\"Caminho\",\"O que é\",\"Quando usar\"],[\"Amazon Data Firehose\",\"delivery stream com destino Datadog\",\"fluxo contínuo sem infra\"],[\"Datadog Forwarder\",\"Lambda com triggers em CloudWatch e S3\",\"fluxo por S3 e casos legados\"],[\"Lambda Extension\",\"envia da própria execução da função\",\"telemetria de funções Lambda\"],[\"Agent em EC2\",\"coleta do host como sempre\",\"workload com sistema operacional\"]]"
                    },
                    {
                        "type": "text",
                        "value": "## 5. CloudTrail, VPC Flow Logs e S3 na prática\n\nO caminho prático pros citados pela doc: habilitar o log do serviço pro destino (grupo de CloudWatch Logs ou bucket S3), apontar o encaminhamento (subscription filter pro Firehose, ou trigger no Forwarder) e conferir a chegada com o source do serviço. O Agent segue sendo a resposta pra workload com instância: EC2 com sistema operacional é host como outro qualquer, e aí valem as aulas 1 e 2 deste módulo."
                    },
                    {
                        "type": "quote",
                        "value": "A questão clássica pergunta qual caminho NÃO precisa de Agent: Firehose, Forwarder e Extension são todos sem Agent. Instalar Agent em EC2 pra ler log de serviço gerenciado é o distrator que a prova usa."
                    },
                    {
                        "type": "text",
                        "value": "## 6. Resumo da aula\n\n- Serviço gerenciado não tem host: encaminhamento nativo de nuvem no lugar do Agent.\n- Firehose: delivery stream com destino Datadog, alimentado por subscription filter.\n- Forwarder: Lambda com triggers em grupos de CloudWatch e buckets S3.\n- Lambda Extension: envia telemetria da própria execução da função.\n- CloudTrail, VPC Flow Logs e S3 seguem esses caminhos sem Agent."
                    }
                ],
                "questions": [
                    {
                        "statement": "Qual serviço da AWS entrega logs ao Datadog como destino nativo de delivery stream, sem infraestrutura própria?",
                        "difficulty": "facil",
                        "explanation": "O Amazon Data Firehose tem o Datadog como destino de delivery stream, entregando os logs sem servidores. EC2 com Agent é caminho de host e CloudWatch sozinho não entrega fora da AWS.",
                        "options": [
                            {
                                "text": "Amazon Data Firehose (antes Kinesis Firehose)",
                                "isCorrect": true
                            },
                            {
                                "text": "Amazon EC2 com o Agent instalado na instância",
                                "isCorrect": false
                            },
                            {
                                "text": "Amazon S3 com bucket exposto publicamente",
                                "isCorrect": false
                            },
                            {
                                "text": "Amazon CloudWatch com a query salva nele",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "O que é o Datadog Forwarder citado na documentação de logs da AWS?",
                        "difficulty": "facil",
                        "explanation": "O Forwarder é uma função Lambda com triggers em grupos de CloudWatch Logs e buckets S3, que encaminha o que chega ao Datadog. Não é processo de Agent nem armazenamento: é embarcador serverless.",
                        "options": [
                            {
                                "text": "Função Lambda que encaminha logs de CloudWatch e S3",
                                "isCorrect": true
                            },
                            {
                                "text": "Um processo do Agent instalado em cada conta AWS",
                                "isCorrect": false
                            },
                            {
                                "text": "Um bucket S3 dedicado a arquivar os logs",
                                "isCorrect": false
                            },
                            {
                                "text": "Uma fila SQS entre o Datadog e a conta AWS",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Sobre logs de serviços gerenciados como CloudTrail e VPC Flow Logs, qual afirmação é correta?",
                        "difficulty": "medio",
                        "explanation": "Esses logs nascem na AWS sem host acessível, então saem por encaminhamento de nuvem (Firehose ou Forwarder), sem instalar nada. Agent é pra workload com sistema operacional, como EC2.",
                        "options": [
                            {
                                "text": "Podem chegar sem Agent, por Firehose ou Forwarder",
                                "isCorrect": true
                            },
                            {
                                "text": "Exigem o Agent instalado em cada região da AWS",
                                "isCorrect": false
                            },
                            {
                                "text": "Só chegam com a integração de métricas ativa",
                                "isCorrect": false
                            },
                            {
                                "text": "Precisam de um host EC2 dedicado por serviço",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "O time quer os logs de uma função Lambda sem gerenciar infraestrutura de encaminhamento. O que a Lambda Extension faz nesse cenário?",
                        "difficulty": "medio",
                        "explanation": "A extensão roda junto da função e envia os logs direto da própria execução, sem assinar grupo de log. Quem assina o CloudWatch é o Forwarder, e um Agent completo não cabe no runtime da função.",
                        "options": [
                            {
                                "text": "Envia os logs da execução direto da função",
                                "isCorrect": true
                            },
                            {
                                "text": "Assina o grupo do CloudWatch Logs da função",
                                "isCorrect": false
                            },
                            {
                                "text": "Instala o Agent completo dentro do runtime",
                                "isCorrect": false
                            },
                            {
                                "text": "Arquiva os logs num bucket S3 da conta",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Cenário: a equipe quer CloudTrail, VPC Flow Logs e logs entregues em S3 no Datadog, sem manter servidores. Qual arquitetura a prova espera?",
                        "difficulty": "dificil",
                        "explanation": "Firehose ou Forwarder entregam esses logs direto ao Datadog, sem nenhum servidor mantido pelo time. Agent por região e EC2 dedicada reintroduzem a infraestrutura que o caminho nativo evita.",
                        "options": [
                            {
                                "text": "Firehose ou Forwarder entregando direto ao Datadog",
                                "isCorrect": true
                            },
                            {
                                "text": "Um Agent instalado por região da AWS lendo tudo",
                                "isCorrect": false
                            },
                            {
                                "text": "Instâncias EC2 dedicadas com Agent por conta AWS",
                                "isCorrect": false
                            },
                            {
                                "text": "Exportação manual do console a cada incidente",
                                "isCorrect": false
                            }
                        ]
                    }
                ]
            },
            {
                "titulo": "Filtrando e ofuscando na origem",
                "blocks": [
                    {
                        "type": "text",
                        "value": "# Filtrando e ofuscando na origem\n\nO último tópico de coleta da prova: filtering & obfuscation. A tese é econômica e de segurança: linha ruidosa descartada e dado sensível mascarado **antes de sair do host** não gastam rede, não são ingeridos e não vazam. O Agent é o ponto ideal pra essa decisão."
                    },
                    {
                        "type": "quote",
                        "value": "A regra de ouro: **quanto mais cedo o filtro, maior a economia**. A busca do Explorer filtra o que já foi ingerido e cobrado; a processing rule no Agent evita o envio. Pra dado sensível: mask_sequences na origem e Sensitive Data Scanner como rede de segurança."
                    },
                    {
                        "type": "text",
                        "value": "## 1. O lugar certo do filtro\n\nProcessar log na emissão é caro e impraticável de retroalimentar: a aplicação não deveria conhecer as regras de observabilidade. O ponto de equilíbrio é o **Agent**: ele já lê cada linha, avalia regras simples de regex e decide o que envia. Linha excluída ali não gasta banda, não entra na ingestão cobrada e não polui a busca. A comparação que a prova cobra: filtrar na busca não reduz nada do que já foi pago."
                    },
                    {
                        "type": "table",
                        "value": "[[\"Onde filtra\",\"O que acontece\",\"Economia\"],[\"Na emissão\",\"a aplicação nem escreve a linha\",\"máxima\"],[\"No Agent\",\"linha descartada antes do envio\",\"rede e ingestão\"],[\"Na ingestão\",\"exclusion filter do índice (módulo 4)\",\"indexação\"],[\"Na busca\",\"filtro visual do já ingerido\",\"nenhuma\"]]"
                    },
                    {
                        "type": "text",
                        "value": "## 2. Filtrando na fonte: log_processing_rules\n\nCada entrada `logs:` aceita regras de processamento. O tipo `exclude_at_match` descarta, antes do envio, as linhas que batem na regex:"
                    },
                    {
                        "type": "code",
                        "value": "```yaml\n# /etc/datadog-agent/conf.d/webapp.d/conf.yaml\nlogs:\n  - type: file\n    path: /var/log/nginx/access.log\n    service: webapp\n    source: nginx\n    log_processing_rules:\n      - type: exclude_at_match\n        name: exclude_healthcheck\n        pattern: (GET /health )\n```"
                    },
                    {
                        "type": "text",
                        "value": "O healthcheck do balanceador que dispara uma linha por segundo é o exemplo canônico: descartado na origem, ele some do volume, da ingestão e das facetas. A mesma regra funciona em contêiner, dentro do JSON da label `com.datadoghq.ad.logs`."
                    },
                    {
                        "type": "text",
                        "value": "## 3. include_at_match e a ordem das regras\n\nO inverso também existe: `include_at_match` só envia o que casa. Pra um log em que só interessa a linha de evento, uma include corta tudo que não é evento. As regras são aplicadas em sequência, cada uma sobre o resultado da anterior, e múltiplas includes exigem que todas casem. Pra limpeza simples, escolha uma abordagem por fonte: excluir o ruído conhecido ou incluir só o sinal conhecido."
                    },
                    {
                        "type": "text",
                        "value": "## 4. Ofuscando na origem: mask_sequences\n\nExcluir não serve pra linha que importa mas carrega segredo: o log de pagamento com número de cartão precisa seguir, sem o número. O tipo `mask_sequences` substitui o que casa na regex pelo `replace_placeholder`:"
                    },
                    {
                        "type": "code",
                        "value": "```yaml\nlogs:\n  - type: file\n    path: /var/log/app/pagamento.log\n    service: pagamento\n    source: pagamento\n    log_processing_rules:\n      - type: mask_sequences\n        name: mask_credit_cards\n        pattern: (?:4[0-9]{12}(?:[0-9]{3})?|[0-9]{4}[- ]?[0-9]{4}[- ]?[0-9]{4}[- ]?[0-9]{4})\n        replace_placeholder: \"[masked_credit_card]\"\n```"
                    },
                    {
                        "type": "text",
                        "value": "O dado sensível nunca sai do host: o que viaja é a linha com o trecho trocado. É a resposta de prova pra \"como ofuscar antes de sair da infraestrutura\"."
                    },
                    {
                        "type": "text",
                        "value": "## 5. Regras globais: logs_config.processing_rules\n\nPra política que vale pra todas as fontes, o datadog.yaml aceita regras globais em `logs_config.processing_rules` (env var `DD_LOGS_CONFIG_PROCESSING_RULES`):\n\n```yaml\n# /etc/datadog-agent/datadog.yaml\nlogs_config:\n  processing_rules:\n    - type: exclude_at_match\n      name: exclude_healthcheck\n      pattern: healthcheck\n```\n\nA doc garante que as regras globais impactam **todos os logs coletados pelo Agent**. Global é o padrão da casa; por fonte é a exceção específica. Global é o padrão da casa; por fonte é a exceção específica."
                    },
                    {
                        "type": "text",
                        "value": "## 6. Sensitive Data Scanner: a rede de segurança\n\nE quando o sensível chega sem regex confiável na origem, o legado que ninguém refatora? O **Sensitive Data Scanner** do Datadog varre a ingestão com regras prontas (cartão, email, chave de API, token) e mascara o que achar, com biblioteca de regras e auditoria de cobertura. Não substitui a máscara na origem, porque o dado já viajou até o Datadog, mas acha o que ninguém mapeou."
                    },
                    {
                        "type": "text",
                        "value": "## 7. Resumo da aula\n\n- Filtro cedo economiza: o Agent evita envio e ingestão; a busca não economiza nada.\n- exclude_at_match descarta; include_at_match só deixa passar; regras sequenciais por fonte.\n- mask_sequences com replace_placeholder mascara na origem, inclusive na label de contêiner.\n- logs_config.processing_rules aplica global; regra de fonte sobrescreve a global.\n- Sensitive Data Scanner varre a ingestão como rede de segurança."
                    }
                ],
                "questions": [
                    {
                        "statement": "O que a regra exclude_at_match faz na configuração de logs de uma fonte?",
                        "difficulty": "facil",
                        "explanation": "A regra age no Agent: a linha que casa a regex é descartada antes do envio, economizando rede e ingestão. Busca, índice e status trabalham sobre o que já foi ingerido, tarde demais.",
                        "options": [
                            {
                                "text": "Descarta linhas que batem na regex antes do envio",
                                "isCorrect": true
                            },
                            {
                                "text": "Esconde as linhas na busca do Log Explorer",
                                "isCorrect": false
                            },
                            {
                                "text": "Move as linhas pra um índice de retenção curta",
                                "isCorrect": false
                            },
                            {
                                "text": "Marca as linhas com status error na ingestão",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "O load balancer dispara uma linha de healthcheck no access.log a cada segundo e isso domina o volume coletado. Onde filtrar para economizar de verdade?",
                        "difficulty": "facil",
                        "explanation": "Filtro de origem, com processing rule no Agent, evita o envio e a ingestão da linha ruidosa. As outras opções escondem o que já foi cobrado: economia só existe antes de sair do host.",
                        "options": [
                            {
                                "text": "Na origem, com processing rule no Agent",
                                "isCorrect": true
                            },
                            {
                                "text": "Na busca, com query salva do Explorer",
                                "isCorrect": false
                            },
                            {
                                "text": "No dashboard, com filtro por widget",
                                "isCorrect": false
                            },
                            {
                                "text": "No monitor, com mute fora do horário",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Qual é a diferença entre filtrar na busca do Log Explorer e filtrar na origem com regra no Agent?",
                        "difficulty": "medio",
                        "explanation": "A regra no Agent descarta a linha antes do envio; a busca filtra o que já foi ingerido, que segue contando no volume cobrado. Só uma das duas reduz o que entra no Datadog.",
                        "options": [
                            {
                                "text": "Origem evita o envio; busca filtra o já ingerido",
                                "isCorrect": true
                            },
                            {
                                "text": "Busca evita a ingestão; origem só reordena os fatos",
                                "isCorrect": false
                            },
                            {
                                "text": "As duas cortam o volume cobrado da mesma forma",
                                "isCorrect": false
                            },
                            {
                                "text": "Origem funciona apenas pra logs de contêiner",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Logs de pagamento chegam com número de cartão no texto, e a linha inteira precisa continuar sendo coletada. Qual regra do Agent resolve na origem?",
                        "difficulty": "medio",
                        "explanation": "mask_sequences substitui o trecho que casa pelo replace_placeholder, mantendo a linha sem o segredo. exclude descartaria o log inteiro e include_at_match não mascara nada.",
                        "options": [
                            {
                                "text": "mask_sequences com replace_placeholder",
                                "isCorrect": true
                            },
                            {
                                "text": "exclude_at_match com o número do cartão",
                                "isCorrect": false
                            },
                            {
                                "text": "include_at_match apenas pra linhas sem cartão",
                                "isCorrect": false
                            },
                            {
                                "text": "exclude_truncated com o tamanho da linha",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Cenário: um sistema legado emite dado sensível sem padrão estável para regex confiável na origem. Qual camada do Datadog encontra e mascara esse dado já na ingestão?",
                        "difficulty": "dificil",
                        "explanation": "O Sensitive Data Scanner varre a ingestão com regras prontas de biblioteca e mascara o que acha, com auditoria de cobertura. Grok estrutura texto, exclusion filter descarta linhas inteiras e Live Tail só exibe.",
                        "options": [
                            {
                                "text": "Sensitive Data Scanner com regras prontas",
                                "isCorrect": true
                            },
                            {
                                "text": "Grok Parser com regra de atributo numerado",
                                "isCorrect": false
                            },
                            {
                                "text": "Exclusion filter do índice de logs padrão",
                                "isCorrect": false
                            },
                            {
                                "text": "Live Tail com filtro de query salva",
                                "isCorrect": false
                            }
                        ]
                    }
                ]
            }
        ]
    },
    {
        "titulo": "Módulo 3 - Pipelines e processors",
        "aulas": [
            {
                "titulo": "O pipeline de processamento",
                "blocks": [
                    {
                        "type": "text",
                        "value": "# O pipeline de processamento\n\nColetado pelo Agent, o log cru chega ao Datadog e encontra o processamento: os **pipelines**. Esta aula monta o modelo mental que a prova cobra no subdomínio processors & pipelines: o que é um pipeline, quem entra nele, em que ordem roda e a diferença entre o pipeline nativo de integração e o pipeline seu."
                    },
                    {
                        "type": "quote",
                        "value": "A prova cobra o conjunto: **o filtro do pipeline decide quais logs entram** (por service, tag, source), os pipelines rodam **ordenados por prioridade** e os processors dentro de cada um rodam **na ordem da lista**. Nativo é da integração e só se estende clonando."
                    },
                    {
                        "type": "text",
                        "value": "## 1. O que é um pipeline\n\nUm **pipeline** é um conjunto de **processors** aplicados aos logs na ingestão: depois que o Agent entrega e antes de o log ficar consultável no Log Explorer. É ali que a linha de texto vira log estruturado: atributos extraídos, campos promovidos a timestamp, status e serviço, enriquecimentos anexados.\n\nNo produto, os pipelines moram em **Logs > Pipelines**: cada um tem nome, filtro e a lista de processors. Não existe um só: a prática comum é um pipeline por formato de log ou por serviço, com filtros separando quem é quem."
                    },
                    {
                        "type": "text",
                        "value": "## 2. O filtro: quem entra no pipeline\n\nTodo pipeline carrega um **filtro** opcional escrito na mesma sintaxe de busca do Log Explorer. Ele define quais logs entram no processamento, por exemplo:\n"
                    },
                    {
                        "type": "code",
                        "value": "```text\nservice:pagamento env:prod\nsource:nginx status:error\nhost:web-* service:api\n```"
                    },
                    {
                        "type": "text",
                        "value": "O log que não casa o filtro nem entra: segue reto pra indexação. O detalhe que a prova explora: **pipeline sem filtro captura todos os logs**. Serve pra um pipeline geral de enriquecimento no topo da lista, e é armadilha quando alguém esquece o filtro e o processor roda em tudo."
                    },
                    {
                        "type": "text",
                        "value": "## 3. A ordem de execução\n\nA ordem tem dois níveis, e a prova cobra os dois:\n\n1. **Entre pipelines**: a lista tem uma **ordem de prioridade**, ajustada arrastando os pipelines na interface. O log desce a lista e **entra em todo pipeline cujo filtro casa**, não só no primeiro. O que um pipeline extrai, o próximo já enxerga.\n2. **Entre processors**: dentro de um pipeline, os processors rodam **na ordem em que aparecem na lista**, de cima pra baixo.\n\nPor isso o parse vem antes do remapper: o date remapper só promove um atributo que o Grok Parser extraiu. Ordem invertida, o remapper roda antes de o campo existir."
                    },
                    {
                        "type": "table",
                        "value": "[[\"Tipo de pipeline\",\"Quem cria\",\"Edição\",\"Uso típico\"],[\"Nativo de integração\",\"o Datadog, junto com a integração\",\"somente leitura; clonar pra estender\",\"parse pronto de nginx, redis\"],[\"Customizado\",\"você, em Logs > Pipelines\",\"livre\",\"regra própria da sua aplicação\"],[\"Clonado\",\"você, a partir de um nativo\",\"livre\",\"estender o parse da integração\"]]"
                    },
                    {
                        "type": "text",
                        "value": "## 4. Nativos e customizados\n\nAs integrações trazem **pipelines nativos** (integration pipelines) com parsing pronto pra fonte delas: o de nginx já quebra o access log em atributos. Eles vêm bloqueados, somente leitura: pra adaptar, você **clona** o pipeline e edita a cópia, ou cria um pipeline customizado com filtro mais específico.\n\nPipeline customizado é o seu: filtro da sua realidade, processors na ordem que sua aplicação precisa. Cenário comum: o custom com filtro `service:cache` no topo adicionando o enriquecimento interno, e o nativo da integração logo abaixo com o parse da fonte."
                    },
                    {
                        "type": "quote",
                        "value": "Pegadinha dupla de filtro: o **filtro do pipeline** decide quem entra no processamento; o **filtro de busca** do Explorer seleciona o que exibir. Questão troca um pelo outro. E lembre: sem filtro definido, o pipeline captura todo log."
                    },
                    {
                        "type": "text",
                        "value": "## 5. O que já foi processado\n\nO pipeline atua na **ingestão**: o log entra, atravessa os pipelines que casam, é indexado. Mudou um processor? O efeito vale pros **logs novos**; o que já foi processado guarda o resultado do momento em que entrou. Na investigação histórica, isso explica o mesmo serviço com atributos diferentes antes e depois de uma correção de parse."
                    },
                    {
                        "type": "text",
                        "value": "## 6. Resumo da aula\n\n- Pipeline é conjunto de processors aplicado na ingestão, antes do Explorer.\n- Filtro com sintaxe de busca define quem entra; sem filtro, entra todo log.\n- Pipelines rodam por ordem de prioridade e o log entra em todos que casam.\n- Processors rodam na ordem da lista: parse antes de remapper.\n- Nativos são somente leitura; clonar ou criar customizado."
                    }
                ],
                "questions": [
                    {
                        "statement": "O que decide quais logs entram num pipeline do Datadog?",
                        "difficulty": "facil",
                        "explanation": "O filtro do pipeline, escrito na sintaxe de busca do Explorer (service, source, tag), define quais logs entram no processamento. A ordem da lista só diz quando o pipeline roda, e retention é assunto de índice.",
                        "options": [
                            {
                                "text": "O filtro do pipeline, com sintaxe de busca",
                                "isCorrect": true
                            },
                            {
                                "text": "A ordem de prioridade da lista de pipelines",
                                "isCorrect": false
                            },
                            {
                                "text": "A retention configurada nos índices de log",
                                "isCorrect": false
                            },
                            {
                                "text": "O tipo de processor instalado no pipeline",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Em que ordem os pipelines processam os logs no Datadog?",
                        "difficulty": "facil",
                        "explanation": "A lista de pipelines tem ordem de prioridade e o log desce ela entrando em todo pipeline cujo filtro casa. Não para no primeiro, não usa ordem alfabética e nada depende da chegada no índice.",
                        "options": [
                            {
                                "text": "Pela ordem de prioridade da lista, entrando em todo pipeline que casa",
                                "isCorrect": true
                            },
                            {
                                "text": "Somente no primeiro pipeline cujo filtro casa, ignorando os demais",
                                "isCorrect": false
                            },
                            {
                                "text": "Pela ordem alfabética do nome dos pipelines na interface",
                                "isCorrect": false
                            },
                            {
                                "text": "Pela ordem de chegada do log no índice de destino",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "No pipeline do serviço, o date remapper aponta o atributo ts, que só passa a existir depois que o Grok Parser quebra a mensagem. Como ordenar os processors?",
                        "difficulty": "medio",
                        "explanation": "Os processors rodam na ordem da lista: o parser precisa extrair ts antes de o remapper poder promovê-lo a timestamp oficial. Se o remapper vem primeiro, o atributo ainda não existe quando ele roda.",
                        "options": [
                            {
                                "text": "Grok Parser antes do date remapper",
                                "isCorrect": true
                            },
                            {
                                "text": "Date remapper antes do Grok Parser",
                                "isCorrect": false
                            },
                            {
                                "text": "Os dois em pipelines paralelos independentes",
                                "isCorrect": false
                            },
                            {
                                "text": "Não importa, o Datadog reordena sozinho",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "O time quer ajustar o parsing de access log que a integração nginx instala. Qual caminho correto?",
                        "difficulty": "medio",
                        "explanation": "Pipelines nativos de integração são somente leitura: o caminho é clonar e editar a cópia, ou criar um customizado com filtro mais específico. Editar direto não é permitido e desinstalar perde o parse pronto.",
                        "options": [
                            {
                                "text": "Clonar o pipeline nativo e editar a cópia",
                                "isCorrect": true
                            },
                            {
                                "text": "Editar direto o pipeline nativo da integração",
                                "isCorrect": false
                            },
                            {
                                "text": "Trocar a fonte dos logs de nginx para custom",
                                "isCorrect": false
                            },
                            {
                                "text": "Desinstalar a integração e recriar os logs",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Um admin criou um pipeline sem filtro com um category processor que etiqueta tudo como web; abaixo dele há um pipeline com filtro service:pagamento que faz o parse. O que acontece com um log do serviço pagamento?",
                        "difficulty": "dificil",
                        "explanation": "Pipeline sem filtro captura todo log, então o primeiro etiqueta; e o log segue descendo a lista e entra no segundo porque o filtro casa. A lista não para no primeiro match e pipeline sem filtro é perfeitamente válido.",
                        "options": [
                            {
                                "text": "Passa pelos dois: o sem filtro etiqueta, o com filtro parseia",
                                "isCorrect": true
                            },
                            {
                                "text": "Só o segundo roda, pois pipeline sem filtro é inválido no Datadog",
                                "isCorrect": false
                            },
                            {
                                "text": "Só o primeiro roda, pois a lista para no primeiro filtro que casa",
                                "isCorrect": false
                            },
                            {
                                "text": "Nenhum roda, pois os filtros se cancelam entre pipelines",
                                "isCorrect": false
                            }
                        ]
                    }
                ]
            },
            {
                "titulo": "Grok Parser",
                "blocks": [
                    {
                        "type": "text",
                        "value": "# Grok Parser\n\nO processor mais famoso do pipeline: o **Grok Parser** transforma linha de texto em atributos estruturados. Esta aula cobre a sintaxe que a prova cobra, um exemplo completo de linha virando atributos e o momento em que o JSON já dispensa tudo isso."
                    },
                    {
                        "type": "quote",
                        "value": "Sintaxe cobrada: regra `%{pattern:nome_do_atributo}` extraindo cada pedaço da linha. **Helper rules** nomeiam patterns reutilizáveis, várias regras rodam em ordem e a **primeira que casa ganha**. E o registro final: log já em JSON não precisa de Grok."
                    },
                    {
                        "type": "text",
                        "value": "## 1. O problema que ele resolve\n\nO log de texto plano é uma frase corrida: legível pro humano, endereçável pra ninguém. Não dá pra filtrar pelo código de status numa linha em que o número está solto no meio do texto.\n\nO Grok Parser fecha essa lacuna na ingestão: aplica **regras de parse** que casam os pedaços da linha e os nomeiam como atributos. Depois dele, o log de texto ganha os campos consultáveis que o log JSON já teria. A linha de partida do exemplo desta aula:\n"
                    },
                    {
                        "type": "code",
                        "value": "```text\n10.0.0.42 GET /checkout 200 1543\n```"
                    },
                    {
                        "type": "text",
                        "value": "## 2. A regra Grok\n\nCada pedaço da linha vira `%{pattern:atributo}`: o pattern casa o texto daquele trecho, o nome após os dois pontos batiza o atributo que nasce. A regra completa cobre a linha inteira, do IP ao número final:\n"
                    },
                    {
                        "type": "code",
                        "value": "```text\nregra_web %{ip:network.client_ip} %{word:http.method} %{notSpace:url.path} %{number:http.status_code} %{number:duracao_ms}\n```"
                    },
                    {
                        "type": "text",
                        "value": "Lendo a regra: `%{ip:...}` casa um endereço IP, `%{word:...}` casa uma palavra até o espaço, `%{notSpace:...}` casa o trecho até o próximo espaço e `%{number:...}` casa número. Os nomes à direita dos dois pontos são os atributos que nascem no log.\n\n## 3. O resultado: linha virou atributos\n\nProcessado, o mesmo log chega ao Explorer com campos endereçáveis em vez de frase corrida:\n"
                    },
                    {
                        "type": "code",
                        "value": "```json\n{\n  \"network.client_ip\": \"10.0.0.42\",\n  \"http.method\": \"GET\",\n  \"http.url_details.path\": \"/checkout\",\n  \"http.status_code\": 200,\n  \"duracao_ms\": 1543\n}\n```"
                    },
                    {
                        "type": "table",
                        "value": "[[\"Pattern\",\"Casa com\",\"Exemplo de uso\"],[\"word\",\"palavra até o espaço\",\"nível do log, método HTTP\"],[\"notSpace\",\"qualquer trecho até o espaço\",\"rota da requisição\"],[\"number\",\"número com sinal e decimal\",\"código de status, duração\"],[\"integer\",\"número inteiro\",\"contador de bytes\"],[\"ip\",\"endereço IPv4 ou IPv6\",\"IP do cliente\"],[\"date(\\\"dd/MM/yyyy HH:mm:ss\\\")\",\"data no formato dado\",\"timestamp embutido na linha\"],[\"data\",\"qualquer texto, o mais genérico\",\"mensagem restante da linha\"]]"
                    },
                    {
                        "type": "text",
                        "value": "## 4. Helper rules e várias regras de parse\n\nDois recursos que separam regra de brinquedo de regra de produção:\n\n1. **Helper rules**: patterns compostos nomeados uma vez e reusados em várias regras. O timestamp da casa é sempre no mesmo formato? Define a helper `data_casa` e chama por `%{data_casa:ts}`.\n2. **Várias regras**: o parser aceita uma lista; ele tenta na ordem e usa a **primeira que casa**. É o que resolve access log e error log diferentes no mesmo serviço.\n"
                    },
                    {
                        "type": "code",
                        "value": "```text\ndata_casa %{date(\"yyyy-MM-dd HH:mm:ss\")}\nregra_acesso %{data_casa:ts} %{word:http.method} %{notSpace:url.path} %{number:http.status_code}\nregra_erro %{data_casa:ts} %{word:level} %{data:mensagem}\n```"
                    },
                    {
                        "type": "quote",
                        "value": "Dupla de detalhes cobrados: o sufixo de tipo como em `%{number:duracao_ms:int}` transforma o valor em número de verdade, e texto que não casa nenhuma regra **passa sem parse**: log cru no Explorer, sinal de regra errada."
                    },
                    {
                        "type": "text",
                        "value": "## 5. Quando o JSON dispensa o parse\n\nA regra de decisão da prova: o Agent reconhece **JSON estruturado** e promove os campos a atributos sem regra nenhuma. Aplicação que emite level, service e código HTTP em JSON entrega de graça o que o Grok extraí à mão.\n\nO Grok fica pro que não tem jeito: o legado de texto, o syslog idiossincrático, o formato de appliance. Se a aplicação é sua e ainda loga texto plano, a resposta de longo prazo é mudar a emissão pra JSON, não escrever Grok eterno."
                    },
                    {
                        "type": "text",
                        "value": "## 6. Resumo da aula\n\n- Grok transforma linha de texto em atributos com `%{pattern:nome}`.\n- Patterns comuns: word, notSpace, number, integer, ip, date(formato), data.\n- Helper rules nomeiam patterns reutilizáveis; várias regras rodam em ordem.\n- A primeira regra que casa ganha; sem casamento, o log segue cru.\n- JSON estruturado dispensa parse: mude a emissão quando puder."
                    }
                ],
                "questions": [
                    {
                        "statement": "Qual é a função do Grok Parser num pipeline do Datadog?",
                        "difficulty": "facil",
                        "explanation": "O Grok Parser aplica regras de pattern sobre a linha de texto e extrai cada pedaço como atributo nomeado. Timestamp oficial é o date remapper, descarte é exclusion filter e cálculo é o arithmetic processor.",
                        "options": [
                            {
                                "text": "Extrair atributos do texto do log com patterns",
                                "isCorrect": true
                            },
                            {
                                "text": "Definir o timestamp oficial do log na ingestão",
                                "isCorrect": false
                            },
                            {
                                "text": "Descartar logs ruidosos antes da indexação",
                                "isCorrect": false
                            },
                            {
                                "text": "Calcular um atributo a partir de outros campos",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Na regra `%{number:duracao_ms:int}`, o que faz o sufixo int?",
                        "difficulty": "facil",
                        "explanation": "O sufixo converte o valor extraído para inteiro: nasce número, não texto. Sem ele a extração é string, e comparação numérica e agregação não funcionam sobre o atributo.",
                        "options": [
                            {
                                "text": "Converte o valor extraído em número inteiro",
                                "isCorrect": true
                            },
                            {
                                "text": "Renomeia o atributo para int no log final",
                                "isCorrect": false
                            },
                            {
                                "text": "Marca o campo como chave do índice",
                                "isCorrect": false
                            },
                            {
                                "text": "Conta a quantidade de dígitos do valor",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "O Grok Parser tem duas regras de parse, uma pro access log e outra pro error log do mesmo serviço. Como o parser decide qual aplicar?",
                        "difficulty": "medio",
                        "explanation": "As regras são tentadas na ordem da lista e a primeira que casa com a linha ganha; as demais são ignoradas para aquele log. Se nenhuma casa, o log segue sem os atributos do parse.",
                        "options": [
                            {
                                "text": "Testa na ordem e usa a primeira regra que casa",
                                "isCorrect": true
                            },
                            {
                                "text": "Aplica as duas e concatena os atributos extraídos",
                                "isCorrect": false
                            },
                            {
                                "text": "Usa sempre a última regra da lista por padrão",
                                "isCorrect": false
                            },
                            {
                                "text": "Escolhe aleatoriamente uma das duas regras",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Para que serve uma helper rule no Grok Parser?",
                        "difficulty": "medio",
                        "explanation": "Helper rule define um pattern composto com nome próprio (como um formato de data da casa) que as regras chamam depois, evitando repetir a mesma definição. Não chama processors externos nem filtra a entrada do pipeline.",
                        "options": [
                            {
                                "text": "Nomear um pattern composto pra reutilizar na regra",
                                "isCorrect": true
                            },
                            {
                                "text": "Converter datas para UTC durante a extração do valor",
                                "isCorrect": false
                            },
                            {
                                "text": "Chamar um processor externo de dentro da regra",
                                "isCorrect": false
                            },
                            {
                                "text": "Filtrar quais logs entram no pipeline do parser",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Um serviço tem versão legada que loga texto plano com IP, método e rota, e versão nova que já emite JSON com os mesmos campos. Sem mudar a emissão da legada, o que fazer no pipeline?",
                        "difficulty": "dificil",
                        "explanation": "O Grok resolve o que é texto; o log JSON já chega estruturado e o Agent promove os campos sem regra. Reescrever JSON com Grok é trabalho desnecessário e category processor etiqueta valores, não separa formatos.",
                        "options": [
                            {
                                "text": "Grok só pros logs de texto; o JSON já vira atributo sozinho",
                                "isCorrect": true
                            },
                            {
                                "text": "Trocar a emissão da legada por JSON antes de qualquer pipeline",
                                "isCorrect": false
                            },
                            {
                                "text": "Grok em tudo, inclusive reescrevendo os logs já em JSON",
                                "isCorrect": false
                            },
                            {
                                "text": "Um category processor pra separar os dois formatos",
                                "isCorrect": false
                            }
                        ]
                    }
                ]
            },
            {
                "titulo": "Remappers: data, status e serviço",
                "blocks": [
                    {
                        "type": "text",
                        "value": "# Remappers: data, status e serviço\n\nExtraído o atributo, falta promovê-lo: o Datadog trata date, status e service como **atributos reservados**, com efeito próprio sobre o log inteiro. Os remappers são os processors que fazem essa promoção, e os três têm aula porque a prova os cobra separados."
                    },
                    {
                        "type": "quote",
                        "value": "Um de cada: **date remapper** (atribui o timestamp oficial), **status remapper** (atribui a severidade) e **service remapper** (atribui o serviço). O erro clássico da prova: sem date remapper, vale a **hora de recepção**, não a do fato."
                    },
                    {
                        "type": "text",
                        "value": "## 1. O que um remapper faz\n\nO Datadog reserva nomes de atributo com significado especial: `date`, `status`, `service`, `host`, `message`, `source` e `trace_id`. Quando o log chega com essa informação num campo de outro nome (`ts`, `gravidade`, `app_name`), o remapper promove o campo pro atributo reservado.\n\nPromoveu, o produto inteiro entende: o timestamp ordena a linha do tempo, o status alimenta busca e monitor como `status:error`, o serviço agrupa e correlaciona com métricas e traces."
                    },
                    {
                        "type": "text",
                        "value": "## 2. Date remapper\n\nO **date remapper** aponta qual atributo carrega a data oficial do log. Configurado, o timestamp do evento passa a ser o valor daquele campo no formato extraído, e não o momento em que o Datadog recebeu a linha.\n\nExemplo: a aplicação legada loga a data dentro do texto. O Grok extrai o campo `ts`; o date remapper promove `ts` a `date`. O evento passa a aparecer na hora do fato. O fluxo completo:\n"
                    },
                    {
                        "type": "code",
                        "value": "```text\nlinha original: 2026-12-06 10:03:12 ERROR pagamento Falha no cartao id=9912\ngrok extrai:    ts, level, servico, mensagem\ndate remapper:  ts vira date, o timestamp oficial do log\n```"
                    },
                    {
                        "type": "text",
                        "value": "## 3. O erro clássico: hora de recepção\n\nSem date remapper (e sem data reconhecida no log), o Datadog marca o log com o **horário de ingestão**. Se a aplicação bufferizou, a rede atrasou ou o Agent ficou fora do ar vinte minutos, os eventos aparecem vinte minutos depois do fato: a linha do tempo da investigação fica mentida.\n\nO sintoma que delata: uma rajada de logs com timestamps quase iguais no momento da recuperação, correspondendo à hora em que o Agent voltou a enviar. A correção é extrair a data da linha com o parser e promovê-la com o date remapper."
                    },
                    {
                        "type": "quote",
                        "value": "A prova inverte a ordem pra testar dependência: o date remapper só promove o que já existe. **Parser primeiro, remapper depois**; remapper antes do parser roda sobre atributo inexistente."
                    },
                    {
                        "type": "text",
                        "value": "## 4. Status remapper\n\nO **status remapper** diz qual atributo carrega a severidade do log. Nomes conhecidos como `level` e `severity` já são reconhecidos por padrão; quando a aplicação inventa (`gravidade`, `pri`), é o status remapper que ensina o Datadog a ler, inclusive a numeração syslog.\n\nSem ele, erro e info caem no mesmo status e a busca `status:error` não acha o incidente. Com ele, o valor do campo é normalizado pra escala de status do Datadog (emergency, alert, critical, error, warning, notice, info, debug) e o log inteiro herda o nível certo."
                    },
                    {
                        "type": "text",
                        "value": "## 5. Service remapper\n\nO **service remapper** promove um atributo a serviço oficial do log. É o que corrige o legado que loga `app_name=pagamento-api` dentro do texto e apareceria tudo sob um service genérico no Explorer.\n\nO service é a cola dos três pilares: com o mesmo nome em logs, métricas e traces, o pulo de um produto pro outro funciona. Promover o atributo certo com o remapper é mais barato que reconfigurar a emissão do legado."
                    },
                    {
                        "type": "table",
                        "value": "[[\"Remapper\",\"Promove o atributo a\",\"Sintoma quando falta\"],[\"date remapper\",\"timestamp oficial do log\",\"hora de recepção no lugar da do fato\"],[\"status remapper\",\"status de severidade\",\"status:error não encontra os erros\"],[\"service remapper\",\"serviço oficial\",\"logs de apps distintos sob um service só\"]]"
                    },
                    {
                        "type": "text",
                        "value": "## 6. Resumo da aula\n\n- Remapper promove campo próprio pro atributo reservado correspondente.\n- Date remapper: timestamp oficial; sem ele vale a hora de ingestão.\n- Status remapper: severidade reconhecida, busca e monitor funcionam.\n- Service remapper: serviço oficial, cola com métricas e traces.\n- Ordem na lista: parser extrai o campo, remapper promove depois."
                    }
                ],
                "questions": [
                    {
                        "statement": "O que o date remapper faz com o log?",
                        "difficulty": "facil",
                        "explanation": "O date remapper aponta o atributo que passa a valer como data oficial do evento. Extração de texto é papel do parser e conversão de fuso não é o efeito dele.",
                        "options": [
                            {
                                "text": "Promove um atributo a timestamp oficial do log",
                                "isCorrect": true
                            },
                            {
                                "text": "Extrai a data de dentro da mensagem de texto",
                                "isCorrect": false
                            },
                            {
                                "text": "Converte o fuso do timestamp para UTC",
                                "isCorrect": false
                            },
                            {
                                "text": "Ordena os logs recebidos dentro do índice",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "O legado loga o nome da aplicação num campo app_name e tudo aparece sob um service genérico no Explorer. Qual processor corrige?",
                        "difficulty": "facil",
                        "explanation": "O service remapper promove o campo app_name a serviço oficial do log. Grok extrai texto, category etiqueta por faixa e status remapper cuida de severidade.",
                        "options": [
                            {
                                "text": "Service remapper",
                                "isCorrect": true
                            },
                            {
                                "text": "Category processor",
                                "isCorrect": false
                            },
                            {
                                "text": "Grok Parser",
                                "isCorrect": false
                            },
                            {
                                "text": "Status remapper",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Depois de uma indisponibilidade de rede de vinte minutos, os logs do serviço reaparecem no Datadog todos carimbados com horários próximos do momento da reconexão. Qual causa e correção?",
                        "difficulty": "medio",
                        "explanation": "Sem date remapper promovendo a data do evento, o log recebe o horário de ingestão: na rajada pós-reconexão, todos aparecem com a hora da chegada. A correção é extrair a data da linha e promovê-la com o date remapper.",
                        "options": [
                            {
                                "text": "Falta o date remapper; sem ele vale a hora de ingestão",
                                "isCorrect": true
                            },
                            {
                                "text": "O índice aplicou retention curta; aumentar a retention",
                                "isCorrect": false
                            },
                            {
                                "text": "O Agent perdeu o fuso; reinstalar o Agent no host",
                                "isCorrect": false
                            },
                            {
                                "text": "O Grok extraiu a data como texto; trocar o pattern",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Um daemon syslog legado entrega a severidade como número de 0 a 7 num campo pri, e a busca status:error não encontra nada. Qual processor resolve?",
                        "difficulty": "medio",
                        "explanation": "O status remapper promove o campo de severidade, aceitando inclusive a numeração syslog, a status oficial do log. Grok extrai texto, não normaliza severidade, e os outros não têm a ver.",
                        "options": [
                            {
                                "text": "Status remapper apontando o campo pri",
                                "isCorrect": true
                            },
                            {
                                "text": "Arithmetic processor somando os valores",
                                "isCorrect": false
                            },
                            {
                                "text": "Grok Parser reescrevendo o campo pri",
                                "isCorrect": false
                            },
                            {
                                "text": "Date remapper sobre o campo pri",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Um log de texto traz data no campo ts, severidade no campo lvl e nome do app no campo nome, todos embutidos na frase. Qual sequência de processors extrai e promove os três?",
                        "difficulty": "dificil",
                        "explanation": "Os campos ainda não existem: o Grok Parser precisa extrair ts, lvl e nome da frase antes de qualquer promoção. Na sequência, date, status e service remappers promovem cada campo ao atributo reservado correspondente.",
                        "options": [
                            {
                                "text": "Grok Parser extrai primeiro; remappers promovem depois",
                                "isCorrect": true
                            },
                            {
                                "text": "Os três remappers primeiro e o Grok Parser por último",
                                "isCorrect": false
                            },
                            {
                                "text": "Um remapper único que extrai e promove os três juntos",
                                "isCorrect": false
                            },
                            {
                                "text": "Category processor primeiro e date remapper por último",
                                "isCorrect": false
                            }
                        ]
                    }
                ]
            },
            {
                "titulo": "Os outros processors",
                "blocks": [
                    {
                        "type": "text",
                        "value": "# Os outros processors\n\nParse e remappers são o time titular, mas o banco de processors do Datadog decide questões inteiras: etiquetar por faixa de valor, calcular atributo, quebrar URL e user agent, enriquecer com geolocalização e tabela de consulta. Esta aula percorre os que a prova cita pelo nome."
                    },
                    {
                        "type": "quote",
                        "value": "Associar processor a objetivo é a questão mais repetida: **category** etiqueta, **arithmetic** calcula, **URL parser** quebra a URL, **user agent parser** quebra o cabeçalho do navegador, **GeoIP** deriva localização do IP e **reference tables** trazem lookup externo."
                    },
                    {
                        "type": "text",
                        "value": "## 1. Category processor\n\nO **category processor** adiciona um **atributo de classificação** ao log conforme o valor (ou a faixa de valores) de um atributo. É o que vira faixa de código HTTP em rótulo de negócio: 400 a 499 vira `erro_cliente`, 500 a 599 vira `erro_servidor`.\n\nA vantagem é operacional: em vez de decorar `@http.status_code:[400 TO 499]`, o time filtra pela tag e o dashboard agrupa por ela.\n"
                    },
                    {
                        "type": "table",
                        "value": "[[\"Faixa do atributo\",\"Atributo aplicado\",\"Leitura\"],[\"http.status_code 400 a 499\",\"erro_cliente\",\"requisição inválida do cliente\"],[\"http.status_code 500 a 599\",\"erro_servidor\",\"falha do lado do serviço\"],[\"duracao_ms maior ou igual a 2000\",\"lento\",\"requisição acima de 2 segundos\"]]"
                    },
                    {
                        "type": "text",
                        "value": "## 2. Arithmetic processor\n\nO **arithmetic processor** cria um novo atributo numérico a partir de uma expressão entre atributos existentes. Somar as fases de uma requisição numa duração total é o exemplo clássico:\n"
                    },
                    {
                        "type": "code",
                        "value": "```text\nalvo:      duracao_total_ms\nexpressão: duracao_dns + duracao_conn + duracao_transfer\n```"
                    },
                    {
                        "type": "text",
                        "value": "## 3. URL parser\n\nO **URL parser** decompõe um atributo que contém URL: nascem o host, o path, o scheme e, o mais valioso, os **parâmetros da query string quebrados em atributos próprios**. O filtro por produto 42 vira busca de facet em vez de busca de substring na URL inteira.\n"
                    },
                    {
                        "type": "code",
                        "value": "```json\n{\n  \"http.url\": \"https://loja.example.com/checkout?produto=42&origem=email\",\n  \"http.url_details.host\": \"loja.example.com\",\n  \"http.url_details.path\": \"/checkout\",\n  \"http.url_details.queryString.produto\": \"42\",\n  \"http.url_details.queryString.origem\": \"email\"\n}\n```"
                    },
                    {
                        "type": "text",
                        "value": "## 4. User agent parser e a geolocalização por IP\n\nO **user agent parser** quebra o cabeçalho User-Agent em atributos: navegador e versão, sistema operacional, dispositivo. É o enriquecimento que separa erro só no Safari mobile de erro pra todo mundo.\n\nNa mesma família de enriquecimento, o **GeoIP parser** pega o endereço IP do cliente e deriva localização: país, cidade, continente. O mapa de erros por região do dashboard nasce daí, sem a aplicação enviar nada além do IP que já envia."
                    },
                    {
                        "type": "text",
                        "value": "## 5. Reference tables: o lookup externo\n\nAs **reference tables** são tabelas de consulta mantidas no Datadog (carregadas de arquivo ou de integração) e consumidas pelo pipeline no **lookup processor**: o log traz a chave, o processamento anexa o valor da tabela.\n\nExemplo: tabela com id da loja e região; o processor enriquece cada log com a região correspondente ao `loja_id` extraído. O time de negócio atualiza a tabela e o pipeline passa a enriquecer com os valores novos, sem regra reescrita."
                    },
                    {
                        "type": "table",
                        "value": "[[\"Processor\",\"Objetivo\",\"Exemplo canônico\"],[\"category\",\"etiquetar por faixa de valor\",\"erro_cliente para status 4xx\"],[\"arithmetic\",\"calcular novo atributo\",\"soma das fases em duração total\"],[\"URL parser\",\"decompor URL e query string\",\"http.url_details.queryString.produto consultável\"],[\"user agent parser\",\"decompor o cabeçalho do cliente\",\"navegador, sistema, dispositivo\"],[\"GeoIP parser\",\"derivar localização do IP\",\"país e cidade do cliente\"],[\"lookup processor\",\"enriquecer com reference table\",\"região a partir do id da loja\"]]"
                    },
                    {
                        "type": "text",
                        "value": "## 6. Resumo da aula\n\n- Category: atributo de classificação por valor ou faixa; agrupa sem decorar range.\n- Arithmetic: expressão entre atributos gera atributo numérico novo.\n- URL parser: host, path e query string viram atributos próprios.\n- User agent parser: navegador, sistema e dispositivo; GeoIP: localização do IP.\n- Lookup processor com reference tables: enriquecimento por tabela de consulta."
                    }
                ],
                "questions": [
                    {
                        "statement": "Qual processor adiciona uma tag ao log conforme a faixa de valor de um atributo, como marcar status 400 a 499 como erro_cliente?",
                        "difficulty": "facil",
                        "explanation": "O category processor etiqueta o log conforme o valor ou a faixa de um atributo. Arithmetic calcula expressões e status remapper promove severidade, nenhum dos dois etiqueta faixa.",
                        "options": [
                            {
                                "text": "Category processor",
                                "isCorrect": true
                            },
                            {
                                "text": "Arithmetic processor",
                                "isCorrect": false
                            },
                            {
                                "text": "URL parser",
                                "isCorrect": false
                            },
                            {
                                "text": "Status remapper",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "O time quer o atributo duracao_total somando duracao_dns, duracao_conn e duracao_transfer. Qual processor cria isso?",
                        "difficulty": "facil",
                        "explanation": "O arithmetic processor gera novo atributo numérico a partir de expressão sobre atributos existentes. Os outros etiquetam, extraem texto e enriquecem por IP, nenhum calcula.",
                        "options": [
                            {
                                "text": "Arithmetic processor",
                                "isCorrect": true
                            },
                            {
                                "text": "Category processor",
                                "isCorrect": false
                            },
                            {
                                "text": "Grok Parser",
                                "isCorrect": false
                            },
                            {
                                "text": "GeoIP parser",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Os logs carregam http.url com `https://loja.example.com/checkout?produto=42` e o time quer filtrar por produto 42. Qual processor destrava e como fica o campo?",
                        "difficulty": "medio",
                        "explanation": "O URL parser decompõe a URL e quebra a query string em atributos próprios, como http.url_details.queryString.produto, consultáveis por facet. Grok seria regra manual frágil e os outros dois não mexem em URL.",
                        "options": [
                            {
                                "text": "URL parser, expondo http.url_details.queryString.produto",
                                "isCorrect": true
                            },
                            {
                                "text": "User agent parser, expondo agent.produto",
                                "isCorrect": false
                            },
                            {
                                "text": "Category processor, expondo a classificação por valor do atributo",
                                "isCorrect": false
                            },
                            {
                                "text": "Grok Parser, expondo grok.produto",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Qual processor deriva país e cidade do endereço IP do cliente anexado ao log?",
                        "difficulty": "medio",
                        "explanation": "O GeoIP parser enriquece o log com atributos de localização (país, cidade, continente) calculados a partir do IP. User agent parser trabalha o cabeçalho do cliente, não o IP.",
                        "options": [
                            {
                                "text": "GeoIP parser",
                                "isCorrect": true
                            },
                            {
                                "text": "User agent parser",
                                "isCorrect": false
                            },
                            {
                                "text": "Service remapper",
                                "isCorrect": false
                            },
                            {
                                "text": "Lookup processor",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "O time de negócio mantém a correspondência entre id da loja e região numa planilha que muda toda semana, e o time de logs quer cada log enriquecido com a região. Qual recurso do pipeline?",
                        "difficulty": "dificil",
                        "explanation": "Reference table é a tabela de consulta carregada no Datadog e consumida pelo lookup processor: o log traz loja_id e recebe a região da tabela. Como a tabela é atualizada sem mexer no pipeline, a mudança semanal não exige regra nova.",
                        "options": [
                            {
                                "text": "Reference table ligada a um lookup processor",
                                "isCorrect": true
                            },
                            {
                                "text": "Arithmetic processor com fórmula por id da loja",
                                "isCorrect": false
                            },
                            {
                                "text": "Category processor com as faixas de id da loja",
                                "isCorrect": false
                            },
                            {
                                "text": "Grok Parser com helper rule para cada loja",
                                "isCorrect": false
                            }
                        ]
                    }
                ]
            },
            {
                "titulo": "Standard attributes",
                "blocks": [
                    {
                        "type": "text",
                        "value": "# Standard attributes\n\nFechar o módulo é fechar a volta: pouco adianta extrair atributos se cada serviço batiza o mesmo dado de um jeito. As **standard attributes** são a convenção de nomes do Datadog, e o subdomínio de mesmo nome cobra o porquê e os nomes principais."
                    },
                    {
                        "type": "quote",
                        "value": "Decore o essencial: **http.method**, **http.status_code**, **url.path**, **user.id**, **user.name**. Padronizar compra facets uniformes, remappers prontos nos pipelines de integração e conversa entre logs, APM e RUM. E cuidado com os **reserved attributes** (date, status, service)."
                    },
                    {
                        "type": "text",
                        "value": "## 1. A convenção de nomes\n\nO Datadog publica uma lista default de **standard attributes**: nomes recomendados, em minúsculas com notação de pontos, organizados por categoria (HTTP, rede, usuário, sessão e por aí vai). A ideia é que o código de status HTTP se chame `http.status_code` em qualquer serviço da casa, e o identificador do usuário se chame `user.id`.\n\nA lista tem origem em cada contexto: parte vem de source code (sua aplicação), parte das integrações, parte de web apps (RUM). Pro nível da prova, o que vale é a disciplina do namespace: categoria ponto atributo."
                    },
                    {
                        "type": "table",
                        "value": "[[\"Categoria\",\"Standard attribute\",\"Carrega\"],[\"HTTP\",\"http.method\",\"verbo da requisição\"],[\"HTTP\",\"http.status_code\",\"código de resposta\"],[\"URL\",\"url.host e url.path\",\"host e caminho da URL\"],[\"Usuário\",\"user.id e user.name\",\"identidade do usuário\"],[\"Rede\",\"network.client.ip\",\"IP de origem do cliente\"]]"
                    },
                    {
                        "type": "text",
                        "value": "## 2. Por que padronizar\n\nA resposta que a prova quer tem três partes:\n\n1. **Facets uniformes**: com todo mundo gravando `http.status_code`, existe um facet de status que funciona pra todos os serviços; sem convenção, cada serviço cria o seu (`status_code` aqui, `http_status` ali) e a busca vira loteria de nomes.\n2. **Remappers e pipelines prontos**: os pipelines das integrações já reconhecem os nomes da convenção; extrair direto pro nome certo poupa remapper.\n3. **Crescimento organizado**: novos serviços nascem falando a mesma língua, e dashboards e monitores definidos sobre a convenção servem pra todos."
                    },
                    {
                        "type": "text",
                        "value": "## 3. A integração entre produtos\n\nA convenção não é só estética: os produtos do Datadog conversam pelos mesmos nomes. Logs, APM, RUM e as views de segurança usam os campos padronizados pra correlacionar o mesmo evento visto de ângulos diferentes. O monitor sobre erro em `http.status_code` nasce uma vez e serve pro log do backend e pro evento de RUM do navegador.\n\nNa prática, a busca no Explorer fica mais curta e compartilhável:\n"
                    },
                    {
                        "type": "code",
                        "value": "```text\n@http.status_code:[500 TO 599] @url.path:/checkout\n```"
                    },
                    {
                        "type": "text",
                        "value": "## 4. Reserved attributes\n\nUm subconjunto à parte: os **reserved attributes** são os nomes que o Datadog reserva com significado especial: `date`, `status`, `service`, `host`, `source`, `message` e `trace_id`. Atributo com esses nomes não é dado qualquer: `status` define a severidade do log, `service` agrupa e correlaciona, `date` é o timestamp oficial.\n\nDuas consequências práticas: a aplicação que grava `status` com outro significado (status do pedido, por exemplo) contamina a severidade do log; e o caminho oficial pra promover esses campos é o remapper da aula 3."
                    },
                    {
                        "type": "quote",
                        "value": "Pegadinha de nome: o padrão do código HTTP é **http.status_code**, com prefixo do namespace. Distratores com `status_code` puro, `http_code` ou `statusCode` em camelCase são os que a prova mais usa."
                    },
                    {
                        "type": "text",
                        "value": "## 5. Adotando na prática\n\nA adoção tem dois momentos:\n\n1. **Na extração**: as regras Grok já extraem pro nome da convenção (`%{number:http.status_code}` em vez de `%{number:status_code}`), e a aplicação nova já emite JSON com os nomes padrão.\n2. **Na correção**: pro legado que não muda, o attribute remapper renomeia o campo interno pro nome padrão dentro do pipeline, sem tocar na aplicação.\n\nO resultado medível: menos facets duplicados, menos remappers improvisados e uma linguagem só entre times."
                    },
                    {
                        "type": "text",
                        "value": "## 6. Resumo da aula\n\n- Standard attributes: nomes recomendados com notação de pontos por categoria.\n- Essenciais: http.method, http.status_code, url.path, user.id, network.client.ip.\n- Padronizar compra facets uniformes, pipelines prontos e correlação entre produtos.\n- Reserved attributes (date, status, service, host, source, message, tags) têm efeito especial.\n- Adotar na extração (Grok e JSON) e corrigir legado com attribute remapper."
                    }
                ],
                "questions": [
                    {
                        "statement": "Qual é o standard attribute do Datadog para o código de status HTTP?",
                        "difficulty": "facil",
                        "explanation": "A convenção usa o namespace http com notação de pontos e minúsculas: http.status_code. As variantes sem prefixo ou em camelCase são os distratores clássicos da prova.",
                        "options": [
                            {
                                "text": "http.status_code",
                                "isCorrect": true
                            },
                            {
                                "text": "http.statusCode",
                                "isCorrect": false
                            },
                            {
                                "text": "status.code",
                                "isCorrect": false
                            },
                            {
                                "text": "http_code",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Qual é o ganho principal de adotar standard attributes em todos os serviços da casa?",
                        "difficulty": "facil",
                        "explanation": "Com o mesmo nome de atributo em todos os serviços, um facet e uma busca servem pra todos, e monitores e dashboards ficam reutilizáveis. Convenção de nome não muda tamanho, retenção nem velocidade de ingestão.",
                        "options": [
                            {
                                "text": "Facets e buscas uniformes entre os serviços",
                                "isCorrect": true
                            },
                            {
                                "text": "Ingestão mais rápida no Agent de cada máquina",
                                "isCorrect": false
                            },
                            {
                                "text": "Logs menores e mais baratos de indexar",
                                "isCorrect": false
                            },
                            {
                                "text": "Retenção maior nos índices do Datadog",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Qual conjunto contém apenas reserved attributes do Datadog?",
                        "difficulty": "medio",
                        "explanation": "Reserved attributes são os nomes com efeito especial no log: date, status, service, host, source, message e trace_id. http.method, url.path e user.id são standard attributes, e env e version são tags comuns de origem.",
                        "options": [
                            {
                                "text": "date, status, service, host",
                                "isCorrect": true
                            },
                            {
                                "text": "http.method, url.path, user.id",
                                "isCorrect": false
                            },
                            {
                                "text": "env, version, team, region",
                                "isCorrect": false
                            },
                            {
                                "text": "level, msg, app, host",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Dois serviços gravam código de resposta HTTP: um usa status_code e o outro http_status, e não existe busca única. Qual correção alinhada à convenção?",
                        "difficulty": "medio",
                        "explanation": "A convenção manda ambos gravarem http.status_code, seja na emissão JSON da aplicação, seja com remapper no pipeline do legado. Facet duplicado e busca com curinga convivem com o problema em vez de resolver.",
                        "options": [
                            {
                                "text": "Normalizar os dois em http.status_code",
                                "isCorrect": true
                            },
                            {
                                "text": "Criar um facet separado para cada variação",
                                "isCorrect": false
                            },
                            {
                                "text": "Etiquetar por faixa com category processor",
                                "isCorrect": false
                            },
                            {
                                "text": "Buscar com curinga cobrindo os dois nomes",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "O time quer que o log do backend, o trace do APM e o evento de RUM do navegador sejam consultados com os mesmos campos de HTTP e usuário. Por que a convenção de standard attributes é a peça disso?",
                        "difficulty": "dificil",
                        "explanation": "Logs, APM e RUM correlacionam eventos pelos campos padronizados: usando os mesmos nomes, a mesma busca e o mesmo monitor servem nos produtos. Convenção de nome não mexe em retenção, tamanho nem habilita pipeline.",
                        "options": [
                            {
                                "text": "Os produtos do Datadog já falam essa convenção",
                                "isCorrect": true
                            },
                            {
                                "text": "Ela define a retention dos atributos no Explorer",
                                "isCorrect": false
                            },
                            {
                                "text": "A convenção comprime os atributos no índice",
                                "isCorrect": false
                            },
                            {
                                "text": "Sem ela o pipeline não roda na ingestão",
                                "isCorrect": false
                            }
                        ]
                    }
                ]
            }
        ]
    },
    {
        "titulo": "Módulo 4 - Busca e filtro no Explorer",
        "aulas": [
            {
                "titulo": "Live Tail contra Explorer",
                "blocks": [
                    {
                        "type": "text",
                        "value": "# Live Tail contra Explorer\n\nO domínio Log Searching & Filtering começa com uma escolha que aparece em toda questão de cenário: diante do problema, você olha o agora ou o passado? O Datadog dá duas telas pra isso, o Live Tail e o Log Explorer, e a prova cobra saber qual serve pra cada pergunta antes de qualquer sintaxe."
                    },
                    {
                        "type": "quote",
                        "value": "A regra de ouro: **Live Tail** é o stream ao vivo do que está chegando; **Log Explorer** é o histórico consultável, com facets e agregação. Enunciado que diz \"durante o deploy, agora\" pede Live Tail; enunciado que diz \"ontem, reconstruir a linha do tempo\" pede Explorer."
                    },
                    {
                        "type": "text",
                        "value": "## 1. Duas telas, duas perguntas\n\nO **Live Tail** e o **Log Explorer** falam a mesma linguagem de busca, mas respondem perguntas diferentes:\n\n- **Live Tail**: \"o que está chegando neste momento?\" Uma janela ao vivo do fluxo de logs, que se atualiza conforme a ingestão acontece.\n- **Log Explorer**: \"o que já aconteceu?\" A lista pesquisável do que foi ingerido e indexado, com todo o arsenal de filtro, facets e agregação.\n\nO erro clássico é tratar o Live Tail como busca histórica: ele não tem arquivo, tem uma janela do agora. A prova explora exatamente essa confusão."
                    },
                    {
                        "type": "text",
                        "value": "## 2. Live Tail: o plantão ao vivo\n\nO Live Tail abre um **stream contínuo** dos logs que chegam. O caso de uso canônico é **acompanhar um deploy em tempo real**: a versão nova sobe, o tráfego volta e você vê a saúde do serviço acontecendo linha a linha, sem apertar refresh.\n\nO que ele faz bem:\n\n1. **Filtrar com query**: a sintaxe da próxima aula vale aqui.\n2. **Pausar o stream** pra ler uma linha sem o resto passar por cima.\n3. Mostrar o que a aplicação está emitindo **agora**, sem esperar indexação.\n\nO que ele não faz: buscar o que chegou antes da janela, agregar por grupo, virar relatório. Live Tail é vigia, não arquivista."
                    },
                    {
                        "type": "code",
                        "value": "```text\nservice:pagamento status:error\n```"
                    },
                    {
                        "type": "text",
                        "value": "## 3. Log Explorer: o arquivo pesquisável\n\nO **Log Explorer** é a tela central de logs do Datadog: a lista do que foi indexado, ordenada por timestamp, pesquisável por texto livre e facets, com painel de filtros, agregações e saved views (aulas seguintes). É nele que a investigação mora: filtre `service:pagamento status:error` nas últimas 24 horas, abra o log, veja o contexto e agregue por padrão.\n\nO Explorer só alcança o que está no índice dentro da retenção, assunto da última aula deste módulo. Fora da retenção, nem a query mais bem escrita acha o log."
                    },
                    {
                        "type": "table",
                        "value": "[[\"Ferramenta\",\"O que mostra\",\"Quando usar\"],[\"Live Tail\",\"stream do que chega agora\",\"deploy e plantão ao vivo\"],[\"Log Explorer\",\"histórico indexado com facets\",\"investigação do passado\"],[\"As duas em sequência\",\"detectar ao vivo, investigar depois\",\"incidente em andamento\"]]"
                    },
                    {
                        "type": "quote",
                        "value": "Pegadinha recorrente: \"o time quer entender o pico de erros da madrugada com o Live Tail\". Não dá: o Live Tail mostra o agora. Pico de madrugada se investiga no Explorer, com intervalo de tempo e facets."
                    },
                    {
                        "type": "text",
                        "value": "## 4. Quando cada um, na prática\n\n- **Live Tail**: durante e logo após o deploy, pra confirmar que a versão nova se comporta; num incidente em andamento, vendo o efeito de cada ação; pra validar que uma mudança de configuração surtiu efeito.\n- **Log Explorer**: qualquer pergunta sobre o passado; investigação com facets, contexto e agregação; montar a visão que vai virar monitor ou dashboard.\n\nOs dois se completam no mesmo incidente: o Live Tail detecta a anomalia chegando, e quando a detecção vira análise, a bola passa pro Explorer."
                    },
                    {
                        "type": "text",
                        "value": "## 5. Resumo da aula\n\n- Live Tail: stream ao vivo do que chega; query e pausa; sem histórico nem agregação.\n- Log Explorer: histórico indexado, ordenado por timestamp, com facets e agregação.\n- Deploy ao vivo é Live Tail; incidente do passado é Explorer.\n- No mesmo incidente, os dois trabalham em sequência."
                    }
                ],
                "questions": [
                    {
                        "statement": "O time rodou um deploy e quer conferir o comportamento da versão nova vendo os logs chegarem em tempo real. Qual ferramenta abre esse stream ao vivo?",
                        "difficulty": "facil",
                        "explanation": "O Live Tail é o stream contínuo do que está chegando, feito exatamente pra acompanhar deploy. O Explorer consulta o histórico indexado e o remapper é processamento de pipeline.",
                        "options": [
                            {
                                "text": "Live Tail",
                                "isCorrect": true
                            },
                            {
                                "text": "Log Explorer com saved view",
                                "isCorrect": false
                            },
                            {
                                "text": "Um log monitor de matching",
                                "isCorrect": false
                            },
                            {
                                "text": "O service remapper do pipeline",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Um incidente de madrugada precisa ser investigado às 9h: linha do tempo, filtros por status e agregação por serviço. Onde isso acontece?",
                        "difficulty": "facil",
                        "explanation": "Investigação de passado é o papel do Log Explorer, com busca, facets e agregação sobre o histórico indexado. O Live Tail só mostra o que chega agora e o Grok Parser processa, não consulta.",
                        "options": [
                            {
                                "text": "No Log Explorer com busca e facets",
                                "isCorrect": true
                            },
                            {
                                "text": "No Live Tail com o stream pausado",
                                "isCorrect": false
                            },
                            {
                                "text": "No Grok Parser do pipeline",
                                "isCorrect": false
                            },
                            {
                                "text": "No índice com exclusion filter",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Qual afirmação descreve o Live Tail?",
                        "difficulty": "medio",
                        "explanation": "O Live Tail transmite ao vivo o fluxo que chega, sem histórico consultável. Histórico com facets é o Explorer, e pipeline e índice são outras etapas do fluxo de logs.",
                        "options": [
                            {
                                "text": "Stream do que chega agora, sem histórico",
                                "isCorrect": true
                            },
                            {
                                "text": "Histórico consultável com facets e contagens",
                                "isCorrect": false
                            },
                            {
                                "text": "Painel de processamento com Grok e remappers",
                                "isCorrect": false
                            },
                            {
                                "text": "Índice de logs com retenção configurável",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Durante um deploy, o plantonista quer ver apenas os erros do serviço api conforme chegam. O que fazer no Live Tail?",
                        "difficulty": "medio",
                        "explanation": "O Live Tail aceita a mesma query do Explorer, então filtrar por serviço e status isola os erros ao vivo. O and minúsculo não é operador e pausar não filtra nada.",
                        "options": [
                            {
                                "text": "Filtrar com a query service:api status:error",
                                "isCorrect": true
                            },
                            {
                                "text": "Filtrar com a query service:api and status:error",
                                "isCorrect": false
                            },
                            {
                                "text": "Pausar o stream e ler o buffer acumulado",
                                "isCorrect": false
                            },
                            {
                                "text": "Agregar o stream por pattern de mensagem",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Instabilidade de 40 minutos de madrugada, investigada só às 9h com filtros por status e serviço. Qual par ferramenta e recurso é o correto?",
                        "difficulty": "dificil",
                        "explanation": "O evento já passou, então a ferramenta é o Explorer com o intervalo dos 40 minutos e facets de status e serviço. O Live Tail não tem buffer retroativo nem replay do período.",
                        "options": [
                            {
                                "text": "Explorer com intervalo de 40 minutos e facets",
                                "isCorrect": true
                            },
                            {
                                "text": "Live Tail com buffer retroativo de 8 horas",
                                "isCorrect": false
                            },
                            {
                                "text": "Live Tail pausado com replay do período",
                                "isCorrect": false
                            },
                            {
                                "text": "Explorer com o stream do Live Tail embutido",
                                "isCorrect": false
                            }
                        ]
                    }
                ]
            },
            {
                "titulo": "Sintaxe de busca",
                "blocks": [
                    {
                        "type": "text",
                        "value": "# Sintaxe de busca\n\nA busca do Explorer é uma linguagem pequena e poderosa: texto livre, `chave:valor`, operadores e curingas. A prova cobra a query certa pro requisito, e um detalhe como a caixa de uma letra separa a resposta certa da errada."
                    },
                    {
                        "type": "quote",
                        "value": "Quatro formas de buscar: **texto livre** (substring no conteúdo), **facet** (`service:pagamento`), **operadores maiúsculos** (AND, OR, NOT) e **curingas** (`pay-*`). Atributo numérico agregável, a measure, usa prefixo `@` e intervalo com `TO`."
                    },
                    {
                        "type": "text",
                        "value": "## 1. Texto livre: substring no conteúdo\n\nDigite `timeout_gateway` sem chave nenhuma e o Explorer busca a substring no conteúdo dos logs. É o jeito rápido de achar um pedido específico, um identificador, uma frase de erro.\n\nO limite é a precisão: `pagamento` casa qualquer log que contenha a palavra, até comentário alheio. Pra perguntas de atributo (qual serviço, qual status), texto livre é martelo em parafuso: use `chave:valor`."
                    },
                    {
                        "type": "text",
                        "value": "## 2. Facet: chave e valor\n\nQuando o atributo é filtrável (aula 3), a busca vira cirúrgica com a sintaxe `chave:valor`:\n\n```text\nservice:pagamento status:error\n```\n\nDuas condições na mesma query fazem **AND** implícito: só casam os logs que satisfazem as duas. Essa é a query mais comum do dia a dia e provavelmente da prova."
                    },
                    {
                        "type": "text",
                        "value": "## 3. Operadores booleanos: maiúsculos, sempre\n\n`AND`, `OR` e `NOT` precisam estar em **maiúsculas**. Escritos em minúsculas, viram texto comum da busca e a query muda de significado sem avisar: `service:api and status:error` passa a procurar também a palavra \"and\" no conteúdo.\n\n```text\nservice:pagamento AND status:(warning OR error)\nservice:web-ui NOT status:error\n```\n\nOs parênteses agrupam valores de uma mesma chave: `status:(warning OR error)` casa qualquer um dos dois status sem repetir a chave."
                    },
                    {
                        "type": "text",
                        "value": "## 4. Curinga pra prefixo, intervalo pra número\n\nO curinga `*` casa padrões no valor: `service:pay-*` pega pay-api, pay-worker e pay-batch de uma vez. É o caminho pra famílias de serviço com prefixo comum.\n\nAtributos numéricos promovidos a **measures** recebem o prefixo `@` e aceitam comparação e intervalo:\n\n```text\nservice:pay-* status:error\n@duracao_ms:[500 TO 2000]\n@duracao_ms:>5000\n```\n\nO intervalo `[500 TO 2000]` é inclusivo nas duas pontas e é a forma canônica de buscar faixa numérica."
                    },
                    {
                        "type": "text",
                        "value": "## 5. Valores com espaço e caracteres especiais\n\nValor de facet com espaço precisa de escape: barra invertida antes do espaço, como em `env:producao\\ br`. Sem o escape, o espaço divide o valor em dois pedaços e a query não casa o que você espera. Caracteres que a sintaxe usa (dois pontos, parênteses) seguem a mesma regra de escape quando fazem parte do valor."
                    },
                    {
                        "type": "table",
                        "value": "[[\"Forma\",\"Exemplo\",\"O que casa\"],[\"Texto livre\",\"timeout_gateway\",\"substring no conteúdo do log\"],[\"Facet\",\"service:pagamento\",\"valor exato do atributo\"],[\"Curinga\",\"service:pay-*\",\"qualquer valor com o prefixo\"],[\"Measure\",\"@duracao_ms:[500 TO 2000]\",\"faixa numérica do atributo\"],[\"Booleano\",\"service:api NOT status:info\",\"condição negada na mesma query\"]]"
                    },
                    {
                        "type": "quote",
                        "value": "A pegadinha mais batida do domínio: `and` minúsculo. A opção errada escreve `service:api and status:error` contando com a sua pressa; a correta usa `AND` maiúsculo ou nada, porque entre facets o AND é implícito."
                    },
                    {
                        "type": "text",
                        "value": "## 6. Montando a query do requisito\n\nA receita pra traduzir requisito em query, na ordem:\n\n1. Identifique os atributos citados (serviço, status, ambiente, medida numérica).\n2. Escreva cada um como `chave:valor`, curinga quando o enunciado diz \"todos que começam com\".\n3. Ligue com `AND`, `OR` e `NOT` maiúsculos, parênteses pra agrupar.\n4. Negação vem por último: \"menos o healthcheck\" é `NOT service:healthcheck`.\n\nRequisito bem lido é query escrita: a prova raramente pede sintaxe exótica, pede a combinação certa dos quatro blocos desta aula."
                    },
                    {
                        "type": "text",
                        "value": "## 7. Resumo da aula\n\n- Texto livre casa substring; facet casa `chave:valor` exato.\n- AND, OR e NOT maiúsculos; entre facets, AND implícito.\n- Curinga `*` pra prefixo; measures com `@` e intervalo `[a TO b]`.\n- Valor com espaço exige escape com barra invertida."
                    }
                ],
                "questions": [
                    {
                        "statement": "Qual query acha os logs de erro do serviço pagamento?",
                        "difficulty": "facil",
                        "explanation": "A combinação canônica é facet de serviço com facet de status, com AND implícito entre os dois. O and minúsculo não é operador e o NOT inverte o resultado.",
                        "options": [
                            {
                                "text": "service:pagamento status:error",
                                "isCorrect": true
                            },
                            {
                                "text": "service:pagamento and status:error",
                                "isCorrect": false
                            },
                            {
                                "text": "pagamento error",
                                "isCorrect": false
                            },
                            {
                                "text": "service:pagamento NOT status:error",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "O que acontece quando os operadores booleanos são escritos em minúsculas, como and e or?",
                        "difficulty": "facil",
                        "explanation": "Operador em minúscula é lido como texto comum da busca, mudando o resultado em silêncio. Só as versões maiúsculas funcionam como operadores.",
                        "options": [
                            {
                                "text": "São lidos como texto comum da busca",
                                "isCorrect": true
                            },
                            {
                                "text": "Funcionam igual, o caso é ignorado",
                                "isCorrect": false
                            },
                            {
                                "text": "A query roda, mas só a primeira condição",
                                "isCorrect": false
                            },
                            {
                                "text": "A query é recusada com erro de sintaxe",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Os serviços se chamam pay-api, pay-worker e pay-batch. Qual query cobre os três de uma vez?",
                        "difficulty": "medio",
                        "explanation": "O curinga casa padrão no valor do atributo, então service:pay-* traz todos os serviços com o prefixo. As outras formas perdem serviços ou misturam sintaxe.",
                        "options": [
                            {
                                "text": "service:pay-*",
                                "isCorrect": true
                            },
                            {
                                "text": "service:pay-api OR pay-worker",
                                "isCorrect": false
                            },
                            {
                                "text": "service:pay AND service:batch",
                                "isCorrect": false
                            },
                            {
                                "text": "pay*",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "duracao_ms é uma measure. Qual query busca os logs com duração entre 500 e 2000 ms?",
                        "difficulty": "medio",
                        "explanation": "Measures são endereçadas com o prefixo @ e intervalo inclusivo com TO entre colchetes. Sem o @, o atributo não é tratado como measure numérica.",
                        "options": [
                            {
                                "text": "@duracao_ms:[500 TO 2000]",
                                "isCorrect": true
                            },
                            {
                                "text": "duracao_ms:500..2000",
                                "isCorrect": false
                            },
                            {
                                "text": "@duracao_ms:(>=500 <=2000)",
                                "isCorrect": false
                            },
                            {
                                "text": "duracao_ms:[500 TO 2000]",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "A busca status:error está inundada pelas linhas do serviço healthcheck. Qual query mostra os erros sem as linhas dele?",
                        "difficulty": "dificil",
                        "explanation": "A negação certa nega o facet inteiro com NOT service:healthcheck, mantendo o filtro de erro. As outras negam texto solto, invertem a lógica com OR ou pedem só o healthcheck.",
                        "options": [
                            {
                                "text": "status:error NOT service:healthcheck",
                                "isCorrect": true
                            },
                            {
                                "text": "status:error AND NOT healthcheck",
                                "isCorrect": false
                            },
                            {
                                "text": "NOT service:healthcheck OR status:error",
                                "isCorrect": false
                            },
                            {
                                "text": "status:error service:healthcheck",
                                "isCorrect": false
                            }
                        ]
                    }
                ]
            },
            {
                "titulo": "Facets e measures",
                "blocks": [
                    {
                        "type": "text",
                        "value": "# Facets e measures\n\nToda a precisão cirúrgica da busca depende de um trabalho prévio: promover atributos a filtros de primeira classe. Esta aula é sobre facets e measures, o que cada uma é, quando usar e como a facet nasce na interface a partir do próprio log."
                    },
                    {
                        "type": "quote",
                        "value": "A prova cobra a distinção: **facet** filtra por valor de string com contagem; **measure** é o atributo numérico agregável (min, max, avg). A facet nasce na UI, a partir do atributo do log, em segundos."
                    },
                    {
                        "type": "text",
                        "value": "## 1. O que é uma facet\n\nUma **facet** é um atributo promovido a filtro: depois de criada, o atributo aparece no painel de filtros do Explorer com a lista de valores e a contagem de cada um. Clicar num valor aplica a busca `chave:valor` sem digitar nada.\n\nAtributos oficiais como `service`, `status` e `host` já chegam filtráveis. Atributo de negócio, como `forma_pagamento` ou `user.nome`, precisa ser promovido na mão uma única vez."
                    },
                    {
                        "type": "text",
                        "value": "## 2. Criando a facet a partir do log\n\nO caminho é a partir do próprio log. Um log estruturado chega assim:\n\n```json\n{\"timestamp\":\"2026-12-06T10:03:12Z\",\"service\":\"pagamento\",\"status\":\"error\",\"forma_pagamento\":\"pix\",\"duracao_ms\":812}\n```\n\nAbra o log no Explorer, clique no atributo `forma_pagamento` no painel de detalhes e escolha criar a facet (ou a measure, se for o caso). O Datadog passa a indexar aquele caminho de atributo pra busca e ele aparece no painel de filtros.\n\nDetalhe operacional: a indexação da facet nova começa na criação, então logs muito antigos podem não aparecer nas contagens. Pra prova, o que importa é o caminho: atributo do log, clique, facet."
                    },
                    {
                        "type": "text",
                        "value": "## 3. Measures: o número agregável\n\nQuando o atributo é numérico e vale a pena agregar, o caminho é criar uma **measure**. `duracao_ms` é o exemplo perfeito: depois de measure, aceita as agregações **min, max e avg**, habilita o intervalo `@duracao_ms:[500 TO 2000]` da aula passada e permite toplist por valor médio.\n\nNa busca, measures são endereçadas com o prefixo `@`, que é o que diz ao Explorer \"trate isso como número, não como string\"."
                    },
                    {
                        "type": "table",
                        "value": "[[\"Recurso\",\"Tipo de dado\",\"O que entrega\"],[\"Facet\",\"texto (e status)\",\"filtro por valor com contagens\"],[\"Measure\",\"numérico\",\"min, max e avg por grupo\"],[\"As duas juntas\",\"texto com número\",\"filtrar e agregar na mesma vista\"]]"
                    },
                    {
                        "type": "quote",
                        "value": "Se a questão oferece \"filtrar pedidos por forma de pagamento\" (string) contra \"média de duração por serviço\" (número), a resposta é facet contra measure. Trocar os papéis é o distrator favorito da prova."
                    },
                    {
                        "type": "text",
                        "value": "## 4. Standard attributes alimentam as facets\n\nA convenção de **standard attributes** do módulo 3 paga dividendos aqui: pipeline que remapeia `gravidade` pro status e `aplicacao` pro service faz a busca herdar os filtros certos sem promoção manual. Facet de negócio nova é a exceção que o time cria quando aparece pergunta recorrente sobre um atributo próprio."
                    },
                    {
                        "type": "text",
                        "value": "## 5. Resumo da aula\n\n- Facet: atributo promovido a filtro, com valores e contagens no painel.\n- Measure: atributo numérico agregável (min, max, avg), endereçado com `@`.\n- Ambas nascem na UI, a partir do atributo no painel do log.\n- Standard attributes no pipeline reduzem promoção manual."
                    }
                ],
                "questions": [
                    {
                        "statement": "O que é uma facet no Datadog?",
                        "difficulty": "facil",
                        "explanation": "Facet é atributo promovido a filtro: passa a aparecer no painel de filtros com valores e contagens. Parse, métrica gerada e índice são outros conceitos da trilha.",
                        "options": [
                            {
                                "text": "Atributo promovido a filtro com valores e contagens",
                                "isCorrect": true
                            },
                            {
                                "text": "Regra de parse que extrai campos da mensagem do log",
                                "isCorrect": false
                            },
                            {
                                "text": "Métrica gerada de logs por uma query",
                                "isCorrect": false
                            },
                            {
                                "text": "Índice com retenção própria por serviço",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Qual a diferença entre facet e measure?",
                        "difficulty": "facil",
                        "explanation": "Measure é o atributo numérico agregável, com min, max e avg; facet filtra valores. Elas se complementam quando a vista filtra e agrega junto.",
                        "options": [
                            {
                                "text": "Measure é numérica e aceita agregações como avg",
                                "isCorrect": true
                            },
                            {
                                "text": "Measure é uma facet apenas para o atributo service",
                                "isCorrect": false
                            },
                            {
                                "text": "Measure só funciona dentro do Live Tail",
                                "isCorrect": false
                            },
                            {
                                "text": "Measure filtra strings com contagem por valor",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "O time quer filtrar a busca pelo atributo user.nome, que aparece nos logs mas não está no painel de filtros. Qual é o caminho?",
                        "difficulty": "medio",
                        "explanation": "A facet se cria a partir do atributo no painel do log: clique no atributo e promova a facet. Daí em diante ele filtra com valores e contagens.",
                        "options": [
                            {
                                "text": "Criar a facet a partir do atributo no painel do log",
                                "isCorrect": true
                            },
                            {
                                "text": "Reescrever a emissão pra usar o campo service",
                                "isCorrect": false
                            },
                            {
                                "text": "Criar um índice novo que receba só logs de user.nome",
                                "isCorrect": false
                            },
                            {
                                "text": "Buscar user.nome como texto livre sempre",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "duracao_ms é numérico e o time quer ver a média por serviço no Explorer. O que criar?",
                        "difficulty": "medio",
                        "explanation": "Agregação numérica pede measure, que habilita min, max e avg sobre o atributo. Facet de string filtraria valores, sem média.",
                        "options": [
                            {
                                "text": "Uma measure sobre o atributo duracao_ms",
                                "isCorrect": true
                            },
                            {
                                "text": "Uma facet de string sobre duracao_ms",
                                "isCorrect": false
                            },
                            {
                                "text": "Um exclusion filter para durations altas",
                                "isCorrect": false
                            },
                            {
                                "text": "Uma saved view com a coluna duracao_ms",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "O pedido: filtrar por forma de pagamento (pix, boleto, cartao) e ver a média de duracao_ms por serviço. O que criar?",
                        "difficulty": "dificil",
                        "explanation": "A pergunta mistura os dois tipos: forma_pagamento é string que filtra (facet) e duracao_ms é número que agrega (measure). As combinações trocadas ou unificadas perdem uma das metas.",
                        "options": [
                            {
                                "text": "Facet para forma_pagamento e measure para duracao_ms",
                                "isCorrect": true
                            },
                            {
                                "text": "Measure para forma_pagamento e facet para duracao_ms",
                                "isCorrect": false
                            },
                            {
                                "text": "Facets de string para os dois atributos",
                                "isCorrect": false
                            },
                            {
                                "text": "Measures numéricas para os dois atributos",
                                "isCorrect": false
                            }
                        ]
                    }
                ]
            },
            {
                "titulo": "Salvando vistas e o dia a dia",
                "blocks": [
                    {
                        "type": "text",
                        "value": "# Salvando vistas e o dia a dia\n\nConhecer a sintaxe resolve a pergunta; o dia a dia se ganha nos recursos do Explorer que eliminam retrabalho: colunas personalizadas, contexto do log, saved views e exportação. É o núcleo de Explorer functionality no domínio, e a prova cobra pra que serve cada peça."
                    },
                    {
                        "type": "quote",
                        "value": "Quatro recursos com função distinta: **colunas** personalizadas na lista, **contexto** (linhas de antes e depois da mesma origem), **saved views** (query e filtros guardados) e **exportação** do resultado da busca."
                    },
                    {
                        "type": "text",
                        "value": "## 1. A lista e as colunas\n\nA lista do Explorer vem ordenada por **timestamp**, mais recente primeiro, e é personalizável: adicione atributos como colunas (`http.status_code`, `duracao_ms`, `forma_pagamento`) pra triar dezenas de logs sem abrir um por um. Coluna certa na lista é o que separa triagem de minutos de triagem de hora."
                    },
                    {
                        "type": "text",
                        "value": "## 2. O painel do log e o contexto\n\nClique no log e o painel lateral mostra mensagem, atributos e metadados. O recurso que vira questão de prova é o **contexto**: as linhas de antes e depois daquele log, do **mesmo host ou serviço**.\n\nMuitos erros são a segunda linha de uma história que começou duas linhas antes: o warning que antecedeu o erro, a reconexão que falhou primeiro. O contexto entrega essa vizinhança pronta, sem montar query nova."
                    },
                    {
                        "type": "text",
                        "value": "## 3. Saved views: o contexto que espera por você\n\nMontou a vista boa, com query, intervalo, facets selecionadas e colunas? Salve como **saved view** e reentre nela com um clique na próxima vez. Times de plantão vivem de saved views: \"erros do checkout\", \"warnings do serviço X\", prontas pra quando o pager toca.\n\nA saved view é da consulta, não do dado: ela guarda a pergunta, não copia os logs. O log continua no índice, sujeito à retenção da aula seguinte."
                    },
                    {
                        "type": "table",
                        "value": "[[\"Recurso\",\"O que faz\",\"Quando entra\"],[\"Colunas\",\"mostram atributos na lista\",\"triagem sem abrir o log\"],[\"Contexto\",\"linhas de antes e depois\",\"entender o momento do erro\"],[\"Saved view\",\"guarda query e filtros\",\"voltar ao contexto depois\"],[\"Exportar\",\"baixa o resultado da busca\",\"report e auditoria\"]]"
                    },
                    {
                        "type": "quote",
                        "value": "Pegadinha: a saved view não é backup nem índice. Ela não estende retenção nem copia log; só reabre a consulta certa. Quem garante o dado lá atrás é a retenção do índice."
                    },
                    {
                        "type": "text",
                        "value": "## 4. Exportando e compartilhando\n\nO resultado da busca pode ser **exportado**, com download do que a query retornou, pra report, auditoria ou análise fora da ferramenta. E o caminho curto pra entregar contexto ao time é o link da vista: query e intervalo viajam junto, e quem abre cai na mesma tela."
                    },
                    {
                        "type": "text",
                        "value": "## 5. O ciclo do plantonista\n\nO dia a dia que amarra a aula inteira:\n\n1. O pager toca; abre a saved view do serviço.\n2. Tria pela lista, com colunas de status e duração.\n3. Abre o log suspeito e olha o contexto de antes e depois.\n4. Ajusta a query até isolar o problema.\n5. Exporta o resultado pro ticket e compartilha o link da vista.\n\nCada peça desta aula corta um minuto do ciclo; somadas, cortam a madrugada."
                    },
                    {
                        "type": "text",
                        "value": "## 6. Resumo da aula\n\n- Lista ordenada por timestamp com colunas personalizáveis de atributos.\n- Contexto: linhas vizinhas do mesmo host ou serviço.\n- Saved view guarda a consulta (query, filtros, intervalo), não os logs.\n- Exportação baixa o resultado; link da vista compartilha o contexto."
                    }
                ],
                "questions": [
                    {
                        "statement": "O que uma saved view guarda?",
                        "difficulty": "facil",
                        "explanation": "A saved view guarda a consulta: query, filtros, intervalo e apresentação, pronta pra reabrir. Ela não copia logs nem mexe em retenção.",
                        "options": [
                            {
                                "text": "A query, os filtros e o contexto da vista",
                                "isCorrect": true
                            },
                            {
                                "text": "Uma cópia dos logs encontrados na busca",
                                "isCorrect": false
                            },
                            {
                                "text": "A retenção estendida desses logs",
                                "isCorrect": false
                            },
                            {
                                "text": "O índice onde os logs foram parar",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "O que o contexto do log mostra?",
                        "difficulty": "facil",
                        "explanation": "O contexto traz as linhas de antes e depois daquele log, da mesma origem (host ou serviço). É a vizinhança do evento, não o ambiente inteiro nem o trace.",
                        "options": [
                            {
                                "text": "Linhas de antes e depois do mesmo host ou serviço",
                                "isCorrect": true
                            },
                            {
                                "text": "Todos os logs do ambiente inteiro no mesmo minuto",
                                "isCorrect": false
                            },
                            {
                                "text": "A versão editada anterior do mesmo log",
                                "isCorrect": false
                            },
                            {
                                "text": "O trace distribuído da requisição do log",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Na triagem, o time quer ver o http.status_code de cada log sem abrir um por um. Qual recurso do Explorer resolve?",
                        "difficulty": "medio",
                        "explanation": "Colunas personalizadas exibem atributos direto na lista, permitindo triar sem abrir cada log. Measure, exportação e Live Tail não mostram o campo na lista.",
                        "options": [
                            {
                                "text": "Adicionar o atributo como coluna na lista",
                                "isCorrect": true
                            },
                            {
                                "text": "Criar uma measure para http.status_code",
                                "isCorrect": false
                            },
                            {
                                "text": "Exportar a busca e abrir numa planilha",
                                "isCorrect": false
                            },
                            {
                                "text": "Ativar o Live Tail com a query do atributo",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "O report semanal precisa dos erros da semana em arquivo pra anexar no ticket. Qual é o caminho no Explorer?",
                        "difficulty": "medio",
                        "explanation": "A exportação baixa o resultado da busca corrente, que vira anexo de report. Monitor, retenção e Live Tail não produzem arquivo da busca.",
                        "options": [
                            {
                                "text": "Exportar o resultado da busca da semana",
                                "isCorrect": true
                            },
                            {
                                "text": "Copiar a tela do Live Tail em partes",
                                "isCorrect": false
                            },
                            {
                                "text": "Aumentar a retenção do índice por 7 dias",
                                "isCorrect": false
                            },
                            {
                                "text": "Criar um log monitor de matching",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Toda segunda o plantonista redigita a mesma query longa de erros do checkout. Qual recurso elimina o retrabalho e por quê?",
                        "difficulty": "dificil",
                        "explanation": "A saved view guarda query, filtros e intervalo, reabrindo o contexto com um clique. Exclusion filter corta logs da indexação, measure agrega números e facet indexa atributo: nenhum guarda a consulta.",
                        "options": [
                            {
                                "text": "Saved view, porque guarda query e filtros prontos",
                                "isCorrect": true
                            },
                            {
                                "text": "Exclusion filter, porque corta o ruído da busca",
                                "isCorrect": false
                            },
                            {
                                "text": "Measure, porque agrega a query numa métrica",
                                "isCorrect": false
                            },
                            {
                                "text": "Facet, porque indexa o atributo da query",
                                "isCorrect": false
                            }
                        ]
                    }
                ]
            },
            {
                "titulo": "Índices, retenção e exclusion filters",
                "blocks": [
                    {
                        "type": "text",
                        "value": "# Índices, retenção e exclusion filters\n\nBuscar pressupõe armazenar. Os logs que o Explorer encontra vivem em índices com retenção configurável, e o que ninguém vai buscar pode ser cortado na ingestão pelos exclusion filters. É o lado econômico da busca, e a prova adora a diferença entre cortar na ingestão e filtrar na consulta."
                    },
                    {
                        "type": "quote",
                        "value": "Três fatos resolvem as questões: os logs entram em **índices** com **retenção** configurável; os **exclusion filters** do índice descartam na ingestão, antes de indexar (economia de indexação); excluir na ingestão não é a mesma coisa que excluir da busca."
                    },
                    {
                        "type": "text",
                        "value": "## 1. Índices: onde o log indexado mora\n\nDepois de ingerido e processado pelo pipeline, o log cai num **índice**. A conta pode ter vários índices, cada um com filtro próprio (por serviço, por ambiente) e configuração independente de retenção: é o mecanismo pra dar retenção maior pro log de auditoria e menor pro ruído de aplicação.\n\nO Explorer busca o que está nos índices, dentro da retenção de cada um. Log que não caiu em índice nenhum, por corte ou por filtro que não casou, não aparece na busca."
                    },
                    {
                        "type": "text",
                        "value": "## 2. Retenção: por quanto tempo a busca alcança\n\nCada índice tem **retenção configurável** (o padrão de fábrica é 15 dias). Vencida a retenção, o log sai do índice e da busca: nem a query mais certeira o encontra.\n\nRetenção maior custa mais indexação acumulada; a decisão é por classe de log, não por impulso. A pergunta de prova é sempre \"por quanto tempo este log é pesquisável\" e a resposta é sempre \"pela retenção do índice que o recebeu\"."
                    },
                    {
                        "type": "text",
                        "value": "## 3. Exclusion filters: cortar antes de indexar\n\nTodo índice tem **exclusion filters**: regras com query que jogam fora o log batido **na ingestão, antes da indexação**, com opção de descartar tudo ou só uma fração amostrada. O caso canônico: healthcheck e probe gerando milhões de linhas info que ninguém nunca vai buscar.\n\n```text\nservice:healthcheck status:info\n```\n\nA economia é de **indexação**: o volume continua ingerido e processado (conta de ingestão à parte, módulo 6), mas não ocupa índice, não aparece na busca e não pesa nas facets."
                    },
                    {
                        "type": "text",
                        "value": "## 4. Excluir na ingestão contra excluir na busca\n\n- **Excluir na ingestão** (exclusion filter no índice): o log não entra no índice; some da busca, das facets, de tudo; economiza indexação; não tem volta.\n- **Excluir na busca** (filtro na query, tipo `NOT service:healthcheck`): o log está indexado e pago; a query só esconde daquela vista; outra query o encontra amanhã.\n\nA pergunta de prova é sempre \"economia\" contra \"flexibilidade\": economia se corta na ingestão; flexibilidade e recuperação ficam na busca."
                    },
                    {
                        "type": "table",
                        "value": "[[\"Ajuste\",\"Onde age\",\"Efeito\"],[\"Exclusion filter\",\"na ingestão, antes de indexar\",\"economiza indexação; log some da busca\"],[\"Filtro na busca\",\"na consulta, no Explorer\",\"não muda custo; só esconde da vista\"],[\"Retenção do índice\",\"no tempo, após indexar\",\"mais dias, mais custo acumulado\"]]"
                    },
                    {
                        "type": "quote",
                        "value": "Pegadinha: \"cortamos o ruído com NOT na query e a conta não caiu\". Óbvio em retrospecto: filtro de busca não muda o que foi indexado. Pra conta de indexação cair, exclusion filter no índice."
                    },
                    {
                        "type": "text",
                        "value": "## 5. O que o exclusion filter não mata\n\nO corte é na indexação, depois do processamento: o log excluído **ainda passou pelos pipelines** e o volume ainda conta como ingestão. Métricas geradas de logs (assunto do módulo 6) são computadas na ingestão e seguem funcionando mesmo com o log fora do índice.\n\nO que se perde é a busca: log descartado por exclusion filter não é recuperável no Explorer. Por isso a regra corta o que a organização declarou inútil, não o que parece chato hoje."
                    },
                    {
                        "type": "text",
                        "value": "## 6. Resumo da aula\n\n- Logs indexados vivem em índices com filtro e retenção próprios (padrão de 15 dias).\n- Exclusion filter corta na ingestão, antes de indexar: economia de indexação.\n- Filtro na busca só esconde da vista: log continua indexado e pago.\n- Log excluído ainda passou pelos pipelines e conta como ingestão; não volta pra busca."
                    }
                ],
                "questions": [
                    {
                        "statement": "Qual é a função de um exclusion filter num índice de logs?",
                        "difficulty": "facil",
                        "explanation": "O exclusion filter descarta logs na ingestão, antes da indexação, reduzindo o custo de indexação. Filtrar a busca não mexe no índice e retenção é outro ajuste.",
                        "options": [
                            {
                                "text": "Descartar logs na ingestão, antes de indexar",
                                "isCorrect": true
                            },
                            {
                                "text": "Filtrar a busca sem mudar o que foi indexado",
                                "isCorrect": false
                            },
                            {
                                "text": "Estender a retenção dos logs importantes",
                                "isCorrect": false
                            },
                            {
                                "text": "Corrigir o status oficial dos logs ingeridos",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Qual é a diferença entre excluir na ingestão e excluir na busca?",
                        "difficulty": "facil",
                        "explanation": "Na ingestão o log nem entra no índice, economizando indexação e sumindo pra sempre; na busca ele continua indexado e só desaparece daquela vista. São economias e alcances diferentes.",
                        "options": [
                            {
                                "text": "Na ingestão o log não entra no índice; na busca só some da vista",
                                "isCorrect": true
                            },
                            {
                                "text": "Na busca o log é apagado do índice; na ingestão continua lá",
                                "isCorrect": false
                            },
                            {
                                "text": "São a mesma operação com nomes diferentes na interface",
                                "isCorrect": false
                            },
                            {
                                "text": "Na ingestão o log volta a ser buscável quando a retenção vencer",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Até quando um log permanece pesquisável no Explorer?",
                        "difficulty": "medio",
                        "explanation": "A busca alcança o log enquanto ele estiver dentro da retenção do índice que o recebeu. Vencida a retenção, ele sai do índice e da busca.",
                        "options": [
                            {
                                "text": "Pela retenção do índice em que foi indexado",
                                "isCorrect": true
                            },
                            {
                                "text": "Para sempre, todo log fica arquivado",
                                "isCorrect": false
                            },
                            {
                                "text": "Pela janela aberta do Live Tail",
                                "isCorrect": false
                            },
                            {
                                "text": "Pelo período fixo e igual de todos os índices",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Um log foi descartado pelo exclusion filter do índice. O que é verdade sobre ele?",
                        "difficulty": "medio",
                        "explanation": "O corte acontece na indexação, depois do processamento: o log passou pelos pipelines, conta como ingestão, mas não fica pesquisável. Não há retorno automático ao índice.",
                        "options": [
                            {
                                "text": "Não fica pesquisável, mas passou pelos pipelines",
                                "isCorrect": true
                            },
                            {
                                "text": "Fica pesquisável com atraso de um dia",
                                "isCorrect": false
                            },
                            {
                                "text": "É cortado antes de passar por qualquer processamento",
                                "isCorrect": false
                            },
                            {
                                "text": "Volta ao índice no fim da retenção",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "O serviço healthcheck gera 90% do volume, tudo info e inútil pra busca. A meta é reduzir o custo de indexação sem perder os erros. O que fazer?",
                        "difficulty": "dificil",
                        "explanation": "Exclusion filter com a query do healthcheck info corta exatamente esse fluxo antes de indexar, preservando os erros. Filtro de busca não reduz custo e Grok Parser reescreve mensagem, não volume indexado.",
                        "options": [
                            {
                                "text": "Exclusion filter com query service:healthcheck status:info",
                                "isCorrect": true
                            },
                            {
                                "text": "Filtrar o healthcheck de fora de cada busca do Explorer",
                                "isCorrect": false
                            },
                            {
                                "text": "Reduzir a retenção do índice dele para três dias",
                                "isCorrect": false
                            },
                            {
                                "text": "Criar um Grok Parser que apague a mensagem do healthcheck",
                                "isCorrect": false
                            }
                        ]
                    }
                ]
            }
        ]
    },
    {
        "titulo": "Módulo 5 - Análise com logs",
        "aulas": [
            {
                "titulo": "Filtrar e excluir na análise",
                "blocks": [
                    {
                        "type": "text",
                        "value": "# Filtrar e excluir na análise\n\nChegamos ao coração da prova: o domínio Log Analysis. A análise começa com uma pergunta operacional e termina numa consulta que isola o problema. Esta aula firma o gesto de filtrar e excluir durante a análise, o formato de funil que uma boa investigação segue e a fronteira entre excluir da vista e excluir da ingestão, tema do módulo 4 que volta com força aqui."
                    },
                    {
                        "type": "quote",
                        "value": "A prova cobra o funil e a fronteira: **filtrar com facets estreita a vista**, **NOT exclui linhas da query** e nenhum dos dois mexe no que foi ingerido. Quem corta da conta de indexação é o exclusion filter, na ingestão."
                    },
                    {
                        "type": "text",
                        "value": "## 1. A análise começa com uma pergunta\n\nNinguém abre o Explorer pra \"ver logs\". Abre-se pra responder: quais erros derrubaram o checkout na última hora? O que o pagamento registrou às 10h07? Qual versão começou a falhar depois do deploy? A pergunta bem formulada já contém a query: os substantivos viram facets, os valores viram condições e o verbo define a janela de tempo.\n\nA análise é o inverso da coleta: lá o fluxo é origem, pipeline, índice; aqui é pergunta, consulta, resposta. E a qualidade da resposta depende dos módulos anteriores: sem service remappado não há facet de serviço, e sem status remappado não há busca por erro."
                    },
                    {
                        "type": "text",
                        "value": "## 2. Estreitando com facets\n\nA ferramenta principal do estreitamento é a query com facets do módulo 4. A consulta mais comum da análise combina origem e severidade:"
                    },
                    {
                        "type": "code",
                        "value": "```text\nservice:checkout status:error\n```"
                    },
                    {
                        "type": "text",
                        "value": "Dois filtros, AND implícito: só os erros do checkout. A partir dela, o estreitamento continua por camadas:\n\n1. **Tempo**: a janela do sintoma, não o dia inteiro.\n2. **Origem**: service e host, com curinga pra famílias (`service:pay-*`).\n3. **Severidade**: status e, se precisar, atributo de negócio.\n4. **Número**: measure com faixa (`@duracao_ms:>5000`) quando o sintoma é numérico.\n\nCada camada corta uma ordem de grandeza do volume. A query final estreita milhões de linhas pra dezenas, e cada filtro que entra tem um porquê: o da pergunta original."
                    },
                    {
                        "type": "text",
                        "value": "## 3. A exclusão temporária com NOT\n\nFiltrar estreita pelo que entra; excluir estreita pelo que sai. Na análise, a exclusão é o `NOT` da sintaxe de busca, aplicado na query corrente:"
                    },
                    {
                        "type": "code",
                        "value": "```text\nstatus:error NOT service:healthcheck NOT env:staging\n```"
                    },
                    {
                        "type": "text",
                        "value": "A exclusão com NOT é **temporária e local**: vale pra esta consulta, nesta tela, neste momento. O log excluído continua indexado, pagável e encontrável por qualquer outra query. É o que você quer durante a análise: tirar o ruído da vista sem tomar decisão permanente sobre o dado.\n\nO sinal de que a exclusão deveria virar regra é quando a mesma cláusula NOT aparece em toda consulta do time, semana após semana. Aí o ruído é crônico, e o lugar dele é a ingestão, não a análise."
                    },
                    {
                        "type": "text",
                        "value": "## 4. Excluir na análise contra excluir na ingestão\n\nA fronteira que a prova mais cobra no domínio. Revisando o módulo 4 com o vocabulário da análise:\n\n- **Excluir na análise** (`NOT` na query): o log está ingerido e indexado; a exclusão esconde as linhas desta vista apenas. Reversível, sem impacto no índice, sem perda de dado.\n- **Excluir na ingestão** (exclusion filter no índice): o log é descartado antes de indexar; some da busca, das facets e das agregações, economiza indexação e não volta.\n\nA decisão entre as duas é a pergunta \"economia ou flexibilidade\": economia se corta na ingestão; flexibilidade e recuperação ficam na busca. Excluir da vista o que ainda pode ser investigado amanhã é apressado; indexar ruído crônico é caro."
                    },
                    {
                        "type": "table",
                        "value": "[[\"Ajuste\",\"Onde age\",\"O que acontece com o log\"],[\"NOT na query\",\"na consulta corrente\",\"segue indexado; some só desta vista\"],[\"Exclusion filter\",\"na ingestão, antes do índice\",\"não indexa; some da busca pra sempre\"],[\"Retenção do índice\",\"no tempo, após indexar\",\"pesquisável até vencer o prazo\"]]"
                    },
                    {
                        "type": "quote",
                        "value": "Pegadinha recorrente: \"o time cortou o ruído com NOT e a conta não caiu\". Óbvio em retrospecto: filtro de análise não muda indexação. A conta cai com exclusion filter, no índice."
                    },
                    {
                        "type": "text",
                        "value": "## 5. O funil da investigação\n\nA estratégia que a prova descreve como boa análise é um **funil**: começa largo e termina estreito, e cada etapa justifica a seguinte.\n\n1. **Largo**: o sintoma num intervalo generoso, `status:error` nos últimos 60 minutos.\n2. **Origem**: facets de service e host; onde o erro se concentra?\n3. **Exclusão**: NOT no ruído conhecido (healthcheck, staging, probe).\n4. **Confirmação**: texto livre ou measure pra fechar o caso (`timeout_gateway`, `@duracao_ms:>5000`).\n5. **Priorização**: as agregações da próxima aula pra achar o padrão dominante.\n\nO erro clássico é começar estreito: buscar a mensagem que você acha que aconteceu e encontrar só ela. O funil começa largo justamente pra deixar o dado contrariar a hipótese."
                    },
                    {
                        "type": "text",
                        "value": "## 6. Resumo da aula\n\n- A análise nasce da pergunta; os substantivos viram facets.\n- Estreitar por camadas: tempo, origem, severidade, número.\n- NOT exclui da vista, temporário e local; o log segue indexado.\n- Exclusion filter corta na ingestão, econômico e sem volta.\n- O funil: largo, origem, exclusão, confirmação, agregação."
                    }
                ],
                "questions": [
                    {
                        "statement": "Durante uma análise no Log Explorer, o time aplicou NOT service:healthcheck na query para sumir com o ruído. O que é verdade sobre os logs excluídos?",
                        "difficulty": "facil",
                        "explanation": "O NOT atua na consulta corrente: as linhas somem desta vista, mas seguem indexadas e pagas, encontráveis por outra query. Só o exclusion filter descarta na ingestão e reduz indexação.",
                        "options": [
                            {
                                "text": "Seguem indexados e pagos; só some desta busca",
                                "isCorrect": true
                            },
                            {
                                "text": "São apagados do índice e deixam de gerar custo",
                                "isCorrect": false
                            },
                            {
                                "text": "Têm a retenção do índice zerada na hora",
                                "isCorrect": false
                            },
                            {
                                "text": "Passam a ser amostrados pelo exclusion filter",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Qual query estreita a análise pros erros do serviço checkout?",
                        "difficulty": "facil",
                        "explanation": "A combinação canônica é facet de serviço com facet de status, com AND implícito entre os dois. O NOT inverteria o resultado e o OR deixaria passar logs de outros serviços.",
                        "options": [
                            {
                                "text": "service:checkout status:error",
                                "isCorrect": true
                            },
                            {
                                "text": "service:checkout AND NOT status:error",
                                "isCorrect": false
                            },
                            {
                                "text": "checkout OR error",
                                "isCorrect": false
                            },
                            {
                                "text": "status:error NOT checkout",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "A análise de erros de hoje está poluída pelas linhas do ambiente de staging. Qual ação remove essas linhas apenas desta vista?",
                        "difficulty": "medio",
                        "explanation": "A exclusão temporária na análise é o NOT na própria query, que esconde as linhas desta consulta sem mexer no índice. Exclusion filter descartaria na ingestão e mexeria em todos.",
                        "options": [
                            {
                                "text": "Excluir com NOT env:staging na própria query",
                                "isCorrect": true
                            },
                            {
                                "text": "Criar um exclusion filter no índice de staging",
                                "isCorrect": false
                            },
                            {
                                "text": "Reduzir a retenção do índice pra um dia",
                                "isCorrect": false
                            },
                            {
                                "text": "Amostrar o serviço com uma fração menor",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Qual descreve a estratégia de funil na análise de logs?",
                        "difficulty": "medio",
                        "explanation": "O funil parte da query larga, estreita com facets de origem e severidade e exclui o ruído até isolar a causa. Abrir linha por linha não escala e texto livre é o oposto de estreitar.",
                        "options": [
                            {
                                "text": "Partir largo, estreitar com facets e excluir o ruído",
                                "isCorrect": true
                            },
                            {
                                "text": "Abrir cada log da lista um por um até achar o certo",
                                "isCorrect": false
                            },
                            {
                                "text": "Buscar texto livre com a palavra erro em tudo",
                                "isCorrect": false
                            },
                            {
                                "text": "Gerar métrica de erro primeiro e ler depois",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "O diretor quer cortar o custo de indexação do healthcheck e o plantonista quer o mesmo ruído fora das análises diárias. Qual combinação atende os dois?",
                        "difficulty": "dificil",
                        "explanation": "São duas camadas diferentes: custo de indexação se corta com exclusion filter no índice, e o ruído da vista diária sai com NOT na busca. Inverter os papéis deixa a conta alta ou joga fora dado que ainda interessa.",
                        "options": [
                            {
                                "text": "Exclusion filter no índice para o custo e NOT na busca",
                                "isCorrect": true
                            },
                            {
                                "text": "NOT na busca para a economia e exclusion filter no dia a dia",
                                "isCorrect": false
                            },
                            {
                                "text": "Reduzir a retenção do índice nos dois casos",
                                "isCorrect": false
                            },
                            {
                                "text": "Criar saved views com o healthcheck já fora",
                                "isCorrect": false
                            }
                        ]
                    }
                ]
            },
            {
                "titulo": "Agregações: patterns e group by",
                "blocks": [
                    {
                        "type": "text",
                        "value": "# Agregações: patterns e group by\n\nLer linha por linha não escala. Um serviço médio gera milhões de logs por dia, e a pergunta da análise raramente é sobre uma linha: é sobre o conjunto. As agregações do Explorer respondem perguntas de conjunto, e esta aula cobre as três que a prova cobra: patterns, top values com group by e measures agregadas."
                    },
                    {
                        "type": "quote",
                        "value": "Três agregações resolvem a prova: **patterns** agrupa linhas semelhantes por template e acha o erro dominante; **top values** conta por valor de atributo; **measure** agrega número (avg, min, max) por grupo. E a janela de tempo define o recorte de todas."
                    },
                    {
                        "type": "text",
                        "value": "## 1. Da lista pro agregado\n\nA lista do Explorer mostra o evento individual; a agregação mostra a forma do conjunto. Quando o volume é alto, a lista responde \"quais foram as 100 primeiras linhas\" e a agregação responde \"o que está acontecendo no geral\". A análise séria alterna entre as duas: o agregado aponta o caminho, a linha confirma o caso.\n\nO Explorer troca de lente num seletor único: lista, patterns, timeseries, top list e table, todas sobre a mesma query e a mesma janela. A query continua sendo a da aula passada; o que muda é o jeito de olhar."
                    },
                    {
                        "type": "text",
                        "value": "## 2. Patterns: o template que acha o erro dominante\n\n**Patterns** agrupa logs semelhantes num único padrão: a mensagem vira template, as partes variáveis (ids, nomes, números) viram marcadores, e cada padrão mostra sua contagem. Milhões de linhas viram dezenas de padrões ordenados por volume."
                    },
                    {
                        "type": "code",
                        "value": "```text\nPedido * recusado pelo banco        812.443 linhas\nTimeout ao conectar no gateway *    404.211 linhas\nUsuario * nao autenticado            12.007 linhas\n```"
                    },
                    {
                        "type": "text",
                        "value": "O uso canônico é o incidente: um erro que explodiu costuma ser um único template dominando a distribuição. Achar o **erro dominante** com patterns direciona a investigação na hora certa: os 812 mil logs de \"Pedido recusado\" importam mais que as 12 mil linhas esparsas. Clicar no padrão desce pros logs individuais daquele grupo, com a query já filtrada."
                    },
                    {
                        "type": "text",
                        "value": "## 3. Group by e top values: contar por atributo\n\nO **group by** agrega a contagem de logs por valor de um atributo. Pergunta \"onde está o erro\", resposta em ranking: os **top values** da facet service mostram quais serviços mais aparecem no resultado da query.\n\n1. Query base: `status:error` na janela do incidente.\n2. Group by service: ranking de serviços por contagem de erro.\n3. Group by host: o erro é de uma máquina ou de todas?\n4. Group by atributo de negócio: qual forma de pagamento falha mais?\n\nA contagem por grupo transforma a lista intransponível numa distribuição legível, e o grupo do topo é o próximo passo do funil."
                    },
                    {
                        "type": "text",
                        "value": "## 4. Measures agregadas: o número por grupo\n\nQuando o atributo é uma measure (aula 3 do módulo 4), o group by sai da contagem e entra na estatística: **avg, min e max** de `@duracao_ms` por service responde qual serviço está lento, e não qual está ruidoso.\n\n- Contagem: quantos logs por grupo (facet).\n- Média, mínimo, máximo: como está o número por grupo (measure).\n- A mesma vista combina as duas: filtra por facet, agrega por measure.\n\nÉ a diferença entre \"o checkout gera mais erros\" e \"o checkout tem a pior duração média\": a segunda frase é a que prioriza corretamente."
                    },
                    {
                        "type": "text",
                        "value": "## 5. A janela de tempo define a agregação\n\nToda agregação é calculada sobre a janela corrente do Explorer, e a janela muda a resposta. O padrão dominante das últimas 24 horas pode ser o ruído crônico de sempre; o das últimas 15 minutos é o incidente de agora. Na análise de um sintoma pontual (o pico das 10h07), a janela é o intervalo do sintoma; na análise de tendência, a janela é longa e a comparação é entre períodos.\n\nRegra prática: janela curta pra incidente, janela longa pra comportamento. E antes de acreditar num ranking, confira a janela: top values da última hora contra top values da semana raramente concordam."
                    },
                    {
                        "type": "table",
                        "value": "[[\"Pergunta da análise\",\"Agregação\",\"Exemplo\"],[\"Qual erro domina o volume?\",\"patterns\",\"template com 812 mil linhas\"],[\"Onde o erro se concentra?\",\"top values por facet\",\"service com mais status:error\"],[\"Como está o número por grupo?\",\"measure agregada\",\"avg de @duracao_ms por service\"],[\"Desde quando isso acontece?\",\"janela de tempo\",\"janela curta contra janela longa\"]]"
                    },
                    {
                        "type": "quote",
                        "value": "Pegadinha: a questão que pede \"o erro mais frequente\" quer patterns, e a que pede \"qual serviço mais erra\" quer top values por service. Template de mensagem contra valor de atributo: a prova troca um pelo outro no distrator."
                    },
                    {
                        "type": "text",
                        "value": "## 6. Resumo da aula\n\n- Patterns: mensagem em template, contagem por padrão, o caminho do erro dominante.\n- Top values com group by: contagem por valor de atributo, o ranking que prioriza.\n- Measure agregada: avg, min e max de número por grupo.\n- A janela de tempo define o recorte; curta pra incidente, longa pra tendência.\n- Lista confirma o caso; agregado mostra a forma do conjunto."
                    }
                ],
                "questions": [
                    {
                        "statement": "Um incidente gerou milhões de linhas de erro com mensagens parecidas. Qual visualização agrupa linhas semelhantes por template e revela o erro dominante?",
                        "difficulty": "facil",
                        "explanation": "Patterns agrupa logs semelhantes num template com a contagem de cada padrão, expondo qual erro domina o volume. Timeseries mostra evolução e top list mostra valores de atributo.",
                        "options": [
                            {
                                "text": "Patterns",
                                "isCorrect": true
                            },
                            {
                                "text": "Timeseries",
                                "isCorrect": false
                            },
                            {
                                "text": "Top List",
                                "isCorrect": false
                            },
                            {
                                "text": "Table",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "O time quer saber quais serviços concentram os logs de erro da última hora. Qual agregação responde?",
                        "difficulty": "facil",
                        "explanation": "A contagem por grupo de service é um group by com top values, que entrega o ranking de serviços. Patterns responderia por template de mensagem, não por serviço.",
                        "options": [
                            {
                                "text": "Group by service com a contagem de logs",
                                "isCorrect": true
                            },
                            {
                                "text": "Patterns de todos os erros da última hora",
                                "isCorrect": false
                            },
                            {
                                "text": "Timeseries da contagem sem agrupar",
                                "isCorrect": false
                            },
                            {
                                "text": "Busca em texto livre pela palavra erro",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Qual configuração devolve a média de duração dos logs por serviço?",
                        "difficulty": "medio",
                        "explanation": "Agregação numérica pede a measure com avg, agrupada por service. Contagem por grupo conta linhas e não calcula média de valor nenhum.",
                        "options": [
                            {
                                "text": "Medida avg de @duracao_ms agrupada por service",
                                "isCorrect": true
                            },
                            {
                                "text": "Timeseries com a contagem por grupo de service",
                                "isCorrect": false
                            },
                            {
                                "text": "Top values do atributo service com contagem",
                                "isCorrect": false
                            },
                            {
                                "text": "Patterns das mensagens de duração dos logs",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Qual a diferença entre patterns e top values?",
                        "difficulty": "medio",
                        "explanation": "Patterns agrupa linhas pelo template da mensagem; top values conta por valor de um atributo escolhido. A prova troca um pelo outro quando o enunciado diz erro frequente contra serviço que mais erra.",
                        "options": [
                            {
                                "text": "Patterns agrupa linhas por template; top values por atributo",
                                "isCorrect": true
                            },
                            {
                                "text": "Patterns agrupa por valor de atributo; top values por template",
                                "isCorrect": false
                            },
                            {
                                "text": "Patterns só funciona com erros e top values com infos",
                                "isCorrect": false
                            },
                            {
                                "text": "São a mesma vista com nomes diferentes na interface",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Cenário: 300 mil linhas de erro na última hora e o chefe quer a causa dominante e em que momento ela explodiu. Qual caminho da análise?",
                        "difficulty": "dificil",
                        "explanation": "Patterns comprime as 300 mil linhas em templates e o padrão do topo é a causa dominante; abrir o padrão e afinar a janela mostra quando explodiu. Ler linha a linha não escala e exportar tira a investigação da ferramenta.",
                        "options": [
                            {
                                "text": "Patterns, abrir o padrão do topo e afinar a janela",
                                "isCorrect": true
                            },
                            {
                                "text": "Exportar as 300 mil linhas e analisar fora do Datadog",
                                "isCorrect": false
                            },
                            {
                                "text": "Ler a lista em ordem de timestamp até achar diferente",
                                "isCorrect": false
                            },
                            {
                                "text": "Group by host e abrir o host com maior contagem",
                                "isCorrect": false
                            }
                        ]
                    }
                ]
            },
            {
                "titulo": "Visualizando logs",
                "blocks": [
                    {
                        "type": "text",
                        "value": "# Visualizando logs\n\nA análise vive no Explorer, mas o resultado dela precisa de uma casa permanente: o dashboard. O Datadog traz a consulta de logs como widgets de dashboard, da contagem no tempo ao stream de linhas, e a prova cobra saber qual widget responde qual pergunta."
                    },
                    {
                        "type": "quote",
                        "value": "Quatro widgets cobrados: **timeseries** (contagem ou medida ao longo do tempo), **top list** (ranking por atributo), **table** (agregação com medidas em colunas) e **log stream** (as linhas individuais filtradas). A escolha nasce da pergunta: evolução, ranking, distribuição ou caso concreto."
                    },
                    {
                        "type": "text",
                        "value": "## 1. Do Explorer pro dashboard\n\nA análise no Explorer é descartável por natureza: query, resposta, próxima. Quando a pergunta volta toda semana (erros do checkout, latência do pagamento), ela merece virar widget: a consulta sai do Explorer e ganha lugar fixo num dashboard, atualizando sozinha.\n\nO dashboard é o estado permanente do que o time monitora; o Explorer é o laboratório onde a análise acontece. A fronteira entre os dois é a cadência da pergunta: recorrente vira widget, pontual fica no Explorer."
                    },
                    {
                        "type": "text",
                        "value": "## 2. Timeseries: a evolução da query\n\nO widget de **timeseries** plota ao longo do tempo o que a query de logs retorna: a contagem de eventos por grupo. Um grupo por query, ou um grupo por valor do group by."
                    },
                    {
                        "type": "code",
                        "value": "```text\nservice:checkout status:error     # serie dos erros do checkout\nservice:pagamento status:error    # serie comparada na mesma tela\n```"
                    },
                    {
                        "type": "text",
                        "value": "É o widget do \"quando\": quando os erros começaram, se o deploy mudou o patamar, se o pico passou. Um pico às 10h07 num timeseries é o ponto de partida de metade das investigações, e a partir dele o funil da aula 1 começa a estreitar."
                    },
                    {
                        "type": "text",
                        "value": "## 3. Top List: o ranking do atributo\n\nA **top list** mostra os valores mais frequentes de um atributo (ou as maiores medidas agregadas) dentro da query e da janela: os dez serviços com mais erros, os hosts que mais logam, os endpoints que mais falham. É o widget do \"onde\": o topo do ranking é o próximo passo do funil, a um clique."
                    },
                    {
                        "type": "text",
                        "value": "## 4. Table: a agregação com medidas\n\nA **table** apresenta agregações em linhas e colunas: group por uma dimensão com medidas nas colunas (contagem, avg de duração, max de latência). É o widget da distribuição: uma tabela de erro médio por serviço e por versão mostra o problema e o contexto na mesma tela. Se a pergunta tem duas dimensões (\"por serviço e por versão\"), a table é a resposta."
                    },
                    {
                        "type": "text",
                        "value": "## 5. Log Stream: as linhas dentro do dashboard\n\nO widget de **log stream** traz o comportamento do Explorer pro dashboard: as linhas individuais que casam a query do widget, atualizando conforme chegam, com pausa pra leitura. É o único dos quatro que mostra o log concreto, com mensagem e atributos.\n\nÉ o widget do \"caso\": depois do timeseries apontar o pico e do top list apontar o serviço, o stream mostra a linha do erro em questão. Os widgets agregados dizem que existe um problema; o stream deixa olhar o problema de frente."
                    },
                    {
                        "type": "table",
                        "value": "[[\"Pergunta\",\"Widget\",\"O que mostra\"],[\"Quando os erros subiram?\",\"timeseries\",\"série da contagem no tempo\"],[\"Onde se concentram?\",\"top list\",\"ranking de valores do atributo\"],[\"Como se distribui em duas dimensões?\",\"table\",\"agregação com medidas em colunas\"],[\"Qual é a linha concreta?\",\"log stream\",\"logs individuais da query, ao vivo\"]]"
                    },
                    {
                        "type": "quote",
                        "value": "A pegadinha do domínio: o enunciado pede \"as mensagens de erro em tempo real no dashboard\" e oferece timeseries. Contagem agregada não é linha individual; de linhas, o widget é o log stream."
                    },
                    {
                        "type": "text",
                        "value": "## 6. Linhas contra agregado\n\nA escolha por trás dos widgets é a mesma da aula de agregações: olhar a linha ou olhar o conjunto. O agregado (timeseries, top list, table) enxerga forma, volume e tendência; escala com milhões de linhas, mas esconde o caso individual. A linha (log stream) enxerga o caso concreto com todo o contexto; não escala, mas responde o porquê.\n\nO dashboard maduro empilha os dois: agregados pra detectar e priorizar, um log stream pra confirmar. E o mesmo princípio vale dentro do Explorer, alternando lista e agregações."
                    },
                    {
                        "type": "text",
                        "value": "## 7. Resumo da aula\n\n- Timeseries: contagem ou medida por query ao longo do tempo.\n- Top list: ranking de valores do atributo, o widget do onde.\n- Table: agregação com medidas em colunas, pra duas dimensões.\n- Log stream: linhas individuais da query, ao vivo no dashboard.\n- Agregado detecta e prioriza; linha confirma e explica."
                    }
                ],
                "questions": [
                    {
                        "statement": "Qual widget de dashboard mostra a contagem de logs que casam uma query ao longo do tempo?",
                        "difficulty": "facil",
                        "explanation": "O timeseries plota a contagem da query no eixo do tempo, com um grupo por query ou por valor do group by. Log stream mostra linhas e top list mostra ranking.",
                        "options": [
                            {
                                "text": "Timeseries",
                                "isCorrect": true
                            },
                            {
                                "text": "Top List",
                                "isCorrect": false
                            },
                            {
                                "text": "Log Stream",
                                "isCorrect": false
                            },
                            {
                                "text": "Table",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "O que o widget de log stream exibe no dashboard?",
                        "difficulty": "facil",
                        "explanation": "O log stream mostra as linhas individuais de logs que casam a query do widget, atualizando conforme chegam. Os outros widgets trabalham com valores agregados ou rankings.",
                        "options": [
                            {
                                "text": "As linhas de logs que casam a query do widget",
                                "isCorrect": true
                            },
                            {
                                "text": "A média de uma measure qualquer por serviço",
                                "isCorrect": false
                            },
                            {
                                "text": "A contagem agregada da query por intervalo",
                                "isCorrect": false
                            },
                            {
                                "text": "O ranking de valores de um atributo",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "O relatório semanal precisa dos dez serviços com mais erros. Qual widget entrega esse ranking?",
                        "difficulty": "medio",
                        "explanation": "A top list ranqueia os valores do atributo pela contagem dentro da query, exatamente o topo dos serviços com erro. Timeseries mostra evolução e log stream mostra linhas.",
                        "options": [
                            {
                                "text": "Top List com a query de erro agrupada por service",
                                "isCorrect": true
                            },
                            {
                                "text": "Log Stream pausado com a query de erro da semana",
                                "isCorrect": false
                            },
                            {
                                "text": "Timeseries com a contagem por status de erro",
                                "isCorrect": false
                            },
                            {
                                "text": "Table com a mensagem completa de cada erro",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Qual a diferença entre olhar linhas e olhar agregado?",
                        "difficulty": "medio",
                        "explanation": "Linhas entregam o caso concreto e o porquê; o agregado entrega volume, forma e tendência do conjunto. A análise madura usa os dois em sequência, do agregado pra linha.",
                        "options": [
                            {
                                "text": "Linhas mostram o caso; agregado mostra volume e padrão",
                                "isCorrect": true
                            },
                            {
                                "text": "Agregado acha o caso único e linha mostra a tendência",
                                "isCorrect": false
                            },
                            {
                                "text": "Linhas servem pra alerta e agregado pra arquivar",
                                "isCorrect": false
                            },
                            {
                                "text": "São intercambiáveis, diferença só estética",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Cenário: o dashboard do incidente precisa da evolução dos erros por hora, do ranking dos serviços afetados e das linhas do serviço pior. Qual combinação de widgets?",
                        "difficulty": "dificil",
                        "explanation": "Evolução no tempo é timeseries, ranking por serviço é top list e o caso concreto é log stream filtrado no pior serviço. A table entraria se a pergunta tivesse duas dimensões de agregação.",
                        "options": [
                            {
                                "text": "Timeseries, Top List e Log Stream",
                                "isCorrect": true
                            },
                            {
                                "text": "Log Stream, Table e Timeseries",
                                "isCorrect": false
                            },
                            {
                                "text": "Table, Timeseries e Log Stream",
                                "isCorrect": false
                            },
                            {
                                "text": "Somente Log Stream com filtro total",
                                "isCorrect": false
                            }
                        ]
                    }
                ]
            },
            {
                "titulo": "Correlação com métricas e traces",
                "blocks": [
                    {
                        "type": "text",
                        "value": "# Correlação com métricas e traces\n\nO log raramente conta a história sozinho: o sintoma aparece na métrica, o caminho aparece no trace e o porquê aparece no log. A correlação é a arte de saltar entre os três sem perder o contexto, e o Datadog amarra os pilares pela tag comum. É o tópico da prova que mais parece intuição e mais depende de configuração certa."
                    },
                    {
                        "type": "quote",
                        "value": "A cola dos três pilares é a **tag service** (com env e host de apoio). Do gráfico de métrica pula-se pros logs do momento; do trace lento, pros logs da span; e os **context links** do dashboard encadeiam os saltos. Sem tag comum, não há salto de graça."
                    },
                    {
                        "type": "text",
                        "value": "## 1. A tag que amarra os três\n\nLogs, métricas e traces só se correlacionam quando carregam a mesma identidade. A tag **service** é a chave primária dessa correlação: o log do pagamento, a métrica do pagamento e o trace do pagamento têm a mesma tag, e a interface usa isso pra oferecer o salto. As tags de apoio (env, host, versão) refinam o salto pra não cruzar ambientes.\n\nIsso é decisão de coleta, não de análise: o service remapper do módulo 3 e as tags do Agent e do APM definidos iguais desde o início fazem a correlação funcionar de graça. Tag divergente entre pilares é a causa silenciosa de correlação quebrada."
                    },
                    {
                        "type": "text",
                        "value": "## 2. Da métrica pro log: explicar o pico\n\nO fluxo clássico da investigação: o gráfico de latência mostra um pico às 10h07. A pergunta vira \"o que o sistema registrou às 10h07\", e a resposta está nos logs do mesmo serviço, na mesma janela. O salto na prática leva as tags do gráfico (service, env) e o intervalo do pico pro Log Explorer:"
                    },
                    {
                        "type": "code",
                        "value": "```text\nservice:pagamento env:producao\n# janela: 10h05 as 10h10, o intervalo do pico\n```"
                    },
                    {
                        "type": "text",
                        "value": "A correlação reversa também vale: o timeseries de contagem de erros num dashboard de logs é, ele próprio, um recorte derivado dos logs, e o clique no ponto leva às linhas daquele momento. Métrica diz quanto e quando; log diz o quê e por quê; a tag comum é a ponte."
                    },
                    {
                        "type": "text",
                        "value": "## 3. Do trace pro log: os logs da span\n\nCom o APM ativo, a biblioteca de tracing injeta o identificador da requisição (o **trace_id**) nos logs da aplicação. Na visualização do trace, a span lenta do pagamento oferece os logs correlacionados: as linhas emitidas por aquela requisição, sem montar query nenhuma.\n\nÉ o fechamento do ciclo: a métrica acordou alguém, o trace apontou a span demorada, e o log da span mostra o porquê (timeout no gateway, retry em loop, conexão recusada). A prova descreve exatamente essa sequência; o que habilita o último salto é o trace_id viajando no log."
                    },
                    {
                        "type": "text",
                        "value": "## 4. Linked views: o salto mora no dashboard\n\nNos dashboards, um widget pode ter **context links**: links de contexto que levam o clique num grupo do gráfico aciona, como o Log Explorer com a query pronta, outro dashboard ou um monitor. É a forma de deixar a correlação instalada: quem olhar o pico de erros do checkout cai direto nos logs do checkout daquele período, sem redigitar nada."
                    },
                    {
                        "type": "table",
                        "value": "[[\"Pergunta\",\"Salto\",\"O que carrega\"],[\"Métrica com pico, e os logs?\",\"do gráfico pro Log Explorer\",\"tags comuns e o intervalo\"],[\"Span lenta, e o porquê?\",\"do trace pros logs da requisição\",\"trace_id injetado no log\"],[\"Ranking aponta o serviço, e agora?\",\"linked view do widget\",\"query pronta do grupo clicado\"]]"
                    },
                    {
                        "type": "quote",
                        "value": "Pegadinha: correlação não é mágica da interface, é tag comum. Distrator clássico: \"o Datadog correlaciona qualquer log com qualquer trace pelo timestamp\". Timestamp alinha o tempo; quem amarra a identidade é a tag service e o trace_id."
                    },
                    {
                        "type": "text",
                        "value": "## 5. Resumo da aula\n\n- A tag service (com env e host) amarra log, métrica e trace.\n- Da métrica: levar tags e intervalo do pico pro Log Explorer.\n- Do trace: logs da requisição pelo trace_id injetado pela biblioteca.\n- Linked views instalam o salto no dashboard, com query pronta.\n- Tag divergente entre pilares quebra a correlação em silêncio."
                    }
                ],
                "questions": [
                    {
                        "statement": "Qual tag é a chave primária pra correlacionar logs, métricas e traces no Datadog?",
                        "difficulty": "facil",
                        "explanation": "A tag service identifica o componente nos três pilares e é a base de todos os saltos de correlação. Host ajuda na infraestrutura e status é do log.",
                        "options": [
                            {
                                "text": "service",
                                "isCorrect": true
                            },
                            {
                                "text": "hostname",
                                "isCorrect": false
                            },
                            {
                                "text": "status",
                                "isCorrect": false
                            },
                            {
                                "text": "retention",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "A métrica de latência mostra um pico às 10h07. Qual o próximo passo na investigação com logs?",
                        "difficulty": "facil",
                        "explanation": "O salto correto leva a tag do serviço e o intervalo do pico pro Log Explorer, onde os logs do momento explicam o pico. Buscar o dia inteiro sem filtro afoga e esperar o próximo pico perde o incidente.",
                        "options": [
                            {
                                "text": "Ver os logs do mesmo serviço no intervalo do pico",
                                "isCorrect": true
                            },
                            {
                                "text": "Buscar todos os logs do dia sem filtro nenhum",
                                "isCorrect": false
                            },
                            {
                                "text": "Aguardar o próximo pico no Live Tail pausado",
                                "isCorrect": false
                            },
                            {
                                "text": "Exportar o gráfico e anexar no ticket do incidente",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Como os logs de uma requisição aparecem junto da span no APM?",
                        "difficulty": "medio",
                        "explanation": "A biblioteca de tracing injeta o trace_id nos logs da aplicação, e a visualização do trace usa esse identificador para trazer as linhas daquela requisição. Não há cópia de mensagem nem índice compartilhado.",
                        "options": [
                            {
                                "text": "Pelo trace_id que a biblioteca de tracing injeta no log",
                                "isCorrect": true
                            },
                            {
                                "text": "Pela cópia integral da mensagem no nome da operação",
                                "isCorrect": false
                            },
                            {
                                "text": "Pela métrica gerada da span no mesmo índice de log",
                                "isCorrect": false
                            },
                            {
                                "text": "Pela facet de host compartilhada com o Agent",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "O que faz uma linked view num widget de dashboard?",
                        "difficulty": "medio",
                        "explanation": "A linked view vincula o clique num grupo do gráfico a um destino escolhido, como o Log Explorer com a query pronta. Ela instala o salto da correlação no dashboard.",
                        "options": [
                            {
                                "text": "Leva o clique num grupo do gráfico a outra vista",
                                "isCorrect": true
                            },
                            {
                                "text": "Filtram os widgets fora do horário comercial da equipe",
                                "isCorrect": false
                            },
                            {
                                "text": "Copiam o dashboard inteiro em períodos passados",
                                "isCorrect": false
                            },
                            {
                                "text": "Abrem a documentação externa do produto num link",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Cenário: latência subiu, o trace aponta a span lenta no pagamento e falta o porquê. Qual sequência fecha a investigação?",
                        "difficulty": "dificil",
                        "explanation": "Da span lenta abrem-se os logs correlacionados pelo trace_id, e se o contexto do trace não basta, a tag service amplia pros logs do serviço no período. Gerar métrica ou exportar gráfico não responde o porquê.",
                        "options": [
                            {
                                "text": "Da span, abrir os logs do trace e ampliar pela tag service",
                                "isCorrect": true
                            },
                            {
                                "text": "Do trace, gerar métrica nova e aguardar o próximo alerta",
                                "isCorrect": false
                            },
                            {
                                "text": "Da métrica, exportar o gráfico e anexar no ticket do time",
                                "isCorrect": false
                            },
                            {
                                "text": "Do log, refinar o Grok Parser e reagendar a análise",
                                "isCorrect": false
                            }
                        ]
                    }
                ]
            },
            {
                "titulo": "Notebooks e a investigação",
                "blocks": [
                    {
                        "type": "text",
                        "value": "# Notebooks e a investigação\n\nA investigação que atravessou o módulo, com funil, agregação e correlação, deixa um rastro de queries e gráficos que se perde quando a aba fecha. O notebook é onde a investigação vira documento: células de texto e células de consulta, de logs e de métricas, contando o incidente passo a passo. É o fechamento natural do domínio de análise."
                    },
                    {
                        "type": "quote",
                        "value": "A prova distingue as casas: **dashboard** é estado, o que vigiar agora; **notebook** é história, como o incidente se desenrolou. No notebook, texto narra e célula de consulta traz a evidência, de logs e métricas, no mesmo documento."
                    },
                    {
                        "type": "text",
                        "value": "## 1. O que é um notebook\n\nUm **notebook** é um documento de células: cada célula é texto (markdown) ou uma consulta (métrica, logs, traces) com sua visualização. O notebook é compartilhável como unidade: quem abre lê a mesma narrativa com as mesmas evidências vivas, cada célula executando sua consulta.\n\nOnde o dashboard mostra a situação corrente de um conjunto de widgets, o notebook registra um percurso: uma análise com começo, meio e fim. Postmortems, relatórios de incidente e estudos pontuais são a casa natural dele."
                    },
                    {
                        "type": "text",
                        "value": "## 2. Células de texto e células de consulta\n\nA força do formato está na alternância:\n\n1. **Célula de texto**: narra a hipótese, a decisão, o resultado. \"O pico começa às 10h07, junto com o deploy da v2.\"\n2. **Célula de consulta**: traz a evidência. A query `service:checkout status:error` como série, o patterns do período, o trace da requisição que falhou.\n\nO texto sem consulta é opinião; a consulta sem texto é pilha de gráficos que ninguém interpreta. O notebook disciplina a análise: cada afirmação com sua evidência do lado."
                    },
                    {
                        "type": "code",
                        "value": "```text\n1. Sintoma: pico de latencia as 10h07       (celula de metrica)\n2. Onde: erros concentram no checkout        (celula de logs, group by)\n3. O que domina: timeout no gateway          (celula de logs, patterns)\n4. Por que: span lenta com retry em loop     (celula de trace com logs)\n5. Correcao: rollback da v2 e resultado      (celula de metrica)\n```"
                    },
                    {
                        "type": "text",
                        "value": "## 3. A investigação narrada, passo a passo\n\nO notebook de um incidente maduro conta a história completa: o sintoma (métrica), o recorte (funil de query), o padrão dominante (agregação), a causa (log correlacionado ao trace) e o desfecho (métrica de volta ao normal). Cada etapa vira célula, e o tempo de cada célula pode ser fixado no momento que importa: o notebook permite congelar a janela da consulta, e é isso que torna o documento fiel ao incidente.\n\nO resultado é o passo a passo documentado que a organização precisa: o postmortem não depende da memória do plantonista, e um incidente futuro começa de onde este parou."
                    },
                    {
                        "type": "text",
                        "value": "## 4. Notebook contra dashboard\n\nA distinção que a prova cobra de frente, lado a lado:"
                    },
                    {
                        "type": "table",
                        "value": "[[\"Aspecto\",\"Dashboard\",\"Notebook\"],[\"Natureza\",\"estado atual, vigília\",\"história, investigação\"],[\"Organização\",\"widgets por time e tema\",\"células em sequência narrada\"],[\"Tempo\",\"janela corrente, sempre agora\",\"célula pode fixar o momento\"],[\"Uso típico\",\"monitorar o dia a dia\",\"postmortem e análise pontual\"]]"
                    },
                    {
                        "type": "text",
                        "value": "## 5. Quando cada um, na prática\n\n- **Dashboard**: a pergunta recorrente e o estado que o time vigia. Erros do checkout por semana, latência por serviço, o topo de sempre. Tempo corrente, atualização contínua.\n- **Notebook**: o percurso único. O incidente de sexta, o experimento de capacidade, a análise de uma campanha. Narrado, com evidências, compartilhável como relatório.\n\nO ciclo saudável usa os dois: o notebook documenta a investigação e o que ela descobriu; o dashboard absorve a vigília do que passou a importar, com um widget ou um monitor novo, assunto do módulo 6."
                    },
                    {
                        "type": "quote",
                        "value": "Pegadinha: \"vamos documentar o incidente num dashboard\". Relato passo a passo com evidências é notebook; dashboard é o estado vigiado. A prova troca os papéis no distrator."
                    },
                    {
                        "type": "text",
                        "value": "## 6. Resumo da aula\n\n- Notebook: documento de células de texto e de consulta, compartilhável.\n- Texto narra, consulta evidencia; logs e métricas no mesmo documento.\n- O tempo pode ser fixado por célula, congelando o momento do incidente.\n- Dashboard é estado e vigília; notebook é história e investigação.\n- O que a investigação descobriu vira vigília: widget ou monitor no módulo 6."
                    }
                ],
                "questions": [
                    {
                        "statement": "Pra que serve um notebook no Datadog?",
                        "difficulty": "facil",
                        "explanation": "O notebook narra uma investigação com células de texto e células de consulta no mesmo documento. Monitorar estado corrente é papel do dashboard e alertar é do monitor.",
                        "options": [
                            {
                                "text": "Narrar uma investigação com células de texto e consulta",
                                "isCorrect": true
                            },
                            {
                                "text": "Monitorar o estado corrente do ambiente a cada minuto",
                                "isCorrect": false
                            },
                            {
                                "text": "Alertar o plantonista quando o erro passa do limite",
                                "isCorrect": false
                            },
                            {
                                "text": "Descartar logs ruidosos antes da indexação",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Qual a diferença entre dashboard e notebook?",
                        "difficulty": "facil",
                        "explanation": "Dashboard mostra o estado atual que o time vigia continuamente; notebook conta a história de uma investigação, célula a célula. Trocar os papéis é a pegadinha clássica da prova.",
                        "options": [
                            {
                                "text": "Dashboard mostra estado; notebook conta a história",
                                "isCorrect": true
                            },
                            {
                                "text": "Dashboard é pago e notebook entra no índice grátis",
                                "isCorrect": false
                            },
                            {
                                "text": "Notebook atualiza sozinho e dashboard é estático",
                                "isCorrect": false
                            },
                            {
                                "text": "São a mesma ferramenta com nomes trocados",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Como um notebook documenta a análise de um incidente?",
                        "difficulty": "medio",
                        "explanation": "O notebook alterna células de texto, que narram cada etapa, com células de consulta, que trazem a evidência de logs e métricas. Só gráficos sem narrativa não documentam análise nenhuma.",
                        "options": [
                            {
                                "text": "Células de texto narram e células de consulta evidenciam",
                                "isCorrect": true
                            },
                            {
                                "text": "Somente gráficos de métricas com anotações rápidas e soltas",
                                "isCorrect": false
                            },
                            {
                                "text": "Uma única query longa de logs do início ao fim",
                                "isCorrect": false
                            },
                            {
                                "text": "Widgets fixos de dashboard sem reordenação",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "No postmortem, cada evidência precisa ficar presa ao momento exato do incidente. Qual recurso do notebook garante isso?",
                        "difficulty": "medio",
                        "explanation": "O notebook permite fixar o tempo da célula de consulta, congelando a janela no momento do incidente. Retenção e saved view guardam outras coisas e não prendem a evidência ao instante.",
                        "options": [
                            {
                                "text": "O tempo próprio fixado em cada célula de consulta",
                                "isCorrect": true
                            },
                            {
                                "text": "A retenção estendida do índice de logs relacionado",
                                "isCorrect": false
                            },
                            {
                                "text": "O tempo global do dashboard do time inteiro",
                                "isCorrect": false
                            },
                            {
                                "text": "A saved view do Explorer com o link salvo",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Cenário: incidente encerrado. A direção quer o passo a passo com evidências de métricas e logs por etapa; o time quer no ar a vigília contínua do erro. O que entregar?",
                        "difficulty": "dificil",
                        "explanation": "O passo a passo narrado com evidências é o notebook, e a vigília contínua do estado é o dashboard. Inverter os papéis deixa a direção sem relatório ou o time sem monitoramento no ar.",
                        "options": [
                            {
                                "text": "Notebook do passo a passo e dashboard de vigília",
                                "isCorrect": true
                            },
                            {
                                "text": "Dashboard do passo a passo e notebook de vigília",
                                "isCorrect": false
                            },
                            {
                                "text": "Live Tail gravado e exportação em CSV do período",
                                "isCorrect": false
                            },
                            {
                                "text": "Saved view do Explorer e exclusion do ruído",
                                "isCorrect": false
                            }
                        ]
                    }
                ]
            }
        ]
    },
    {
        "titulo": "Módulo 6 - Colocando logs pra trabalhar",
        "aulas": [
            {
                "titulo": "Monitores de log",
                "blocks": [
                    {
                        "type": "text",
                        "value": "# Monitores de log\n\nChegamos ao domínio Log Utilization: a parte da prova que transforma logs em ação. O primeiro tópico é o **log monitor**, o monitor que vigia uma query de log e acorda o plantonista quando a realidade desvia do combinado. Esta aula cobre os tipos, a janela de avaliação e os limiares."
                    },
                    {
                        "type": "quote",
                        "value": "A prova cobra três tipos pelo cenário: **log threshold** (contagem ou medida contra um limite), **outlier monitor** sobre métrica gerada de logs (um grupo destoando dos irmãos) (padrão novo ou anômalo em mensagens agrupadas). E o detalhe que mais cai: o monitor de log avalia **somente logs indexados**."
                    },
                    {
                        "type": "text",
                        "value": "## 1. O que é um monitor de log\n\nUm **log monitor** é criado em Monitors > New Monitor > Logs a partir de uma **query de busca**, exatamente a mesma sintaxe do Log Explorer (`service:pagamento status:error`). O Datadog avalia a query numa **janela de tempo** escolhida e compara o resultado contra um **limiar** que você define.\n\nTrês fatos que a prova cobra dessa base:\n\n1. A query é a do Explorer: facetas, medidas e curingas funcionam igual.\n2. O monitor avalia **apenas logs indexados**; log que um exclusion filter descartou não existe pra ele.\n3. A janela de avaliação de um monitor de log é limitada (janela móvel de até 2 dias), então ele é ferramenta de detecção, não de história longa."
                    },
                    {
                        "type": "text",
                        "value": "## 2. Log threshold: query, janela e limite\n\nO tipo mais comum é o **log threshold monitor**: contar (ou agregar) os logs que casam com a query dentro da janela e comparar com o limite. O monitor de taxa de erro clássico de pagamento fica assim:\n\n1. **Query**: `service:pagamento status:error`\n2. **Agregação**: contagem de logs (ou uma measure como `avg` de `duracao_ms`)\n3. **Janela**: últimos 5 minutos, avaliada a cada minuto\n4. **Condição**: acima de 20 na janela\n\nA escolha da janela é decisão de engenharia: janela curta (5 minutos) reage rápido mas é sensível a pico isolado; janela longa (1 hora) suaviza mas atrasa o alerta. Pico de 1 minuto seguido de silêncio dilui numa janela de 1 hora e pode nunca romper o limite."
                    },
                    {
                        "type": "code",
                        "value": "```\nMonitor: Taxa de erro do pagamento\n\nquery:      service:pagamento status:error\nagregacao:  count de logs\njanela:     5 minutos (rolling)\ncondicao:   acima de 20\nwarning:    acima de 10\nrecover:    abaixo de 4\n```"
                    },
                    {
                        "type": "text",
                        "value": "## 3. Os três tipos pelo cenário\n\n- **Log threshold**: quanto ou qual medida contra um limite. É o monitor de contagem de erros, de pedidos por minuto, de latência média no log.\n- **Log outlier**: compara **grupos entre si** e acusa o grupo que destoou. A régua é o comportamento dos próprios grupos, não um número fixo: um host com o triplo de erros dos vizinhos do mesmo pool dispara mesmo sem limite absoluto configurado.\n- **Log cluster / matching**: trabalha sobre **padrões de mensagem** agrupados; detecta o padrão novo aparecendo (erro inédito no deploy) ou um padrão conhecido disparando em volume anômalo.\n\nA regra de escolha que resolve questão de prova: se o enunciado dá um **número alvo**, é threshold; se dá uma **comparação entre grupos**, é outlier; se fala em **mensagem ou padrão**, é cluster."
                    },
                    {
                        "type": "table",
                        "value": "[[\"Tipo\",\"Pergunta que responde\",\"Exemplo de gatilho\"],[\"Threshold\",\"a contagem passou do limite?\",\"mais de 20 erros em 5 minutos\"],[\"Outlier\",\"este grupo destoou dos outros?\",\"um host com o triplo de erros do pool\"],[\"Cluster\",\"surgiu padrão novo ou anômalo?\",\"erro inédito após um deploy\"]]"
                    },
                    {
                        "type": "text",
                        "value": "## 4. Alert threshold e warning threshold\n\nTodo monitor aceita **dois limiares**: o **alert** (o problema de verdade, acorda alguém) e o **warning** (o sinal precoce, informa sem pager). No monitor da seção 2, warning acima de 10 e alert acima de 20: um aumento gradual de erros primeiro vira warning (dá tempo de olhar) e só vira alert se passar de 20.\n\nO **recovery threshold** fecha o ciclo: configurado abaixo do limiar de disparo (abaixo de 4 no exemplo), evita o monitor piscante que fica entrando e saindo do estado de alerta quando o valor oscila em volta do limite."
                    },
                    {
                        "type": "quote",
                        "value": "Pegadinha recorrente: o monitor de log parou de disparar depois que alguém adicionou um exclusion filter no índice. Não é bug: exclusion filter tira o log da indexação e o monitor de log só avalia log indexado. Quem precisa alertar sobre log descartado gera métrica na ingestão (aula 3) e monitora a métrica."
                    },
                    {
                        "type": "text",
                        "value": "## 5. Estados, No Data e recuperação\n\nO monitor vive em estados: **OK**, **Warning**, **Alert** e **No Data**. A transição pro estado ruim dispara a notificação; a volta pra OK dispara a **notificação de recovery**, que fecha o ciclo do incidente no canal.\n\nO estado **No Data** merece atenção: se a query não casa nenhum log na janela, o monitor pode avisar. O caso clássico é inverter a pergunta: condição **below 1** na contagem de logs de um serviço avisa quando o serviço **parou de logar**, o que costuma ser o primeiro sintoma de processo morto ou coleta quebrada."
                    },
                    {
                        "type": "text",
                        "value": "## 6. Resumo da aula\n\n- Monitor de log nasce de uma query do Explorer, com janela e limite.\n- Avalia somente logs indexados; janela móvel de até 2 dias.\n- Threshold responde número, outlier responde grupo destoante, cluster responde padrão.\n- Alert e warning são dois limiares; recovery abaixo do disparo evita monitor piscante.\n- Below 1 detecta serviço que parou de emitir log."
                    }
                ],
                "questions": [
                    {
                        "statement": "O time quer ser avisado quando o serviço de pagamento registrar mais de 20 logs de status:error em qualquer janela de 5 minutos. Qual monitor usar?",
                        "difficulty": "facil",
                        "explanation": "Contagem de logs que casam com uma query contra um limite é o caso direto do log threshold monitor: query, janela e valor de disparo. Outlier compara grupos entre si e cluster trabalha padrões de mensagem, nenhum dos dois precisa de limite fixo.",
                        "options": [
                            {
                                "text": "Log threshold com query e limite",
                                "isCorrect": true
                            },
                            {
                                "text": "Log outlier sobre o grupo de hosts",
                                "isCorrect": false
                            },
                            {
                                "text": "Log cluster sobre padrões de erro",
                                "isCorrect": false
                            },
                            {
                                "text": "Monitor de processo do Agent",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Quais logs um monitor de log do Datadog avalia?",
                        "difficulty": "facil",
                        "explanation": "O monitor de log roda sobre o índice: somente logs indexados entram na avaliação. Logs ingeridos e descartados da indexação por um exclusion filter ficam invisíveis para o monitor, embora ainda alimentem métricas geradas.",
                        "options": [
                            {
                                "text": "Somente os logs indexados",
                                "isCorrect": true
                            },
                            {
                                "text": "Todo log ingerido, inclusive o excluído",
                                "isCorrect": false
                            },
                            {
                                "text": "Somente os logs do último Live Tail",
                                "isCorrect": false
                            },
                            {
                                "text": "Todo log enviado, mesmo sem processamento",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Cenário: nenhum limite absoluto serve, porque o volume normal varia muito entre horários, mas o time quer detectar quando UM host do pool começa a emitir bem mais erros que os irmãos. Qual tipo resolve?",
                        "difficulty": "medio",
                        "explanation": "O outlier monitor compara o comportamento dos grupos entre si e acusa o grupo que destoou, sem depender de limite fixo. Threshold exigiria um número que não existe nesse cenário e cluster agrupa padrões de mensagem, não hosts.",
                        "options": [
                            {
                                "text": "Log outlier agrupado por host",
                                "isCorrect": true
                            },
                            {
                                "text": "Log threshold com limite fixo de erros",
                                "isCorrect": false
                            },
                            {
                                "text": "Log cluster sobre o padrão das mensagens",
                                "isCorrect": false
                            },
                            {
                                "text": "Monitor de métrica de CPU do host",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "O monitor de erros do serviço crítico usa condição below 1 na contagem de logs, janela de 10 minutos. Nesta madrugada o serviço caiu e parou de logar. O que o monitor faz?",
                        "difficulty": "medio",
                        "explanation": "Com below 1, a ausência de logs que casem com a query é ela mesma a condição de disparo: o monitor alerta que o serviço parou de emitir. É a forma canônica de detectar processo morto ou coleta quebrada pelo lado do log.",
                        "options": [
                            {
                                "text": "Dispara, porque a contagem caiu abaixo do limiar",
                                "isCorrect": true
                            },
                            {
                                "text": "Nada, ausência de log nunca dispara monitor",
                                "isCorrect": false
                            },
                            {
                                "text": "Dispara somente se o host também sumir da lista",
                                "isCorrect": false
                            },
                            {
                                "text": "Entra em review manual até alguém abrir o Explorer",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Cenário: o monitor de log que vigiava a tag de healthcheck parou de disparar na mesma hora em que um engenheiro adicionou, no índice, um exclusion filter que descarta esses logs. Qual explicação a prova espera?",
                        "difficulty": "dificil",
                        "explanation": "O exclusion filter remove o log da indexação, e o monitor de log avalia somente logs indexados, então a query do monitor ficou sem eventos. Para alertar sobre log não indexado, o caminho é gerar métrica na ingestão e monitorar a métrica.",
                        "options": [
                            {
                                "text": "O filtro tirou o log do índice que o monitor avalia",
                                "isCorrect": true
                            },
                            {
                                "text": "O monitor entrou em downtime automático por uma hora",
                                "isCorrect": false
                            },
                            {
                                "text": "A janela de 5 minutos diluiu o volume de healthcheck",
                                "isCorrect": false
                            },
                            {
                                "text": "A cardinalidade da query estourou o limite do monitor",
                                "isCorrect": false
                            }
                        ]
                    }
                ]
            },
            {
                "titulo": "Alertas e notificações",
                "blocks": [
                    {
                        "type": "text",
                        "value": "# Alertas e notificações\n\nMonitor bom que não chega em ninguém é dashboard com ego. A segunda aula do domínio Log Utilization cobre o caminho do disparo até a pessoa: **@menções** pra cada canal, **template variables** pra mensagem carregar o dado e **downtimes** pra silenciar o que é esperado."
                    },
                    {
                        "type": "quote",
                        "value": "A prova cobra o formato das **@menções** (`@slack-canal`, `@pagerduty-servico`, `@webhook-nome`, email), as variáveis **{{value}}** e **{{threshold}}**, os blocos condicionais por estado e por tag, e o downtime como forma de silenciar manutenção sem desligar o monitor."
                    },
                    {
                        "type": "text",
                        "value": "## 1. Da condição à notificação\n\nQuando o monitor muda de estado, o Datadog envia a **mensagem do monitor** para os destinatários declarados nela. A mensagem aceita Markdown e variáveis, e as @menções dentro dela é que decidem quem recebe: pessoas, canais de integração, webhooks e até a criação de incidente.\n\nDois hábitos de casa arrumada: título único e descritivo pra cada monitor (é obrigatório) e mensagem que diz **o que fazer**, não só o que aconteceu. Link do Log Explorer já filtrado na mensagem poupa cinco minutos de cada plantonista."
                    },
                    {
                        "type": "text",
                        "value": "## 2. @menções e os canais\n\nO formato é @ seguido do nome da integração e do alvo:\n\n- **Slack**: `@slack-incidents` posta no canal integrado; com as ações do monitor disponíveis na própria mensagem.\n- **PagerDuty**: `@pagerduty-pagamentos` abre o incidente de página no serviço configurado.\n- **Email**: `@devops@empresa.com` entrega a mensagem por correio, pra usuário da conta ou não.\n- **Webhook**: `@webhook-antifraude` dispara um HTTP POST pra URL cadastrada, o que abre a porta pra qualquer sistema interno.\n\nA mesma mensagem pode combinar canais: Slack pra consciência coletiva, PagerDuty pra quem acorda, webhook pra abrir ticket."
                    },
                    {
                        "type": "table",
                        "value": "[[\"Canal\",\"Formato da menção\",\"Caso típico\"],[\"Slack\",\"@slack-incidents\",\"avisar o time no canal\"],[\"PagerDuty\",\"@pagerduty-pagamentos\",\"acordar o plantonista\"],[\"Email\",\"@devops@empresa.com\",\"registrar e escalar por correio\"],[\"Webhook\",\"@webhook-antifraude\",\"abrir ticket em sistema próprio\"]]"
                    },
                    {
                        "type": "text",
                        "value": "## 3. Template variables: a mensagem com o dado\n\n**Template variables** preenchem a mensagem com o contexto do disparo:\n\n- `{{value}}`: o valor medido que rompeu o limite (a contagem da janela, a média da measure).\n- `{{comparator}}`: o comparador da condição (acima de, abaixo de).\n- `{{threshold}}`: o limite configurado que foi rompido.\n- **Tag variables** como `{{host.name}}` e `{{service.name}}`: o grupo específico que disparou, no caso de monitor agrupado.\n\nMensagem com `{{value}}` contra `{{threshold}}` no `{{service.name}}` transforma um alerta genérico em instrução de trabalho."
                    },
                    {
                        "type": "code",
                        "value": "```\n{{#is_alert}}\nTaxa de erro alta em {{service.name}}: {{value}} erros na janela\n(limite acordado: {{threshold}}).\n\nRunbook: https://wiki.empresa.com/runbook-pagamento\n\n@slack-incidents @pagerduty-pagamentos\n{{/is_alert}}\n```"
                    },
                    {
                        "type": "text",
                        "value": "## 4. Conditional variables: mensagem certa por estado e por tag\n\n**Conditional variables** são blocos que só entram na mensagem quando a condição vale:\n\n- Por estado: `{{#is_alert}} ... {{/is_alert}}`, `{{#is_warning}} ... {{/is_warning}}`, `{{#is_recovery}}` e `{{#is_renotify}}` pra reavisos.\n- Por tag: `{{#is_match \"env\" \"prod\"}} ... {{/is_match}}` inclui o trecho só quando o grupo que disparou tem aquela tag.\n- `{{^is_match \"env\" \"prod\"}}` inverte: o trecho vale pra tudo que NÃO é produção.\n\nÉ o mecanismo que resolve a exigência clássica: PagerDuty e runbook de verdade quando `env:prod` dispara, Slack informativo quando é staging, tudo numa mensagem só."
                    },
                    {
                        "type": "quote",
                        "value": "Pegadinha: `{{value}}` e `{{threshold}}` são preenchidas com o valor do momento do envio. Dentro de um bloco `{{#is_renotify}}`, os dados são os do reaviso, não os do alerta original. E handles com parênteses não são reconhecidos nas menções."
                    },
                    {
                        "type": "text",
                        "value": "## 5. Downtime: silenciando o que é esperado\n\n**Downtime** é o mute programado do monitor: uma janela em que o monitor continua avaliando, mas as notificações são suprimidas. É a ferramenta pra manutenção planejada, deploy agendado e batch ruidoso da madrugada.\n\nO que a prova cobra do downtime:\n\n1. Pode ser **agendado** (começa às 22h, termina à 1h) ou **recorrente**.\n2. Pode ser **escopado por tags**: silencia `env:staging` e deixa `env:prod` tocando no mesmo monitor.\n3. O monitor segue avaliando e o histórico de estados fica íntegro; o que se suprime é a notificação.\n\nSilenciar maintenance com downtime é a prática canônica; desligar o monitor e religar depois é o anti-pattern que a prova pune, porque alguém esquece de religar."
                    },
                    {
                        "type": "text",
                        "value": "## 6. Resumo da aula\n\n- @menções decidem o destino: Slack, PagerDuty, email, webhook.\n- `{{value}}` e `{{threshold}}` carregam o dado do disparo na mensagem.\n- Blocos condicionais por estado e por tag montam mensagem diferente pra prod e staging.\n- Downtime suprime notificação em janela programada, com escopo por tag.\n- Desligar monitor pra manutenção é anti-pattern; o histórico de estados se perde."
                    }
                ],
                "questions": [
                    {
                        "statement": "O plantonista precisa ser acordado por página quando o monitor de log dispara, usando a integração já configurada. Qual menção na mensagem entrega isso?",
                        "difficulty": "facil",
                        "explanation": "PagerDuty é o canal de página: @pagerduty seguido do serviço configurado abre o incidente que acorda o plantonista. Slack avisa o canal e webhook integra sistema interno, nenhum os dois página.",
                        "options": [
                            {
                                "text": "@pagerduty-plantao",
                                "isCorrect": true
                            },
                            {
                                "text": "@slack-incidentes",
                                "isCorrect": false
                            },
                            {
                                "text": "@webhook-plantao",
                                "isCorrect": false
                            },
                            {
                                "text": "@plantao-direto",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "O que a template variable {{value}} entrega numa notificação de monitor de log?",
                        "difficulty": "facil",
                        "explanation": "{{value}} é o valor medido que rompeu o limite: a contagem da janela ou a agregação da measure no momento do disparo. {{threshold}} traz o limite configurado e {{comparator}} o comparador da condição, cada variável um papel.",
                        "options": [
                            {
                                "text": "O valor medido que rompeu o limite",
                                "isCorrect": true
                            },
                            {
                                "text": "A query de busca que o monitor vigia",
                                "isCorrect": false
                            },
                            {
                                "text": "O limite configurado no threshold",
                                "isCorrect": false
                            },
                            {
                                "text": "O número de destinatários da mensagem",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Cenário: deploy agendado no sábado à noite que sempre gera uma chuva de erros transitórios. O time precisa silenciar as notificações nesse período sem perder o histórico de avaliação. Qual recurso?",
                        "difficulty": "medio",
                        "explanation": "O downtime silencia as notificações numa janela programada enquanto o monitor continua avaliando e registrando estados. Desligar o monitor perde avaliação e depende de alguém religar, e apagar a query destrói o monitor.",
                        "options": [
                            {
                                "text": "Downtime agendado no período do deploy",
                                "isCorrect": true
                            },
                            {
                                "text": "Desligar o monitor e religar no domingo",
                                "isCorrect": false
                            },
                            {
                                "text": "Apagar a query de busca até segunda-feira",
                                "isCorrect": false
                            },
                            {
                                "text": "Trocar o canal de Slack pra um canal morto",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "A mensagem do monitor precisa conter o runbook e a página do PagerDuty somente quando o estado for alert, e um texto mais leve quando for warning. Qual mecanismo monta isso?",
                        "difficulty": "medio",
                        "explanation": "Blocos condicionais por estado, {{#is_alert}} e {{#is_warning}}, incluem cada trecho só na transição correspondente, na mesma mensagem. Template variables preenchem valores e não trocam texto por estado.",
                        "options": [
                            {
                                "text": "Blocos condicionais {{#is_alert}} e {{#is_warning}}",
                                "isCorrect": true
                            },
                            {
                                "text": "Template variables {{value}} e {{threshold}} na mensagem",
                                "isCorrect": false
                            },
                            {
                                "text": "Um downtime diferente para cada estado do monitor",
                                "isCorrect": false
                            },
                            {
                                "text": "Dois monitores gêmeos com o mesmo threshold",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Cenário: num monitor agrupado por env, o time exige página do PagerDuty apenas quando o grupo disparado for env:prod, e aviso simples de Slack para qualquer outro env, sempre na mesma mensagem do monitor. Qual construção resolve?",
                        "difficulty": "dificil",
                        "explanation": "A conditional variable por tag, {{#is_match \"env\" \"prod\"}} com a menção do PagerDuty dentro e {{^is_match \"env\" \"prod\"}} com o Slack, avalia a tag do grupo que disparou. Downtime não é condicional e variáveis de valor não filtram destinatário.",
                        "options": [
                            {
                                "text": "{{#is_match \"env\" \"prod\"}} com @pagerduty dentro do bloco",
                                "isCorrect": true
                            },
                            {
                                "text": "Downtime recorrente que silencia o que não é prod",
                                "isCorrect": false
                            },
                            {
                                "text": "{{value}} comparado a um número lido na própria mensagem",
                                "isCorrect": false
                            },
                            {
                                "text": "Webhook único que decide o canal do lado de lá",
                                "isCorrect": false
                            }
                        ]
                    }
                ]
            },
            {
                "titulo": "Métricas geradas de logs",
                "blocks": [
                    {
                        "type": "text",
                        "value": "# Métricas geradas de logs\n\nO segundo pilar do Log Utilization é a **métrica gerada de log** (generated metric, ou log metric): uma métrica derivada de uma query de log, calculada no momento da ingestão, que passa a viver como métrica comum no Datadog. É a ponte entre o mundo rico do log e o mundo barato e longo da métrica."
                    },
                    {
                        "type": "quote",
                        "value": "A prova cobra a mecânica e o golpe: a métrica é gerada **na ingestão, sobre todo log ingerido**, então log excluído da indexação ainda alimenta a métrica; e o group by de alta cardinalidade é a limitação a respeitar. Exemplo canônico: pedidos por minuto nascendo do log de pedido."
                    },
                    {
                        "type": "text",
                        "value": "## 1. A ideia: log vira métrica na ingestão\n\nEm Log Configuration, a seção **Generate Metrics** cria uma métrica a partir de uma **query de log**. Cada log ingerido que casa com a query incrementa a métrica **no momento da ingestão**, independente de indexação.\n\nO resultado é uma métrica com nome próprio (por exemplo `pedidos.por_minuto`) que aparece no Metrics Explorer, alimenta dashboards e monitores de métrica como qualquer outra. Você paga a consulta de log uma vez, na configuração; daí em diante o consumo é de métrica, agregada e barata."
                    },
                    {
                        "type": "text",
                        "value": "## 2. Count ou gauge: as duas formas\n\n- **Count**: conta quantos logs casaram com a query. É a métrica de pedidos por minuto (um log de pedido criado, um ponto somado), de erros por minuto, de logins por região.\n- **Gauge (com measure)**: agrega o **valor numérico de um atributo** dos logs que casaram, com a agregação escolhida (`avg`, `sum`, `min`, `max`): soma de `valor_pedido`, média de `duracao_ms`, máximo de `fila_tamanho`.\n\nA distinção que cai em prova: **count olha a linha, a distribuição olha o número dentro da linha**. Volume de eventos é count; total de dinheiro ou tempo médio é a distribuição do atributo com agregação."
                    },
                    {
                        "type": "code",
                        "value": "```\nMetrica gerada: pedidos.por_minuto\n\nquery:     service:pagamento evento:pedido_criado\ntipo:      count\ngroup by:  env, status_pedido\n\nMetrica gerada: pagamentos.valor\n\nquery:     service:pagamento evento:pedido_criado\ncampo:     valor_pedido (atributo numérico)\nagregacao: sum\ngroup by:  env\n```"
                    },
                    {
                        "type": "text",
                        "value": "## 3. A vantagem: log não indexado ainda alimenta a métrica\n\nO detalhe que vale a questão: a geração acontece **na ingestão, antes da decisão de indexar**. Um log que atravessa pipelines, alimenta a métrica gerada e é descartado da indexação por um exclusion filter **continua contando na métrica**.\n\nIsso habilita o padrão mais econômico do Log Management: a métrica de negócio (pedidos por minuto, taxa de erro por status) vive para sempre como série agregada, enquanto o log bruto, caro de indexar, fica disponível só para o recorte que interessa buscar. Métrica de tudo, índice do que importa."
                    },
                    {
                        "type": "quote",
                        "value": "Pergunta clássica: o que acontece com a métrica gerada quando o log passa a ser excluído da indexação? Nada: ela segue sendo gerada na ingestão. O que para de existir é o log na busca, não a métrica."
                    },
                    {
                        "type": "table",
                        "value": "[[\"Forma\",\"O que mede\",\"Exemplo\"],[\"Count\",\"quantos logs casaram\",\"pedidos por minuto por env\"],[\"Gauge avg\",\"média de um atributo numérico\",\"duracao media em ms por servico\"],[\"Gauge sum\",\"soma de um atributo numérico\",\"valor total faturado por hora\"],[\"Gauge max\",\"pico de um atributo numérico\",\"maior tamanho de fila do dia\"]]"
                    },
                    {
                        "type": "text",
                        "value": "## 4. O limite: cardinalidade do group by\n\nO group by cria uma **série por combinação de valores** das tags escolhidas. Agrupar por `env` e `status_pedido` gera meia dúzia de séries; agrupar por `user.id`, `request_id` ou `cartao_id` gera uma série por usuário, requisição ou cartão: é a explosão de **cardinalidade**, que infla o número de custom metrics e o custo junto.\n\nA regra prática: **group by é para dimensão de negócio, não para identificador**. Se a análise precisa de granularity por identificador, ela é uma busca de log, não uma métrica gerada."
                    },
                    {
                        "type": "text",
                        "value": "## 5. Onde a métrica gerada entra em cena\n\nCom a métrica existindo, os consumidores naturais:\n\n1. **Dashboards**: timeseries de pedidos por minuto ao lado das métricas de infraestrutura.\n2. **Monitores de métrica**: threshold sobre `pedidos.por_minuto` com warning e recovery, os mesmos limiares da aula 1 aplicados à métrica.\n3. **SLOs**: taxa de sucesso calculada de métricas geradas de pedidos e erros, com janela de semanas.\n4. **História longa**: a métrica guarda muito mais tempo que o índice de logs, então o gráfico de ano inteiro nasce dela, não da busca."
                    },
                    {
                        "type": "text",
                        "value": "## 6. Resumo da aula\n\n- Métrica gerada nasce de uma query de log e é calculada na ingestão.\n- Count conta linhas; a distribuição agrega o atributo numérico (avg, sum, max).\n- Log não indexado ainda alimenta a métrica: métrica de tudo, índice do que importa.\n- Group by de alta cardinalidade explode séries e custo: dimensão, nunca identificador.\n- Dashboard, monitor e SLO consomem a métrica como métrica comum."
                    }
                ],
                "questions": [
                    {
                        "statement": "O time quer um gráfico de pedidos por minuto, por ambiente, a partir do log de pedido criado que o serviço já emite. Qual construção entrega a série?",
                        "difficulty": "facil",
                        "explanation": "É o caso canônico de métrica gerada do tipo count: query que casa o log de pedido, contagem por minuto e group by por env. Busca de log não gera série contínua e dashboard de log agrega o índice, não a ingestão.",
                        "options": [
                            {
                                "text": "Métrica gerada count com group by env",
                                "isCorrect": true
                            },
                            {
                                "text": "Busca salva no Log Explorer com refresh",
                                "isCorrect": false
                            },
                            {
                                "text": "Widget de log stream filtrado por evento",
                                "isCorrect": false
                            },
                            {
                                "text": "Check custom do Agent lendo o arquivo de log",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Um exclusion filter passou a descartar da indexação os logs de healthcheck, mas existia uma métrica gerada de count sobre eles. O que acontece com a métrica?",
                        "difficulty": "facil",
                        "explanation": "A métrica gerada é calculada na ingestão, sobre todo log ingerido, então segue sendo alimentada mesmo com o log fora do índice. O que desaparece é o log na busca do Explorer, não a série da métrica.",
                        "options": [
                            {
                                "text": "Continua sendo gerada normalmente na ingestão",
                                "isCorrect": true
                            },
                            {
                                "text": "Para de receber pontos até o filtro ser removido",
                                "isCorrect": false
                            },
                            {
                                "text": "Passa a registrar apenas metade dos eventos",
                                "isCorrect": false
                            },
                            {
                                "text": "Vira métrica de tipo gauge automaticamente",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "O time precisa da soma do valor financeiro faturado por hora, e cada log de pedido carrega o atributo numérico valor_pedido. Qual forma de métrica gerada usa?",
                        "difficulty": "medio",
                        "explanation": "Somar o valor de um atributo numérico dos logs casados é a distribuição do atributo valor_pedido com agregação sum. Count contaria quantos pedidos houve, não quanto dinheiro eles somam.",
                        "options": [
                            {
                                "text": "Gauge com measure valor_pedido e agregação sum",
                                "isCorrect": true
                            },
                            {
                                "text": "Count da query de pedidos por hora",
                                "isCorrect": false
                            },
                            {
                                "text": "Gauge com agregação avg do mesmo atributo",
                                "isCorrect": false
                            },
                            {
                                "text": "Count com group by do atributo valor_pedido",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Cenário: o time criou uma métrica gerada de taxa de erro com group by por user.id e o número de séries explodiu. Qual é a limitação violada e a correção?",
                        "difficulty": "medio",
                        "explanation": "Group by de alta cardinalidade cria uma série por valor do atributo, e identificador como user.id gera milhões de séries, inflando custo e consultas. A correção é agrupar por dimensão de negócio (serviço, env) e deixar identificador para busca de log.",
                        "options": [
                            {
                                "text": "Cardinalidade do group by; usar dimensão de negócio",
                                "isCorrect": true
                            },
                            {
                                "text": "Janela da métrica; aumentar a janela de rollup",
                                "isCorrect": false
                            },
                            {
                                "text": "Tipo da métrica; trocar count por gauge",
                                "isCorrect": false
                            },
                            {
                                "text": "Query da métrica; remover o filtro de status error",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Cenário: o índice de logs guarda 15 dias, mas o time precisa de um dashboard de taxa de pedidos por minuto com 13 meses de história, e o log bruto só precisa ser buscado na última semana. Qual desenho a prova considera correto?",
                        "difficulty": "dificil",
                        "explanation": "A métrica gerada na ingestão carrega a série agregada com a retenção longa de métrica, atendendo os 13 meses sem indexar log antigo; o log bruto fica indexado só no recorte recente e o restante, se preciso, vem do archive. Aumentar retenção do índice pagaria indexação de 13 meses à toa.",
                        "options": [
                            {
                                "text": "Métrica gerada pra série longa, índice curto pro log",
                                "isCorrect": true
                            },
                            {
                                "text": "Índice de logs com retenção de 13 meses pela frente",
                                "isCorrect": false
                            },
                            {
                                "text": "Live Tail gravado por script a cada minuto",
                                "isCorrect": false
                            },
                            {
                                "text": "Export manual diário do resultado de busca",
                                "isCorrect": false
                            }
                        ]
                    }
                ]
            },
            {
                "titulo": "Exportação e arquivamento",
                "blocks": [
                    {
                        "type": "text",
                        "value": "# Exportação e arquivamento\n\nTerceiro tópico de Log Utilization: o que fazer com o log que o índice não guarda mais ou que precisa viver fora do Datadog. **Archives** pro storage da própria conta, **forwarding** pra destinos externos como SIEM e o **export manual** do resultado de busca formam o mapa desta aula."
                    },
                    {
                        "type": "quote",
                        "value": "O fato que mais cai: o **archive recebe todos os logs ingeridos, indexados ou não**, em JSON comprimido, num bucket da SUA conta (S3, GCS, Azure Storage), com filtro de rota e ordem de precedência. Retenção longa é papel do archive, não do índice."
                    },
                    {
                        "type": "text",
                        "value": "## 1. Por que exportar\n\nO índice do Datadog é caro por design: ele existe pra busca rápida, com retenção configurável em dias ou semanas. Duas exigências clássicas passam desse horizonte:\n\n1. **Compliance e auditoria**: a norma exige guardar log de acesso por anos, mas ninguém busca isso no dia a dia.\n2. **Análise externa**: o SIEM da casa de segurança quer ingerir os logs no pipeline dele, ou o data lake quer o histórico.\n\nPra isso existem os caminhos de saída: archive de longo prazo no seu storage, forwarding pra destino externo e export manual pontual."
                    },
                    {
                        "type": "text",
                        "value": "## 2. Archive: o bucket da própria conta\n\nNa página de Log Archiving, você aponta um **bucket da sua conta** (S3 da AWS, GCS do Google, Azure Storage) e o Datadog passa a encaminhar **todos os logs ingeridos**, indexados ou não, em arquivos **JSON comprimidos** e organizados por data:\n\nA entrega é configurável: integração com o provedor de nuvem, permissões de escrita e leitura no bucket, criptografia e classe de armazenamento. O ponto de prova: o archive é **seu**, na sua conta, com o custo de storage da sua conta; a retenção deixa de ser a do índice e passa a ser a política do bucket (inclusive transição pra classes frias)."
                    },
                    {
                        "type": "code",
                        "value": "```text\n/bucket/meu-prefixo/dt=20261206/hour=14/arquivo.json.zst\n```"
                    },
                    {
                        "type": "text",
                        "value": "## 3. Múltiplos archives e a ordem dos filtros\n\nDá pra criar **vários archives**, cada um com um **filtro de inclusão**: logs de `env:prod` num bucket, o resto num bucket de retenção genérico. A regra é de **primeira correspondência**: o log entra no primeiro archive cujo filtro casa, e a ordem da lista decide.\n\nO corolário operacional: o archive sem filtro nenhum funciona como pega-tudo e precisa ficar **por último**. Um pega-tudo na frente engole tudo e os filtros de baixo nunca rodam."
                    },
                    {
                        "type": "quote",
                        "value": "Pergunta de cenário frequente: o compliance manda guardar tudo por três anos, mas a busca diária só usa a última semana. Resposta de prova: índice curto pro dia a dia e archive com retenção longa no bucket; quando precisar do log antigo, rehydrate ou archive search traz o recorte de volta."
                    },
                    {
                        "type": "table",
                        "value": "[[\"Caminho\",\"O que faz\",\"Quando usar\"],[\"Archive\",\"encaminha todo log ingerido pro seu bucket\",\"retenção longa e compliance\"],[\"Rehydrate\",\"traz logs do archive de volta pro índice\",\"investigação de incidente antigo\"],[\"Archive search\",\"consulta o archive sem reidratar\",\"busca pontual no histórico\"],[\"Forwarding\",\"envia logs pra destino externo\",\"SIEM ou sistema da casa\"]]"
                    },
                    {
                        "type": "text",
                        "value": "## 4. Rehydrate e archive search: o log volta\n\nGuardar no bucket não seria útil se o log ficasse inacessível. Dois mecanismos trazem o histórico de volta:\n\n- **Rehydration**: o recorte selecionado do archive é recarregado no Datadog e volta a ser pesquisável no Log Explorer por um período, com uma tag marcando a origem.\n- **Archive search**: consulta o conteúdo arquivado **sem** recarregar nada no índice, respondendo perguntas pontuais sobre o passado longo.\n\nÉ o fecho do desenho econômico: pagar indexação só da janela quente, manter a fria no storage barato e trazer de volta sob demanda."
                    },
                    {
                        "type": "text",
                        "value": "## 5. Forwarding pra fora e export manual\n\nO **log forwarding** encaminha logs ingeridos pra **destinos externos**: SIEM corporativo (Splunk, Sentinel e afins), buckets de análise, endpoints HTTP. É o caminho quando a análise não é do Datadog e sim de outro sistema que precisa do fluxo.\n\nPra necessidade pontual, o **export manual** do Log Explorer baixa o resultado da busca corrente (CSV ou formato de API) sem qualquer configuração: é ferramenta de levantamento e relatório, não de pipeline contínuo."
                    },
                    {
                        "type": "text",
                        "value": "## 6. Resumo da aula\n\n- Archive manda todo log ingerido, indexado ou não, pro seu bucket em JSON comprimido.\n- Múltiplos archives com filtro de primeira correspondência; pega-tudo por último.\n- Retenção longa vive no bucket, não no índice; rehydrate e archive search trazem de volta.\n- Forwarding alimenta SIEM e sistemas externos; export manual resolve levantamento pontual."
                    }
                ],
                "questions": [
                    {
                        "statement": "A norma da empresa exige guardarmos logs de acesso por três anos, com busca esporádica. O índice atual guarda 15 dias. Qual peça entrega a retenção exigida?",
                        "difficulty": "facil",
                        "explanation": "Retenção longa com busca esporádica é papel do archive: todo log ingerido segue para o bucket da própria conta, que pode ter política de anos ou classe fria. Esticar a retenção do índice pagaria indexação de três anos à toa.",
                        "options": [
                            {
                                "text": "Archive no bucket da própria conta",
                                "isCorrect": true
                            },
                            {
                                "text": "Índice com retenção configurada em anos",
                                "isCorrect": false
                            },
                            {
                                "text": "Export manual mensal da busca de acesso",
                                "isCorrect": false
                            },
                            {
                                "text": "Live Tail aberto durante o expediente",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Quais logs o archive do Datadog encaminha para o bucket configurado?",
                        "difficulty": "facil",
                        "explanation": "O archive recebe todos os logs ingeridos, indexados ou não, porque roda na ingestão como as métricas geradas. Nem exclusion filter nem índice separado mudam o que chega ao bucket.",
                        "options": [
                            {
                                "text": "Todo log ingerido, indexado ou não",
                                "isCorrect": true
                            },
                            {
                                "text": "Somente os logs indexados no Datadog",
                                "isCorrect": false
                            },
                            {
                                "text": "Somente logs de serviços em produção",
                                "isCorrect": false
                            },
                            {
                                "text": "Somente o que casar com filtro obrigatório",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Cenário: um incidente de seis meses atrás precisa ser reconstruído, os logs daquele período estão no archive do S3 e não no índice. Como trazê-los de volta pra investigação no Log Explorer?",
                        "difficulty": "medio",
                        "explanation": "A rehydration recarrega o recorte selecionado do archive de volta ao índice por um período, tornando os logs pesquisáveis de novo no Explorer. Archive search consulta sem recarregar, e os demais caminhos não tocam no histórico.",
                        "options": [
                            {
                                "text": "Rehydration do recorte do archive escolhido",
                                "isCorrect": true
                            },
                            {
                                "text": "Archive search com a mesma query do incidente",
                                "isCorrect": false
                            },
                            {
                                "text": "Forwarding do bucket para um SIEM externo",
                                "isCorrect": false
                            },
                            {
                                "text": "Export manual da busca dos últimos 15 dias",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Cenário: dois archives configurados, o primeiro com filtro env:prod e o segundo sem filtro algum. O que determina para qual bucket vai um log de env:prod?",
                        "difficulty": "medio",
                        "explanation": "A rotação de archives é por primeira correspondência: o log entra no primeiro archive cujo filtro casa, então o log de prod vai no primeiro bucket e o pega-tudo sem filtro recebe o resto. Sem essa ordem, o pega-tudo engoliria tudo.",
                        "options": [
                            {
                                "text": "Ordem da lista: o primeiro filtro que casa",
                                "isCorrect": true
                            },
                            {
                                "text": "O bucket com mais espaço livre no momento",
                                "isCorrect": false
                            },
                            {
                                "text": "O archive mais recente criado na organização",
                                "isCorrect": false
                            },
                            {
                                "text": "O balanceamento round robin entre os dois",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Cenário: o time de segurança da empresa mantém um SIEM próprio que precisa ingerir o fluxo de logs de firewall continuamente, no pipeline deles, sem passar pelo índice do Datadog. Qual caminho?",
                        "difficulty": "dificil",
                        "explanation": "Entrega contínua de logs a sistema externo é papel do forwarding, que encaminha os logs ingeridos ao destino configurado, como o SIEM. Archive guarda no seu bucket para retenção e export manual é pontual, nenhum alimenta pipeline de terceiro em fluxo.",
                        "options": [
                            {
                                "text": "Log forwarding configurado para o SIEM",
                                "isCorrect": true
                            },
                            {
                                "text": "Archive sem filtro no bucket do SIEM",
                                "isCorrect": false
                            },
                            {
                                "text": "Export manual diário da busca de firewall",
                                "isCorrect": false
                            },
                            {
                                "text": "Rehydrate semanal do último recorte",
                                "isCorrect": false
                            }
                        ]
                    }
                ]
            },
            {
                "titulo": "O custo dos logs e o controle dele",
                "blocks": [
                    {
                        "type": "text",
                        "value": "# O custo dos logs e o controle dele\n\nA última aula do módulo amarra o fio que puxamos desde o módulo 1: log custa, e a conta tem duas pontas. **Ingestão** é o que entra na plataforma; **indexação** é o que fica pesquisável. Cada ponta tem suas alavancas de controle, e a prova adora pedir a alavanca certa para o corte certo."
                    },
                    {
                        "type": "quote",
                        "value": "A prova cobra a distinção **ingestão contra indexação** e as alavancas: filtrar na origem e nível certo de DEBUG cortam o que entra; **exclusion filters** cortam o que fica indexado; métricas geradas e archives preservam o valor do log que sai do índice. A mentalidade: pagar pelo que se busca."
                    },
                    {
                        "type": "text",
                        "value": "## 1. Ingestão contra indexação\n\n- **Ingestão**: todo byte de log que entra na plataforma, vindo do Agent, de encaminhadores de nuvem ou da API. É o volume total enviado.\n- **Indexação**: o subconjunto que fica guardado nos índices, pesquisável no Log Explorer, com retenção configurável.\n\nA consequência prática: dá pra ingerir muito e indexar pouco, mas não existe indexar sem ingerir. Métricas geradas e archives são calculados na ingestão, então continuam funcionando mesmo quando o log não é indexado: o valor sai antes do corte."
                    },
                    {
                        "type": "table",
                        "value": "[[\"Conceito\",\"O que é\",\"Alavanca de controle\"],[\"Ingestão\",\"tudo o que entra na plataforma\",\"filtrar na origem e nível de log\"],[\"Indexação\",\"o que fica pesquisável no índice\",\"exclusion filters e retenção\"],[\"Métrica gerada\",\"série derivada na ingestão\",\"group by de baixa cardinalidade\"],[\"Archive\",\"cópia no seu bucket\",\"política de vida do bucket\"]]"
                    },
                    {
                        "type": "text",
                        "value": "## 2. Exclusion filters: cortando a indexação\n\nO **exclusion filter** vive no índice e descarta, na ingestão, os logs que casam com a query: o log de healthcheck aos mil por minuto, o access log de robo de busca, o debug de biblioteca falante. O log segue ingerido (alimenta métricas geradas e vai pro archive), mas **não ocupa índice** e não é pesquisável.\n\nÉ a alavanca preferencial do corte de indexação porque é cirúrgica: a query do filtro usa a mesma sintaxe do Explorer, e o filtro mostra a proporção de logs que casam antes de você aplicá-lo. Contrapartida a lembrar: log fora do índice é invisível para busca e para monitores de log."
                    },
                    {
                        "type": "quote",
                        "value": "A armadilha da conta: exclusion filter corta indexação, não ingestão. Se o problema é o volume que entra na plataforma, a alavanca é filtrar na origem, no Agent ou na aplicação, antes de o log ser enviado."
                    },
                    {
                        "type": "text",
                        "value": "## 3. Filtragem na origem e o nível certo de DEBUG\n\nPara cortar a ingestão em si, o filtro tem que atuar **antes do envio**:\n\n1. **Na aplicação**: emitir seletivamente (assunto do módulo 1), sem loop interno logando mil vezes por segundo.\n2. **No Agent**: a configuração de coleta filtra na origem com exclusões por fonte, container ou atributo (assunto do módulo 2).\n3. **No nível**: DEBUG em produção só pontualmente durante diagnóstico; o piso normal é INFO. DEBUG esquecido ligado é o clássico da conta dobrada."
                    },
                    {
                        "type": "text",
                        "value": "## 4. O desenho econômico completo\n\nCom as peças do módulo na mão, o desenho que a prova descreve como boa prática:\n\n1. **Filtrar na origem** o que nunca teve valor (ruído de biblioteca, loop interno): corta ingestão e tudo que vem depois.\n2. **Excluir da indexação** o que tem valor de série mas não de busca (healthcheck, access de robô): a métrica gerada continua, o índice alivia.\n3. **Indexar** o que se busca no dia a dia, com retenção ajustada ao uso real.\n4. **Arquivar tudo** no bucket próprio pra compliance e história longa.\n\nA mentalidade que resume: **pagar pelo que se busca**. Busca é o recurso caro; métrica agregada e arquivo frio são os baratos."
                    },
                    {
                        "type": "text",
                        "value": "## 5. Retenção e as outras contas\n\nA **retenção do índice** é configurável por índice: janela quente maior custa mais indexação acumulada. A pergunta que orienta o ajuste é de uso: qual a última vez que alguém buscou um log de 45 dias nesse índice? Se a resposta é nunca, a janela encolhe e o archive cobre o longo prazo.\n\nAs demais contas do módulo entram no mesmo raciocínio: cardinalidade do group by em métricas geradas (série por combinação de valores) e volume do archive (storage do bucket, que é ordens de magnitude mais barato que índice)."
                    },
                    {
                        "type": "text",
                        "value": "## 6. Resumo da aula\n\n- Ingestão é o que entra; indexação é o que fica pesquisável; dá pra ingerir sem indexar.\n- Exclusion filter corta indexação com query do Explorer; log excluído ainda alimenta métrica e archive.\n- Corte de ingestão é na origem: filtro no Agent, emissão seletiva, DEBUG pontual.\n- Desenho econômico: filtrar, excluir, indexar o que se busca, arquivar tudo.\n- Pagar pelo que se busca: índice é o recurso caro da conta."
                    }
                ],
                "questions": [
                    {
                        "statement": "Qual é a diferença entre ingestão e indexação de logs no Datadog?",
                        "difficulty": "facil",
                        "explanation": "Ingestão é todo log que entra na plataforma; indexação é o subconjunto que fica pesquisável nos índices com retenção configurável. Por isso dá pra ingerir sem indexar, mas nunca indexar sem ingerir.",
                        "options": [
                            {
                                "text": "Ingestão é o que entra; indexação é a busca",
                                "isCorrect": true
                            },
                            {
                                "text": "Ingestão é do Agent; indexação é da nuvem",
                                "isCorrect": false
                            },
                            {
                                "text": "Ingestão é métrica; indexação é log bruto",
                                "isCorrect": false
                            },
                            {
                                "text": "São nomes diferentes do mesmo volume cobrado",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Uma tag de healthcheck gera enorme volume indexado que ninguém busca. Qual recurso corta esse volume do índice com cirurgia, usando a sintaxe do Explorer?",
                        "difficulty": "facil",
                        "explanation": "O exclusion filter no índice descarta na ingestão os logs que casam com a query, tirando-os da indexação sem parar a coleta. Filtrar no Agent cortaria também métrica e archive, e retenção só muda o prazo.",
                        "options": [
                            {
                                "text": "Exclusion filter com query da tag",
                                "isCorrect": true
                            },
                            {
                                "text": "Filtro de coleta no Agent do host",
                                "isCorrect": false
                            },
                            {
                                "text": "Redução da retenção do índice",
                                "isCorrect": false
                            },
                            {
                                "text": "Downtime do monitor de healthcheck",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Cenário: o time precisa da taxa por minuto da tag de healthcheck em dashboard, mas não quer pagar indexação desse log. Qual combinação entrega o corte sem perder a série?",
                        "difficulty": "medio",
                        "explanation": "A métrica gerada é calculada na ingestão e segue alimentada mesmo com o log fora do índice, então exclusion filter mais métrica gerada corta a indexação e mantém o dashboard. Filtrar na origem derrubaria também a métrica.",
                        "options": [
                            {
                                "text": "Exclusion filter no índice e métrica gerada da query",
                                "isCorrect": true
                            },
                            {
                                "text": "Filtro na origem do Agent e dashboard de log stream",
                                "isCorrect": false
                            },
                            {
                                "text": "Retenção de um dia no índice e Live Tail gravado",
                                "isCorrect": false
                            },
                            {
                                "text": "Downtime eterno e widget de top values do índice",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "A conta que estourou é a de ingestão: volume demais entrando na plataforma, não o preço do índice. Qual alavanca ataca diretamente a ingestão?",
                        "difficulty": "medio",
                        "explanation": "Só o que não é enviado deixa de ser ingerido: filtrar na origem (Agent ou aplicação) e desligar DEBUG cortam a entrada. Exclusion filter age depois, na indexação, e retenção e archive mexem em outras pontas da conta.",
                        "options": [
                            {
                                "text": "Filtrar na origem, no Agent ou na aplicação",
                                "isCorrect": true
                            },
                            {
                                "text": "Adicionar exclusion filters nos índices",
                                "isCorrect": false
                            },
                            {
                                "text": "Encurtar a retenção do índice principal",
                                "isCorrect": false
                            },
                            {
                                "text": "Mandar o archive pra classe de storage fria",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Cenário: para conter a conta, o time avalia quatro medidas: desligar o DEBUG esquecido em produção, excluir da indexação o access log de robôs, encurtar a retenção do índice de auditoria de 90 para 15 dias e criar métrica gerada antes de excluir os logs de healthcheck. Qual leitura a prova faz desse plano?",
                        "difficulty": "dificil",
                        "explanation": "O plano está correto e completo: as medidas cortam ingestão (DEBUG), indexação (robôs e retenção, com o archive cobrindo a história longa da auditoria) e preservam o valor em série dos healthcheck com a métrica gerada antes da exclusão. É o desenho de pagar pelo que se busca em ação.",
                        "options": [
                            {
                                "text": "Correto: corta ingestão, indexação e preserva as séries",
                                "isCorrect": true
                            },
                            {
                                "text": "Errado, pois exclusion filter também corta a ingestão",
                                "isCorrect": false
                            },
                            {
                                "text": "Errado, pois métrica gerada exige log indexado",
                                "isCorrect": false
                            },
                            {
                                "text": "Errado, pois archive só aceita log indexado antes",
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
                "titulo": "Logs que não chegam",
                "blocks": [
                    {
                        "type": "text",
                        "value": "# Logs que não chegam\n\nO último domínio do guia oficial se chama Log Troubleshooting e começa pelo sintoma mais comum do dia a dia: o log existe no host e não aparece no Datadog. Esta aula monta o checklist de diagnóstico na ordem que a prova espera, do liga da coleta ao filtro que descarta na ingestão."
                    },
                    {
                        "type": "quote",
                        "value": "A prova cobra a **ordem do checklist**: coleta ativada, arquivo e permissão, restart, contêiner e por fim exclusão na ingestão. Dado o sintoma, escolher a primeira verificação certa é a questão inteira."
                    },
                    {
                        "type": "text",
                        "value": "## 1. O caminho que o log percorre\n\nAntes do checklist, o mapa do percurso. Um log coletado pelo Agent passa por cinco estações:\n\n1. **Emissão**: a aplicação escreve no arquivo, no stdout ou envia ao syslog.\n2. **Coleta**: o Agent (ou um encaminhador de nuvem) lê o log na origem.\n3. **Encaminhamento**: o Agent envia ao Datadog pela saída HTTPS.\n4. **Ingestão**: o log entra, passa pelos pipelines e pode ser cortado por um exclusion filter antes da indexação.\n5. **Indexação e busca**: o log sobrevive num índice e aparece no Log Explorer.\n\nCada sintoma mora numa estação diferente: o log que não sai do host é coleta; o que sai e não aparece é ingestão. O `datadog-agent status` é o ponto de observação entre a segunda e a terceira estação."
                    },
                    {
                        "type": "code",
                        "value": "```bash\n# Retrato da coleta de logs: a seção Logs Agent do status\nsudo datadog-agent status | grep -A 15 \"Logs Agent\"\n\n# Journal do serviço: erros de inicialização e de envio\nsudo journalctl -u datadog-agent -n 50\n```"
                    },
                    {
                        "type": "text",
                        "value": "## 2. O checklist em ordem\n\nDiante de um log que não chega, a sequência canônica vai da configuração mais básica à mais escondida:\n\n1. **A coleta de logs está ativada?** O campo `logs_enabled` no `datadog.yaml` (ou a env `DD_LOGS_ENABLED`) liga o coletor de logs do Agent. Desligado, nenhum conf.d de log funciona.\n2. **O conf.d aponta o path certo?** A fonte em `/etc/datadog-agent/conf.d/<fonte>.d/conf.yaml` precisa da seção `logs:` com `type: file` e o `path` exato do arquivo.\n3. **O dd-agent tem permissão de leitura?** O usuário `dd-agent` precisa ler o arquivo e o diretório do caminho.\n4. **O Agent foi reiniciado?** Configuração de log editada sem restart não vale nada.\n5. **O contêiner está sendo coletado?** No cluster, a coleta de logs de contêiner precisa estar ativa no Agent do node.\n6. **Alguém cortou na ingestão?** Um exclusion filter do índice pode estar jogando o log fora depois da entrega.\n\nA ordem importa porque cada passo elimina uma família de causa: os quatro primeiros são do host, o quinto é do cluster, o sexto é da plataforma."
                    },
                    {
                        "type": "table",
                        "value": "[[\"Passo\",\"Verificação\",\"Sinal de que é ali\"],[\"1\",\"logs_enabled no datadog.yaml\",\"seção Logs Agent vazia ou ausente\"],[\"2\",\"path na seção logs: do conf.d\",\"fonte não aparece no status\"],[\"3\",\"permissão de leitura do dd-agent\",\"erro de permissão no agent.log\"],[\"4\",\"restart depois de editar\",\"mudou o YAML e nada mudou\"],[\"5\",\"coleta de contêiner ativa\",\"pod sem logs, host com logs\"],[\"6\",\"exclusion filters do índice\",\"Logs Agent entrega e o Explorer não mostra\"]]"
                    },
                    {
                        "type": "text",
                        "value": "## 3. Passo 1: ligar a coleta\n\nO coletor de logs do Agent é um recurso que vem desligado por padrão. O liga é o campo `logs_enabled` no `datadog.yaml` (env `DD_LOGS_ENABLED` em contêiner):\n\n```yaml\n# /etc/datadog-agent/datadog.yaml\nlogs_enabled: true\n```\n\nSem isso, os conf.d de integração com seção `logs:` são ignorados e a seção Logs Agent do `status` nem existe. É o primeiro item do checklist porque é o mais barato de conferir e o mais silencioso quando errado."
                    },
                    {
                        "type": "code",
                        "value": "```yaml\n# /etc/datadog-agent/conf.d/pagamento.d/conf.yaml\nlogs:\n  - type: file\n    path: /var/log/app/pagamento.log\n    service: pagamento\n    source: pagamento\n```\n\n```bash\n# O dd-agent consegue ler o arquivo?\nsudo -u dd-agent head -1 /var/log/app/pagamento.log\n\n# Dono e modo do arquivo\nls -l /var/log/app/pagamento.log\n```"
                    },
                    {
                        "type": "text",
                        "value": "## 4. Passos 2 e 3: o path e a permissão\n\nDois erros dominam esta etapa. O **path errado**: digitação, diretório diferente do que a aplicação usa, ou arquivo que só nasce depois que a aplicação escreve. E a **permissão**: muitos arquivos de log pertencem ao root com modo restrito, e o Agent roda como usuário `dd-agent`, que precisa ler o arquivo e atravessar o diretório.\n\nO teste direto é o `sudo -u dd-agent head -1` do bloco acima: se falha com Permission denied, o Agent também não lê. O ajuste vem do grupo do arquivo ou da ACL; o erro fica registrado no `/var/log/datadog/agent.log` e a fonte não aparece na seção Logs Agent do status."
                    },
                    {
                        "type": "text",
                        "value": "## 5. Passo 4: o restart\n\nToda edição de configuração do Agent, no `datadog.yaml` ou no conf.d, só vale depois de `sudo systemctl restart datadog-agent`. A questão clássica descreve alguém que corrigiu o path, conferiu a permissão e nada mudou: faltou o restart. Em contêiner, mudança via variável de ambiente exige recriar o pod, que é o restart daquele mundo."
                    },
                    {
                        "type": "text",
                        "value": "## 6. Passo 5: contêineres\n\nNo Docker e no Kubernetes, o Agent do node coleta o stdout dos contêineres, com a autodiscovery e a label `com.datadoghq.ad.logs` fazendo o papel da seção `logs:` do conf.d; coletar todos os contêineres é a opção `logs_config.container_collect_all` do Agent. Quando os logs de um pod não vêm, confirme que a coleta de logs do Agent de contêiner está ativa e que a aplicação emite no stdout. Aplicação gravando em arquivo dentro do contêiner é o caso que exige a label com o path do arquivo."
                    },
                    {
                        "type": "text",
                        "value": "## 7. Passo 6: cortado na ingestão\n\nO log pode ter sido entregue com sucesso e mesmo assim não aparecer: um **exclusion filter** do índice descarta, antes da indexação, tudo que casa com a query dele. O sinal é a disparidade entre o que a seção Logs Agent entrega e o que o Explorer mostra. Confira os filtros do índice de destino e, se o log é ruidoso de fato, o caminho econômico é filtrar na origem ou no Agent em vez de pagar a entrega pra descartar no fim da linha."
                    },
                    {
                        "type": "quote",
                        "value": "Quando o checklist do host inteiro passa e o mistério continua, é hora do `datadog-agent flare`: o pacote de configuração e logs do Agent, com segredos mascarados, que abre caminho pro suporte do Datadog."
                    },
                    {
                        "type": "text",
                        "value": "## 8. Resumo da aula\n\n- Mapa do percurso: emissão, coleta, encaminhamento, ingestão, indexação; cada sintoma mora numa estação.\n- Checklist em ordem: logs_enabled, path do conf.d, permissão do dd-agent, restart, contêiner, exclusion filter.\n- `datadog-agent status` mostra a seção Logs Agent; `journalctl -u datadog-agent` o serviço; `flare` vai pro suporte.\n- Permissão se testa com `sudo -u dd-agent`; editou configuração, reinicia o Agent.\n- Entregue e não indexado aponta pro exclusion filter do índice."
                    }
                ],
                "questions": [
                    {
                        "statement": "Os logs de um host não aparecem no Log Explorer e o time quer ver o estado da coleta de logs no próprio Agent. Qual comando mostra isso?",
                        "difficulty": "facil",
                        "explanation": "O `datadog-agent status` traz a seção Logs Agent com cada fonte configurada, o arquivo seguido e os erros de leitura. O flare empacota diagnóstico pro suporte, o journalctl lê o log do serviço e o health devolve um veredito curto.",
                        "options": [
                            {
                                "text": "datadog-agent status, na seção Logs Agent",
                                "isCorrect": true
                            },
                            {
                                "text": "datadog-agent flare, que empacota tudo pro suporte",
                                "isCorrect": false
                            },
                            {
                                "text": "journalctl -u datadog-agent, que lê o journal",
                                "isCorrect": false
                            },
                            {
                                "text": "datadog-agent health, que resume o estado",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Nenhum log de arquivo chega de um host e a seção Logs Agent nem existe no status. Qual é a primeira verificação do checklist?",
                        "difficulty": "facil",
                        "explanation": "Sem a seção Logs Agent no status, a coleta de logs não está ativada: o campo `logs_enabled` no datadog.yaml é o primeiro passo do checklist. Régua de tempo, dashboard e plano da conta vêm depois de o log existir na plataforma.",
                        "options": [
                            {
                                "text": "Se a coleta de logs está ativada no Agent",
                                "isCorrect": true
                            },
                            {
                                "text": "Se o plano da conta inclui a ingestão de logs",
                                "isCorrect": false
                            },
                            {
                                "text": "Se o Log Explorer está com a régua de tempo correta",
                                "isCorrect": false
                            },
                            {
                                "text": "Se existe um dashboard com widget de logs",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "O arquivo /var/log/app/app.log pertence ao root com modo 600 e o usuário do Agent não lê o diretório. Como confirmar que a permissão é o problema?",
                        "difficulty": "medio",
                        "explanation": "O Agent roda como usuário dd-agent, então o teste direto é ler o arquivo com esse usuário: `sudo -u dd-agent head -1` no arquivo. Permission denied confirma a causa, e o erro também aparece no agent.log.",
                        "options": [
                            {
                                "text": "Rodar head no arquivo como usuário dd-agent",
                                "isCorrect": true
                            },
                            {
                                "text": "Trocar o dono do arquivo pro usuário root",
                                "isCorrect": false
                            },
                            {
                                "text": "Reinstalar o Agent com usuário administrador",
                                "isCorrect": false
                            },
                            {
                                "text": "Copiar o arquivo para dentro do conf.d do Agent",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "O engenheiro corrigiu o path no conf.d da fonte de logs, conferiu a permissão e nada mudou no Explorer. O que faltou fazer?",
                        "difficulty": "medio",
                        "explanation": "O Agent lê a configuração ao iniciar: edição de conf.d sem reiniciar o serviço não aplica nada. O `systemctl restart datadog-agent` faz a nova fonte valer, e só depois vale conferir a seção Logs Agent.",
                        "options": [
                            {
                                "text": "Reiniciar o Agent para aplicar a configuração",
                                "isCorrect": true
                            },
                            {
                                "text": "Trocar o índice de destino dos logs no pipeline",
                                "isCorrect": false
                            },
                            {
                                "text": "Esperar a rotação do arquivo de log",
                                "isCorrect": false
                            },
                            {
                                "text": "Recriar a API key da conta no Datadog",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "A seção Logs Agent do status mostra a fonte entregando logs, mas nada do serviço aparece no Explorer. Qual é a próxima parada do checklist?",
                        "difficulty": "dificil",
                        "explanation": "Entrega confirmada pelo Agent com ausência no Explorer aponta pra depois da ingestão: os exclusion filters do índice cortam o que casa com a query antes da indexação. Path, logs_enabled e permissão são etapas anteriores que o status já mostrou sadias.",
                        "options": [
                            {
                                "text": "Os exclusion filters do índice que recebe os logs",
                                "isCorrect": true
                            },
                            {
                                "text": "O path do arquivo de log no conf.d da integração",
                                "isCorrect": false
                            },
                            {
                                "text": "O campo logs_enabled no datadog.yaml do host",
                                "isCorrect": false
                            },
                            {
                                "text": "A permissão de leitura do dd-agent no arquivo",
                                "isCorrect": false
                            }
                        ]
                    }
                ]
            },
            {
                "titulo": "Atrasados, duplicados e sem parse",
                "blocks": [
                    {
                        "type": "text",
                        "value": "# Atrasados, duplicados e sem parse\n\nTrês sintomas completam o domínio Log Troubleshooting: o log chega tarde, chega duas vezes ou chega sem os campos que a busca espera. Cada um tem uma causa canônica e um comando ou tela que confirma."
                    },
                    {
                        "type": "quote",
                        "value": "Casamentos que a prova cobra: **atraso** é buffer e volume, lido com o date remapper em mente; **duplicado** são duas fontes no mesmo arquivo; **sem parse** é Grok que não casa ou remapper apontando atributo que não existe."
                    },
                    {
                        "type": "text",
                        "value": "## 1. Atrasados: buffer e volume\n\nO log atrasa quando o caminho entre a origem e a ingestão segura o evento. As duas causas comuns:\n\n- **Volume alto**: a produção de logs supera a entrega e a fila do Agent ou do encaminhador cresce; o log chega, mas sempre atrás do fato.\n- **Queda de rede**: durante a desconexão o buffer local enche, e na reconexão o acúmulo despeja de uma vez.\n\nO sintoma clássico da segunda é a **rajada pós-reconexão aparecendo como spike** no volume de ingestão, minutos ou horas depois dos eventos. Não é a aplicação que explodiu: é o buffer descarregando."
                    },
                    {
                        "type": "text",
                        "value": "## 2. A hora do fato contra a hora de recepção\n\nTodo log carrega duas horas: a **hora do fato**, quando o evento aconteceu na origem, e a **hora de recepção**, quando o Datadog recebeu. Com buffer no caminho elas divergem, e a linha do tempo da investigação depende de qual delas vale.\n\nO **date remapper** é o processor que define qual atributo é a data oficial do log. Com ele apontando o campo certo, o log volta no tempo e aparece na hora do fato, mesmo chegando depois. Sem ele, vale a hora de recepção: a rajada do buffer fica amontoada no momento do despejo e a reconstrução do incidente sai torta.\n\nAção prática: diante de logs todos carimbados na mesma hora ou de um spike suspeito de ingestão, confira se o pipeline da fonte tem date remapper apontando um atributo que existe, com o formato que a aplicação emite."
                    },
                    {
                        "type": "table",
                        "value": "[[\"Sintoma\",\"Causa canônica\",\"Onde confirmar\"],[\"Atraso constante\",\"volume acima da entrega\",\"status do Agent e fila do forwarder\"],[\"Rajada depois da queda\",\"buffer despejado na reconexão\",\"volume de ingestão e date remapper\"],[\"Duplicado exato\",\"duas fontes no mesmo arquivo\",\"busca por timestamp e mensagem\"],[\"Campo não extraído\",\"regra Grok que não casa\",\"simulador de regra na UI\"],[\"Atributo não mapeado\",\"remapper apontando campo ausente\",\"pipeline com amostra do log\"]]"
                    },
                    {
                        "type": "text",
                        "value": "## 3. Duplicados: duas fontes no mesmo arquivo\n\nO log duplicado quase nunca é bug: são **duas fontes coletando o mesmo arquivo**. O caso clássico em nuvem é o Agent do host coletando `/var/log/app/app.log` enquanto um encaminhador de conta, como o forwarder de Lambda ou o Firehose, entrega os mesmos eventos por outro caminho. Cada entrega vem com identidade de origem diferente e o Explorer mostra o evento duas vezes.\n\nO rastro característico: **mesmo timestamp e mesma mensagem aparecendo em hosts ou origens diferentes**. Busque um trecho único da mensagem, compare os campos de origem das ocorrências e desligue uma das fontes (ou exclua o arquivo de uma delas) em vez de tentar deduplicar depois."
                    },
                    {
                        "type": "text",
                        "value": "## 4. Sem parse: a regra Grok que não casa\n\nO log chega, aparece no Explorer, mas o campo que o time filtra não existe: o parse não extraiu. A causa número um é a **regra Grok que não casa com a linha**: o formato mudou, a linha ganhou um pedaço a mais ou o padrão esperava outro separador. Quando a regra não casa, o log segue como mensagem crua, sem os atributos.\n\nO teste canônico é o **simulador da UI**: no pipeline, cole uma amostra real da linha e rode a regra; a tela mostra o que casa e o que fica de fora, atributo por atributo. É mais rápido e mais honesto que editar a regra às cegas."
                    },
                    {
                        "type": "code",
                        "value": "```text\n# Regra do Grok Parser no pipeline\nregra_pagamento %{word:nivel} %{data:mensagem} id=%{integer:cartao_id}\n\n# Amostra que casa com a regra:\nINFO pagamento aprovado id=9912\n\n# Amostra que NAO casa (id antes da mensagem, texto extra no fim):\nINFO id=9912 pagamento aprovado apos 3 tentativas\n# -> log entra crú, sem nivel nem cartao_id\n```"
                    },
                    {
                        "type": "text",
                        "value": "## 5. Remapper apontando atributo que não existe\n\nA segunda causa do sem parse é mais sutil: o Grok casa, o atributo nasce, mas o **remapper aponta outro nome**. Um date remapper configurado pro atributo `timestamp` quando o parser extraiu `data_evento` não quebra nada visivelmente: o log chega, aparece, e só a hora oficial fica errada, valendo a de recepção. O mesmo acontece com status remapper apontando `level` quando o atributo se chama `nivel`.\n\nDiagnóstico em dois passos: abra um log da fonte no Explorer e veja quais atributos existem de fato; depois abra o pipeline e confira, remapper por remapper, se o atributo apontado existe naquela amostra."
                    },
                    {
                        "type": "quote",
                        "value": "Pegadinha recorrente: log na tela, campo ausente. Separe as camadas antes de culpar a coleta: chegou é coleta sã; sem atributo é pipeline; com hora errada é date remapper."
                    },
                    {
                        "type": "text",
                        "value": "## 6. Resumo da aula\n\n- Atraso é buffer e volume; a rajada pós-reconexão parece spike de ingestão e o date remapper devolve o log pra hora do fato.\n- Hora do fato contra hora de recepção: o date remapper define qual vale como oficial.\n- Duplicado: duas fontes no mesmo arquivo; ache pelo mesmo timestamp e mensagem em origens diferentes.\n- Sem parse: Grok que não casa, testado no simulador da UI; ou remapper apontando atributo inexistente.\n- Log cru aberto no Explorer mostra os atributos que existem; o pipeline mostra o que cada processor espera."
                    }
                ],
                "questions": [
                    {
                        "statement": "Logs de um serviço estão chegando exatamente duas vezes no Explorer. Qual é a causa canônica?",
                        "difficulty": "facil",
                        "explanation": "Duplicata quase sempre são duas fontes coletando o mesmo arquivo, como o Agent do host e um encaminhador de nuvem entregando os mesmos eventos. Restart curto, retenção e abas abertas não duplicam evento na ingestão.",
                        "options": [
                            {
                                "text": "Duas fontes coletando o mesmo arquivo",
                                "isCorrect": true
                            },
                            {
                                "text": "O Agent reiniciando em intervalos curtos",
                                "isCorrect": false
                            },
                            {
                                "text": "O índice com retenção dobrada",
                                "isCorrect": false
                            },
                            {
                                "text": "O Live Tail aberto em duas abas",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Depois de um período de instabilidade de rede, os logs do incidente aparecem amontoados na hora em que a conexão voltou, e não na hora dos eventos. O que explica e o que corrige a linha do tempo?",
                        "difficulty": "facil",
                        "explanation": "O buffer acumulou durante a queda e despejou na reconexão, e sem date remapper vale a hora de recepção. Com o date remapper apontando o atributo de data certo, cada log volta pra hora do fato e a linha do tempo se corrige.",
                        "options": [
                            {
                                "text": "Buffer na reconexão; date remapper fixa a hora do fato",
                                "isCorrect": true
                            },
                            {
                                "text": "Fuso do servidor errado; status remapper redefine a hora",
                                "isCorrect": false
                            },
                            {
                                "text": "Relógio do Agent adiantado; restart do serviço resolve",
                                "isCorrect": false
                            },
                            {
                                "text": "Duplicação de fonte; exclusion filter corta a rajada",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Como identificar a origem de logs duplicados na busca do Explorer?",
                        "difficulty": "medio",
                        "explanation": "A assinatura da duplicata é o mesmo timestamp e a mesma mensagem aparecendo em hosts ou origens diferentes, o rastro de duas coletas sobre o mesmo arquivo. Mensagens distintas no mesmo host indicam outra coisa, não duplicata.",
                        "options": [
                            {
                                "text": "Mesmo timestamp e mensagem em origens diferentes",
                                "isCorrect": true
                            },
                            {
                                "text": "Mensagens distintas dentro do mesmo host coletor",
                                "isCorrect": false
                            },
                            {
                                "text": "Status sempre error nos dois eventos",
                                "isCorrect": false
                            },
                            {
                                "text": "Volume de ingestão caindo pela metade",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "O campo cartao_id não existe nos logs apesar do Grok Parser configurado no pipeline da fonte. Qual é a primeira ação?",
                        "difficulty": "medio",
                        "explanation": "A causa provável é a regra que não casa com a linha atual, e o simulador da UI mostra exatamente o que casa e o que fica fora usando uma amostra real. Reinstalar Agent, trocar índice ou mexer em retenção não mexem no parse.",
                        "options": [
                            {
                                "text": "Colar amostra da linha no simulador de regra",
                                "isCorrect": true
                            },
                            {
                                "text": "Reinstalar o Agent no host de origem",
                                "isCorrect": false
                            },
                            {
                                "text": "Criar um índice novo só pros logs do serviço",
                                "isCorrect": false
                            },
                            {
                                "text": "Trocar a retenção do índice atual",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "O pipeline tem date remapper apontando o atributo timestamp, mas o Grok extrai a data como data_evento. Qual é o sintoma?",
                        "difficulty": "dificil",
                        "explanation": "O remapper aponta um atributo que não existe, então a data oficial não é definida e o log cai na hora de recepção. Nada quebra visivelmente: o log chega, aparece, e só a linha do tempo sai errada.",
                        "options": [
                            {
                                "text": "O log usa a hora de recepção como oficial",
                                "isCorrect": true
                            },
                            {
                                "text": "O log é rejeitado pelo índice de destino",
                                "isCorrect": false
                            },
                            {
                                "text": "O log perde o campo message na íntegra",
                                "isCorrect": false
                            },
                            {
                                "text": "O status do log vira sempre error",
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
                        "value": "# Cenários de prova\n\nEsta aula junta a trilha inteira no formato da prova: um sintoma, quatro opções, uma correta. São oito cenários das áreas do guia, cada um resolvido por eliminação de distratores. Treine o método: marque o requisito do enunciado e jogue fora as opções que respondem outro problema."
                    },
                    {
                        "type": "quote",
                        "value": "Cenário de prova raramente é decoreba: é **casar sintoma com causa e primeira parada**. O distrator clássico é a resposta certa de outro problema: ficou bonita, mas responde outra pergunta."
                    },
                    {
                        "type": "table",
                        "value": "[[\"Sintoma\",\"Causa provável\",\"Primeira parada\"],[\"Logs de arquivo não aparecem\",\"path ou permissão no conf.d\",\"status e teste de leitura\"],[\"Logs de contêiner não vêm\",\"coleta de contêiner inativa\",\"config do Agent do node\"],[\"Logs da AWS não chegam\",\"Firehose ou Lambda mal configurado\",\"destino e função na nuvem\"],[\"Erro dominante sumido no ruído\",\"volume de baixo valor\",\"patterns no Explorer\"],[\"Custo de indexação alto\",\"tudo indexado sem filtro\",\"exclusion filter e métrica gerada\"],[\"Timestamp errado na linha do tempo\",\"date remapper ausente\",\"pipeline da fonte\"],[\"Busca não acha o log\",\"sintaxe ou prefixo @ errado\",\"query e prefixo @ usados\"]]"
                    },
                    {
                        "type": "text",
                        "value": "## 1. Cenários 1 e 2: arquivo e contêiner\n\n**Cenário 1: logs de arquivo não aparecem.** O conf.d existe, o Agent roda, nada chega. As causas dominantes são o **path errado** e a **permissão**: a conferência começa na seção Logs Agent do `status` e no teste `sudo -u dd-agent head -1` no arquivo. Elimine os distratores de plataforma (índice, pipeline, retenção): se a fonte nem aparece no status, o log nunca saiu do host.\n\n**Cenário 2: logs de contêiner não vêm.** O pod roda, o host reporta métricas, logs não. Primeira parada: a **coleta de logs de contêiner está ativa no Agent do node** e a aplicação emite no stdout. Aplicação gravando em arquivo dentro do contêiner exige a label `com.datadoghq.ad.logs` com o path. Elimine API key e rede: se as métricas do mesmo host chegaram, o caminho até o Datadog está são."
                    },
                    {
                        "type": "text",
                        "value": "## 2. Cenários 3 e 4: AWS e ruído\n\n**Cenário 3: logs da AWS não chegam.** Sem Agent no caminho, quem entrega é a nuvem: o **Kinesis Data Firehose** pro Datadog, o **Lambda Forwarder** ou a Lambda Extension. Mal configurados, nada vem: confira o destino do delivery stream, a função com as permissões e os log groups inscritos. Elimine os distratores de Agent (logs_enabled, permissão de arquivo): aqui o troubleshooting é na configuração da nuvem.\n\n**Cenário 4: o erro dominante sumiu no ruído.** Milhares de logs info por minuto e a falha real no meio. A ferramenta canônica é **patterns**, a agregação que agrupa linhas semelhantes e revela o padrão dominante e a exceção que foge dele. Elimine viver filtrando na mão e aumentar retenção: o problema é achar, não guardar."
                    },
                    {
                        "type": "text",
                        "value": "## 3. Cenários 5 e 6: custo e timestamp\n\n**Cenário 5: custo de indexação alto.** Duas alavancas canônicas juntas: o **exclusion filter** tira da indexação o que casa com a query, e a **métrica gerada de log** deriva o número que importa (contagem de erros, latência p95) a partir dos logs ingeridos, sem precisar indexar cada linha pra gráfico e alerta. Filtro no ruidoso, métrica pro sinal, monitor na métrica. Elimine aumentar retenção (custa mais) e só diminuir retenção (perde histórico sem cortar entrada).\n\n**Cenário 6: timestamp errado na linha do tempo.** Reconstrução de incidente com logs na hora errada: falta o **date remapper**, ou ele aponta atributo que não existe, e vale a hora de recepção. Confira o pipeline da fonte com uma amostra real. Elimine status remapper (resolve severidade, não hora) e régua do dashboard (muda o zoom da tela, não o carimbo do log)."
                    },
                    {
                        "type": "text",
                        "value": "## 4. Cenários 7 e 8: dado sensível e busca\n\n**Cenário 7: dados sensíveis no log.** Cartão, token ou senha escritos no evento. A resposta canônica é **ofuscar na origem**: mascarar ou filtrar o campo antes da coleta, no processamento da própria aplicação ou nas regras de processamento do Agent. Elimine as opções que tratam o sintoma depois do dado já ter viajado: indexar com retenção curta deixa o dado sensível indexado, e excluir na ingestão paga a entrega do segredo.\n\n**Cenário 8: a busca não acha o log que existe.** Sintaxe e facet: operadores em maiúsculo (`AND`, `OR`, `NOT`), facet existente pro atributo usado (`service:pagamento status:error`) e curinga onde cabe. Buscar atributo sem facet criado, ou texto livre com sintaxe de atributo, devolve vazio sem mensagem de erro. Elimine coleta: o log está na tela quando o filtro sai."
                    },
                    {
                        "type": "code",
                        "value": "```text\n# Cenário 8 em três conferências rápidas\nservice:pagamento status:error        # facet com valor exato\nservice:pagamento AND status:error    # operadores em maiúsculo\n*pagamento*                           # texto livre com curinga\n```"
                    },
                    {
                        "type": "quote",
                        "value": "Duas passadas de eliminação: primeiro fora as opções de categoria errada (host contra plataforma, nuvem contra Agent), depois fora as que resolvem outro sintoma. Sobrou uma: confira se ela responde ao requisito do enunciado."
                    },
                    {
                        "type": "text",
                        "value": "## 5. Resumo do método\n\n1. Leia o requisito antes das opções e marque a palavra que decide (não chega, caro, duplicado, hora errada).\n2. Escolha a primeira parada: status e teste de leitura pra arquivo, config do node pra contêiner, Firehose ou Lambda pra AWS.\n3. Ruído se resolve com patterns; custo com exclusion filter e métrica gerada; hora com date remapper; segredo com ofuscação na origem.\n4. Busca vazia com log existente é sintaxe ou facet, nunca coleta.\n5. Só sobra uma opção: confirme se ela responde ao requisito, não se é a sua favorita."
                    }
                ],
                "questions": [
                    {
                        "statement": "Logs de um arquivo no host não chegam e a fonte nem aparece na seção Logs Agent do status. Onde mora o problema?",
                        "difficulty": "facil",
                        "explanation": "Fonte ausente da seção Logs Agent significa que a coleta no host não subiu: path, permissão, logs_enabled ou restart. Índice, pipeline e retenção agem depois da entrega, que nem aconteceu.",
                        "options": [
                            {
                                "text": "Na configuração da coleta no host",
                                "isCorrect": true
                            },
                            {
                                "text": "No índice de destino do Datadog",
                                "isCorrect": false
                            },
                            {
                                "text": "No pipeline de processamento",
                                "isCorrect": false
                            },
                            {
                                "text": "Na retenção configurada do índice",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "O time está afogado em logs info e não acha a falha real entre milhares de linhas. Qual ferramenta agrega as linhas semelhantes e expõe a exceção?",
                        "difficulty": "facil",
                        "explanation": "Patterns agrupa linhas pela semelhança da mensagem e mostra o padrão dominante e o que foge dele, revelando o erro escondido no volume. Live Tail é stream, exclusion filter descarta e downtime silencia monitor: ninguém acha nada.",
                        "options": [
                            {
                                "text": "Patterns no Log Explorer",
                                "isCorrect": true
                            },
                            {
                                "text": "Exclusion filter do índice",
                                "isCorrect": false
                            },
                            {
                                "text": "Downtime no monitor de logs",
                                "isCorrect": false
                            },
                            {
                                "text": "Live Tail com filtro apertado",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Os logs de um serviço em AWS pararam de chegar e não há Agent no caminho. Qual é a primeira conferência?",
                        "difficulty": "medio",
                        "explanation": "Sem Agent, a entrega é da nuvem: Kinesis Data Firehose, Lambda Forwarder ou Lambda Extension. O destino do stream, a função e as permissões são o trio que falha; logs_enabled e dd-agent são distratores de outro mundo.",
                        "options": [
                            {
                                "text": "A configuração do Firehose ou do Lambda forwarder",
                                "isCorrect": true
                            },
                            {
                                "text": "A permissão de leitura do dd-agent nos arquivos",
                                "isCorrect": false
                            },
                            {
                                "text": "O campo logs_enabled no datadog.yaml do host",
                                "isCorrect": false
                            },
                            {
                                "text": "O restart do Agent do node mais próximo",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "O custo de indexação subiu com logs de healthcheck em massa. Qual par de ações reduz o custo mantendo o sinal de erro?",
                        "difficulty": "medio",
                        "explanation": "O exclusion filter tira da indexação as linhas ruidosas que casam com a query, e a métrica gerada de log deriva a contagem de erros sem indexar cada linha, alimentando gráfico e monitor. Retenção maior custa mais e índice novo com a mesma política só muda a casa do custo.",
                        "options": [
                            {
                                "text": "Exclusion filter no ruidoso e métrica gerada",
                                "isCorrect": true
                            },
                            {
                                "text": "Aumentar a retenção dos índices e reindexar tudo",
                                "isCorrect": false
                            },
                            {
                                "text": "Criar um índice novo com a mesma retenção",
                                "isCorrect": false
                            },
                            {
                                "text": "Mandar tudo pro Live Tail sem salvar nada",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Um log novo passou a carregar token de acesso em texto claro e o time precisa agir. Qual ação a prova considera a correta?",
                        "difficulty": "dificil",
                        "explanation": "Dado sensível se ofusca na origem, mascarando ou filtrando o campo antes da coleta, na aplicação ou nas regras de processamento do Agent. Retenção curta e query negativa deixam o segredo viajar e ser indexado antes de qualquer tratamento.",
                        "options": [
                            {
                                "text": "Ofuscar o campo na origem antes da coleta",
                                "isCorrect": true
                            },
                            {
                                "text": "Reduzir a retenção do índice para um dia",
                                "isCorrect": false
                            },
                            {
                                "text": "Excluir da busca com uma query negativa",
                                "isCorrect": false
                            },
                            {
                                "text": "Guardar o log só no archive da conta",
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
                        "value": "# Estratégia de prova\n\nConteúdo estudado, agora o jogo muda: conhecer o formato, o ritmo e as táticas da prova Log Management Fundamentals. Esta aula reúne os fatos oficiais do exame e a estratégia de execução nas duas horas."
                    },
                    {
                        "type": "quote",
                        "value": "Formato oficial: **2 horas**, **90 questões totais** sendo **75 pontuadas e 15 pré-teste**, somente múltipla escolha, **US$ 100**, em inglês, exame piloto, **seis domínios sem pesos publicados**. Cada um desses fatos já foi questão."
                    },
                    {
                        "type": "text",
                        "value": "## 1. O formato oficial\n\nA prova Log Management Fundamentals é um **exame piloto** da Datadog: 2 horas de duração e 90 questões no total, das quais **75 são pontuadas** e **15 são pré-teste** misturadas sem marcação, questões novas que o Datadog calibra sem valer nota. Todas as questões são de **múltipla escolha**, sem questões discursivas ou de laboratório. O exame custa **US$ 100** e é aplicado **em inglês**.\n\nDuas consequências práticas: você não sabe quais são as pré-teste, então cada questão merece o mesmo cuidado; e são 90 itens em 120 minutos, cerca de **80 segundos por questão**, ritmo que premia quem treinou contra o relógio."
                    },
                    {
                        "type": "table",
                        "value": "[[\"Item\",\"Fato oficial\"],[\"Duração\",\"2 horas\"],[\"Questões\",\"90 totais: 75 pontuadas e 15 pré-teste\"],[\"Tipo\",\"somente múltipla escolha\"],[\"Custo\",\"US$ 100\"],[\"Idioma\",\"inglês\"],[\"Natureza\",\"exame piloto\"],[\"Domínios\",\"seis, sem pesos publicados\"]]"
                    },
                    {
                        "type": "text",
                        "value": "## 2. Os seis domínios sem pesos\n\nO guia oficial descreve seis domínios: Logging Fundamentals, Log Collection, Log Searching & Filtering, Log Analysis, Log Utilization e Log Troubleshooting. **Nenhum peso é publicado**: a prova não anuncia quantas questões vêm de cada área, e apostar num domínio dominante é chute. A estratégia que decorre disso é cobrir as seis áreas com profundidade parecida, exatamente a ordem dos módulos 1 a 7 desta trilha.\n\nO guia também delimita o que **não cai**: programação, arquitetura de sistemas, testes, aplicações cross-product e Observability Pipelines. Questão que gira em torno desses temas está testando se você conhece o limite do exame."
                    },
                    {
                        "type": "text",
                        "value": "## 3. O perfil recomendado\n\nA recomendação oficial de experiência fala em **6 meses ou mais de uso** do Log Management: quem ativou coleta, montou pipeline, buscou no Explorer e atendeu monitor de log no dia a dia já opera no nível que a prova valida. Ela mede vocabulário e decisão operacional, não casos extremos de produto. Quem chegou até aqui praticando na plataforma está dentro do perfil."
                    },
                    {
                        "type": "text",
                        "value": "## 4. O ritmo nas duas horas\n\n1. Primeira passada: responda na hora o que está firme, na média de 80 segundos por questão.\n2. Marque as longas pra voltar depois, sem gastar nelas o tempo das diretas.\n3. **Não existe penalidade por erro**: questão em branco e questão errada valem o mesmo zero, então nenhuma fica sem resposta.\n4. Nas questões de cenário, leia o requisito antes das opções e elimine por categoria, como na aula passada.\n5. Reserve os minutos finais pra conferir que nenhuma ficou em branco."
                    },
                    {
                        "type": "text",
                        "value": "## 5. A reta final\n\n**Simulados no ritmo real** são a melhor preparação final: questões contra o relógio treinam a média de 80 segundos e revelam onde o tempo escorre. Pratique também na plataforma, mantenha um caderno de erradas com o porquê de cada erro e releia na véspera; refazer a errada lendo a resolução vale mais que fazer questão nova. Revisite os módulos onde o quiz apontou queda: nessa prova, as seis áreas pesam igual porque ninguém sabe os pesos."
                    },
                    {
                        "type": "quote",
                        "value": "Questão sem certeza: marque a melhor opção e siga. Sem crédito negativo, a questão marcada tem chance de acerto e a em branco não tem nenhuma."
                    },
                    {
                        "type": "text",
                        "value": "## 6. Resumo da aula\n\n- 2 horas, 90 questões: 75 pontuadas e 15 pré-teste sem marcação, somente múltipla escolha, US$ 100, inglês, exame piloto.\n- Seis domínios sem pesos publicados: cobrir todos, sem aposta em área dominante.\n- Perfil recomendado: 6 meses ou mais de uso do produto no dia a dia.\n- Ritmo: cerca de 80 segundos por questão, responder tudo, sem penalidade por erro.\n- Reta final: simulados contra o relógio, prática na plataforma e caderno de erradas."
                    }
                ],
                "questions": [
                    {
                        "statement": "Quantas questões pontuadas a prova Log Management Fundamentals tem e qual a duração?",
                        "difficulty": "facil",
                        "explanation": "São 75 questões pontuadas em 2 horas, além de 15 pré-teste misturadas que não valem nota, totalizando 90 itens em 120 minutos. As demais combinações de número e tempo são distratores de formato.",
                        "options": [
                            {
                                "text": "75 pontuadas em 2 horas",
                                "isCorrect": true
                            },
                            {
                                "text": "90 pontuadas em 2 horas",
                                "isCorrect": false
                            },
                            {
                                "text": "75 pontuadas em 90 minutos",
                                "isCorrect": false
                            },
                            {
                                "text": "60 pontuadas em 1 hora",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "O que fazer com uma questão da prova que você não sabe responder?",
                        "difficulty": "facil",
                        "explanation": "A prova não tem crédito negativo: errar e deixar em branco valem o mesmo zero, mas a marcada tem chance de acerto. Marque a melhor opção, mesmo por eliminação, e administre o tempo nas questões longas.",
                        "options": [
                            {
                                "text": "Marcar a melhor opção, sem penalidade por erro",
                                "isCorrect": true
                            },
                            {
                                "text": "Deixar em branco pra não perder pontos na nota",
                                "isCorrect": false
                            },
                            {
                                "text": "Gastar cinco minutos até ter certeza total",
                                "isCorrect": false
                            },
                            {
                                "text": "Responder só as que tiver certeza absoluta",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "O que são as 15 questões pré-teste da prova?",
                        "difficulty": "medio",
                        "explanation": "As pré-teste estão misturadas sem marcação e não contam pra nota: servem pro Datadog calibrar questões de exames futuros. Como você não sabe quais são, todas as 90 merecem o mesmo cuidado.",
                        "options": [
                            {
                                "text": "Não pontuam e servem pra calibrar provas futuras",
                                "isCorrect": true
                            },
                            {
                                "text": "Podem ser puladas porque ficam no fim da prova",
                                "isCorrect": false
                            },
                            {
                                "text": "Valem ponto extra em caso de empate técnico",
                                "isCorrect": false
                            },
                            {
                                "text": "Substituem questões anuladas pela banca",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Com 90 questões em 120 minutos, qual é a média de tempo por questão que orienta o ritmo?",
                        "difficulty": "medio",
                        "explanation": "120 minutos divididos por 90 itens dão 80 segundos por questão em média. Esse é o número que orienta as passadas: firme nas diretas, marca as longas, responde tudo no fim.",
                        "options": [
                            {
                                "text": "Cerca de 80 segundos por questão",
                                "isCorrect": true
                            },
                            {
                                "text": "Cerca de 40 segundos por questão",
                                "isCorrect": false
                            },
                            {
                                "text": "Cerca de 2 minutos por questão",
                                "isCorrect": false
                            },
                            {
                                "text": "Cerca de 90 segundos por questão",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "O guia lista seis domínios sem pesos publicados e a recomendação oficial fala em 6 meses ou mais de uso. Como distribuir o estudo e o que validar primeiro?",
                        "difficulty": "dificil",
                        "explanation": "Sem pesos publicados, qualquer aposta em área dominante é chute: o caminho seguro é cobrir os seis domínios com profundidade parecida. A experiência recomendada é de uso real do produto, então a validação natural é a prática diária com logs, não a memorização de manual.",
                        "options": [
                            {
                                "text": "Cobrir os seis domínios e validar na prática de uso",
                                "isCorrect": true
                            },
                            {
                                "text": "Focar no domínio que tem o maior peso na banca",
                                "isCorrect": false
                            },
                            {
                                "text": "Estudar só os três domínios com mais aulas",
                                "isCorrect": false
                            },
                            {
                                "text": "Priorizar o que aparece primeiro no guia oficial",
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
                        "value": "# Fechamento\n\nÚltima aula da trilha: um passeio pelo que você construiu nos sete módulos, o checklist do que já sabe resolver e as direções naturais de aprofundamento a partir daqui. Curto e direto, como fechamento deve ser."
                    },
                    {
                        "type": "quote",
                        "value": "Antes de agendar a prova: simulado no ritmo real, caderno de erradas revisado e os quizzes desta trilha acima da linha. O resto é confiança no repertório que você acabou de construir."
                    },
                    {
                        "type": "text",
                        "value": "## 1. O mapa da trilha\n\nSete módulos, na mesma ordem dos seis domínios do guia. O módulo 1 firmou o que um log é e como ele nasce; o 2 ligou a coleta no Agent, em contêiner e na nuvem; o 3 estruturou o que chega com pipelines e processors; o 4 ensinou a achar com busca, facets e índices; o 5 transformou achado em análise; o 6 colocou os logs pra trabalhar com monitores, métricas geradas e controle de custo; e este 7 fechou com o diagnóstico de ingestão e a estratégia de prova."
                    },
                    {
                        "type": "table",
                        "value": "[[\"Módulo\",\"Tema central\",\"Marca que fica\"],[\"M1\",\"fundamentos de logging\",\"log como registro imutável do evento\"],[\"M2\",\"coleta de logs\",\"logs_enabled, conf.d e containers\"],[\"M3\",\"pipelines e processors\",\"Grok Parser e os remappers\"],[\"M4\",\"busca e filtro\",\"sintaxe, facets, índices e exclusion filters\"],[\"M5\",\"análise\",\"patterns, agregações e visualização\"],[\"M6\",\"utilização\",\"monitores, métricas geradas e custo\"],[\"M7\",\"troubleshooting\",\"checklist de ingestão e estratégia de prova\"]]"
                    },
                    {
                        "type": "text",
                        "value": "## 2. O que você já resolve\n\n- **Coletar**: liga a coleta no Agent, segue arquivo com path e permissão certos, coleta contêiner e logs de nuvem pela Firehose ou Lambda.\n- **Estruturar**: parseia com Grok, remapeia data, status e serviço, e segue a convenção de standard attributes.\n- **Achar**: busca com sintaxe e facets no Explorer, acompanha o agora no Live Tail, salva as vistas do dia a dia.\n- **Analisar**: agrega com patterns e group by, visualiza em widgets e correlaciona com métricas e traces.\n- **Utilizar**: alerta com monitores de log, deriva métricas de logs, exporta e arquiva, controla o custo com exclusion filters.\n- **Diagnosticar**: roda o checklist quando o log não chega, reconhece atraso, duplicata e parse falho, e sabe o que cada comando mostra."
                    },
                    {
                        "type": "text",
                        "value": "## 3. Direções naturais de aprofundamento\n\nA base de Log Management abre caminhos dentro do próprio Datadog, cada um com sua certificação irmã: **APM e tracing distribuído**, pra seguir o caminho completo das requisições além do log de cada serviço; e **Cloud SIEM**, pra colocar os logs pra trabalhar em detecção de segurança e resposta a ameaças. A fundação é a mesma que você acabou de construir: coleta, processamento, busca e utilização.\n\nA escolha vem da pergunta que mais incomoda no seu dia a dia: quer saber por onde a requisição passou e onde demorou, o caminho é APM; quer transformar log em detecção de ameaça, o caminho é SIEM. Os dois começam do chão que esta trilha assentou."
                    },
                    {
                        "type": "quote",
                        "value": "A certificação valida o que você já usa. Feche os simulados, releia o caderno de erradas, confie no repertório e agende: a prova mede o que a prática ensinou."
                    },
                    {
                        "type": "text",
                        "value": "## 4. Resumo da trilha\n\n- Do log imutável ao monitor que alerta: sete módulos cobrindo os seis domínios do guia oficial.\n- O fluxo que você domina: coletar, estruturar, achar, analisar, utilizar e diagnosticar.\n- Direções de aprofundamento com certificações irmãs: APM e tracing distribuído, Cloud SIEM.\n- Prova: 2 horas, 75 pontuadas e 15 pré-teste, múltipla escolha, US$ 100, inglês; responder tudo, cerca de 80 segundos por questão.\n- Bom exame: a base está pronta e a prática na plataforma fez o resto."
                    }
                ],
                "questions": [
                    {
                        "statement": "Qual processor define qual atributo é a data oficial do log, separando hora do fato de hora de recepção?",
                        "difficulty": "facil",
                        "explanation": "O date remapper aponta o atributo que vira o timestamp oficial do log; sem ele, vale a hora de recepção. Grok extrai campos, status remapper trata severidade e category processor classifica.",
                        "options": [
                            {
                                "text": "Date remapper",
                                "isCorrect": true
                            },
                            {
                                "text": "Grok Parser",
                                "isCorrect": false
                            },
                            {
                                "text": "Status remapper",
                                "isCorrect": false
                            },
                            {
                                "text": "Category processor",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Qual recurso mostra os logs em stream ao vivo, em contraste com o histórico consultável do Log Explorer?",
                        "difficulty": "facil",
                        "explanation": "Live Tail é o stream ao vivo dos logs chegando; o Explorer é o histórico consultável com filtros, facets e agregações. Saved views guardam consultas e patterns agrega mensagens.",
                        "options": [
                            {
                                "text": "Live Tail",
                                "isCorrect": true
                            },
                            {
                                "text": "Saved views",
                                "isCorrect": false
                            },
                            {
                                "text": "Patterns",
                                "isCorrect": false
                            },
                            {
                                "text": "Facets",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "O time quer gráfico e alerta da taxa de erro de um serviço sem indexar todas as linhas de log. O que usar?",
                        "difficulty": "medio",
                        "explanation": "A métrica gerada de log deriva o número (contagem por query ou valor de atributo) da ingestão, alimentando dashboards e monitores como métrica comum, sem indexar cada linha. Exclusion filter corta logs em vez de medir, e Live Tail não alimenta gráfico.",
                        "options": [
                            {
                                "text": "Métrica gerada a partir da query de logs",
                                "isCorrect": true
                            },
                            {
                                "text": "Exclusion filter com retenção mais longa",
                                "isCorrect": false
                            },
                            {
                                "text": "Live Tail gravado por duas horas",
                                "isCorrect": false
                            },
                            {
                                "text": "Índice novo com retenção máxima",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "O que a convenção de standard attributes garante num pipeline de logs?",
                        "difficulty": "medio",
                        "explanation": "Standard attributes define nomes comuns (http.status_code, user.name) que amarram remappers, facets e buscas entre serviços e fontes. Ela não faz parse nem mexe em coleta e retenção: padroniza o vocabulário dos atributos.",
                        "options": [
                            {
                                "text": "Nomes comuns que amarram remappers e facets",
                                "isCorrect": true
                            },
                            {
                                "text": "Parse automático de qualquer formato de texto",
                                "isCorrect": false
                            },
                            {
                                "text": "Coleta de logs sem configurar o Agent",
                                "isCorrect": false
                            },
                            {
                                "text": "Retenção maior pros índices da conta",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Num incidente real, qual sequência usa o fluxo completo que a trilha ensinou, do alerta até a causa?",
                        "difficulty": "dificil",
                        "explanation": "O fluxo canônico: o monitor de log alerta pelo sintoma, o Explorer filtra o serviço e a janela, e patterns revela o padrão dominante e a exceção que aponta a causa. Patterns não alerta, Live Tail não é histórico de investigação e flare é diagnóstico de Agent, não de aplicação.",
                        "options": [
                            {
                                "text": "Monitor alerta, Explorer filtra, patterns acha a causa",
                                "isCorrect": true
                            },
                            {
                                "text": "Patterns dispara, o Live Tail filtra, o monitor acha",
                                "isCorrect": false
                            },
                            {
                                "text": "Explorer dispara, métrica filtra, índice acha",
                                "isCorrect": false
                            },
                            {
                                "text": "Métrica filtra, flare acha, índice monitora",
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
