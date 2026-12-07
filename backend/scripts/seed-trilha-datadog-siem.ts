// Seed da trilha Datadog Cloud SIEM for AWS Fundamentals. Idempotente e nao destrutivo: se a trilha ja tiver
// aulas, nao faz nada. Conteudo autorado no pipeline da campanha AWS 2026-12
// (modulos em ~/.cache/trilhas-tec, QC estrutural e de equilibrio aplicados).
//
// Rodar em prod: docker compose -f docker-compose.prod.yml exec -T backend node scripts/seed-trilha-datadog-siem.ts
import { db } from "../db.ts";
import { trails, modules, lessons, questions, questionOptions } from "../schema.ts";
import { eq } from "drizzle-orm";

const NOME = "Datadog Cloud SIEM for AWS Fundamentals";
const LEVEL: "iniciante" | "intermediario" | "avancado" = "intermediario";
const DESCRICAO = "Trilha para a certificação Datadog Cloud SIEM for AWS Fundamentals: o fluxo do Cloud SIEM da origem AWS à resposta, ingestão com integração AWS e Amazon Data Firehose, estratégia de indexes e retenção, normalização no padrão OCSF, detection rules out-of-the-box e custom com validação e tuning, investigação e triage de sinais, threat hunting e cobertura MITRE ATT&CK, resposta a incidentes com Workflows (SOAR), dashboards e métricas, Case Management, content packs, compliance e operação contínua. Alinhada às seis áreas oficiais do exame piloto.";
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
        "titulo": "Módulo 1 - Fundamentos do Cloud SIEM na AWS",
        "aulas": [
            {
                "titulo": "Por que SIEM na nuvem",
                "blocks": [
                    {
                        "type": "text",
                        "value": "# Por que SIEM na nuvem\n\nA prova Cloud SIEM for AWS Fundamentals começa pelo motivo da ferramenta existir. Antes de configurar regra nenhuma, esta aula firma o problema que um SIEM resolve e o que muda quando os sistemas que precisam de vigilância moram na AWS."
                    },
                    {
                        "type": "quote",
                        "value": "A prova cobra o **racional**: concentrar os eventos de segurança da nuvem num lugar só, detectar ameaças em tempo quase real e responder com automação. E o que ela NÃO cobra: teoria geral de SIEM e conceitos abstratos de segurança."
                    },
                    {
                        "type": "text",
                        "value": "## 1. O que um SIEM faz\n\n**SIEM** (Security Information and Event Management) junta logs e eventos de muitos lugares, cruza tudo com regras de detecção e produz alertas acionáveis de segurança. As três funções clássicas:\n\n1. **Coletar**: concentrar eventos dispersos (logins, chamadas de API, tráfego de rede).\n2. **Detectar**: aplicar regras que reconhecem padrões de ataque ou comportamento anômalo.\n3. **Responder**: transformar a detecção em ação, com contexto suficiente pra um time agir.\n\nO nome do jogo é **correlação**: um login de console às 3h da manhã sozinho é pouco; o mesmo login seguido de criação de usuário e de chave de acesso conta uma história de comprometimento."
                    },
                    {
                        "type": "table",
                        "value": "[[\"Função\",\"Pergunta que responde\",\"No Cloud SIEM\"],[\"Coletar\",\"onde estão os eventos?\",\"logs AWS num só lugar\"],[\"Detectar\",\"isso é ataque?\",\"detection rules geram signals\"],[\"Responder\",\"o que fazer agora?\",\"triage, workflows, cases\"]]"
                    },
                    {
                        "type": "text",
                        "value": "## 2. O que a nuvem mudou\n\nNo datacenter, o perímetro era a muralha e o SIEM comia logs de firewall e de servidor. Na AWS, a superfície de ataque virou **identidade e API**: quem chamou o quê, com qual papel, de onde.\n\n- A fonte de verdade dos eventos virou o **log de auditoria** (CloudTrail), não o syslog de máquina.\n- Os ativos são **efêmeros**: conta, role e bucket importam mais que hostname.\n- O volume é grande e o custo de armazenar tudo pra sempre é proibitivo: ingestão seletiva e retenção planejada entraram no trabalho do analista.\n\nPor isso a prova trata ingestão de logs, indexação e normalização como fundamento, não como detalhe de infraestrutura."
                    },
                    {
                        "type": "quote",
                        "value": "Pegadinha: a prova do Cloud SIEM NÃO cobre fundamentos de computação em nuvem nem teoria de segurança. Se a questão pede a ferramenta pra um sintoma concreto (detectar, investigar, responder), é conteúdo da prova; se pede conceito geral de SIEM, é fora de escopo."
                    },
                    {
                        "type": "text",
                        "value": "## 3. O ciclo detectar, triar, responder\n\nO fluxo que se repete ao longo da trilha inteira:\n\n1. **Evento chega**: log da AWS entra no Datadog.\n2. **Regra dispara**: uma detection rule reconhece o padrão suspeito.\n3. **Sinal nasce**: o signal agrega a detecção com gravidade e contexto.\n4. **Time tria**: a fila de sinais é priorizada e investigada.\n5. **Resposta acontece**: contenção manual ou automatizada via Workflows.\n\nCada módulo daqui pra frente aprofunda um trecho desse rio: ingestão no M2, regras no M3, sinais no M4, resposta no M5."
                    },
                    {
                        "type": "text",
                        "value": "## 4. O custo de não ter\n\nSem SIEM na nuvem, a conta AWS gera eventos que ninguém vê: chave vazada usada meses depois, permissão ampliada por engano, recurso exposto sem saber. O incidente só aparece quando o cliente ou o vazamento aparecem. Com SIEM, a janela entre o evento e a descoberta cai de meses pra minutos, e o registro dos eventos sustenta auditoria e perícia depois."
                    },
                    {
                        "type": "text",
                        "value": "## 5. Resumo da aula\n\n- SIEM coleta, detecta e responde com correlação entre eventos.\n- Na nuvem, identidade e API são a superfície: auditoria vale mais que syslog.\n- Ciclo: evento, regra, sinal, triage, resposta.\n- Conceito geral de SIEM e fundamentos de nuvem ficam fora da prova."
                    }
                ],
                "questions": [
                    {
                        "statement": "O time de segurança precisa perceber em minutos quando uma chave de acesso da AWS é usada de um país onde a empresa não opera. Qual função do SIEM cobre essa necessidade?",
                        "difficulty": "facil",
                        "explanation": "Detectar é a função de reconhecer o padrão suspeito nos eventos ingeridos; no Cloud SIEM, a detection rule dispara e gera o signal. Coletar só traz o evento e responder age depois da detecção.",
                        "options": [
                            {
                                "text": "Detectar padrões nos eventos ingeridos",
                                "isCorrect": true
                            },
                            {
                                "text": "Coletar logs de todas as contas da empresa",
                                "isCorrect": false
                            },
                            {
                                "text": "Responder bloqueando o acesso na hora",
                                "isCorrect": false
                            },
                            {
                                "text": "Armazenar eventos por anos inteiros",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Por que um login de console fora do horário seguido de criação de usuário e de chave de acesso é mais grave que cada evento isolado?",
                        "difficulty": "facil",
                        "explanation": "A correlação dos eventos conta a história de um comprometimento em andamento; isolados, cada um tem explicação benigna. Essa correlação é o coração do que um SIEM entrega.",
                        "options": [
                            {
                                "text": "Porque a correlação revela a história do ataque",
                                "isCorrect": true
                            },
                            {
                                "text": "Porque login fora do horário é sempre fraude",
                                "isCorrect": false
                            },
                            {
                                "text": "Porque criar usuário é proibido na AWS",
                                "isCorrect": false
                            },
                            {
                                "text": "Porque chave de acesso é mais lenta",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "O que mudou na superfície de ataque quando os sistemas da empresa foram pra nuvem, segundo o racional da prova?",
                        "difficulty": "medio",
                        "explanation": "A identidade e a chamada de API viraram o ponto crítico: quem chamou o quê e com qual papel. Firewall de perímetro e syslog de máquina perderam o posto de fonte principal.",
                        "options": [
                            {
                                "text": "Identidade e chamadas de API viraram o alvo central",
                                "isCorrect": true
                            },
                            {
                                "text": "O firewall de perímetro deixou de existir em nuvem",
                                "isCorrect": false
                            },
                            {
                                "text": "Os servidores físicos ficaram ainda mais expostos",
                                "isCorrect": false
                            },
                            {
                                "text": "O tráfego de rede parou de ser logado em nuvem",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Qual sequência descreve o ciclo de operação do Cloud SIEM que a trilha inteira percorre?",
                        "difficulty": "medio",
                        "explanation": "Resolução: o evento chega como log, a regra detecta o padrão, o sinal agrega com gravidade, o time tria a fila e a resposta contém o problema. Armazenar e emitir nota fiscal não fazem parte do ciclo.",
                        "options": [
                            {
                                "text": "Evento, regra, sinal, triage e resposta",
                                "isCorrect": true
                            },
                            {
                                "text": "Backup, restore, teste e auditoria",
                                "isCorrect": false
                            },
                            {
                                "text": "Coleta, compressão, arquivamento e purge",
                                "isCorrect": false
                            },
                            {
                                "text": "Incidente, post-mortem, treino e closure",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Cenário: a auditoria quer saber por que a prova Cloud SIEM não interroga o candidato sobre o que é um honeypot nem sobre virtualização. Qual é a razão oficial?",
                        "difficulty": "dificil",
                        "explanation": "O guia lista fora de escopo conceitos gerais de SIEM, teoria de segurança, INFRA e APM e fundamentos de computação em nuvem; a prova avalia o USO do produto em AWS. Honeypot é teoria de segurança e virtualização é fundamento de nuvem.",
                        "options": [
                            {
                                "text": "Teoria de segurança e fundamentos de nuvem ficam fora",
                                "isCorrect": true
                            },
                            {
                                "text": "Honeypots não funcionam em ambiente de nuvem pública",
                                "isCorrect": false
                            },
                            {
                                "text": "A prova só cobre produtos concorrentes de SIEM do mercado",
                                "isCorrect": false
                            },
                            {
                                "text": "Virtualização é cobrada na prova de Fundamentals do Datadog",
                                "isCorrect": false
                            }
                        ]
                    }
                ]
            },
            {
                "titulo": "O Cloud SIEM do Datadog",
                "blocks": [
                    {
                        "type": "text",
                        "value": "# O Cloud SIEM do Datadog\n\nSegundo passo do domínio Cloud SIEM Fundamentals for AWS: o produto em si. Onde ele mora na plataforma, do que ele é feito e, principalmente, do que ele NÃO é (a confusão com o CSM é a pegadinha número um)."
                    },
                    {
                        "type": "quote",
                        "value": "O essencial: **Cloud SIEM analisa logs indexados e gera signals**. Ele é a detecção em logs do Datadog Security, distinto do **Cloud Security Management** (CSM), que cuida de postura e conformidade de configuração. A prova do SIEM não cobre CSM."
                    },
                    {
                        "type": "text",
                        "value": "## 1. Um SIEM sem SIEM pra instalar\n\nO Cloud SIEM do Datadog não tem appliance, nem servidor de correlação, nem banco dedicado: ele roda **em cima dos logs que a plataforma já coleta**. Se os logs de segurança estão chegando e indexados no Datadog, o SIEM já tem a matéria-prima.\n\nConsequência prática (e de prova): **a qualidade da detecção nasce da ingestão**. Log que não chega ou não fica indexado não vira sinal, por melhor que seja a regra. É por isso que o domínio de fundamentos dedica metade dos subtópicos a ingestão e indexação."
                    },
                    {
                        "type": "text",
                        "value": "## 2. As peças do produto\n\n- **Detection rules**: as queries sobre logs que reconhecem padrões de ameaça; vem out-of-the-box e podem ser custom.\n- **Signals**: o alerta de segurança que a regra gera, com gravidade, atributos e timeline.\n- **Signal explorer / triage**: a fila onde o time prioriza e investiga.\n- **Workflows e cases**: a resposta automatizada e o registro do incidente.\n- **Content packs**: pacotes prontos que trazem regras, dashboards e pipelines pra uma stack.\n\nCada peça ganha módulo próprio; aqui fica o mapa."
                    },
                    {
                        "type": "table",
                        "value": "[[\"Peça\",\"O que é\",\"Módulo\"],[\"Detection rules\",\"queries que detectam\",\"M3\"],[\"Signals\",\"alerta com gravidade\",\"M4\"],[\"Workflows e cases\",\"resposta e registro\",\"M5\"],[\"Content packs\",\"pacotes por stack\",\"M6\"]]"
                    },
                    {
                        "type": "text",
                        "value": "## 3. Cloud SIEM contra Cloud Security Management\n\nO **Datadog Security** tem produtos distintos, e a prova usa os nomes como distratores:\n\n- **Cloud SIEM**: detecção de ameaças em **logs** (um usuário impossível, um brute force, um malware no log de runtime).\n- **Cloud Security Management (CSM)**: postura e conformidade de **configuração** (bucket público, IAM permissiva demais, imagem com CVE), nos sabores CSPM e CWPP.\n\nO guia do Cloud SIEM deixa claro: INFRA e APM estão fora de escopo, e CSM não é o assunto desta prova. Se o enunciado fala de configuração errada de recurso, é postura; se fala de evento em log indicando atividade suspeita, é SIEM."
                    },
                    {
                        "type": "quote",
                        "value": "Distrator clássico: \"bucket S3 exposto ao público\" é CSM (configuração); \"chave de acesso usada de IP desconhecido no log do CloudTrail\" é Cloud SIEM (evento em log)."
                    },
                    {
                        "type": "text",
                        "value": "## 4. O que o produto espera de você\n\nO guia pede seis meses de hands-on. Na prática, o candidato da prova sabe: habilitar a ingestão dos logs AWS certos, escolher e tunar regras, ler e investigar um sinal, montar dashboard de segurança e automatizar resposta. É operação, não teoria: a prova pergunta \"como você faz X no produto\", quase nunca \"defina X\"."
                    },
                    {
                        "type": "text",
                        "value": "## 5. Resumo da aula\n\n- Cloud SIEM roda sobre os logs indexados da plataforma, sem infra dedicada.\n- Peças: regras, signals, triage, workflows/cases, content packs.\n- Cloud SIEM detecta em logs; CSM cuida de configuração (fora desta prova).\n- Ingestão de qualidade é pré-requisito de detecção de qualidade."
                    }
                ],
                "questions": [
                    {
                        "statement": "Sobre o que o Cloud SIEM do Datadog opera?",
                        "difficulty": "facil",
                        "explanation": "O Cloud SIEM analisa logs indexados na plataforma e produz signals de segurança. Ele não varre configurações de recursos (isso é CSM) nem métricas de infraestrutura.",
                        "options": [
                            {
                                "text": "Logs indexados na plataforma Datadog",
                                "isCorrect": true
                            },
                            {
                                "text": "Configuração de recursos da nuvem",
                                "isCorrect": false
                            },
                            {
                                "text": "Métricas de CPU e memória",
                                "isCorrect": false
                            },
                            {
                                "text": "Traces de aplicações distribuídas",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Qual peça do Cloud SIEM é o alerta de segurança gerado por uma regra, com gravidade e contexto?",
                        "difficulty": "facil",
                        "explanation": "O signal é a detecção agregada que a regra produz, carregando gravidade, atributos e timeline. A regra é a causa, o workflow é a resposta, o pack é o pacote.",
                        "options": [
                            {
                                "text": "O signal",
                                "isCorrect": true
                            },
                            {
                                "text": "A detection rule",
                                "isCorrect": false
                            },
                            {
                                "text": "O workflow",
                                "isCorrect": false
                            },
                            {
                                "text": "O content pack",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Um bucket S3 configurado como público aparece no painel de segurança da empresa. Isso é conteúdo de qual produto?",
                        "difficulty": "medio",
                        "explanation": "Configuração de recurso exposto é postura, território do Cloud Security Management (CSPM/CWPP). O Cloud SIEM detecta eventos em logs, não estado de configuração.",
                        "options": [
                            {
                                "text": "Cloud Security Management, não Cloud SIEM",
                                "isCorrect": true
                            },
                            {
                                "text": "Cloud SIEM, porque tudo que é segurança vira sinal",
                                "isCorrect": false
                            },
                            {
                                "text": "APM, porque envolve o serviço exposto",
                                "isCorrect": false
                            },
                            {
                                "text": "Nenhum, o Datadog não cobre esse tipo de item",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Por que a ingestão de logs é tratada como fundamento na prova, e não como detalhe de infraestrutura?",
                        "difficulty": "medio",
                        "explanation": "Sem o log chegando e indexado, nenhuma regra enxerga o evento: a detecção nasce da ingestão. Por isso o domínio de fundamentos dedica boa parte a ingestão, indexação e normalização.",
                        "options": [
                            {
                                "text": "Porque a detecção só existe se o log chega indexado",
                                "isCorrect": true
                            },
                            {
                                "text": "Porque a ingestão é o passo mais barato do fluxo",
                                "isCorrect": false
                            },
                            {
                                "text": "Porque regras custom são raras na prova oficial",
                                "isCorrect": false
                            },
                            {
                                "text": "Porque o Agent não sabe coletar logs da AWS",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Cenário: o time quer detecção de ameaças em logs e o outro time quer varredura de conformidade de IAM. Quantos produtos do Datadog Security estão em jogo e quais?",
                        "difficulty": "dificil",
                        "explanation": "São dois: Cloud SIEM pra detecção em logs e Cloud Security Management pra postura e conformidade de configuração (como IAM). Ambos pertencem ao Datadog Security, mas são produtos distintos com provas distintas.",
                        "options": [
                            {
                                "text": "Dois: Cloud SIEM e Cloud Security Management",
                                "isCorrect": true
                            },
                            {
                                "text": "Um: o Cloud SIEM cobre os dois casos sozinho",
                                "isCorrect": false
                            },
                            {
                                "text": "Dois: Cloud SIEM e APM, que também detecta",
                                "isCorrect": false
                            },
                            {
                                "text": "Nenhum: conformidade de IAM é fora de escopo",
                                "isCorrect": false
                            }
                        ]
                    }
                ]
            },
            {
                "titulo": "Arquitetura e fluxo do Cloud SIEM",
                "blocks": [
                    {
                        "type": "text",
                        "value": "# Arquitetura e fluxo do Cloud SIEM\n\nTerceiro fundamento do guia: a arquitetura e o workflow. Esta aula percorre o caminho completo de um evento de segurança, da AWS até a resposta, e mostra onde cada decisão de arquitetura mora."
                    },
                    {
                        "type": "quote",
                        "value": "Decore o rio: **origem AWS -> coleta -> pipeline/normalização (OCSF) -> index de logs -> detection rule -> signal -> triage -> resposta**. Cada trecho tem dono e configuração próprios, e a prova pergunta \"onde isso se configura\"."
                    },
                    {
                        "type": "text",
                        "value": "## 1. O caminho do evento, trecho a trecho\n\n1. **Origem**: o serviço da AWS gera o evento (CloudTrail registrou uma chamada, GuardDuty emitiu um finding).\n2. **Coleta**: o evento entra no Datadog pela integração AWS ou pelo Amazon Data Firehose com o destino Datadog.\n3. **Processamento**: pipelines aplicam parse e **normalização**; atributos ganham nomes padronizados (o padrão aberto é o OCSF).\n4. **Indexação**: o log processado cai num **index** de logs, onde fica pesquisável e retido pelo período configurado.\n5. **Detecção**: as detection rules consultam os logs indexados; casamento gera **signal**.\n6. **Resposta**: triage no explorer, investigação e ação manual ou automatizada.\n\nSem index não há detecção: a regra consulta o que está retido."
                    },
                    {
                        "type": "text",
                        "value": "```text\nCloudTrail / GuardDuty / VPC Flow\n        |\n        v\ncoleta (integracao AWS ou Firehose)\n        |\n        v\npipelines + normalizacao (OCSF)\n        |\n        v\nindex de logs  ->  detection rule  ->  signal  ->  triage/resposta\n```"
                    },
                    {
                        "type": "text",
                        "value": "## 2. Onde cada coisa se configura\n\n- **Coleta**: na conta AWS (integração, forwarder ou Firehose destination) e no Datadog (origens habilitadas).\n- **Normalização**: nos pipelines de logs da organização; content packs podem trazer pipelines prontos.\n- **Retenção**: nos indexes de logs, com filtros de inclusão e exclusão e período por index.\n- **Detecção**: nas detection rules, out-of-the-box ou custom.\n- **Resposta**: nos workflows, cases e integrações de notificação.\n\nA prova adora trocar o lugar: \"configurar retenção de logs de segurança\" é tarefa do index, não da regra; \"reduzir falso positivo\" é tarefa da regra, não do pipeline."
                    },
                    {
                        "type": "table",
                        "value": "[[\"Necessidade\",\"Onde se resolve\"],[\"Log de segurança chegar\",\"coleta na conta AWS\"],[\"Atributo com nome padrão\",\"pipeline de normalização\"],[\"Log ficar pesquisável\",\"index com retenção\"],[\"Padrão suspeito virar alerta\",\"detection rule\"],[\"Alerta virar ação\",\"workflow e case\"]]"
                    },
                    {
                        "type": "quote",
                        "value": "Pergunta clássica: \"o log chega, mas não gera sinal\". Antes de culpar a regra, confira a ordem: o log está indexado? o atributo da query está normalizado com o nome esperado? a regra está ativa? O fluxo dá a lista de checagem."
                    },
                    {
                        "type": "text",
                        "value": "## 3. Tempo real e o custo dele\n\nO Cloud SIEM opera em tempo quase real sobre os logs que fluem: a regra avalia o que chega. O gargalo clássico é a latência da coleta (Firehose tem seu ritmo) e o volume ingerido. A arquitetura de SIEM na nuvem é também uma decisão de **custo**: ingerir tudo de tudo é caro; ingerir pouco cega a detecção. O equilíbrio mora na escolha de fontes e no planejamento dos indexes, temas do módulo 2."
                    },
                    {
                        "type": "text",
                        "value": "## 4. Multi-conta e organização\n\nEmpresa real tem várias contas AWS (produção, staging, sandbox, segurança). O desenho comum: as contas enviam pra organização Datadog, onde os logs caem nos mesmos indexes e as regras enxergam tudo com a tag da conta. O detalhe de prova: a regra e o index pertencem à organização; a coleta pertence a cada conta."
                    },
                    {
                        "type": "text",
                        "value": "## 5. Resumo da aula\n\n- Rio do evento: coleta, normalização, index, regra, sinal, resposta.\n- Cada trecho tem lugar próprio de configuração; a prova troca os lugares.\n- Sem indexação não há detecção; volume e custo se planejam na ingestão.\n- Multi-conta: coleta por conta, regras e indexes na organização."
                    }
                ],
                "questions": [
                    {
                        "statement": "Qual é a ordem correta do fluxo do Cloud SIEM?",
                        "difficulty": "facil",
                        "explanation": "Resolução: o evento é coletado, normalizado no pipeline, indexado, avaliado pela regra, vira signal e segue pra triage. Indexar antes de coletar ou detectar antes de indexar inverte o rio.",
                        "options": [
                            {
                                "text": "Coleta, normalização, index, regra e sinal",
                                "isCorrect": true
                            },
                            {
                                "text": "Index, coleta, sinal, regra e triage",
                                "isCorrect": false
                            },
                            {
                                "text": "Regra, coleta, sinal, index e resposta",
                                "isCorrect": false
                            },
                            {
                                "text": "Sinal, regra, index, triage e coleta",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Onde se configura por quanto tempo os logs de segurança ficam pesquisáveis?",
                        "difficulty": "facil",
                        "explanation": "A retenção é propriedade do index de logs que recebe o evento. A regra detecta, o pipeline normaliza, mas o tempo de vida do documento é do index.",
                        "options": [
                            {
                                "text": "No index de logs que retém o evento",
                                "isCorrect": true
                            },
                            {
                                "text": "Na detection rule que detecta a ameaça",
                                "isCorrect": false
                            },
                            {
                                "text": "No pipeline de processamento de logs",
                                "isCorrect": false
                            },
                            {
                                "text": "No workflow de resposta automática",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "O log do CloudTrail chega no Datadog, mas nenhuma regra gera sinal. Seguindo a arquitetura, qual é a primeira checagem?",
                        "difficulty": "medio",
                        "explanation": "A regra consulta logs indexados e normalizados: confirmar que o log caiu num index (não só ingerido) e que o atributo da query tem o nome esperado vem antes de mexer na regra. Firehose mais rápido não resolve falta de index.",
                        "options": [
                            {
                                "text": "Se o log está indexado e o atributo normalizado",
                                "isCorrect": true
                            },
                            {
                                "text": "Se o Firehose está com buffer menor que o padrão",
                                "isCorrect": false
                            },
                            {
                                "text": "Se o workflow de resposta tem permissão de escrita",
                                "isCorrect": false
                            },
                            {
                                "text": "Se o dashboard de segurança está no time certo",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Uma empresa com cinco contas AWS quer detecção centralizada. Onde ficam coleta, indexes e regras nesse desenho?",
                        "difficulty": "medio",
                        "explanation": "Cada conta resolve a própria coleta; logs caem nos indexes da organização Datadog e as regras consultam tudo com a tag da conta. Regras por conta criariam repetição e buracos.",
                        "options": [
                            {
                                "text": "Coleta por conta; indexes e regras na organização",
                                "isCorrect": true
                            },
                            {
                                "text": "Coleta, indexes e regras dentro de cada conta",
                                "isCorrect": false
                            },
                            {
                                "text": "Indexes por conta e regras na organização",
                                "isCorrect": false
                            },
                            {
                                "text": "Tudo centralizado na conta de produção",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Cenário: o time quer reduzir o custo da operação de SIEM sem cegar a detecção. Segundo a arquitetura da prova, onde mora essa decisão?",
                        "difficulty": "dificil",
                        "explanation": "O custo vem do volume ingerido e retido: a escolha de quais fontes ingerir e como planejar indexes e retenção é o ponto de alavanca. Tunar regra reduz ruído operacional, não o volume de logs pago.",
                        "options": [
                            {
                                "text": "Na escolha de fontes e no plano de indexes e retenção",
                                "isCorrect": true
                            },
                            {
                                "text": "No número de regras custom ativas na organização",
                                "isCorrect": false
                            },
                            {
                                "text": "Na quantidade de dashboards de segurança publicados",
                                "isCorrect": false
                            },
                            {
                                "text": "No tamanho do time de triage de sinais abertos",
                                "isCorrect": false
                            }
                        ]
                    }
                ]
            },
            {
                "titulo": "Fundamentos de segurança na AWS",
                "blocks": [
                    {
                        "type": "text",
                        "value": "# Fundamentos de segurança na AWS\n\nO guia lista AWS Security Foundations como subdomínio próprio. A prova não ensina AWS do zero (fundamentos de nuvem estão fora de escopo), mas espera que você conheça as fontes de eventos de segurança e o modelo de identidade que elas auditam."
                    },
                    {
                        "type": "quote",
                        "value": "Decore as fontes: **CloudTrail** (quem chamou o quê na API), **GuardDuty** (findings de ameaça gerenciados), **VPC Flow Logs** (tráfego aceito e rejeitado). Cada uma alimenta regras diferentes do SIEM, e a prova pergunta qual fonte responde qual pergunta."
                    },
                    {
                        "type": "text",
                        "value": "## 1. CloudTrail: o ledger da conta\n\nO **CloudTrail** registra as chamadas de API da conta: quem (identidade), o quê (ação), sobre o quê (recurso), de onde (IP), quando. É a fonte número um do SIEM em AWS porque quase todo ataque de identidade passa por API.\n\nConceitos que aparecem na prova:\n\n- **Eventos de management** (criar bucket, assumir role) contra **eventos de data** (GET/PUT em S3), estes últimos seletivos por volume.\n- **Trail**: a configuração que entrega os eventos (pra um bucket, e daí pro Datadog).\n- O ator pode ser **user, role ou service**; a pergunta \"quem fez\" se responde pela combinação de campos de identidade."
                    },
                    {
                        "type": "table",
                        "value": "[[\"Fonte\",\"O que registra\",\"Pergunta típica\"],[\"CloudTrail\",\"chamadas de API da conta\",\"quem criou essa chave?\"],[\"GuardDuty\",\"findings de ameaça gerenciados\",\"há comportamento anômalo?\"],[\"VPC Flow Logs\",\"tráfego de rede aceito e rejeitado\",\"quem falou com esse IP?\"]]"
                    },
                    {
                        "type": "text",
                        "value": "## 2. GuardDuty: o detector gerenciado\n\nO **GuardDuty** é o serviço de detecção de ameaças da própria AWS: analisa CloudTrail, VPC Flow Logs e DNS da conta e emite **findings** (achados) com severidade. No desenho com Datadog, os findings do GuardDuty são logs como outro qualquer: coletados, indexados e avaliados por regras e dashboards no Cloud SIEM.\n\nPonto de prova: GuardDuty detecta; o Cloud SIEM centraliza, correlaciona com o resto do ambiente e orquestra a resposta."
                    },
                    {
                        "type": "text",
                        "value": "## 3. VPC Flow Logs e o resto do catálogo\n\n**VPC Flow Logs** registram o tráfego IP no nível da interface: origem, destino, porta, bytes e a ação (ACCEPT/REJECT). É a fonte pra exfiltração, varredura e comunicação com IP malicioso. Completam o catálogo clássico: logs de **ELB/ALB**, **S3 access logs**, **Route 53** (DNS) e **AWS Config** (estado de configuração, mais amigo do CSM que do SIEM).\n\nA escolha de fontes é decisão de cobertura: cada fonte acende uma região escura do ambiente."
                    },
                    {
                        "type": "quote",
                        "value": "Distrator clássico: \"quem falou com esse IP externo?\" é VPC Flow Logs; \"quem chamou essa API?\" é CloudTrail; \"a AWS já acha isso suspeito?\" é GuardDuty."
                    },
                    {
                        "type": "text",
                        "value": "## 4. Identidade: IAM como superfície\n\nO modelo de identidade da AWS dá os substantivos da investigação:\n\n- **User**: a pessoa ou serviço com credencial própria.\n- **Role**: identidade assumível, com **trust policy** definindo quem assume; o padrão pra acesso cruzado e temporário.\n- **Policy**: o que a identidade pode fazer; o princípio de menor privilégio é o alvo da governança.\n\nAtaques típicos que as regras caçam: criação de user ou chave em horário estranho, escalate de permissão, uso de role fora do esperado, acesso de IP incomum."
                    },
                    {
                        "type": "text",
                        "value": "## 5. Resumo da aula\n\n- CloudTrail é o ledger de API; GuardDuty entrega findings gerenciados; VPC Flow Logs mostram a conversa de rede.\n- Findings do GuardDuty são logs no Datadog: centralizam e correlacionam no SIEM.\n- User, role e policy são os substantivos da investigação de identidade.\n- A escolha de fontes define a cobertura da detecção."
                    }
                ],
                "questions": [
                    {
                        "statement": "Qual fonte da AWS responde \"quem criou essa chave de acesso ontem às 3h\"?",
                        "difficulty": "facil",
                        "explanation": "O CloudTrail registra as chamadas de API com identidade, ação e horário; criar chave de acesso é evento de management. VPC Flow Logs mostram tráfego e GuardDuty entrega findings prontos.",
                        "options": [
                            {
                                "text": "CloudTrail",
                                "isCorrect": true
                            },
                            {
                                "text": "VPC Flow Logs",
                                "isCorrect": false
                            },
                            {
                                "text": "GuardDuty",
                                "isCorrect": false
                            },
                            {
                                "text": "Route 53",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "O time quer saber se um servidor falou com um endereço IP externo suspeito. Qual fonte registra isso?",
                        "difficulty": "facil",
                        "explanation": "VPC Flow Logs registram o tráfego por interface com origem, destino e ação ACCEPT/REJECT. CloudTrail mostra API, não conversa de rede.",
                        "options": [
                            {
                                "text": "VPC Flow Logs",
                                "isCorrect": true
                            },
                            {
                                "text": "CloudTrail",
                                "isCorrect": false
                            },
                            {
                                "text": "AWS Config",
                                "isCorrect": false
                            },
                            {
                                "text": "S3 access logs",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Qual é o papel do GuardDuty num desenho com Cloud SIEM do Datadog?",
                        "difficulty": "medio",
                        "explanation": "O GuardDuty detecta ameaças com o próprio motor da AWS e emite findings; no Datadog esses findings viram logs, centralizados e correlacionados com o resto na resposta. Não substitui a correlação nem é substituído por ela: são camadas.",
                        "options": [
                            {
                                "text": "Detector gerenciado que emite findings como logs",
                                "isCorrect": true
                            },
                            {
                                "text": "Substituto do Cloud SIEM pra contas da empresa",
                                "isCorrect": false
                            },
                            {
                                "text": "Serviço de retenção de logs por anos da AWS",
                                "isCorrect": false
                            },
                            {
                                "text": "Console de resposta a incidentes da própria AWS",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Por que eventos de data do CloudTrail costumam ser coletados de forma seletiva?",
                        "difficulty": "medio",
                        "explanation": "Eventos de data (GET/PUT em objeto) têm volume enorme, e ingerir tudo custa caro; a seleção balança cobertura e custo. Eventos de management têm volume muito menor e são coletados por padrão.",
                        "options": [
                            {
                                "text": "Pelo volume alto, que pesa na ingestão e no custo",
                                "isCorrect": true
                            },
                            {
                                "text": "Porque a AWS proíbe coletá-los de forma integral",
                                "isCorrect": false
                            },
                            {
                                "text": "Porque não contêm informação de identidade alguma",
                                "isCorrect": false
                            },
                            {
                                "text": "Porque o Datadog não sabe parseá-los direito",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Cenário: a investigação suspeita que uma role foi assumida por uma conta externa não autorizada. Qual combinação de fonte e conceito de identidade resolve a pergunta?",
                        "difficulty": "dificil",
                        "explanation": "Assumir role é chamada de API registrada no CloudTrail, e quem pode assumir é definido pela trust policy da role; o log traz a identidade assumidora. VPC Flow Logs e GuardDuty não respondem autorização de role.",
                        "options": [
                            {
                                "text": "CloudTrail mais a trust policy da role",
                                "isCorrect": true
                            },
                            {
                                "text": "VPC Flow Logs mais a policy do bucket",
                                "isCorrect": false
                            },
                            {
                                "text": "GuardDuty mais o security group da VPC",
                                "isCorrect": false
                            },
                            {
                                "text": "AWS Config mais o trail do S3",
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
                        "value": "# O escopo da prova\n\nAntes de mergulhar na ingestão, o retrato do exame: formato, domínios e o que ficou explicitamente fora. Conhecer o recorte é estratégia de estudo e economiza semanas em tema que não cai."
                    },
                    {
                        "type": "quote",
                        "value": "Números do guia: exame **PILOTO** com 120 minutos de seat time, **60 questões** de múltipla escolha com **50 pontuadas** e **10 pré-teste** não identificadas, mínimo recomendado de **6 meses** de hands-on com o produto em produção."
                    },
                    {
                        "type": "text",
                        "value": "## 1. Formato e mecânica\n\n- **Só múltipla escolha**: uma correta e dois ou mais distratores; questão não respondida conta como errada, então nunca deixe em branco.\n- **10 pré-teste**: questões novas em avaliação que não valem nota, e você não sabe quais são; trate todas com o mesmo cuidado.\n- **Piloto**: versão pré-oficial do exame, com o conteúdo completo do formato final.\n- **Ritmo**: 120 minutos pra 60 questões dá 2 minutos por questão, folga confortável pra um exame de produto."
                    },
                    {
                        "type": "table",
                        "value": "[[\"Item\",\"Valor do guia\"],[\"Formato\",\"60 múltipla escolha\"],[\"Pontuadas\",\"50\"],[\"Pré-teste\",\"10 não identificadas\"],[\"Seat time\",\"120 minutos\"],[\"Experiência\",\"6 meses de hands-on\"]]"
                    },
                    {
                        "type": "text",
                        "value": "## 2. Os seis domínios\n\nO conteúdo se divide em seis domínios, cobertos nesta ordem pela trilha:\n\n1. **Cloud SIEM Fundamentals for AWS**: ingestão de logs, arquitetura, fundamentos AWS, setup, indexação, processamento e verificação. Módulos 1 e 2.\n2. **Security Monitoring and Threat Detection**: regras de detecção (componentes, out-of-the-box, custom), investigação de sinais, teste de regras, threat hunting e cobertura. Módulos 3 e 4.\n3. **Incident Response, Dashboarding, and Automation (SOAR)**: workflow de resposta, dashboards, automação, case management, triage com assistência de IA. Módulo 5.\n4. **Content Pack Implementation and Usage**: descoberta, configuração, uso operacional e saúde dos packs. Módulo 6.\n5. **Compliance and Reporting**: rastreio de ameaças e relatório de risco, mapeamento de framework de conformidade, políticas de retenção e segurança, evidência de auditoria, métricas de performance, normalização OCSF e threat intelligence. Módulos 2 e 6, com métricas no 5 e no 7.\n6. **Automation and Operational Improvement**: habilitação do time e otimização contínua. Módulo 7.\n\nO guia não publica pesos por domínio; o volume de subtópicos sugere que fundamentos, detecção e conformidade carregam a prova."
                    },
                    {
                        "type": "quote",
                        "value": "Fora de escopo, na letra do guia: conceitos gerais de SIEM, teoria de segurança, INFRA e APM, fundamentos de computação em nuvem. Estudar esses temas pra esta prova é tempo perdido."
                    },
                    {
                        "type": "text",
                        "value": "## 3. Como estudar por domínio\n\nA prova é de operação: a pergunta típica descreve um sintoma e pede o próximo passo no produto. O estudo que funciona:\n\n1. **Ler a trilha com o produto aberto**: cada tela citada (rules, signals, explorer) deve ser reconhecível.\n2. **Praticar o fluxo inteiro**: coletar um log AWS, indexar, ativar uma regra OOTB e triar o sinal que nasce.\n3. **Simulado cronometrado**: ritmo de 2 minutos por questão com feedback imediato.\n4. **Caminho de aprendizagem oficial**: o learning path da certificação cobre os mesmos tópicos, e o guia recomenda."
                    },
                    {
                        "type": "text",
                        "value": "## 4. Resumo da aula\n\n- Piloto de 120 minutos, 60 questões, 50 pontuadas, 10 pré-teste, 6 meses de mão na massa.\n- Seis domínios: fundamentos, detecção, resposta/SOAR, content packs, compliance e reporting, melhoria contínua.\n- Fora de escopo: SIEM genérico, teoria de segurança, INFRA/APM, fundamentos de nuvem.\n- Prova operacional: sintoma no produto, não definição de glossário."
                    }
                ],
                "questions": [
                    {
                        "statement": "Quantas questões pontuadas tem o exame Cloud SIEM for AWS Fundamentals, e o que são as demais?",
                        "difficulty": "facil",
                        "explanation": "São 50 pontuadas de 60 no total; as outras 10 são pré-teste, questões em avaliação que não contam nota e não vêm marcadas. Errar uma pré-teste não prejudica.",
                        "options": [
                            {
                                "text": "50 pontuadas e 10 pré-teste não identificadas",
                                "isCorrect": true
                            },
                            {
                                "text": "60 pontuadas e nenhuma questão de pré-teste",
                                "isCorrect": false
                            },
                            {
                                "text": "40 pontuadas e 20 pré-teste espalhadas",
                                "isCorrect": false
                            },
                            {
                                "text": "45 pontuadas e 15 pré-teste marcadas na prova",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Qual é o seat time máximo do exame, segundo o guia?",
                        "difficulty": "facil",
                        "explanation": "O guia define 120 minutos de seat time pro piloto. Com 60 questões, o ritmo é de 2 minutos por questão.",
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
                        "statement": "Qual destes temas está explicitamente FORA do escopo da prova?",
                        "difficulty": "medio",
                        "explanation": "Fundamentos de computação em nuvem estão fora de escopo, junto com conceitos gerais de SIEM, teoria de segurança e INFRA/APM. Ingestão, regras custom e content packs são conteúdo central.",
                        "options": [
                            {
                                "text": "Fundamentos de computação em nuvem",
                                "isCorrect": true
                            },
                            {
                                "text": "Ingestão de logs de segurança",
                                "isCorrect": false
                            },
                            {
                                "text": "Desenvolvimento de regras custom",
                                "isCorrect": false
                            },
                            {
                                "text": "Ativação de content packs",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Qual domínio da prova corresponde a dashboards de segurança, workflows e case management?",
                        "difficulty": "medio",
                        "explanation": "O domínio Incident Response, Dashboarding, and Automation (SOAR) reúne o workflow de resposta, dashboards, automação e cases. Content packs e melhoria contínua são outros domínios.",
                        "options": [
                            {
                                "text": "Incident Response, Dashboarding, and Automation (SOAR)",
                                "isCorrect": true
                            },
                            {
                                "text": "Content Pack Implementation and Usage (packs prontos)",
                                "isCorrect": false
                            },
                            {
                                "text": "Automation and Operational Improvement (operação contínua)",
                                "isCorrect": false
                            },
                            {
                                "text": "Cloud SIEM Fundamentals for AWS (ingestão de logs)",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Cenário: faltam duas semanas pra prova e o candidato decidiu entre revisar glossário de SIEM clássico ou praticar o fluxo de coleta, regra e triage no produto. O que o guia recomenda?",
                        "difficulty": "dificil",
                        "explanation": "O guia recomenda meses de uso prático e um learning path com cursos; a prova é operacional, e o glossário geral de SIEM está fora de escopo. Praticar o fluxo no produto é o caminho alinhado ao exame.",
                        "options": [
                            {
                                "text": "Praticar o fluxo de coleta, regra e triage no produto",
                                "isCorrect": true
                            },
                            {
                                "text": "Revisar o glossário clássico de SIEM da biblioteca",
                                "isCorrect": false
                            },
                            {
                                "text": "Estudar fundamentos de virtualização e nuvem híbrida",
                                "isCorrect": false
                            },
                            {
                                "text": "Decorar a arquitetura interna do Agent de infraestrutura",
                                "isCorrect": false
                            }
                        ]
                    }
                ]
            }
        ]
    },
    {
        "titulo": "Módulo 2 - Ingestão e gestão dos logs de segurança",
        "aulas": [
            {
                "titulo": "O setup do Datadog pra segurança",
                "blocks": [
                    {
                        "type": "text",
                        "value": "# O setup do Datadog pra segurança\n\nPrimeiro mergulho prático do domínio de fundamentos: o Datadog setup. Antes de qualquer detection rule brilhar, três coisas precisam existir: logs de segurança chegando, organização pra recebê-los e usuários com papéis certos. A aula percorre o caminho de configuração oficial e, principalmente, a verificação de que ele funcionou."
                    },
                    {
                        "type": "quote",
                        "value": "A prova trata setup como subtópico duplo: **Datadog setup** e **configuration and verification**. O fluxo canônico do guia: integrar a conta AWS, habilitar o CloudTrail, encaminhar os logs pro Datadog e verificar no Log Explorer e no Signals Explorer."
                    },
                    {
                        "type": "text",
                        "value": "## 1. O que precisa existir antes\n\nTrês pré-requisitos, na ordem em que travam o sistema:\n\n1. **Logs chegando**: uma fonte de eventos de segurança entregando eventos no Datadog; o exemplo canônico do guia é o CloudTrail.\n2. **Organização pronta**: os logs passam por pipelines de processamento e caem em indexes com retenção; sem isso não há sinal nem investigação (aulas 4 e 5 deste módulo).\n3. **Usuários com papéis**: o time precisa de acesso às áreas de Security; as permissões do Datadog controlam quem vê signals, quem edita regras e quem administra a configuração de logs.\n\nO ponto de prova: o Cloud SIEM não tem setup de servidor nem appliance. O setup é o das condições: ingestão, organização e acesso."
                    },
                    {
                        "type": "text",
                        "value": "## 2. O caminho de configuração\n\nO assistente mora na tela de **Security Configuration Setup > Cloud SIEM**, escolhendo AWS como ambiente a proteger. Os estágios do guia oficial:\n\n1. **Integrar a conta AWS** no Datadog pelo tile da integração, com CloudFormation (automático) ou role delegation (manual).\n2. **Habilitar o CloudTrail**: criar o trail que grava os eventos num bucket S3.\n3. **Encaminhar os logs pro Datadog**: na via CloudFormation, o parâmetro **Send Logs to Datadog** provisiona o Lambda Forwarder; a alternativa moderna é o Amazon Data Firehose.\n4. **Verificar**: conferir ingestão, regras e sinais (próxima seção)."
                    },
                    {
                        "type": "code",
                        "value": "```text\nsetup Cloud SIEM pra AWS\n  |\n  +-- 1. integrar a conta AWS (CloudFormation ou role delegation)\n  +-- 2. habilitar o CloudTrail (trail gravando num bucket S3)\n  +-- 3. encaminhar logs (forwarder Lambda ou Amazon Data Firehose)\n  +-- 4. verificar (Log Explorer e Signals Explorer)\n```"
                    },
                    {
                        "type": "text",
                        "value": "## 3. A verificação da configuração\n\nO subtópico configuration and verification do guia pede prova de que o fluxo funciona de ponta a ponta:\n\n1. **Log chegou**: no Log Explorer, filtrar `service:cloudtrail` e ver eventos recentes da conta.\n2. **Regra avaliou**: as detection rules out-of-the-box valem automaticamente sobre os logs processados; não é preciso ativar regra nenhuma pra começar.\n3. **Sinal nasce**: no Signals Explorer (Security > Signals), conferir se detecções aparecem conforme a conta gera eventos.\n\nSe qualquer etapa falha, o problema está antes dela: sem log não há casamento de regra, e sem casamento não há sinal."
                    },
                    {
                        "type": "code",
                        "value": "```text\n# checagem de ingestão no Log Explorer\nservice:cloudtrail\n\n# refinando por evento específico do trail\nservice:cloudtrail @evt.name:CreateUser\n```"
                    },
                    {
                        "type": "table",
                        "value": "[[\"Checagem\",\"Onde se faz\",\"O que indica\"],[\"service:cloudtrail retorna eventos\",\"Log Explorer\",\"ingestão funcionando\"],[\"Regras OOTB valendo sem ajuste\",\"Detection Rules\",\"avaliação automática\"],[\"Detecções na fila\",\"Security > Signals\",\"fluxo de ponta a ponta\"]]"
                    },
                    {
                        "type": "quote",
                        "value": "Pegadinha: \"configurei a integração AWS, cadê os logs de segurança?\" A integração de métricas e eventos não entrega logs sozinha; encaminhar logs é etapa separada (forwarder ou Firehose). E a checagem de ingestão é no Log Explorer, não no tile da integração."
                    },
                    {
                        "type": "text",
                        "value": "## 4. Onde o Cloud SIEM aparece na plataforma\n\nDepois do setup, o Cloud SIEM vive na área **Security** do Datadog: o **Signals Explorer** com a fila de sinais, o catálogo de **Detection Rules** e os dashboards de segurança. O alimento vem do lado **Logs**: Log Explorer pra busca, com indexes e pipelines em **Logs > Configuration**. A prova trata as duas casas como um sistema só: Security consome o que Logs organiza."
                    },
                    {
                        "type": "text",
                        "value": "## 5. Resumo da aula\n\n- Pré-requisitos: logs chegando, organização com indexes e pipelines, usuários com papéis.\n- Caminho: integrar AWS, habilitar CloudTrail, encaminhar logs, verificar.\n- Verificação: `service:cloudtrail` no Log Explorer e detecções no Signals Explorer.\n- Regras out-of-the-box valem automaticamente sobre os logs processados."
                    }
                ],
                "questions": [
                    {
                        "statement": "A conta AWS foi integrada e o trail do CloudTrail está gravando. Qual consulta no Log Explorer confirma que a ingestão de logs de segurança funcionou?",
                        "difficulty": "facil",
                        "explanation": "A verificação oficial do guia é filtrar `service:cloudtrail` no Log Explorer e ver eventos recentes. Tile de integração, fila de incidents e Metrics Explorer mostram outras coisas, não a chegada do log.",
                        "options": [
                            {
                                "text": "Filtrar por service:cloudtrail e ver eventos recentes",
                                "isCorrect": true
                            },
                            {
                                "text": "Abrir o tile da integração AWS e ler o status do crawl",
                                "isCorrect": false
                            },
                            {
                                "text": "Consultar a fila de incidents abertos no produto",
                                "isCorrect": false
                            },
                            {
                                "text": "Contar os hosts AWS que aparecem no Metrics Explorer",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Segundo o setup do Cloud SIEM, o que precisa existir antes de qualquer regra gerar sinal?",
                        "difficulty": "facil",
                        "explanation": "A detecção nasce das condições: logs de segurança chegando e organizados (processados e indexados) no Datadog. Agent, dashboard e workflow são peças úteis, mas não são pré-requisito do sinal.",
                        "options": [
                            {
                                "text": "Logs de segurança chegando e organizados no Datadog",
                                "isCorrect": true
                            },
                            {
                                "text": "Um Agent instalado em cada servidor da conta AWS",
                                "isCorrect": false
                            },
                            {
                                "text": "Um dashboard publicado pra cada regra de detecção",
                                "isCorrect": false
                            },
                            {
                                "text": "Um workflow de resposta configurado por fonte de log",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "No fluxo de configuração com CloudFormation, o que o parâmetro Send Logs to Datadog provisiona?",
                        "difficulty": "medio",
                        "explanation": "Responder Sim pra Send Logs to Datadog configura o Datadog Lambda Forwarder, que passa a entregar os logs (como os do CloudTrail) no Datadog. O trail em si e a varredura de configuração são etapas e produtos distintos.",
                        "options": [
                            {
                                "text": "O Lambda Forwarder que entrega os logs no Datadog",
                                "isCorrect": true
                            },
                            {
                                "text": "O trail do CloudTrail gravando num bucket S3 novo",
                                "isCorrect": false
                            },
                            {
                                "text": "A varredura de configuração do Cloud Security",
                                "isCorrect": false
                            },
                            {
                                "text": "O delivery stream do Firehose com API key pronta",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Depois do setup, onde ficam os logs que alimentam o SIEM e a fila de sinais, respectivamente?",
                        "difficulty": "medio",
                        "explanation": "Os logs ficam no Log Explorer (com configuração em Logs > Configuration) e a fila de sinais fica em Security > Signals. A prova gasta distratores trocando essas casas.",
                        "options": [
                            {
                                "text": "No Log Explorer e em Security > Signals",
                                "isCorrect": true
                            },
                            {
                                "text": "No tile da integração AWS e no Metrics Explorer",
                                "isCorrect": false
                            },
                            {
                                "text": "No Infrastructure List e no Log Explorer",
                                "isCorrect": false
                            },
                            {
                                "text": "No Observability Pipelines e nos dashboards",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Cenário: a conta foi integrada e o trail existe, mas service:cloudtrail não retorna nada no Log Explorer. Qual etapa do setup falhou?",
                        "difficulty": "dificil",
                        "explanation": "O encaminhamento é etapa separada da integração e do trail: sem forwarder ou Firehose entregando os logs, eles nunca chegam ao Datadog. O crawl de métricas e o suporte a eventos de management não são o problema aqui.",
                        "options": [
                            {
                                "text": "O encaminhamento: os logs não estão sendo enviados ao Datadog",
                                "isCorrect": true
                            },
                            {
                                "text": "A verificação: a consulta certa é @evt.name sem filtro nenhum",
                                "isCorrect": false
                            },
                            {
                                "text": "A integração: o crawl de métricas ainda não rodou na conta",
                                "isCorrect": false
                            },
                            {
                                "text": "O trail: eventos de management não são suportados pelo SIEM",
                                "isCorrect": false
                            }
                        ]
                    }
                ]
            },
            {
                "titulo": "Integração AWS e coleta de logs",
                "blocks": [
                    {
                        "type": "text",
                        "value": "# Integração AWS e coleta de logs\n\nCom o setup entendido, a aula desce pra engenharia: como a integração Amazon Web Services autentica, quais serviços da AWS geram logs de segurança e por quais caminhos esses logs chegam ao Datadog. É o miolo do subtópico AWS integration and log collection do guia."
                    },
                    {
                        "type": "quote",
                        "value": "Decore os três blocos: **como autenticar** (role delegation com IAM), **o que coletar** (CloudTrail, GuardDuty, VPC Flow Logs, ELB, S3 access, Route 53) e **como encaminhar** (forwarder Lambda, subscription filters e Firehose, próxima aula)."
                    },
                    {
                        "type": "text",
                        "value": "## 1. A integração Amazon Web Services\n\nA integração AWS conecta a conta ao Datadog e coleta métricas, eventos e tags de dezenas de serviços via CloudWatch. Formas de instalar:\n\n- **Automática**: CloudFormation (o caminho mais rápido), Terraform, Control Tower ou o desenho multi-conta com AWS Organizations.\n- **Manual**: **role delegation**, criando uma IAM role na conta AWS que o Datadog assume; access keys existem só pra casos específicos como GovCloud.\n\nUm detalhe que separa candidato preparado: a integração de métricas é uma coisa, a entrega de logs é outra, com caminho próprio (seção 4)."
                    },
                    {
                        "type": "text",
                        "value": "## 2. Credenciais IAM e delegation via role\n\nNo role delegation, a conta cria uma IAM role que confia na conta de serviço do Datadog; o Datadog assume essa role pra ler os dados. O que cai em prova:\n\n- A role carrega a **policy de integração**, com permissões de leitura como `cloudtrail:DescribeTrails`, `cloudtrail:GetTrailStatus` e `logs:DescribeLogGroups`.\n- Quando o produto também coleta recursos da conta, anexa-se a policy gerenciada **SecurityAudit** da AWS.\n- O princípio é o de sempre: menor privilégio, só leitura do que a coleta precisa."
                    },
                    {
                        "type": "code",
                        "value": "```json\n{\n  \"Effect\": \"Allow\",\n  \"Action\": [\n    \"cloudtrail:DescribeTrails\",\n    \"cloudtrail:GetTrailStatus\",\n    \"cloudtrail:LookupEvents\"\n  ],\n  \"Resource\": \"*\"\n}\n```"
                    },
                    {
                        "type": "text",
                        "value": "## 3. Quais serviços geram logs de segurança\n\nO catálogo clássico do guia, com a pergunta que cada fonte responde:\n\n- **CloudTrail**: quem chamou qual API, quando e de onde; a base da detecção de identidade.\n- **GuardDuty**: findings de ameaça do detector gerenciado da própria AWS.\n- **VPC Flow Logs**: tráfego IP aceito e rejeitado por interface.\n- **ELB**: registros de acesso dos load balancers.\n- **S3 access logs**: quem tocou em qual objeto do bucket.\n- **Route 53**: consultas DNS resolvidas, essenciais pra caçar comunicação com domínio malicioso.\n\nCada fonte acende uma região escura do ambiente; a escolha delas é decisão de cobertura (e de custo, aula 4)."
                    },
                    {
                        "type": "table",
                        "value": "[[\"Fonte\",\"O que registra\",\"Caminho típico de entrega\"],[\"CloudTrail\",\"chamadas de API da conta\",\"trail no S3 ou log group\"],[\"GuardDuty\",\"findings do detector gerenciado\",\"S3, EventBridge ou CloudWatch\"],[\"VPC Flow Logs\",\"tráfego aceito e rejeitado\",\"CloudWatch ou S3\"],[\"Route 53\",\"consultas DNS resolvidas\",\"CloudWatch ou S3\"]]"
                    },
                    {
                        "type": "text",
                        "value": "## 4. Os caminhos clássicos de encaminhamento\n\nDois caminhos tradicionais levam esses logs até o Datadog:\n\n1. **Forwarder Lambda**: função que assina buckets S3 e log groups do CloudWatch e repassa os eventos; o fluxo clássico do CloudTrail é o trigger de *object create events* no bucket do trail.\n2. **Subscription filters**: o log group do CloudWatch publica num destino (Kinesis Data Stream ou Firehose) através de um filtro de assinatura.\n\nDetalhe de prova: o número de subscription filters por log group é limitado a dois, então o desenho multi-destino se planeja antes de criar o terceiro consumidor."
                    },
                    {
                        "type": "code",
                        "value": "```bash\naws logs put-subscription-filter \\\\\n  --log-group-name /aws/vpc/flowlogs \\\\\n  --filter-name datadog \\\\\n  --filter-pattern \"\" \\\\\n  --destination-arn <arn-do-destino> \\\\\n  --role-arn <arn-da-role>\n```"
                    },
                    {
                        "type": "quote",
                        "value": "Pegadinha: a integração AWS de métricas não entrega logs. Log é etapa separada, com forwarder ou Firehose. E o forwarder assina S3 e CloudWatch; ele não faz polling da API do CloudTrail."
                    },
                    {
                        "type": "text",
                        "value": "## 5. Resumo da aula\n\n- Instalação: CloudFormation, Terraform, Control Tower, Organizations ou role delegation manual com IAM policy de leitura.\n- Fontes de segurança: CloudTrail, GuardDuty, VPC Flow Logs, ELB, S3 access, Route 53.\n- Caminhos clássicos: forwarder Lambda (trigger em S3 ou assinatura em CloudWatch) e subscription filters.\n- Métricas e logs são coleções separadas na integração; confunda e a questão cai."
                    }
                ],
                "questions": [
                    {
                        "statement": "Qual é o método manual que conecta uma conta AWS ao Datadog criando uma IAM role pra ser assumida?",
                        "difficulty": "facil",
                        "explanation": "Role delegation é o caminho manual: a conta cria a role com a policy de integração e o Datadog a assume pra coletar. Access keys são caso específico e peering de VPC não existe nesse fluxo.",
                        "options": [
                            {
                                "text": "Role delegation com a policy de integração anexada",
                                "isCorrect": true
                            },
                            {
                                "text": "Access keys de um usuário root da conta da empresa",
                                "isCorrect": false
                            },
                            {
                                "text": "Peering de VPC entre a conta e o Datadog",
                                "isCorrect": false
                            },
                            {
                                "text": "Cópia manual das métricas via API do CloudWatch",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Qual serviço da AWS entrega findings de ameaça prontos, de um detector gerenciado pela própria AWS?",
                        "difficulty": "facil",
                        "explanation": "O GuardDuty analisa a conta e emite findings de ameaça, que no desenho com Datadog viram logs como outro qualquer. CloudTrail registra API, Route 53 resolve DNS e AWS Config cuida de configuração.",
                        "options": [
                            {
                                "text": "GuardDuty",
                                "isCorrect": true
                            },
                            {
                                "text": "CloudTrail",
                                "isCorrect": false
                            },
                            {
                                "text": "Route 53",
                                "isCorrect": false
                            },
                            {
                                "text": "AWS Config",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Os logs do CloudTrail são entregues num bucket S3. Qual é o caminho clássico pra trazê-los ao Datadog?",
                        "difficulty": "medio",
                        "explanation": "O fluxo clássico é o Forwarder Lambda com trigger de object create events no bucket do trail. Subscription filter é destino de log group do CloudWatch, e a integração não faz polling de logs do CloudTrail.",
                        "options": [
                            {
                                "text": "Forwarder Lambda com trigger de object create no bucket",
                                "isCorrect": true
                            },
                            {
                                "text": "Subscription filter apontando direto pro bucket do trail",
                                "isCorrect": false
                            },
                            {
                                "text": "Polling da API do CloudTrail feito pela integração",
                                "isCorrect": false
                            },
                            {
                                "text": "Cópia dos objetos pro CloudWatch com o Agent Datadog",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Por que o desenho de subscription filters no CloudWatch exige planejamento?",
                        "difficulty": "medio",
                        "explanation": "Cada log group aceita no máximo dois subscription filters simultâneos, então múltiplos consumidores precisam de um desenho com stream intermediário. Não há taxa por filtro nem restrição de nível de log.",
                        "options": [
                            {
                                "text": "Cada log group aceita um número limitado de filtros simultâneos",
                                "isCorrect": true
                            },
                            {
                                "text": "O filtro só entrega logs de nível ERROR e WARN do grupo",
                                "isCorrect": false
                            },
                            {
                                "text": "O CloudWatch cobra uma taxa mensal adicional por cada filtro criado",
                                "isCorrect": false
                            },
                            {
                                "text": "Filtros distintos não podem apontar pro mesmo destino nunca",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Cenário: o time quer detectar servidores resolvendo domínios maliciosos e os logs do Route 53 Resolver já chegam num log group do CloudWatch. Qual par fecha o circuito até o sinal?",
                        "difficulty": "dificil",
                        "explanation": "A fonte certa é o Route 53 e, estando ela num log group, o encaminhamento se faz com subscription filter (ou forwarder assinando o grupo). Trigger de bucket serve pra S3, e EventBridge e CloudTrail não são o caminho desses logs.",
                        "options": [
                            {
                                "text": "Subscription filter no log group entregando no Datadog",
                                "isCorrect": true
                            },
                            {
                                "text": "Forwarder Lambda com trigger de object create no bucket",
                                "isCorrect": false
                            },
                            {
                                "text": "Regra do EventBridge chamando a API do SIEM a cada finding",
                                "isCorrect": false
                            },
                            {
                                "text": "Trail multirregião do CloudTrail apontando pro log group",
                                "isCorrect": false
                            }
                        ]
                    }
                ]
            },
            {
                "titulo": "O caminho Amazon Data Firehose",
                "blocks": [
                    {
                        "type": "text",
                        "value": "# O caminho Amazon Data Firehose\n\nO caminho moderno de entrega de logs de serviços AWS: o Amazon Data Firehose (antes conhecido como Kinesis Data Firehose) com o **Datadog destination**. A aula mostra como o delivery stream se monta, o que o IAM exige, como verificar a entrega e quando escolher Firehose no lugar dos caminhos clássicos."
                    },
                    {
                        "type": "quote",
                        "value": "A prova cita Kinesis Data Firehose pelo nome antigo; o serviço hoje se chama **Amazon Data Firehose** e tem o Datadog como destination pronto. A ideia central: entrega gerenciada pela AWS, sem forwarder pra manter."
                    },
                    {
                        "type": "text",
                        "value": "## 1. O que é o Firehose nesse desenho\n\nO Amazon Data Firehose é o serviço gerenciado de entrega de streaming da AWS: captura dados, faz buffer e entrega num destino. O Datadog é um dos destinations nativos: cria-se um delivery stream apontando pro Datadog, informa a API key e o endpoint do site da organização, e a AWS cuida da infraestrutura de entrega.\n\nA diferença contra o clássico: o forwarder Lambda é uma função que se provisiona e se mantém na conta; o Firehose é serviço gerenciado, sem função de encaminhamento pra operar, escalar e atualizar."
                    },
                    {
                        "type": "text",
                        "value": "## 2. Montando o delivery stream\n\nO passo a passo do fluxo oficial:\n\n1. **Source**: um Kinesis Data Stream (quando o Datadog não é o único consumidor dos logs) ou **Direct PUT** (log groups do CloudWatch escrevem direto no Firehose).\n2. **Destination**: selecionar **Datadog** como provedor de destino e o endpoint HTTP do site da organização.\n3. **Autenticação**: informar a **API key** (direto ou via Secrets Manager).\n4. **Ajustes**: retry duration em caso de falha de entrega, buffer size e **Parameters**, que viram tags nos logs entregues.\n5. **Backup**: apontar um bucket S3 pros eventos que falharem na entrega."
                    },
                    {
                        "type": "code",
                        "value": "```text\nCloudWatch log groups --(subscription filter)--> Kinesis Data Stream\n                                                          |\n                                                          v\n                                     Amazon Data Firehose (delivery stream)\n                                                          |\n                                                          v\n                                               Datadog destination (API key)\n```"
                    },
                    {
                        "type": "text",
                        "value": "## 3. IAM, filtros e limites\n\n- A role de entrega precisa permitir `firehose:PutRecord` e `firehose:PutRecordBatch` (e `kinesis:PutRecord`, `kinesis:PutRecords` quando há um stream na frente).\n- O CloudWatch publica no Firehose via **subscription filter**; o destino tem que estar na mesma conta AWS do log group.\n- A doc sugere **buffer de 2 MiB** pra respeitar o limite de eventos por lote do intake do Datadog; aumentar demais derruba lote.\n- No Log Explorer, o log chega com rastro da origem: dá pra filtrar por `@aws.firehose.arn`."
                    },
                    {
                        "type": "code",
                        "value": "```json\n{\n  \"Effect\": \"Allow\",\n  \"Action\": [\n    \"firehose:PutRecord\",\n    \"firehose:PutRecordBatch\"\n  ],\n  \"Resource\": \"<arn-do-delivery-stream>\"\n}\n```"
                    },
                    {
                        "type": "table",
                        "value": "[[\"Elemento\",\"O que faz\"],[\"Direct PUT\",\"log groups escrevem direto no Firehose\"],[\"Kinesis Data Stream\",\"fan-out pra múltiplos consumidores\"],[\"Parameters\",\"viram tags nos logs entregues\"],[\"Backup S3\",\"guarda eventos que falharam na entrega\"]]"
                    },
                    {
                        "type": "text",
                        "value": "## 4. Quando escolher Firehose contra os clássicos\n\nO Firehose brilha em duas situações: **volume alto** de logs vindos do CloudWatch (a doc recomenda explicitamente pra alto volume) e o desejo de **não gerenciar forwarder** (sem Lambda pra atualizar, escalar e monitorar). O forwarder continua sendo o caminho indicado pra logs que já caem num bucket S3 ou de fontes que não streameiam direto pro Firehose; muita empresa roda os dois lado a lado, cada um no seu território."
                    },
                    {
                        "type": "quote",
                        "value": "Pegadinha: Firehose não substitui o forwarder em todo caso; ele é o preferido pra volume alto do CloudWatch. E o buffer tem recomendação específica de 2 MiB: aumentar demais estoura o limite de eventos por lote do intake."
                    },
                    {
                        "type": "text",
                        "value": "## 5. Verificação e tags automáticas\n\nDepois de criar o stream, valide no Log Explorer com `@aws.firehose.arn:\"<ARN>\"`. Os logs ganham tags automáticas (`region`, `aws_account`, `sourcecategory:aws`) e o source é deduzido do nome do log group, como lambda a partir de `/aws/lambda/minha-funcao`. Os Parameters do stream podem definir source, service e tags pro lote inteiro, com prioridade sobre a dedução automática."
                    },
                    {
                        "type": "text",
                        "value": "## 6. Resumo da aula\n\n- Firehose com Datadog destination: entrega gerenciada pela AWS, sem função de forwarder.\n- Source: Kinesis Data Stream ou Direct PUT; destination: Datadog com API key e endpoint do site.\n- IAM entrega PutRecord e PutRecordBatch; buffer sugerido de 2 MiB; backup S3 pra falhas.\n- Use pra volume alto de CloudWatch; forwarder segue pra S3 e fontes sem stream."
                    }
                ],
                "questions": [
                    {
                        "statement": "Ao criar o delivery stream no Amazon Data Firehose, o que se configura pra entregar logs ao Datadog?",
                        "difficulty": "facil",
                        "explanation": "O Datadog é um destination nativo do Firehose: seleciona o provedor Datadog, o endpoint do site da organização e a API key. Lambda, S3 e Observability Pipelines não são o destination desse fluxo.",
                        "options": [
                            {
                                "text": "Destination Datadog com API key e endpoint do site",
                                "isCorrect": true
                            },
                            {
                                "text": "Destination Lambda com o ARN do forwarder oficial",
                                "isCorrect": false
                            },
                            {
                                "text": "Destination S3 com bucket da conta de segurança",
                                "isCorrect": false
                            },
                            {
                                "text": "Destination HTTP com endpoint do Observability",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Qual característica diferencia o caminho Amazon Data Firehose do forwarder Lambda?",
                        "difficulty": "facil",
                        "explanation": "O Firehose é serviço gerenciado da AWS: entrega sem função pra manter, escalar e atualizar. O forwarder continua válido pra S3 e fontes sem stream, e a integração com a conta segue necessária.",
                        "options": [
                            {
                                "text": "É serviço gerenciado pela AWS, sem função pra manter",
                                "isCorrect": true
                            },
                            {
                                "text": "Comprime e criptografa os logs antes de qualquer entrega",
                                "isCorrect": false
                            },
                            {
                                "text": "Funciona apenas com logs de aplicações escritas in-house",
                                "isCorrect": false
                            },
                            {
                                "text": "Elimina a necessidade de qualquer integração com a conta",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Em qual situação a doc do Datadog recomenda o Firehose no lugar dos caminhos clássicos?",
                        "difficulty": "medio",
                        "explanation": "A recomendação explícita é pra envio de logs em volume muito alto a partir do CloudWatch, onde o Firehose tira o forwarder do caminho. Métricas, traces e varredura de recursos não passam por esse fluxo.",
                        "options": [
                            {
                                "text": "Envio de logs em volume muito alto a partir do CloudWatch",
                                "isCorrect": true
                            },
                            {
                                "text": "Coleta de métricas do CloudWatch com a menor latência possível",
                                "isCorrect": false
                            },
                            {
                                "text": "Encaminhamento de traces de funções Lambda pro APM",
                                "isCorrect": false
                            },
                            {
                                "text": "Varredura de buckets com a policy SecurityAudit anexada",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Entregas via Firehose falharam depois de esgotar o retry. Qual recurso do delivery stream segura esses eventos?",
                        "difficulty": "medio",
                        "explanation": "O backup em S3 configurado no delivery stream guarda os eventos que falharam na entrega, permitindo recuperar depois (por exemplo, apontando o forwarder pro bucket). Buffer, Parameters e Direct PUT não recuperam falha.",
                        "options": [
                            {
                                "text": "O backup em S3, que guarda os eventos que falharam",
                                "isCorrect": true
                            },
                            {
                                "text": "O buffer maior, que reenvia o lote automaticamente",
                                "isCorrect": false
                            },
                            {
                                "text": "Os Parameters, que reagenda a entrega com outra tag",
                                "isCorrect": false
                            },
                            {
                                "text": "O Direct PUT, que grava uma cópia extra no stream",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Cenário: os mesmos logs do CloudWatch precisam alimentar o Datadog e um data lake interno, e o log group já usa os dois filtros de assinatura permitidos. Qual desenho resolve?",
                        "difficulty": "dificil",
                        "explanation": "Com os dois filtros do log group ocupados, o desenho é um Kinesis Data Stream na frente e consumidores separados atrás dele (Firehose pro Datadog e outro destino pro lake). Os demais ignoram o limite ou duplicam de forma errada.",
                        "options": [
                            {
                                "text": "Um Kinesis Data Stream na frente, com consumidores separados pra cada destino",
                                "isCorrect": true
                            },
                            {
                                "text": "Dois delivery streams criados com Direct PUT no mesmo log group da conta",
                                "isCorrect": false
                            },
                            {
                                "text": "Duplicar o forwarder Lambda com duas API keys diferentes do Datadog",
                                "isCorrect": false
                            },
                            {
                                "text": "Dois subscription filters extras apontando cada um pra um bucket S3 distinto",
                                "isCorrect": false
                            }
                        ]
                    }
                ]
            },
            {
                "titulo": "Estratégia de indexes e retenção",
                "blocks": [
                    {
                        "type": "text",
                        "value": "# Estratégia de indexes e retenção\n\nLog chegando é metade do jogo; a outra metade é decidir o que fica **indexado**, por quanto tempo e a que custo. Esta aula cobre o subtópico log management and indexing strategy do guia: indexes, filtros de inclusão e exclusão, retenção e o trade-off que toda organização negocia."
                    },
                    {
                        "type": "quote",
                        "value": "Frase de ouro da prova: **log ingerido sem index não vira sinal**. As detection rules consultam o que está indexado; indexar tudo é caro demais. A estratégia de indexes é onde cobertura e custo se equilibram."
                    },
                    {
                        "type": "text",
                        "value": "## 1. Indexado é diferente de ingerido\n\nO modelo do Datadog separa ingestão de indexação: todo log ingerido passa pelo processamento, mas só o que cai num **index** fica retido e pesquisável. Um index é a segmentação que controla:\n\n- **Retenção**: por quanto tempo o log fica pesquisável.\n- **Cota diária**: teto de logs armazenados por dia.\n- **Uso e billing**: onde o consumo aparece e se mede.\n\nPra segurança isso é decisivo: o log que não é indexado não alimenta detection rules nem investigação, por mais que tenha chegado até a plataforma."
                    },
                    {
                        "type": "text",
                        "value": "## 2. Filtros de inclusão e a ordem dos indexes\n\nTodo index tem um **filtro de inclusão** que define quais logs entram nele. A regra de roteamento é simples e cai em prova: **o log entra no primeiro index cujo filtro casa**, e a ordem dos indexes pode ser reordenada na configuração.\n\nA conta nasce com um index default que casa com tudo. Na prática, criam-se indexes específicos: um pra logs de segurança com retenção maior, outro pra logs de aplicação barulhentos com retenção curta, e um que pega o resto."
                    },
                    {
                        "type": "code",
                        "value": "```text\nlog processado\n   |\n   v\nindex seguranca   filtro: service:cloudtrail   (casou? entra aqui)\n   |\n   v (nao casou)\nindex apps        filtro: service:meu-app      (casou? entra aqui)\n   |\n   v (nao casou)\nindex default     filtro: *                     (pega o resto)\n```"
                    },
                    {
                        "type": "text",
                        "value": "## 3. Filtros de exclusão e sampling\n\nDentro do index, **filtros de exclusão** evitam indexar o que não vale o custo. Cada um tem:\n\n- uma **query** que seleciona os logs candidatos;\n- uma **regra de sampling** de 0 a 100% (o padrão exclui 100% dos que casam);\n- um toggle ativo/inativo.\n\nO sampling pode ser por log individual ou **por valor único de atributo** (por exemplo, preservar tudo de um usuário ou trace específico). Detalhe fino: só o **primeiro filtro ativo** que casa é aplicado; os seguintes são ignorados pra aquele log, mesmo que não o removam. E o log excluído não some do universo: continua no Live Tail, pode gerar métricas e pode ser arquivado."
                    },
                    {
                        "type": "code",
                        "value": "```text\n# exemplo de filtro de exclusão com sampling\nquery:    service:elb @http.status_code:200 @http.url:\"/health*\"\nsampling: excluir 80% dos logs que casarem\n```"
                    },
                    {
                        "type": "table",
                        "value": "[[\"Peça do index\",\"O que controla\"],[\"Filtro de inclusão\",\"quais logs entram no index\"],[\"Filtro de exclusão\",\"qual fatia dos que entraram é descartada\"],[\"Cota diária\",\"teto de logs armazenados por dia\"],[\"Retenção\",\"por quanto tempo ficam pesquisáveis\"]]"
                    },
                    {
                        "type": "text",
                        "value": "## 4. Retenção por index e compliance\n\nA retenção é configurada **por index**, dentro dos períodos que o contrato da organização permite. Pra segurança, o racional é claro: logs que sustentam detecção e perícia ficam em index com retenção maior; logs de baixo valor ficam em index curto ou são excluídos por sampling. Relatórios e auditorias se apoiam nessa janela: a investigação de um incidente só alcança o que ainda está retido."
                    },
                    {
                        "type": "text",
                        "value": "## 5. O trade-off custo x cobertura\n\nO dilema de toda estratégia: indexar tudo dá cobertura máxima e conta alta; indexar pouco cega a detecção. Quatro alavancas:\n\n1. **Seleção de fontes**: ingerir as fontes com valor de segurança (aula 2).\n2. **Filtros de exclusão**: sampling do ruído conhecido dentro de fonte valiosa.\n3. **Retenção diferenciada**: períodos maiores só onde a investigação precisa.\n4. **Cota diária**: teto por index que protege o orçamento em dia anômalo; o que passa da cota não é indexado."
                    },
                    {
                        "type": "quote",
                        "value": "Pegadinha: \"excluído do index\" não é \"perdido\". O log excluído ainda passa pelo Live Tail, pode gerar métricas e pode ser arquivado. O que ele não faz é alimentar detecção e busca retroativa."
                    },
                    {
                        "type": "text",
                        "value": "## 6. Resumo da aula\n\n- Index controla retenção, cota diária e billing; a regra consulta o que está indexado.\n- O log entra no primeiro index cujo filtro de inclusão casa; ordem importa.\n- Exclusão com sampling de 0 a 100%; só o primeiro filtro ativo aplica no log.\n- Retenção por index; custo x cobertura se equilibra em fontes, filtros, retenção e cotas."
                    }
                ],
                "questions": [
                    {
                        "statement": "Logs ingeridos no Datadog, mas sem cair em nenhum index, alimentam as detection rules?",
                        "difficulty": "facil",
                        "explanation": "Não alimentam: as regras consultam os logs indexados, então o log ingerido sem index não vira sinal. Tag de fonte e normalização OCSF não mudam essa regra.",
                        "options": [
                            {
                                "text": "Não; as regras consultam somente o que está indexado",
                                "isCorrect": true
                            },
                            {
                                "text": "Sim, desde que a regra esteja marcada como tempo real",
                                "isCorrect": false
                            },
                            {
                                "text": "Sim, se o log chegar com a tag sourcecategory:aws",
                                "isCorrect": false
                            },
                            {
                                "text": "Não, exceto quando o pipeline aplica o OCSF no log",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Onde se configura por quanto tempo os logs de segurança ficam pesquisáveis?",
                        "difficulty": "facil",
                        "explanation": "A retenção é propriedade do index que retém o log. Regra, pipeline e delivery stream cuidam de detecção, processamento e entrega, respectivamente.",
                        "options": [
                            {
                                "text": "No index que retém esses logs",
                                "isCorrect": true
                            },
                            {
                                "text": "Na detection rule que os consome",
                                "isCorrect": false
                            },
                            {
                                "text": "No pipeline que faz o parse deles",
                                "isCorrect": false
                            },
                            {
                                "text": "No delivery stream que os entrega",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Dois indexes têm filtros de inclusão que casam com o mesmo log. Em qual index o log fica?",
                        "difficulty": "medio",
                        "explanation": "O log entra no primeiro index cujo filtro casa, seguindo a ordem configurada, que pode ser reordenada. Não há duplicação nem arbitragem por nome ou por default.",
                        "options": [
                            {
                                "text": "No primeiro cujo filtro casar, pela ordem configurada",
                                "isCorrect": true
                            },
                            {
                                "text": "Nos dois, duplicado e contando nas duas cotas diárias",
                                "isCorrect": false
                            },
                            {
                                "text": "No que tiver o nome mais próximo do serviço do log",
                                "isCorrect": false
                            },
                            {
                                "text": "No index default, que arbitra conflitos de filtro",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "O que acontece com um log casado por filtro de exclusão ativo com sampling de 100%?",
                        "difficulty": "medio",
                        "explanation": "Ele não é indexado, mas segue visível no Live Tail, pode gerar métricas e pode ser arquivado. Exclusão tira do index, não da plataforma inteira.",
                        "options": [
                            {
                                "text": "Não é indexado, mas segue no Live Tail e nas métricas",
                                "isCorrect": true
                            },
                            {
                                "text": "É apagado da plataforma inteira, sem deixar rastro",
                                "isCorrect": false
                            },
                            {
                                "text": "Vai pro index default com a menor retenção disponível",
                                "isCorrect": false
                            },
                            {
                                "text": "Só é indexado quando uma detection rule casar com ele",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Cenário: o time quer cortar o custo dos health checks no ELB mantendo visão estatística deles e sem perder a investigação do restante. Qual combinação resolve?",
                        "difficulty": "dificil",
                        "explanation": "A combinação é filtro de exclusão com sampling no index (reduz o custo de indexação) e métrica gerada a partir dos logs (mantém a visão estatística). Encurtar retenção ou cortar cota atingiria também o restante dos logs.",
                        "options": [
                            {
                                "text": "Filtro de exclusão com sampling no index e métrica gerada",
                                "isCorrect": true
                            },
                            {
                                "text": "Encurtar a retenção do index de segurança inteiro pela metade",
                                "isCorrect": false
                            },
                            {
                                "text": "Mover os logs de ELB pra um index sem filtro nenhum definido",
                                "isCorrect": false
                            },
                            {
                                "text": "Reduzir a cota diária do index até os health checks pararem",
                                "isCorrect": false
                            }
                        ]
                    }
                ]
            },
            {
                "titulo": "Processamento e normalização com OCSF",
                "blocks": [
                    {
                        "type": "text",
                        "value": "# Processamento e normalização com OCSF\n\nÚltima aula da ingestão: o que acontece com o log entre chegar e virar sinal. Os **pipelines** aplicam parse e enriquecimento; a normalização segue o **OCSF**, e o nome consistente dos atributos é o que permite escrever detecção uma vez e rodar em todas as fontes."
                    },
                    {
                        "type": "quote",
                        "value": "O subtópico log processing and normalization pede duas coisas: saber o que um pipeline faz (parse, remapeamento, enriquecimento) e o que o OCSF padroniza (atributos, objetos, categorias e classes de evento). A prova pergunta \"por que nome consistente importa\"."
                    },
                    {
                        "type": "text",
                        "value": "## 1. O que os pipelines fazem\n\nTodo log ingerido passa por **pipelines de processamento** antes de ser indexado:\n\n- **Parse**: extrair estrutura da mensagem (JSON, key-value, regex com grok).\n- **Remapeamento**: renomear atributos da fonte pra nomes padronizados.\n- **Enriquecimento**: adicionar contexto, como geolocalização de IP e tabelas de referência.\n\nOs **integration pipelines** prontos já cuidam das fontes conhecidas; pipelines custom refinam o que falta. É aqui que o log cru do CloudTrail vira evento com atributos pesquisáveis e comparáveis."
                    },
                    {
                        "type": "text",
                        "value": "## 2. O OCSF, o padrão aberto de eventos de segurança\n\nO **OCSF** (Open Cybersecurity Schema Framework) é um padrão open-source e neutro de fornecedor pra organizar e classificar eventos de segurança. A anatomia:\n\n- **Atributos**: o vocabulário comum; mesmo nome pra mesma coisa em qualquer fonte.\n- **Objetos**: grupos de atributos que representam entidades como user, process, device, file e malware.\n- **Categorias e classes de evento**: agrupam eventos por natureza (acesso e identidade, atividade de rede) e por subdivisão fina (como criação de usuário).\n- **Profiles e extensions**: camadas opcionais que estendem classes com atributos adicionais."
                    },
                    {
                        "type": "table",
                        "value": "[[\"Conceito OCSF\",\"O que é\",\"Exemplo\"],[\"Atributo\",\"campo com nome padronizado\",\"endereço de origem\"],[\"Objeto\",\"entidade que agrupa atributos\",\"user, process\"],[\"Categoria\",\"agrupamento maior de eventos\",\"acesso e identidade\"],[\"Classe\",\"subdivisão fina da categoria\",\"criação de usuário\"]]"
                    },
                    {
                        "type": "text",
                        "value": "## 3. Como o Datadog aplica o OCSF\n\nNo Cloud SIEM, os logs de segurança são **enriquecidos automaticamente com atributos OCSF no momento da ingestão**, por pipelines out-of-the-box que cobrem dezenas de fontes (CloudTrail, Okta, Duo, CrowdStrike, Windows Event Logs, Zscaler, Palo Alto, entre outras). Detalhes que caem em prova:\n\n- Os valores OCSF moram num **namespace próprio** (`ocsf`) nos atributos do log.\n- O remapeamento acontece nos **integration pipelines**, exibidos como Security Pipelines somente leitura no fim da lista de processadores.\n- O dashboard de qualidade OCSF permite revisar erros de schema por fonte."
                    },
                    {
                        "type": "code",
                        "value": "```text\n# antes: cada fonte com seu nome de campo\nCloudTrail        sourceIPAddress\nfirewall legado   src_ip_addr_fw\nproxy web         client.ip\n\n# depois da normalizacao OCSF: um nome so pra todas\n@ocsf.src_addr\n```"
                    },
                    {
                        "type": "text",
                        "value": "## 4. Por que nome consistente importa pra detecção\n\nCom todas as fontes falando o mesmo dialeto:\n\n1. **Regra escrita uma vez, valendo pra todas**: a detection rule filtra por atributo padronizado, não pelo campo específico de cada formato; as regras out-of-the-box funcionam de cara nas fontes suportadas.\n2. **Correlação entre fontes**: o phishing no email gate contra a escalação de privilégio no CloudTrail cruzam porque usuário e IP têm o mesmo nome nos dois eventos.\n3. **Investigação com query única**: o analista não decora o schema de cada produto pra triar.\n4. **Manutenção escalável**: fonte nova entra no mesmo padrão sem reescrever detecção."
                    },
                    {
                        "type": "text",
                        "value": "## 5. Facets e atributos de segurança\n\n**Facet** é o índice de busca de um atributo: transforma o campo em filtro pesquisável e agregável no Log Explorer e nos explorers de segurança. Atributos padronizados e remapeados já chegam com facets prontos; atributos custom de fonte exótica pedem facet criado à mão antes de render em filtro de query. Pra threat hunting e dashboards de segurança, facet no atributo certo é o que faz a busca responder."
                    },
                    {
                        "type": "quote",
                        "value": "Pegadinha: clonar um integration pipeline transforma os Security Pipelines OCSF em pipelines comuns, e a normalização automática daquele fluxo pode parar de valer. Prefira pipeline custom separado a clonar o pipeline principal da fonte."
                    },
                    {
                        "type": "text",
                        "value": "## 6. Resumo da aula\n\n- Pipelines aplicam parse, remapeamento e enriquecimento antes da indexação.\n- OCSF padroniza atributos, objetos, categorias e classes de evento.\n- Enriquecimento automático na ingestão via pipelines OOTB; valores no namespace ocsf.\n- Nome consistente: regra única, correlação e query única; facets fazem o campo buscar."
                    }
                ],
                "questions": [
                    {
                        "statement": "O que é o OCSF no contexto do Cloud SIEM do Datadog?",
                        "difficulty": "facil",
                        "explanation": "O OCSF é um padrão aberto e neutro de fornecedor que normaliza eventos de segurança. Não é serviço de entrega, nem linguagem de query, nem scanner de configuração.",
                        "options": [
                            {
                                "text": "Um padrão aberto que normaliza eventos de segurança",
                                "isCorrect": true
                            },
                            {
                                "text": "Um serviço da AWS de entrega de logs em streaming",
                                "isCorrect": false
                            },
                            {
                                "text": "A linguagem de query das detection rules do SIEM",
                                "isCorrect": false
                            },
                            {
                                "text": "Um scanner de configuração dos recursos da nuvem",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Em que momento os logs de segurança recebem atributos OCSF no Cloud SIEM?",
                        "difficulty": "facil",
                        "explanation": "O enriquecimento com atributos OCSF acontece na ingestão, por pipelines out-of-the-box da fonte. Ativação de regra, arquivamento e exportação vêm depois e não normalizam nada.",
                        "options": [
                            {
                                "text": "Na ingestão, por pipelines out-of-the-box da fonte",
                                "isCorrect": true
                            },
                            {
                                "text": "Na ativação da primeira detection rule da conta",
                                "isCorrect": false
                            },
                            {
                                "text": "No arquivamento de longa retenção pro bucket S3",
                                "isCorrect": false
                            },
                            {
                                "text": "Na exportação do log pra uma ferramenta externa",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Por que o nome consistente de atributos importa pra detecção?",
                        "difficulty": "medio",
                        "explanation": "Com o mesmo nome de atributo em todas as fontes, a regra é escrita uma vez e aplica em várias origens, e a correlação entre fontes passa a funcionar. Não é sobre tamanho de log nem sobre clonagem.",
                        "options": [
                            {
                                "text": "A regra é escrita uma vez e aplica em várias fontes",
                                "isCorrect": true
                            },
                            {
                                "text": "Cada fonte ganha campos exclusivos e mais legíveis",
                                "isCorrect": false
                            },
                            {
                                "text": "O tamanho dos logs armazenados em index diminui",
                                "isCorrect": false
                            },
                            {
                                "text": "Pipelines custom deixam de poder ser clonados",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "O que um facet habilita no Log Explorer?",
                        "difficulty": "medio",
                        "explanation": "O facet é o índice de busca do atributo: permite pesquisar, filtrar e agregar por ele. Indexação, parse e criação de regras são outras etapas do fluxo de logs.",
                        "options": [
                            {
                                "text": "Buscar e filtrar pelo atributo, com agregações",
                                "isCorrect": true
                            },
                            {
                                "text": "Indexar o log num index de segurança dedicado",
                                "isCorrect": false
                            },
                            {
                                "text": "Parsear a mensagem com um grok da própria fonte",
                                "isCorrect": false
                            },
                            {
                                "text": "Criar uma detection rule a partir do atributo",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Cenário: um firewall novo chega com campo próprio de IP de origem e o time quer que as regras OOTB de IP malicioso o enxerguem. Qual ação alinhada ao OCSF resolve?",
                        "difficulty": "dificil",
                        "explanation": "O caminho é remapear o campo da fonte pro atributo OCSF equivalente no pipeline; com o nome padronizado, as regras existentes passam a casar. Editar cada regra ou clonar o integration pipeline não escala e pode quebrar a normalização.",
                        "options": [
                            {
                                "text": "Remapear o campo pro atributo OCSF no pipeline",
                                "isCorrect": true
                            },
                            {
                                "text": "Criar um facet pro campo e editar cada regra OOTB",
                                "isCorrect": false
                            },
                            {
                                "text": "Clonar o integration pipeline da fonte sem mudanças",
                                "isCorrect": false
                            },
                            {
                                "text": "Renomear o index de segurança com o nome do firewall",
                                "isCorrect": false
                            }
                        ]
                    }
                ]
            }
        ]
    },
    {
        "titulo": "Módulo 3 - Regras de detecção",
        "aulas": [
            {
                "titulo": "Anatomia de uma detection rule",
                "blocks": [
                    {
                        "type": "text",
                        "value": "# Anatomia de uma detection rule\n\nO domínio Security Monitoring and Threat Detection começa pelos componentes da regra. Esta aula desmonta uma detection rule do Cloud SIEM peça por peça: a query que filtra logs, os cases que carregam a gravidade, o agrupamento por entidade e a mensagem que orienta quem vai triar."
                    },
                    {
                        "type": "quote",
                        "value": "A prova cobra a **anatomia**: query de log com filtros, cases com severidade, group by por entidade e mensagem de playbook. Decore também a consequência: quando pelo menos um case casa no período de avaliação, a regra gera um **signal**."
                    },
                    {
                        "type": "text",
                        "value": "## 1. A regra numa frase\n\nUma **detection rule** é lógica condicional aplicada aos logs ingeridos: uma query seleciona eventos, os **cases** decidem quando aquilo vira alerta. Quando pelo menos um case casa durante o período de avaliação, um **signal** nasce com gravidade, atributos e timeline.\n\nAntes do detalhe, a consequência prática: a regra consulta **logs indexados**. Ela é uma pergunta permanente feita sobre o que a plataforma retém; log que não chega ou não fica indexado nunca é visto por regra nenhuma."
                    },
                    {
                        "type": "text",
                        "value": "## 2. A query de log\n\nA base da regra é uma query escrita na **mesma sintaxe de busca do Log Explorer**: tags, texto livre e atributos com prefixo `@`. É aqui que o filtro elimina o irrelevante antes de qualquer contador rodar.\n\n```text\nservice:cloudtrail @evt.name:CreateAccessKey\n```\n\nUma query típica combina a fonte (`service:cloudtrail`), o evento (`@evt.name`) e condições de contexto (`@usr.id`, `@network.client.ip`). Dá pra contar valores únicos de um atributo no dropdown **Count** e usar esse contador nos cases."
                    },
                    {
                        "type": "text",
                        "value": "## 3. Cases: onde a gravidade nasce\n\nO **case** é o bloco que junta uma condição lógica com uma gravidade. A condição usa operadores como `>`, `>=`, `<`, `&&` e `||` sobre os contadores das queries, e o dropdown **Set severity to** define o nível: `INFO`, `LOW`, `MEDIUM`, `HIGH` ou `CRITICAL`.\n\n```text\nCondition 1   a > 10    Set severity to: CRITICAL\nCondition 2   a > 3     Set severity to: HIGH\nCondition 3   a > 0     Set severity to: INFO\n```\n\nDetalhes que a prova gosta de torcer:\n\n- O rótulo da query vem antes do operador: `a > 3` é válido, `3 < a` não é.\n- Os cases são avaliados em ordem, e o **primeiro que casa** define o sinal gerado; arrastar a ordem muda o resultado.\n- A gravidade mora no case, não na query e não no signal: é a regra que declara o nível no momento do casamento."
                    },
                    {
                        "type": "text",
                        "value": "## 4. Agrupamento por entidade\n\nO **group by** define a entidade que a regra acompanha: tipicamente usuário, IP ou recurso. Cada valor do agrupamento gera o próprio signal, em vez de um alerta único e misturado.\n\nO agrupamento também **une queries**: com duas queries sobre o mesmo `group by`, a regra correlaciona eventos distintos da mesma entidade. O clássico é o brute force bem sucedido:\n\n```text\na: @evt.name:ConsoleLogin @evt.outcome:failure\nb: @evt.name:ConsoleLogin @evt.outcome:success\n\ngroup by: @usr.id\nCondition 1   a > 10 && b > 0    Set severity to: HIGH\n```\n\nFalhas isoladas são ruído; muitas falhas seguidas de um sucesso pra o mesmo usuário conta a história do comprometimento."
                    },
                    {
                        "type": "table",
                        "value": "[[\"Componente\",\"Papel\",\"Exemplo\"],[\"Query\",\"filtra os logs avaliados\",\"service:cloudtrail @evt.name:CreateAccessKey\"],[\"Case\",\"condição lógica e gravidade\",\"a > 3 com severity HIGH\"],[\"Group by\",\"agrega por entidade e une queries\",\"@usr.id\"],[\"Mensagem\",\"orienta quem tria o signal\",\"playbook com variáveis de notificação\"]]"
                    },
                    {
                        "type": "quote",
                        "value": "Pegadinha recorrente: perguntar onde a gravidade do signal é definida. A resposta é o case da regra; o index retém, o pipeline normaliza, o group by agrupa, mas só o case declara severidade."
                    },
                    {
                        "type": "text",
                        "value": "## 5. Mensagem e playbook\n\nA regra termina no que o analista vai ler: **nome**, **mensagem** e **tags** do signal resultante. A mensagem aceita Markdown e **variáveis de notificação** que injetam contexto dinâmico do log que disparou, transformando o alerta num mini playbook do que fazer.\n\nNas tags, a tag `security` classifica o sinal (valores recomendados como `attack`, `threat-intel`, `compliance`, `anomaly` e `data-leak`) e tags como `technique:T1110-brute-force` amarram o sinal a uma técnica de adversário, conexão que a aula de cobertura vai explorar."
                    },
                    {
                        "type": "text",
                        "value": "## 6. Janelas de tempo e resumo\n\nTrês janelas completam a anatomia: o **evaluation window** (janela deslizante onde os cases são avaliados em tempo real), o **keep alive** (tempo que o signal fica aberto sem novo casamento) e o **maximum signal duration** (teto de vida calculado desde o primeiro evento). A regra exige evaluation window menor ou igual ao keep alive e ao maximum signal duration.\n\nResumo da aula:\n\n- Query filtra com a sintaxe do Log Explorer; cases decidem o disparo e carregam a gravidade.\n- Group by gera um signal por entidade e une queries numa correlação.\n- Mensagem com variáveis e tags orienta a triage e classifica o sinal.\n- Avaliação em ordem: o primeiro case que casa define o signal."
                    }
                ],
                "questions": [
                    {
                        "statement": "Na anatomia de uma detection rule do Cloud SIEM, qual componente define a gravidade do signal gerado?",
                        "difficulty": "facil",
                        "explanation": "Resolução: o case junta a condição lógica com o dropdown Set severity to, e a gravidade do signal nasce dele no momento do casamento. A query só filtra eventos e o index só retém o log.",
                        "options": [
                            {
                                "text": "O case, ao casar a condição",
                                "isCorrect": true
                            },
                            {
                                "text": "A query, ao filtrar os logs",
                                "isCorrect": false
                            },
                            {
                                "text": "O index onde o log é retido",
                                "isCorrect": false
                            },
                            {
                                "text": "O pipeline que normaliza o log",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Sobre o que uma detection rule do Cloud SIEM avalia sua lógica condicional?",
                        "difficulty": "facil",
                        "explanation": "Resolução: a regra consulta os logs indexados na plataforma; quando pelo menos um case casa no período de avaliação, o signal nasce. Métricas e configuração de recursos são território de outros produtos.",
                        "options": [
                            {
                                "text": "Logs indexados na plataforma",
                                "isCorrect": true
                            },
                            {
                                "text": "Métricas de CPU dos hosts",
                                "isCorrect": false
                            },
                            {
                                "text": "Configuração de recursos de nuvem",
                                "isCorrect": false
                            },
                            {
                                "text": "Traces de aplicações distribuídas",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Qual é o papel do group by numa detection rule que usa duas queries?",
                        "difficulty": "medio",
                        "explanation": "Resolução: o group by gera um signal por valor de entidade e, além disso, une as queries sobre essa mesma entidade, permitindo correlacionar falhas e sucesso de login do mesmo usuário. Ele não define severidade nem retenção.",
                        "options": [
                            {
                                "text": "Gerar um signal por entidade e unir as queries",
                                "isCorrect": true
                            },
                            {
                                "text": "Definir a gravidade máxima que o case pode aceitar",
                                "isCorrect": false
                            },
                            {
                                "text": "Ordenar os logs mais recentes antes do parse",
                                "isCorrect": false
                            },
                            {
                                "text": "Escolher o index onde o log vai ficar retido",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Uma regra tem três cases: a > 10 com CRITICAL, a > 3 com HIGH e a > 0 com INFO. Um evento conta 7 resultados na query a. Qual gravidade o signal recebe?",
                        "difficulty": "medio",
                        "explanation": "Resolução: os cases são avaliados em ordem e o primeiro que casa define o sinal; com a = 7, o case CRITICAL não casa (pede mais de 10) e o case HIGH casa. A ordem dos cases na regra muda o resultado.",
                        "options": [
                            {
                                "text": "HIGH, porque o primeiro case que casa define",
                                "isCorrect": true
                            },
                            {
                                "text": "CRITICAL, porque é a maior gravidade da regra",
                                "isCorrect": false
                            },
                            {
                                "text": "INFO, porque é o último case da lista da regra",
                                "isCorrect": false
                            },
                            {
                                "text": "MEDIUM, porque a regra tira a média dos cases",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Cenário: pra detectar brute force bem sucedido, o analista criou a query a com logins que falharam e a query b com login bem sucedido, cada uma com seu contador. O que permite à regra avaliar as duas queries juntas pro mesmo ator?",
                        "difficulty": "dificil",
                        "explanation": "Resolução: o group by na entidade (tipicamente o usuário) une as queries, e um case como a > 10 && b > 0 correlaciona falhas seguidas de sucesso. As janelas de tempo controlam vida do sinal, não a junção das queries.",
                        "options": [
                            {
                                "text": "O group by na entidade, tipicamente o usuário",
                                "isCorrect": true
                            },
                            {
                                "text": "O evaluation window idêntico nas duas queries",
                                "isCorrect": false
                            },
                            {
                                "text": "A gravidade CRITICAL declarada nas duas queries",
                                "isCorrect": false
                            },
                            {
                                "text": "O maximum signal duration configurado bem alto",
                                "isCorrect": false
                            }
                        ]
                    }
                ]
            },
            {
                "titulo": "Regras out-of-the-box",
                "blocks": [
                    {
                        "type": "text",
                        "value": "# Regras out-of-the-box\n\nEscrever regra do zero é a exceção, não o ponto de partida. O Cloud SIEM traz um catálogo de regras **out-of-the-box** (OOTB) mantidas pelo time de Security Research do Datadog, e a prova espera que você saiba ativá-las, gerenciá-las e reconhecer o que é versionado por quem."
                    },
                    {
                        "type": "quote",
                        "value": "A prova cobra o **gerenciamento**: regras novas são importadas automaticamente, ativação e desativação são por organização com um toggle, o versionamento é gerenciado pelo Datadog, e a ordem certa é ativar o básico do catálogo antes de escrever custom."
                    },
                    {
                        "type": "text",
                        "value": "## 1. O catálogo gerenciado\n\nAs regras OOTB cobrem as fontes comuns de um ambiente de nuvem: eventos de **AWS** (CloudTrail e companhia), **identidade** (logins, MFA, travel impossível) e **rede** (tráfego com indicadores de comprometimento), entre outras. O objetivo declarado é flagrar técnicas de atacante e configurações arriscadas logo no primeiro dia.\n\nO ciclo de vida é do Datadog: quando novas regras são lançadas, elas são **importadas automaticamente** pra sua conta. O time de Security Research escreve, refina e eventualmente deprecata; você consome."
                    },
                    {
                        "type": "text",
                        "value": "## 2. Exemplos reais do catálogo\n\nNomes que aparecem na lista de regras e ajudam a calibrar o que o catálogo cobre:\n\n- `AWS CloudTrail configuration modified`: alguém mexeu na configuração do trail que sustenta sua auditoria.\n- `AWS AMI Made Public`: uma imagem de máquina virou pública, exposição clássica de dados.\n- Cenários de **Impossible Travel** com ConsoleLogin: login de dois lugares distantes num intervalo impossível.\n\nRegras mais novas podem nascer com marca **Beta**: a detecção precisa ser observada em escala antes de virar padrão, e o time de pesquisa refina ou deprecata o que não atinge a qualidade esperada."
                    },
                    {
                        "type": "table",
                        "value": "[[\"Área\",\"O que o catálogo cobre\"],[\"AWS\",\"eventos de management do CloudTrail e configuração\"],[\"Identidade\",\"logins, MFA e cenários de travel impossível\"],[\"Rede\",\"tráfego contra indicadores de comprometimento\"],[\"Terceiros\",\"findings de stacks de segurança externas\"]]"
                    },
                    {
                        "type": "text",
                        "value": "## 3. Ativar e desativar por organização\n\nAs regras vivem na página de Detection Rules das configurações de segurança. A ativação é **por organização**: o toggle ao lado do nome da regra liga e desliga pra todo mundo que compartilha a org, e ações em massa (Select Rules seguido de Bulk Actions) habilitam ou desabilitam um lote de uma vez.\n\nDesativar não é deletar: a regra continua no catálogo, atualizando com o tempo, e pode ser religada quando a fonte voltar a ser ingerida."
                    },
                    {
                        "type": "text",
                        "value": "## 4. Versionamento gerenciado pelo Datadog\n\nO conteúdo das regras OOTB é mantido pelo Datadog: melhorias de query e de casos chegam como novas **versões da regra**, sem trabalho seu. O **Version History** mostra o passado de qualquer regra, quem mudou o quê e um diff entre versões.\n\nQuando uma regra é deprecada, ela é **substituída por uma versão melhorada**. Existe uma janela longa antes da remoção definitiva (no ritmo da retenção de signals), durante a qual é possível religar o comportamento clonando a regra. Se precisar de uma variante sua, o caminho é **clonar** a regra e editar a cópia; o clone vira sua, e a original segue gerenciada."
                    },
                    {
                        "type": "quote",
                        "value": "Pegadinha: editar direto a regra default muda o comportamento pra sua org, mas o catálogo segue evoluindo do lado do Datadog. Pra variante sob seu controle, clone e edite a cópia, desativando a original se ela ficou redundante."
                    },
                    {
                        "type": "text",
                        "value": "## 5. Por onde começar\n\nA ordem que a prova premia: **ativar o básico OOTB antes de escrever qualquer custom**. O catálogo cobre a maioria dos cenários de ameaça; com ele ativo, o time já enxerga as fontes comuns enquanto aprende o ambiente.\n\nDepois, com sinais chegando e ruído mapeado, vem a regra custom pra comportamento específico do negócio. O MITRE ATT&CK Map (aula 5) ajuda a decidir o que ativar primeiro mostrando quais técnicas já têm regra pronta."
                    },
                    {
                        "type": "text",
                        "value": "## 6. Resumo da aula\n\n- OOTB cobre AWS, identidade, rede e findings de terceiros; novas regras chegam automaticamente.\n- Ativação por organização com toggle e ações em massa; desativar não é deletar.\n- Versionamento e deprecação são gerenciados pelo Datadog; Version History mostra diffs.\n- Comece ativando o catálogo; custom entra depois, pra comportamento específico."
                    }
                ],
                "questions": [
                    {
                        "statement": "O que acontece na sua conta quando o Datadog lança uma nova regra out-of-the-box?",
                        "difficulty": "facil",
                        "explanation": "Resolução: novas regras OOTB são importadas automaticamente pra sua conta, sem aprovação manual. A decisão que fica com você é ativar ou desativar cada uma na sua organização.",
                        "options": [
                            {
                                "text": "Ela é importada automaticamente pra conta",
                                "isCorrect": true
                            },
                            {
                                "text": "Um email pede aprovação manual do admin",
                                "isCorrect": false
                            },
                            {
                                "text": "Ela fica oculta até você pedir ao suporte",
                                "isCorrect": false
                            },
                            {
                                "text": "Ela substitui suas regras custom sem aviso",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Como uma organização ativa ou desativa uma regra out-of-the-box no Cloud SIEM?",
                        "difficulty": "facil",
                        "explanation": "Resolução: o toggle ao lado do nome na lista de Detection Rules liga e desliga a regra pra toda a organização, com Bulk Actions pra lotes. Não envolve reinstalar integração nem editar o Agent.",
                        "options": [
                            {
                                "text": "Com o toggle ao lado do nome na lista",
                                "isCorrect": true
                            },
                            {
                                "text": "Reinstalando a integração AWS da conta",
                                "isCorrect": false
                            },
                            {
                                "text": "Editando o manifest do Agent no host",
                                "isCorrect": false
                            },
                            {
                                "text": "Abrindo uma solicitação no suporte Datadog",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "O time precisa de uma variante própria de uma regra OOTB, com filtro diferente, mantendo a original intacta. Qual caminho?",
                        "difficulty": "medio",
                        "explanation": "Resolução: clonar a regra cria uma cópia editável que passa a ser sua, enquanto a original segue gerenciada e atualizada pelo Datadog. Excluir a original perderia as atualizações do catálogo.",
                        "options": [
                            {
                                "text": "Clonar a regra e editar a cópia resultante",
                                "isCorrect": true
                            },
                            {
                                "text": "Excluir a regra e recriá-la do zero no editor",
                                "isCorrect": false
                            },
                            {
                                "text": "Exportar pra JSON e importar já alterada",
                                "isCorrect": false
                            },
                            {
                                "text": "Desativar o Version History da regra original",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Segundo a documentação, o que acontece com uma regra OOTB que é deprecada?",
                        "difficulty": "medio",
                        "explanation": "Resolução: regra deprecada é substituída por uma versão melhorada, com janela longa antes da remoção definitiva, no ritmo da retenção de signals. Não é remoção imediata nem virada de custom.",
                        "options": [
                            {
                                "text": "É substituída por uma versão melhorada",
                                "isCorrect": true
                            },
                            {
                                "text": "É removida da organização na mesma hora",
                                "isCorrect": false
                            },
                            {
                                "text": "Continua igual, só muda o nome na lista",
                                "isCorrect": false
                            },
                            {
                                "text": "É convertida em regra custom do seu time",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Cenário: a empresa acabou de ligar o Cloud SIEM com CloudTrail e VPC Flow Logs chegando. Qual ordem de trabalho está alinhada com o que a prova espera?",
                        "difficulty": "dificil",
                        "explanation": "Resolução: o catálogo OOTB cobre a maioria dos cenários de ameaça, então ativar o básico primeiro dá cobertura imediata e revela o ruído do ambiente. Regra custom entra depois, pra comportamento específico do negócio.",
                        "options": [
                            {
                                "text": "Ativar o básico OOTB antes de escrever custom",
                                "isCorrect": true
                            },
                            {
                                "text": "Escrever custom por fonte antes de ativar OOTB",
                                "isCorrect": false
                            },
                            {
                                "text": "Ativar só regras CRITICAL e ignorar as demais",
                                "isCorrect": false
                            },
                            {
                                "text": "Clonar todas as regras e desativar os originais",
                                "isCorrect": false
                            }
                        ]
                    }
                ]
            },
            {
                "titulo": "Regras custom",
                "blocks": [
                    {
                        "type": "text",
                        "value": "# Regras custom\n\nO catálogo cobre o comum; o específico é seu. Esta aula percorre a construção de uma regra custom do Cloud SIEM: a query, os cases com severidade, o agrupamento e as melhorias típicas que transformam um protótipo barulhento num sinal confiável."
                    },
                    {
                        "type": "quote",
                        "value": "A prova cobra o **quando** e o **como**: custom é a resposta pra comportamento específico do negócio, escrita com a sintaxe de busca de logs, com cases que definem severidade e melhorias típicas como apertar filtro, tratar exceção conhecida e escolher o atributo certo."
                    },
                    {
                        "type": "text",
                        "value": "## 1. Quando custom é a resposta\n\nA documentação é direta: as regras OOTB cobrem a maioria dos cenários de ameaça, e a custom existe pra **casos específicos do seu ambiente**. O exemplo clássico: detectar ação sensível vinda de uma geografia onde o negócio simplesmente não opera, algo que só quem conhece o footprint da empresa sabe dizer.\n\nNa prova, o gatilho de custom é sempre um **comportamento específico do negócio**. Se a questão descreve falta de cobertura do catálogo pra algo próprio da empresa, a resposta é regra custom; se descreve fonte comum sem cobertura, a resposta costuma ser ativar OOTB.\n\nDois caminhos pra criar: do zero no editor, ou **clonar** uma regra existente (default ou custom) e editar a cópia."
                    },
                    {
                        "type": "text",
                        "value": "## 2. Escrever a query\n\nA query usa a **sintaxe de busca de logs** do Log Explorer, com atributos de faceta prefixados por `@`. Um exemplo de detecção de escalonamento em AWS:\n\n```text\nservice:cloudtrail @evt.name:AttachRolePolicy \\\n  @usr.name:* -@usr.name:terraform-ci\n```\n\nO que separa uma boa query de uma fraca:\n\n- **Atributo certo**: o valor mora num atributo específico; consultar o campo errado (ou texto livre demais) casa eventos sem relação.\n- **Filtro apertado**: começar restrito e soltar aos poucos; o contrário gera sinal pra tudo.\n- **Exceção conhecida fora**: comportamento benigno documentado sai da query ou vira suppression, não vira ruído na fila."
                    },
                    {
                        "type": "text",
                        "value": "## 3. Definir casos e severidade\n\nCom a query casando o certo, os cases traduzem volume em gravidade. A condição combina contadores com `>`, `&&` e `||`, e cada case declara seu nível com Set severity to:\n\n```text\nCondition 1   a > 20    Set severity to: CRITICAL\nCondition 2   a > 5     Set severity to: MEDIUM\n```\n\nCom duas queries, um **THEN condition** exige que A ocorra e depois B, útil pra sequências suspeitas. E se o ambiente de staging não pode pagear o time, o toggle de reduzir severidade em ambientes não produtivos abaixa um nível os sinais de ambientes como staging, test e dev."
                    },
                    {
                        "type": "text",
                        "value": "## 4. Escolher o agrupamento\n\nO group by define a entidade do signal: `@usr.id` pra comportamento de usuário, `@network.client.ip` pra atividade de origem, o recurso quando a pergunta é sobre ele. Cada valor recebe o próprio sinal, e o mesmo agrupamento une queries correlacionadas.\n\nO método de detecção também entra aqui. **New Value** dispara quando um atributo assume valor nunca visto no período de aprendizado (usuário logando de país novo), com learning duration e a opção de esquecer valores antigos; **Impossible Travel** compara a velocidade entre logins consecutivos; **Anomaly** olha picos fora da sazonalidade. Escolher o método é escolher qual pergunta sobre a entidade a regra faz."
                    },
                    {
                        "type": "text",
                        "value": "## 5. Melhorias típicas\n\nA primeira versão da regra raramente é a final. O ciclo de melhoria tem três movimentos clássicos:\n\n1. **Apertar o filtro**: a regra casa eventos demais; restrinja por atributo, por conta ou por contexto até o casamento ter significado.\n2. **Tratar exceção conhecida**: um scanner interno ou um usuário benigno dispara sempre; uma **suppression** com a condição conhecida impede o signal sem cegar o resto da regra.\n3. **Trocar o atributo**: o casamento está errado porque a query olha o campo errado; o atributo certo muda o resultado inteiro.\n\nA suppression mora na própria regra ou numa regra de suppression separada que vale pra várias detection rules, com data de expiração opcional:\n\n```text\n@user.username:john.doe\n```\n\nO exemplo clássico da doc: o usuário dispara sinal benigno conhecido, e a exclusão por atributo de log remove aquele comportamento da análise."
                    },
                    {
                        "type": "table",
                        "value": "[[\"Sintoma na regra\",\"Melhoria típica\"],[\"Casa eventos sem relação\",\"apertar o filtro da query\"],[\"Sempre dispara pra benigno\",\"suppression pra exceção conhecida\"],[\"Casa o evento errado\",\"escolher o atributo certo\"],[\"Valor novo é o próprio ataque\",\"trocar o método pra New Value\"]]"
                    },
                    {
                        "type": "text",
                        "value": "## 6. Resumo da aula\n\n- Custom responde a comportamento específico do negócio; comece clonando quando der.\n- Query com sintaxe de busca de logs, atributo certo e filtro apertado.\n- Cases definem severidade; THEN encadeia queries; agrupamento define a entidade.\n- Melhoria típica: apertar filtro, suppression pra exceção e atributo certo."
                    }
                ],
                "questions": [
                    {
                        "statement": "Segundo o racional da prova, quando a regra custom é a resposta certa?",
                        "difficulty": "facil",
                        "explanation": "Resolução: a custom existe pra casos específicos do ambiente, comportamento que só o negócio define, como ação sensível de geografia onde a empresa não opera. Fonte comum sem cobertura se resolve ativando OOTB.",
                        "options": [
                            {
                                "text": "Comportamento específico do negócio a detectar",
                                "isCorrect": true
                            },
                            {
                                "text": "Falta de catálogo gerenciado do Datadog",
                                "isCorrect": false
                            },
                            {
                                "text": "Volume de logs ingeridos alto demais na conta toda",
                                "isCorrect": false
                            },
                            {
                                "text": "Retenção do index menor que o desejado",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Qual sintaxe você usa pra escrever a query de uma regra custom do Cloud SIEM?",
                        "difficulty": "facil",
                        "explanation": "Resolução: a query da regra usa a mesma sintaxe de busca de logs do Log Explorer, com tags e atributos prefixados por @. Não é SQL nem query de métricas.",
                        "options": [
                            {
                                "text": "A sintaxe de busca de logs do Log Explorer",
                                "isCorrect": true
                            },
                            {
                                "text": "A linguagem SQL do banco do Datadog",
                                "isCorrect": false
                            },
                            {
                                "text": "A sintaxe de query de métricas da plataforma",
                                "isCorrect": false
                            },
                            {
                                "text": "O YAML do manifest de configuração do Agent",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Um scanner interno de segurança, benigno e documentado, dispara a mesma regra toda semana. Como tratar sem cegar a detecção do resto?",
                        "difficulty": "medio",
                        "explanation": "Resolução: a exceção conhecida se trata com suppression, que impede o signal praquela condição sem afrouxar a regra inteira. Baixar a severidade geral ou desativar a regra castigaria a detecção real.",
                        "options": [
                            {
                                "text": "Suppression pra aquela exceção conhecida",
                                "isCorrect": true
                            },
                            {
                                "text": "Baixar a severidade da regra toda pra INFO",
                                "isCorrect": false
                            },
                            {
                                "text": "Desativar a regra nos dias em que roda o scan",
                                "isCorrect": false
                            },
                            {
                                "text": "Aumentar o evaluation window até o dobro",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "O time quer sinal quando um usuário autenticar vindo de um país do qual ele nunca autenticou antes. Qual método de detecção aplica?",
                        "difficulty": "medio",
                        "explanation": "Resolução: New Value dispara quando um atributo assume valor não visto no período de aprendizado, o caso exato do país novo por usuário. Impossible Travel compara velocidade entre logins consecutivos, outra pergunta.",
                        "options": [
                            {
                                "text": "New Value com learning duration",
                                "isCorrect": true
                            },
                            {
                                "text": "Threshold com condição a > 1",
                                "isCorrect": false
                            },
                            {
                                "text": "Impossible Travel entre dois logins",
                                "isCorrect": false
                            },
                            {
                                "text": "Third Party com findings externos",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Cenário: a regra custom de PutObject no S3 dispara pra qualquer gravação em qualquer bucket, e a fila virou ruído. A melhoria típica alinhada à documentação é:",
                        "difficulty": "dificil",
                        "explanation": "Resolução: quando a regra casa eventos demais, o movimento é apertar o filtro da query, restringindo ao bucket sensível e ao contexto que importa. Trocar de método ou criar dashboard muda a pergunta, não o excesso de casamento.",
                        "options": [
                            {
                                "text": "Apertar o filtro pro bucket sensível certo",
                                "isCorrect": true
                            },
                            {
                                "text": "Trocar o método pra Anomaly e aguardar resultado",
                                "isCorrect": false
                            },
                            {
                                "text": "Criar um dashboard com o volume disparado",
                                "isCorrect": false
                            },
                            {
                                "text": "Duplicar a regra pra cada conta da AWS",
                                "isCorrect": false
                            }
                        ]
                    }
                ]
            },
            {
                "titulo": "Teste e validação de regras",
                "blocks": [
                    {
                        "type": "text",
                        "value": "# Teste e validação de regras\n\nRegra sem teste é aposta. O guia da prova lista rule testing and validation como subtópulo próprio, e esta aula cobre o caminho: preview contra logs reais, unit test com log de amostra, backtest com historical job e a leitura do volume de disparos até o sinal merecer confiança."
                    },
                    {
                        "type": "quote",
                        "value": "A prova cobra a **sequência**: testar a regra contra logs reais antes de ativar, conferir o volume esperado de disparos, distinguir falso positivo de falso negativo e iterar até o sinal ser confiável. Ativar direto e descobrir na fila é o erro padrão."
                    },
                    {
                        "type": "text",
                        "value": "## 1. Preview contra logs reais\n\nAntes de salvar e ativar, a query da regra roda contra os logs que você já tem: o editor mostra o que casa enquanto a query é construída, e rodar a mesma busca no Log Explorer confirma o universo de eventos que a regra vai avaliar.\n\nO que conferir no preview:\n\n- A query casa **os eventos certos** e só eles (o atributo está certo?).\n- Os eventos casados vêm **da fonte esperada** (o log está indexado?).\n- A frequência do casamento faz sentido pro comportamento que você quer detectar."
                    },
                    {
                        "type": "text",
                        "value": "## 2. Unit test com log de amostra\n\nE quando o evento que a regra caça **ainda não aconteceu**? O editor oferece o **Unit Test**: você cola um log de amostra, e o teste verifica se a query casa (ou não casa) com aquele evento.\n\nO receita da documentação: copie um log real do Log Explorer, edite o campo pra simular o evento que falta e rode o teste. O exemplo clássico usa logs com `login_attempt:success` disponíveis e nenhum `failed`; a amostra editada simula a falha:\n\n```json\n{\"user\": \"maria\", \"login_attempt\": \"failed\", \"country\": \"BR\"}\n```\n\nO toggle de expectativa declara se a query deve casar com a amostra, e o resultado confirma o comportamento antes de qualquer signal nascer."
                    },
                    {
                        "type": "text",
                        "value": "## 3. Backtest com historical job\n\nO terceiro nível de teste olha pra trás. O **historical job** é uma query executada uma única vez sobre logs históricos, feita pra **avaliar a efetividade de uma detection rule contra dados do passado**.\n\nOs resultados são versões leves de signals: informação de ameaças potenciais sobre o histórico, sem poluir a fila. Depois de revisar, você converte em signal o que exige ação imediata. É o jeito de saber quantos disparos a regra teria gerado no último mês antes de ligá-la em produção."
                    },
                    {
                        "type": "text",
                        "value": "## 4. Volume esperado, falso positivo e falso negativo\n\nCom a regra ativa, o volume de disparos conta a história:\n\n- **Falso positivo**: a regra gera signal pra atividade benigna. O time perde tempo triando ruído e aprende a ignorar a regra, o que é perigoso.\n- **Falso negativo**: a regra deixa de disparar pra atividade maliciosa real. É pior que o falso positivo porque ninguém percebe; a lacuna só aparece no incidente.\n\nVolume muito acima do esperado sugere filtro largo demais (falso positivo); volume zero num ambiente que deveria gerar casamentos sugere filtro estreito ou atributo errado (falso negativo)."
                    },
                    {
                        "type": "table",
                        "value": "[[\"Sintoma\",\"Diagnóstico provável\",\"Ajuste típico\"],[\"Dispara demais\",\"filtro largo, falso positivo\",\"apertar a query\"],[\"Nunca dispara\",\"filtro estreito, falso negativo\",\"soltar o filtro, trocar atributo\"],[\"Sempre o mesmo benigno\",\"exceção conhecida\",\"suppression\"],[\"Volume sem padrão claro\",\"janelas mal calibradas\",\"rever evaluation window\"]]"
                    },
                    {
                        "type": "quote",
                        "value": "Pegadinha: falso negativo não é o oposto silencioso do falso positivo na fila, é o buraco que ninguém vê. A prova troca os dois conceitos em enunciados de volume de sinais."
                    },
                    {
                        "type": "text",
                        "value": "## 5. Iterar até o sinal ser confiável\n\nValidação é ciclo, não evento: preview e unit test antes, volume observado depois, ajuste fino em seguida. Cada mudança de query ou de case é uma nova hipótese, e o Version History da regra registra quem mudou o quê pra comparar versões.\n\nO critério de parada é o sinal confiável: quando o disparo da regra significa o comportamento que o time precisa ver, na gravidade certa, no volume suportável. Aí, e só aí, a regra sai do estado de tuning."
                    },
                    {
                        "type": "text",
                        "value": "## 6. Resumo da aula\n\n- Preview contra logs reais antes de ativar; unit test com amostra quando o evento ainda não existe.\n- Historical job faz backtest no passado e converte resultados em signals quando precisa.\n- Falso positivo é ruído que cansa o time; falso negativo é buraco silencioso.\n- Iterar filtro, casos e janelas até o volume e a gravidade fazerem sentido."
                    }
                ],
                "questions": [
                    {
                        "statement": "Qual passo a documentação recomenda antes de ativar uma regra custom em produção?",
                        "difficulty": "facil",
                        "explanation": "Resolução: a regra deve ser testada com preview contra logs reais antes de ativar, conferindo o que a query casa e o volume esperado. Ativar direto e descobrir o problema na fila é o erro clássico.",
                        "options": [
                            {
                                "text": "Testar com preview contra logs reais",
                                "isCorrect": true
                            },
                            {
                                "text": "Ativar somente durante o horário comercial",
                                "isCorrect": false
                            },
                            {
                                "text": "Reduzir a retenção do index de logs",
                                "isCorrect": false
                            },
                            {
                                "text": "Criar um workflow de resposta antes",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "O que caracteriza um falso positivo numa detection rule?",
                        "difficulty": "facil",
                        "explanation": "Resolução: falso positivo é o signal gerado pra atividade benigna, ruído que consome a triage. O ataque real que não gera sinal é falso negativo, o problema silencioso.",
                        "options": [
                            {
                                "text": "Signal gerado pra atividade benigna",
                                "isCorrect": true
                            },
                            {
                                "text": "Ataque real que não gera signal algum",
                                "isCorrect": false
                            },
                            {
                                "text": "Signal duplicado pelo mesmo evento isolado",
                                "isCorrect": false
                            },
                            {
                                "text": "Erro de parse no pipeline de processamento",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Pra que serve o Unit Test no editor de detection rules?",
                        "difficulty": "medio",
                        "explanation": "Resolução: o Unit Test roda a query contra um log de amostra que você cola e edita, útil quando o evento caçado ainda não aconteceu e não há log real. Ele valida o casamento da query, não performance nem retenção.",
                        "options": [
                            {
                                "text": "Testar a query contra um log de amostra",
                                "isCorrect": true
                            },
                            {
                                "text": "Medir a latência da regra em produção",
                                "isCorrect": false
                            },
                            {
                                "text": "Comparar a regra com as OOTB do catálogo",
                                "isCorrect": false
                            },
                            {
                                "text": "Validar a retenção do index escolhido",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Como avaliar quantos disparos uma regra nova teria gerado sobre os logs do último mês, antes de ativá-la?",
                        "difficulty": "medio",
                        "explanation": "Resolução: o historical job é uma query única sobre logs históricos, feita pra avaliar a efetividade da regra no passado; os resultados são signals leves, convertíveis nos que exigem ação. Aguardar incidente real não é teste.",
                        "options": [
                            {
                                "text": "Historical job, backtest em logs históricos",
                                "isCorrect": true
                            },
                            {
                                "text": "Ativar a regra e aguardar um incidente real",
                                "isCorrect": false
                            },
                            {
                                "text": "Consultar o Version History da regra",
                                "isCorrect": false
                            },
                            {
                                "text": "Exportar os logs pra um dashboard novo",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Cenário: a regra de access key nova está ativa há uma semana, disparou 400 sinais e a triagem mostra rotina de CI benigna em quase todos. Qual leitura e próximo passo corretos?",
                        "difficulty": "dificil",
                        "explanation": "Resolução: o volume destoa do esperado e o casamento benigno massivo é falso positivo; a iteração é apertar o filtro e tratar a exceção do CI com suppression até o sinal ser confiável. Trocar a severidade só disfarça o ruído.",
                        "options": [
                            {
                                "text": "Volume fora do esperado: apertar o filtro e suprimir",
                                "isCorrect": true
                            },
                            {
                                "text": "Volume normal de keys: baixar tudo pra severity INFO",
                                "isCorrect": false
                            },
                            {
                                "text": "Falso negativo em massa: soltar o filtro da query",
                                "isCorrect": false
                            },
                            {
                                "text": "Erro de index: mover os logs pra outro index",
                                "isCorrect": false
                            }
                        ]
                    }
                ]
            },
            {
                "titulo": "Cobertura de detecção",
                "blocks": [
                    {
                        "type": "text",
                        "value": "# Cobertura de detecção\n\nTer regras ativas não é ter cobertura. Esta última aula do domínio de detecção fecha o ciclo com o lado proativo: threat hunting como busca ativa com queries salvas, e o mapeamento da cobertura contra um framework de adversário, com o MITRE ATT&CK Map pra achar a lacuna antes do atacante achar."
                    },
                    {
                        "type": "quote",
                        "value": "A prova cobra os dois lados: **threat hunting** como busca proativa com queries e saved views, e **cobertura** medida contra framework tipo MITRE ATT&CK, com o mapa de calor mostrando técnica bem coberta contra técnica sem detecção nenhuma."
                    },
                    {
                        "type": "text",
                        "value": "## 1. Threat hunting: a busca proativa\n\nRegra espera o padrão vir até ela; **threat hunting** é o analista indo atrás do que ainda não tem regra. No Cloud SIEM, a caça acontece com queries: você investiga os logs indexados procurando comportamento anômalo, indícios de comprometimento e atividades que as regras ativas não cobrem.\n\nAs **saved views** consolidam a prática: a query de caça que funcionou é salva com filtros e colunas, vira padrão do time e ponto de partida da próxima caça. Achar algo repetido e nocivo na caça é o gatilho natural pra nova regra custom; a caça alimenta a cobertura."
                    },
                    {
                        "type": "text",
                        "value": "## 2. MITRE ATT&CK: táticas e técnicas\n\nO **MITRE ATT&CK** é a base de conhecimento que descreve como atacantes operam, dando linguagem comum ao time de segurança:\n\n- **Tactic**: o **porquê** do ataque, o objetivo de alto nível (acesso inicial, execução, exfiltração).\n- **Technique**: o **como**, a ação concreta que realiza a tática (phishing pra obter acesso inicial).\n\nMapear detecções contra táticas e técnicas transforma a pergunta vaga \"estamos bem protegidos?\" numa pergunta verificável: \"quais técnicas têm regra monitorando no nosso ambiente?\"."
                    },
                    {
                        "type": "table",
                        "value": "[[\"Conceito\",\"Significado\",\"Exemplo\"],[\"Tactic\",\"o porquê do ataque\",\"Initial Access\"],[\"Technique\",\"o como do ataque\",\"Phishing\"],[\"Heat map\",\"densidade de regras por técnica\",\"tiles do mapa ATT&CK\"],[\"Lacuna\",\"técnica ou fonte sem cobertura\",\"criar regra custom\"]]"
                    },
                    {
                        "type": "text",
                        "value": "## 3. O MITRE ATT&CK Map no produto\n\nO Cloud SIEM traz o mapa embutido: na página de Detection Rules, o botão **MITRE ATT&CK Map** (ao lado da lista de regras) mostra as técnicas com a **densidade de regras** de cada uma num mapa de calor. O mapa cobre o MITRE ATT&CK Enterprise.\n\nDois modos de visualização que a prova distingue:\n\n- **Padrão**: regras OOTB e custom das **fontes ativas**, as fontes de logs presentes e analisadas no ambiente.\n- **All Sources**: todas as regras OOTB, incluindo as que ainda não detectam nada porque a fonte não está ativa.\n\nClicar num tile de técnica lista as regras que a monitoram e oferece **Create Custom Rule** direto dali, com o contexto da técnica escolhida."
                    },
                    {
                        "type": "text",
                        "value": "## 4. Custom rules no mapa\n\nRegra custom só aparece no mapa se for **tagueada com a tactic e a technique certas, pareadas corretamente**, no editor da regra:\n\n```text\ntactic:TA0001-Initial-Access\ntechnique:T1566-Phishing\n```\n\nO prefixo da tag (`tactic` ou `technique`) é minúsculo, o número é indiferente a maiúscula e o par tática/técnica precisa fazer sentido. Sem o par correto, a regra existe, dispara, mas não soma na cobertura visual do mapa."
                    },
                    {
                        "type": "quote",
                        "value": "Pegadinha: \"minha regra custom não aparece no MITRE ATT&CK Map\" quase sempre é tag faltando ou mal pareada, não bug. E o mapa padrão só mostra fontes ativas; fonte sem log indexado não acende tile nenhum."
                    },
                    {
                        "type": "text",
                        "value": "## 5. Achar lacunas\n\nCom o mapa aberto, a leitura de cobertura tem duas perguntas:\n\n1. **Tática sem detecção**: técnica com pouca ou nenhuma regra no tile é o pedido de prioridade; o mapa existe exatamente pra avaliar buracos e priorizar a criação de regras.\n2. **Fonte sem regra**: uma fonte ingerida que não gera sinal nenhum, ou uma fonte que nem está ativa, é lacuna de ingestão ou de ativação antes de ser lacuna de autoria.\n\nO ciclo fecha: a caça proativa acha o comportamento, o mapa mostra onde falta detecção, a regra custom preenche, e o mapa volta a confirmar a cobertura."
                    },
                    {
                        "type": "text",
                        "value": "## 6. Resumo da aula\n\n- Threat hunting é busca proativa com queries; saved views preservam o conhecimento da caça.\n- Tactic é o porquê, technique é o como; o mapa mostra densidade de regras por técnica.\n- O padrão do mapa mostra fontes ativas; All Sources revela o catálogo inteiro.\n- Custom no mapa exige tags de tactic e technique pareadas; lacuna vira prioridade de regra."
                    }
                ],
                "questions": [
                    {
                        "statement": "No MITRE ATT&CK, o que define uma tactic?",
                        "difficulty": "facil",
                        "explanation": "Resolução: tactic é o objetivo de alto nível do ataque, o porquê, como acesso inicial ou exfiltração. A ação concreta que realiza o objetivo é a technique, o como.",
                        "options": [
                            {
                                "text": "O objetivo do ataque, o porquê",
                                "isCorrect": true
                            },
                            {
                                "text": "A ação concreta do atacante, o como",
                                "isCorrect": false
                            },
                            {
                                "text": "A ferramenta específica usada no ataque",
                                "isCorrect": false
                            },
                            {
                                "text": "A severidade sugerida pro signal gerado",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "O que o MITRE ATT&CK Map do Cloud SIEM apresenta por padrão?",
                        "difficulty": "facil",
                        "explanation": "Resolução: o modo padrão do mapa mostra as regras OOTB e custom das fontes ativas, com a densidade de regras por técnica num mapa de calor. Volume de logs e fila de sinais não são o assunto do mapa.",
                        "options": [
                            {
                                "text": "Densidade de regras por técnica nas fontes ativas",
                                "isCorrect": true
                            },
                            {
                                "text": "Lista de sinais abertos do último mês do time",
                                "isCorrect": false
                            },
                            {
                                "text": "Volume de logs ingeridos por cada fonte ativa",
                                "isCorrect": false
                            },
                            {
                                "text": "Tempo médio de resposta aos sinais por severidade",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Uma regra custom funciona e dispara sinais, mas não aparece no MITRE ATT&CK Map. Qual é a causa mais provável?",
                        "difficulty": "medio",
                        "explanation": "Resolução: custom só entra no mapa quando tagueada com a tactic e a technique corretas e pareadas, como tactic:TA0001-Initial-Access com technique:T1566-Phishing. Severidade e retenção não afetam a presença no mapa.",
                        "options": [
                            {
                                "text": "Faltam as tags de tactic e technique pareadas",
                                "isCorrect": true
                            },
                            {
                                "text": "A regra está com severity INFO, baixa demais",
                                "isCorrect": false
                            },
                            {
                                "text": "O index da regra está sem retenção suficiente",
                                "isCorrect": false
                            },
                            {
                                "text": "O mapa só aceita regras OOTB do próprio Datadog",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "O que caracteriza o threat hunting no Cloud SIEM, na definição que a prova usa?",
                        "difficulty": "medio",
                        "explanation": "Resolução: threat hunting é a busca proativa por ameaças com queries sobre os logs, sem esperar regra disparar; queries salvas e saved views sustentam a prática. Responder sinal e automatizar resposta são etapas reativas.",
                        "options": [
                            {
                                "text": "Busca proativa com queries, sem regra disparada",
                                "isCorrect": true
                            },
                            {
                                "text": "Responder a fila de sinais CRITICAL com rapidez",
                                "isCorrect": false
                            },
                            {
                                "text": "Automatizar a resposta com workflows SOAR",
                                "isCorrect": false
                            },
                            {
                                "text": "Revisar a fila de cases já fechados pelo time",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Cenário: no modo All Sources do mapa você vê várias OOTB rules pra uma técnica, mas no modo padrão a técnica aparece vazia. O que isso indica sobre o ambiente?",
                        "difficulty": "dificil",
                        "explanation": "Resolução: o modo padrão mostra só as fontes ativas, as fontes de logs presentes e analisadas no ambiente; regras que aparecem em All Sources e somem no padrão indicam fonte sem logs chegando. Não é deprecação nem bloqueio de Beta.",
                        "options": [
                            {
                                "text": "A fonte não está ativa: falta log dela no ambiente",
                                "isCorrect": true
                            },
                            {
                                "text": "As regras foram deprecadas e saíram do catálogo",
                                "isCorrect": false
                            },
                            {
                                "text": "As regras são Beta e ficam ocultas na organização",
                                "isCorrect": false
                            },
                            {
                                "text": "O mapa não cobre a técnica fora dos Estados Unidos",
                                "isCorrect": false
                            }
                        ]
                    }
                ]
            }
        ]
    },
    {
        "titulo": "Módulo 4 - Sinais e investigação",
        "aulas": [
            {
                "titulo": "O que é um signal",
                "blocks": [
                    {
                        "type": "text",
                        "value": "# O que é um signal\n\nA regra disparou: e agora? O que nasce dela é o **signal**, a unidade de trabalho do analista no Cloud SIEM. Esta aula abre o módulo destrinchando o que existe dentro desse alerta, de onde vem a gravidade dele e por que sinal e log são camadas diferentes do mesmo fluxo."
                    },
                    {
                        "type": "quote",
                        "value": "A prova cobra a definição viva: **signal é a detecção agregada que a detection rule produz ao analisar logs indexados, com gravidade, atributos e timeline de eventos**. A pegadinha clássica é tratar sinal e log como sinônimo; a prova separa os dois o tempo todo."
                    },
                    {
                        "type": "text",
                        "value": "## 1. Da regra ao sinal\n\nRecapitulando o módulo 3: a detection rule é uma query sobre logs, com casos de severidade e lógica de agrupamento. Quando os logs indexados casam com a query, o Datadog cria um signal. A regra é a **causa**; o sinal é o **efeito**.\n\nA mesma regra dispara muitas vezes ao longo dos dias, e cada disparo sobre um grupo de eventos gera um sinal com identidade própria: regra de origem, gravidade, atributos e a timeline do que casou. No dia a dia, o analista não trabalha na regra; trabalha no sinal que ela produziu."
                    },
                    {
                        "type": "text",
                        "value": "## 2. O que vem dentro do sinal\n\nO signal é uma **detecção agregada**: ele resume um conjunto de eventos que, juntos, formam uma suspeita. O painel do sinal carrega:\n\n- **Gravidade**: calculada pelos casos de severidade da regra que disparou.\n- **Atributos do ator**: o usuário, a role ou o serviço que praticou a atividade.\n- **Recurso e alvo**: a conta AWS, o bucket, a função ou o objeto da ação.\n- **IPs de origem**: de onde a atividade partiu, com o contexto de rede.\n- **Timeline**: os eventos que casaram com a query, ordenados no tempo.\n\nÉ esse pacote que transforma um monte de linha de log numa história que dá pra investigar."
                    },
                    {
                        "type": "table",
                        "value": "[[\"Parte do sinal\",\"O que traz\",\"De onde vem\"],[\"Gravidade\",\"quão séria é a detecção\",\"casos de severidade da regra\"],[\"Atributos do ator\",\"quem praticou a atividade\",\"campos de identidade do log\"],[\"Recurso e alvo\",\"sobre o que a ação age\",\"atributos do evento original\"],[\"Timeline\",\"eventos casados no tempo\",\"logs que geraram o sinal\"]]"
                    },
                    {
                        "type": "text",
                        "value": "## 3. Log contra signal\n\nO **log** é o evento bruto: uma linha de auditoria que chegou, foi normalizada e ficou retida num index. O **signal** é o alerta com contexto: a camada que o Cloud SIEM constrói em cima dos logs quando uma regra casa.\n\nUm sinal pode agregar de um a milhares de logs, dependendo de como a regra agrupa. Se a pergunta é \"o que aconteceu no ambiente?\", a resposta está nos logs; se a pergunta é \"o que eu preciso investigar agora?\", a resposta está nos sinais."
                    },
                    {
                        "type": "code",
                        "value": "```text\nlog (evento bruto, um por chamada de API):\n  CloudTrail registra UpdateLoginProfile do usr joao.silva no IP 203.0.113.40\n\nsignal (deteccao agregada, um por disparo da regra):\n  gravidade HIGH, ator joao.silva, alvo conta 123456789012,\n  timeline com os eventos que casaram com a query da regra\n```"
                    },
                    {
                        "type": "quote",
                        "value": "Pergunta de prova: \"quantos logs um sinal representa?\" Nenhum número fixo: depende da lógica de agrupamento da regra. O que é fixo é a direção: a regra consulta os logs e produz o sinal, nunca o contrário."
                    },
                    {
                        "type": "text",
                        "value": "## 4. Onde os sinais vivem\n\nOs sinais moram no **Signals Explorer**, a fila onde o time busca, filtra e correlaciona sem precisar de linguagem de query dedicada: o painel de facetas e a barra de busca resolvem, com filtros por gravidade, por regra e por tática e técnica do MITRE ATT&CK.\n\nPra quem não quer vigiar a fila, as **Notification Rules** enviam sinais pra pessoas ou times específicos, mantendo o on-call informado. E mudar o estado de um sinal exige a permissão `Security Signals Write`, detalhe que volta na aula de triage."
                    },
                    {
                        "type": "text",
                        "value": "## 5. Resumo da aula\n\n- Signal é a detecção agregada que a regra produz ao casar logs indexados.\n- Ele carrega gravidade, atributos de ator e alvo, IPs e timeline de eventos.\n- Log é o evento bruto retido no index; sinal é o alerta com contexto em cima dele.\n- Signals Explorer é a fila; Notification Rules levam o sinal até quem precisa."
                    }
                ],
                "questions": [
                    {
                        "statement": "No Cloud SIEM do Datadog, o que é um signal?",
                        "difficulty": "facil",
                        "explanation": "Resolução: o signal é a detecção agregada que a detection rule produz quando os logs indexados casam com a query. O evento bruto fica no index, a query mora na regra e o pipeline só normaliza o que chega.",
                        "options": [
                            {
                                "text": "A detecção agregada que a regra produz ao casar logs",
                                "isCorrect": true
                            },
                            {
                                "text": "O evento bruto de auditoria retido no index de logs",
                                "isCorrect": false
                            },
                            {
                                "text": "A query que a regra usa pra buscar padrões suspeitos",
                                "isCorrect": false
                            },
                            {
                                "text": "O pipeline que normaliza os atributos dos logs ingeridos",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Qual é a diferença correta entre um log e um signal no fluxo do Cloud SIEM?",
                        "difficulty": "facil",
                        "explanation": "Resolução: o log é o evento bruto retido no index; o signal é o alerta com contexto que a regra gera em cima dos logs. As outras opções invertem as camadas do fluxo.",
                        "options": [
                            {
                                "text": "O log é o evento bruto; o signal é o alerta com contexto",
                                "isCorrect": true
                            },
                            {
                                "text": "O log é o alerta final; o signal é a configuração da regra",
                                "isCorrect": false
                            },
                            {
                                "text": "O log fica no signal; o signal fica dentro do index sempre",
                                "isCorrect": false
                            },
                            {
                                "text": "O log é consultado pela triage; o signal é feito no pipeline",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "De onde vem a gravidade que aparece num signal do Cloud SIEM?",
                        "difficulty": "medio",
                        "explanation": "Resolução: a gravidade é calculada pelos casos de severidade configurados na regra que disparou. Index, pipeline e atributos do ator não definem a gravidade do sinal.",
                        "options": [
                            {
                                "text": "Dos casos de severidade configurados na regra que disparou",
                                "isCorrect": true
                            },
                            {
                                "text": "Da quantidade de indexes que retêm os logs do evento",
                                "isCorrect": false
                            },
                            {
                                "text": "Da ordem alfabética do atributo do ator no sinal gerado",
                                "isCorrect": false
                            },
                            {
                                "text": "Do tempo de retenção definido no pipeline de processamento",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Uma regra de brute force casa com centenas de logs de login falho numa mesma hora. O que o time vê no Cloud SIEM?",
                        "difficulty": "medio",
                        "explanation": "Resolução: o signal agrega os eventos que casaram, com gravidade e contexto; a regra define o agrupamento, e não existe um sinal por log. Notificação por evento é papel de outra peça.",
                        "options": [
                            {
                                "text": "O signal agregando os eventos casados, com gravidade e contexto",
                                "isCorrect": true
                            },
                            {
                                "text": "Um signal novo criado separadamente pra cada log que casou",
                                "isCorrect": false
                            },
                            {
                                "text": "Os logs convertidos em sinais direto dentro do index de retenção",
                                "isCorrect": false
                            },
                            {
                                "text": "Uma notificação por email pra cada evento individual casado",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Cenário: o time quer que sinais graves cheguem ao on-call sem ninguém precisar vigiar a fila. Qual peça faz esse roteamento?",
                        "difficulty": "dificil",
                        "explanation": "Resolução: as Notification Rules enviam sinais pra pessoas ou times específicos, complementando o Signals Explorer. Saved view só repete uma busca e bulk action é operação manual em lote.",
                        "options": [
                            {
                                "text": "Notification Rules, que enviam sinais pra pessoas ou times",
                                "isCorrect": true
                            },
                            {
                                "text": "Saved views da fila, que reexecutam a busca sozinhas",
                                "isCorrect": false
                            },
                            {
                                "text": "Bulk actions do explorer, que arquivam em lote os sinais abertos",
                                "isCorrect": false
                            },
                            {
                                "text": "O template do caso, que notifica o criador do incidente",
                                "isCorrect": false
                            }
                        ]
                    }
                ]
            },
            {
                "titulo": "Investigação de sinais",
                "blocks": [
                    {
                        "type": "text",
                        "value": "# Investigação de sinais\n\nO sinal aberto é o começo da investigação, não o fim dela. Esta aula percorre o caminho que a prova cobra: do painel do sinal até os logs que o geraram, os atributos de ator e alvo, o contexto da conta e do recurso AWS e os saltos de correlação que juntam a história do incidente."
                    },
                    {
                        "type": "quote",
                        "value": "Decore os saltos: painel do sinal -> **logs que casaram** -> **atributos de ator e alvo** -> **sinais relacionados do mesmo ator** -> **contexto da conta e do recurso AWS**. A prova pergunta \"onde você clica\" pra cada salto dessa lista."
                    },
                    {
                        "type": "text",
                        "value": "## 1. O painel do sinal\n\nAbrir um sinal no explorer mostra o painel lateral. Na seção **What Happened** estão os logs que casaram com a query da regra, com a possibilidade de inspecionar a própria query; em **Rule Details** vive a regra de origem. Na seção **Next Steps** ficam a triage, a atribuição e as ações de resposta, assunto das próximas aulas.\n\nO princípio é simples: o sinal é a porta de entrada, e cada seção do painel é um atalho pra um dado que a investigação precisa."
                    },
                    {
                        "type": "text",
                        "value": "## 2. Do sinal pros logs geradores\n\nA aba **Logs** do painel lista os logs relacionados ao sinal, e o botão **View All Related Logs** abre a busca completa desses eventos no Log Explorer. A partir daí, todo o poder de busca fica disponível: filtrar por tempo, agrupar por atributo, salvar a vista.\n\nEsse é o salto número um da investigação: confirmar com o evento bruto o que o alerta está afirmando."
                    },
                    {
                        "type": "code",
                        "value": "```text\n# saltos de busca a partir do painel do sinal\n@network.ip.list:203.0.113.40       -> tudo que esse IP tocou nos logs\n@network.client.ip:203.0.113.40     -> eventos com esse IP como cliente\n@usr.name:joao.silva                -> atividade do usuario ator do sinal\n@threat_intel.indicators_matched:*  -> logs com match de IOC conhecido\n```"
                    },
                    {
                        "type": "text",
                        "value": "## 3. Ator, alvo e contexto AWS\n\nA investigação gira em torno de dois polos: o **ator** (user, role ou serviço que praticou a ação) e o **alvo** (a conta, o recurso ou o dado que sofreu a ação). O CloudTrail entrega os campos de identidade; o VPC Flow Log entrega a conversa de rede.\n\nO contexto da conta vem pelas tags: a fonte do log (`source:cloudtrail`, por exemplo) e o identificador da conta respondem **onde** a atividade aconteceu, peça essencial em operações multi-conta, onde o mesmo padrão pode ser benigno numa conta e grave em outra."
                    },
                    {
                        "type": "table",
                        "value": "[[\"Salto da investigação\",\"Onde parte\",\"O que responde\"],[\"Logs relacionados\",\"aba Logs do sinal\",\"quais eventos geraram o sinal\"],[\"Sinais do mesmo IP\",\"View Related Signals\",\"esse ator disparou mais o quê\"],[\"Painel de IP\",\"View IP Dashboard\",\"de onde vem esse endereço de rede\"],[\"Atividade do usuário\",\"View in Investigator\",\"quais outras ações ele tomou\"]]"
                    },
                    {
                        "type": "quote",
                        "value": "Enriquecimento automático: o Datadog compara os logs ingeridos com feeds de **threat intelligence**; casamento com IOC conhecido anexa o atributo `threat_intel` ao evento, com categorias como cryptomining, malware, tor e scanner."
                    },
                    {
                        "type": "text",
                        "value": "## 4. Reconstruindo a linha do tempo\n\nCom os saltos na mão, a reconstrução do incidente vira método:\n\n1. **Ancore** no evento mais antigo da timeline do sinal.\n2. **Siga o ator**: query pelos atributos dele em todas as fontes de log.\n3. **Cruze com sinais relacionados**: a aba **Related Signals** mostra o que outros disparos compartilham com este.\n4. **Registre**: quando um sinal só não basta, um case no Case Management junta sinais, timeline e discussão do time.\n\nSe a gravidade confirmada pedir resposta coordenada, o caso escala pra incidente declarado, ponte pro módulo 5."
                    },
                    {
                        "type": "text",
                        "value": "## 5. Resumo da aula\n\n- What Happened mostra os logs que casaram; a aba Logs e o View All Related Logs levam ao Log Explorer.\n- Ator e alvo se investigam por atributos de identidade e de rede, com o contexto da conta pelas tags.\n- Related Signals, painel de IP e Investigator são os saltos de correlação.\n- Threat intel enriquece os logs com IOCs; case junta a investigação quando um sinal só não basta."
                    }
                ],
                "questions": [
                    {
                        "statement": "No painel de um signal, onde o analista encontra os logs que casaram com a query da regra?",
                        "difficulty": "facil",
                        "explanation": "Resolução: a seção What Happened exibe os logs que dispararam o sinal e a query que casou. Suppressions lista exceções da regra e index não é parte do painel do sinal.",
                        "options": [
                            {
                                "text": "Na seção What Happened do painel do sinal",
                                "isCorrect": true
                            },
                            {
                                "text": "Na aba Suppressions da regra relacionada",
                                "isCorrect": false
                            },
                            {
                                "text": "No template do caso vinculado ao incidente",
                                "isCorrect": false
                            },
                            {
                                "text": "Na lista de indexes que retêm o evento bruto",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Qual query do Log Explorer mostra toda a atividade que tocou um IP suspeito, em qualquer campo do log?",
                        "difficulty": "facil",
                        "explanation": "Resolução: @network.ip.list busca o IP em qualquer lugar do log, incluindo tags, atributos e mensagem. As outras opções filtram fila de sinais ou intenção de threat intel.",
                        "options": [
                            {
                                "text": "@network.ip.list:203.0.113.40",
                                "isCorrect": true
                            },
                            {
                                "text": "@threat_intel.results.intention:malicious",
                                "isCorrect": false
                            },
                            {
                                "text": "status:(high OR critical) @workflow.triage.state:open",
                                "isCorrect": false
                            },
                            {
                                "text": "@workflow.triage.state:(open OR under_review)",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "O analista quer saber se o IP de um sinal de brute force aparece em outros sinais do ambiente. Qual salto usa?",
                        "difficulty": "medio",
                        "explanation": "Resolução: a partir da entidade de IP, View Related Signals abre o Signals Explorer com os outros sinais associados a esse endereço. Logs relacionados mostram eventos, não sinais.",
                        "options": [
                            {
                                "text": "View Related Signals a partir da entidade de IP",
                                "isCorrect": true
                            },
                            {
                                "text": "View All Related Logs no Log Explorer da conta",
                                "isCorrect": false
                            },
                            {
                                "text": "Declarar incident e ler o template preenchido",
                                "isCorrect": false
                            },
                            {
                                "text": "Criar suppression rule com o IP como atributo",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Num sinal de acesso suspeito, o analista quer ver quais outras ações o usuário da nuvem tomou. Qual caminho?",
                        "difficulty": "medio",
                        "explanation": "Resolução: a aba Entities traz o gráfico de atividade de entidades de nuvem, como role assumida ou IAM user, com o View in Investigator pra detalhe. What Happened mostra só o que casou na query.",
                        "options": [
                            {
                                "text": "A aba Entities com o gráfico de atividade, e dali o Investigator",
                                "isCorrect": true
                            },
                            {
                                "text": "A aba Logs filtrada só por severidade critical do sinal aberto",
                                "isCorrect": false
                            },
                            {
                                "text": "A seção What Happened com a query da regra em modo edição",
                                "isCorrect": false
                            },
                            {
                                "text": "A aba Suppressions do sinal com o histórico de exceções",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Como o Cloud SIEM marca um log ingerido que contém um indicador de comprometimento conhecido?",
                        "difficulty": "dificil",
                        "explanation": "Resolução: o enriquecimento automático anexa o atributo threat_intel ao evento com o match de IOC. Não há index exclusivo nem bloqueio automático; a ação depende da triage e dos workflows.",
                        "options": [
                            {
                                "text": "Anexa o atributo threat_intel ao evento ingerido",
                                "isCorrect": true
                            },
                            {
                                "text": "Cria um signal novo de gravidade critical automática",
                                "isCorrect": false
                            },
                            {
                                "text": "Move o log pra um index exclusivo de ameaças conhecidas",
                                "isCorrect": false
                            },
                            {
                                "text": "Bloqueia o IP de origem com um workflow disparado",
                                "isCorrect": false
                            }
                        ]
                    }
                ]
            },
            {
                "titulo": "Threat hunting",
                "blocks": [
                    {
                        "type": "text",
                        "value": "# Threat hunting\n\nAté aqui o módulo tratou do fluxo reativo: a regra dispara, o sinal nasce, o time investiga. O **threat hunting** inverte a iniciativa: o analista sai à caça de ameaças nos logs antes de qualquer sinal existir. A prova lista threat hunting como subdomínio de detecção, junto com cobertura e investigação."
                    },
                    {
                        "type": "quote",
                        "value": "A diferença que a prova cobra: **reagir é triar o sinal que a regra criou; caçar é buscar nos logs a ameaça que nenhuma regra viu ainda**. A caça parte de uma hipótese, se valida com queries sobre logs indexados e termina em saved view, exceção documentada ou regra nova."
                    },
                    {
                        "type": "text",
                        "value": "## 1. Reagir contra caçar\n\nNa operação reativa, o gatilho é o sinal: o time prioriza a fila e responde. No **threat hunting**, o gatilho é o analista: ele formula uma hipótese de ameaça e vai procurar nos logs indexados se ela aconteceu, esteja ela disparando alerta ou não.\n\nOs dois modos se completam: a caça descobre padrões que a regra atual não cobre; a descoberta recorrente vira regra custom e entra na cobertura de detecção. Caça não substitui alerta; ela alimenta o catálogo do futuro."
                    },
                    {
                        "type": "table",
                        "value": "[[\"Dimensão\",\"Operação reativa\",\"Threat hunting\"],[\"Gatilho\",\"signal que disparou\",\"hipótese do analista\"],[\"Ponto de partida\",\"fila do Signals Explorer\",\"logs indexados no Datadog\"],[\"Objetivo\",\"confirmar e responder\",\"achar o que ninguém detectou\"],[\"Desfecho comum\",\"arquivar ou escalar\",\"regra nova ou exceção documentada\"]]"
                    },
                    {
                        "type": "text",
                        "value": "## 2. A hipótese de ameaça\n\nCaça sem hipótese é passeio aleatório. A hipótese nasce de fontes concretas:\n\n- **Boletins e intelligence**: campanha nova abusando de uma técnica específica.\n- **Sinais estranhos arquivados**: padrão que apareceu uma vez e merece procura ativa.\n- **Lacunas de cobertura**: técnica mapeada no MITRE ATT&CK sem regra correspondente.\n\nCada hipótese vira uma pergunta refutável: \"houve criação de chave de acesso fora do processo?\". A query responde sim ou não, e os dois resultados ensinam algo."
                    },
                    {
                        "type": "text",
                        "value": "## 3. Queries de caça sobre os logs\n\nA caça acontece no Log Explorer, sobre as mesmas fontes que alimentam as regras: CloudTrail, VPC Flow Logs, GuardDuty, logs de aplicação. Filtros de segurança estreitam o campo: fonte do log, atributos de identidade, IPs e o enriquecimento de threat intel."
                    },
                    {
                        "type": "code",
                        "value": "```text\n# hipotese 1: comunicacao com infraestrutura de criptomineracao\n@threat_intel.results.category:cryptomining\n\n# hipotese 2: criacao de chave de acesso fora do processo interno\nsource:cloudtrail @evt.name:CreateAccessKey\n\n# hipotese 3: o ator do sinal de ontem agiu em outras fontes\n@usr.name:joao.silva OR @network.ip.list:203.0.113.40\n```"
                    },
                    {
                        "type": "text",
                        "value": "## 4. Saved views pra repetir a caçada\n\nCaça boa é caça repetível. Depois de montar o filtro que prova a hipótese, o analista salva a busca como **saved view** no Log Explorer: a mesma query recarrega depois, sem refazer o filtro à mão, e pode ser compartilhada com o time.\n\nCom isso, a caça vira rotina operacional: a view salva roda toda semana, e o resultado é comparado com o da semana anterior. Padrão que sempre aparece com cara de ameaça real é candidato a virar detection rule custom, fechando o ciclo com o módulo 3."
                    },
                    {
                        "type": "quote",
                        "value": "Pegadinha: saved view repete a busca, mas não alerta nada sozinha. Se a caça precisa disparar avisos, o destino certo é transformá-la em detection rule, não em view."
                    },
                    {
                        "type": "text",
                        "value": "## 5. Resumo da aula\n\n- Hunting é proativo: hipótese do analista sobre logs indexados, sem sinal prévio.\n- Hipótese refutável nasce de boletins, sinais estranhos ou lacuna de cobertura.\n- Queries usam fonte, atributos de identidade e rede e enriquecimento de threat intel.\n- Saved view torna a caça repetível; achado recorrente vira regra custom."
                    }
                ],
                "questions": [
                    {
                        "statement": "O que caracteriza o threat hunting na operação do Cloud SIEM?",
                        "difficulty": "facil",
                        "explanation": "Resolução: hunting é a busca proativa nos logs por ameaças que ainda não geraram sinal. Arquivar fila e configurar notificação são tarefas reativas de triage, não de caça.",
                        "options": [
                            {
                                "text": "Buscar proativamente nos logs ameaça sem sinal prévio",
                                "isCorrect": true
                            },
                            {
                                "text": "Arquivar em lote os sinais antigos da fila de triage",
                                "isCorrect": false
                            },
                            {
                                "text": "Configurar notificação pra sinais de alta gravidade",
                                "isCorrect": false
                            },
                            {
                                "text": "Revisar as permissões de edição das saved views",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Por que o analista salva a query de uma caçada como saved view?",
                        "difficulty": "facil",
                        "explanation": "Resolução: a saved view guarda filtro e busca pra recarregar depois, tornando a caça repetível e compartilhável. Ela não cria regra, não arquiva e não exporta nada sozinha.",
                        "options": [
                            {
                                "text": "Pra repetir a mesma busca depois sem refazer o filtro",
                                "isCorrect": true
                            },
                            {
                                "text": "Pra converter a busca em regra de detecção ativa",
                                "isCorrect": false
                            },
                            {
                                "text": "Pra arquivar automaticamente os sinais encontrados",
                                "isCorrect": false
                            },
                            {
                                "text": "Pra exportar os resultados da caça pra um dashboard",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Cenário: um boletim avisa de campanha que abusa da criação de chave de acesso. Qual é o próximo passo do hunter?",
                        "difficulty": "medio",
                        "explanation": "Resolução: a caça valida a hipótese buscando nos logs do CloudTrail os eventos CreateAccessKey do período. Aguardar sinal é postura reativa, e workflow é resposta, não busca.",
                        "options": [
                            {
                                "text": "Buscar nos logs do CloudTrail os eventos CreateAccessKey",
                                "isCorrect": true
                            },
                            {
                                "text": "Aguardar um signal dessa técnica aparecer na fila aberta",
                                "isCorrect": false
                            },
                            {
                                "text": "Arquivar os sinais antigos de CreateAccessKey conhecidos",
                                "isCorrect": false
                            },
                            {
                                "text": "Criar um workflow que desativa chaves automaticamente",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Qual query apoia a hipótese de comunicação com infraestrutura de criptomineração?",
                        "difficulty": "medio",
                        "explanation": "Resolução: o enriquecimento de threat intel classifica eventos com categorias como cryptomining, buscáveis em @threat_intel.results.category. As outras queries tratam de eventos de API e fila de sinais.",
                        "options": [
                            {
                                "text": "@threat_intel.results.category:cryptomining",
                                "isCorrect": true
                            },
                            {
                                "text": "source:cloudtrail @evt.name:CreateAccessKey",
                                "isCorrect": false
                            },
                            {
                                "text": "@network.ip.list:203.0.113.40 @usr.name:joao.silva",
                                "isCorrect": false
                            },
                            {
                                "text": "status:(critical) @workflow.triage.state:(open)",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Qual é a diferença essencial entre a operação reativa e o threat hunting?",
                        "difficulty": "dificil",
                        "explanation": "Resolução: o que muda é o gatilho: no modo reativo o sinal convoca o analista; na caça a hipótese convoca a busca. Os dois modos usam os mesmos logs indexados da plataforma.",
                        "options": [
                            {
                                "text": "O gatilho: no reativo é o sinal; na caça é a hipótese",
                                "isCorrect": true
                            },
                            {
                                "text": "O dado: o reativo usa logs; a caça usa apenas métricas",
                                "isCorrect": false
                            },
                            {
                                "text": "O tempo: o reativo é mensal; a caça é em tempo real",
                                "isCorrect": false
                            },
                            {
                                "text": "O acesso: o reativo é do time; a caça é só do auditor",
                                "isCorrect": false
                            }
                        ]
                    }
                ]
            },
            {
                "titulo": "Triage da fila de sinais",
                "blocks": [
                    {
                        "type": "text",
                        "value": "# Triage da fila de sinais\n\nSinal bom é sinal triado. Esta aula trata da fila: como o Signals Explorer funciona como fila de trabalho, quais estados um sinal atravessa, como a atribuição organiza o time e por que fila enterrada é incidente adiado."
                    },
                    {
                        "type": "quote",
                        "value": "Estados na letra da doc: **Open** é o padrão do sinal novo, **Under Review** marca investigação ativa e **Archived** fecha a detecção com motivo registrado. A prova pergunta o estado padrão, o efeito de criar um caso e a query que filtra a fila."
                    },
                    {
                        "type": "text",
                        "value": "## 1. O signal explorer como fila\n\nO **Signals Explorer** é a fila de trabalho do time: nele se busca, filtra e agrupa sinais pelo painel de facetas ou pela barra de busca, sem linguagem de query dedicada. Os cortes clássicos da priorização:\n\n- **Por gravidade**: crítico e alto primeiro, sempre.\n- **Por regra**: a visualização **Rules List** mostra volume e tendência por detection rule.\n- **Por tática e técnica**: o agrupamento por MITRE ATT&CK revela onde o adversário está batendo.\n- **Por tempo**: **Timeseries** e **Top List** mostram tendência e recorrência.\n\nFiltrou a visão que representa o seu plantão? Salve como **saved view** e recarregue no turno seguinte."
                    },
                    {
                        "type": "code",
                        "value": "```text\n# so sinais graves ainda nao resolvidos na fila\nstatus:(high OR critical OR medium) @workflow.triage.state:(open OR under_review)\n```"
                    },
                    {
                        "type": "text",
                        "value": "## 2. Os estados do sinal\n\nTodo sinal nasce **Open**: a detecção existe e não foi resolvida. Durante a investigação ativa, ele vai pra **Under Review**, de onde pode ser arquivado ou voltar pra Open. Quando a detecção está resolvida, ele vai pra **Archived**, com **motivo e descrição** registrados pra referência futura; se o problema reaparecer, o sinal reabre.\n\nSinais muito antigos deixam de aceitar mudança de estado, então a fila saudável se resolve no presente, não no arquivamento em lote meses depois."
                    },
                    {
                        "type": "table",
                        "value": "[[\"Estado\",\"Quando entra\",\"Pra onde pode ir\"],[\"Open\",\"sinal nasce pelo disparo da regra\",\"Under Review\"],[\"Under Review\",\"investigação ativa em andamento\",\"Archived ou Open\"],[\"Archived\",\"detecção resolvida com motivo\",\"Open, se o problema voltar\"]]"
                    },
                    {
                        "type": "text",
                        "value": "## 3. Atribuição e ações em lote\n\nFila sem dono é fila morta. O botão **Assign Signal** atribui o sinal a você ou a outro usuário da plataforma, e a atribuição transforma a fila num quadro de trabalho visível pro time.\n\nPra volume, as **bulk actions** aplicam triage a vários sinais de uma vez: filtre, marque as caixas, aplique a ação. E o atalho que a prova mais cobra: **criar um case a partir do sinal muda o estado pra Under Review e atribui o sinal ao criador do caso**, amarrando investigação e responsabilidade na mesma ação."
                    },
                    {
                        "type": "quote",
                        "value": "Criar um case faz duas mudanças automáticas no sinal: estado pra Under Review e atribuição pro criador. Mudar estado de sinal em qualquer caminho exige a permissão Security Signals Write."
                    },
                    {
                        "type": "text",
                        "value": "## 4. Fila saudável: nada enterrado\n\nO objetivo operacional da triage é uma fila onde nada fica enterrado: sinal aberto tem dono ou tem prazo, gravidade alta não espera atrás de ruído e o arquivamento sempre deixa motivo. Fila acumulada esconde o sinal real no meio do barulho e adia a resposta.\n\nA higiene vem do costume: priorizar por gravidade, usar saved views do plantão, arquivar em lote o que é conhecido e documentado e transformar o falso positivo recorrente em tuning de regra, assunto da próxima aula."
                    },
                    {
                        "type": "text",
                        "value": "## 5. Resumo da aula\n\n- Signals Explorer é a fila: facetas, busca e visualizações por gravidade, regra e MITRE.\n- Estados: Open (padrão), Under Review (investigação) e Archived (resolvido, com motivo).\n- Assign Signal dá dono; bulk actions processam volume; case muda estado e atribuição juntos.\n- Fila saudável é objetivo de prova: nada enterrado, gravidade alta nunca espera."
                    }
                ],
                "questions": [
                    {
                        "statement": "Qual é o estado padrão de um signal recém-criado no Cloud SIEM?",
                        "difficulty": "facil",
                        "explanation": "Resolução: todo sinal nasce Open, aguardando triage. Under Review marca investigação ativa e Archived é o estado de quem já foi resolvido com motivo.",
                        "options": [
                            {
                                "text": "Open",
                                "isCorrect": true
                            },
                            {
                                "text": "Under Review",
                                "isCorrect": false
                            },
                            {
                                "text": "Archived",
                                "isCorrect": false
                            },
                            {
                                "text": "Resolved",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "O analista resolveu a detecção que gerou o sinal. Pra qual estado move o sinal?",
                        "difficulty": "facil",
                        "explanation": "Resolução: detecção resolvida vai pra Archived, com motivo e descrição registrados pra referência futura. Resolved não é estado de sinal no Cloud SIEM.",
                        "options": [
                            {
                                "text": "Archived, registrando motivo e descrição",
                                "isCorrect": true
                            },
                            {
                                "text": "Under Review, mantendo o caso sempre aberto",
                                "isCorrect": false
                            },
                            {
                                "text": "Open, até a regra disparar de novo",
                                "isCorrect": false
                            },
                            {
                                "text": "Resolved, o estado final do fluxo",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "O que acontece automaticamente quando um case é criado a partir de um sinal?",
                        "difficulty": "medio",
                        "explanation": "Resolução: criar um case muda o estado do sinal pra Under Review e atribui o sinal ao criador do caso. Não arquiva nada nem muda a gravidade do sinal original.",
                        "options": [
                            {
                                "text": "O sinal vai pra Under Review e fica com o criador do caso",
                                "isCorrect": true
                            },
                            {
                                "text": "O sinal é arquivado com motivo herdado do projeto do caso",
                                "isCorrect": false
                            },
                            {
                                "text": "O sinal volta pra Open e perde a atribuição anterior dele",
                                "isCorrect": false
                            },
                            {
                                "text": "O sinal recebe gravidade critical e notifica o time on-call",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Qual query deixa na fila só os sinais high e critical ainda não arquivados?",
                        "difficulty": "medio",
                        "explanation": "Resolução: status filtra a gravidade e @workflow.triage.state filtra o estado de triage; open e under_review cobrem tudo que não foi arquivado. As outras incluem gravidades erradas ou estado archived.",
                        "options": [
                            {
                                "text": "status:(high OR critical) @workflow.triage.state:(open OR under_review)",
                                "isCorrect": true
                            },
                            {
                                "text": "status:high @workflow.triage.state:(open OR under_review OR archived)",
                                "isCorrect": false
                            },
                            {
                                "text": "@workflow.triage.state:(open OR under_review) @threat_intel.intention:malicious",
                                "isCorrect": false
                            },
                            {
                                "text": "status:(critical OR info) @workflow.triage.state:(open OR under_review)",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Qual permissão o Datadog exige pra mudar o estado de um signal?",
                        "difficulty": "dificil",
                        "explanation": "Resolução: a permissão Security Signals Write controla modificações em sinais, como mudança de estado, e as ações ficam registradas no Audit Trail. Monitors Write e Logs Write são de outros produtos.",
                        "options": [
                            {
                                "text": "Security Signals Write",
                                "isCorrect": true
                            },
                            {
                                "text": "Security Rules Read",
                                "isCorrect": false
                            },
                            {
                                "text": "Logs Write",
                                "isCorrect": false
                            },
                            {
                                "text": "Monitors Write",
                                "isCorrect": false
                            }
                        ]
                    }
                ]
            },
            {
                "titulo": "Falso positivo e tuning",
                "blocks": [
                    {
                        "type": "text",
                        "value": "# Falso positivo e tuning\n\nRegra que dispara pra atividade benigna é imposto operacional: consome o tempo do analista e enterra o sinal real. Esta aula fecha o módulo com o ciclo de maturidade da detecção: reconhecer o falso positivo, escolher o caminho de tuning e documentar a exceção."
                    },
                    {
                        "type": "quote",
                        "value": "A prova cobra os caminhos: **apertar a query da regra, excluir entidade conhecida com suppression, ajustar caso e severidade, desativar regra sem valor**. E o detalhe fino: a doc recomenda suppression em atributo de log, porque ela segura sinais novos e atualizações dos existentes."
                    },
                    {
                        "type": "text",
                        "value": "## 1. Reconhecendo o falso positivo\n\nO **falso positivo** é atividade benigna que a regra dispara como ameaça. Os suspeitos habituais:\n\n- **Teste legítimo**: pentest autorizado ou exercício de resposta que imita ataque.\n- **Automação conhecida**: job de CI/CD, scanner interno ou health check que faz exatamente o que a regra condena.\n- **Padrão de negócio**: horário incomum que é normal praquele time, país novo que é o escritório novo.\n\nO sinal diz \"isso parece ataque\"; o contexto do ambiente diz se é. Quem reconhece o padrão benigno com pressa e sem registro só empurra o problema pra próxima semana."
                    },
                    {
                        "type": "text",
                        "value": "## 2. Os caminhos de tuning\n\nDo mais cirúrgico pro mais drástico:\n\n1. **Apertar a query da regra**: adicionar filtro que exclui o padrão benigno mantendo o resto da cobertura.\n2. **Excluir entidade conhecida**: suppression pra aquele ator, IP ou recurso documentado como legítimo.\n3. **Ajustar caso e severidade**: o evento continua detectado, mas com gravidade proporcional ao contexto.\n4. **Desativar a regra ruim**: último recurso, quando nada gera valor real e o sinal só custa tempo.\n\nA regra da casa é ir do primeiro pro último: cada passo é menos cirúrgico que o anterior e remove mais cobertura junto."
                    },
                    {
                        "type": "table",
                        "value": "[[\"Sintoma na operação\",\"Caminho de tuning\"],[\"Regra casa atividade benigna conhecida\",\"apertar a query da regra\"],[\"Um ator conhecido dispara sempre\",\"suppression com query de log\"],[\"Gravidade exagerada pro contexto\",\"ajustar caso e severidade\"],[\"Regra sem valor real pro time\",\"desativar a regra\"]]"
                    },
                    {
                        "type": "text",
                        "value": "## 3. Suppressions: a exceção institucionalizada\n\nA **suppression** define condições em que o sinal não deve ser gerado. Ela pode morar dentro de uma detection rule individual ou virar uma **suppression rule** independente, que vale pra uma ou mais regras de detecção; a **suppression list** centraliza a gestão de todas.\n\nNa criação, os campos que interessam: nome, **descrição com o motivo**, **data de expiração** opcional, as regras de detecção afetadas e a query de exclusão. Exemplo direto da doc: usuário benigno que não deve mais disparar sinal some com a query `@user.username:john.doe`."
                    },
                    {
                        "type": "code",
                        "value": "```text\n# suppression: usuario benigno conhecido deixa de gerar sinal\n@user.username:john.doe\n```"
                    },
                    {
                        "type": "quote",
                        "value": "Detalhe fino da doc: suppression sobre atributo de sinal só é avaliada na criação do sinal; a de **atributos de log** impede que os eventos casados gerem sinais novos ou atualizem os existentes, e é a recomendada pra excluir atividade com confiabilidade."
                    },
                    {
                        "type": "text",
                        "value": "## 4. Documentar a exceção e o custo do ruído\n\nExceção sem documento é dívida: ninguém lembra por que ela existe, e ela sobrevive à pessoa que a criou. Toda suppression merece descrição do motivo, dono e data de expiração ou revisão; o mesmo vale pro motivo gravado no arquivamento de sinais.\n\nO preço de não tunar é o **ruído**: fadiga do time, triage mecânica e, pior, o sinal real perdido no meio dos falsos. Detecção madura não é a que mais dispara; é a que dispara quando importa, com fila enxuta e exceções visíveis."
                    },
                    {
                        "type": "text",
                        "value": "## 5. Resumo da aula\n\n- Falso positivo é benigno disparado como ameaça: teste, automação e padrão de negócio lideram.\n- Tuning em ordem: query, suppression de entidade, caso e severidade, desativar a regra.\n- Suppression mora na regra ou na suppression list, com descrição, expiração e query de log.\n- Ruído custa fadiga e sinal perdido; exceção documentada é parte da detecção madura."
                    }
                ],
                "questions": [
                    {
                        "statement": "O que é um falso positivo na operação do Cloud SIEM?",
                        "difficulty": "facil",
                        "explanation": "Resolução: falso positivo é atividade benigna que a regra dispara como se fosse ameaça. Ataque real que passa sem detecção é falso negativo, outro problema.",
                        "options": [
                            {
                                "text": "Atividade benigna que a regra dispara como ameaça",
                                "isCorrect": true
                            },
                            {
                                "text": "Ataque real que a regra deixa de detectar no log",
                                "isCorrect": false
                            },
                            {
                                "text": "Sinal arquivado que volta pra estado aberto",
                                "isCorrect": false
                            },
                            {
                                "text": "Query de caça que não retorna nenhum log casado",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Um usuário benigno dispara o mesmo sinal toda semana. Qual é o caminho mais cirúrgico de tuning?",
                        "difficulty": "facil",
                        "explanation": "Resolução: a suppression com query no atributo daquele usuário remove o disparo conhecido sem mexer na cobertura da regra pro resto. Desativar a regra é o último recurso, não o primeiro.",
                        "options": [
                            {
                                "text": "Suppression com query no atributo do usuário",
                                "isCorrect": true
                            },
                            {
                                "text": "Desativar a regra pra toda a organização",
                                "isCorrect": false
                            },
                            {
                                "text": "Baixar a severidade de todos os sinais da regra",
                                "isCorrect": false
                            },
                            {
                                "text": "Arquivar em lote os sinais toda segunda-feira",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Por que a doc recomenda suppression em atributos de log em vez de atributos de sinal?",
                        "difficulty": "medio",
                        "explanation": "Resolução: a suppression em atributo de log impede que os eventos casados gerem sinais novos e atualizem sinais existentes; a de atributo de sinal só é avaliada na criação. Custo e formato de regra não entram na recomendação.",
                        "options": [
                            {
                                "text": "Porque bloqueia o evento em sinais novos e atualizados",
                                "isCorrect": true
                            },
                            {
                                "text": "Porque roda mais barato no pipeline de processamento",
                                "isCorrect": false
                            },
                            {
                                "text": "Porque é a única forma aceita em regras out-of-the-box",
                                "isCorrect": false
                            },
                            {
                                "text": "Porque dispensa descrição e data de expiração na regra",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Qual é o custo operacional do ruído excessivo de falsos positivos?",
                        "difficulty": "medio",
                        "explanation": "Resolução: ruído gera fadiga no time e faz o sinal real se perder no volume, adiando a resposta. Retenção de logs e acesso a saved views não mudam com o ruído.",
                        "options": [
                            {
                                "text": "Fadiga do time e sinal real perdido no meio do barulho",
                                "isCorrect": true
                            },
                            {
                                "text": "Aumento do tempo de retenção dos logs armazenados no index",
                                "isCorrect": false
                            },
                            {
                                "text": "Redução do número de regras out-of-the-box ativas",
                                "isCorrect": false
                            },
                            {
                                "text": "Perda do acesso de edição das saved views do time",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Cenário: query mais restrita, exclusão de entidade e ajuste de severidade não salvaram a regra. Qual é o último recurso do tuning?",
                        "difficulty": "dificil",
                        "explanation": "Resolução: desativar a regra é o passo final, reservado ao caso em que ela não gera valor real pro time. Duplicar a regra ou subir severidade aumentam o problema, e arquivamento manual é paliativo diário.",
                        "options": [
                            {
                                "text": "Desativar a regra que não gera valor real pro time",
                                "isCorrect": true
                            },
                            {
                                "text": "Duplicar a regra pra duplicar a cobertura do evento",
                                "isCorrect": false
                            },
                            {
                                "text": "Arquivar manualmente os sinais dela todo dia útil",
                                "isCorrect": false
                            },
                            {
                                "text": "Subir a severidade pra chamar atenção do analista",
                                "isCorrect": false
                            }
                        ]
                    }
                ]
            }
        ]
    },
    {
        "titulo": "Módulo 5 - Resposta a incidentes e automação",
        "aulas": [
            {
                "titulo": "O workflow de resposta a incidentes",
                "blocks": [
                    {
                        "type": "text",
                        "value": "# O workflow de resposta a incidentes\n\nO terceiro domínio da prova se chama Incident Response, Dashboarding, and Automation (SOAR) e começa pelo desenho do workflow de resposta. Esta aula percorre as fases clássicas do ciclo de resposta a incidentes aplicadas ao Cloud SIEM e mostra exatamente onde cada peça do produto entra, do primeiro log à lição aprendida."
                    },
                    {
                        "type": "quote",
                        "value": "A prova cobra o **racional das fases** e o papel de cada peça em cada fase: regra e signal na detecção, explorer na triage, workflow na contenção, case e post-mortem no aprendizado. E cobra a fronteira entre **triage** e **resposta**."
                    },
                    {
                        "type": "text",
                        "value": "## 1. As seis fases do ciclo\n\nO ciclo clássico de resposta a incidentes, consagrado em frameworks como o do NIST, tem seis fases:\n\n1. **Preparação**: antes de incidente algum, montar a capacidade de detectar e responder.\n2. **Detecção**: reconhecer que algo suspeito aconteceu no ambiente.\n3. **Contenção**: limitar o dano enquanto o incidente está ativo.\n4. **Erradicação**: remover a causa raiz e a persistência do atacante.\n5. **Recuperação**: voltar à operação normal com confiança.\n6. **Lições aprendidas**: revisar o que aconteceu e melhorar pra próxima.\n\nAs fases não são burocracia: cada uma responde uma pergunta diferente, e a prova pergunta \"isso é decisão de qual fase\"."
                    },
                    {
                        "type": "table",
                        "value": "[[\"Fase\",\"Pergunta central\",\"Onde o Datadog ajuda\"],[\"Preparação\",\"estamos prontos?\",\"content packs, regras e runbooks\"],[\"Detecção\",\"o que aconteceu?\",\"detection rules geram signals\"],[\"Contenção\",\"como limitar agora?\",\"workflows que bloqueiam e isolam\"],[\"Erradicação\",\"como remover a causa?\",\"workflows que revogam e limpam\"],[\"Recuperação\",\"já voltamos ao normal?\",\"dashboards e métricas de seguir\"],[\"Lições aprendidas\",\"o que melhorar?\",\"cases, post-mortem e tuning\"]]"
                    },
                    {
                        "type": "text",
                        "value": "## 2. Onde o Cloud SIEM entra em cada fase\n\n- **Preparação**: ingerir as fontes certas, planejar indexes, ativar regras out-of-the-box e content packs, deixar runbooks escritos.\n- **Detecção**: a detection rule consulta os logs indexados e gera o **signal** com gravidade e contexto. É a fase em que o produto nasce.\n- **Contenção e erradicação**: workflows executam o runbook (bloquear IP, desabilitar usuário, revogar chave), com o humano decidindo o que dispara.\n- **Recuperação**: dashboards e métricas acompanham o ambiente depois da ação.\n- **Lições aprendidas**: o case fecha com motivo, o post-mortem documenta, a regra é tunada e as suppressions entram.\n\nRepare no desenho: o Datadog não é uma fase, é o palco onde todas acontecem."
                    },
                    {
                        "type": "text",
                        "value": "## 3. Triage contra resposta\n\n**Triage** é decidir a fila: qual signal importa, quem pega, se é falso positivo. As ferramentas são o signal explorer, os estados de signal (`open`, `under_review`, `archived`), a atribuição e a assistência de IA. **Resposta** é agir sobre o que a triage aprovou: conter, erradicar, notificar, escalar. As ferramentas são workflows (SOAR), cases e o declare incident.\n\nPegadinha prática: arquivar um signal é ato de triage; bloquear o IP é resposta. A prova troca um pelo outro no distrator."
                    },
                    {
                        "type": "code",
                        "value": "```text\npreparacao -> deteccao -> triage -> contencao -> erradicao -> recuperacao -> licoes\n    |            |          |           |             |              |          |\npacks,     detection  signal      workflow     workflow     dashboards  cases,\nindexes e   rules e    explorer    que bloqueia que revoga   e métricas   post-mortem\nrunbooks    signals    e estados   e isola      a persistencia (TTD/TTA/TTR) e tuning\n```"
                    },
                    {
                        "type": "quote",
                        "value": "Pegadinha: conter não é erradicar. Conter fecha a porta agora (bloquear IP, desabilitar user); erradicar remove o que o atacante deixou pra voltar (chave criada, role assumível, agendamento). Signal arquivado sem erradicação é incidente adiado."
                    },
                    {
                        "type": "text",
                        "value": "## 4. De signal a incidente\n\nNem todo signal vira incidente, e a escalada é gradual. O caminho comum: signal nasce -> triage no explorer -> case como registro da investigação -> ação de resposta. Quando o impacto é crítico, o **Declare Incident** escala o assunto pro Incident Management, que junta devs, ops e segurança num processo formal de mitigação, com levels, commander e post-mortem."
                    },
                    {
                        "type": "text",
                        "value": "## 5. Resumo da aula\n\n- Ciclo: preparação, detecção, contenção, erradicação, recuperação, lições aprendidas.\n- Regras e signals moram na detecção; workflows na contenção e erradicação; dashboards na recuperação; cases e tuning nas lições.\n- Triage decide a fila; resposta executa a ação.\n- Incidente é escalada formal a partir do signal ou do case."
                    }
                ],
                "questions": [
                    {
                        "statement": "Num ciclo de resposta a incidentes, qual fase vem logo depois que a contenção limita o dano?",
                        "difficulty": "facil",
                        "explanation": "Resolução: depois de conter, o ciclo passa pra erradicação, que remove a causa raiz e a persistência. Recuperação vem só depois da causa removida; detecção e preparação ficam antes na sequência.",
                        "options": [
                            {
                                "text": "Erradicação, que remove a causa do incidente",
                                "isCorrect": true
                            },
                            {
                                "text": "Recuperação, que restaura os sistemas afetados",
                                "isCorrect": false
                            },
                            {
                                "text": "Preparação, que treina o time e monta runbooks",
                                "isCorrect": false
                            },
                            {
                                "text": "Detecção, que reconhece o padrão de ataque",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Qual é a diferença entre triage e resposta na operação do Cloud SIEM?",
                        "difficulty": "facil",
                        "explanation": "Resolução: triage é o trabalho de priorizar e decidir a fila (estados, atribuição, gravidade); resposta é executar a ação sobre o que a triage aprovou. Escrever regra e indexar log são trabalho de detecção e ingestão.",
                        "options": [
                            {
                                "text": "Triage prioriza a fila; resposta executa a ação",
                                "isCorrect": true
                            },
                            {
                                "text": "Triage automatiza runbooks; resposta cria regras",
                                "isCorrect": false
                            },
                            {
                                "text": "Triage escreve regras; resposta indexa os logs",
                                "isCorrect": false
                            },
                            {
                                "text": "Triage arquiva sinais; resposta coleta eventos",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Em qual fase do workflow o Cloud SIEM atua quando uma detection rule dispara e gera um signal?",
                        "difficulty": "medio",
                        "explanation": "Resolução: a regra que casa com o log e gera o signal é exatamente a fase de detecção. Recuperação, preparação e lições aprendidas são outras fases do ciclo, antes ou depois desse momento.",
                        "options": [
                            {
                                "text": "Na detecção, transformando evento em alerta",
                                "isCorrect": true
                            },
                            {
                                "text": "Na recuperação, restaurando o sistema afetado",
                                "isCorrect": false
                            },
                            {
                                "text": "Na preparação, definindo a política de retenção",
                                "isCorrect": false
                            },
                            {
                                "text": "Nas lições aprendidas, revisando o post-mortem",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Cenário: o post-mortem mostrou que a regra que gerou o sinal dispara toda segunda com o batch de atualização do CRM. No workflow de resposta, onde isso entra?",
                        "difficulty": "medio",
                        "explanation": "Resolução: descobrir que a regra dispara por um batch benigno é aprendizado pós-incidente: alimenta tuning e suppression na fase de lições aprendidas. Contenção e erradicação são ações do meio do incidente.",
                        "options": [
                            {
                                "text": "Nas lições aprendidas, alimentando o tuning",
                                "isCorrect": true
                            },
                            {
                                "text": "Na contenção, isolando o host comprometido",
                                "isCorrect": false
                            },
                            {
                                "text": "Na erradicação, removendo a persistência",
                                "isCorrect": false
                            },
                            {
                                "text": "Na preparação, escolhendo novas fontes de log",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Cenário: o analista conteve um comprometimento bloqueando o IP e desabilitando o usuário, mas o atacante tinha criado uma chave de acesso de longo prazo. O que falta e em qual fase?",
                        "difficulty": "dificil",
                        "explanation": "Resolução: bloquear IP e desabilitar user são contenção; a chave de acesso criada pelo atacante é persistência, e revogá-la é erradicação. Sem erradicar, o atacante volta pela porta que deixou aberta.",
                        "options": [
                            {
                                "text": "Erradicar: revogar a persistência deixada",
                                "isCorrect": true
                            },
                            {
                                "text": "Conter de novo: bloquear mais endereços IP",
                                "isCorrect": false
                            },
                            {
                                "text": "Recuperar: restaurar o backup da semana",
                                "isCorrect": false
                            },
                            {
                                "text": "Detectar: criar regra pro padrão de acesso",
                                "isCorrect": false
                            }
                        ]
                    }
                ]
            },
            {
                "titulo": "Triage com assistência de IA",
                "blocks": [
                    {
                        "type": "text",
                        "value": "# Triage com assistência de IA\n\nO guia da prova lista signal triage and AI assistance como subtópico do domínio de resposta. Esta aula mostra como a assistência de IA apoia o analista na fila do Signals Explorer, o que o agente entrega de concreto e onde termina a responsabilidade da máquina e começa a do humano."
                    },
                    {
                        "type": "quote",
                        "value": "A prova cobra o papel da IA na triage: **investigar, resumir e recomendar veredito**, comprimindo o contexto que o analista montava à mão. E cobra o limite: **a decisão continua humana**; confiança cega é o erro que a questão aponta."
                    },
                    {
                        "type": "text",
                        "value": "## 1. O problema que a IA ataca\n\nA fila de signals cresce, as gravidades se parecem e o contexto vive espalhado por logs, entities e sinais relacionados. O analista gasta boa parte do turno montando o mesmo contexto repetido: quem é o usuário, de qual IP, o que mais ele fez desde então.\n\nO resultado clássico é **fadiga de alerta**: quando tudo parece urgente, nada é, e o incidente real passa batido. A assistência de IA entra pra comprimir justamente a montagem de contexto, não pra substituir o julgamento do time."
                    },
                    {
                        "type": "text",
                        "value": "## 2. Bits Security Analyst\n\nO **Bits Security Analyst** é o agente de IA do Datadog que investiga signals do Cloud SIEM de ponta a ponta. Ele consulta signals e logs, raciocina sobre os dados e entrega:\n\n- **Conclusão geral**, com as evidências-chave que levaram até ela.\n- **Veredito recomendado**: benign ou suspicious, após o período de investigação.\n- **Próximos passos sugeridos**: remediação ou supressão da regra com atributos específicos.\n- **Passos investigativos**: as queries que ele rodou, com resultados e análise de cada passo.\n\nDo painel de investigação o analista segue direto pra ação: criar um work item já populado com os achados, rodar um workflow de blueprint SOAR, declarar incidente, adicionar supressão, arquivar o signal ou dar feedback pra IA."
                    },
                    {
                        "type": "table",
                        "value": "[[\"Entrega da IA\",\"O que contém\",\"Efeito na triage\"],[\"Conclusão\",\"veredito e evidências-chave\",\"decisão rápida na fila\"],[\"Próximos passos\",\"remediação ou supressão\",\"caminho pronto pra agir\"],[\"Passos investigativos\",\"queries, resultados, análise\",\"auditoria do raciocínio\"],[\"Notificações\",\"conclusão anexada no Slack/Jira\",\"contexto no canal do time\"]]"
                    },
                    {
                        "type": "text",
                        "value": "## 3. O humano continua decidindo\n\nO veredito da IA é **recomendação**, não decisão. O estado do signal continua sendo do analista: quem arquiva, quem escala, quem declara incidente é gente. Regras práticas do time maduro:\n\n- Usar a conclusão como ponto de partida e espiar as evidências antes de arquivar em massa.\n- Dar feedback quando a IA erra: é assim que a investigação melhora pro seu ambiente.\n- Vigiar a **confiança cega**: recomendação seguida sem leitura vira falso negativo em série.\n\nA IA ainda atualiza as notificações de Slack e Jira com a conclusão da investigação, mas o destino do signal segue nas mãos do time."
                    },
                    {
                        "type": "quote",
                        "value": "Pegadinha: a alternativa que diz que a IA decide sozinha o veredito ou arquiva signals sem revisão está errada. Ela investiga e recomenda; a triage formal e o arquivamento continuam com o analista."
                    },
                    {
                        "type": "text",
                        "value": "## 4. Configuração e contexto\n\nNo setup, o Datadog avalia as regras da org (inclusive as custom) e passa a investigar autonomamente os signals das regras elegíveis acima de certa severidade. O time afina o escopo por regra, por severidade mínima ou por query filter.\n\nPra dar o contexto da organização, existem as **knowledge sources**: instruções gerais que valem pra toda investigação (o arquivo Bits.md) e contexto situacional, entrada por entrada, com prazo de validade. É aí que moram as regras de autorização internas que não aparecem em log nenhum."
                    },
                    {
                        "type": "code",
                        "value": "```text\n# notificar o time quando uma investigação da IA termina:\n# na notification rule, adicione a tag\n@workflow.bits_investigator.state:*\n```"
                    },
                    {
                        "type": "text",
                        "value": "## 5. Resumo da aula\n\n- A IA comprime a montagem de contexto: conclusão, evidências, próximos passos e queries.\n- Veredito é recomendação (benign ou suspicious); decisão e arquivamento são do analista.\n- Escopo configurável por regra, severidade e filtro; knowledge sources dão o contexto da org.\n- Confiança cega é o anti-pattern que a prova usa como distrator."
                    }
                ],
                "questions": [
                    {
                        "statement": "O que o Bits Security Analyst entrega ao analista depois de investigar um signal?",
                        "difficulty": "facil",
                        "explanation": "Resolução: a investigação da IA entrega a conclusão com as evidências-chave e um veredito recomendado, benign ou suspicious. Index novo, regra custom e dashboard de compliance não são entregas desse agente.",
                        "options": [
                            {
                                "text": "Conclusão com evidências e veredito sugerido",
                                "isCorrect": true
                            },
                            {
                                "text": "Um novo index de logs só pra retenção maior",
                                "isCorrect": false
                            },
                            {
                                "text": "Uma detection rule custom já versionada",
                                "isCorrect": false
                            },
                            {
                                "text": "Um dashboard de compliance da conta AWS",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Quem decide o fechamento de um signal quando a assistência de IA está ativa?",
                        "difficulty": "facil",
                        "explanation": "Resolução: a assistência acelera a triage, mas o fechamento do signal é decisão do analista, que usa a recomendação como insumo. A IA não fecha sozinha, e nem a AWS nem um workflow decidem isso no lugar do time.",
                        "options": [
                            {
                                "text": "O analista humano, com base na recomendação",
                                "isCorrect": true
                            },
                            {
                                "text": "O agente de IA, sem intervenção de pessoa",
                                "isCorrect": false
                            },
                            {
                                "text": "O dono da conta AWS onde o log nasceu",
                                "isCorrect": false
                            },
                            {
                                "text": "O workflow agendado de limpeza da fila",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Quais vereditos o Bits Security Analyst pode dar ao concluir uma investigação?",
                        "difficulty": "medio",
                        "explanation": "Resolução: ao concluir, o agente marca o signal como benign ou suspicious, sempre como recomendação. Open e archived são estados de triage do signal; P1 e P2 são prioridades de case, não veredito.",
                        "options": [
                            {
                                "text": "Benign ou Suspicious, como recomendação",
                                "isCorrect": true
                            },
                            {
                                "text": "Open ou Archived, como estado da fila",
                                "isCorrect": false
                            },
                            {
                                "text": "P1 ou P2, como prioridade do case",
                                "isCorrect": false
                            },
                            {
                                "text": "True ou False, como score de ameaça",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Cenário: o time adotou a assistência de IA e o analista júnior passou a arquivar todo signal que a IA marcou como benign sem abrir a evidência. Qual é o risco desse comportamento?",
                        "difficulty": "medio",
                        "explanation": "Resolução: o risco é a confiança cega: arquivar sem ler a evidência transforma recomendação em decisão, e um erro da IA vira falso negativo em série. A IA não gera signals nem trava a atualização da fila.",
                        "options": [
                            {
                                "text": "Confiança cega: a IA recomenda, não decide",
                                "isCorrect": true
                            },
                            {
                                "text": "Custo alto: cada investigação cobra execução",
                                "isCorrect": false
                            },
                            {
                                "text": "Latência: a fila para de atualizar em tempo real",
                                "isCorrect": false
                            },
                            {
                                "text": "Ruído: a IA passa a gerar signals próprios",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "O que o time pode configurar para que as investigações do Bits Security Analyst considerem as regras de autorização internas da empresa?",
                        "difficulty": "dificil",
                        "explanation": "Resolução: as knowledge sources (contexto geral da org e contexto situacional) entregam ao agente as regras internas que não estão nos logs, melhorando a investigação. Index dedicado e digest semanal não carregam esse contexto.",
                        "options": [
                            {
                                "text": "Knowledge sources com o contexto da organização",
                                "isCorrect": true
                            },
                            {
                                "text": "Um index dedicado apenas pros logs de autorização",
                                "isCorrect": false
                            },
                            {
                                "text": "Uma notification rule com digest semanal da fila",
                                "isCorrect": false
                            },
                            {
                                "text": "Um workflow agendado que exporta os sinais",
                                "isCorrect": false
                            }
                        ]
                    }
                ]
            },
            {
                "titulo": "Dashboards e métricas de segurança",
                "blocks": [
                    {
                        "type": "text",
                        "value": "# Dashboards e métricas de segurança\n\nResposta sem medida é achismo. O Cloud SIEM traz métricas operacionais de segurança prontas que quantificam a eficiência do time em detectar e resolver ameaças, e a prova cobra os quatro tempos, o que cada um mede e onde eles aparecem."
                    },
                    {
                        "type": "quote",
                        "value": "Decore a tabela: **TTD** (do log ao signal), **TTA** (do signal ao under_review), **TTI** (do under_review ao arquivo), **TTR** (do signal ao arquivo). Os marcos são T0 (log), T1 (signal), T2 (under_review) e T3 (archived)."
                    },
                    {
                        "type": "text",
                        "value": "## 1. Os quatro tempos oficiais\n\nO produto emite quatro métricas de distribuição por signal:\n\n- **Time to Detect (TTD)**: entre o log que casou com a regra e a geração do signal.\n- **Time to Acknowledge (TTA)**: entre o signal existir e a investigação começar.\n- **Time to Investigate (TTI)**: entre a investigação começar e o signal ser arquivado.\n- **Time to Resolve (TTR)**: do primeiro aviso da detecção até o arquivamento.\n\nMTTD e MTTR, os números que a gestão acompanha, são as médias desses tempos no período."
                    },
                    {
                        "type": "table",
                        "value": "[[\"Métrica\",\"Nome\",\"Cálculo\"],[\"time_to_detect\",\"TTD\",\"T1 - T0\"],[\"time_to_acknowledge\",\"TTA\",\"T2 - T1\"],[\"time_to_investigate\",\"TTI\",\"T3 - T2\"],[\"time_to_resolve\",\"TTR\",\"T3 - T1\"]]"
                    },
                    {
                        "type": "code",
                        "value": "```text\ndatadog.security.siem_signal.time_to_detect\ndatadog.security.siem_signal.time_to_acknowledge\ndatadog.security.siem_signal.time_to_investigate\ndatadog.security.siem_signal.time_to_resolve\n```"
                    },
                    {
                        "type": "text",
                        "value": "## 2. Os marcos por trás dos cálculos\n\nOs cálculos usam quatro timestamps:\n\n1. **T0**: o log que dispara o signal.\n2. **T1**: o signal é gerado.\n3. **T2**: o estado muda pra `under_review`.\n4. **T3**: o signal é arquivado.\n\nDetalhe fino de prova: TTA para no under_review; TTI começa dali; TTR cobre do signal ao arquivo inteiro, somando fila e investigação."
                    },
                    {
                        "type": "text",
                        "value": "## 3. Onde as métricas aparecem\n\nSem configurar nada, elas aparecem no dashboard out-of-the-box do Cloud SIEM e no relatório semanal (weekly digest). Além disso são métricas como qualquer outra da plataforma: filtráveis por tags (time, fonte, ambiente), visualizáveis em dashboards custom e monitoráveis com monitors que alertam quando o tempo estoura. O Metrics Catalog mostra onde cada uma está em uso e quem a consome."
                    },
                    {
                        "type": "text",
                        "value": "## 4. Volume, gravidade e a regra que mais dispara\n\nTempo não é a única dimensão de gestão. No Signals Explorer, as visualizações respondem as perguntas de volume:\n\n- **Rules List**: volume e tendência por detection rule, pra achar a regra que mais dispara.\n- **Timeseries**: tendência de signals ao longo do tempo.\n- **Top List**: signals com mais ocorrências.\n- **Table**: agrupamento por tag (fonte, tática do MITRE ATT&CK).\n- **Pie Chart**: peso relativo de cada regra no total.\n\nA regra que mais dispara é a candidata número um a tuning ou suppression: é onde o ruído mora e onde o tempo do time se queima."
                    },
                    {
                        "type": "quote",
                        "value": "Pegadinha: TTD mede pipeline e regra, não o analista; TTA mede a fila esperando gente. Melhorar TTD é mexer em ingestão e regra; melhorar TTA é fila, plantão e automação de triage."
                    },
                    {
                        "type": "text",
                        "value": "## 5. Resumo da aula\n\n- Quatro tempos: TTD, TTA, TTI e TTR, calculados sobre os marcos T0 a T3.\n- Prontos no dashboard out-of-the-box e no weekly digest; viram dashboards custom e monitors.\n- Rules List e Top List revelam a regra que mais dispara.\n- Métricas sustentam gestão e melhoria contínua: onde atuar e se o time está melhorando."
                    }
                ],
                "questions": [
                    {
                        "statement": "O que mede a métrica Time to Detect (TTD) do Cloud SIEM?",
                        "difficulty": "facil",
                        "explanation": "Resolução: TTD é T1 menos T0, do log que casou com a regra até o signal ser gerado. Do signal ao arquivo é TTR, e da notificação ao início da investigação é TTA.",
                        "options": [
                            {
                                "text": "Do log que casou com a regra até o signal",
                                "isCorrect": true
                            },
                            {
                                "text": "Do signal até o arquivamento pelo analista",
                                "isCorrect": false
                            },
                            {
                                "text": "Do início da análise até o arquivamento",
                                "isCorrect": false
                            },
                            {
                                "text": "Da notificação até o início da investigação",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Onde as métricas operacionais de segurança aparecem sem nenhuma configuração?",
                        "difficulty": "facil",
                        "explanation": "Resolução: as métricas operacionais já vêm no dashboard out-of-the-box do Cloud SIEM e no weekly digest. Sem configurar nada, o time já tem o retrato dos quatro tempos.",
                        "options": [
                            {
                                "text": "No dashboard pronto e no digest semanal",
                                "isCorrect": true
                            },
                            {
                                "text": "No Metrics Catalog depois de ativar APM",
                                "isCorrect": false
                            },
                            {
                                "text": "No billing report da organização Datadog",
                                "isCorrect": false
                            },
                            {
                                "text": "No audit trail das contas AWS conectadas",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Como o Cloud SIEM calcula o Time to Acknowledge (TTA)?",
                        "difficulty": "medio",
                        "explanation": "Resolução: TTA é T2 menos T1: do signal gerado até o estado mudar pra under_review, ou seja, o tempo de fila esperando analista. T3-T1 é TTR e T3-T2 é TTI.",
                        "options": [
                            {
                                "text": "T2 menos T1: do signal ao under_review",
                                "isCorrect": true
                            },
                            {
                                "text": "T3 menos T1: do signal ao arquivamento",
                                "isCorrect": false
                            },
                            {
                                "text": "T1 menos T0: do log ao signal gerado",
                                "isCorrect": false
                            },
                            {
                                "text": "T3 menos T2: da análise ao arquivamento",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "A gestão quer saber qual detection rule mais dispara na fila. Qual visualização do Signals Explorer responde isso?",
                        "difficulty": "medio",
                        "explanation": "Resolução: a visualização Rules List agrupa os signals por detection rule e mostra volume e tendência, apontando a regra que mais dispara. Timeseries mostra evolução no tempo, não ranking por regra.",
                        "options": [
                            {
                                "text": "Rules List, agrupando signals por regra",
                                "isCorrect": true
                            },
                            {
                                "text": "Timeseries, mostrando a tendência temporal",
                                "isCorrect": false
                            },
                            {
                                "text": "Pie Chart do volume total de eventos",
                                "isCorrect": false
                            },
                            {
                                "text": "Table agrupada por severidade do signal",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Cenário: a diretoria quer saber quanto tempo o signal fica aberto, do nascimento até o arquivamento, somando o tempo de fila e o de investigação. Qual métrica reporta isso?",
                        "difficulty": "dificil",
                        "explanation": "Resolução: TTR (T3 menos T1) cobre do signal gerado até o arquivamento, somando fila e investigação. TTA para no under_review, TTI começa depois dele, e TTD nem envolve analista.",
                        "options": [
                            {
                                "text": "TTR: T3 menos T1, do signal ao arquivo",
                                "isCorrect": true
                            },
                            {
                                "text": "TTA: T2 menos T1, até o under_review",
                                "isCorrect": false
                            },
                            {
                                "text": "TTI: T3 menos T2, da análise ao arquivo",
                                "isCorrect": false
                            },
                            {
                                "text": "TTD: T1 menos T0, do log ao signal",
                                "isCorrect": false
                            }
                        ]
                    }
                ]
            },
            {
                "titulo": "Workflows e SOAR",
                "blocks": [
                    {
                        "type": "text",
                        "value": "# Workflows e SOAR\n\nSOAR (Security Orchestration, Automation and Response) é o sobrenome do domínio e o trabalho de automatizar a resposta. No Datadog, esse papel é do Workflow Automation: fluxos de ações que conectam a plataforma às ferramentas do time pra executar runbooks sem clique a clique."
                    },
                    {
                        "type": "quote",
                        "value": "A prova cobra os **triggers de segurança** (signal, schedule, manual, entre outros tipos do produto), as **ações típicas** (notificar, criar ticket, chamar API, isolar) e o critério de automatizar: **resposta repetida e bem entendida vai pro workflow; decisão de impacto alto fica com o humano**."
                    },
                    {
                        "type": "text",
                        "value": "## 1. O workflow como runbook executável\n\nUm **workflow** é uma sequência de ações no canvas: chamar HTTP, rodar JavaScript, usar ações de integrações (AWS, Slack, Jira, PagerDuty, Cloudflare e outras), com branches, decisões e operações de dados.\n\nOs **blueprints** são fluxos prontos pra segurança e remediação, cobrindo casos como resposta a login suspeito e comprometimento de conta, investigação e contenção em endpoints e enriquecimento com threat intelligence. O time parte do blueprint e ajusta pros próprios runbooks."
                    },
                    {
                        "type": "text",
                        "value": "## 2. Triggers: como um workflow começa\n\n- **Security signal**: o workflow dispara sozinho quando o signal nasce, direto ou via notification rule que roteia aquelas detecções.\n- **Schedule**: agenda recorrente, pra varreduras, relatórios e limpezas periódicas.\n- **Manual**: o analista clica em Run Workflow no painel do signal e escolhe o fluxo, preenchendo variáveis de entrada quando pedidas.\n\nDetalhes que a prova usa como distrator: o workflow precisa de um **security trigger** pra aparecer como executável no painel do signal, e workflow não publicado não roda de forma automática."
                    },
                    {
                        "type": "code",
                        "value": "```text\n# gatilho automático via notification rule:\n# o handle do workflow entra como destinatário\n@workflow-block-suspicious-ip\n\n# tags que fazem o workflow ser sugerido no signal:\nsource:cloudtrail\nruleId:abc-123-xyz\n```"
                    },
                    {
                        "type": "text",
                        "value": "## 3. Ações típicas de resposta\n\n- **Notificar**: mensagem no Slack ou ferramenta de paging com o contexto do signal.\n- **Criar ticket**: abrir case, issue de Jira ou incidente de ServiceNow.\n- **Chamar API**: ação HTTP genérica ou JavaScript pra integrar o que não tem ação pronta.\n- **Isolar e conter**: bloquear IP na borda, desabilitar usuário, encerrar recurso.\n- **Enriquecer**: consultar threat intelligence do IP antes de decidir.\n\nOs workflows sugeridos no painel do signal são escolhidos por similaridade de tags entre workflow e signal; tague o workflow com a fonte (`source:cloudtrail`) ou com o id da regra (`ruleId:abc-123-xyz`) pra direcionar a sugestão."
                    },
                    {
                        "type": "table",
                        "value": "[[\"Ação\",\"Exemplo concreto\",\"Fase do ciclo\"],[\"Notificar\",\"Slack pro plantonista com o signal\",\"detecção\"],[\"Criar ticket\",\"case populado com o contexto\",\"resposta\"],[\"Chamar API\",\"HTTP pro endpoint interno\",\"contenção\"],[\"Isolar\",\"bloquear IP ou desabilitar user\",\"contenção\"],[\"Enriquecer\",\"threat intel do IP duvidoso\",\"triage\"]]"
                    },
                    {
                        "type": "text",
                        "value": "## 4. Quando automatizar e quando não\n\nAutomatiza o que é **repetido e bem entendido**: runbook já validado em dezenas de execuções manuais, resultado previsível, ação reversível ou de baixo impacto. Exemplos: enriquecer IP, abrir ticket, avisar canal, bloquear IP de fonte confiável.\n\nNão automatiza (ou automatiza só até o ponto de decisão) o que tem **impacto alto e contexto variável**: desligar instância de produção, deletar recurso, revogar credencial de serviço crítica. Nesses casos o workflow prepara tudo e para esperando aprovação humana. Automatizar decisão mal entendida apenas acelera o erro."
                    },
                    {
                        "type": "quote",
                        "value": "Pegadinha: a alternativa que fala em automatizar toda a resposta de uma vez é distrator. A resposta oficial é seletiva: padroniza o repetitivo e preserva o humano onde o impacto pede julgamento."
                    },
                    {
                        "type": "text",
                        "value": "## 5. Resumo da aula\n\n- Workflow Automation é o braço SOAR do Datadog: ações orquestradas com branches e blueprints.\n- Triggers: security signal (automático), schedule e manual; security trigger é pré-requisito do painel do signal.\n- Ações típicas: notificar, criar ticket, chamar API, isolar, enriquecer.\n- Automatize o repetido e entendido; decisão de impacto alto fica com gente."
                    }
                ],
                "questions": [
                    {
                        "statement": "No Datadog, qual produto cumpre o papel de SOAR na resposta de segurança?",
                        "difficulty": "facil",
                        "explanation": "Resolução: o Workflow Automation é a peça de SOAR do Datadog: orquestra ações de resposta ponta a ponta. O Scanner de dados e as métricas são outros produtos, sem papel de orquestração de resposta.",
                        "options": [
                            {
                                "text": "Workflow Automation, orquestrando ações",
                                "isCorrect": true
                            },
                            {
                                "text": "Log Management, retendo os eventos",
                                "isCorrect": false
                            },
                            {
                                "text": "Sensitive Data Scanner, mascarando dados",
                                "isCorrect": false
                            },
                            {
                                "text": "Metrics Without Limits, cortando séries",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "O que é obrigatório pra que um workflow apareça como executável no painel de um security signal?",
                        "difficulty": "facil",
                        "explanation": "Resolução: só workflows com security trigger aparecem pra rodar no painel do signal. Agendamento e origem em blueprint são úteis, mas não são o pré-requisito dessa lista.",
                        "options": [
                            {
                                "text": "Ter um security trigger configurado",
                                "isCorrect": true
                            },
                            {
                                "text": "Estar agendado com cron de hora em hora",
                                "isCorrect": false
                            },
                            {
                                "text": "Usar apenas ações da integração AWS",
                                "isCorrect": false
                            },
                            {
                                "text": "Ter sido criado a partir de um blueprint",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Cenário: toda semana o time repete o mesmo runbook pro signal de brute force: olhar o IP, consultar threat intel e avisar o canal. Qual é a atitude alinhada ao SOAR?",
                        "difficulty": "medio",
                        "explanation": "Resolução: runbook repetido e bem entendido é o candidato clássico a workflow automático. Não é decisão de impacto alto nem falso positivo comprovado, e index novo não resolve trabalho repetido do time.",
                        "options": [
                            {
                                "text": "Automatizar com workflow: é repetido e entendido",
                                "isCorrect": true
                            },
                            {
                                "text": "Deixar manual sempre: decisão de impacto alto demais",
                                "isCorrect": false
                            },
                            {
                                "text": "Arquivar direto: brute force é falso positivo",
                                "isCorrect": false
                            },
                            {
                                "text": "Criar index novo pros logs de autenticação",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Como o Cloud SIEM escolhe os workflows sugeridos no painel de um signal?",
                        "difficulty": "medio",
                        "explanation": "Resolução: as sugestões são selecionadas pela similaridade de tags entre workflow e signal (fonte, serviço, id da regra). Ordem alfabética, contagem de execuções e data de criação não entram na seleção.",
                        "options": [
                            {
                                "text": "Pela similaridade de tags do workflow e do signal",
                                "isCorrect": true
                            },
                            {
                                "text": "Pela ordem alfabética dos fluxos publicados",
                                "isCorrect": false
                            },
                            {
                                "text": "Pelo número de execuções bem sucedidas",
                                "isCorrect": false
                            },
                            {
                                "text": "Pela data de criação, do mais novo pro mais velho",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Cenário: o time quer que todo signal de severidade alta de uma regra específica dispare um workflow automaticamente, sem esperar o analista. Qual é o caminho oficial?",
                        "difficulty": "dificil",
                        "explanation": "Resolução: o caminho automático é o workflow com security trigger disparado por uma notification rule que filtra a regra e a severidade. Execução manual, schedule e webhook chamado à mão não reagem ao signal sozinhos.",
                        "options": [
                            {
                                "text": "Security trigger adicionado a uma notification rule",
                                "isCorrect": true
                            },
                            {
                                "text": "Botão Run Workflow apertado pelo plantonista em turno",
                                "isCorrect": false
                            },
                            {
                                "text": "Schedule diário que varre toda a fila de signals",
                                "isCorrect": false
                            },
                            {
                                "text": "Webhook manual chamado pelo runbook do time",
                                "isCorrect": false
                            }
                        ]
                    }
                ]
            },
            {
                "titulo": "Case Management e colaboração",
                "blocks": [
                    {
                        "type": "text",
                        "value": "# Case Management e colaboração\n\nO signal alerta; o **case** registra. Esta aula cobre o Case Management do Datadog, o lugar onde a investigação vira histórico organizado com estados, dono e timeline. O produto também aparece nos menus como Work Management, e a API segue usando o termo case."
                    },
                    {
                        "type": "quote",
                        "value": "A prova cobra **estados** (open, in progress, closed), **atribuição**, **timeline**, e a relação **signal -> case -> resolução**, incluindo o motivo de fechamento que alimenta o tuning de regras."
                    },
                    {
                        "type": "text",
                        "value": "## 1. O case como registro do incidente\n\nUm case nasce num **projeto** com título, descrição e **assignee**: dono claro do começo ao fim. Casos de segurança (security cases) são criados a partir de signals e trazem o contexto junto. Propriedades principais:\n\n- **Status**: open por padrão, in progress durante a investigação, closed no fim; archived tira o case da busca.\n- **Priority**: de P1 (critical) a P5 (info).\n- **Activity timeline**: registra mudanças de status, assignee, prioridade, signals anexados e comentários.\n- **Atributos**: team, services, environments e outros, pra filtrar e organizar a fila."
                    },
                    {
                        "type": "table",
                        "value": "[[\"Propriedade\",\"Valores e uso\"],[\"Status\",\"open, in progress, closed, archived\"],[\"Priority\",\"P1 critical até P5 info\"],[\"Assignee\",\"dono do case durante a vida toda\"],[\"Timeline\",\"status, atribuições, signals, comentários\"],[\"Atributos\",\"team, services, environments e mais\"]]"
                    },
                    {
                        "type": "text",
                        "value": "## 2. De signal a case\n\nNo Signals Explorer, a coluna Cases cria um case novo ou anexa o signal a um case existente, um a um ou em bulk. No comportamento padrão, criar o case muda o estado do signal pra `under_review` e atribui o signal pra quem criou; os defaults são configuráveis.\n\nAo conectar signal e case, o Datadog mapeia a severidade do signal pra prioridade do case e o motivo de resolução do case pro motivo de arquivamento do signal. Também dá pra agrupar signals em cases automaticamente com estratégias de agrupamento, pra incidentes que estouram em dezenas de sinais iguais."
                    },
                    {
                        "type": "text",
                        "value": "## 3. Colaboração num só lugar\n\nA investigação de verdade junta gente e evidência: comentários na timeline, notebook investigativo anexado, graphs e logs do Datadog referenciados. Quando o caso escala, o **Declare Incident** promove o case a incidente formal; Jira e ServiceNow sincronizam pra quem vive no ITSM; approvals coletam assinatura antes da ação.\n\nO efeito prático: em vez de canal de Slack disperso com print de tela, o case é a fonte única da verdade do que foi feito, por quem e quando."
                    },
                    {
                        "type": "code",
                        "value": "```text\n# buscas úteis na fila de cases de um projeto\nstatus:open\npriority:(P1 OR P2)\nassignee:mim status:\"in progress\"\n\"kubernetes pods\"\n```"
                    },
                    {
                        "type": "quote",
                        "value": "Detalhe de prova: o case de segurança fecha com **motivo registrado** (teste, falso positivo e exceção pontual são exemplos). É esse motivo que conecta a resolução ao aprendizado."
                    },
                    {
                        "type": "text",
                        "value": "## 4. Resolução que alimenta o tuning\n\nO ciclo fecha assim: signal -> case -> investigação na timeline -> resolução com motivo -> post-mortem quando o impacto pede. Os motivos de fechamento e o post-mortem dizem o que fazer com a regra:\n\n- Falso positivo recorrente entra como **suppression** ou ajuste de query.\n- Caso limítrofe pede revisão de severidade ou de agrupamento.\n- Gap de detecção vira nova regra ou novo conteúdo pra caçar.\n\nAssim o Case Management deixa de ser burocracia e vira o sensor de melhoria contínua da operação."
                    },
                    {
                        "type": "text",
                        "value": "## 5. Resumo da aula\n\n- Case registra o incidente: projeto, status, prioridade, assignee, timeline.\n- Signal -> case muda o estado pra under_review e mapeia severidade pra prioridade.\n- Colaboração: timeline, notebook, Jira/ServiceNow, declare incident, approvals.\n- Motivo de fechamento e post-mortem alimentam suppressions e tuning de regras."
                    }
                ],
                "questions": [
                    {
                        "statement": "O que acontece com um signal quando o analista cria um case a partir dele, no comportamento padrão?",
                        "difficulty": "facil",
                        "explanation": "Resolução: no padrão, criar o case põe o signal em under_review e atribui pra quem criou, deixando o dono claro do registro. Arquivamento, mudança de severidade e time de compliance não são automáticos.",
                        "options": [
                            {
                                "text": "Vai pra under_review e o criador vira assignee",
                                "isCorrect": true
                            },
                            {
                                "text": "É arquivado com motivo de falso positivo",
                                "isCorrect": false
                            },
                            {
                                "text": "É atribuído pro time de compliance da conta",
                                "isCorrect": false
                            },
                            {
                                "text": "Muda a severidade pra critical automaticamente",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Quais são os estados padrão de um case no Case Management?",
                        "difficulty": "facil",
                        "explanation": "Resolução: o case anda por open, in progress e closed, com archived tirando da busca. Open, under_review e archived são estados de signal, não de case.",
                        "options": [
                            {
                                "text": "Open, in progress e closed",
                                "isCorrect": true
                            },
                            {
                                "text": "Open, under review e archived",
                                "isCorrect": false
                            },
                            {
                                "text": "New, doing e done no board kanban",
                                "isCorrect": false
                            },
                            {
                                "text": "Low, medium e high de gravidade",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Por que o case de segurança fecha com um motivo registrado?",
                        "difficulty": "medio",
                        "explanation": "Resolução: no case de segurança o motivo de fechamento fica registrado (teste, falso positivo e exceção pontual são exemplos) pra alimentar estatística e tuning de regras. Não é cobrança de workflow nem trava de edição.",
                        "options": [
                            {
                                "text": "Registrar se foi teste, falso positivo ou exceção",
                                "isCorrect": true
                            },
                            {
                                "text": "Pra cobrar a execução do workflow associado",
                                "isCorrect": false
                            },
                            {
                                "text": "Pra notificar o dono do recurso na conta AWS",
                                "isCorrect": false
                            },
                            {
                                "text": "Pra travar de vez a edição do case após o encerramento",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Cenário: três analistas investigam o mesmo incidente e trocam achados em canais separados. O que o Case Management oferece pra juntar essa colaboração?",
                        "difficulty": "medio",
                        "explanation": "Resolução: a activity timeline do case reúne status, atribuições, signals anexados e comentários do time num lugar só. Não existe chat nativo nem fórum, e exportação não colabora.",
                        "options": [
                            {
                                "text": "A activity timeline com status e comentários",
                                "isCorrect": true
                            },
                            {
                                "text": "Um chat próprio com bots de inteligência",
                                "isCorrect": false
                            },
                            {
                                "text": "A exportação automática pra planilha mensal",
                                "isCorrect": false
                            },
                            {
                                "text": "Um fórum anônimo de discussão por projeto",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Cenário: o case foi fechado como falso positivo e a regra segue disparando pro mesmo padrão benigno. Como o fechamento do case pode voltar pra operação?",
                        "difficulty": "dificil",
                        "explanation": "Resolução: fechado como falso positivo, o motivo vira insumo direto pra suppression e tuning da regra que seguiu disparando. O case não bloqueia nem substitui a regra sozinho.",
                        "options": [
                            {
                                "text": "O motivo alimenta suppressions e tuning da regra",
                                "isCorrect": true
                            },
                            {
                                "text": "O case arquivado bloqueia a regra de rodar",
                                "isCorrect": false
                            },
                            {
                                "text": "O post-mortem substitui a detection rule por completo",
                                "isCorrect": false
                            },
                            {
                                "text": "O assignee recebe a fila da regra pra sempre",
                                "isCorrect": false
                            }
                        ]
                    }
                ]
            }
        ]
    },
    {
        "titulo": "Módulo 6 - Content packs e conformidade",
        "aulas": [
            {
                "titulo": "O que são content packs",
                "blocks": [
                    {
                        "type": "text",
                        "value": "# O que são content packs\n\nQuarto domínio da prova: **Content Pack Implementation and Usage**. Esta aula apresenta o objeto central dele, o content pack: o que vem dentro, qual problema ele resolve e por que a Datadog empacota conteúdo de segurança por integração."
                    },
                    {
                        "type": "quote",
                        "value": "A prova cobra o conceito e o uso: **content pack é um pacote pronto de conteúdo de segurança pra uma integração**, reunindo componentes que trabalham juntos, como detection rules, dashboards e pipelines. O erro clássico é tratar pack como sinônimo de integração, de index ou de Agent."
                    },
                    {
                        "type": "text",
                        "value": "## 1. O problema que o pack resolve\n\nSem content pack, cobrir uma fonte nova é montar a cobertura peça por peça: habilitar a coleta dos logs, escrever o pipeline que faz o parse, criar as detection rules, montar o dashboard de acompanhamento. Cada peça anda sozinha, em telas diferentes, e nada garante que a regra consulte o atributo que o pipeline produziu.\n\nO pack muda o ponto de partida: em vez de começar do zero, você começa **coberto**, com componentes desenhados juntos pra mesma fonte. O trabalho do time passa de *escrever conteúdo* pra *validar e ajustar conteúdo*."
                    },
                    {
                        "type": "text",
                        "value": "## 2. O que vem dentro de um pack\n\nDependendo da integração, um content pack pode incluir:\n\n- **Detection rules**: regras out-of-the-box voltadas à fonte, dando cobertura de detecção ao ambiente.\n- **Dashboard interativo**: visão do estado dos logs e dos signals daquela integração.\n- **Investigator**: interface gráfica interativa pra investigar atividade suspeita de um usuário ou recurso.\n- **Workflow Automation**: automações prontas pra acelerar investigação e remediação.\n- **Configuration guide**: o guia de como ligar a ingestão da fonte.\n- **Pipelines OCSF**: processamento que normaliza os atributos no padrão aberto.\n\nRepare no desenho: o pack cobre o rio inteiro daquela fonte, da normalização do log ao dashboard do sinal."
                    },
                    {
                        "type": "table",
                        "value": "[[\"Componente do pack\",\"Papel na prática\"],[\"Detection rules\",\"cobertura de detecção da fonte\"],[\"Dashboard interativo\",\"estado dos logs e dos signals\"],[\"Investigator\",\"investigação por usuário ou recurso\"],[\"Workflow Automation\",\"ações prontas de resposta\"],[\"Configuration guide\",\"guia de ingestão da fonte\"],[\"Pipelines OCSF\",\"normalização dos atributos\"]]"
                    },
                    {
                        "type": "text",
                        "value": "## 3. Packs por categoria\n\nO catálogo agrupa os packs por tipo de fonte, espelhando as stacks das casas reais:\n\n- **Authentication**: Okta, Cisco Duo, 1Password, LastPass, Keycloak.\n- **Cloud Audit**: AWS CloudTrail, Azure Security, GCP Audit Logs, Kubernetes Audit Logs.\n- **Cloud Security**: Falco, Wiz, Orca Security.\n- **Endpoint**: CrowdStrike, SentinelOne, Windows Event Logs.\n- **Network**: Cisco ASA, Palo Alto Networks Firewall, Zeek.\n- **Web Security**: Apache, NGINX, Fastly.\n\nPra quem estuda pra prova de AWS, a âncora é o pack de **AWS CloudTrail**, da categoria Cloud Audit: detection rules, dashboard interativo, AWS Investigator, Workflow Automation, guia de configuração e pipelines OCSF num pacote só."
                    },
                    {
                        "type": "quote",
                        "value": "Pegadinha: nem todo pack traz todo componente. O pack da Cisco ASA, por exemplo, traz dashboard e guia de configuração, sem detection rules. A prova pode perguntar o que um pack *pode* incluir, não o que *sempre* inclui."
                    },
                    {
                        "type": "text",
                        "value": "## 4. A analogia da integração pronta\n\nUm content pack funciona como uma **integração pronta de segurança**: da mesma forma que uma integração de infraestrutura chega com dashboard e monitores sugeridos, o pack chega com o conteúdo de SIEM da fonte. Você não reescreve o que já existe; você ativa, conecta na ingestão certa e ajusta ao contexto da conta.\n\nÉ por isso que o domínio se chama *Implementation and Usage*: a habilidade avaliada é implantar e usar o conteúdo, não autorá-lo do zero."
                    },
                    {
                        "type": "text",
                        "value": "## 5. Resumo da aula\n\n- Content pack é pacote pronto de conteúdo de segurança pra uma integração.\n- Pode incluir regras, dashboard interativo, Investigator, Workflows, guia, pipelines OCSF e alertas de terceiros mapeados pra signals.\n- O catálogo agrupa por categoria: Authentication, Cloud Audit, Endpoint, Network e outras.\n- O pack resolve o problema de começar coberto em vez de montar peça por peça."
                    }
                ],
                "questions": [
                    {
                        "statement": "O que é um content pack no Cloud SIEM?",
                        "difficulty": "facil",
                        "explanation": "Resolução: o content pack é o pacote out-of-the-box de conteúdo de segurança por integração, reunindo regras, dashboards e outros componentes que trabalham juntos. Ele não é serviço gerenciado, nem camada de retenção, nem appliance.",
                        "options": [
                            {
                                "text": "Pacote pronto de conteúdo de segurança pra uma integração",
                                "isCorrect": true
                            },
                            {
                                "text": "Serviço de resposta a incidentes gerenciado pelos analistas do Datadog",
                                "isCorrect": false
                            },
                            {
                                "text": "Camada extra de retenção seletiva de logs por fonte no produto",
                                "isCorrect": false
                            },
                            {
                                "text": "Appliance virtual de correlação de eventos instalado na nuvem",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Qual item pode vir dentro de um content pack, segundo a documentação?",
                        "difficulty": "facil",
                        "explanation": "Resolução: as detection rules são componente clássico de pack, junto de dashboards, Investigator, Workflows, guia e pipelines. Index de logs, Agent dedicado e monitor de disponibilidade não são conteúdo de segurança de pack.",
                        "options": [
                            {
                                "text": "Detection rules prontas voltadas à fonte",
                                "isCorrect": true
                            },
                            {
                                "text": "Um index de logs exclusivo pra essa fonte",
                                "isCorrect": false
                            },
                            {
                                "text": "Um Agent dedicado instalado junto da fonte",
                                "isCorrect": false
                            },
                            {
                                "text": "Um monitor de disponibilidade do site público",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Segundo a documentação, o que o content pack de AWS CloudTrail inclui?",
                        "difficulty": "medio",
                        "explanation": "Resolução: o pack de AWS CloudTrail é dos mais completos: detection rules, dashboard interativo, AWS Investigator, Workflow Automation, guia de configuração e pipelines OCSF. As opções que cortam componentes descrevem packs menores, não este.",
                        "options": [
                            {
                                "text": "Regras, dashboard, Investigator, Workflows, guia e pipelines OCSF",
                                "isCorrect": true
                            },
                            {
                                "text": "Somente o dashboard interativo da integração e o guia de configuração",
                                "isCorrect": false
                            },
                            {
                                "text": "Somente pipelines de normalização OCSF, sem regras nem dashboard",
                                "isCorrect": false
                            },
                            {
                                "text": "Somente regras custom que o time da casa escreve do zero",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Qual problema o content pack resolve pra um time que acabou de ligar uma fonte nova de logs?",
                        "difficulty": "medio",
                        "explanation": "Resolução: o pack entrega cobertura pronta e integrada, e o time passa a validar e ajustar em vez de autorar cada peça. Ele não cria logs, não reduz a ingestão e não substitui a normalização padrão da plataforma.",
                        "options": [
                            {
                                "text": "Começar coberto, sem montar a cobertura peça por peça",
                                "isCorrect": true
                            },
                            {
                                "text": "Reduzir o volume de logs ingeridos da fonte nova",
                                "isCorrect": false
                            },
                            {
                                "text": "Dispensar a coleta, criando os logs por conta própria",
                                "isCorrect": false
                            },
                            {
                                "text": "Substituir a normalização OCSF por parse local da casa",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Cenário: o catálogo mostra o pack da Cisco ASA e o pack do AWS CloudTrail lado a lado. O que a documentação permite afirmar sobre a composição deles?",
                        "difficulty": "dificil",
                        "explanation": "Resolução: a composição varia por integração: o pack de Cisco ASA traz dashboard e guia, sem detection rules, enquanto o de CloudTrail é completo. Nenhuma regra obriga regras em todo pack, e pipelines OCSF aparecem em packs de várias categorias.",
                        "options": [
                            {
                                "text": "Pack varia por integração: um traz só dashboard e guia",
                                "isCorrect": true
                            },
                            {
                                "text": "Todo pack traz obrigatoriamente regras, dashboard e Workflows",
                                "isCorrect": false
                            },
                            {
                                "text": "Packs sem detection rules não podem ser ativados na prática",
                                "isCorrect": false
                            },
                            {
                                "text": "Só packs de Cloud Audit podem incluir pipelines OCSF",
                                "isCorrect": false
                            }
                        ]
                    }
                ]
            },
            {
                "titulo": "Descoberta e ativação",
                "blocks": [
                    {
                        "type": "text",
                        "value": "# Descoberta e ativação\n\nPrimeiro recorte do domínio Content Pack Implementation and Usage: **discovery and activation**. Esta aula percorre o caminho de achar o pack certo no catálogo e colocá-lo pra trabalhar na organização."
                    },
                    {
                        "type": "quote",
                        "value": "A prova cobra o fluxo: **descobrir no catálogo, escolher pela fonte e stack da casa, ativar**. Ativar pack é rápido; o que exige trabalho é garantir que os logs daquela fonte estejam chegando e indexados no Datadog."
                    },
                    {
                        "type": "text",
                        "value": "## 1. O catálogo de content packs\n\nOs packs vivem num catálogo dentro da área de Security do Datadog. Cada pack traz a descrição da integração e a lista do que inclui: regras, dashboard, Investigator, Workflows, guia de configuração, pipelines.\n\nA navegação por **categoria** encurta a busca: quem cuida de identidade vai direto em Authentication; quem cuida da conta AWS vai em Cloud Audit; quem cuida de firewall vai em Network. O catálogo é o mapa do conteúdo pronto disponível pra sua stack."
                    },
                    {
                        "type": "code",
                        "value": "```text\nCasa com AWS, Okta e GitHub\n  conta AWS   -> Cloud Audit            -> pack AWS CloudTrail\n  identidade  -> Authentication          -> pack Okta\n  codigo      -> Cloud Developer Tools   -> pack GitHub\n```"
                    },
                    {
                        "type": "text",
                        "value": "## 2. Escolhendo pela fonte da casa\n\nO critério de escolha é o **inventário de fontes**: quais sistemas da casa geram logs de segurança que valem monitorar. Provedor de nuvem (AWS, Azure, GCP), provedor de identidade (Okta, Cisco Duo), ferramenta de desenvolvedor (GitHub, GitLab), endpoint, firewall, proxy. Pra cada fonte relevante existe um pack candidato no catálogo.\n\nO inverso também vale: casa que não tem a fonte não ganha nada ativando o pack. Pack de Okta numa organização sem Okta é conteúdo parado, consultando logs que nunca chegam."
                    },
                    {
                        "type": "table",
                        "value": "[[\"Fonte da casa\",\"Categoria do pack\",\"Exemplo de pack\"],[\"Conta AWS\",\"Cloud Audit\",\"AWS CloudTrail\"],[\"Login e MFA\",\"Authentication\",\"Cisco Duo\"],[\"Repositório de código\",\"Cloud Developer Tools\",\"GitHub\"],[\"Firewall perimetral\",\"Network\",\"Palo Alto Networks Firewall\"]]"
                    },
                    {
                        "type": "text",
                        "value": "## 3. O que ativar num pack\n\nAntes de ativar, revise a lista de componentes do pack: ela mostra exatamente o que passa a existir na organização. A ativação instala esse conteúdo: as regras do pack entram no catálogo de detection rules, os dashboards entram na lista de dashboards, os workflows ficam disponíveis, os pipelines se aplicam aos logs da fonte.\n\nA revisão prévia evita surpresa: você sabe qual regra e qual dashboard vão nascer antes de confirmar a ativação, e documenta a decisão pra o time."
                    },
                    {
                        "type": "text",
                        "value": "## 4. O que o pack passa a fazer\n\nCom o pack ativo e os logs da fonte fluindo:\n\n1. As **regras do pack** avaliam os logs indexados da fonte e geram **signals** quando o padrão casa.\n2. O **dashboard do pack** popula com o estado dos logs e dos sinais da integração.\n3. O **Investigator**, quando incluído, permite investigar a atividade de um usuário ou recurso.\n4. Os **workflows** do pack ficam prontos pra automatizar passos da investigação e da resposta.\n\nNada disso substitui a coleta: o pack é consumidor dos logs que a integração traz."
                    },
                    {
                        "type": "quote",
                        "value": "Armadilha de prova: ativar um pack NÃO configura a ingestão. A coleta do CloudTrail continua sendo tarefa da integração AWS (trail, encaminhamento ou Firehose); o pack assume que os logs chegam."
                    },
                    {
                        "type": "text",
                        "value": "## 5. Resumo da aula\n\n- Descoberta: catálogo de packs dentro de Security, navegável por categoria.\n- Escolha: pelo inventário de fontes e pela stack da casa (nuvem, identidade, código, rede).\n- Ativação instala regras, dashboards, workflows e pipelines na organização.\n- Pack ativo não cria coleta: a ingestão continua por conta da integração."
                    }
                ],
                "questions": [
                    {
                        "statement": "Onde o time descobre os content packs disponíveis?",
                        "difficulty": "facil",
                        "explanation": "Resolução: a descoberta acontece no catálogo de content packs dentro da área de Security do Datadog. Não existe marketplace de appliances, e o console da AWS e repositórios de comunidade não são a fonte oficial desse conteúdo.",
                        "options": [
                            {
                                "text": "No catálogo de content packs dentro do Security",
                                "isCorrect": true
                            },
                            {
                                "text": "No marketplace de appliances do Datadog Cloud",
                                "isCorrect": false
                            },
                            {
                                "text": "No console da AWS, junto dos serviços de segurança",
                                "isCorrect": false
                            },
                            {
                                "text": "No repositório público de plugins mantido pela comunidade",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Qual é o critério natural pra escolher qual content pack ativar?",
                        "difficulty": "facil",
                        "explanation": "Resolução: o critério é o inventário de fontes da casa: a stack de nuvem, identidade, código e rede que realmente gera logs de segurança. Tamanho do pack e ordem do catálogo não são critério de cobertura.",
                        "options": [
                            {
                                "text": "A fonte e a stack que a casa realmente usa",
                                "isCorrect": true
                            },
                            {
                                "text": "O número de detection rules que o pack instala",
                                "isCorrect": false
                            },
                            {
                                "text": "A posição do pack na listagem do catálogo",
                                "isCorrect": false
                            },
                            {
                                "text": "A categoria com mais packs disponíveis no momento",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "O que acontece com as detection rules de um pack quando ele é ativado?",
                        "difficulty": "medio",
                        "explanation": "Resolução: as regras do pack entram no catálogo de detection rules e passam a avaliar os logs indexados da fonte, gerando signals. Elas não ficam em console apartado, não substituem regras custom e não precisam ser reescritas.",
                        "options": [
                            {
                                "text": "Passam a avaliar os logs indexados da fonte do pack",
                                "isCorrect": true
                            },
                            {
                                "text": "Ficam num catálogo separado do resto das detection rules",
                                "isCorrect": false
                            },
                            {
                                "text": "Substituem as regras custom do time na mesma fonte",
                                "isCorrect": false
                            },
                            {
                                "text": "Só funcionam depois de reescritas pela casa em YAML",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Uma casa usa AWS, Okta e GitHub como fontes de segurança. Quais categorias de content pack cobrem essas três fontes no catálogo?",
                        "difficulty": "medio",
                        "explanation": "Resolução: AWS CloudTrail mora em Cloud Audit, Okta em Authentication e GitHub em Cloud Developer Tools. Network, Endpoint, Web Security e Collaboration correspondem a outras fontes que a casa não citou.",
                        "options": [
                            {
                                "text": "Cloud Audit, Authentication e Cloud Developer Tools",
                                "isCorrect": true
                            },
                            {
                                "text": "Network, Web Security e Email Security do catálogo",
                                "isCorrect": false
                            },
                            {
                                "text": "Endpoint, Collaboration e Cloud Security do catálogo",
                                "isCorrect": false
                            },
                            {
                                "text": "Cloud Security, Network e Endpoint do catálogo",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Cenário: o analista ativou o pack de AWS CloudTrail numa organização onde a coleta do CloudTrail ainda não foi configurada. Qual é o resultado esperado nos dias seguintes?",
                        "difficulty": "dificil",
                        "explanation": "Resolução: o pack não cria coleta; sem logs do CloudTrail chegando e indexados, as regras não têm o que avaliar e o dashboard não popula. O pack fica ativo, porém mudo até a ingestão ser ligada pela integração AWS.",
                        "options": [
                            {
                                "text": "Pack ativo e mudo: sem logs indexados, nada dispara",
                                "isCorrect": true
                            },
                            {
                                "text": "O pack abre o trail na conta AWS e começa a coletar sozinho",
                                "isCorrect": false
                            },
                            {
                                "text": "As regras do pack disparam em cima de logs de outras fontes",
                                "isCorrect": false
                            },
                            {
                                "text": "O dashboard do pack popula com sinais genéricos do SIEM",
                                "isCorrect": false
                            }
                        ]
                    }
                ]
            },
            {
                "titulo": "Configuração e uso operacional",
                "blocks": [
                    {
                        "type": "text",
                        "value": "# Configuração e uso operacional\n\nSegundo recorte do domínio: **configuration and setup** seguido do **operational use of components**. O pack foi ativado; agora ele precisa ser ajustado à conta e entrar na rotina do time."
                    },
                    {
                        "type": "quote",
                        "value": "A prova amarra causa e efeito: **regras do pack aparecem no catálogo de detection rules; dashboards do pack aparecem na lista de dashboards**. E a dependência que rege tudo: sem ingestão indexada da fonte, o pack não produz efeito."
                    },
                    {
                        "type": "text",
                        "value": "## 1. Ajustando o pack à conta\n\nO ajuste começa fora do pack: na **ingestão**. O guia de configuração que acompanha o pack descreve como ligar a coleta da fonte; no caso AWS, o caminho conhecido da trilha: integração AWS, encaminhamento ou Amazon Data Firehose com o destino Datadog.\n\nDepois da coleta, confirme que os logs da fonte ficam num **index** pesquisável e que o **pipeline do pack** está aplicado, normalizando os atributos no padrão esperado pelas regras. A regra do pack consulta atributo padronizado; log cru, sem parse, não casa com a query."
                    },
                    {
                        "type": "code",
                        "value": "```text\nChecklist de configuracao do pack\n1. fonte gerando eventos na conta de origem\n2. coleta entregando os logs no Datadog\n3. filtro do index retendo os logs de seguranca\n4. pipeline do pack normalizando os atributos\n5. componentes do pack ativos na organizacao\n```"
                    },
                    {
                        "type": "text",
                        "value": "## 2. As regras do pack no dia a dia\n\nAtivado o pack, suas detection rules passam a morar no **catálogo de regras**, junto das outras out-of-the-box e das custom da casa. É lá que o time filtra, confere quais estão ativas e faz o tuning de falso positivo, como faz com qualquer regra.\n\nNa prática operacional, o pack não cria um mundo apartado: o analista de plantão usa o mesmo catálogo de regras, o mesmo signal explorer e o mesmo fluxo de triage de sempre."
                    },
                    {
                        "type": "table",
                        "value": "[[\"Componente\",\"Onde aparece\",\"Uso cotidiano\"],[\"Detection rules\",\"catálogo de regras\",\"filtro, tuning, ativação\"],[\"Dashboards\",\"lista de dashboards\",\"visão da fonte e dos sinais\"],[\"Workflows\",\"Workflow Automation\",\"automação da resposta\"],[\"Pipelines\",\"processamento de logs\",\"normalização da fonte\"]]"
                    },
                    {
                        "type": "text",
                        "value": "## 3. Os dashboards do pack na rotina\n\nO dashboard do pack entra na **lista de dashboards** da organização e vira candidato a página inicial do time: mostra o estado dos logs e dos signals da integração. Em auditoria, é dele que sai o retrato de como o ambiente estava no período. Em operação, é o ponto de partida quando algo naquela fonte parece estranho.\n\nDashboards de pack também servem de base pra derivações: clone, ajuste as queries ao contexto da casa e publique a versão própria, sem modificar o original."
                    },
                    {
                        "type": "text",
                        "value": "## 4. A dependência ingestão -> pack funcional\n\nA equação que a prova repete de várias formas: **ingestão indexada gera detecção**. O pack é um consumidor refinado dos logs: se o log não chega, cai fora do index ou chega sem o atributo normalizado, o componente correspondente silencia.\n\nPor isso a configuração de um pack se mede pelo resultado: regra disparando quando há atividade, dashboard populando, sinal nascendo e chegando na fila de triage."
                    },
                    {
                        "type": "quote",
                        "value": "Pergunta clássica: \"ativei o pack e nada apareceu\". A resposta quase sempre está na ingestão: o log está sendo entregue? está num index? está normalizado? O pack em si raramente é o culpado."
                    },
                    {
                        "type": "text",
                        "value": "## 5. Resumo da aula\n\n- Ajustar o pack à conta é garantir coleta, index e pipeline da fonte.\n- Regras do pack vivem no catálogo de regras; dashboards, na lista de dashboards.\n- O uso operacional é o de qualquer conteúdo: filtrar, tunar, triar.\n- Sem ingestão indexada, nenhum componente do pack produz efeito."
                    }
                ],
                "questions": [
                    {
                        "statement": "Depois de ativar um content pack, onde as detection rules dele aparecem pra uso do time?",
                        "difficulty": "facil",
                        "explanation": "Resolução: as regras do pack entram no catálogo de detection rules da organização, junto das demais regras. Não existe console exclusivo do pack, e index e dashboard não são lugares de gerenciar regras.",
                        "options": [
                            {
                                "text": "No catálogo de detection rules da organização",
                                "isCorrect": true
                            },
                            {
                                "text": "Num console exclusivo do próprio content pack",
                                "isCorrect": false
                            },
                            {
                                "text": "Apenas dentro do dashboard do pack instalado",
                                "isCorrect": false
                            },
                            {
                                "text": "No gerenciador de indexes de logs do Datadog",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "O que um content pack precisa, além da ativação, pra produzir efeito na organização?",
                        "difficulty": "facil",
                        "explanation": "Resolução: o pack consome logs: precisa que os logs da fonte estejam chegando e retidos num index pesquisável. Agent dedicado e regras custom não são pré-requisito do funcionamento dele.",
                        "options": [
                            {
                                "text": "Os logs da fonte chegando e retidos num index",
                                "isCorrect": true
                            },
                            {
                                "text": "Um Agent dedicado rodando junto da fonte",
                                "isCorrect": false
                            },
                            {
                                "text": "Regras custom escritas pelo time de segurança",
                                "isCorrect": false
                            },
                            {
                                "text": "Permissão de administrador da conta AWS",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "O dashboard do pack popula normalmente, mas uma detection rule específica do pack nunca gera sinal. Onde investigar primeiro?",
                        "difficulty": "medio",
                        "explanation": "Resolução: o dashboard consulta o log bruto da fonte, enquanto a regra depende do atributo normalizado e do index certo; logo, o primeiro alvo é o atributo que a regra consulta após o pipeline. Workflows e versão de Agent não explicam o contraste.",
                        "options": [
                            {
                                "text": "No atributo que a regra consulta, após o pipeline",
                                "isCorrect": true
                            },
                            {
                                "text": "No tema visual escolhido pro dashboard do pack",
                                "isCorrect": false
                            },
                            {
                                "text": "No número de workflows instalados pelo pack",
                                "isCorrect": false
                            },
                            {
                                "text": "Na versão do Agent de infraestrutura instalada nos hosts",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "O que significa, na prática, configurar um content pack pra a conta?",
                        "difficulty": "medio",
                        "explanation": "Resolução: configurar o pack é garantir a base que ele consome: coleta da fonte, index certo e pipeline aplicado. Reescrever regras, duplicar dashboards por conta ou trocar OCSF por parse manual são caminhos que o pack não pede.",
                        "options": [
                            {
                                "text": "Garantir coleta, index e pipeline certos pra fonte",
                                "isCorrect": true
                            },
                            {
                                "text": "Reescrever todas as regras do pack em código próprio",
                                "isCorrect": false
                            },
                            {
                                "text": "Duplicar o dashboard do pack pra cada conta AWS",
                                "isCorrect": false
                            },
                            {
                                "text": "Trocar os pipelines OCSF por parse manual da casa",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Cenário: numa reorganização de indexes, os logs do CloudTrail passaram a cair num index cujo filtro os exclui. O pack do CloudTrail estava ativo e saudável antes da mudança. Qual é o conserto?",
                        "difficulty": "dificil",
                        "explanation": "Resolução: a regra consulta o que está indexado; excluído do index, o log some da detecção mesmo continuando a chegar. O conserto é o filtro de inclusão do index, e não reinstalar o pack nem criar regras apontando pro erro.",
                        "options": [
                            {
                                "text": "Corrigir o filtro do index pra reter os logs de segurança",
                                "isCorrect": true
                            },
                            {
                                "text": "Reinstalar o pack do CloudTrail na organização",
                                "isCorrect": false
                            },
                            {
                                "text": "Criar regras custom que apontem para o index errado da casa",
                                "isCorrect": false
                            },
                            {
                                "text": "Aumentar o intervalo de avaliação das regras do pack",
                                "isCorrect": false
                            }
                        ]
                    }
                ]
            },
            {
                "titulo": "Saúde e troubleshooting de packs",
                "blocks": [
                    {
                        "type": "text",
                        "value": "# Saúde e troubleshooting de packs\n\nÚltimo recorte do domínio de packs: **health monitoring and troubleshooting**. Pack não é liga e esquece; ele precisa de vigilância contínua pra seguir produzindo detecção."
                    },
                    {
                        "type": "quote",
                        "value": "A regra de ouro do diagnóstico: **pack mudo quase sempre é problema de ingestão, não de regra**. O roteiro segue o rio: o log chega? está indexado? está normalizado? a regra está ativa?"
                    },
                    {
                        "type": "text",
                        "value": "## 1. O que é um pack saudável\n\nSaúde de pack se observa pelos efeitos, componente a componente:\n\n- **Regras ativas disparando** quando existe atividade suspeita na fonte, e em silêncio quando não existe.\n- **Dashboards populando**: widgets com dados recentes da fonte, não vazios nem congelados no dia da ativação.\n- **Signals nascendo** e chegando à fila de triage com os atributos esperados.\n\nMonitorar saúde é checar esses efeitos com regularidade, e não abrir o pack só quando algo queima."
                    },
                    {
                        "type": "text",
                        "value": "## 2. Sintoma 1: o log não chega\n\nO caso mais comum: a fonte parou de emitir ou a coleta quebrou. No mundo AWS: trail desligado ou entregando fora do combinado, forwarder parado, entrega do Firehose falhando. A checagem começa simples, no Log Explorer: a query pela fonte retorna algo recente?"
                    },
                    {
                        "type": "code",
                        "value": "```text\nRoteiro de diagnostico do pack mudo\n1. o log chega?\n   source:aws.cloudtrail        (janela recente)\n2. o log ficou indexado?\n   abrir o log e conferir o index no painel lateral\n3. o atributo esta normalizado?\n   conferir no documento o atributo que a regra consulta\n4. a regra esta ativa?\n   catalogo de detection rules -> filtrar pela regra do pack\n```"
                    },
                    {
                        "type": "text",
                        "value": "## 3. Sintoma 2: o log cai fora do index\n\nO log chega no Datadog, mas o filtro do index não o retém: ele é processado e descartado, ou cai num index de retenção curta demais. A regra, que consulta o que está indexado, não o vê. O painel lateral do log mostra o index de destino; a correção mora no filtro do index, não no pack."
                    },
                    {
                        "type": "text",
                        "value": "## 4. Sintoma 3: o atributo não normalizado\n\nA variação mais sutil: o log chega e fica indexado, mas o pipeline do pack não aplicou o parse esperado. O documento existe, porém o atributo que a regra consulta não está lá com o nome padronizado.\n\nO sintoma típico entrega o diagnóstico: o **dashboard do pack popula** (consulta o log bruto), enquanto **regras específicas silenciam** (dependem do atributo normalizado). A correção está no processamento da fonte, geralmente no pipeline do próprio pack."
                    },
                    {
                        "type": "table",
                        "value": "[[\"Sintoma\",\"Causa típica\",\"Onde corrigir\"],[\"Log não aparece\",\"coleta ou trail quebrado\",\"integração na conta AWS\"],[\"Log some do index\",\"filtro retendo fora do index certo\",\"configuração do index\"],[\"Regra muda com dashboard vivo\",\"atributo sem normalização\",\"pipeline do pack\"],[\"Nada desde a ativação\",\"fonte sem ingestão ligada\",\"guia de configuração do pack\"]]"
                    },
                    {
                        "type": "quote",
                        "value": "Pegadinha recorrente: dashboard do pack cheio e regra do pack muda apontam pra diagnósticos diferentes. O dashboard acompanha o log; a regra depende do index certo e do atributo normalizado."
                    },
                    {
                        "type": "text",
                        "value": "## 5. Resumo da aula\n\n- Pack saudável: regras disparando, dashboards populando, signals chegando à triage.\n- Trio de sintomas clássicos: log não chega, cai fora do index, atributo não normalizado.\n- O roteiro segue o rio: chegada, indexação, normalização, regra ativa.\n- A correção quase sempre mora na ingestão, não no conteúdo do pack."
                    }
                ],
                "questions": [
                    {
                        "statement": "Qual é a aparência de um content pack saudável em operação?",
                        "difficulty": "facil",
                        "explanation": "Resolução: pack saudável produz efeitos: regras disparando quando há atividade e dashboards populando com os dados da fonte. Silêncio total desde a ativação e dashboard vazio são sintomas de problema, não de saúde.",
                        "options": [
                            {
                                "text": "Regras disparando e dashboards populando com a fonte",
                                "isCorrect": true
                            },
                            {
                                "text": "Nenhum sinal gerado desde o dia da ativação do pack",
                                "isCorrect": false
                            },
                            {
                                "text": "Dashboard do pack vazio até a próxima auditoria interna",
                                "isCorrect": false
                            },
                            {
                                "text": "Workflows do pack executando sozinhos a cada hora cheia",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "O dashboard de um pack ativado segue vazio semanas depois. Qual é a primeira suspeita?",
                        "difficulty": "facil",
                        "explanation": "Resolução: dashboard vazio significa que não há logs da fonte chegando indexados pra alimentar os widgets. Permissão de edição, reinstalação periódica e formato de log vêm depois dessa checagem básica.",
                        "options": [
                            {
                                "text": "Os logs da fonte não estão chegando indexados",
                                "isCorrect": true
                            },
                            {
                                "text": "O dashboard foi criado sem permissão de edição",
                                "isCorrect": false
                            },
                            {
                                "text": "O pack precisa ser reinstalado a cada semana",
                                "isCorrect": false
                            },
                            {
                                "text": "A fonte emite logs num formato não suportado",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "O dashboard do pack popula normalmente, mas uma regra dele nunca gera sinal. Qual é a causa mais provável?",
                        "difficulty": "medio",
                        "explanation": "Resolução: o contraste entrega a causa: o log existe (dashboard vivo), mas falta a ele o atributo normalizado que a regra consulta, geralmente por pipeline não aplicado. Workflows ausentes não impedem regra de disparar.",
                        "options": [
                            {
                                "text": "O atributo que a regra consulta não está normalizado",
                                "isCorrect": true
                            },
                            {
                                "text": "O dashboard consumiu a cota de queries do index",
                                "isCorrect": false
                            },
                            {
                                "text": "A fonte emite menos logs do que a regra exige",
                                "isCorrect": false
                            },
                            {
                                "text": "O pack foi ativado sem o componente de Workflows incluído",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Qual ordem descreve o roteiro de diagnóstico de um pack que ficou mudo?",
                        "difficulty": "medio",
                        "explanation": "Resolução: o roteiro acompanha o caminho do log: chegada, indexação, normalização e só então a regra ativa. Dashboards, workflows e post-mortem são passos posteriores ou paralelos, não a ordem de diagnóstico.",
                        "options": [
                            {
                                "text": "Chegada do log, index, normalização, regra ativa",
                                "isCorrect": true
                            },
                            {
                                "text": "Regra ativa, dashboard, workflows e notificação por email",
                                "isCorrect": false
                            },
                            {
                                "text": "Dashboard, política de retenção, archive e reidratação",
                                "isCorrect": false
                            },
                            {
                                "text": "Workflows, cases abertos, triage e post-mortem do caso",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Cenário: após uma reorganização de indexes, o pack de AWS CloudTrail parou de gerar sinais. O Log Explorer mostra os logs chegando e o painel lateral confirma que caíram num index de retenção curta, fora do planejado pra segurança. Qual é a correção?",
                        "difficulty": "dificil",
                        "explanation": "Resolução: o log existe e chega, mas ficou fora do index que a operação de segurança planejou; a correção é o filtro do index, trazendo os logs de segurança de volta. Reinstalar o pack ou criar regras pro index errado mascara a causa real.",
                        "options": [
                            {
                                "text": "Ajustar o filtro do index pra reter os logs de segurança",
                                "isCorrect": true
                            },
                            {
                                "text": "Reinstalar o pack do CloudTrail na organização inteira",
                                "isCorrect": false
                            },
                            {
                                "text": "Criar regras custom que apontem pro index errado da casa",
                                "isCorrect": false
                            },
                            {
                                "text": "Aumentar o intervalo de avaliação das regras do pack",
                                "isCorrect": false
                            }
                        ]
                    }
                ]
            },
            {
                "titulo": "Compliance e governança",
                "blocks": [
                    {
                        "type": "text",
                        "value": "# Compliance e governança\n\nAula que cobre o domínio **Compliance and Reporting** da prova: como a operação de SIEM que você montou sustenta auditoria, relatório de risco e governança. A prova não cobra regulamento específico, e sim o papel de cada peça na evidência de controle."
                    },
                    {
                        "type": "quote",
                        "value": "Fio condutor: **auditoria pede retenção dos logs de segurança, rastreio de acesso e evidência de detecção e resposta**. Dashboards e cases são de onde a evidência sai; papéis e permissões cuidam de quem vê o quê."
                    },
                    {
                        "type": "text",
                        "value": "## 1. O que uma auditoria pede do SIEM\n\nQuando chega a hora de provar controle, três perguntas se repetem:\n\n1. **O dado sobrevive?** Os logs de segurança precisam existir pelo tempo que a política da casa mandar (retenção).\n2. **Dá pra rastrear acesso?** Quem entrou, quem mudou configuração, quem consultou dado sensível.\n3. **Há evidência de detecção e resposta?** A ameaça foi detectada, triada e respondida, com registro do caminho.\n\nO SIEM que não responde às três vira um caro coletor de eventos na frente do auditor."
                    },
                    {
                        "type": "table",
                        "value": "[[\"Pedido da auditoria\",\"Onde o Datadog sustenta\"],[\"Retenção dos logs de segurança\",\"indexes e archives de logs\"],[\"Rastreio de acesso na nuvem\",\"logs de CloudTrail no SIEM\"],[\"Registro de atividade no Datadog\",\"Audit Trail do Datadog\"],[\"Evidência de detecção\",\"signals com timeline e gravidade\"],[\"Evidência de resposta\",\"cases e histórico de workflows\"]]"
                    },
                    {
                        "type": "text",
                        "value": "## 2. Retenção: index e archive\n\nA retenção pesquisável é definida no **index** que recebe cada log: o filtro de inclusão e exclusão decide o que fica, e o período do index decide por quanto tempo. Pra requisitos mais longos, os **archives** guardam os logs fora da plataforma e permitem trazê-los de volta quando a perícia pede.\n\nA decisão de prazo é da casa, alinhada à política dela; a ferramenta fornece os mecanismos. Logs de segurança costumam merecer index próprio, com filtro e retenção pensados pra a auditoria, separados do volume de aplicação."
                    },
                    {
                        "type": "text",
                        "value": "## 3. Rastreio de acesso dos dois lados\n\nO rastreio tem duas metades. Na nuvem, o **CloudTrail** registra quem chamou o quê na conta AWS, e esses logs alimentam o SIEM. Dentro do Datadog, o **Audit Trail** registra atividade de usuários e mudanças de configuração na própria plataforma; existe até content pack do Datadog Audit Trail, com regras e dashboard, descrito pela documentação como apoio a compliance e governance.\n\nO auditor pergunta \"quem mudou essa regra?\"; a resposta sai do Audit Trail, não da memória do analista."
                    },
                    {
                        "type": "text",
                        "value": "## 4. Evidência de detecção e resposta\n\nA história completa de um incidente se compõe de: o **signal** com gravidade, atributos e timeline; o **case** com a investigação, os comentários e o desfecho; os **dashboards** com o contexto do período.\n\nRelatórios de conformidade se apoiam nesse material: em vez de narrativa solta, existe rastro consultável do que foi detectado até o que foi resolvido, com dono, estado e timestamps."
                    },
                    {
                        "type": "text",
                        "value": "## 5. Governança de acessos e papéis\n\nQuem pode ver signals, editar regras e modificar indexes não pode ser decisão informal. O Datadog trabalha com **papéis e permissões** (RBAC): o time de segurança recebe o que a função exige, o analista júnior lê dashboards sem editar detecção, e mudanças relevantes ficam registradas no Audit Trail. Menor privilégio aplicado ao próprio SIEM.\n\nGovernança madura inclui revisar periodicamente: papéis vigentes, regras ativas, retenção definida e quem acessou o quê."
                    },
                    {
                        "type": "quote",
                        "value": "O domínio Compliance and Reporting não cobra regulamento específico. O que cai é o mecanismo: retenção no index, rastreio no Audit Trail, evidência em signals e cases, controle em papéis e permissões."
                    },
                    {
                        "type": "text",
                        "value": "## 6. Resumo da aula\n\n- Auditoria pede retenção, rastreio de acesso e evidência de detecção e resposta.\n- Retenção se planeja nos indexes e, pra prazos longos, nos archives.\n- CloudTrail rastreia a nuvem; o Audit Trail registra a atividade dentro do Datadog.\n- Evidência mora em signals, cases e dashboards; acesso se governa com papéis."
                    }
                ],
                "questions": [
                    {
                        "statement": "Quais três itens uma auditoria tipicamente pede a uma operação de SIEM?",
                        "difficulty": "facil",
                        "explanation": "Resolução: a auditoria cobra retenção dos logs de segurança, rastreio de acesso e evidência de detecção e resposta. Contratos, custos e escalas de time são gestão, não o tripé de evidência de segurança.",
                        "options": [
                            {
                                "text": "Retenção dos logs, rastreio de acesso e evidência de resposta",
                                "isCorrect": true
                            },
                            {
                                "text": "Preço da plataforma, headcount do time e prazo de contrato",
                                "isCorrect": false
                            },
                            {
                                "text": "Sazonalidade dos alertas, turnover do time e custo por host",
                                "isCorrect": false
                            },
                            {
                                "text": "Nome do auditor externo, escopo da visita e lista de entrevistados",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "O Audit Trail do Datadog registra o quê?",
                        "difficulty": "facil",
                        "explanation": "Resolução: o Audit Trail registra atividade de usuários e mudanças de configuração dentro do próprio Datadog, dando rastreio de governança na plataforma. Tráfego de rede e chamadas de API da AWS vêm de outras fontes, como CloudTrail e flow logs.",
                        "options": [
                            {
                                "text": "Atividade de usuários e mudanças de configuração na plataforma",
                                "isCorrect": true
                            },
                            {
                                "text": "O tráfego de rede observado entre as contas da nuvem da casa",
                                "isCorrect": false
                            },
                            {
                                "text": "As chamadas de API executadas na conta AWS da empresa cliente",
                                "isCorrect": false
                            },
                            {
                                "text": "Os logs de aplicação ingeridos por cada Agent do parque de hosts",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Onde se define por quanto tempo um log de segurança fica pesquisável na plataforma?",
                        "difficulty": "medio",
                        "explanation": "Resolução: o período pesquisável é propriedade do index que retém o log, com filtro e prazo próprios. Regra, dashboard e pipeline consomem o log, mas não definem sua retenção.",
                        "options": [
                            {
                                "text": "No index que retém o log, com seu período próprio",
                                "isCorrect": true
                            },
                            {
                                "text": "Na detection rule que primeiro detectou o evento",
                                "isCorrect": false
                            },
                            {
                                "text": "No dashboard escolhido pra acompanhar a fonte",
                                "isCorrect": false
                            },
                            {
                                "text": "No pipeline que normaliza o atributo do log da fonte",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "O auditor quer a narrativa completa de um incidente: detecção, triage e desfecho. De onde sai essa evidência no Datadog?",
                        "difficulty": "medio",
                        "explanation": "Resolução: a narrativa se compõe do signal com timeline e gravidade, do case com a investigação e o desfecho, e dos dashboards de contexto. Faturamento e notas de release não são evidência de resposta.",
                        "options": [
                            {
                                "text": "Do signal com timeline, do case e dos dashboards",
                                "isCorrect": true
                            },
                            {
                                "text": "Do faturamento, com o volume ingerido por fonte",
                                "isCorrect": false
                            },
                            {
                                "text": "Da nota de release do pack usado na detecção",
                                "isCorrect": false
                            },
                            {
                                "text": "Do e-mail de boas-vindas da conta da organização",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Cenário: a política da casa diz que analistas júnior consultam dashboards de segurança sem editar detection rules, e que toda mudança de configuração relevante precisa ficar rastreável. Qual combinação resolve no Datadog?",
                        "difficulty": "dificil",
                        "explanation": "Resolução: papéis e permissões (RBAC) separam ler de editar conforme a função, e o Audit Trail registra quem mudou o quê na plataforma. Index por senioridade e pack extra não controlam permissão, e regra de horário não rastreia mudança de configuração.",
                        "options": [
                            {
                                "text": "Papéis e permissões RBAC com o Audit Trail registrando mudanças",
                                "isCorrect": true
                            },
                            {
                                "text": "Um content pack extra instalado apenas para os analistas juniores usarem",
                                "isCorrect": false
                            },
                            {
                                "text": "Indexes separados por senioridade do time de segurança",
                                "isCorrect": false
                            },
                            {
                                "text": "Regras custom que bloqueiam login de usuário fora do horário",
                                "isCorrect": false
                            }
                        ]
                    }
                ]
            }
        ]
    },
    {
        "titulo": "Módulo 7 - Operação contínua e fechamento",
        "aulas": [
            {
                "titulo": "Habilitando o time",
                "blocks": [
                    {
                        "type": "text",
                        "value": "# Habilitando o time\n\nO último domínio da prova, Automation and Operational Improvement, abre com o subdomínio Team Enablement and Training: transformar pessoas em operadoras competentes da fila de sinais. Ferramenta configurada é metade do trabalho; a outra metade é o time saber o que fazer quando o sinal acende de madrugada."
                    },
                    {
                        "type": "quote",
                        "value": "A prova cobra a ideia central: **o SIEM é só tão bom quanto o time que opera a fila**. Runbook de triage, rodízio de plantão e registro de exceções e decisões são o trio que aparece como resposta certa."
                    },
                    {
                        "type": "text",
                        "value": "## 1. O gargalo muda de lugar\n\nQuando a ferramenta está no ar, o gargalo da operação deixa de ser técnico e passa a ser humano. Mil regras ativas não valem nada se ninguém souber o que fazer com o sinal que elas geram, e um time preparado extrai valor de um conjunto enxuto de detecções bem afinadas.\n\nÉ por isso que o guia trata habilitação como conteúdo de prova: uma implantação madura se mede pela capacidade do time de triar, escalar e responder de forma consistente, não importa quem está de plantão."
                    },
                    {
                        "type": "text",
                        "value": "## 2. Runbooks de triage\n\n**Runbook** é o passo a passo escrito pra um tipo de sinal: o que verificar primeiro, onde buscar contexto, quando escalar e quem acionar. Ele existe pra que a resposta não dependa da memória do analista mais sênior.\n\nUm bom runbook de triage responde, na ordem:\n\n1. **O que é esse sinal**: qual regra gerou, qual fonte de log, o que o padrão significa.\n2. **O que verificar**: atributos do ator, timeline, logs correlacionados da mesma conta.\n3. **Quando escalar**: gravidade, criticidade do recurso afetado, horário do evento.\n4. **Quem acionar**: canal de comunicação e responsável pela conta afetada.\n\nO runbook vivo fica colado ao tipo de sinal, não num wiki que ninguém abre."
                    },
                    {
                        "type": "code",
                        "value": "```yaml\n# triage runbook (esquema de exemplo)\nsignal: access key used from unusual IP\nsource: cloudtrail management events\nfirst_steps:\n  - confirm user and key id in signal attributes\n  - check the actor IP history over recent days\n  - search other actions by the same actor in the window\nescalate_if:\n  - user or key creation right after the access\n  - access to buckets holding sensitive data\nowner: identity team\n```"
                    },
                    {
                        "type": "text",
                        "value": "## 3. Rodízio de plantão\n\n**Rodízio de plantão** distribui a operação da fila entre o time inteiro em turnos. Ele resolve três problemas de uma vez:\n\n- **Ponto único de conhecimento**: se só uma pessoa entende dos sinais de identidade, as férias dessa pessoa viram risco operacional.\n- **Fadiga**: plantões longos e sem folga degradam a qualidade da triage.\n- **Cobertura**: a fila precisa de olhos em todos os fusos em que a empresa opera.\n\nO rodízio só funciona com dois apoios: runbooks bons o suficiente pra qualquer analista avançar na triage, e escala clara pra quando o plantonista não resolve sozinho."
                    },
                    {
                        "type": "text",
                        "value": "## 4. Documentar exceções e decisões\n\nToda operação madura acumula decisões que precisam de registro: uma regra out-of-the-box desativada porque não se aplica ao ambiente, um tipo de sinal com resposta automatizada, uma conta excluída de uma detecção por gerar volume sem risco real.\n\nSem documentação, essas escolhas viram arqueologia: ninguém lembra por que a regra foi desligada, e meses depois alguém reativa por cima ou duplica o trabalho. A prática recomendada é registrar **o que** foi decidido, **quando**, **por quem** e **por quê**, preferencialmente perto do artefato (a própria regra, o case, o dashboard).\n\nExceção documentada é governança; exceção de memória virá surpresa no meio do incidente."
                    },
                    {
                        "type": "table",
                        "value": "[[\"Artefato\",\"O que padroniza\",\"Exemplo\"],[\"Runbook de triage\",\"os primeiros passos da investigação\",\"verificar o histórico de IPs do ator\"],[\"Escala de plantão\",\"quem olha a fila em cada turno\",\"rodízio semanal com backup definido\"],[\"Registro de exceção\",\"por que uma regra mudou de estado\",\"regra desativada por falso positivo\"],[\"Plano de onboarding\",\"como o novo analista entra na operação\",\"leitura guiada e shadowing na fila\"]]"
                    },
                    {
                        "type": "quote",
                        "value": "Pegadinha: quando o enunciado diz que a fila é ignorada ou que só um analista entende de um tipo de sinal, a resposta certa aponta pra habilitação (runbook, rodízio, treinamento), não pra comprar mais ferramenta."
                    },
                    {
                        "type": "text",
                        "value": "## 5. Onboarding de novo analista\n\nUm caminho de entrada enxuto pra quem chega:\n\n1. **Contexto**: o rio da arquitetura (coleta, index, regra, sinal, resposta) e as fontes da AWS que alimentam a fila.\n2. **Ferramenta**: navegar nas detection rules, no signal explorer e nos cases com um sinal real de treino.\n3. **Shadowing**: acompanhar a triage de um analista experiente antes de assumir fila própria.\n4. **Plantão com rede de proteção**: primeiros turnos com um backup definido pra dúvidas.\n\nO critério de pronto é simples: o novo analista tria sozinho os tipos de sinal mais comuns e sabe escalar o que passa dele."
                    },
                    {
                        "type": "text",
                        "value": "## 6. Resumo da aula\n\n- O SIEM é só tão bom quanto o time que opera a fila de sinais.\n- Runbook padroniza a triage; rodízio distribui o plantão e evita ponto único.\n- Exceções e decisões se documentam perto do artefato, com o porquê.\n- Onboarding guiado: contexto, ferramenta, shadowing e plantão com backup."
                    }
                ],
                "questions": [
                    {
                        "statement": "Qual é a função principal de um runbook de triage na operação do Cloud SIEM?",
                        "difficulty": "facil",
                        "explanation": "Resolução: o runbook padroniza os primeiros passos da triage, dizendo o que verificar, onde buscar contexto e quando escalar. Ele apoia o analista, não substitui a decisão, e não mexe em ingestão nem em regras.",
                        "options": [
                            {
                                "text": "Padronizar os primeiros passos da investigação de um sinal",
                                "isCorrect": true
                            },
                            {
                                "text": "Substituir o analista na decisão final de conter o incidente",
                                "isCorrect": false
                            },
                            {
                                "text": "Aumentar o número de regras ativas na organização Datadog",
                                "isCorrect": false
                            },
                            {
                                "text": "Reduzir o volume de logs ingeridos das contas da AWS",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Por que a operação de SIEM é descrita como tão boa quanto o time que opera a fila?",
                        "difficulty": "facil",
                        "explanation": "Resolução: regra e sinal só viram segurança quando alguém tria e responde bem; sem time habilitado, a fila vira ruído ignorado. A ferramenta não decide sozinha, e regras out-of-the-box geram sinais normalmente.",
                        "options": [
                            {
                                "text": "Porque o valor da detecção depende de triage competente",
                                "isCorrect": true
                            },
                            {
                                "text": "Porque a ferramenta decide sozinha o que conta como ameaça",
                                "isCorrect": false
                            },
                            {
                                "text": "Porque regras out-of-the-box não geram sinais sozinhas",
                                "isCorrect": false
                            },
                            {
                                "text": "Porque a AWS limita a coleta de logs por equipe",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Um novo analista entra no time que vai operar a fila de sinais. Qual sequência representa um onboarding saudável?",
                        "difficulty": "medio",
                        "explanation": "Resolução: o caminho saudável dá contexto e ferramenta, segue com shadowing ao lado de analista experiente e só depois solta o novato em plantão com rede de proteção. Começar por regras custom ou plantão solitário inverte a ordem do aprendizado.",
                        "options": [
                            {
                                "text": "Contexto, ferramenta, shadowing e plantão com backup",
                                "isCorrect": true
                            },
                            {
                                "text": "Prova teórica, acesso admin e plantão solitário",
                                "isCorrect": false
                            },
                            {
                                "text": "Leitura do código do Agent e curso de fundamentos de nuvem",
                                "isCorrect": false
                            },
                            {
                                "text": "Criação de regras custom antes da primeira triage",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "A fila de sinais fica concentrada num único analista sênior. Qual risco essa concentração cria e qual prática corrige?",
                        "difficulty": "medio",
                        "explanation": "Resolução: quando só uma pessoa entende da fila, férias ou saída dela travam a operação; o rodízio de plantão com runbooks distribui o conhecimento. As outras opções tratam custo, ruído e cobertura, que não são o risco descrito.",
                        "options": [
                            {
                                "text": "Ponto único de conhecimento, resolvido com rodízio",
                                "isCorrect": true
                            },
                            {
                                "text": "Custo de ingestão alto, corrigido com retenção menor",
                                "isCorrect": false
                            },
                            {
                                "text": "Falso positivo crônico, corrigido com regra nova",
                                "isCorrect": false
                            },
                            {
                                "text": "Cobertura parada, corrigida com mais content packs",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Cenário: uma regra out-of-the-box foi desativada porque disparava pra um processo interno legítimo. Meses depois, ninguém lembra por que a detecção está desligada. O que faltou na operação?",
                        "difficulty": "dificil",
                        "explanation": "Resolução: decisões que tiram detecção do ar precisam de registro com o que, por quem, quando e por quê; sem isso a operação perde a memória e o buraco vira mistério. Reativar por workflow ou trocar a regra não devolvem o contexto da decisão.",
                        "options": [
                            {
                                "text": "Registrar a exceção, com autor, motivo e data da decisão",
                                "isCorrect": true
                            },
                            {
                                "text": "Trocar a regra desligada por uma versão custom mais severa",
                                "isCorrect": false
                            },
                            {
                                "text": "Mover o log dessa fonte pra um index de retenção maior",
                                "isCorrect": false
                            },
                            {
                                "text": "Criar um workflow que reative a regra periodicamente",
                                "isCorrect": false
                            }
                        ]
                    }
                ]
            },
            {
                "titulo": "Infraestrutura e otimização contínua",
                "blocks": [
                    {
                        "type": "text",
                        "value": "# Infraestrutura e otimização contínua\n\nA segunda metade do domínio Automation and Operational Improvement trata a infraestrutura de detecção como sistema vivo: regras envelhecem, o ambiente cresce, o custo aperta. Esta aula monta o ciclo de revisão que mantém a operação saudável ao longo dos meses."
                    },
                    {
                        "type": "quote",
                        "value": "A prova cobra o ciclo: **revisar regras que não disparam e as que disparam demais, manter custo de ingestão e retenção sob controle e crescer a cobertura junto com o ambiente**, com MTTD, MTTR e ruído como termômetros."
                    },
                    {
                        "type": "text",
                        "value": "## 1. A detecção como sistema vivo\n\nUma implantação de SIEM não é um projeto que termina: é um serviço que opera. O ambiente vigiado muda toda semana (conta nova, serviço novo, fluxo de log novo), e cada mudança pode:\n\n- **Criar buraco**: fonte nova sem ingestão é região escura.\n- **Gerar ruído**: regra que fazia sentido passa a disparar pra um processo legítimo que surgiu.\n- **Encarecer**: volume que cresce sem revisão de indexes e retenção.\n\nOperação madura agenda a revisão em ciclo fixo, do mesmo jeito que agenda backup e patch."
                    },
                    {
                        "type": "text",
                        "value": "## 2. Regras que não disparam e regras que disparam demais\n\nSão os dois sintomas clássicos do desequilíbrio da fila:\n\n- **Regra que nunca disparou**: ou o padrão que ela caça não existe no ambiente, ou o log não chega indexado, ou o atributo da query não está normalizado com o nome esperado. A checagem segue o rio da arquitetura antes de mexer na regra.\n- **Regra que dispara demais**: cada disparo sem incidente real gasta a atenção do time e ensina a fila a ser ignorada. O tratamento é tuning: query mais específica, casos de severidade recalibrados, exclusões pra padrões legítimos conhecidos.\n\nDescartar sinal sem olhar e desativar regra sem registro são as duas decisões erradas que a prova usa como distrator."
                    },
                    {
                        "type": "table",
                        "value": "[[\"Sintoma\",\"Causa comum\",\"Ação certa\"],[\"Regra nunca disparou\",\"log fora de index ou atributo não normalizado\",\"corrigir ingestão e pipeline antes da regra\"],[\"Regra dispara demais\",\"query genérica demais pro ambiente\",\"tuning com exclusões e severidade\"],[\"Fila ignorada pelo time\",\"excesso de falso positivo crônico\",\"medir o ruído e revisar as piores\"],[\"Cobertura parada\",\"fontes novas sem ingestão\",\"expandir a coleta e os indexes\"]]"
                    },
                    {
                        "type": "text",
                        "value": "## 3. Custo de ingestão e retenção sob controle\n\nO custo da operação mora no volume ingerido e no tempo retido, não no número de regras. As alavancas de controle:\n\n- **Seleção de fontes**: ingerir as fontes com valor de detecção; evento de data do CloudTrail, por exemplo, costuma ser seletivo por volume.\n- **Filtros de index**: inclusão e exclusão que separam o que fica pesquisável do que não precisa estar.\n- **Retenção por index**: período adequado ao valor e à exigência de cada conjunto de logs.\n- **Revisão periódica**: o volume muda com o ambiente; plano que era econômico no trimestre passado pode ter deixado de ser.\n\nO princípio é o mesmo da aula de arquitetura: economizar sem cegar a detecção."
                    },
                    {
                        "type": "text",
                        "value": "## 4. Cobertura que cresce com o ambiente\n\nA pergunta que a operação se faz todo mês: o que surgiu no ambiente que ainda não gera sinal? Conta AWS nova, workload novo, serviço gerenciado novo: cada novidade é região escura até ter ingestão e regra.\n\nO hábito saudável mapeia a cobertura contra um framework como **MITRE ATT&CK** (onde há detecção, onde não há) e transforma as lacunas em fila de trabalho: ingerir a fonte, ativar ou escrever a regra, testar com preview, conferir o sinal nascer."
                    },
                    {
                        "type": "code",
                        "value": "```text\nciclo de otimizacao (repete em periodo fixo)\n  1. medir     -> MTTD, MTTR, volume por severidade, falsos positivos\n  2. revisar   -> regras mudas, regras barulhentas, fontes sem cobertura\n  3. ajustar   -> tuning de regra, ingestao, indexes, retencao\n  4. verificar -> o efeito do ajuste nas metricas do proximo ciclo\n```"
                    },
                    {
                        "type": "text",
                        "value": "## 5. Métricas de melhoria: MTTD, MTTR e ruído\n\n**MTTD** (mean time to detect) mede o intervalo médio entre o evento e a descoberta; **MTTR** (mean time to respond) mede o intervalo até a resposta. Juntas mostram se o problema está na detecção ou na reação. **Ruído** aparece como taxa de sinais fechados como falso positivo e no tempo que um sinal espera na fila.\n\nA melhoria é um ciclo, não um evento: medir, mudar, conferir o efeito na medição seguinte. Dashboard de segurança com essas métricas transforma opinião em discussão com números."
                    },
                    {
                        "type": "quote",
                        "value": "Pegadinha: reduzir custo de SIEM raramente passa por desativar regras; passa por ingestão e retenção. E reduzir ruído não é ignorar sinal, é tunar a regra que o gera."
                    },
                    {
                        "type": "text",
                        "value": "## 6. Resumo da aula\n\n- A infraestrutura de detecção é sistema vivo, revisado em ciclo fixo.\n- Regra muda: checar index e normalização antes da regra. Regra barulhenta: tuning.\n- Custo mora em volume ingerido e retenção; alavancas são fontes, filtros e indexes.\n- MTTD, MTTR e taxa de falso positivo são os termômetros do ciclo."
                    }
                ],
                "questions": [
                    {
                        "statement": "O que mede o MTTD numa operação de Cloud SIEM?",
                        "difficulty": "facil",
                        "explanation": "Resolução: MTTD (mean time to detect) é o intervalo médio entre o evento acontecer e a operação descobri-lo. Retenção, número de regras e volume de sinais são outras medidas, não tempo de descoberta.",
                        "options": [
                            {
                                "text": "O tempo médio entre o evento e a sua descoberta",
                                "isCorrect": true
                            },
                            {
                                "text": "O tempo médio de retenção dos logs indexados",
                                "isCorrect": false
                            },
                            {
                                "text": "O número médio de regras ativas por conta",
                                "isCorrect": false
                            },
                            {
                                "text": "O volume médio de sinais gerados por severidade",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Uma detection rule dispara tantas vezes que o time parou de olhar os sinais dela. Qual é o tratamento correto?",
                        "difficulty": "facil",
                        "explanation": "Resolução: disparo em excesso sem incidente real é ruído, e o tratamento é tuning da regra, com query mais específica, exclusões e severidade recalibrada. Ignorar ou desativar sem registro abre buraco de cobertura e acostuma mal a fila.",
                        "options": [
                            {
                                "text": "Tunar a regra: query mais específica e exclusões",
                                "isCorrect": true
                            },
                            {
                                "text": "Ignorar os sinais dessa regra até o volume cair",
                                "isCorrect": false
                            },
                            {
                                "text": "Desativar a regra sem registrar a decisão tomada",
                                "isCorrect": false
                            },
                            {
                                "text": "Ampliar a retenção do index que recebe a fonte",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Uma regra out-of-the-box nunca disparou desde a ativação. Qual é a primeira linha de investigação?",
                        "difficulty": "medio",
                        "explanation": "Resolução: regra que nunca disparou costuma sofrer de log que não cai em index ou de atributo sem normalização; a checagem segue o rio antes de mexer na regra. Severidade e reescrita vêm depois, se o problema for da regra.",
                        "options": [
                            {
                                "text": "Confirmar se o log está indexado e normalizado",
                                "isCorrect": true
                            },
                            {
                                "text": "Aumentar de imediato a severidade dos casos da regra",
                                "isCorrect": false
                            },
                            {
                                "text": "Reescrever a regra como custom a partir do zero",
                                "isCorrect": false
                            },
                            {
                                "text": "Trocar a integração AWS por delivery via Firehose",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "O custo mensal da operação subiu junto com o crescimento do ambiente. Onde ficam as alavancas de controle?",
                        "difficulty": "medio",
                        "explanation": "Resolução: o custo mora no volume ingerido e no tempo retido, controlados pela escolha de fontes, pelos filtros de index e pelos períodos de retenção. Dashboards, tamanho do time e regras desativadas não pesam na conta de ingestão.",
                        "options": [
                            {
                                "text": "Na seleção de fontes, filtros e retenção dos indexes",
                                "isCorrect": true
                            },
                            {
                                "text": "No número de dashboards e cases abertos pelo time",
                                "isCorrect": false
                            },
                            {
                                "text": "Na quantidade de analistas alocados na triage",
                                "isCorrect": false
                            },
                            {
                                "text": "No catálogo de regras custom desativadas pela organização",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Cenário: dois ciclos seguidos mostram MTTD estável, MTTR crescendo e taxa de falso positivo em alta. Qual leitura e ação combinam?",
                        "difficulty": "dificil",
                        "explanation": "Resolução: MTTD estável diz que a detecção demora o mesmo; MTTR subindo com falso positivo alto indica time afogado em ruído, e o remédio é tuning nas regras que mais geram falso positivo. Ingerir mais fontes aumentaria o problema.",
                        "options": [
                            {
                                "text": "Ruído degrada a resposta: tunar as piores regras",
                                "isCorrect": true
                            },
                            {
                                "text": "Detecção degradada: ingerir mais fontes de log da AWS",
                                "isCorrect": false
                            },
                            {
                                "text": "Reação saudável: contratar mais plantonistas pra fila",
                                "isCorrect": false
                            },
                            {
                                "text": "Custo elevado: reduzir a retenção dos indexes atuais",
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
                        "value": "# Cenários de prova\n\nEsta aula reúne os arquétipos de questão que se repetem no exame: um sintoma operacional descrito no enunciado e uma pergunta pelo próximo passo no produto. Reconhecer o arquétipo vale mais que decorar tela."
                    },
                    {
                        "type": "quote",
                        "value": "Os seis arquétipos: **sinal que não nasce**, **falso positivo crônico**, **começar do zero numa stack**, **resposta repetitiva**, **investigar ator suspeito** e **provar pra auditoria**. Cada um tem uma resposta que algum domínio do guia cobre."
                    },
                    {
                        "type": "text",
                        "value": "## 1. O sinal que não nasce\n\nO enunciado diz: o evento aconteceu na AWS, o time esperava detecção, nada disparou. A resposta certa segue o rio: antes de culpar a regra, confirmar que o log **chegou**, que **caiu num index** (o filtro de ingestão não excluiu) e que o **atributo da query está normalizado** com o nome que o pipeline produz.\n\nSó depois disso o problema é da regra: query que não casa, regra inativa, janela de avaliação mal configurada. A prova adora oferecer \"reescrever a regra como custom\" como isca antes dessa checagem."
                    },
                    {
                        "type": "code",
                        "value": "```text\nchecklist: o log existe mas o sinal nao nasce\n  1. o log chegou no Datadog?              (live tail, explorer)\n  2. caiu num index?                       (filtros de inclusao e exclusao)\n  3. o atributo da query esta normalizado? (pipelines)\n  4. a regra esta ativa e a query casa?    (preview com logs reais)\n```"
                    },
                    {
                        "type": "text",
                        "value": "## 2. O falso positivo crônico\n\nEnunciado típico: um processo legítimo (rotina de integração, scanner interno, automação da própria empresa) dispara a mesma regra toda semana. A resposta certa é **tuning da regra**: apertar a query, excluir o padrão conhecido, recalibrar casos de severidade.\n\nAs respostas erradas clássicas: ignorar o sinal (a fila aprende a não olhar), desativar a regra sem registro (buraco silencioso de cobertura) e elevar a severidade (o oposto do necessário)."
                    },
                    {
                        "type": "text",
                        "value": "## 3. Começar do zero numa stack\n\nEnunciado: a empresa acabou de adotar uma tecnologia nova, ou quer acelerar a cobertura de uma fonte, e precisa de detecção rápida. A resposta do guia é o **content pack**: pacote pronto com regras, dashboards e pipelines pra aquela stack, descoberto no catálogo, ativado e configurado pra realidade do ambiente.\n\nDepois da ativação, o uso operacional manda: conferir a saúde dos componentes do pack e tunar o que não calibra com o ambiente."
                    },
                    {
                        "type": "text",
                        "value": "## 4. Resposta repetitiva e o workflow\n\nEnunciado: toda vez que certo sinal aparece, o time executa os mesmos passos manuais (abrir ticket, notificar o dono da conta, coletar contexto). A resposta é **workflow** no espírito SOAR: automatizar a sequência e deixar o analista só nas decisões.\n\nO distrator comum é \"criar um dashboard\": visualizar a repetição não elimina trabalho, automatizar elimina."
                    },
                    {
                        "type": "text",
                        "value": "## 5. Investigar um ator suspeito\n\nEnunciado: um usuário, role ou chave chamou atenção e o time precisa entender o que aconteceu. A resposta combina **atributos do sinal** (gravidade, tags, contexto agregado) com **busca nos logs correlacionados**: outras ações do mesmo ator, na mesma conta, na mesma janela de tempo.\n\nO sinal é a porta de entrada; a investigação acontece no explorer com queries sobre os logs indexados, e o registro da investigação vive no case."
                    },
                    {
                        "type": "table",
                        "value": "[[\"Arquétipo\",\"Pista no enunciado\",\"Resposta esperada\"],[\"Sinal não nasce\",\"evento ocorreu, nada disparou\",\"checar index e normalização antes da regra\"],[\"Falso positivo\",\"processo legítimo dispara sempre\",\"tuning com exclusões e severidade\"],[\"Stack nova\",\"cobertura rápida pra tecnologia\",\"content pack do catálogo\"],[\"Resposta repetitiva\",\"mesmos passos manuais sempre\",\"workflow automatizado\"],[\"Ator suspeito\",\"entender o que um usuário fez\",\"atributos e logs correlacionados\"],[\"Auditoria\",\"provar controles e histórico\",\"retenção, cases e dashboards\"]]"
                    },
                    {
                        "type": "text",
                        "value": "## 6. Provar pra auditoria\n\nEnunciado: auditoria externa ou time de compliance quer evidência de que a operação detecta, responde e guarda histórico. A resposta reúne **retenção de logs** adequada (os eventos ficam disponíveis pelo período exigido), **cases** (o registro do incidente: o que aconteceu, quem agiu, o que decidiu) e **dashboards** (métricas de MTTD, MTTR e volume por severidade ao longo do tempo).\n\nA evidência não é screenshot avulso; é o rastro contínuo que a operação deixa quando roda bem."
                    },
                    {
                        "type": "text",
                        "value": "## 7. Resumo da aula\n\n- Sinal que não nasce: log indexado e atributo normalizado antes da regra.\n- Falso positivo crônico: tuning, nunca ignorar nem desativar sem registro.\n- Stack nova: content pack; resposta repetitiva: workflow (SOAR).\n- Ator suspeito: atributos do sinal mais logs correlacionados no explorer.\n- Auditoria: retenção, cases e dashboards como evidência viva."
                    }
                ],
                "questions": [
                    {
                        "statement": "O evento ocorreu na conta AWS, mas nenhum sinal nasceu no Cloud SIEM. Qual é a primeira checagem?",
                        "difficulty": "facil",
                        "explanation": "Resolução: o sinal nasce de regra avaliando log indexado e normalizado, então a checagem segue essa ordem antes de culpar a regra. Workflow, dashboard e case agem depois de o sinal existir.",
                        "options": [
                            {
                                "text": "Se o log está indexado e o atributo normalizado",
                                "isCorrect": true
                            },
                            {
                                "text": "Se o workflow de resposta tem permissão de escrita",
                                "isCorrect": false
                            },
                            {
                                "text": "Se o dashboard de segurança está atualizado",
                                "isCorrect": false
                            },
                            {
                                "text": "Se o case anterior dessa fonte foi fechado",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "A empresa passou a usar uma stack nova e quer detecção rápida sem escrever tudo do zero. O que o guia recomenda?",
                        "difficulty": "facil",
                        "explanation": "Resolução: o content pack é o pacote pronto (regras, dashboards, pipelines) que acelera a cobertura pra uma stack: descobrir no catálogo, ativar e configurar. Duplicar regra antiga ou esperar homologação não atende à pressa.",
                        "options": [
                            {
                                "text": "Ativar um content pack daquela stack no catálogo",
                                "isCorrect": true
                            },
                            {
                                "text": "Contratar um serviço externo de monitoramento de logs",
                                "isCorrect": false
                            },
                            {
                                "text": "Duplicar as regras escritas pra stack anterior",
                                "isCorrect": false
                            },
                            {
                                "text": "Aguardar a homologação de regras custom do time",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Um scanner interno legítimo dispara a mesma regra toda semana. Qual conduta é a de operação madura?",
                        "difficulty": "medio",
                        "explanation": "Resolução: falso positivo crônico de processo legítimo se resolve com tuning, excluindo o padrão conhecido e recalibrando a severidade. Ignorar ensina a fila a não olhar, e elevar a severidade piora o ruído.",
                        "options": [
                            {
                                "text": "Tunar a regra excluindo o padrão conhecido do scanner",
                                "isCorrect": true
                            },
                            {
                                "text": "Ignorar os sinais dela até a próxima revisão anual",
                                "isCorrect": false
                            },
                            {
                                "text": "Elevar a severidade pra chamar atenção do plantão",
                                "isCorrect": false
                            },
                            {
                                "text": "Mover o log do scanner pra um index com retenção menor",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Todo sinal de um certo tipo exige os mesmos três passos manuais do analista. Qual recurso reduz essa repetição?",
                        "difficulty": "medio",
                        "explanation": "Resolução: passos repetitivos de resposta são o caso de uso do workflow no espírito SOAR, que automatiza a sequência e deixa o analista nas decisões. O dashboard visualiza a repetição sem eliminar o trabalho manual.",
                        "options": [
                            {
                                "text": "Um workflow que automatiza a sequência de passos",
                                "isCorrect": true
                            },
                            {
                                "text": "Um dashboard que agrupa os sinais abertos por gravidade",
                                "isCorrect": false
                            },
                            {
                                "text": "Um index com retenção maior pra essa fonte de log",
                                "isCorrect": false
                            },
                            {
                                "text": "Uma regra custom com caso de severidade mais baixa",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Cenário: a auditoria quer evidência de que a empresa detecta, responde e guarda histórico. Qual combinação responde?",
                        "difficulty": "dificil",
                        "explanation": "Resolução: a evidência contínua são os logs retidos pelo período exigido, os cases com o registro dos incidentes e os dashboards com métricas ao longo do tempo. Screenshot, planilha e atestado de fornecedor não provam operação.",
                        "options": [
                            {
                                "text": "Retenção de logs, cases registrados e dashboards",
                                "isCorrect": true
                            },
                            {
                                "text": "Screenshots mensais da fila enviados por email",
                                "isCorrect": false
                            },
                            {
                                "text": "Exportação manual de sinais pra planilha do time",
                                "isCorrect": false
                            },
                            {
                                "text": "Atestado do fornecedor da stack de segurança usada",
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
                        "value": "# Estratégia de prova\n\nÚltima aula de conteúdo antes do fechamento: o formato do exame, o mapa dos domínios pra trilha e a estratégia de ritmo. O objetivo é chegar no dia da prova sabendo quanto tempo cada questão vale e onde cada tema mora."
                    },
                    {
                        "type": "quote",
                        "value": "Números que voltam: **piloto de 120 minutos, 60 questões de múltipla escolha, 50 pontuadas, 10 pré-teste não identificadas, questão em branco conta erro, 6 meses de hands-on recomendados**. Ritmo resultante: 2 minutos por questão."
                    },
                    {
                        "type": "text",
                        "value": "## 1. A mecânica do dia\n\n- **Só múltipla escolha**: uma alternativa correta por questão, sem laboratório prático nem questão dissertativa.\n- **10 pré-teste**: questões em avaliação misturadas sem marcação; não valem nota, e você não sabe quais são. Trate todas com o mesmo cuidado.\n- **Em branco conta erro**: não existe ganho em pular; marcar qualquer alternativa é melhor que deixar vazia.\n- **Piloto**: exame em versão de avaliação, com o conteúdo completo do formato.\n\nA consequência prática do ritmo: 60 questões em 120 minutos dão 2 minutos cada. Questão de fato se responde em segundos; sobra bolsa de tempo pra ler com atenção os cenários operacionais, que são mais longos."
                    },
                    {
                        "type": "table",
                        "value": "[[\"Item do formato\",\"Valor do guia\"],[\"Tipo de questão\",\"múltipla escolha somente\"],[\"Total de questões\",\"60\"],[\"Questões pontuadas\",\"50\"],[\"Pré-teste\",\"10, não identificadas\"],[\"Duração (seat time)\",\"120 minutos\"],[\"Questão em branco\",\"conta como errada\"],[\"Experiência recomendada\",\"6 meses de hands-on\"]]"
                    },
                    {
                        "type": "text",
                        "value": "## 2. Os domínios mapeados à trilha\n\n1. **Cloud SIEM Fundamentals for AWS**: produto, arquitetura, ingestão, indexes, normalização. Módulos 1 e 2.\n2. **Security Monitoring and Threat Detection**: regras, sinais, investigação, tuning, cobertura. Módulos 3 e 4.\n3. **Incident Response, Dashboarding, and Automation (SOAR)**: resposta, dashboards e métricas, workflows, cases, IA na triage. Módulo 5.\n4. **Content Pack Implementation and Usage**: descoberta, configuração, uso e saúde dos packs. Módulo 6.\n5. **Compliance and Reporting**: retenção e políticas, evidência de auditoria, relatório de risco, OCSF e threat intelligence. Módulos 2 e 6, com métricas no 5.\n6. **Automation and Operational Improvement**: habilitação do time, otimização contínua. Módulo 7.\n\nO guia não publica pesos; seis domínios dividem a prova, com fundamentos, detecção e conformidade concentrando os subtópicos."
                    },
                    {
                        "type": "text",
                        "value": "## 3. O que não cai\n\nFora de escopo, na letra do guia: **conceitos gerais de SIEM**, **teoria de segurança**, **INFRA e APM** e **fundamentos de computação em nuvem**. A prova avalia o uso do Cloud SIEM em AWS, não cultura geral de segurança.\n\nTradução prática: hora estudada nesses temas não aparece na pontuação. Se a questão descreve sintoma no produto (sinal que não nasce, regra barulhenta, pack doente), é conteúdo; se pede definição de glossário de mercado, não é."
                    },
                    {
                        "type": "quote",
                        "value": "Pegadinha de ritmo: questão em branco conta erro. Marcar qualquer alternativa é sempre melhor que deixar vazia, inclusive nas pré-teste disfarçadas."
                    },
                    {
                        "type": "text",
                        "value": "## 4. O simulado como ensaio de ritmo\n\nO simulado desta prova serve pra dois diagnósticos:\n\n1. **Ritmo**: cronômetro de 2 minutos por questão treina a decisão de marcar e seguir, em vez de afundar numa questão difícil.\n2. **Lacuna**: o erro por domínio indica o módulo da revisão final.\n\nA estratégia de duas passadas funciona bem: a primeira marca o que é direto e coleciona os cenários longos; a segunda gasta a bolsa de tempo acumulada neles. Antes de finalizar, conferir se alguma questão ficou em branco."
                    },
                    {
                        "type": "text",
                        "value": "## 5. Semana final\n\n- **Reler a trilha com o produto aberto**: reconhecer cada tela citada (rules, explorer, cases, workflows).\n- **Refazer o fluxo inteiro uma vez**: coletar log AWS, indexar, ativar regra, triar sinal, abrir case.\n- **Simulado cronometrado** e revisão dos erros por domínio.\n- **Nada de tema novo**: o que está fora de escopo continua fora na véspera."
                    },
                    {
                        "type": "text",
                        "value": "## 6. Resumo da aula\n\n- Piloto, 120 minutos, 60 questões, 50 pontuadas, 10 pré-teste sem marcação.\n- Em branco conta erro: nunca terminar com questão vazia.\n- Seis domínios endereçados aos módulos 1 a 7 da trilha.\n- Fora de escopo: SIEM genérico, teoria de segurança, INFRA/APM, fundamentos de nuvem.\n- Simulado treina ritmo de 2 minutos por questão e aponta lacuna por domínio."
                    }
                ],
                "questions": [
                    {
                        "statement": "O que acontece com uma questão deixada em branco neste exame?",
                        "difficulty": "facil",
                        "explanation": "Resolução: questão em branco conta como errada, e marcar qualquer alternativa tem resultado melhor que deixar vazia. Não existe meia nota, nem revisão automática, nem pré-teste identificável.",
                        "options": [
                            {
                                "text": "Conta como erro, então convém sempre marcar",
                                "isCorrect": true
                            },
                            {
                                "text": "Vale meia nota na correção final do exame oficial",
                                "isCorrect": false
                            },
                            {
                                "text": "Fica em revisão automática ao fim do tempo",
                                "isCorrect": false
                            },
                            {
                                "text": "É tratada como pré-teste e sai da correção",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Qual é o ritmo médio por questão que o formato do exame define?",
                        "difficulty": "facil",
                        "explanation": "Resolução: 120 minutos de seat time para 60 questões resultam em 2 minutos por questão. As de fato saem em segundos e sobra tempo para os cenários operacionais mais longos.",
                        "options": [
                            {
                                "text": "2 minutos, com 120 para 60 questões",
                                "isCorrect": true
                            },
                            {
                                "text": "3 minutos, com 180 para 60 questões",
                                "isCorrect": false
                            },
                            {
                                "text": "1 minuto, com 60 para 60 questões",
                                "isCorrect": false
                            },
                            {
                                "text": "4 minutos, com 240 para 60 questões",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Qual domínio da prova corresponde ao módulo 7 desta trilha?",
                        "difficulty": "medio",
                        "explanation": "Resolução: o módulo 7 cobre habilitação do time e otimização contínua, exatamente o domínio Automation and Operational Improvement. Packs são o módulo 6, fundamentos os módulos 1 e 2, detecção os módulos 3 e 4.",
                        "options": [
                            {
                                "text": "Automation and Operational Improvement",
                                "isCorrect": true
                            },
                            {
                                "text": "Content Pack Implementation and Usage",
                                "isCorrect": false
                            },
                            {
                                "text": "Cloud SIEM Fundamentals for AWS",
                                "isCorrect": false
                            },
                            {
                                "text": "Security Monitoring and Threat Detection",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Por que as 10 questões de pré-teste merecem o mesmo cuidado das pontuadas?",
                        "difficulty": "medio",
                        "explanation": "Resolução: as questões de pré-teste estão misturadas na prova sem marcação nenhuma, então tratar todas com o mesmo cuidado é a única estratégia possível. Elas não valem nota e não têm posição fixa na aplicação.",
                        "options": [
                            {
                                "text": "Porque elas não vêm identificadas na prova",
                                "isCorrect": true
                            },
                            {
                                "text": "Porque valem nota em dobro na correção",
                                "isCorrect": false
                            },
                            {
                                "text": "Porque são as mais fáceis do exame piloto",
                                "isCorrect": false
                            },
                            {
                                "text": "Porque aparecem agrupadas no final da prova",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Cenário: o simulado apontou erros concentrados em content packs e em regras custom. Como usar o mapa de domínios na revisão final?",
                        "difficulty": "dificil",
                        "explanation": "Resolução: regras custom moram em Security Monitoring (módulos 3 e 4) e content packs no domínio próprio (módulo 6); a revisão endereçada otimiza a semana final. Teoria geral de SIEM e fundamentos de nuvem estão fora de escopo.",
                        "options": [
                            {
                                "text": "Reler os módulos 3, 4 e 6 antes do dia da prova",
                                "isCorrect": true
                            },
                            {
                                "text": "Reler apenas o módulo 1, o de fundamentos da trilha",
                                "isCorrect": false
                            },
                            {
                                "text": "Estudar a teoria geral de SIEM e de segurança",
                                "isCorrect": false
                            },
                            {
                                "text": "Praticar os fundamentos de computação em nuvem",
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
                        "value": "# Fechamento\n\nChegou ao fim a trilha do Cloud SIEM for AWS Fundamentals. Esta aula costura a linha inteira, retrata o profissional que a prova certifica e mostra as continuidades disponíveis na plataforma pra quem quiser seguir estudando."
                    },
                    {
                        "type": "quote",
                        "value": "Leve da trilha o rio completo: **por que SIEM, produto e arquitetura, ingestão, regras, sinais e investigação, resposta, packs e conformidade, operação contínua**. A prova pergunta o próximo passo do fluxo; quem domina o rio responde."
                    },
                    {
                        "type": "text",
                        "value": "## 1. A linha da trilha\n\n1. **Módulo 1**: por que SIEM na nuvem, o produto Cloud SIEM, a arquitetura e as fontes AWS.\n2. **Módulo 2**: a ingestão e a gestão dos logs (setup, integração, Firehose, indexes, OCSF).\n3. **Módulo 3**: as detection rules (anatomia, out-of-the-box, custom, teste, cobertura).\n4. **Módulo 4**: os signals (investigação, threat hunting, triage, tuning).\n5. **Módulo 5**: a resposta (workflow de incidente, IA, dashboards, SOAR, cases).\n6. **Módulo 6**: content packs e conformidade (descoberta, uso, saúde, governança).\n7. **Módulo 7**: a operação contínua (time, otimização, cenários e estratégia).\n\nCada módulo responde uma pergunta do rio, e a sequência é também a ordem de implantação de uma operação real: primeiro fazer o log chegar, depois detectar, depois responder, depois sustentar."
                    },
                    {
                        "type": "table",
                        "value": "[[\"Módulo\",\"Pergunta que responde\"],[\"1\",\"por que SIEM na nuvem e o que é o produto\"],[\"2\",\"como o log chega e fica utilizável\"],[\"3\",\"como o padrão vira detecção\"],[\"4\",\"como o sinal é investigado e triado\"],[\"5\",\"como a resposta acontece\"],[\"6\",\"como packs e conformidade aceleram\"],[\"7\",\"como a operação se sustenta\"]]"
                    },
                    {
                        "type": "text",
                        "value": "## 2. O profissional certificado\n\nA prova certifica quem sabe **operar** o Cloud SIEM em AWS, não quem só o define:\n\n- Habilitar a ingestão das fontes certas e planejar indexes e retenção.\n- Ativar, testar e tunar regras out-of-the-box e custom.\n- Investigar sinais com atributos e logs correlacionados.\n- Responder com workflows, cases e dashboards de métricas.\n- Usar content packs pra acelerar cobertura nova.\n- Sustentar a operação com time habilitado e ciclo de otimização.\n\nÉ um perfil prático: o guia pede meses de uso real porque as questões nascem do atrito cotidiano da fila."
                    },
                    {
                        "type": "text",
                        "value": "## 3. Continuidades na plataforma\n\nSe fizer sentido pro seu momento, a plataforma tem continuidades naturais desta trilha:\n\n- **Datadog Fundamentals**: a base da plataforma, pra quem quer consolidar o terreno que o SIEM pisou.\n- **Datadog Log Management Fundamentals**: aprofunda ingestão, pipelines, indexes e retenção, o coração do módulo 2.\n- **Datadog APM e Distributed Tracing Fundamentals**: o lado de observabilidade de aplicações.\n- **Simulado desta prova**: banco de questões no formato do exame, pra ensaio de ritmo e diagnóstico de lacunas.\n\nNenhuma delas é pré-requisito de outra; são portas abertas pra escolha, conforme o objetivo de cada momento."
                    },
                    {
                        "type": "quote",
                        "value": "O fechamento é seu: a certificação valida a operação do Cloud SIEM em AWS; os próximos passos dependem do seu contexto e do seu objetivo."
                    },
                    {
                        "type": "text",
                        "value": "## 4. Fechamento da trilha\n\nVocê percorreu o rio inteiro: do motivo de um SIEM existir na nuvem até o ciclo que mantém a operação viva meses depois do go-live. O que a prova mede é exatamente isso: a capacidade de olhar um sintoma (sinal que não nasce, regra que dispara demais, resposta que se repete) e saber o próximo passo no produto.\n\nBons estudos na reta final e boa prova. O simulado está aí pra transformar nervoso em ritmo."
                    }
                ],
                "questions": [
                    {
                        "statement": "Qual é a ordem correta da linha da trilha até a resposta a incidentes?",
                        "difficulty": "facil",
                        "explanation": "Resolução: a linha segue o rio: fazer o log chegar (ingestão), detectar o padrão (regras), agregar em alerta (sinais) e então responder. Qualquer outra ordem inverte as dependências do fluxo.",
                        "options": [
                            {
                                "text": "Ingestão, regras, sinais e resposta",
                                "isCorrect": true
                            },
                            {
                                "text": "Resposta, sinais, regras e ingestão",
                                "isCorrect": false
                            },
                            {
                                "text": "Regras, ingestão, resposta e sinais",
                                "isCorrect": false
                            },
                            {
                                "text": "Sinais, resposta, ingestão e regras",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "O que a certificação Cloud SIEM for AWS Fundamentals valida no profissional?",
                        "difficulty": "facil",
                        "explanation": "Resolução: a prova certifica a operação prática do Cloud SIEM em AWS: ingestão, regras, triage, resposta e sustentação. Teoria geral de SIEM e administração de conta ficam fora do recorte do exame.",
                        "options": [
                            {
                                "text": "A capacidade de operar o produto na AWS",
                                "isCorrect": true
                            },
                            {
                                "text": "O domínio de teoria geral de SIEM",
                                "isCorrect": false
                            },
                            {
                                "text": "A arquitetura interna dos datacenters",
                                "isCorrect": false
                            },
                            {
                                "text": "A administração de billing na conta AWS",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "O candidato quer aprofundar ingestão, indexes e retenção depois desta trilha. Qual continuidade da plataforma atende melhor?",
                        "difficulty": "medio",
                        "explanation": "Resolução: pipelines, indexes, filtros e retenção são o território do Log Management, o aprofundamento natural do módulo 2. APM trata de traces de aplicação e não de retenção de logs de segurança.",
                        "options": [
                            {
                                "text": "A trilha de Datadog Log Management",
                                "isCorrect": true
                            },
                            {
                                "text": "A trilha de APM e distributed tracing",
                                "isCorrect": false
                            },
                            {
                                "text": "O simulado de outra prova de segurança",
                                "isCorrect": false
                            },
                            {
                                "text": "Um curso externo de fundamentos de nuvem",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Qual é o papel do simulado desta prova na reta final, segundo a trilha?",
                        "difficulty": "medio",
                        "explanation": "Resolução: o simulado treina o ritmo de 2 minutos por questão e aponta, pelos erros por domínio, quais módulos revisar. Ele não substitui o exame e não reproduz questões oficiais.",
                        "options": [
                            {
                                "text": "Ensaio de ritmo e diagnóstico de lacunas",
                                "isCorrect": true
                            },
                            {
                                "text": "Substituto do exame com a mesma pontuação",
                                "isCorrect": false
                            },
                            {
                                "text": "Fonte de questões oficiais do exame piloto",
                                "isCorrect": false
                            },
                            {
                                "text": "Certificação intermediária antes da final",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Cenário: a implantação acabou e a empresa quer detecção útil daqui a um ano. Qual trecho da trilha sustenta essa expectativa?",
                        "difficulty": "dificil",
                        "explanation": "Resolução: a sustentação de longo prazo é operação contínua, com rodízio, runbooks, revisão de regras e de custo, tudo do módulo 7. Ingestão, resposta e packs configurados uma única vez envelhecem sem o ciclo de melhoria.",
                        "options": [
                            {
                                "text": "O módulo 7: time habilitado e otimização contínua",
                                "isCorrect": true
                            },
                            {
                                "text": "O módulo 2: ingestão configurada uma única vez",
                                "isCorrect": false
                            },
                            {
                                "text": "O módulo 5: os workflows prontos e cases encerrados",
                                "isCorrect": false
                            },
                            {
                                "text": "O módulo 6: content packs ativos sem revisão",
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
