// Seed da trilha Datadog Fundamentals. Idempotente e nao destrutivo: se a trilha ja tiver
// aulas, nao faz nada. Conteudo autorado no pipeline da campanha AWS 2026-12
// (modulos em ~/.cache/trilhas-tec, QC estrutural e de equilibrio aplicados).
//
// Rodar em prod: docker compose -f docker-compose.prod.yml exec -T backend node scripts/seed-trilha-datadog.ts
import { db } from "../db.ts";
import { trails, modules, lessons, questions, questionOptions } from "../schema.ts";
import { eq } from "drizzle-orm";

const NOME = "Datadog Fundamentals";
const LEVEL: "iniciante" | "intermediario" | "avancado" = "intermediario";
const DESCRICAO = "Trilha para a certificação Datadog Fundamentals: os três pilares da observabilidade e o hardware por trás deles, o Agent em hosts, Docker e Kubernetes, a configuração de rede e o auto-discovery, a coleta com integrações, crawlers de nuvem, DogStatsD e a API, tags e métricas, dashboards, monitores e o troubleshooting completo. Alinhada às seis áreas oficiais do exame.";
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
        "titulo": "Módulo 1 - Fundamentos de observabilidade",
        "aulas": [
            {
                "titulo": "Os três pilares da observabilidade",
                "blocks": [
                    {
                        "type": "text",
                        "value": "# Os três pilares da observabilidade\n\nO guia oficial da prova Datadog Fundamentals começa dizendo que o candidato entende princípios de observabilidade. Esta aula estabelece o vocabulário: o que é observar um sistema, o que são métricas, logs e traces, e onde o Datadog entra nessa história."
                    },
                    {
                        "type": "quote",
                        "value": "A prova cobra a **definição de cada pilar e o que cada um responde**: métrica diz quanto, log diz o que aconteceu, trace diz por onde a requisição passou. Saber qual pilar atende qual pergunta é questão garantida."
                    },
                    {
                        "type": "text",
                        "value": "## 1. Monitorar contra observar\n\n**Monitorar** é assistir indicadores conhecidos e comparar com limites: a CPU passou de 90%, o disco encheu. Funciona bem pro que você previu.\n\n**Observar** é conseguir perguntar coisas que você não previu, inspecionando o estado interno do sistema pelos dados que ele emite. A observabilidade nasce da complexidade distribuída: num sistema com dezenas de serviços, ninguém escreve alerta pra cada combinação de falha possível; você precisa poder investigar depois do fato.\n\nNa prática, os dois convivem: monitoramento guia o alerta que acorda alguém; observabilidade guia a investigação que vem depois."
                    },
                    {
                        "type": "text",
                        "value": "## 2. Os três pilares\n\n- **Métricas**: números com nome, carimbo de tempo e etiquetas, coletados ao longo do tempo. Baratas de armazenar, rápidas de consultar, ideais pra gráfico, agregação e alerta. Respondem **quanto**.\n- **Logs**: registros textuais de eventos discretos, emitidos por aplicações e sistemas. Ricos em contexto, o lugar onde a mensagem de erro mora. Respondem **o que aconteceu**.\n- **Traces (rastros)**: o caminho de uma requisição atravessando serviços, com a duração de cada trecho (spans). Respondem **por onde passou e onde demorou**.\n\nO quarto elemento que o mercado cita junto é o **profiling** (onde o código gastou CPU dentro da função), mas o trio clássico cobrado na prova é métricas, logs e traces."
                    },
                    {
                        "type": "table",
                        "value": "[[\"Pergunta\",\"Pilar que responde\",\"Exemplo no Datadog\"],[\"Qual a latência média agora?\",\"Métricas\",\"gráfico de latency no dashboard\"],[\"Por que a resposta deu 500?\",\"Logs\",\"busca por ERROR no Log Explorer\"],[\"Em qual serviço a requisição travou?\",\"Traces\",\"o trace com os spans lentos no APM\"],[\"O host está de pé?\",\"Métricas\",\"host map com CPU e uptime\"]]"
                    },
                    {
                        "type": "text",
                        "value": "## 3. Onde o Datadog entra\n\nO **Datadog** é uma plataforma de observabilidade em SaaS: os dados são coletados na sua infraestrutura e enviados pra plataforma, onde ficam a busca, os dashboards, os monitores e a correlação entre os três pilares.\n\nO trabalho de campo é do **Datadog Agent**, um software open source que roda nos seus hosts e contêineres: ele coleta métricas de sistema, executa integrações, escuta métricas customizadas e encaminha tudo. O Agent é o protagonista da segunda metade da prova e desta trilha inteira."
                    },
                    {
                        "type": "quote",
                        "value": "Correlação é a palavra que diferencia plataforma de ferramenta solta: o mesmo **conjunto de tags** amarra a métrica ao log e ao trace, então você pula do gráfico com pico direto pros logs daquele host naquele minuto."
                    },
                    {
                        "type": "text",
                        "value": "## 4. Como os dados chegam lá\n\nTrês caminhos que aparecem na prova:\n\n1. **Agent** instalado no host ou contêiner: coleta de sistema e integrações.\n2. **Crawlers de nuvem**: o Datadog consulta as APIs da AWS, GCP e Azure via integração de conta, sem Agent.\n3. **API e bibliotecas**: sua aplicação envia métricas por DogStatsD ou chama a API do Datadog diretamente.\n\nOs três convivem numa instalação real: Agent nas VMs, crawler pro que é gerenciado pela nuvem, biblioteca dentro da aplicação."
                    },
                    {
                        "type": "text",
                        "value": "## 5. O ciclo de uso\n\nCom os dados fluindo, o ciclo do dia a dia:\n\n1. **Visualizar**: dashboards e o host map pra ver o estado.\n2. **Alertar**: monitores que avisam quando o dado sai do normal.\n3. **Investigar**: do alerta, pular pro log e no trace do momento.\n4. **Corrigir e documentar**: notebooks registram a investigação.\n\nA prova de fundamentos pergunta pouco de ciclo e muito de peça: qual ferramenta mostra X, qual pilar responde Y."
                    },
                    {
                        "type": "text",
                        "value": "## 6. Resumo da aula\n\n- Observabilidade é poder investigar o não previsto; monitoramento é vigiar o previsto.\n- Pilares: métricas (quanto), logs (o que), traces (por onde).\n- O Agent coleta na sua infraestrutura; crawlers cobrem a nuvem; API e DogStatsD trazem o customizado.\n- Tags amarram os pilares entre si."
                    }
                ],
                "questions": [
                    {
                        "statement": "Uma requisição do usuário está lenta e o time precisa saber em qual dos oito serviços do caminho o tempo foi gasto. Qual pilar responde isso?",
                        "difficulty": "facil",
                        "explanation": "O trace percorre a requisição inteira e marca a duração de cada trecho (spans), apontando o serviço que demorou. Métricas dão números agregados sem o caminho e logs registram eventos, não a cadeia de chamadas.",
                        "options": [
                            {
                                "text": "Traces coletados com tracing distribuído",
                                "isCorrect": true
                            },
                            {
                                "text": "Métricas agregadas por serviço",
                                "isCorrect": false
                            },
                            {
                                "text": "Logs estruturados de todos os serviços envolvidos",
                                "isCorrect": false
                            },
                            {
                                "text": "Alertas de limite por serviço",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Qual é a diferença entre monitoramento e observabilidade cobrada pela prova?",
                        "difficulty": "medio",
                        "explanation": "Monitorar vigia indicadores conhecidos contra limites pré-definidos; observar permite investigar perguntas não previstas a partir dos dados que o sistema emite. A segunda não substitui a primeira: convivem.",
                        "options": [
                            {
                                "text": "Observar permite investigar o imprevisível; monitorar vigia o previsto",
                                "isCorrect": true
                            },
                            {
                                "text": "Monitorar é interno; observar é feito por um time externo",
                                "isCorrect": false
                            },
                            {
                                "text": "Observar usa só logs; monitorar usa só métricas",
                                "isCorrect": false
                            },
                            {
                                "text": "Monitorar é feito por ferramenta paga; observar por software livre",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "O time quer um gráfico da latência média por região ao longo do tempo e um alerta quando passar de um limite. Qual pilar atende as duas coisas?",
                        "difficulty": "facil",
                        "explanation": "Métricas são numéricas ao longo do tempo: plotam o gráfico e alimentam o alerta de limite. Logs e traces responderiam o porquê, não o gráfico contínuo com alerta.",
                        "options": [
                            {
                                "text": "Métricas com carimbo de tempo e etiquetas",
                                "isCorrect": true
                            },
                            {
                                "text": "Traces com spans agregadas",
                                "isCorrect": false
                            },
                            {
                                "text": "Logs com parsing de campos",
                                "isCorrect": false
                            },
                            {
                                "text": "Profiling contínuo com perfil de funções em runtime",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Como métricas, logs e traces ficam ligados entre si no Datadog?",
                        "difficulty": "medio",
                        "explanation": "As tags compartilhadas (host, serviço, região) aparecem nos três pilares, permitindo pular do gráfico ao log e ao trace do mesmo contexto. Não há cópia de dado entre pilares nem índice único no cliente.",
                        "options": [
                            {
                                "text": "Pelo mesmo conjunto de tags aplicado aos três",
                                "isCorrect": true
                            },
                            {
                                "text": "Por uma cópia integral do log dentro de cada métrica",
                                "isCorrect": false
                            },
                            {
                                "text": "Por um índice único gerado no cliente",
                                "isCorrect": false
                            },
                            {
                                "text": "Pela ordem de chegada no pipeline",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Cenário: a empresa tem VMs na nuvem, serviços gerenciados como buckets e filas, e uma aplicação própria que expõe métricas de negócio. Qual combinação de coleta cobre tudo como a prova espera?",
                        "difficulty": "dificil",
                        "explanation": "Agent nas VMs coleta o sistema, o crawler da integração de nuvem cobre os serviços gerenciados sem Agent, e DogStatsD/API trazem as métricas de negócio da aplicação. Agent sozinho não vê serviço gerenciado e crawler não entra na aplicação.",
                        "options": [
                            {
                                "text": "Agent nas VMs, crawler da nuvem e DogStatsD na aplicação",
                                "isCorrect": true
                            },
                            {
                                "text": "Somente Agent em cada VM da conta",
                                "isCorrect": false
                            },
                            {
                                "text": "Somente o crawler de nuvem com role de conta e sem Agent",
                                "isCorrect": false
                            },
                            {
                                "text": "Somente a API pública chamada por cron",
                                "isCorrect": false
                            }
                        ]
                    }
                ]
            },
            {
                "titulo": "Hardware na prática: CPU, RAM e disco",
                "blocks": [
                    {
                        "type": "text",
                        "value": "# Hardware na prática: CPU, RAM e disco\n\nO guia da prova lista computer fundamentals como CPU, RAM e data storage no conteúdo de Essential Concepts. A prova não pergunta arquitetura de processador: pergunta o que cada recurso faz e qual métrica do Datadog o representa."
                    },
                    {
                        "type": "quote",
                        "value": "Saiba emparelhar sintoma com recurso: **CPU** aparece como uso e load average, **RAM** como uso e swap, **disco** como espaço e I/O. Questão clássica: qual métrica olhar quando o sistema está lento com memória sobrando."
                    },
                    {
                        "type": "text",
                        "value": "## 1. CPU: o que significa uso\n\nA **CPU** executa instruções. Uso de CPU é a fração de tempo que o processador passou executando, somando todos os núcleos. Um processo pode estar em três estados quanto à CPU:\n\n- **running**: executando agora.\n- **runnable**: pronto pra executar, esperando vaga de CPU.\n- **blocked/sleeping**: esperando outra coisa (disco, rede).\n\nO **load average** conta running mais runnable; no Linux também soma processos em espera de disco (estado D), então load alto com CPU folgada pede uma olhada no iowait antes de cravar CPU. Uso de CPU alto com load baixo é raridade; load alto é o sintoma de fila."
                    },
                    {
                        "type": "text",
                        "value": "## 2. RAM: uso, cache e swap\n\nA **memória RAM** guarda dados em uso. O detalhe que confunde é o **page cache**: memória usada pra cachear leituras de disco aparece como usada, mas é liberável na hora. Por isso métrica de memória útil distingue:\n\n- **total**: quanto existe.\n- **used**: usado por processos.\n- **cached/buffers**: cache liberável.\n- **available**: quanto dá pra usar sem ir ao swap.\n\nQuando a memória disponível acaba, o sistema vai pro **swap**: páginas movidas pro disco, que é milhares de vezes mais lento. **Swap crescendo é o sintoma clássico de memória apertada**, mesmo com uso percentual alto de cache."
                    },
                    {
                        "type": "table",
                        "value": "[[\"Sintoma observado\",\"Recurso em falta\",\"Métrica que confirma\"],[\"Comandos demoram, fila de processo\",\"CPU\",\"load average acima dos núcleos\"],[\"Sistema lento sem CPU alta\",\"Memória\",\"swap in/out crescendo\"],[\"Boot e leitura lentos\",\"Disco (I/O)\",\"iowait alto e await de disco\"],[\"Serviço novo não sobe\",\"Disco (espaço)\",\"percentual de espaço usado\"]]"
                    },
                    {
                        "type": "text",
                        "value": "## 3. Disco: espaço contra I/O\n\nDisco tem duas dimensões independentes que a prova separa:\n\n1. **Espaço**: capacidade de armazenamento. Cheio, nada escreve; em 90% o alerta dispara.\n2. **I/O**: velocidade de leitura e gravação (IOPS, throughput, latência). Um disco com espaço sobrando pode estar saturado em I/O: o sintoma é **iowait** alto na CPU (processos esperando disco) e await alto.\n\nSSD contra HD muda o I/O, não o conceito. Em nuvem, volume com IOPS provisionada estoura o limite e o sintoma é o mesmo: espera de disco."
                    },
                    {
                        "type": "text",
                        "value": "## 4. Rede: latência e throughput de enlace\n\nHardware de rede entra pelo mesmo raciocínio: **largura de banda** é capacidade (Mbps) e **latência** é tempo de resposta (ms). Saturar banda gera fila e retransmissão; latência alta geográfica não é saturação.\n\nNa observabilidade, a rede do host aparece em métricas de bytes in/out e em drops de pacote; a rede entre serviços aparece nos traces como tempo entre spans."
                    },
                    {
                        "type": "quote",
                        "value": "Pegadinha recorrente: memória percentual alta com cache não é problema; o que preocupa é **available caindo** e swap crescendo. Se a opção falar em limpar cache, é distrator."
                    },
                    {
                        "type": "text",
                        "value": "## 5. Como isso chega no Datadog\n\nO Agent coleta essas métricas de sistema por padrão ao instalar: `system.cpu.user`, `system.mem.used`, `system.swap.free`, `system.disk.in_use`, entre outras. Você não configura nada pra tê-las no host map; a escolha de qual olhar em cada sintoma é o conhecimento cobrado."
                    },
                    {
                        "type": "text",
                        "value": "## 6. Resumo da aula\n\n- CPU: uso e load average; load acima dos núcleos é disputa.\n- RAM: available e swap contam a história real; cache não é problema.\n- Disco: espaço e I/O são dimensões separadas; iowait alto é disco.\n- Rede: banda é capacidade, latência é tempo.\n- O Agent já coleta essas métricas de sistema por padrão."
                    }
                ],
                "questions": [
                    {
                        "statement": "Um servidor está lento. O uso de CPU está em 40% e a memória com 85% usado, sendo a maior parte page cache. Qual métrica confirma ou descarta falta de memória de verdade?",
                        "difficulty": "medio",
                        "explanation": "Swap crescendo indica páginas sendo movidas pro disco por falta de memória real. Page cache é liberável e não é problema; para descartar aperto, o caminho é olhar swap e memória disponível, não percentual bruto.",
                        "options": [
                            {
                                "text": "Atividade de swap in/out crescendo",
                                "isCorrect": true
                            },
                            {
                                "text": "Percentual de memória usado",
                                "isCorrect": false
                            },
                            {
                                "text": "Quantidade de page cache acumulada",
                                "isCorrect": false
                            },
                            {
                                "text": "Número de processos em execução",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "O load average do host está em 8 numa máquina de 4 núcleos. O que isso indica?",
                        "difficulty": "facil",
                        "explanation": "Load acima do número de núcleos significa mais processos prontos pra executar do que CPU disponível: disputa de CPU. Não mede memória nem disco diretamente.",
                        "options": [
                            {
                                "text": "Mais processos prontos do que núcleos para executar",
                                "isCorrect": true
                            },
                            {
                                "text": "Disco com espaço esgotando",
                                "isCorrect": false
                            },
                            {
                                "text": "Memória sendo trocada para o disco continuamente",
                                "isCorrect": false
                            },
                            {
                                "text": "Rede com pacotes descartados",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Disco com 60% de espaço usado, mas as operações demoram e o iowait da CPU está alto. Qual é a leitura correta?",
                        "difficulty": "medio",
                        "explanation": "Espaço e I/O são dimensões independentes: o disco pode ter espaço sobrando e estar saturado em operações por segundo. Iowait alto é processo de CPU esperando disco, o sintoma de I/O.",
                        "options": [
                            {
                                "text": "O disco está saturado em I/O apesar do espaço livre",
                                "isCorrect": true
                            },
                            {
                                "text": "O disco vai encher em breve",
                                "isCorrect": false
                            },
                            {
                                "text": "A CPU está defeituosa",
                                "isCorrect": false
                            },
                            {
                                "text": "O page cache do kernel está desativado ou esgotado",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Qual métrica de memória é a melhor resposta pra saber quanto ainda dá pra usar sem risco?",
                        "difficulty": "facil",
                        "explanation": "Memória disponível soma o que está livre com o cache liberável: é o número que diz quanto dá pra alocar sem ir ao swap. Usado não desconta cache.",
                        "options": [
                            {
                                "text": "Memória disponível",
                                "isCorrect": true
                            },
                            {
                                "text": "Memória usada bruta",
                                "isCorrect": false
                            },
                            {
                                "text": "Total de memória instalada",
                                "isCorrect": false
                            },
                            {
                                "text": "Tamanho do page cache",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Cenário: após uma migração pra um volume com IOPS limitada, a aplicação de relatórios ficou lenta com CPU baixa, sem swap e com espaço de disco de sobra. Qual investigação a prova espera como próxima?",
                        "difficulty": "dificil",
                        "explanation": "CPU baixa, memória ok e espaço ok eliminam os três recursos; a lentidão após mudar o volume aponta pra I/O: conferir iowait e latência de disco contra o limite de IOPS. Limpar cache ou subir CPU atacam o recurso errado.",
                        "options": [
                            {
                                "text": "Conferir iowait e a latência de disco contra o limite de IOPS",
                                "isCorrect": true
                            },
                            {
                                "text": "Aumentar a quantidade de memória da instância usada pelo banco",
                                "isCorrect": false
                            },
                            {
                                "text": "Adicionar núcleos de CPU",
                                "isCorrect": false
                            },
                            {
                                "text": "Liberar espaço em disco",
                                "isCorrect": false
                            }
                        ]
                    }
                ]
            },
            {
                "titulo": "Linux básico pra operar o Agent",
                "blocks": [
                    {
                        "type": "text",
                        "value": "# Linux básico pra operar o Agent\n\nO guia da prova pede Linux operating system basics: quem opera o Datadog Agent vive no terminal. A meta aqui não é virar administrador de sistema; é dominar o kit que instala, inspeciona e depura o Agent."
                    },
                    {
                        "type": "quote",
                        "value": "O pacote mínimo cobrado: navegar e ler arquivos, **grep** pra achar linha, permissões de root pro Agent, **systemd** pra gerenciar serviço e journal pra ver log. Questão de prova mostra um comando e pergunta o que ele faz."
                    },
                    {
                        "type": "text",
                        "value": "## 1. Terminal, shell e sudo\n\nO **shell** interpreta comandos no terminal; em distribuições modernas, o bash. Operar o Agent exige **privilégio de root** (ou sudo) porque o serviço lê arquivos de sistema e escuta portas.\n\n```bash\n# Quem sou eu e em que diretório estou\nwhoami\npwd\n\n# Entrar como root quando o comando pede privilégio\nsudo -i\n```"
                    },
                    {
                        "type": "text",
                        "value": "## 2. Arquivos e diretórios que importam\n\nO Agent no Linux mora em `/etc/datadog-agent` (configuração) e `/var/log/datadog` (logs). O kit de navegação:\n\n```bash\n# Listar com detalhes\nls -la /etc/datadog-agent\n\n# Ver conteúdo com paginação\nless /etc/datadog-agent/datadog.yaml\n\n# Copiar e mover\nsudo cp datadog.yaml datadog.yaml.bkp\n\n# Editar com privilégio\nsudo vi /etc/datadog-agent/datadog.yaml\n```\n\nO **grep** filtra linhas e é a ferramenta de leitura da prova:\n\n```bash\n# Linhas com api_key no arquivo de configuração\ngrep api_key /etc/datadog-agent/datadog.yaml\n\n# Ignorar comentários (linhas que começam com #)\ngrep -v '^#' datadog.yaml | grep -v '^$'\n```"
                    },
                    {
                        "type": "text",
                        "value": "## 3. Processos e systemd\n\nEm Linux moderno, o Agent roda como serviço do **systemd**. O ciclo de vida que você repete a cada mudança de configuração:\n\n```bash\n# Estado do serviço\nsudo systemctl status datadog-agent\n\n# Aplicar nova configuração: reiniciar\nsudo systemctl restart datadog-agent\n\n# Parar e iniciar\nsudo systemctl stop datadog-agent\nsudo systemctl start datadog-agent\n```\n\n**Restart é o passo que a prova cobra**: editar o `datadog.yaml` não aplica nada enquanto o serviço não reinicia."
                    },
                    {
                        "type": "table",
                        "value": "[[\"Precisa...\",\"Comando típico\"],[\"Ver se o Agent está de pé\",\"systemctl status datadog-agent\"],[\"Aplicar configuração nova\",\"systemctl restart datadog-agent\"],[\"Achar uma chave no YAML\",\"grep api_key datadog.yaml\"],[\"Ler log do serviço\",\"journalctl -u datadog-agent\"]]"
                    },
                    {
                        "type": "text",
                        "value": "## 4. Logs do sistema com journalctl\n\nO systemd guarda os logs de serviço no journal. O comando lê sem caçar arquivo:\n\n```bash\n# Últimas linhas do log do Agent\nsudo journalctl -u datadog-agent -n 50\n\n# Seguir em tempo real\nsudo journalctl -u datadog-agent -f\n\n# De um intervalo específico\nsudo journalctl -u datadog-agent --since \"1 hour ago\"\n```\n\nÉ a primeira parada quando o Agent não sobe: a mensagem de erro do serviço aparece ali."
                    },
                    {
                        "type": "quote",
                        "value": "Sequência clássica de questão: você edita o datadog.yaml, o Agent não muda o comportamento. Resposta: falta o **systemctl restart**. Editar sem reiniciar é o erro mais cobrado."
                    },
                    {
                        "type": "text",
                        "value": "## 5. Rede pelo terminal\n\nDuas ferramentas de conectividade que o troubleshooting da prova usa:\n\n```bash\n# Pra onde vai o pacote (caminho até o destino)\ntraceroute api.datadoghq.com\n\n# Porta aberta até o destino\ncurl -v telnet://api.datadoghq.com:443\n```\n\nElas fundamentam a aula de rede do Agent: quando o Agent não envia dados, o caminho de rede é um dos suspeitos."
                    },
                    {
                        "type": "text",
                        "value": "## 6. Resumo da aula\n\n- Configuração em /etc/datadog-agent, logs em /var/log/datadog e journal.\n- grep lê configuração; sudo dá privilégio; systemd gerencia o serviço.\n- Editar YAML exige restart para valer.\n- journalctl é a primeira parada do Agent que não sobe."
                    }
                ],
                "questions": [
                    {
                        "statement": "Você editou o datadog.yaml pra mudar a região do Datadog, mas o Agent continua enviando pra região antiga. Qual é o passo que faltou?",
                        "difficulty": "facil",
                        "explanation": "O Agent lê a configuração ao iniciar: sem reiniciar o serviço, a edição fica no arquivo sem efeito. O restart aplica a nova configuração.",
                        "options": [
                            {
                                "text": "Reiniciar o serviço do Agent com systemctl",
                                "isCorrect": true
                            },
                            {
                                "text": "Recarregar o shell atual",
                                "isCorrect": false
                            },
                            {
                                "text": "Apagar o arquivo de log antigo do diretório",
                                "isCorrect": false
                            },
                            {
                                "text": "Reinstalar o pacote do Agent",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Qual comando mostra as últimas linhas do log do serviço do Agent mantido pelo systemd?",
                        "difficulty": "facil",
                        "explanation": "journalctl -u datadog-agent lê o log do serviço no journal do systemd; -n limita a quantidade de linhas. O Agent tem comando próprio de status, mas o log do serviço vem do journal.",
                        "options": [
                            {
                                "text": "journalctl -u datadog-agent -n 50",
                                "isCorrect": true
                            },
                            {
                                "text": "cat /etc/datadog-agent/datadog.yaml",
                                "isCorrect": false
                            },
                            {
                                "text": "systemctl enable datadog-agent",
                                "isCorrect": false
                            },
                            {
                                "text": "grep datadog /var/log/messages",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Em qual diretório do Linux ficam os arquivos de configuração do Agent por padrão?",
                        "difficulty": "medio",
                        "explanation": "A configuração mora em /etc/datadog-agent (com o datadog.yaml); /var/log/datadog guarda logs e /opt é instalação de pacotes avulsos.",
                        "options": [
                            {
                                "text": "/etc/datadog-agent",
                                "isCorrect": true
                            },
                            {
                                "text": "/var/log/datadog",
                                "isCorrect": false
                            },
                            {
                                "text": "/usr/share/datadog",
                                "isCorrect": false
                            },
                            {
                                "text": "/home/datadog/conf",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Como ver apenas as linhas ativas de configuração do datadog.yaml, sem os comentários que começam com cerquilha?",
                        "difficulty": "medio",
                        "explanation": "grep -v inverte o filtro: removendo as linhas que começam com # e as vazias, sobra o que está de fato configurado. Sem o -v, o grep traria só os comentários.",
                        "options": [
                            {
                                "text": "grep -v '^#' datadog.yaml | grep -v '^$'",
                                "isCorrect": true
                            },
                            {
                                "text": "grep '^#' datadog.yaml",
                                "isCorrect": false
                            },
                            {
                                "text": "less datadog.yaml | head -1",
                                "isCorrect": false
                            },
                            {
                                "text": "cat datadog.yaml com redireção para /dev/null",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Cenário: depois de uma alteração, o Agent não sobe e o status do systemd mostra failed. Qual é a primeira ação que a prova espera?",
                        "difficulty": "dificil",
                        "explanation": "O journal do serviço traz a mensagem de erro da partida (YAML inválido, permissão, rede), que direciona a correção. Reinstalar ou trocar chave são passos posteriores sem diagnóstico.",
                        "options": [
                            {
                                "text": "Ler o log da tentativa de partida no journalctl",
                                "isCorrect": true
                            },
                            {
                                "text": "Reinstalar o Agent imediatamente",
                                "isCorrect": false
                            },
                            {
                                "text": "Gerar uma nova application key",
                                "isCorrect": false
                            },
                            {
                                "text": "Desativar o systemd e rodar o processo manualmente",
                                "isCorrect": false
                            }
                        ]
                    }
                ]
            },
            {
                "titulo": "YAML, JSON e shell na configuração",
                "blocks": [
                    {
                        "type": "text",
                        "value": "# YAML, JSON e shell na configuração\n\nO guia da prova cita ler YAML, JSON, Python e shell scripts como conhecimento esperado. Datadog é configurado em YAML e consumido em JSON pela API: essa aula firma os dois formatos e o mínimo de shell pra não tropeçar em nada disso."
                    },
                    {
                        "type": "quote",
                        "value": "O erro clássico cobrado é de **indentação YAML**: dois espaços, sem tab, alinhamento dos filhos. E em JSON, vírgula sobrando. Questão mostra arquivo quebrado e pergunta o motivo."
                    },
                    {
                        "type": "text",
                        "value": "## 1. YAML: o formato da configuração\n\nO `datadog.yaml` e os arquivos de integração são **YAML**: pares chave-valor com hierarquia por indentação.\n\n```yaml\n# Chave simples\nsite: datadoghq.com\n\n# Dois níveis: o filho indenta dois espaços\nlogs_enabled: true\nlogs_config:\n  container_collect_all: true\n\n# Lista: cada item com traço\n# Tags do host\ntags:\n  - env:prod\n  - team:plataforma\n```\n\nRegras que evitam 90% dos erros:\n\n1. **Indentação com espaços**, nunca tab; dois espaços por nível é o costume.\n2. Dois pontos seguido de espaço separa chave de valor.\n3. Listas usam traço no começo da linha do item.\n4. Comentários começam com cerquilha e são ignorados."
                    },
                    {
                        "type": "text",
                        "value": "## 2. O que quebra um YAML\n\nOs três defeitos que a prova usa como distrator:\n\n```yaml\n# Quebrado: mistura de tab e espaço\nlogs_config:\n\tcontainer_collect_all: true   # tab não é indentação válida\n\n# Quebrado: filho desalinhado com o irmão\nlogs_config:\n  container_collect_all: true\n    container_collect_all: true  # nível inventado\n\n# Quebrado: dois pontos seguidos de espaço dentro do valor\nproxy_url: http://proxy.corp: 3128\n# correto (aspas salvam qualquer valor):\nproxy_url: \"http://proxy.corp:3128\"\n```\n\nO Agent não sobe com YAML inválido, e o journal aponta o arquivo e a linha: o diagnóstico da aula anterior."
                    },
                    {
                        "type": "text",
                        "value": "## 3. JSON: o formato da API\n\nA **API do Datadog** recebe e devolve **JSON**: chaves entre aspas, objetos em chaves, listas em colchetes.\n\n```json\n{\n  \"series\": [\n    {\n      \"metric\": \"pedidos.total\",\n      \"points\": [[\"2026-12-05T10:00:00Z\", 42]],\n      \"tags\": [\"env:prod\", \"regiao:sudeste\"]\n    }\n  ]\n}\n```\n\nRegras de leitura: vírgula separa elementos (sem vírgula no último), aspas duplas obrigatórias nas chaves e strings, booleanos e números sem aspas. Corpo de API rejeitado quase sempre é vírgula sobrando ou faltando."
                    },
                    {
                        "type": "table",
                        "value": "[[\"Aspecto\",\"YAML\",\"JSON\"],[\"Uso no Datadog\",\"arquivos de configuração\",\"corpo da API\"],[\"Indentação\",\"define a hierarquia\",\"irrelevante, tudo entre chaves\"],[\"Listas\",\"itens com traço\",\"entre colchetes\"],[\"Comentários\",\"permitidos com cerquilha\",\"não existem\"]]"
                    },
                    {
                        "type": "text",
                        "value": "## 4. Shell: variáveis e encadeamento\n\nDuas peças de shell que aparecem em script de automação do Agent:\n\n```bash\n# Variável de ambiente (export torna visível a processos filhos)\nexport DD_API_KEY=\"sua-chave\"\n\n# Pipe encadeia: saída de um vira entrada do outro\ncat /var/log/datadog/agent.log | grep -i error | wc -l\n```\n\nVariáveis de ambiente com prefixo **DD_** configuram o Agent em contêiner sem tocar arquivo, assunto do módulo de Docker."
                    },
                    {
                        "type": "quote",
                        "value": "Variável de ambiente com DD_ é a forma canônica de configurar o Agent em contêiner: `DD_SITE`, `DD_API_KEY`, `DD_TAGS`. A prova testa essa troca de arquivo pra variável."
                    },
                    {
                        "type": "text",
                        "value": "## 5. Python mínimo\n\nO guia cita Python por causa dos **checks customizados**, que são funções retornando métricas. O mínimo legível:\n\n```python\n# Um check lê o sistema e devolve métrica\ntry:\n    with open(\"/var/run/fila.count\") as arquivo:\n        valor = int(arquivo.read().strip())\nexcept FileNotFoundError:\n    valor = 0\n\nself.gauge(\"fila.pendente\", valor, tags=[\"fila:pagamentos\"])\n```\n\nA prova de fundamentos não pede escrever check; pede saber que check customizado é Python e que o `gauge` publica a métrica."
                    },
                    {
                        "type": "text",
                        "value": "## 6. Resumo da aula\n\n- YAML: hierarquia por indentação de espaços; tab e desalinhamento quebram.\n- JSON: corpo da API; vírgula e aspas são o defeito comum.\n- Variáveis DD_ configuram o Agent sem arquivo, o padrão em contêiner.\n- Check customizado é Python que publica métrica com gauge."
                    }
                ],
                "questions": [
                    {
                        "statement": "O Agent falhou ao iniciar após uma edição no datadog.yaml e o journal aponta erro de parse na linha 12. Qual é a causa mais provável?",
                        "difficulty": "facil",
                        "explanation": "Erro de parse em linha específica é indentação inválida: tab no lugar de espaço ou filho desalinhado. Chave de API errada não impede a partida e rede não dá erro de parse.",
                        "options": [
                            {
                                "text": "Indentação inválida no arquivo YAML",
                                "isCorrect": true
                            },
                            {
                                "text": "Chave de API inválida",
                                "isCorrect": false
                            },
                            {
                                "text": "Falta momentânea de conectividade de rede externa",
                                "isCorrect": false
                            },
                            {
                                "text": "Versão do Python desatualizada",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Como configurar o Agent num contêiner sem editar arquivo de configuração?",
                        "difficulty": "facil",
                        "explanation": "Variáveis de ambiente com prefixo DD_ (como DD_SITE e DD_API_KEY) configuram o Agent em contêiner sem volume de arquivo, o padrão em Docker e Kubernetes.",
                        "options": [
                            {
                                "text": "Variáveis de ambiente com prefixo DD_",
                                "isCorrect": true
                            },
                            {
                                "text": "Editando o datadog.yaml dentro da imagem",
                                "isCorrect": false
                            },
                            {
                                "text": "Passando tudo por argumento de linha de comando",
                                "isCorrect": false
                            },
                            {
                                "text": "Enviando um JSON pela API primeiro",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Qual é a diferença estrutural entre YAML e JSON que mais importa no dia a dia do Datadog?",
                        "difficulty": "medio",
                        "explanation": "No YAML a hierarquia vem da indentação (e tab quebra); no JSON a hierarquia vem das chaves e a indentação é só estética. Configuração é YAML, corpo de API é JSON.",
                        "options": [
                            {
                                "text": "YAML define hierarquia por indentação; JSON por chaves",
                                "isCorrect": true
                            },
                            {
                                "text": "YAML aceita somente listas; JSON aceita somente objetos",
                                "isCorrect": false
                            },
                            {
                                "text": "JSON permite comentários; YAML não",
                                "isCorrect": false
                            },
                            {
                                "text": "YAML exige aspas em toda chave; JSON não",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Uma chamada da API do Datadog devolve erro 400 com o corpo JSON rejeitado. Qual defeito é o mais provável no corpo?",
                        "difficulty": "medio",
                        "explanation": "Corpo JSON rejeitado quase sempre tem vírgula sobrando no último elemento ou faltando entre elementos; aspas simples também são inválidas em JSON. Indentação é irrelevante.",
                        "options": [
                            {
                                "text": "Vírgula sobrando no último elemento da lista",
                                "isCorrect": true
                            },
                            {
                                "text": "Indentação de dois espaços",
                                "isCorrect": false
                            },
                            {
                                "text": "Comentário escrito com cerquilha no meio do conteúdo",
                                "isCorrect": false
                            },
                            {
                                "text": "Chaves na língua errada",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Cenário: o time versionou o datadog.yaml e o arquivo parou de ser aceito após uma edição em que o valor do proxy ganhou dois pontos seguidos de espaço, como em http://proxy.corp: 3128. Qual correção a prova espera?",
                        "difficulty": "dificil",
                        "explanation": "Resolução: dois pontos seguidos de espaço fazem o YAML tentar ler o resto da linha como uma nova chave, e o parse falha; com aspas o valor inteiro vira string e o arquivo volta a valer. Sem espaço depois dos dois pontos o YAML aceita a URL mesmo sem aspas, mas aspas são a prática segura em qualquer valor com caracteres especiais.",
                        "options": [
                            {
                                "text": "Envolver a URL em aspas",
                                "isCorrect": true
                            },
                            {
                                "text": "Trocar os dois pontos por ponto e vírgula",
                                "isCorrect": false
                            },
                            {
                                "text": "Comentar a linha com cerquilha",
                                "isCorrect": false
                            },
                            {
                                "text": "Adicionar traço antes da URL",
                                "isCorrect": false
                            }
                        ]
                    }
                ]
            },
            {
                "titulo": "Rede essencial: IP, portas, TCP/UDP e HTTP",
                "blocks": [
                    {
                        "type": "text",
                        "value": "# Rede essencial: IP, portas, TCP/UDP e HTTP\n\nÚltima aula de fundamentos: o guia da prova lista networking basics incluindo endereços IP e protocolos HTTP, TCP e UDP. Toda a comunicação do Agent com o Datadog é tráfego de saída por esses protocolos, e o troubleshooting sempre passa por aqui."
                    },
                    {
                        "type": "quote",
                        "value": "Decore o par cobrado: **TCP** é confiável e ordenado (HTTP viaja nele), **UDP** é leve sem garantia (DogStatsD usa na 8125). E o Agent só precisa de **saída**: não há porta de entrada aberta no host."
                    },
                    {
                        "type": "text",
                        "value": "## 1. IP: o endereço da máquina\n\nCada interface de rede tem um **endereço IP**. O que importa pra prova:\n\n- **IP público**: roteável na internet; em nuvem, normalmente do balanceador ou NAT.\n- **IP privado**: válido só dentro da rede (VPC, LAN). Hosts conversam entre si por IP privado e saem pra internet pelo gateway.\n\nO hostname que o Agent reporta ao Datadog nasce daí, e a aula de hostname no módulo seguinte volta ao tema: identidade de host em contêiner é pegadinha."
                    },
                    {
                        "type": "text",
                        "value": "## 2. Portas: a porta da aplicação\n\nA porta distingue serviços na mesma máquina: 443 pra HTTPS, 8125 pro DogStatsD, 5002 pra GUI do Agent (só localhost). O operador de Agent encontra três situações:\n\n1. **Porta de escuta local**: o serviço abre e espera conexão (DogStatsD escuta UDP 8125).\n2. **Porta de saída**: o Agent inicia conexões pra 443 do Datadog.\n3. **Porta bloqueada por firewall**: a saída morre e o Agent acumula dados sem enviar.\n\n```bash\n# O que está escutando neste host\nsudo ss -tulnp | grep 8125\n```"
                    },
                    {
                        "type": "table",
                        "value": "[[\"Protocolo\",\"Garantia\",\"Uso típico no Datadog\"],[\"TCP\",\"entrega confiável e ordenada\",\"envio de métricas e logs pro Datadog em HTTPS\"],[\"UDP\",\"entrega sem garantia\",\"DogStatsD na porta 8125\"],[\"HTTP\",\"requisição e resposta sobre TCP\",\"API do Datadog em HTTPS na 443\"],[\"ICMP\",\"mensagens de controle\",\"ping e traceroute no diagnóstico\"]]"
                    },
                    {
                        "type": "text",
                        "value": "## 3. TCP contra UDP\n\n- **TCP** negocia a conexão (three-way handshake), confirma cada byte e retransmite o que se perdeu. Custo maior, garantia total. HTTP e HTTPS viajam em TCP.\n- **UDP** manda o datagrama e esquece: sem handshake, sem confirmação. Overhead mínimo.\n\nO DogStatsD usa **UDP** de propósito: métricas são pequenas, frequentes e a perda ocasional é preferível ao atraso; firewalls que bloqueiam UDP 8125 quebram métricas customizadas sem quebrar o resto."
                    },
                    {
                        "type": "text",
                        "value": "## 4. HTTP e o tráfego do Agent\n\nO Agent fala com o Datadog por **HTTPS** (HTTP sobre TLS): requisição de saída na porta 443 com autenticação pela API key. Três consequências cobradas:\n\n1. **Não há porta de entrada** a abrir no host: a conexão nasce de dentro.\n2. **Proxy corporativo** precisa ser configurado no Agent (assunto do módulo 3).\n3. O caminho é pra `api.<site>` do Datadog, onde `<site>` depende da região (`datadoghq.com`, `datadoghq.eu`)."
                    },
                    {
                        "type": "quote",
                        "value": "Firewall que só libera entrada nada resolve pro Agent: o tráfego é de saída em 443. Questão de rede travada pensa em liberação de saída, não em abrir porta no host."
                    },
                    {
                        "type": "text",
                        "value": "## 5. DNS: o nome antes do IP\n\nO Agent resolve `api.datadoghq.com` por **DNS** antes de conectar. DNS errado é causa de Agent sem conexão com rede aparentemente boa: o nome não vira IP, o HTTPS nunca nasce. O diagnóstico padrão:\n\n```bash\n# O nome resolve?\nnslookup api.datadoghq.com\n\n# A porta de destino responde?\ncurl -sS -o /dev/null -w '%{http_code}\\n' https://api.datadoghq.com\n```"
                    },
                    {
                        "type": "text",
                        "value": "## 6. Resumo da aula\n\n- TCP garante entrega (HTTPS da API); UDP é leve (DogStatsD 8125).\n- O Agent só faz saída em 443; sem porta de entrada no host.\n- DNS resolve o nome do site antes de qualquer conexão.\n- Firewall de saída e proxy são os suspeitos de Agent sem enviar dados."
                    }
                ],
                "questions": [
                    {
                        "statement": "Por que o DogStatsD usa UDP em vez de TCP na porta 8125?",
                        "difficulty": "medio",
                        "explanation": "Métricas são datagramas pequenos e frequentes: UDP evita o custo de handshake e confirmação, e perder uma amostra ocasional é preferível a atrasar o fluxo. TCP custaria mais sem benefício aqui.",
                        "options": [
                            {
                                "text": "São amostras pequenas e frequentes; perder uma é aceitável",
                                "isCorrect": true
                            },
                            {
                                "text": "UDP criptografa todo o dado trafegado por padrão do protocolo",
                                "isCorrect": false
                            },
                            {
                                "text": "TCP não funciona em localhost",
                                "isCorrect": false
                            },
                            {
                                "text": "UDP garante a ordem dos pacotes",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Qual porta o Agent usa pra enviar métricas e logs ao Datadog?",
                        "difficulty": "facil",
                        "explanation": "O Agent fala HTTPS de saída na 443 com a API do Datadog. A 8125 é local do DogStatsD e a 5002 é a GUI do Agent.",
                        "options": [
                            {
                                "text": "443 de saída com HTTPS",
                                "isCorrect": true
                            },
                            {
                                "text": "8125 de saída com UDP",
                                "isCorrect": false
                            },
                            {
                                "text": "5002 de entrada com TCP",
                                "isCorrect": false
                            },
                            {
                                "text": "22 de entrada com SSH",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "O host do Agent está com rede funcionando, mas o Agent não envia dados. O que verificar primeiro?",
                        "difficulty": "medio",
                        "explanation": "O caminho completo é nome virar IP (DNS) e a porta 443 aceitar a conexão. DNS que não resolve impede qualquer envio com rede local boa, e curl confirma as duas etapas de uma vez.",
                        "options": [
                            {
                                "text": "Se o nome do Datadog resolve e a 443 responde",
                                "isCorrect": true
                            },
                            {
                                "text": "Abrir a porta 8125 no firewall de entrada",
                                "isCorrect": false
                            },
                            {
                                "text": "Trocar o protocolo do Agent pra UDP",
                                "isCorrect": false
                            },
                            {
                                "text": "Instalar um balanceador na frente do host",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Qual característica distingue TCP de UDP?",
                        "difficulty": "facil",
                        "explanation": "TCP confirma entrega e ordem com handshake e retransmissão; UDP manda sem garantia nenhuma. Criptografia e compressão não vêm de nenhum dos dois.",
                        "options": [
                            {
                                "text": "TCP confirma entrega e ordem; UDP não garante",
                                "isCorrect": true
                            },
                            {
                                "text": "TCP é sempre mais rápido que UDP em qualquer rede local",
                                "isCorrect": false
                            },
                            {
                                "text": "UDP exige handshake antes dos dados",
                                "isCorrect": false
                            },
                            {
                                "text": "TCP comprime o payload automaticamente",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Cenário: a empresa exige que todo tráfego pra internet passe por proxy corporativo e o Agent parou de enviar dados depois da mudança. Qual a leitura correta do problema?",
                        "difficulty": "dificil",
                        "explanation": "O Agent faz HTTPS de saída que agora precisa atravessar o proxy: sem configurar o proxy no Agent, a saída direta é barrada. A comunicação do DogStatsD é local e a região não mudou com o proxy.",
                        "options": [
                            {
                                "text": "O proxy de saída precisa ser configurado no Agent",
                                "isCorrect": true
                            },
                            {
                                "text": "O DogStatsD precisa trocar a porta local de escuta",
                                "isCorrect": false
                            },
                            {
                                "text": "A região do site precisa ser trocada",
                                "isCorrect": false
                            },
                            {
                                "text": "O Agent precisa de IP fixo no host",
                                "isCorrect": false
                            }
                        ]
                    }
                ]
            }
        ]
    },
    {
        "titulo": "Módulo 2 - O Datadog e o Agent",
        "aulas": [
            {
                "titulo": "A plataforma Datadog e seus produtos",
                "blocks": [
                    {
                        "type": "text",
                        "value": "# A plataforma Datadog e seus produtos\n\nO guia da prova apresenta o Datadog como uma plataforma de observabilidade em nuvem. Antes de instalar qualquer Agent, você precisa do mapa: quais produtos existem, o que cada um faz e como a conta se organiza por região. Esta aula é esse mapa, no tamanho que a prova cobra."
                    },
                    {
                        "type": "quote",
                        "value": "A prova de fundamentos cobra **o produto certo pra cada tarefa**: Infrastructure pra host e host map, Log Management pra log, APM pra trace, monitores pra alerta. E cobra o conceito de **site**: datadoghq.com e datadoghq.eu são lugares separados, com dados e chaves próprias."
                    },
                    {
                        "type": "text",
                        "value": "## 1. SaaS: coleta aqui, dado lá\n\nO Datadog é **SaaS**: não existe servidor Datadog na sua infraestrutura. O que roda no seu lado é o **Agent**, coletando; a plataforma, no lado Datadog, recebe, armazena, indexa e apresenta tudo pelo navegador em `app.<site>`.\n\nEssa divisão organiza a prova inteira: quase todo conteúdo de Infrastructure Development é sobre o lado que roda em você (o Agent e suas chaves), e quase todo conteúdo de visualização é sobre o lado SaaS."
                    },
                    {
                        "type": "text",
                        "value": "## 2. O mapa de produtos\n\nUma conta Datadog reúne produtos que compartilham os mesmos dados e as mesmas tags:\n\n- **Infrastructure**: métricas de host e contêiner, com o **host map** como visão principal.\n- **Log Management**: ingestão, processamento e busca de logs no **Log Explorer**.\n- **APM** (Application Performance Monitoring): traces e saúde de serviços, com spans por requisição.\n- **Dashboards**: telas combinando gráficos, números e listas de qualquer fonte.\n- **Monitores**: condições avaliadas continuamente que disparam alertas.\n- **Security**: detecção de ameaças em logs e avaliação de postura de configuração.\n\nA família cresce (Synthetic Tests, Watchdog, CI Visibility), mas o sexteto acima é o recorte de fundamentos: saber qual produto atende qual pergunta é questão garantida."
                    },
                    {
                        "type": "table",
                        "value": "[[\"Produto\",\"O que entrega\",\"Pergunta que atende\"],[\"Infrastructure\",\"host map e métricas de sistema\",\"qual host está com CPU alta\"],[\"Log Management\",\"busca e pipelines de logs\",\"o que o serviço registrou no erro\"],[\"APM\",\"traces com spans por serviço\",\"onde a requisição demorou\"],[\"Dashboards\",\"gráficos e visões combinadas\",\"qual o panorama agora\"],[\"Monitores\",\"avaliação contínua e alerta\",\"quem avisa quando o limite estoura\"],[\"Security\",\"detecção de ameaças e postura\",\"há sinal de comprometimento\"]]"
                    },
                    {
                        "type": "text",
                        "value": "## 3. Site: a região da conta\n\nAo criar a conta, ela nasce num **site**: `datadoghq.com` (o padrão, região US) ou `datadoghq.eu` (região europeia), entre outros. Três consequências:\n\n1. Os **dados não cruzam sites**: uma conta no site da UE não vê nada que foi enviado pro site US.\n2. Cada site tem **endpoints próprios**: a API da conta europeia mora em `api.datadoghq.eu`.\n3. O Agent precisa saber o site: é a configuração `site` no `datadog.yaml` (ou `DD_SITE` em contêiner), assunto das próximas aulas."
                    },
                    {
                        "type": "code",
                        "value": "```text\napp.datadoghq.com     interface do site US (padrão)\napp.datadoghq.eu      interface do site da UE\napi.datadoghq.eu      endpoint de API do site da UE\n```"
                    },
                    {
                        "type": "quote",
                        "value": "Pegadinha clássica de site: conta criada no datadoghq.eu com Agent enviando pro padrão US. O host simplesmente **nunca aparece na conta**, porque cada site é um mundo separado. A correção é configurar o site, não reinstalar."
                    },
                    {
                        "type": "text",
                        "value": "## 4. O que amarra os produtos: tags\n\nComo visto no módulo 1, o mesmo **conjunto de tags** (host, service, env) viaja em métricas, logs e traces. Por isso os produtos se ligam: do pico no gráfico você pula pros logs daquele serviço naquele minuto, e do alerta do monitor direto pro trace da requisição. Um dashboard pode combinar widgets de produtos diferentes porque tudo consulta o mesmo dado etiquetado."
                    },
                    {
                        "type": "text",
                        "value": "## 5. Resumo da aula\n\n- Datadog é SaaS: Agent coleta do seu lado, plataforma apresenta no navegador.\n- Produtos de fundamentos: Infrastructure, Log Management, APM, Dashboards, Monitores, Security.\n- Site define a região da conta; datadoghq.com e datadoghq.eu são independentes.\n- Tags compartilhadas ligam os produtos entre si."
                    }
                ],
                "questions": [
                    {
                        "statement": "O time quer ver todos os hosts da infraestrutura num mapa, com CPU e memória lado a lado. Qual produto atende?",
                        "difficulty": "facil",
                        "explanation": "O host map é a visão central do produto de Infrastructure: cada retângulo é um host com métricas de sistema. Log Explorer busca eventos, APM segue requisições e monitores avisam; nenhum mapeia hosts.",
                        "options": [
                            {
                                "text": "Infrastructure, com o host map",
                                "isCorrect": true
                            },
                            {
                                "text": "Log Management, com o Log Explorer",
                                "isCorrect": false
                            },
                            {
                                "text": "APM, com a lista de serviços",
                                "isCorrect": false
                            },
                            {
                                "text": "Monitores, com o estado dos alertas",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Uma organização criou a conta no site datadoghq.eu. O que isso significa na prática?",
                        "difficulty": "facil",
                        "explanation": "O site é a região onde a conta existe: datadoghq.eu guarda os dados na Europa, num mundo separado do datadoghq.com, com endpoints e chaves próprios. Não é idioma da interface e não há migração automática entre sites.",
                        "options": [
                            {
                                "text": "Os dados vivem na região europeia, separados do site US",
                                "isCorrect": true
                            },
                            {
                                "text": "A organização migra dados entre sites com um clique quando quiser",
                                "isCorrect": false
                            },
                            {
                                "text": "A conta só enxerga integrações europeias, sem AWS nem Azure",
                                "isCorrect": false
                            },
                            {
                                "text": "O site define o idioma da interface escolhido por cada usuário",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Um pico de latência apareceu no dashboard e o time quer pular direto pro log do serviço afetado no mesmo período. O que permite esse salto?",
                        "difficulty": "medio",
                        "explanation": "Métricas, logs e traces carregam o mesmo conjunto de tags, então a navegação leva ao dado do mesmo contexto sem sair da plataforma. Não há cópia de log dentro de métrica nem anexo manual de arquivo.",
                        "options": [
                            {
                                "text": "As tags compartilhadas ligando métricas, logs e traces",
                                "isCorrect": true
                            },
                            {
                                "text": "A cópia dos logs dentro de cada métrica enviada",
                                "isCorrect": false
                            },
                            {
                                "text": "O encaminhamento de log pelo próprio monitor do alerta",
                                "isCorrect": false
                            },
                            {
                                "text": "O upload manual de arquivo de log anexado ao dashboard",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Qual é o papel dos monitores na plataforma?",
                        "difficulty": "medio",
                        "explanation": "Monitores avaliam dados continuamente e disparam notificação quando a condição é atendida. Coleta e armazenamento são papel do Agent e da plataforma, e DogStatsD é o canal das métricas customizadas.",
                        "options": [
                            {
                                "text": "Avisar quando uma métrica, log ou trace sai do normal",
                                "isCorrect": true
                            },
                            {
                                "text": "Coletar métricas customizadas enviadas por DogStatsD",
                                "isCorrect": false
                            },
                            {
                                "text": "Armazenar os logs brutos coletados pelo Agent",
                                "isCorrect": false
                            },
                            {
                                "text": "Empacotar e instalar o Agent nos hosts da conta",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Cenário: a conta da empresa foi criada no site datadoghq.eu. Um host novo recebeu o Agent com a chave correta e sem configuração de site, e não aparece na lista após uma hora. Qual é a causa mais provável?",
                        "difficulty": "dificil",
                        "explanation": "Sem a configuração de site, o Agent aponta pro datadoghq.com, e os dados não chegam à conta que vive no datadoghq.eu. A correção é definir o site no Agent e reiniciar o serviço; a chave está correta.",
                        "options": [
                            {
                                "text": "O Agent envia pro site padrão US, fora da conta da empresa",
                                "isCorrect": true
                            },
                            {
                                "text": "A API key da organização só funciona em hosts da Europa",
                                "isCorrect": false
                            },
                            {
                                "text": "O host precisa de IP público pra constar na lista",
                                "isCorrect": false
                            },
                            {
                                "text": "O Agent 7 não oferece suporte ao site datadoghq.eu",
                                "isCorrect": false
                            }
                        ]
                    }
                ]
            },
            {
                "titulo": "Instalando o Agent em hosts",
                "blocks": [
                    {
                        "type": "text",
                        "value": "# Instalando o Agent em hosts\n\nCom o mapa da plataforma na mão, começa o lado que roda em você: instalar o Agent nos hosts. Esta aula cobre de onde vem o comando de instalação, o que ele cria no sistema, quais sistemas operacionais são suportados e como manter o Agent atualizado."
                    },
                    {
                        "type": "quote",
                        "value": "Pegadinha certeira da prova: **de onde vem o comando de instalação de uma linha**. Resposta: da página de configuração do Agent dentro da sua conta, já com a API key preenchida. O comando se copia da conta; não se decora endereço de script."
                    },
                    {
                        "type": "text",
                        "value": "## 1. O que o Agent é\n\nO **Datadog Agent** é um software **open source**: o código vive em repositório público da Datadog no GitHub, na linha major 7. Ele roda como serviço no seu host e faz três coisas: coleta métricas de sistema (CPU, memória, disco, rede), executa **integrações** (são mais de 800 disponíveis) e escuta métricas customizadas por DogStatsD.\n\nO consumo é pensado pra não pesar: na ordem de grandeza documentada, uma fração mínima de CPU e pouco mais de uma centena de MB de RAM num host de referência. O Agent não compete com a sua aplicação pelos recursos."
                    },
                    {
                        "type": "text",
                        "value": "## 2. O comando de uma linha\n\nA conta entrega o instalador pronto: você abre a página do Agent nas configurações da organização, escolhe o sistema operacional e copia o comando. A forma dele é sempre parecida:"
                    },
                    {
                        "type": "code",
                        "value": "```bash\n# Forma do comando entregue pela sua conta (copie de lá, com sua chave)\nDD_API_KEY=\"sua-api-key\" DD_SITE=\"datadoghq.com\" \\\n  bash -c \"$(curl -L <endereco-fornecido-pela-sua-conta>)\"\n```\n\nO que importa pra prova não é o endereço do script: é saber que **a chave e o site já vêm no comando**, e que ele instala, configura e sobe o serviço numa etapa só."
                    },
                    {
                        "type": "text",
                        "value": "## 3. Sistemas suportados\n\nO Agent tem pacote oficial pros três grandes ambientes de host:"
                    },
                    {
                        "type": "table",
                        "value": "[[\"Sistema\",\"Formato de instalação\",\"Como o Agent roda\"],[\"Ubuntu e Debian\",\"pacote deb\",\"serviço gerenciado pelo systemd\"],[\"RHEL, CentOS e Amazon Linux\",\"pacote rpm\",\"serviço gerenciado pelo systemd\"],[\"Windows\",\"instalador MSI\",\"serviço do Windows\"],[\"macOS\",\"pacote de instalação\",\"serviço do launchd\"]]"
                    },
                    {
                        "type": "text",
                        "value": "## 4. O que a instalação cria\n\nNum host Linux, o pacote:\n\n1. Instala os binários do Agent, incluindo o comando `datadog-agent`.\n2. Cria o usuário de serviço `dd-agent`, sem shell interativo.\n3. Escreve a configuração em `/etc/datadog-agent/datadog.yaml`, com `api_key` e `site`.\n4. Habilita e inicia o serviço no systemd.\n\nA coleta começa na hora: em poucos minutos o host aparece na lista de Infrastructure com métricas de sistema, sem nenhuma configuração extra."
                    },
                    {
                        "type": "quote",
                        "value": "Instalou, confirme em duas frentes: `sudo datadog-agent status` no terminal mostra os componentes de pé, e a lista de hosts na interface mostra o host novo. A prova espera essa dupla de verificação."
                    },
                    {
                        "type": "text",
                        "value": "## 5. Mantendo atualizado\n\nA recomendação da documentação é acompanhar **cada versão minor e patch da major 7** (7.x.y): essas atualizações trazem correção de bug, correção de segurança e melhoria de checks, sem quebrar configuração. Pular atualização deixa em campo falha já corrigida; já a virada de major, quando existir, merece leitura das notas de mudança antes.\n\nO pacote novo substitui o antigo mantendo o `datadog.yaml` intacto: atualizar não refaz a configuração do host."
                    },
                    {
                        "type": "text",
                        "value": "## 6. Resumo da aula\n\n- O comando de instalação vem da página da conta, com chave e site preenchidos.\n- Suporte oficial: Linux (deb/rpm), Windows (MSI) e macOS; serviço por systemd, serviço do Windows ou launchd.\n- A instalação cria usuário dd-agent, datadog.yaml e serviço habilitado.\n- Agent 7 é open source; a recomendação é atualizar a cada minor e patch."
                    }
                ],
                "questions": [
                    {
                        "statement": "De onde vem o comando de instalação de uma linha do Agent?",
                        "difficulty": "facil",
                        "explanation": "A conta entrega o comando pronto, com a API key da organização e o site já no lugar. Copiar da conta evita erro de chave e de região; não há endereço de script pra decorar.",
                        "options": [
                            {
                                "text": "Da página do Agent na sua conta, com a API key preenchida",
                                "isCorrect": true
                            },
                            {
                                "text": "Do repositório público de pacotes da distribuição Linux",
                                "isCorrect": false
                            },
                            {
                                "text": "Da documentação de produtos, digitando a chave depois",
                                "isCorrect": false
                            },
                            {
                                "text": "Do console do provedor de nuvem onde o host roda",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Qual comando confirma que o Agent está coletando e enviando depois da instalação?",
                        "difficulty": "facil",
                        "explanation": "O status mostra o estado de cada componente do Agent, inclusive o envio ao Datadog. Flare é coleta de diagnóstico pro suporte e enable só habilita a partida do serviço no boot.",
                        "options": [
                            {
                                "text": "datadog-agent status",
                                "isCorrect": true
                            },
                            {
                                "text": "datadog-agent flare",
                                "isCorrect": false
                            },
                            {
                                "text": "systemctl enable datadog-agent",
                                "isCorrect": false
                            },
                            {
                                "text": "journalctl -u datadog-agent",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "O que a instalação do pacote do Agent cria num host Linux?",
                        "difficulty": "medio",
                        "explanation": "O pacote instala o serviço gerenciado pelo systemd e o datadog.yaml em /etc/datadog-agent com chave e site. Não cria contêiner nem cron; o serviço é quem coleta em ciclo contínuo.",
                        "options": [
                            {
                                "text": "Serviço systemd e configuração em /etc/datadog-agent",
                                "isCorrect": true
                            },
                            {
                                "text": "Contêiner Docker com o Agent isolado do host",
                                "isCorrect": false
                            },
                            {
                                "text": "Usuário root com shell liberado e cron de coleta",
                                "isCorrect": false
                            },
                            {
                                "text": "Apenas o binário, sem serviço nem arquivo de config",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Qual é a política recomendada de atualização do Agent 7?",
                        "difficulty": "medio",
                        "explanation": "A recomendação da documentação é manter o Agent atualizado com os minor e patch da major 7, que trazem correções sem quebra de configuração. Esperar quebra ou ano virado deixa falha conhecida em campo.",
                        "options": [
                            {
                                "text": "Acompanhar cada versão minor e patch da major 7",
                                "isCorrect": true
                            },
                            {
                                "text": "Atualizar somente quando um check para de funcionar",
                                "isCorrect": false
                            },
                            {
                                "text": "Permanecer na versão da instalação até a próxima major",
                                "isCorrect": false
                            },
                            {
                                "text": "Atualizar apenas uma vez por ano, em janela fixa",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Cenário: o time de segurança exige auditar o código do que roda nos hosts antes de aprovar a instalação. O que a prova espera como resposta sobre o Agent?",
                        "difficulty": "dificil",
                        "explanation": "O Agent é open source: o código vive em repositório público da Datadog no GitHub, na linha major 7. Qualquer time pode auditar antes de instalar; isso não depende de plano nem de relatório fechado.",
                        "options": [
                            {
                                "text": "O código é aberto e auditável no repositório público",
                                "isCorrect": true
                            },
                            {
                                "text": "O código é fechado, mas há relatório de auditoria pública",
                                "isCorrect": false
                            },
                            {
                                "text": "O código é aberto somente pra clientes com plano enterprise",
                                "isCorrect": false
                            },
                            {
                                "text": "O código é fechado e a auditoria é feita pela própria Datadog",
                                "isCorrect": false
                            }
                        ]
                    }
                ]
            },
            {
                "titulo": "Agent em Docker e Kubernetes",
                "blocks": [
                    {
                        "type": "text",
                        "value": "# Agent em Docker e Kubernetes\n\nA maior parte das cargas atuais roda em contêiner, e o Agent v7 acompanha: existe como imagem oficial pra Docker e como implantação orquestrada no Kubernetes. A lógica muda de um Agent por host virtual pra um Agent por node, enxergando todos os contêineres dele."
                    },
                    {
                        "type": "quote",
                        "value": "Decore as três variáveis do contêiner: **DD_API_KEY** identifica a conta, **DD_SITE** aponta a região de destino e **DD_TAGS** etiqueta tudo que o Agent coleta. A pergunta sobre qual variável configura o site é direta e recorrente."
                    },
                    {
                        "type": "text",
                        "value": "## 1. Um Agent por node\n\nO erro do iniciante é instalar um Agent dentro de cada contêiner de aplicação. O desenho correto é outro: **um Agent por node**, que enxerga todos os contêineres da máquina pelo socket do Docker e pelo sistema de contêineres do host, e coleta métricas de todos. Menos Agent rodando, mesma cobertura de coleta."
                    },
                    {
                        "type": "text",
                        "value": "## 2. A imagem oficial e as variáveis\n\nA imagem oficial do Agent é `gcr.io/datadoghq/agent`. Em contêiner, a configuração vem por variáveis de ambiente com prefixo `DD_`, sem editar arquivo dentro da imagem:"
                    },
                    {
                        "type": "code",
                        "value": "```bash\ndocker run -d --name dd-agent \\\n  -e DD_API_KEY=\"sua-api-key\" \\\n  -e DD_SITE=\"datadoghq.eu\" \\\n  -e DD_TAGS=\"env:prod team:plataforma\" \\\n  -p 8125:8125/udp \\\n  gcr.io/datadoghq/agent:7\n```"
                    },
                    {
                        "type": "table",
                        "value": "[[\"Variável\",\"O que configura\",\"Equivalente no datadog.yaml\"],[\"DD_API_KEY\",\"a chave da conta que recebe os dados\",\"api_key\"],[\"DD_SITE\",\"a região de destino do envio\",\"site\"],[\"DD_TAGS\",\"tags aplicadas a tudo que o Agent coleta\",\"tags\"],[\"DD_HOSTNAME\",\"nome de host reportado à plataforma\",\"hostname\"]]"
                    },
                    {
                        "type": "text",
                        "value": "## 3. DogStatsD no contêiner\n\nA aplicação manda métricas customizadas por UDP na porta 8125 do Agent. Com o Agent em contêiner, é preciso **publicar a porta** (`-p 8125:8125/udp`) ou compartilhar a rede, senão a aplicação não alcança o listener. Num compose com rede compartilhada, basta apontar pro nome do serviço do Agent."
                    },
                    {
                        "type": "quote",
                        "value": "Esquecer o DD_SITE é o erro clássico do contêiner: a imagem parte do padrão US e a conta pode ser de outro site. O contêiner sobe saudável, o status mostra tudo de pé, e os dados nunca chegam na conta certa."
                    },
                    {
                        "type": "text",
                        "value": "## 4. Kubernetes: Helm e Datadog Operator\n\nNum cluster, instalar Agent na mão node por node não se sustenta. As duas formas oficiais de implantação:\n\n- **Helm chart do Datadog**: o chart deixa a implantação pronta a partir de valores declarados num YAML.\n- **Datadog Operator**: um operador que mantém a implantação do Agent no cluster de forma declarativa.\n\nNos dois casos, o essencial é o mesmo e é o que a prova de fundamentos cobra: o Agent roda como **DaemonSet**, um pod de Agent em cada node, coletando os contêineres daquele node. Os detalhes de valores de chart ficam fora do escopo de fundamentos."
                    },
                    {
                        "type": "text",
                        "value": "## 5. Auto-discovery: um adiantamento\n\nCom o Agent por node, ele **descobre** os contêineres que sobem e descem, e pode configurar checks automaticamente a partir de labels e annotations desses contêineres. Esse mecanismo é a auto-discovery, tema do módulo 3; aqui basta saber que ela existe e que quem a executa é o Agent do node."
                    },
                    {
                        "type": "text",
                        "value": "## 6. Resumo da aula\n\n- Um Agent por node cobre todos os contêineres; nada de Agent embutido na imagem da aplicação.\n- Imagem oficial gcr.io/datadoghq/agent com DD_API_KEY, DD_SITE e DD_TAGS; DogStatsD publicado na 8125/udp.\n- No Kubernetes, Helm ou Operator implantam o Agent como DaemonSet.\n- Sem DD_SITE, o envio vai pro site padrão US e a conta certa fica vazia."
                    }
                ],
                "questions": [
                    {
                        "statement": "Qual variável de ambiente aponta o Agent em contêiner para o site datadoghq.eu?",
                        "difficulty": "facil",
                        "explanation": "DD_SITE define a região de destino dos dados, o equivalente à chave site do datadog.yaml. A API key é credencial, não endereço; tags e hostname etiquetam e nomeiam o host.",
                        "options": [
                            {
                                "text": "DD_SITE=datadoghq.eu",
                                "isCorrect": true
                            },
                            {
                                "text": "DD_API_KEY=datadoghq.eu",
                                "isCorrect": false
                            },
                            {
                                "text": "DD_TAGS=site:datadoghq.eu",
                                "isCorrect": false
                            },
                            {
                                "text": "DD_HOSTNAME=datadoghq.eu",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Como o Agent cobre todos os nodes de um cluster Kubernetes?",
                        "difficulty": "facil",
                        "explanation": "O Agent roda como DaemonSet: o Kubernetes garante um pod de Agent em cada node, coletando os contêineres daquele node. A implantação via Helm ou Operator cria essa estrutura; nada de Agent embutido na aplicação.",
                        "options": [
                            {
                                "text": "Um DaemonSet com um pod de Agent por node",
                                "isCorrect": true
                            },
                            {
                                "text": "Um Deployment com um único pod central",
                                "isCorrect": false
                            },
                            {
                                "text": "Um Agent dentro de cada imagem de aplicação",
                                "isCorrect": false
                            },
                            {
                                "text": "Um cronjob que coleta os nodes de hora em hora",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Por que o docker run do Agent publica a porta 8125 em UDP?",
                        "difficulty": "medio",
                        "explanation": "DogStatsD escuta UDP na 8125; publicar a porta permite que apps do host e de outros contêineres enviem métricas customizadas ao Agent. O envio à plataforma é saída em 443 e não passa por essa porta.",
                        "options": [
                            {
                                "text": "Para a aplicação enviar métricas DogStatsD ao Agent",
                                "isCorrect": true
                            },
                            {
                                "text": "Para o Agent receber comandos da interface do Datadog",
                                "isCorrect": false
                            },
                            {
                                "text": "Para o Agent enviar os logs direto pra plataforma",
                                "isCorrect": false
                            },
                            {
                                "text": "Para balancear a coleta entre vários nodes",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "O time quer que todo dado coletado por um host de produção venha com as tags env:prod e team:pagamentos. Como fazer no contêiner do Agent?",
                        "difficulty": "medio",
                        "explanation": "DD_TAGS aplica o conjunto de tags a tudo que o Agent coleta naquele host, de uma vez. Dashboard e monitor leem tags, não as criam; e DD_SITE configura região, não etiqueta.",
                        "options": [
                            {
                                "text": "Definir DD_TAGS com as tags desejadas no contêiner",
                                "isCorrect": true
                            },
                            {
                                "text": "Adicionar as tags manualmente em cada dashboard criado",
                                "isCorrect": false
                            },
                            {
                                "text": "Criar um monitor que aplica tags quando dispara",
                                "isCorrect": false
                            },
                            {
                                "text": "Configurar DD_SITE com o valor env:prod team:pagamentos",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Cenário: o contêiner do Agent sobe saudável com a chave correta, mas o host não aparece na conta criada no site datadoghq.eu, e o docker run não tem variável de site. Qual correção?",
                        "difficulty": "dificil",
                        "explanation": "Sem DD_SITE, a imagem usa o padrão US e os dados vão pro site errado; a correção é declarar a região e recriar o contêiner. A imagem é a mesma pra todos os sites e a porta 8125 é local de DogStatsD.",
                        "options": [
                            {
                                "text": "Recriar o contêiner com DD_SITE=datadoghq.eu",
                                "isCorrect": true
                            },
                            {
                                "text": "Trocar a imagem pra uma versão de região europeia",
                                "isCorrect": false
                            },
                            {
                                "text": "Abrir a porta 8125 no firewall de saída do host",
                                "isCorrect": false
                            },
                            {
                                "text": "Reinstalar com a application key no lugar da API key",
                                "isCorrect": false
                            }
                        ]
                    }
                ]
            },
            {
                "titulo": "API key e application key",
                "blocks": [
                    {
                        "type": "text",
                        "value": "# API key e application key\n\nDuas chaves governam o acesso ao Datadog e a prova as separa o tempo todo. A **API key** diz a que conta os dados pertencem; a **application key** diz o que um usuário pode fazer pela API. Confundir os dois papéis é o erro que o exame mais explora nesta área."
                    },
                    {
                        "type": "quote",
                        "value": "Frase pra não errar: **API key identifica a organização e faz dados ENTRAREM; application key autoriza AÇÕES pela API** (ler, criar e editar recursos). O Agent só precisa da primeira; script e curl precisam das duas juntas."
                    },
                    {
                        "type": "text",
                        "value": "## 1. API key: a identidade da organização\n\nA **API key** é da organização: é ela que o Agent apresenta pra autenticar cada envio de métricas, logs e traces. Quem tiver uma API key válida consegue **enviar dados** pra conta. Por isso ela é configurada uma vez por host (no `datadog.yaml` ou em `DD_API_KEY`) e rotacionada com plano, porque a troca alcança todos os Agents."
                    },
                    {
                        "type": "text",
                        "value": "## 2. Application key: a autorização do usuário\n\nA **application key** é criada por um usuário e autoriza **ações pela API**: ler métricas, listar e criar dashboards, editar monitores, gerenciar integrações. Ela tem escopo de permissões: uma app key pode nascer limitada a leitura, por exemplo. O papel de cada uma fica claro na prática: a API key diz de que organização é a chamada; a application key diz se aquele usuário pode fazer a ação."
                    },
                    {
                        "type": "table",
                        "value": "[[\"Aspecto\",\"API key\",\"Application key\"],[\"Papel\",\"identifica a organização\",\"autoriza ações pela API\"],[\"Direção do poder\",\"dados entram no Datadog\",\"recursos são lidos e alterados\"],[\"Quem usa\",\"Agent e envio de dados\",\"scripts, curl e integrações\"],[\"Dono\",\"a organização\",\"cada usuário cria as suas\"]]"
                    },
                    {
                        "type": "text",
                        "value": "## 3. As duas juntas no curl\n\nChamada de API que lê ou escreve recurso leva as duas: a API key autentica a organização, a application key autoriza a ação do usuário."
                    },
                    {
                        "type": "code",
                        "value": "```bash\n# Listar monitores: API key autentica, app key autoriza\ncurl -X GET \"https://api.datadoghq.com/api/v1/monitor\" \\\n  -H \"DD-API-KEY: ${DD_API_KEY}\" \\\n  -H \"DD-APPLICATION-KEY: ${DD_APP_KEY}\"\n```"
                    },
                    {
                        "type": "text",
                        "value": "## 4. Onde criar e como rotacionar\n\nAs duas chaves são criadas e gerenciadas nas configurações da organização, nas páginas de API Keys e Application Keys. A rotina saudável:\n\n1. **Uma application key por uso**: uma pro script de dashboard, outra pro CI, outra por analista; nomes descritivos.\n2. **Revogar na saída**: analista que sai da empresa tem a app key dele revogada, sem efeito nos demais acessos.\n3. **Rotacionar a API key com plano**: ao trocar, todos os Agents precisam receber a nova antes de a antiga ser desativada."
                    },
                    {
                        "type": "quote",
                        "value": "Script com API key válida retornando 403 ao ler um dashboard? Falta a application key: a API key autentica a organização, mas quem autoriza ler e escrever recursos é a app key do usuário."
                    },
                    {
                        "type": "text",
                        "value": "## 5. Boas práticas de segredo\n\nChave não vai pra repositório de código: variável de ambiente no host, secret no orquestrador, cofre na empresa. Se a chave já foi commitada, o procedimento é rotacionar, não apenas apagar o histórico, porque a chave exposta já valeu até a troca."
                    },
                    {
                        "type": "text",
                        "value": "## 6. Resumo da aula\n\n- API key: da organização, autentica a entrada de dados; usada pelo Agent.\n- Application key: do usuário, autoriza ações de leitura e escrita pela API.\n- Curl de recurso usa as duas juntas; criar e revogar fica nas configurações da organização.\n- Vazou API key: rotacionar e atualizar todos os Agents."
                    }
                ],
                "questions": [
                    {
                        "statement": "Qual chave o Datadog Agent usa pra autenticar o envio de métricas do host?",
                        "difficulty": "facil",
                        "explanation": "O Agent só precisa da API key: ela identifica a organização e autentica a entrada de dados. A application key autoriza ações de API, papel de script e automação, não de coleta.",
                        "options": [
                            {
                                "text": "A API key da organização",
                                "isCorrect": true
                            },
                            {
                                "text": "A application key do usuário logado",
                                "isCorrect": false
                            },
                            {
                                "text": "As duas juntas, sempre em par",
                                "isCorrect": false
                            },
                            {
                                "text": "Nenhuma, o Agent usa certificado",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Qual frase define corretamente a application key?",
                        "difficulty": "facil",
                        "explanation": "A application key concede a um usuário as permissões de agir pela API: ler, criar e editar recursos. Identificar a organização no envio de dados é papel da API key.",
                        "options": [
                            {
                                "text": "Autoriza ações de leitura e escrita pela API",
                                "isCorrect": true
                            },
                            {
                                "text": "Identifica a organização nos envios do Agent",
                                "isCorrect": false
                            },
                            {
                                "text": "Criptografa os dados em trânsito até o site",
                                "isCorrect": false
                            },
                            {
                                "text": "Define a região onde a conta foi criada",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Um curl lista os monitores da conta pela API. Quais credenciais ele precisa?",
                        "difficulty": "medio",
                        "explanation": "Ler recurso pela API exige a API key, que autentica a organização, e a application key, que autoriza a ação. Só a API key serve pra enviar dados; só a app key não autentica a organização.",
                        "options": [
                            {
                                "text": "API key e application key juntas",
                                "isCorrect": true
                            },
                            {
                                "text": "Somente a API key da organização",
                                "isCorrect": false
                            },
                            {
                                "text": "Somente a application key do usuário",
                                "isCorrect": false
                            },
                            {
                                "text": "Usuário e senha da conta com 2FA",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "A API key da organização vazou num repositório público. Qual é o procedimento correto?",
                        "difficulty": "medio",
                        "explanation": "Quem tem a API key consegue enviar dados à conta, então o caminho é gerar outra, distribuir aos Agents e revogar a exposta. Revogar app keys não resolve, e a chave não é presa ao host de origem.",
                        "options": [
                            {
                                "text": "Rotacionar a chave e atualizar todos os Agents",
                                "isCorrect": true
                            },
                            {
                                "text": "Revogar só as application keys dos scripts",
                                "isCorrect": false
                            },
                            {
                                "text": "Trocar o hostname dos hosts pra se proteger",
                                "isCorrect": false
                            },
                            {
                                "text": "Nada, a chave só funciona no host que a gerou",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Cenário: um analista saiu da empresa e mantinha um script pessoal que criava dashboards pela API com a application key dele. O que fazer sem afetar o resto?",
                        "difficulty": "dificil",
                        "explanation": "A app key pertence ao usuário: revogá-la nas configurações da organização corta o acesso do script sem tocar nos Agents nem nos demais usuários. Rotacionar a API key é resposta pra vazamento da chave da organização.",
                        "options": [
                            {
                                "text": "Revogar a application key dele nas configurações",
                                "isCorrect": true
                            },
                            {
                                "text": "Rotacionar a API key em todos os Agents da conta",
                                "isCorrect": false
                            },
                            {
                                "text": "Recriar a conta em outro site pra isolar o acesso",
                                "isCorrect": false
                            },
                            {
                                "text": "Reinstalar o Agent nos hosts usados pelo script",
                                "isCorrect": false
                            }
                        ]
                    }
                ]
            },
            {
                "titulo": "Rodando o Agent: status, hostname e processo",
                "blocks": [
                    {
                        "type": "text",
                        "value": "# Rodando o Agent: status, hostname e processo\n\nAgent instalado, começa a rotina operacional: conferir se está saudável, saber que nome ele reporta pra plataforma e entender como o processo vive no sistema. Esta aula fecha o módulo com os comandos de verificação e a pegadinha do hostname em contêiner."
                    },
                    {
                        "type": "quote",
                        "value": "Três comandos, três papéis: **status** dá o retrato completo do Agent, **health** dá o veredito rápido por componente e **flare** coleta diagnóstico pra enviar ao suporte. E hostname de contêiner muda a cada recriação: a prova cobra como fixar."
                    },
                    {
                        "type": "text",
                        "value": "## 1. datadog-agent status\n\nO `status` é o retrato completo do interior do Agent. Na saída aparecem as seções que a prova cita:\n\n- **Runner**: os checks em execução, cada integração com seu estado e a última coleta.\n- **Forwarder**: as filas e o envio de dados ao Datadog, o lugar de olhar quando nada chega.\n- **DogStatsD**: se o listener de métricas customizadas está de pé.\n- **Logs Agent**: o pipeline de coleta de logs, quando habilitado.\n\nO retrato completo já se chamou `info` nos tempos do Agent 5; no Agent 7 o subcomando é um só: `status`."
                    },
                    {
                        "type": "code",
                        "value": "```bash\n# Retrato completo: runner, checks, forwarder, DogStatsD\nsudo datadog-agent status\n\n# Veredito curto de saúde por componente\nsudo datadog-agent health\n```"
                    },
                    {
                        "type": "text",
                        "value": "## 2. health: o veredito rápido\n\nO `health` responde uma pergunta só: cada subsistema está ok ou não, numa saída curta. É o formato certo pra automação, um script de vigilância que só quer saber se o Agent está vivo e inteiro. Quando a resposta é não, o próximo passo é o `status` pra achar o componente doente."
                    },
                    {
                        "type": "text",
                        "value": "## 3. Como o Agent resolve o hostname\n\nO hostname é a identidade do host na plataforma: métricas, logs e a lista de Infrastructure pendem dele. A resolução, em ordem de preferência:\n\n1. **Valor configurado**: `hostname` no `datadog.yaml` ou `DD_HOSTNAME` no contêiner.\n2. **Hostname do sistema operacional**: o nome do host onde o Agent roda.\n3. **Fallbacks de nuvem e arquivo**: nome da instância em provedores e entradas locais do sistema.\n\nEm host físico ou VM estável, o padrão funciona. O problema é o contêiner: o hostname do sistema de um contêiner é o **id do contêiner**, que muda a cada recriação."
                    },
                    {
                        "type": "text",
                        "value": "## 4. Fixando o hostname\n\nQuando o nome gerado é instável, fixe um nome próprio:"
                    },
                    {
                        "type": "code",
                        "value": "```yaml\n# datadog.yaml do host; em contêiner, DD_HOSTNAME=web-01\nhostname: web-01\n```"
                    },
                    {
                        "type": "table",
                        "value": "[[\"Situação\",\"Hostname reportado\",\"Efeito\"],[\"Host físico ou VM estável\",\"hostname do sistema\",\"estável, nada a fazer\"],[\"Contêiner sem configuração\",\"id do contêiner\",\"muda a cada recriação\"],[\"Contêiner com DD_HOSTNAME\",\"valor fixo definido\",\"histórico contínuo\"],[\"Instância de nuvem recriada\",\"nome novo da instância\",\"host novo na plataforma\"]]"
                    },
                    {
                        "type": "text",
                        "value": "## 5. O processo e o serviço\n\nNo Linux, o Agent roda como serviço do systemd com o usuário `dd-agent`, retomando o que o módulo 1 ensinou: `systemctl status` pra ver o serviço, `restart` depois de editar configuração, `journalctl -u datadog-agent` pra ler o log da partida. Os logs do próprio Agent ficam em `/var/log/datadog`. De bônus, existe uma GUI local do Agent na porta 5002, acessível só de localhost."
                    },
                    {
                        "type": "quote",
                        "value": "Automação pede resposta curta: `datadog-agent health`. Olho humano investigando: `datadog-agent status`. A pergunta da prova sobre qual comando mostra checks e forwarder tem resposta única: status."
                    },
                    {
                        "type": "text",
                        "value": "## 6. Resumo da aula\n\n- status: retrato completo; info era o nome do Agent 5 e não existe no 7.\n- health: veredito curto por componente, ideal pra script de automação.\n- Hostname: valor configurado, depois sistema, depois fallbacks; contêiner sem configuração muda a cada recriação.\n- Fixar hostname com hostname no datadog.yaml ou DD_HOSTNAME; o serviço vive no systemd."
                    }
                ],
                "questions": [
                    {
                        "statement": "Qual comando mostra o retrato completo do Agent, com runner, checks e forwarder?",
                        "difficulty": "facil",
                        "explanation": "O status detalha cada componente: checks em execução, forwarder de envio, DogStatsD e pipelines. Health resume a saúde, flare é coleta pro suporte e systemctl mostra o serviço, não o interior do Agent.",
                        "options": [
                            {
                                "text": "datadog-agent status",
                                "isCorrect": true
                            },
                            {
                                "text": "datadog-agent health",
                                "isCorrect": false
                            },
                            {
                                "text": "datadog-agent flare",
                                "isCorrect": false
                            },
                            {
                                "text": "systemctl status datadog-agent",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "O hostname de um Agent em contêiner muda a cada recriação e quebra o histórico do host. Como fixar?",
                        "difficulty": "facil",
                        "explanation": "O contêiner novo ganha id novo e o Agent reporta esse id como hostname; fixar DD_HOSTNAME mantém o nome entre recriações. Porta publicada e usuário do processo não afetam o nome reportado.",
                        "options": [
                            {
                                "text": "Definir DD_HOSTNAME com um nome estável",
                                "isCorrect": true
                            },
                            {
                                "text": "Publicar a porta 8125 no docker run",
                                "isCorrect": false
                            },
                            {
                                "text": "Rodar o Agent com usuário root no host",
                                "isCorrect": false
                            },
                            {
                                "text": "Trocar o nome do serviço no systemd",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "O que aparece na saída do datadog-agent status?",
                        "difficulty": "medio",
                        "explanation": "O status é o retrato interno do Agent: runner com checks, forwarder com filas e envio, DogStatsD e pipeline de logs. Ele não expõe chaves nem plota gráficos históricos da plataforma.",
                        "options": [
                            {
                                "text": "Checks em execução, forwarder e DogStatsD",
                                "isCorrect": true
                            },
                            {
                                "text": "A senha da conta e as chaves em texto plano",
                                "isCorrect": false
                            },
                            {
                                "text": "O gráfico de CPU e RAM das últimas horas",
                                "isCorrect": false
                            },
                            {
                                "text": "A lista de usuários com application key ativa",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Qual é a diferença prática entre datadog-agent health e datadog-agent status?",
                        "difficulty": "medio",
                        "explanation": "Health devolve um veredito curto por subsistema, ideal pra checagem automatizada; status abre o detalhe de checks, forwarder e filas pra leitura humana. Nenhum dos dois reinicia o Agent nem move dados.",
                        "options": [
                            {
                                "text": "Health resume a saúde; status detalha cada componente",
                                "isCorrect": true
                            },
                            {
                                "text": "Health reinicia o Agent; status apenas lê o estado",
                                "isCorrect": false
                            },
                            {
                                "text": "Health envia dados; status recebe da plataforma",
                                "isCorrect": false
                            },
                            {
                                "text": "Health roda no Windows; status roda no Linux",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Cenário: o time recria os contêineres do Agent toda noite e, no dia seguinte, o dashboard mostra hosts novos com histórico zerado. Qual é a causa e a correção?",
                        "difficulty": "dificil",
                        "explanation": "Contêiner recriado ganha id novo, o Agent reporta esse id como hostname e a plataforma enxerga um host novo com histórico zerado. Fixar o hostname com DD_HOSTNAME mantém a identidade; chave, buffer e site não mudam o nome.",
                        "options": [
                            {
                                "text": "Hostname vem do id do contêiner; fixar com DD_HOSTNAME",
                                "isCorrect": true
                            },
                            {
                                "text": "A API key expira a cada recriação; é preciso gerar chave nova",
                                "isCorrect": false
                            },
                            {
                                "text": "O forwarder perde a fila na parada; aumentar o buffer do Agent",
                                "isCorrect": false
                            },
                            {
                                "text": "O site se perde ao recriar; declarar DD_SITE no arquivo compose",
                                "isCorrect": false
                            }
                        ]
                    }
                ]
            }
        ]
    },
    {
        "titulo": "Módulo 3 - Configuração de rede do Agent",
        "aulas": [
            {
                "titulo": "O arquivo datadog.yaml",
                "blocks": [
                    {
                        "type": "text",
                        "value": "# O arquivo datadog.yaml\n\nToda a configuração de rede e coleta do Agent nasce de um arquivo YAML. Esta aula destrava a anatomia do `datadog.yaml`, o papel do diretório `conf.d` nas integrações, a ordem de leitura das configurações e o passo que todo mundo esquece: reiniciar o serviço pra valer."
                    },
                    {
                        "type": "quote",
                        "value": "A prova cobra três coisas daqui: **pra que serve cada chave principal** (`site`, `api_key`, `tags`), **onde entra a config de integração** (`conf.d`) e que **variável `DD_` ganha do arquivo**. E editar sem reiniciar é o erro mais cobrado da trilha."
                    },
                    {
                        "type": "text",
                        "value": "## 1. Anatomia do arquivo\n\nNo Linux, o arquivo principal mora em `/etc/datadog-agent/datadog.yaml`. Ele é um YAML comentado: quase toda opção vem explicada e desativada, e você ativa o que precisa. As chaves que a prova pergunta:\n\n- `api_key`: autentica o host na plataforma. Sem ela o Agent coleta e não envia.\n- `site`: define a região e, com ela, os endpoints de destino (padrão `datadoghq.com`; existe `datadoghq.eu`, entre outros).\n- `tags`: host tags aplicadas a todas as métricas daquele host.\n- `hostname`: nome reportado ao Datadog, no lugar da detecção automática.\n- `logs_config`: comportamento da coleta de logs.\n- `apm_config`: recebimento de traces e envio de APM."
                    },
                    {
                        "type": "code",
                        "value": "```yaml\n# /etc/datadog-agent/datadog.yaml (trecho com o essencial)\napi_key: \"sua-chave-de-api\"\nsite: datadoghq.com\n\ntags:\n  - env:prod\n  - team:plataforma\n\nhostname: web-prod-01\n\nlogs_config:\n  container_collect_all: true\n\napm_config:\n  enabled: true\n  apm_non_local_traffic: true\n```"
                    },
                    {
                        "type": "table",
                        "value": "[[\"Chave\",\"O que controla\"],[\"api_key\",\"autentica o host na plataforma\"],[\"site\",\"região e endpoints de destino\"],[\"tags\",\"host tags aplicadas às métricas do host\"],[\"hostname\",\"nome reportado no lugar do detectado\"],[\"logs_config\",\"coleta de logs, inclusive de contêineres\"],[\"apm_config\",\"recebimento e envio de traces\"]]"
                    },
                    {
                        "type": "text",
                        "value": "## 2. conf.d: um arquivo por integração\n\nO `datadog.yaml` cuida do Agent; as **integrações** moram no diretório `/etc/datadog-agent/conf.d`, num subdiretório por check: `conf.d/redisdb.d/conf.yaml`, `conf.d/apache.d/conf.yaml` e assim por diante.\n\nCada instalação já traz um `conf.yaml.example` de exemplo. Habilitar um check é copiar o exemplo pra `conf.yaml`, ajustar conexão e credencial e reiniciar o Agent. Sem esse arquivo, a integração existe no catálogo mas não roda no seu host."
                    },
                    {
                        "type": "code",
                        "value": "```bash\n# Habilitar o check do Redis no host\nsudo cp /etc/datadog-agent/conf.d/redisdb.d/conf.yaml.example \\\n        /etc/datadog-agent/conf.d/redisdb.d/conf.yaml\n\nsudo vi /etc/datadog-agent/conf.d/redisdb.d/conf.yaml\nsudo systemctl restart datadog-agent\n```"
                    },
                    {
                        "type": "text",
                        "value": "## 3. Ordem de leitura\n\nO Agent lê a configuração na partida do serviço, nesta lógica:\n\n1. **Variáveis de ambiente** com prefixo `DD_` (`DD_SITE`, `DD_API_KEY`, `DD_TAGS`) têm **precedência** sobre o que está no `datadog.yaml`.\n2. O `datadog.yaml` fornece o resto do comportamento global.\n3. Cada check monta sua configuração a partir do arquivo correspondente em `conf.d`.\n\nA consequência prática: quando um valor parece ser ignorado, procure a variável `DD_` correspondente no ambiente do serviço (unit do systemd, definição do contêiner). Ela está ganhando do arquivo."
                    },
                    {
                        "type": "quote",
                        "value": "Pegadinha dupla de prova: o `datadog.yaml` editado só vale **depois do restart**, e uma variável `DD_` definida no ambiente **sobrescreve** o arquivo. Questão clássica: mudou no arquivo, nada mudou na prática, por quê?"
                    },
                    {
                        "type": "text",
                        "value": "## 4. Reiniciar e conferir\n\nReiniciar o serviço é parte da configuração, não um extra. Depois do restart, o próprio `datadog-agent status` confirma qual arquivo foi lido: a seção de caminhos mostra o `datadog.yaml` em uso e o diretório `conf.d`."
                    },
                    {
                        "type": "code",
                        "value": "```bash\n# Aplicar e conferir\nsudo systemctl restart datadog-agent\nsudo datadog-agent status | grep -A3 \"Paths\"\n```\n\nA saída traz `Config File: /etc/datadog-agent/datadog.yaml` e `conf.d: /etc/datadog-agent/conf.d`. Se você editou um arquivo e o status mostra outro caminho, achou o problema."
                    },
                    {
                        "type": "text",
                        "value": "## 5. Resumo da aula\n\n- `datadog.yaml` em `/etc/datadog-agent`: comportamento global (chave, site, tags, hostname, logs, APM).\n- `conf.d/<check>.d/conf.yaml`: um arquivo por integração, copiado do example.\n- Variável `DD_` no ambiente ganha do arquivo; restart aplica qualquer mudança.\n- `datadog-agent status` mostra os caminhos de configuração em uso."
                    }
                ],
                "questions": [
                    {
                        "statement": "Qual arquivo concentra a configuração principal do Datadog Agent em um host Linux?",
                        "difficulty": "facil",
                        "explanation": "O arquivo principal é o datadog.yaml, em /etc/datadog-agent. O conf.d guarda as integrações, o agent.log é log e datadog.conf não existe no Agent v7.",
                        "options": [
                            {
                                "text": "/etc/datadog-agent/datadog.yaml",
                                "isCorrect": true
                            },
                            {
                                "text": "/etc/datadog-agent/conf.d/conf.yaml",
                                "isCorrect": false
                            },
                            {
                                "text": "/var/log/datadog/agent.log",
                                "isCorrect": false
                            },
                            {
                                "text": "/opt/datadog-agent/datadog.conf",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Para que serve o diretório conf.d dentro de /etc/datadog-agent?",
                        "difficulty": "facil",
                        "explanation": "Cada integração tem seu subdiretório em conf.d com um conf.yaml próprio, definindo instâncias e credenciais do check. Logs vão para /var/log/datadog e os checks em Python vivem em checks.d.",
                        "options": [
                            {
                                "text": "Guardar o conf.yaml de cada integração",
                                "isCorrect": true
                            },
                            {
                                "text": "Guardar os logs das integrações em disco local",
                                "isCorrect": false
                            },
                            {
                                "text": "Guardar as chaves de API usadas pelo Agent",
                                "isCorrect": false
                            },
                            {
                                "text": "Guardar os binários dos checks em Python",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Um host tem site: datadoghq.eu no datadog.yaml, mas o serviço do Agent roda com DD_SITE=datadoghq.com no ambiente. Qual região o Agent usa?",
                        "difficulty": "medio",
                        "explanation": "Variáveis de ambiente com prefixo DD_ têm precedência sobre o datadog.yaml, então o Agent envia para datadoghq.com. Não há rejeição nem envio duplo: um só valor vence.",
                        "options": [
                            {
                                "text": "datadoghq.com, pois a variável DD_ ganha do arquivo",
                                "isCorrect": true
                            },
                            {
                                "text": "datadoghq.eu, pois o datadog.yaml tem prioridade",
                                "isCorrect": false
                            },
                            {
                                "text": "Nenhuma: o Agent rejeita a configuração conflitante",
                                "isCorrect": false
                            },
                            {
                                "text": "As duas: o Agent envia dados para os dois sites",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "O time adiciona env:prod e team:plataforma na chave tags do datadog.yaml e reinicia o serviço. O que acontece com essas tags?",
                        "difficulty": "medio",
                        "explanation": "A chave tags define host tags: elas são aplicadas a todas as métricas e dados daquele host. Não criam hosts separados nem ficam restritas a um único check.",
                        "options": [
                            {
                                "text": "Viram host tags aplicadas a todas as métricas do host",
                                "isCorrect": true
                            },
                            {
                                "text": "Valem só para o check de sistema, sem efeito nas demais",
                                "isCorrect": false
                            },
                            {
                                "text": "São enviadas apenas para os logs coletados no host",
                                "isCorrect": false
                            },
                            {
                                "text": "Criam hosts separados por tag na lista de infraestrutura",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Cenário: a porta do DogStatsD foi trocada para 9125 no datadog.yaml e o serviço reiniciado. As métricas customizadas da aplicação pararam de chegar no Datadog; o resto do host segue normal. Qual é a causa mais provável?",
                        "difficulty": "dificil",
                        "explanation": "O Agent passou a escutar na 9125, mas a aplicação continua enviando para a 8125, onde nada mais escuta: cliente e Agent precisam da mesma porta UDP. O arquivo permite a troca e o protocolo continua UDP.",
                        "options": [
                            {
                                "text": "A aplicação segue enviando para a 8125, onde nada escuta",
                                "isCorrect": true
                            },
                            {
                                "text": "O DogStatsD exige reinício do host para trocar de porta",
                                "isCorrect": false
                            },
                            {
                                "text": "O datadog.yaml não permite alterar a porta do DogStatsD",
                                "isCorrect": false
                            },
                            {
                                "text": "O Agent troca o DogStatsD de UDP para TCP na nova porta",
                                "isCorrect": false
                            }
                        ]
                    }
                ]
            },
            {
                "titulo": "Portas e IP de destino do Datadog",
                "blocks": [
                    {
                        "type": "text",
                        "value": "# Portas e IP de destino do Datadog\n\nO guia da prova cita nominalmente Datadog ports e Datadog IP addresses. Esta aula organiza os dois: quais portas o Agent abre no host, pra onde ele conecta de saída e por que a resposta certa quase sempre é liberar por DNS em vez de IP fixo."
                    },
                    {
                        "type": "quote",
                        "value": "Decore o par de portas locais (**8125/UDP DogStatsD** e **5002/TCP GUI**) e o fato central: **toda a entrega ao Datadog é saída em 443/TCP**. Na dúvida entre liberar por IP fixo ou por DNS, a prova espera DNS, porque os ranges mudam."
                    },
                    {
                        "type": "text",
                        "value": "## 1. Só saída, sempre criptografada\n\nA regra que organiza tudo: **o tráfego é sempre iniciado pelo Agent** na direção do Datadog. O Datadog nunca abre sessão de volta para o seu host. Tudo viaja em SSL.\n\nNa prática, a porta de saída que importa é **443/TCP**: métricas, APM, processos e contêineres saem por ali. O único reforço típico é **123/UDP** pro NTP, porque relógio fora de hora quebra timestamp de métrica.\n\nConsequência pro firewall: não existe porta de entrada a abrir no host do Agent. Regra de saída é o que se negocia com a rede."
                    },
                    {
                        "type": "text",
                        "value": "## 2. Pra onde vai cada produto\n\nO Agent resolve vários domínios de intake sob o domínio do seu **site**. Os que valem memorizar, para `site: datadoghq.com`:\n\n- `api.datadoghq.com`: chamadas de API, como a validação da API key.\n- `<versão>-app.agent.datadoghq.com`: os payloads principais do Agent, com prefixo da versão, por exemplo `7-31-0-app.agent.datadoghq.com`.\n- `agent-http-intake.logs.datadoghq.com`: logs por HTTPS.\n- `trace.agent.datadoghq.com`: traces do APM.\n- `process.datadoghq.com`: contêineres e processos ao vivo.\n\nTrocou o `site`, trocam os destinos: o mesmo Agent com `site: datadoghq.eu` fala com os equivalentes em `datadoghq.eu`."
                    },
                    {
                        "type": "table",
                        "value": "[[\"Domínio de destino\",\"O que recebe\"],[\"api.<site>\",\"chamadas de API e validação da chave\"],[\"<versão>-app.agent.<site>\",\"métricas e payloads do Agent\"],[\"agent-http-intake.logs.<site>\",\"logs enviados por HTTPS\"],[\"trace.agent.<site>\",\"traces e dados do APM\"],[\"process.<site>\",\"contêineres e processos ao vivo\"]]"
                    },
                    {
                        "type": "text",
                        "value": "## 3. Portas de escuta local\n\nDe entrada, o Agent só escuta localmente, pros serviços do próprio host entregarem dados a ele:\n\n- **8125/UDP**: DogStatsD, ligado em localhost por padrão.\n- **8126/TCP**: receiver de traces do APM.\n- **5002/TCP**: GUI do Agent no navegador. Vem ligada em Windows e macOS; no Linux é preciso definir `GUI_port` no `datadog.yaml`.\n\nEssas portas não precisam estar abertas pra rede externa. O DogStatsD só aceita de outros hosts se você ativar `dogstatsd_non_local_traffic`, e aí sim a 8125 passa a escutar além do localhost."
                    },
                    {
                        "type": "code",
                        "value": "```bash\n# O que o Agent escuta neste host\nsudo ss -tulnp | grep -E '8125|8126|5002'\n```"
                    },
                    {
                        "type": "text",
                        "value": "## 4. Datadog IP addresses\n\nTodos os domínios acima são registros CNAME apontando para um conjunto de IPs, publicado em JSON pela página oficial `https://ip-ranges.datadoghq.com` (cada site tem a sua, como `ip-ranges.datadoghq.eu`). O JSON tem versão, data de modificação e seções por produto: `agents`, `api`, `apm`, `logs`, `process`.\n\nO detalhe que a prova explora: **os ranges mudam** com operação e manutenção de rede. Quem libera firewall por IP fixo hoje quebra amanhã sem mexer em nada no host. Por isso a recomendação prática é liberar por domínio/DNS; a página de IP ranges fica como referência para o caso em que a política da empresa só aceita liberação por IP, e aí todos os ranges publicados entram na lista, não só uma parte."
                    },
                    {
                        "type": "quote",
                        "value": "Questão garantida: o time liberou um punhado de IPs fixos e, semanas depois, o Agent parou de enviar sem nenhuma mudança no host. Resposta: os ranges do Datadog mudam; a liberação correta acompanha o DNS (ou a lista completa e atualizada de ip-ranges)."
                    },
                    {
                        "type": "text",
                        "value": "## 5. Quando a rede cai no meio do caminho\n\nO Agent não descarta dados na primeira falha: o **forwarder** guarda as transações em memória pra reenviar quando a rede volta, com limites configuráveis (`forwarder_retry_queue_payloads_max_size`). Da versão 7.27 em diante, dá pra deixar o Agent persistir essas transações em disco quando a memória enche.\n\nÉ por isso que uma queda curta de rede costuma aparecer como um buraco pequeno no gráfico, e não como perda total: os dados atrasam e chegam."
                    },
                    {
                        "type": "text",
                        "value": "## 6. Resumo da aula\n\n- Entrega ao Datadog: saída em 443/TCP, sempre iniciada pelo Agent, sempre SSL.\n- Local: 8125/UDP DogStatsD, 8126/TCP APM, 5002/TCP GUI.\n- Destinos dependem do `site`: api, app.agent, intake de logs, trace, process.\n- IP ranges mudam: libere por DNS; ip-ranges.<site> é a referência oficial.\n- Forwarder buffera e reenvia quando a rede volta."
                    }
                ],
                "questions": [
                    {
                        "statement": "Qual porta e protocolo o DogStatsD usa por padrão no host do Agent?",
                        "difficulty": "facil",
                        "explanation": "O DogStatsD escuta UDP na 8125, ligado em localhost por padrão. A 5002 é a GUI e a 443 é a saída HTTPS do Agent.",
                        "options": [
                            {
                                "text": "UDP na porta 8125",
                                "isCorrect": true
                            },
                            {
                                "text": "TCP na porta 8125",
                                "isCorrect": false
                            },
                            {
                                "text": "UDP na porta 5002",
                                "isCorrect": false
                            },
                            {
                                "text": "TCP na porta 443",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Qual porta o Agent usa para enviar métricas, APM e processos ao Datadog?",
                        "difficulty": "facil",
                        "explanation": "Praticamente todo o tráfego do Agent ao Datadog sai por 443/TCP com SSL. A 8125 é local do DogStatsD e a 123/UDP é NTP.",
                        "options": [
                            {
                                "text": "443/TCP de saída",
                                "isCorrect": true
                            },
                            {
                                "text": "8125/UDP de saída",
                                "isCorrect": false
                            },
                            {
                                "text": "5002/TCP de entrada",
                                "isCorrect": false
                            },
                            {
                                "text": "123/UDP de saída",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "O time de rede quer liberar o firewall do host do Agent usando apenas um punhado de IPs fixos. Qual a recomendação da documentação do Datadog?",
                        "difficulty": "medio",
                        "explanation": "Os domínios do Datadog apontam para conjuntos de IPs que variam com o tempo, então liberar poucos IPs fixos quebra o envio sem aviso. A recomendação é liberação por domínio/DNS, com a página ip-ranges como referência quando a política exigir IP.",
                        "options": [
                            {
                                "text": "Liberar por domínio/DNS, pois os ranges mudam com o tempo",
                                "isCorrect": true
                            },
                            {
                                "text": "Liberar alguns IPs do ip-ranges e revisar a cada ano",
                                "isCorrect": false
                            },
                            {
                                "text": "Liberar somente o IP do endpoint api e bloquear o restante",
                                "isCorrect": false
                            },
                            {
                                "text": "Solicitar ao suporte um IP dedicado fixo para a sua org",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Qual afirmação sobre as portas de escuta local do Agent está correta?",
                        "difficulty": "medio",
                        "explanation": "A GUI atende em 5002/TCP no navegador e o receiver de traces em 8126/TCP. A 8125 é UDP do DogStatsD e a 443 não é porta de escuta do Agent, e sim de saída.",
                        "options": [
                            {
                                "text": "A GUI atende na 5002 e o receiver de APM na 8126",
                                "isCorrect": true
                            },
                            {
                                "text": "A GUI do Agent atende na 8125 em UDP para métricas",
                                "isCorrect": false
                            },
                            {
                                "text": "O DogStatsD escuta na 5002 aberta para a rede externa",
                                "isCorrect": false
                            },
                            {
                                "text": "O receiver de APM escuta na 443 junto com o envio",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Cenário: uma aplicação em outro host envia métricas DogStatsD para o IP do host do Agent na porta 8125 e nada chega. Métricas locais do mesmo Agent chegam normais. Qual é a explicação?",
                        "difficulty": "dificil",
                        "explanation": "Por padrão o DogStatsD só aceita tráfego de localhost; para receber de outros hosts é preciso ativar dogstatsd_non_local_traffic no datadog.yaml. O protocolo continua UDP e a 8125 não é do APM.",
                        "options": [
                            {
                                "text": "Por padrão o DogStatsD só aceita tráfego de localhost",
                                "isCorrect": true
                            },
                            {
                                "text": "O DogStatsD escuta em TCP e a aplicação envia em UDP",
                                "isCorrect": false
                            },
                            {
                                "text": "A porta 8125 é reservada ao receiver de APM do Agent",
                                "isCorrect": false
                            },
                            {
                                "text": "Métricas de hosts remotos exigem proxy no datadog.yaml",
                                "isCorrect": false
                            }
                        ]
                    }
                ]
            },
            {
                "titulo": "Proxy e tráfego de saída",
                "blocks": [
                    {
                        "type": "text",
                        "value": "# Proxy e tráfego de saída\n\nMuita empresa só deixa o servidor sair pra internet por proxy corporativo. Como o Agent só faz tráfego de saída em HTTPS, encaixá-lo nesse cenário é uma questão de configuração: o bloco `proxy` no `datadog.yaml`, as variáveis `DD_PROXY_*` em contêiner e as exceções de `no_proxy`."
                    },
                    {
                        "type": "quote",
                        "value": "A prova cobra o trio: **bloco `proxy` no datadog.yaml**, **`no_proxy` para exceções** e **`DD_PROXY_HTTPS` em contêiner**. E o detalhe que fecha a questão: depois de configurar, o Agent precisa **reiniciar** pra usar o proxy."
                    },
                    {
                        "type": "text",
                        "value": "## 1. Quando o proxy entra\n\nO Agent conecta de saída em 443/TCP. Quando a política de rede exige que essa saída passe por um proxy HTTP/HTTPS, você ensina o caminho ao Agent na configuração dele; não existe regra de entrada nova no host.\n\nO ponto conceitual pra prova: **o proxy é um detalhe do tráfego de saída do Agent**. Nada muda no sentido da comunicação, que continua sendo iniciada pelo Agent."
                    },
                    {
                        "type": "text",
                        "value": "## 2. O bloco proxy no datadog.yaml\n\nNo host, a configuração mora no próprio `datadog.yaml`, na seção `proxy`, com chaves `http`, `https` e a lista `no_proxy`. A maior parte do tráfego do Datadog é HTTPS, então a chave `https` é a que importa."
                    },
                    {
                        "type": "code",
                        "value": "```yaml\n# /etc/datadog-agent/datadog.yaml\nproxy:\n  http: \"http://usuario:senha@proxy.corp:3128\"\n  https: \"http://usuario:senha@proxy.corp:3128\"\n\n  # Destinos que não devem passar pelo proxy\n  no_proxy:\n    - 169.254.169.254\n    - localhost\n    - .svc.cluster.local\n\n# Comportamento padrão de no_proxy por subdomínio\nno_proxy_nonexact_match: true\n\n# Recomendado com proxy: logs por HTTPS\nlogs_config:\n  force_use_http: true\n```"
                    },
                    {
                        "type": "text",
                        "value": "## 3. no_proxy: as exceções\n\nA lista `no_proxy` diz quais destinos o Agent alcança direto, sem proxy. Os formatos aceitos:\n\n- **Domínio**: `datadoghq.com` casa com o domínio e todos os subdomínios.\n- **Domínio com ponto inicial**: `.svc.cluster.local` casa só com subdomínios.\n- **CIDR**: `192.168.0.0/24` casa com qualquer IP da faixa.\n- **IP exato ou hostname**: `169.254.169.254` ou `webserver1`.\n\nO caso clássico é o **endpoint de metadata da nuvem** (`169.254.169.254`): se o proxy engolir essa chamada, o Agent perde a detecção de hostname e tags de nuvem. Ela vai no `no_proxy`."
                    },
                    {
                        "type": "text",
                        "value": "## 4. Proxy em contêiner e Kubernetes\n\nNo contêiner, o mesmo ajuste entra por variável de ambiente, sem tocar arquivo. Lembre da ordem de leitura da aula 1: variável ganha do arquivo.\n\n- `DD_PROXY_HTTP` e `DD_PROXY_HTTPS`: a URL do proxy.\n- `DD_PROXY_NO_PROXY`: as exceções, separadas por espaço.\n- `DD_NO_PROXY_NONEXACT_MATCH`: o mesmo comportamento estendido de no_proxy."
                    },
                    {
                        "type": "code",
                        "value": "```bash\ndocker run -d --name dd-agent \\\n  -e DD_API_KEY=\"sua-chave\" \\\n  -e DD_SITE=\"datadoghq.com\" \\\n  -e DD_PROXY_HTTPS=\"http://proxy.corp:3128\" \\\n  -e DD_PROXY_NO_PROXY=\"169.254.169.254 kubernetes.default.svc\" \\\n  gcr.io/datadoghq/agent:7\n```\n\nNo Kubernetes com Helm, as mesmas variáveis entram em `datadog.env` do `values.yaml`."
                    },
                    {
                        "type": "table",
                        "value": "[[\"Ajuste\",\"Onde entra\",\"Quando usar\"],[\"Bloco proxy no datadog.yaml\",\"host com Agent instalado\",\"padrão em VMs e bare metal\"],[\"DD_PROXY_HTTP e DD_PROXY_HTTPS\",\"variável de ambiente\",\"Agent em contêiner ou Kubernetes\"],[\"Lista no_proxy\",\"arquivo ou DD_PROXY_NO_PROXY\",\"isolar destinos que vão direto\"],[\"logs_config.force_use_http\",\"datadog.yaml\",\"enviar logs por HTTPS com proxy\"]]"
                    },
                    {
                        "type": "quote",
                        "value": "Duas pegadinhas: configurar o proxy e esquecer o **restart** (o Agent segue indo direto), e montar um encaminhador próprio com lista manual de domínios do Datadog. A documentação desaconselha HAProxy e NGINX justamente pela manutenção dessa lista; o caminho recomendado é um proxy HTTP como Squid."
                    },
                    {
                        "type": "text",
                        "value": "## 5. Verificando depois do proxy\n\nA sequência pós-mudança: reiniciar o Agent, rodar `datadog-agent status` e olhar a seção do forwarder e o status da API key. Erros de conexão aparecem no log do Agent (`/var/log/datadog/agent.log` ou journal). Se persistir, o flare da próxima aula entrega o pacote pro suporte."
                    },
                    {
                        "type": "text",
                        "value": "## 6. Resumo da aula\n\n- Proxy do Agent é config de tráfego de saída: bloco `proxy` no `datadog.yaml` no host.\n- `no_proxy` isenta destinos: domínio, ponto inicial, CIDR, IP exato (metadata da nuvem é o caso típico).\n- Contêiner e Kubernetes: `DD_PROXY_HTTP`, `DD_PROXY_HTTPS`, `DD_PROXY_NO_PROXY`.\n- Reinício aplica; status e logs confirmam; listas manuais de domínios envelhecem."
                    }
                ],
                "questions": [
                    {
                        "statement": "Onde se configura o proxy HTTPS que o Agent de um host Linux deve usar?",
                        "difficulty": "facil",
                        "explanation": "No host, o proxy entra no bloco proxy do datadog.yaml, com as chaves http, https e no_proxy. Firewall de entrada e annotations de contêiner não são o lugar disso.",
                        "options": [
                            {
                                "text": "No bloco proxy do datadog.yaml",
                                "isCorrect": true
                            },
                            {
                                "text": "Na regra de entrada do firewall do host",
                                "isCorrect": false
                            },
                            {
                                "text": "Em uma annotation do contêiner do aplicativo",
                                "isCorrect": false
                            },
                            {
                                "text": "Na variável DD_API_KEY do serviço",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Para que serve a lista no_proxy na configuração de proxy do Agent?",
                        "difficulty": "facil",
                        "explanation": "O no_proxy isola os destinos que o Agent deve alcançar direto, sem passar pelo proxy, como o endpoint de metadata da nuvem. Não bloqueia envio nem define portas de escuta.",
                        "options": [
                            {
                                "text": "Isolar destinos que vão direto, sem passar pelo proxy",
                                "isCorrect": true
                            },
                            {
                                "text": "Listar proxies reserva para usar se o principal cair",
                                "isCorrect": false
                            },
                            {
                                "text": "Bloquear o envio de logs e métricas ao Datadog",
                                "isCorrect": false
                            },
                            {
                                "text": "Definir as portas locais que o Agent vai escutar",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Como configurar o proxy do Agent que roda como contêiner, sem editar arquivo?",
                        "difficulty": "medio",
                        "explanation": "Em contêiner, o proxy entra pelas variáveis DD_PROXY_HTTP e DD_PROXY_HTTPS, que inclusive sobrescrevem arquivo montado. Labels de auto-discovery configuram checks, não proxy.",
                        "options": [
                            {
                                "text": "Variáveis DD_PROXY_HTTP e DD_PROXY_HTTPS no contêiner",
                                "isCorrect": true
                            },
                            {
                                "text": "Editando o datadog.yaml da imagem e rebuildando",
                                "isCorrect": false
                            },
                            {
                                "text": "Label com.datadoghq.ad.checks no contêiner do Agent",
                                "isCorrect": false
                            },
                            {
                                "text": "Rodando o contêiner do Agent com a flag --network host",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "O administrador adicionou o bloco proxy no datadog.yaml, mas o Agent segue sem alcançar o Datadog. Qual passo faltou?",
                        "difficulty": "medio",
                        "explanation": "O Agent lê a configuração na partida: sem reiniciar o serviço, o proxy configurado não é usado. Não há motivo para reinstalar nem trocar chave antes disso.",
                        "options": [
                            {
                                "text": "Reiniciar o serviço do Agent",
                                "isCorrect": true
                            },
                            {
                                "text": "Reinstalar o Agent do zero",
                                "isCorrect": false
                            },
                            {
                                "text": "Gerar uma nova API key",
                                "isCorrect": false
                            },
                            {
                                "text": "Abrir a porta 5002 no firewall",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Cenário: uma VM de nuvem atrás de proxy estrito parou de detectar hostname e tags pela metadata da nuvem; o acesso ao endpoint 169.254.169.254 está indo para o proxy. Qual ajuste resolve?",
                        "difficulty": "dificil",
                        "explanation": "A chamada ao endpoint de metadata da nuvem não deve passar pelo proxy: incluindo 169.254.169.254 no no_proxy, o Agent volta a alcançá-lo direto. A documentação usa exatamente esse IP como exemplo de valor de no_proxy.",
                        "options": [
                            {
                                "text": "Incluir o IP de metadata na lista no_proxy",
                                "isCorrect": true
                            },
                            {
                                "text": "Trocar o site do Datadog no datadog.yaml",
                                "isCorrect": false
                            },
                            {
                                "text": "Desativar a coleta de logs no host",
                                "isCorrect": false
                            },
                            {
                                "text": "Cadastrar um segundo proxy reserva no arquivo",
                                "isCorrect": false
                            }
                        ]
                    }
                ]
            },
            {
                "titulo": "Auto-discovery em contêineres",
                "blocks": [
                    {
                        "type": "text",
                        "value": "# Auto-discovery em contêineres\n\nContêiner nasce e morre em segundos; configurar check na mão pra cada um não escala. O auto-discovery resolve isso: o Agent observa os contêineres, e o próprio contêiner carrega a configuração do check em labels (Docker) ou annotations (Kubernetes). É o tópico de contêineres mais cobrado da área de rede do guia."
                    },
                    {
                        "type": "quote",
                        "value": "Guarde o rótulo: **`com.datadoghq.ad.checks`** no Docker e **`ad.datadoghq.com/<contêiner>.checks`** no Kubernetes. E o placeholder **`%%host%%`**, que vira o IP do contêiner descoberto. Questão de \"monitorar todo contêiner novo sem configurar na mão\" cai nisso."
                    },
                    {
                        "type": "text",
                        "value": "## 1. O problema que ele resolve\n\nSem auto-discovery, cada contêiner novo exigiria: descobrir o IP, criar arquivo em `conf.d`, reiniciar o Agent. Com replicas mudando a toda hora, isso é inviável.\n\nCom auto-discovery, a configuração do check viaja **junto com o contêiner**: quando o Agent vê o contêiner subir, aplica o check; quando o contêiner morre, o check é removido. Um scaling de 3 pra 10 réplicas nasce monitorado."
                    },
                    {
                        "type": "text",
                        "value": "## 2. Como o Agent descobre\n\nO Agent em modo contêiner tem acesso ao backend de orquestração (socket do Docker, API do Kubernetes). Ele acompanha os eventos: contêiner criado, contêiner removido. Para cada contêiner, procura template de check em algumas fontes: labels do contêiner, annotations do pod, arquivos locais em `conf.d` com `ad_identifiers`, ou um key-value store como Consul, etcd e ZooKeeper."
                    },
                    {
                        "type": "text",
                        "value": "## 3. Docker: o label com.datadoghq.ad.checks\n\nNo Docker, o template viaja como label do contêiner monitorado, com o YAML do check inline em JSON. No Agent 7.36 ou mais novo, um label só resolve:\n\n```yaml\nlabels:\n  com.datadoghq.ad.checks: '{\"redisdb\": {\"instances\": [{\"host\": \"%%host%%\", \"port\": \"6379\"}]}}'\n```\n\nO nome da chave interna é o nome da integração (`redisdb`, `apache`), e `instances` recebe o que iria no `conf.yaml` da integração. Nas versões antigas, eram três labels separados (`check_names`, `init_configs`, `instances`), formato que a prova ainda usa como distrator."
                    },
                    {
                        "type": "code",
                        "value": "```bash\ndocker run -d --name redis \\\n  -e REDIS_PASSWORD=\"segredo\" \\\n  -l com.datadoghq.ad.checks='{\"redisdb\": {\"instances\": [{\"host\": \"%%host%%\", \"port\": \"6379\", \"password\": \"%%env_REDIS_PASSWORD%%\"}]}}' \\\n  redis:7\n```\n\nO label vai no contêiner do Redis, não no contêiner do Agent: é o aplicativo que carrega a própria configuração de monitoramento."
                    },
                    {
                        "type": "text",
                        "value": "## 4. Os placeholders do template\n\n- `%%host%%`: vira o **IP do contêiner** descoberto. É o que substitui aquele host que você configuraria na mão.\n- `%%port%%`: porta descoberta do contêiner.\n- `%%env_VARIAVEL%%`: valor de variável de ambiente vista pelo processo do Agent, o jeito limpo de passar senha sem escrever no label.\n\nEscrever `host: 127.0.0.1` no template é o erro clássico: localhost do Agent não é o localhost do contêiner monitorado. O placeholder resolve."
                    },
                    {
                        "type": "text",
                        "value": "## 5. Kubernetes: annotations no pod\n\nNo Kubernetes, o equivalente é uma **annotation do pod**, por contêiner, no formato `ad.datadoghq.com/<nome-do-contêiner>.checks` (Agent 7.36+). O conteúdo é o mesmo JSON:\n\n```yaml\nmetadata:\n  annotations:\n    ad.datadoghq.com/redis.checks: |\n      {\n        \"redisdb\": {\n          \"instances\": [\n            {\"host\": \"%%host%%\", \"port\": \"6379\"}\n          ]\n        }\n      }\n```\n\nEm versões mais novas existe também o CRD `DatadogInstrumentation`, que permite gerenciar esses checks sem editar o spec do pod; a annotation continua sendo o formato que a prova cobra."
                    },
                    {
                        "type": "text",
                        "value": "## 6. Auto-config: muito já funciona sem nada\n\nImagens comuns, como Redis e Apache, já vêm com **template padrão de auto-configuração**: o Agent identifica a imagem e aplica o check com valores padrão. Se o padrão atende, não há label a escrever; o label serve para customizar (uma senha, uma porta, tags extras).\n\nVale saber a exceção: integrações que dependem de árvore de processo ou filesystem do host (Ceph, Varnish, Postfix, Cassandra Nodetool, Gunicorn) não funcionam com auto-discovery."
                    },
                    {
                        "type": "table",
                        "value": "[[\"Ambiente\",\"Onde o template entra\",\"Exemplo\"],[\"Docker\",\"label com.datadoghq.ad.checks\",\"check redisdb no contêiner do Redis\"],[\"Kubernetes\",\"annotation ad.datadoghq.com/<nome>.checks\",\"check por contêiner do pod\"],[\"Arquivo local\",\"conf.d/<check>.d/conf.yaml\",\"ad_identifiers casa com a imagem\"],[\"Key-value store\",\"chaves /datadog/check_configs\",\"Consul, etcd ou ZooKeeper\"]]"
                    },
                    {
                        "type": "quote",
                        "value": "Pegadinha recorrente: o label de check vai **no contêiner monitorado**, não no Agent; e `%%host%%` aponta pro IP do contêiner, nunca pra um 127.0.0.1 hardcode. Se a opção da prova sugerir editar o datadog.yaml do Agent pra cada contêiner novo, é distrator."
                    },
                    {
                        "type": "text",
                        "value": "## 7. Resumo da aula\n\n- Auto-discovery: Agent observa contêineres e aplica o check declarado junto com eles.\n- Docker: `com.datadoghq.ad.checks` com JSON inline; legado em três labels.\n- Kubernetes: `ad.datadoghq.com/<contêiner>.checks` no pod.\n- `%%host%%` resolve o IP do contêiner; `%%env_X%%` traz segredos do ambiente.\n- Imagens comuns têm auto-config padrão; o label customiza."
                    }
                ],
                "questions": [
                    {
                        "statement": "Qual label Docker associa um check de integração a um contêiner pelo auto-discovery?",
                        "difficulty": "facil",
                        "explanation": "O label com.datadoghq.ad.checks carrega o JSON do check no próprio contêiner. As outras opções imitam o formato mas não existem.",
                        "options": [
                            {
                                "text": "com.datadoghq.ad.checks",
                                "isCorrect": true
                            },
                            {
                                "text": "com.datadoghq.ad.metrics",
                                "isCorrect": false
                            },
                            {
                                "text": "io.datadog.integration.name",
                                "isCorrect": false
                            },
                            {
                                "text": "com.datadoghq.agent.check",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Qual problema o auto-discovery resolve no monitoramento de contêineres?",
                        "difficulty": "facil",
                        "explanation": "O auto-discovery aplica o check automaticamente a todo contêiner novo cuja imagem ou label tem template, sem configurar nada na mão a cada scaling. Ele não mexe em consumo do Agent nem substitui DogStatsD.",
                        "options": [
                            {
                                "text": "Aplicar checks a contêineres novos sem configurar na mão",
                                "isCorrect": true
                            },
                            {
                                "text": "Reduzir o consumo de CPU do Agent em hosts muito grandes",
                                "isCorrect": false
                            },
                            {
                                "text": "Substituir o DogStatsD no envio de métricas de aplicação",
                                "isCorrect": false
                            },
                            {
                                "text": "Criar dashboards automáticos para cada novo serviço",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "No template de auto-discovery, o que a variável %%host%% vira na prática?",
                        "difficulty": "medio",
                        "explanation": "O %%host%% é resolvido com o IP do contêiner descoberto, substituindo o host que seria configurado na mão. Não é o host físico do Agent nem o nome da imagem.",
                        "options": [
                            {
                                "text": "O endereço IP do contêiner descoberto",
                                "isCorrect": true
                            },
                            {
                                "text": "O nome do host físico onde roda o Agent",
                                "isCorrect": false
                            },
                            {
                                "text": "O hostname reportado pelo DNS interno do cluster",
                                "isCorrect": false
                            },
                            {
                                "text": "O nome da imagem do contêiner monitorado",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Em Kubernetes, onde entra a configuração de checks do auto-discovery para um pod?",
                        "difficulty": "medio",
                        "explanation": "A configuração viaja em annotations do pod, no formato ad.datadoghq.com/nome-do-conteiner.checks, com o JSON do check. Labels de nó e ConfigMap do kubelet não são o mecanismo.",
                        "options": [
                            {
                                "text": "Em annotations do pod: ad.datadoghq.com/redis.checks",
                                "isCorrect": true
                            },
                            {
                                "text": "Em labels do nó do cluster onde o pod foi agendado",
                                "isCorrect": false
                            },
                            {
                                "text": "No ConfigMap do kubelet usado por todos os pods",
                                "isCorrect": false
                            },
                            {
                                "text": "Na variável de ambiente DD_CHECKS do Agent",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Cenário: o check do redisdb foi aplicado por auto-discovery com host: 127.0.0.1, mas nenhuma métrica chega; o contêiner do Redis está saudável e a porta está correta. Qual correção a prova espera?",
                        "difficulty": "dificil",
                        "explanation": "O 127.0.0.1 dentro do template aponta para o próprio Agent, não para o Redis; o certo é usar %%host%%, que o auto-discovery resolve com o IP do contêiner. Porta e senha não são o problema do cenário.",
                        "options": [
                            {
                                "text": "Trocar o host do template por %%host%%",
                                "isCorrect": true
                            },
                            {
                                "text": "Trocar a porta 6379 pela 443 no template",
                                "isCorrect": false
                            },
                            {
                                "text": "Instalar o Redis fora do Docker no mesmo host",
                                "isCorrect": false
                            },
                            {
                                "text": "Reinstalar o Agent com a imagem latest",
                                "isCorrect": false
                            }
                        ]
                    }
                ]
            },
            {
                "titulo": "Verificando a conectividade",
                "blocks": [
                    {
                        "type": "text",
                        "value": "# Verificando a conectividade\n\nConfigurou tudo e o dado não chega? Esta aula monta o caminho do diagnóstico: `datadog-agent status` pra ver o forwarder, `curl` pra isolar a rede, `journalctl` pra ler o erro e `datadog-agent flare` pra empacotar tudo pro suporte."
                    },
                    {
                        "type": "quote",
                        "value": "O par garantido em prova: a seção **Forwarder** do status mostra se o Agent está entregando (Success, Errors, RetryQueueSize) e o **flare** é o pacote de configuração e logs, com segredos removidos, enviado ao suporte."
                    },
                    {
                        "type": "text",
                        "value": "## 1. datadog-agent status: o raio X\n\nO comando `datadog-agent status` mostra o estado de cada componente do Agent. As seções que interessam no diagnóstico de conectividade:\n\n- **Forwarder**: o componente que envia ao Datadog. As transações trazem `Success`, `Errors`, `Retried`, `RetryQueueSize` e `Dropped`.\n- **API keys status**: diz se a chave é válida, por exemplo `API key ending with ab123: API Key valid`.\n- **Endpoints**: pra qual site o Agent está enviando.\n- **Collector** e **DogStatsD**: o que está sendo coletado e ouvido localmente."
                    },
                    {
                        "type": "code",
                        "value": "```bash\nsudo datadog-agent status\n```\n\n```text\n=========\nForwarder\n=========\n  Transactions\n  -----------\n    Success: 6\n    Errors: 0\n    RetryQueueSize: 0\n    Dropped: 0\n\n  API keys status\n  ---------------\n    API key ending with ab123: API Key valid\n```\n\n`Success` subindo com `Errors` zerado é entrega funcionando. `RetryQueueSize` crescendo é envio falhando e acumulando pra reenviar; `Dropped` é dado perdido após tentativas demais, quase sempre rede."
                    },
                    {
                        "type": "text",
                        "value": "## 2. health: o resumo de um byte\n\nO `datadog-agent health` devolve um veredito único: `Agent health: PASS` quando todos os componentes estão bem, ou `FAIL` com o componente doente. É o comando de checagem rápida, pra script e pra decidir se vale abrir o status completo."
                    },
                    {
                        "type": "text",
                        "value": "## 3. curl: isolando a rede\n\nCom o status apontando pra falha de envio, o `curl` separa problema de rede de problema de Agent. Dois testes no host:\n\n1. **Caminho até a API**: qualquer resposta HTTP prova que a saída 443 e o DNS funcionam; timeout indica bloqueio.\n2. **Validação da chave**: o endpoint `validate` confirma se a chave é aceita naquele site."
                    },
                    {
                        "type": "code",
                        "value": "```bash\n# 1. O caminho até a API está aberto?\ncurl -sS -o /dev/null -w '%{http_code}\\n' --max-time 10 https://api.datadoghq.com\n\n# 2. A chave é válida neste site?\ncurl -sS \"https://api.datadoghq.com/api/v1/validate\" \\\n  -H \"DD-API-KEY: ${DD_API_KEY}\"\n```"
                    },
                    {
                        "type": "text",
                        "value": "## 4. Lendo o erro no log\n\nQuando o Agent não sobe ou reclama de algo, o erro está no log do serviço: `journalctl -u datadog-agent` no systemd, ou o arquivo `/var/log/datadog/agent.log`. É a primeira parada depois de um restart que não resolveu: a mensagem de YAML inválido, DNS falhando ou 403 de chave aparece ali, com arquivo e linha."
                    },
                    {
                        "type": "code",
                        "value": "```bash\n# Últimas linhas do log do serviço\nsudo journalctl -u datadog-agent -n 50\n\n# Seguir em tempo real durante um teste\nsudo journalctl -u datadog-agent -f\n```"
                    },
                    {
                        "type": "text",
                        "value": "## 5. flare: o pacote pro suporte\n\nO `datadog-agent flare` junta configuração e logs do Agent num arquivo único e envia ao suporte do Datadog. Três propriedades que a prova cobra:\n\n1. **Remove dados sensíveis** antes de enviar: senhas, API keys, credenciais de proxy.\n2. **Pede confirmação** antes do upload, dando chance de revisar o pacote.\n3. Aceita o **número do caso** do suporte (ou o email da conta) pra vincular o pacote ao ticket.\n\nCom Fleet Automation e Remote Configuration habilitados, o suporte também pode pedir um flare direto pela interface, sem linha de comando no host."
                    },
                    {
                        "type": "code",
                        "value": "```bash\n# Coleta, mascara e envia o diagnóstico ao suporte\nsudo datadog-agent flare <CASE_ID>\n\n# Num contêiner\ndocker exec -it dd-agent agent flare <CASE_ID>\n```"
                    },
                    {
                        "type": "table",
                        "value": "[[\"Sintoma\",\"Onde olhar primeiro\"],[\"Nada chega ao Datadog\",\"seção Forwarder do status\"],[\"Suspeita de chave inválida\",\"API keys status ou endpoint validate\"],[\"Agent não sobe após mudança\",\"journalctl -u datadog-agent\"],[\"Check roda sem métricas\",\"seção Collector do status\"],[\"Suporte pediu diagnóstico\",\"datadog-agent flare\"]]"
                    },
                    {
                        "type": "quote",
                        "value": "O caminho do diagnóstico em ordem: **status** pra ver o forwarder e a chave, **curl** pra isolar a rede, **journal/log** pra ler o erro e **flare** pra entregar o pacote ao suporte. Pular direto pro flare sem diagnóstico é o distrator clássico."
                    },
                    {
                        "type": "text",
                        "value": "## 6. Resumo da aula\n\n- Forwarder do status mostra a entrega: Success, Errors, RetryQueueSize, Dropped.\n- `health` dá o veredito rápido; `status` dá o detalhe.\n- curl na API testa caminho e chave; journalctl e agent.log trazem o erro.\n- flare empacota config e logs, mascara segredos e envia ao suporte (ou via Fleet Automation)."
                    }
                ],
                "questions": [
                    {
                        "statement": "Qual comando coleta configuração e logs do Agent num pacote para o suporte do Datadog?",
                        "difficulty": "facil",
                        "explanation": "O flare junta configuração e logs num arquivo e envia ao suporte. O status mostra o estado, o health dá veredito e o journalctl lê log local.",
                        "options": [
                            {
                                "text": "sudo datadog-agent flare",
                                "isCorrect": true
                            },
                            {
                                "text": "sudo datadog-agent health",
                                "isCorrect": false
                            },
                            {
                                "text": "datadog-agent status --json",
                                "isCorrect": false
                            },
                            {
                                "text": "journalctl -u datadog-agent",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "No datadog-agent status, qual seção mostra se os dados estão sendo entregues ao Datadog?",
                        "difficulty": "facil",
                        "explanation": "O Forwarder é o componente que envia as transações ao Datadog, exibindo Success, Errors e RetryQueueSize. Collector mostra os checks e Paths mostra arquivos.",
                        "options": [
                            {
                                "text": "Forwarder, com as transações enviadas e os erros",
                                "isCorrect": true
                            },
                            {
                                "text": "Collector, com as execuções de cada check do host",
                                "isCorrect": false
                            },
                            {
                                "text": "Paths, com os arquivos de configuração em uso",
                                "isCorrect": false
                            },
                            {
                                "text": "Hostnames, com os nomes candidatos do host",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "O que o flare faz com dados sensíveis, como chaves e senhas, antes de enviar o pacote?",
                        "difficulty": "medio",
                        "explanation": "O flare remove automaticamente senhas, API keys e credenciais de proxy do pacote, e ainda pede confirmação antes do upload. Não há envio em texto plano nem senha compartilhada.",
                        "options": [
                            {
                                "text": "Remove os valores sensíveis antes do envio",
                                "isCorrect": true
                            },
                            {
                                "text": "Envia tudo em texto plano para agilizar o atendimento",
                                "isCorrect": false
                            },
                            {
                                "text": "Exige que o operador remova manualmente antes",
                                "isCorrect": false
                            },
                            {
                                "text": "Compacta com senha que só o suporte possui",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Uma chamada ao endpoint validate da API devolveu valid: true, mas um check do Agent segue sem enviar dados. O que o teste com curl já garantiu?",
                        "difficulty": "medio",
                        "explanation": "O validate confirmou que a chave é aceita e que o caminho HTTPS até a API está aberto, isolando rede e credencial. O problema restante está na configuração do Agent ou do check, não na conectividade.",
                        "options": [
                            {
                                "text": "Que a chave é válida e o caminho até a API está aberto",
                                "isCorrect": true
                            },
                            {
                                "text": "Que os checks de integração estão sem erro de config",
                                "isCorrect": false
                            },
                            {
                                "text": "Que o DogStatsD recebe pacotes UDP na 8125",
                                "isCorrect": false
                            },
                            {
                                "text": "Que os logs do host estão sendo indexados no site",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Cenário: o status mostra RetryQueueSize crescendo e o aviso de que o forwarder dropped transactions. O time precisa decidir o próximo passo do diagnóstico. Qual é o caminho esperado?",
                        "difficulty": "dificil",
                        "explanation": "RetryQueueSize crescendo com drops indica falha de envio: o próximo passo é testar DNS e a saída 443 até o Datadog e ler o log do Agent, isolando rede de configuração. Reinstalar ou trocar chave são saltos sem diagnóstico.",
                        "options": [
                            {
                                "text": "Testar DNS e a 443 até o Datadog e ler o agent.log",
                                "isCorrect": true
                            },
                            {
                                "text": "Reinstalar o Agent na versão mais recente imediatamente",
                                "isCorrect": false
                            },
                            {
                                "text": "Aumentar forwarder_num_workers e encerrar o caso",
                                "isCorrect": false
                            },
                            {
                                "text": "Trocar a API key por uma nova gerada na interface",
                                "isCorrect": false
                            }
                        ]
                    }
                ]
            }
        ]
    },
    {
        "titulo": "Módulo 4 - Coleta de dados",
        "aulas": [
            {
                "titulo": "Integrações do Agent",
                "blocks": [
                    {
                        "type": "text",
                        "value": "# Integrações do Agent\n\nO catálogo do Datadog tem mais de 800 integrações, e a área Data Collection do guia da prova cita integrations como tópico próprio. Nesta aula você entende o que é uma integração baseada no Agent, como ela se ativa na prática e em que caso o caminho certo é o crawler de nuvem, detalhado na aula seguinte."
                    },
                    {
                        "type": "quote",
                        "value": "Ativar integração baseada em Agent é sempre a mesma dupla: **o código do check já vem com o Agent e a configuração mora em `conf.d`**. Questão clássica mostra um check parado e pergunta o que falta: quase sempre é o YAML da instância ou o restart."
                    },
                    {
                        "type": "text",
                        "value": "## 1. O que é uma integração\n\nUma **integração** é um pacote de código e configuração que ensina o Agent a coletar dados de uma tecnologia específica: Redis, PostgreSQL, NGINX, Kafka e por aí vai. O código do **check** já vem embutido na instalação padrão do Agent; o que decide se ele roda é o arquivo de configuração.\n\nNo disco, cada integração tem seu diretório dentro de `/etc/datadog-agent/conf.d`, no padrão `conf.d/<integracao>.d/conf.yaml`. Enquanto não existe esse YAML com pelo menos uma instância configurada, o check existe no pacote mas fica parado, e aparece no status com zero checks rodando."
                    },
                    {
                        "type": "text",
                        "value": "## 2. Ativando o check de Redis\n\nO caminho canônico em três passos:\n\n1. **Ter o pacote**: nas integrações que vêm com o Agent, como Redis, o código já está; integrações de parceiros e do marketplace se instalam com `datadog-agent integration install`.\n2. **Criar a configuração** em `conf.d/redisdb.d/conf.yaml`.\n3. **Reiniciar o Agent** com `systemctl restart datadog-agent`.\n\nO YAML do Redis fica assim:"
                    },
                    {
                        "type": "code",
                        "value": "```yaml\n# /etc/datadog-agent/conf.d/redisdb.d/conf.yaml\ninit_config:\n\ninstances:\n  - host: localhost\n    port: 6379\n    password: \"suasenha\"\n```"
                    },
                    {
                        "type": "text",
                        "value": "## 3. O check em ação\n\nCom o YAML no lugar e o Agent reiniciado, o check de Redis executa periodicamente e publica métricas como `redis.mem.used`, `redis.clients.connected` e `redis.info.replication.role`, além do service check `redis.can_connect`. Duas formas de conferir se a integração subiu:"
                    },
                    {
                        "type": "code",
                        "value": "```bash\n# Estado de cada integração no Agent\nsudo datadog-agent status\n\n# Rodar o check uma vez e ver as métricas saindo\nsudo datadog-agent check redisdb\n```"
                    },
                    {
                        "type": "table",
                        "value": "[[\"Peça\",\"Papel na integração\"],[\"conf.d/<nome>.d/conf.yaml\",\"diz onde e como o check conecta\"],[\"checks.d/<nome>.py\",\"código de um check customizado seu\"],[\"datadog-agent status\",\"mostra os checks ativos e parados\"],[\"datadog-agent check <nome>\",\"executa o check uma vez no terminal\"]]"
                    },
                    {
                        "type": "text",
                        "value": "## 4. Baseada em Agent contra baseada em crawler\n\nO catálogo separa as integrações em duas famílias:\n\n- **Baseada em Agent**: o check roda no seu host e conversa com a tecnologia de perto (porta local, socket, arquivo de status). É o caso de Redis, NGINX e PostgreSQL instalados por você.\n- **Baseada em crawler**: o Datadog consulta a API do provedor de nuvem de fora, sem Agent nenhum. É o caso das integrações de AWS, GCP e Azure.\n\nA regra de decisão é simples: **tecnologia que roda na sua infraestrutura, Agent; serviço gerenciado pela nuvem, crawler**. Um RDS da AWS aparece pela integração de conta; um PostgreSQL instalado numa VM aparece pelo check do Agent nessa VM."
                    },
                    {
                        "type": "text",
                        "value": "## 5. Integrações em contêiner com auto-discovery\n\nRevisão do módulo 3: em contêiner não se edita YAML na mão pra cada réplica. O **auto-discovery** lê labels do contêiner (Docker) ou annotations do pod (Kubernetes) e monta a configuração do check sozinho, resolvendo o endereço alvo quando o contêiner muda de nó. No docker-compose:"
                    },
                    {
                        "type": "code",
                        "value": "```yaml\nlabels:\n  com.datadoghq.ad.checks: '{\"redisdb\": {\"instances\": [{\"host\": \"%%host%%\", \"port\": \"6379\"}]}}'\n```"
                    },
                    {
                        "type": "quote",
                        "value": "O template `%%host%%` nos labels resolve pro endereço do contêiner no momento do check: é assim que a mesma label funciona em qualquer nó. E o label do check é um só no Agent 7.36+: **com.datadoghq.ad.checks**; o trio check_names, init_configs e instances é o formato legado, que a prova usa como distrator."
                    },
                    {
                        "type": "text",
                        "value": "## 6. Resumo da aula\n\n- Integração baseada em Agent: código do check no Agent + YAML em conf.d + restart.\n- `datadog-agent status` mostra o estado; `datadog-agent check` executa uma vez.\n- Sua tecnologia, check no Agent; serviço gerenciado de nuvem, crawler.\n- Em contêiner, os labels de auto-discovery substituem o YAML escrito à mão."
                    }
                ],
                "questions": [
                    {
                        "statement": "O que é preciso para uma integração baseada em Agent, como a do Redis, começar a coletar?",
                        "difficulty": "facil",
                        "explanation": "Resolução: o código do check já vem no Agent, então o que falta é a configuração: um conf.yaml da integração em conf.d com pelo menos uma instância, seguido de restart. Sem YAML de instância o check fica parado, e a conta de nuvem só entra no caminho do crawler.",
                        "options": [
                            {
                                "text": "O pacote do check e um conf.yaml em conf.d com instância",
                                "isCorrect": true
                            },
                            {
                                "text": "Cadastrar a integração no site e esperar o crawler da nuvem",
                                "isCorrect": false
                            },
                            {
                                "text": "Abrir a porta do serviço no firewall de entrada do Datadog",
                                "isCorrect": false
                            },
                            {
                                "text": "Instalar o Agent no host e reiniciar o serviço da aplicação",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Em qual diretório mora a configuração das integrações num Agent de Linux?",
                        "difficulty": "facil",
                        "explanation": "Resolução: cada integração tem seu subdiretório dentro de /etc/datadog-agent/conf.d, no padrão conf.d/<nome>.d/conf.yaml. /var/log/datadog guarda logs, e checks.d é o lugar do código de check customizado, não da configuração.",
                        "options": [
                            {
                                "text": "/etc/datadog-agent/conf.d",
                                "isCorrect": true
                            },
                            {
                                "text": "/var/log/datadog/conf.d",
                                "isCorrect": false
                            },
                            {
                                "text": "/etc/datadog-agent/checks.d",
                                "isCorrect": false
                            },
                            {
                                "text": "/opt/datadog-agent/conf",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Num docker-compose, como o auto-discovery sabe que deve rodar o check de Redis num contêiner?",
                        "difficulty": "medio",
                        "explanation": "Resolução: o auto-discovery lê o label com.datadoghq.ad.checks (formato do Agent 7.36+, com o JSON do check e das instâncias dentro) e monta a configuração a partir dele; o trio check_names, init_configs e instances é o formato legado pra versões anteriores. Nada é montado dentro do contêiner e a imagem do Redis não carrega Agent.",
                        "options": [
                            {
                                "text": "Pelos labels com.datadoghq.ad com check e instância",
                                "isCorrect": true
                            },
                            {
                                "text": "Por um conf.yaml montado por volume dentro do contêiner",
                                "isCorrect": false
                            },
                            {
                                "text": "Pela imagem oficial do Redis já trazer o Agent embutido",
                                "isCorrect": false
                            },
                            {
                                "text": "Pelo Agent ler o docker.sock e achar o processo redis",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Você criou o conf.yaml do Redisdb, mas o datadog-agent status segue mostrando o check com zero instâncias. Qual é a causa mais provável?",
                        "difficulty": "medio",
                        "explanation": "Resolução: o Agent lê os arquivos de integração na partida; YAML criado depois exige reiniciar o serviço para o check enxergar a instância. API key errada não impede o check local e o restart do Redis é indiferente ao Agent.",
                        "options": [
                            {
                                "text": "O Agent não foi reiniciado após a criação do YAML",
                                "isCorrect": true
                            },
                            {
                                "text": "A API key não tem permissão para a integração",
                                "isCorrect": false
                            },
                            {
                                "text": "O serviço do Redis precisa ser reiniciado antes",
                                "isCorrect": false
                            },
                            {
                                "text": "O pacote da integração não vem no Agent padrão",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Cenário: a empresa usa um ElastiCache gerenciado pela AWS e um PostgreSQL próprio instalado numa VM. Como o guia espera que cada um seja monitorado?",
                        "difficulty": "dificil",
                        "explanation": "Resolução: o serviço gerenciado pela nuvem é coberto pela integração de conta (crawler lendo a API da AWS), enquanto o PostgreSQL na sua VM precisa do check do Agent rodando nela. Um caminho só não cobre os dois, e DogStatsD serve para métrica de aplicação.",
                        "options": [
                            {
                                "text": "ElastiCache pelo crawler da conta e PostgreSQL pelo check do Agent",
                                "isCorrect": true
                            },
                            {
                                "text": "Ambos pelo check do Agent rodando no host da aplicação front-end",
                                "isCorrect": false
                            },
                            {
                                "text": "Ambos pela integração de conta de nuvem com permissão de leitura",
                                "isCorrect": false
                            },
                            {
                                "text": "Ambos por métricas customizadas enviadas por DogStatsD no cliente",
                                "isCorrect": false
                            }
                        ]
                    }
                ]
            },
            {
                "titulo": "Crawlers de nuvem (AWS, GCP, Azure)",
                "blocks": [
                    {
                        "type": "text",
                        "value": "# Crawlers de nuvem (AWS, GCP, Azure)\n\nA segunda família de coleta do Datadog não envolve Agent nenhum: o **crawler** da integração de nuvem consulta as APIs do provedor direto da plataforma. Esta aula cobre como cada nuvem autentica o Datadog, o que entra por esse caminho e, o mais cobrado, o que continua precisando de Agent."
                    },
                    {
                        "type": "quote",
                        "value": "Decore a tabela de credenciais: **AWS usa role IAM com external ID, GCP usa service account, Azure usa app registration**. E a pegadinha número um: métrica de dentro da VM (CPU do guest, memória do SO) não vem de crawler nenhum."
                    },
                    {
                        "type": "text",
                        "value": "## 1. Como funciona um crawler\n\nNa integração baseada em Agent, o software rodando no seu host conversa com a tecnologia. No **crawler**, é o Datadog que, de tempos em tempos, chama a API pública do provedor de nuvem usando uma credencial que você delegou, e transforma o que a API devolve em métricas e eventos.\n\nO que o crawler lê são os dados que a própria nuvem já expõe sobre seus serviços gerenciados: a fila SQS publica profundidade no CloudWatch, o bucket S3 publica tamanho de armazenamento, o balanceador publica contagem de requisições. Se a nuvem não mede, o crawler não traz."
                    },
                    {
                        "type": "text",
                        "value": "## 2. AWS: role IAM e external ID\n\nO mecanismo clássico da AWS é **delegação cruzada de conta**: você cria uma **role IAM** na sua conta com permissão de leitura (métricas do CloudWatch, tags, inventário), e essa role confia na conta AWS do Datadog. O **external ID** é um identificador que o Datadog gera pra sua integração e que a role exige no assume: sem ele, outra organização não poderia assumir sua role só sabendo seu account ID.\n\nCadastrar a integração é: criar a role com a política de permissões que a documentação pede, informar o account ID da sua conta e o external ID no formulário da integração AWS, e marcar os serviços que quer coletar."
                    },
                    {
                        "type": "code",
                        "value": "```yaml\n# Política de confiança da role (resumo didático)\nAssumeRolePolicyDocument:\n  Statement:\n    - Effect: Allow\n      Principal:\n        AWS: \"arn:aws:iam::464622532012:root\"  # conta Datadog (US1)\n      Action: \"sts:AssumeRole\"\n      Condition:\n        StringEquals:\n          sts:ExternalId: \"id-externo-da-integracao\"\n```"
                    },
                    {
                        "type": "text",
                        "value": "## 3. GCP e Azure\n\nCada provedor tem seu jeito de dar acesso de leitura pro Datadog:\n\n- **GCP**: você cria uma **service account** no projeto com papel de visualização (Cloud Monitoring Viewer no modelo clássico), gera a chave JSON e cadastra na integração. Fluxos novos do Datadog usam federação de identidade com um principal do Datadog, mas o modelo mental da prova continua sendo service account com permissão de leitura.\n- **Azure**: você registra um aplicativo no **Microsoft Entra ID** (app registration), gera um client secret e dá a esse aplicativo um papel de leitura (Monitoring Reader) na assinatura. O Datadog recebe tenant ID, client ID e client secret."
                    },
                    {
                        "type": "table",
                        "value": "[[\"Nuvem\",\"Credencial delegada\",\"O que você cadastra\"],[\"AWS\",\"role IAM com external ID\",\"account ID e external ID\"],[\"GCP\",\"service account com papel de leitura\",\"chave JSON do projeto\"],[\"Azure\",\"app registration com client secret\",\"tenant ID, client ID e secret\"]]"
                    },
                    {
                        "type": "text",
                        "value": "## 4. O que o crawler cobre (e o que não)\n\nEntra pela integração de conta:\n\n- **Serviços gerenciados**: SQS, SNS, ELB, S3, RDS, Lambda, Cloud SQL, Pub/Sub e centenas de outros, com as métricas que a nuvem publica.\n- **Metadados e custo**: tags da conta, inventário de recursos e dados de billing.\n\nNão entra:\n\n- **O que acontece dentro da VM**: CPU do processo, memória livre do SO, disco do guest, logs de aplicação, traces. O CloudWatch não sabe o consumo de RAM do seu guest; o crawler não tem de onde puxar.\n- **Métrica de negócio**: o que sua aplicação calcula (pedidos por minuto) só existe dentro da aplicação.\n\nNesses casos o caminho é o Agent no host e o DogStatsD na aplicação, aulas 1 e 3 deste módulo."
                    },
                    {
                        "type": "quote",
                        "value": "Pergunta clássica: ativamos a integração AWS, por que a memória do guest da EC2 não aparece? Resposta: métrica de dentro da VM é papel do Agent; o crawler lê só o que a API da nuvem expõe. Ampliar a política da role não muda isso."
                    },
                    {
                        "type": "text",
                        "value": "## 5. Métricas com sobrenome da nuvem\n\nNas queries e dashboards, o dado do crawler chega com o prefixo do provedor: `aws.sqs.approximate_number_of_messages_visible`, `gcp.gce.instance.cpu.utilization`, `azure.storage.blob.capacity`. O sobrenome entrega a origem: métrica `system.*` e `disk.*` num host de nuvem veio do Agent; métrica `aws.*`, `gcp.*` e `azure.*` veio do crawler da integração de conta."
                    },
                    {
                        "type": "text",
                        "value": "## 6. Resumo da aula\n\n- Crawler consulta a API da nuvem com credencial delegada, sem Agent no caminho.\n- AWS: role IAM com external ID. GCP: service account. Azure: app registration.\n- Cobre serviços gerenciados, inventário e billing; não cobre o interior da VM.\n- Métricas chegam com prefixo aws.*, gcp.*, azure.*."
                    }
                ],
                "questions": [
                    {
                        "statement": "O que o crawler de uma integração de nuvem do Datadog faz na prática?",
                        "difficulty": "facil",
                        "explanation": "Resolução: o crawler chama as APIs do provedor com a credencial que você delegou e transforma o retorno em métricas, sem instalar Agent. Nada é implantado dentro da sua conta e o caminho UDP é do DogStatsD, não do crawler.",
                        "options": [
                            {
                                "text": "Chama a API do provedor com credencial delegada, sem Agent",
                                "isCorrect": true
                            },
                            {
                                "text": "Instala um Agent dentro da sua conta pela API da nuvem",
                                "isCorrect": false
                            },
                            {
                                "text": "Recebe métricas da aplicação por UDP na porta 8125",
                                "isCorrect": false
                            },
                            {
                                "text": "Copia os logs da nuvem para um bucket do Datadog",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Como o Datadog recebe permissão de leitura numa conta AWS pela integração clássica?",
                        "difficulty": "medio",
                        "explanation": "Resolução: a AWS usa delegação cruzada de conta: uma role IAM na sua conta com permissão de leitura, confiando na conta do Datadog e exigindo o external ID da integração. A chave JSON é do modelo GCP e o client secret é do Azure.",
                        "options": [
                            {
                                "text": "Assumindo uma role IAM da conta com external ID",
                                "isCorrect": true
                            },
                            {
                                "text": "Com a chave de acesso do usuário root da conta",
                                "isCorrect": false
                            },
                            {
                                "text": "Por um usuário IAM criado dentro da conta Datadog",
                                "isCorrect": false
                            },
                            {
                                "text": "Com a chave JSON de uma service account do projeto",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "O time quer um gráfico de mensagens visíveis de uma fila SQS. Qual caminho de coleta é o certo?",
                        "difficulty": "medio",
                        "explanation": "Resolução: a profundidade da fila já é publicada pela AWS no CloudWatch; ativar a integração de conta traz a métrica aws.sqs sem Agent e sem código. Instrumentar produtor ou escrever check é esforço que a integração de conta já cobre.",
                        "options": [
                            {
                                "text": "Integração de conta AWS: a métrica já existe no provedor",
                                "isCorrect": true
                            },
                            {
                                "text": "Rodar o Agent no host da aplicação produtora da fila",
                                "isCorrect": false
                            },
                            {
                                "text": "Instrumentar o produtor com a biblioteca ddtrace Python",
                                "isCorrect": false
                            },
                            {
                                "text": "Escrever um check customizado com polling direto na fila",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Cenário: a conta AWS está integrada e as métricas dos serviços gerenciados aparecem, mas falta CPU e memória do SO das instâncias EC2. Qual é o próximo passo correto?",
                        "difficulty": "dificil",
                        "explanation": "Resolução: o crawler só traz o que a API da AWS expõe; o consumo dentro do guest o provedor não mede. A resposta é instalar o Agent nas instâncias, que publica system.cpu.* e system.mem.*. Mais permissão na role não cria o dado.",
                        "options": [
                            {
                                "text": "Instalar o Agent nas instâncias, pois isso o crawler não traz",
                                "isCorrect": true
                            },
                            {
                                "text": "Ampliar a política da role IAM com permissões de leitura extras",
                                "isCorrect": false
                            },
                            {
                                "text": "Marcar a opção EC2 no formulário da integração e aguardar",
                                "isCorrect": false
                            },
                            {
                                "text": "Criar métricas customizadas do guest no console da nuvem",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Qual par nuvem e credencial delegada está correto?",
                        "difficulty": "facil",
                        "explanation": "Resolução: no GCP a integração usa service account do projeto com papel de leitura. Role IAM com external ID é da AWS, app registration com client secret é do Azure, e chave JSON não existe como modelo de credencial AWS aqui.",
                        "options": [
                            {
                                "text": "GCP: service account com permissão de leitura",
                                "isCorrect": true
                            },
                            {
                                "text": "AWS: chave JSON de service account da conta",
                                "isCorrect": false
                            },
                            {
                                "text": "Azure: role IAM com external ID do Datadog",
                                "isCorrect": false
                            },
                            {
                                "text": "GCP: app registration com client secret",
                                "isCorrect": false
                            }
                        ]
                    }
                ]
            },
            {
                "titulo": "DogStatsD e métricas customizadas",
                "blocks": [
                    {
                        "type": "text",
                        "value": "# DogStatsD e métricas customizadas\n\nQuando o dado que você precisa não existe nem no sistema operacional nem na API da nuvem (pedidos confirmados por minuto, tamanho da fila interna, itens no carrinho), ele nasce dentro da sua aplicação. O **DogStatsD** é o caminho canônico pra trazê-lo: um servidor de agregação que vem com o Agent e uma biblioteca cliente que fala com ele por UDP."
                    },
                    {
                        "type": "quote",
                        "value": "Tríade que a prova ama: **DogStatsD escuta UDP na 8125**, aceita **gauge, count e histogram**, e agrega os pontos num flush de cerca de 10 segundos. A aplicação que envia não fica bloqueada esperando resposta."
                    },
                    {
                        "type": "text",
                        "value": "## 1. O servidor embutido no Agent\n\nO DogStatsD é um **serviço de agregação que já vem com o Agent**, habilitado por padrão desde o Agent v6 escutando **UDP na porta 8125**. Ele implementa o protocolo StatsD com extensões do Datadog: o tipo histogram, tags nos pontos, eventos e service checks.\n\nO fluxo tem três etapas:\n\n1. A aplicação chama a biblioteca cliente (`statsd.gauge(...)`, `statsd.increment(...)`).\n2. O cliente empacota a chamada num datagrama UDP e solta na 8125 do Agent.\n3. O Agent agrega os pontos recebidos e encaminha pro Datadog a cada flush, que acontece por padrão a cada 10 segundos.\n\nSe o cliente está em outro contêiner que não o localhost do Agent, é preciso habilitar tráfego não local (`DD_DOGSTATSD_NON_LOCAL_TRAFFIC=true`)."
                    },
                    {
                        "type": "text",
                        "value": "## 2. O cliente Python em seis linhas\n\nInstale a biblioteca oficial (`pip install datadog`) e aponte pro Agent. O programa mínimo que já produz duas métricas customizadas:"
                    },
                    {
                        "type": "code",
                        "value": "```python\nfrom datadog import initialize, statsd\n\ninitialize(statsd_host=\"127.0.0.1\", statsd_port=8125)\n\nstatsd.gauge(\"loja.carrinho.tamanho\", 42, tags=[\"env:prod\"])\nstatsd.increment(\"loja.pedido.confirmado\")\n```"
                    },
                    {
                        "type": "text",
                        "value": "Duas convenções que valem pra qualquer linguagem: **tags passam na chamada** (`env:prod`, `regiao:sudeste`) e viram a granularidade da série; um **namespace** no cliente (`loja.`) prefixa tudo que a aplicação manda, evitando colisão de nomes entre times. Há clientes oficiais pra Python, Go, Java, Ruby, .NET e PHP."
                    },
                    {
                        "type": "text",
                        "value": "## 3. Os três tipos que a prova cobra\n\n- **gauge**: valor instantâneo que sobe e desce. Tamanho da fila, conexões ativas, itens no carrinho.\n- **count**: quantos eventos aconteceram; o Agent soma os pontos do intervalo de flush. Pedidos confirmados, erros, tentativas de login.\n- **histogram**: distribuição de valores, de onde saem média e percentis. Duração de requisição, tempo de render.\n\nO DogStatsD também aceita **sets** (contar valores distintos, como usuários únicos) e entrega **eventos e service checks**, extensões que o StatsD puro não tem. Um cliente StatsD genérico até funciona contra o Agent, mas sem essas extensões."
                    },
                    {
                        "type": "table",
                        "value": "[[\"Tipo\",\"O que mede\",\"Exemplo de uso\"],[\"gauge\",\"valor instantâneo\",\"tamanho atual da fila\"],[\"count\",\"eventos acumulados\",\"pedidos confirmados\"],[\"histogram\",\"distribuição de valores\",\"latência das requisições\"],[\"set\",\"valores distintos\",\"usuários únicos no dia\"]]"
                    },
                    {
                        "type": "text",
                        "value": "## 4. UDP, cliente sem bloqueio e volume\n\nO UDP é escolha de projeto: o cliente manda o datagrama e segue a vida, sem handshake nem confirmação. Se o Agent estiver fora do ar, a aplicação não trava; ela só perde as amostras daquele período, e o gráfico fica com um buraco em vez de uma fila esperando resposta.\n\nEm volume alto, o cliente **agrupa vários pontos num mesmo datagrama (batch)** e pode agregar antes de enviar, o que reduz pacotes na rede e o trabalho do flush. Quando milhares de pontos por segundo passam a sumir, as suspeitas clássicas são buffer de socket estourando no caminho ou UDP bloqueado entre a aplicação e o Agent."
                    },
                    {
                        "type": "quote",
                        "value": "Firewall ou network policy bloqueando UDP 8125 dá o sintoma clássico: métricas customizadas somem e o resto do host segue normal. E lembre do módulo 1: UDP é o protocolo sem garantia, escolhido de propósito aqui."
                    },
                    {
                        "type": "text",
                        "value": "## 5. De onde nascem as métricas customizadas\n\nUma **métrica customizada** é qualquer métrica fora do catálogo padrão, e ela tem três berços:\n\n1. **DogStatsD**: a aplicação instrumentada envia, como nesta aula.\n2. **Check Python**: um check customizado do Agent lê um sistema e publica com `self.gauge`.\n3. **API**: um POST no endpoint de métricas, aula seguinte.\n\nCada combinação da métrica com um conjunto único de tags conta como uma série distinta, e é isso que faz o volume crescer; o módulo 5 volta ao assunto."
                    },
                    {
                        "type": "text",
                        "value": "## 6. Resumo da aula\n\n- Servidor DogStatsD vem com o Agent, UDP 8125, flush por volta de 10 segundos.\n- Tipos cobrados: gauge (instantâneo), count (acumulado), histogram (distribuição).\n- Cliente manda e segue; sem bloqueio, sem confirmação.\n- Métrica customizada nasce do DogStatsD, do check Python ou da API."
                    }
                ],
                "questions": [
                    {
                        "statement": "Em qual porta e protocolo o DogStatsD escuta por padrão?",
                        "difficulty": "facil",
                        "explanation": "Resolução: o servidor DogStatsD vem habilitado no Agent v6+ escutando UDP na 8125. A 5002 é a GUI do Agent, a 443 é a saída HTTPS pro Datadog e a 8126 é do trace Agent.",
                        "options": [
                            {
                                "text": "UDP na porta 8125",
                                "isCorrect": true
                            },
                            {
                                "text": "TCP na porta 8125",
                                "isCorrect": false
                            },
                            {
                                "text": "UDP na porta 5002",
                                "isCorrect": false
                            },
                            {
                                "text": "HTTPS na porta 443",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Qual tipo de métrica DogStatsD é o certo para o tamanho atual da fila interna de jobs, um valor que sobe e desce?",
                        "difficulty": "facil",
                        "explanation": "Resolução: gauge é o valor instantâneo no momento do envio, exatamente o caso de tamanho de fila. Count soma eventos do intervalo e histogram mede distribuição de valores.",
                        "options": [
                            {
                                "text": "gauge, o valor instantâneo que sobe e desce",
                                "isCorrect": true
                            },
                            {
                                "text": "count, a soma dos eventos do intervalo de flush",
                                "isCorrect": false
                            },
                            {
                                "text": "histogram, a distribuição dos valores recebidos",
                                "isCorrect": false
                            },
                            {
                                "text": "set, a contagem de valores distintos no período",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "O serviço passou a emitir dezenas de milhares de pontos por segundo e pacotes do DogStatsD começam a se perder no cliente. Qual prática do cliente ajuda nesse volume?",
                        "difficulty": "medio",
                        "explanation": "Resolução: o cliente oficial agrupa vários pontos num mesmo datagrama, reduzindo a quantidade de pacotes e o risco de perda em volume alto. UDP não tem retransmissão nem confirmação pra explorar, e a porta do flush não é o gargalo.",
                        "options": [
                            {
                                "text": "Agrupar vários pontos num mesmo datagrama UDP",
                                "isCorrect": true
                            },
                            {
                                "text": "Trocar o transporte do cliente para TCP puro",
                                "isCorrect": false
                            },
                            {
                                "text": "Reenviar cada ponto até receber confirmação",
                                "isCorrect": false
                            },
                            {
                                "text": "Enviar tudo direto para a API sem passar pelo Agent",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Por que o envio de métrica por DogStatsD não bloqueia a aplicação?",
                        "difficulty": "medio",
                        "explanation": "Resolução: sobre UDP o cliente manda o datagrama e segue, sem handshake nem confirmação de recebimento. Se o Agent cai, a aplicação continua no ar e só as amostras do período se perdem.",
                        "options": [
                            {
                                "text": "O envio é sem resposta: manda o datagrama e segue",
                                "isCorrect": true
                            },
                            {
                                "text": "O Agent confirma cada ponto antes da aplicação seguir",
                                "isCorrect": false
                            },
                            {
                                "text": "O cliente abre conexão persistente direto com o Datadog",
                                "isCorrect": false
                            },
                            {
                                "text": "O DogStatsD persiste os pontos em disco antes de tudo",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Cenário: num cluster, as métricas customizadas de um pod novo sumiram, mas as métricas de sistema do nó continuam chegando. Qual é a suspeita mais provável?",
                        "difficulty": "dificil",
                        "explanation": "Resolução: métrica de sistema vem do check do Agent; métrica customizada depende do caminho DogStatsD, que é UDP 8125 entre o pod e o Agent. Se o resto flui, o caminho bloqueado é o UDP local, não a API key nem o crawler.",
                        "options": [
                            {
                                "text": "UDP 8125 bloqueado entre o pod e o Agent do nó",
                                "isCorrect": true
                            },
                            {
                                "text": "A API key do pod expirou e travou o envio",
                                "isCorrect": false
                            },
                            {
                                "text": "O flush do DogStatsD passou a rodar a cada hora",
                                "isCorrect": false
                            },
                            {
                                "text": "O crawler da nuvem não descobriu o pod novo",
                                "isCorrect": false
                            }
                        ]
                    }
                ]
            },
            {
                "titulo": "A API do Datadog e seus endpoints",
                "blocks": [
                    {
                        "type": "text",
                        "value": "# A API do Datadog e seus endpoints\n\nTudo que a UI faz, ela faz pela API REST: criar dashboard, listar hosts, postar métrica, silenciar monitor. A área Data Collection do guia cita os API endpoints, e a prova cobra dois eixos: qual chave autentica cada operação e o formato do corpo do POST de métrica."
                    },
                    {
                        "type": "quote",
                        "value": "Regra de ouro: **escrever (POST) pede a API key no header `DD-API-KEY`; ler (GET) também pede a application key em `DD-APPLICATION-KEY`**. GET com API key sozinha devolve 403, mesmo com a chave válida."
                    },
                    {
                        "type": "text",
                        "value": "## 1. Uma API REST por site\n\nA API mora em `https://api.<site>`, em que `<site>` é a região da sua organização: `api.datadoghq.com` no padrão US1, `api.datadoghq.eu` na UE, e assim por diante. Os clientes de biblioteca assumem US1 por padrão: se sua conta é de outra região, configure o host do cliente.\n\nO corpo das requisições e das respostas é **JSON**, o mesmo formato da aula 4 do módulo 1: chaves entre aspas duplas, vírgula separando elementos e nada de comentário."
                    },
                    {
                        "type": "text",
                        "value": "## 2. Autenticação com as duas chaves\n\nToda chamada carrega a **API key** no header `DD-API-KEY`. Ela identifica a organização e autoriza **escrever** dados. Para **ler** dados e mexer em configuração, a chamada também precisa da **application key** no header `DD-APPLICATION-KEY`, que representa acesso de conta completa ligado a um usuário ou conta de serviço.\n\nNa prática:\n\n- POST de métrica, log e evento: funciona só com a API key.\n- GET de dashboards, monitors e hosts: com API key sozinha devolve 403; precisa das duas."
                    },
                    {
                        "type": "text",
                        "value": "## 3. Enviando uma série de métrica\n\nO endpoint clássico é `POST /api/v1/series`. O curl com o header estilizado, seguido do corpo JSON da série que você já conheceu no módulo 1: cada item de `series` traz o nome da métrica, a lista de `points` e as `tags`."
                    },
                    {
                        "type": "code",
                        "value": "```bash\ncurl -X POST \"https://api.datadoghq.com/api/v1/series\" \\\n  -H \"Content-Type: application/json\" \\\n  -H \"DD-API-KEY: ${DD_API_KEY}\" \\\n  -d @serie.json\n```"
                    },
                    {
                        "type": "code",
                        "value": "```json\n{\n  \"series\": [\n    {\n      \"metric\": \"loja.pedido.confirmado\",\n      \"points\": [[\"2026-12-05T10:00:00Z\", 42]],\n      \"tags\": [\"env:prod\", \"regiao:sudeste\"]\n    }\n  ]\n}\n```"
                    },
                    {
                        "type": "text",
                        "value": "Cada par de `points` é o carimbo de tempo seguido do valor; o carimbo pode ir como UNIX ou ISO 8601. As `tags` definem a granularidade: a mesma métrica com conjuntos de tags diferentes cria séries diferentes, por isso tag demais aqui infla o volume."
                    },
                    {
                        "type": "table",
                        "value": "[[\"Endpoint\",\"Método típico\",\"O que faz\"],[\"/api/v1/series\",\"POST\",\"envia pontos de métrica\"],[\"/api/v1/validate\",\"GET\",\"valida a API key\"],[\"/api/v1/hosts\",\"GET\",\"lista os hosts da org\"],[\"/api/v1/dashboard\",\"GET e POST\",\"lista e cria dashboards\"],[\"/api/v1/monitor\",\"GET e POST\",\"lista e cria monitores\"]]"
                    },
                    {
                        "type": "text",
                        "value": "## 4. Lendo dados com GET\n\nAs chamadas de leitura carregam as duas chaves. O exemplo lista os hosts da organização:"
                    },
                    {
                        "type": "code",
                        "value": "```bash\ncurl -sS \"https://api.datadoghq.com/api/v1/hosts\" \\\n  -H \"DD-API-KEY: ${DD_API_KEY}\" \\\n  -H \"DD-APPLICATION-KEY: ${DD_APP_KEY}\"\n```"
                    },
                    {
                        "type": "text",
                        "value": "## 5. Rate limit lido na resposta\n\nA API limita chamadas por período, e o lugar pra ler isso são os **headers da resposta**: `X-RateLimit-Limit`, `X-RateLimit-Remaining` e `X-RateLimit-Reset` dizem o teto, o que sobrou na janela e quando ela renova. Ao bater o teto, a chamada devolve 429.\n\nNo endpoint de séries, o custo da chamada cresce com o número de pontos e séries enviados: prefira um POST com vários pontos a muitos POSTs pequenos."
                    },
                    {
                        "type": "quote",
                        "value": "403 num GET com API key correta quase sempre é falta de application key, não de permissão de nuvem. E 400 com corpo rejeitado volta pra aula de JSON: vírgula sobrando no último elemento."
                    },
                    {
                        "type": "text",
                        "value": "## 6. Resumo da aula\n\n- API REST por site (api.datadoghq.com, api.datadoghq.eu), corpo em JSON.\n- Escrita com API key; leitura pede API key mais application key.\n- POST /api/v1/series envia séries com metric, points e tags.\n- Rate limit se lê nos headers X-RateLimit-* da resposta."
                    }
                ],
                "questions": [
                    {
                        "statement": "Qual header autentica um POST de métrica no endpoint de séries?",
                        "difficulty": "facil",
                        "explanation": "Resolução: a escrita é autenticada pela API key no header DD-API-KEY. A application key em DD-APPLICATION-KEY é exigência da leitura, e Bearer de sessão não existe nesse contexto.",
                        "options": [
                            {
                                "text": "DD-API-KEY com a API key",
                                "isCorrect": true
                            },
                            {
                                "text": "DD-APPLICATION-KEY com a application key",
                                "isCorrect": false
                            },
                            {
                                "text": "Authorization Bearer com token de sessão",
                                "isCorrect": false
                            },
                            {
                                "text": "X-Api-Key com a chave do site da conta",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Um GET de dashboards com API key válida devolve 403. Qual é a causa?",
                        "difficulty": "facil",
                        "explanation": "Resolução: leitura exige as duas chaves; com API key sozinha a resposta é 403 mesmo com a chave válida. Falta o header DD-APPLICATION-KEY com a application key.",
                        "options": [
                            {
                                "text": "Falta a application key no header da chamada",
                                "isCorrect": true
                            },
                            {
                                "text": "A API key foi revogada na organização",
                                "isCorrect": false
                            },
                            {
                                "text": "O endpoint de dashboards está fora do ar",
                                "isCorrect": false
                            },
                            {
                                "text": "O rate limit da hora já foi estourado",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "No corpo do POST /api/v1/series, o que significa cada par dentro da lista points?",
                        "difficulty": "medio",
                        "explanation": "Resolução: cada par é o carimbo de tempo e o valor do ponto daquela métrica, na ordem. Nome da métrica vai em metric, host vai como tag e não existe ID de série no corpo.",
                        "options": [
                            {
                                "text": "O carimbo de tempo e o valor do ponto",
                                "isCorrect": true
                            },
                            {
                                "text": "O nome da métrica e o host de origem",
                                "isCorrect": false
                            },
                            {
                                "text": "O valor mínimo e o máximo do intervalo",
                                "isCorrect": false
                            },
                            {
                                "text": "O ID da série e o total de pontos",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Como descobrir quantas chamadas ainda restam na janela atual do rate limit?",
                        "difficulty": "medio",
                        "explanation": "Resolução: os headers da resposta informam o rate limit: X-RateLimit-Remaining traz o que sobrou na janela e X-RateLimit-Reset quando ela renova. Não há endpoint de consulta nem isso passa pelo log do Agent.",
                        "options": [
                            {
                                "text": "Lendo o header X-RateLimit-Remaining da resposta",
                                "isCorrect": true
                            },
                            {
                                "text": "Chamando GET /api/v1/validate antes de cada POST",
                                "isCorrect": false
                            },
                            {
                                "text": "Consultando o endpoint de uso da organização",
                                "isCorrect": false
                            },
                            {
                                "text": "Contando as respostas 429 no log do Agent",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Um script interno precisa listar monitores e também postar métricas. Quais chaves ele precisa configurar?",
                        "difficulty": "dificil",
                        "explanation": "Resolução: postar métrica é escrita e funciona com a API key; listar monitores é leitura e exige API key mais application key. Logo o script precisa das duas chaves configuradas pra cobrir as duas operações.",
                        "options": [
                            {
                                "text": "API key para postar e as duas para listar",
                                "isCorrect": true
                            },
                            {
                                "text": "Somente a application key nas duas chamadas",
                                "isCorrect": false
                            },
                            {
                                "text": "Somente a API key nas duas chamadas",
                                "isCorrect": false
                            },
                            {
                                "text": "Application key para postar e nenhuma para listar",
                                "isCorrect": false
                            }
                        ]
                    }
                ]
            },
            {
                "titulo": "ddtrace e APM em fundamentos",
                "blocks": [
                    {
                        "type": "text",
                        "value": "# ddtrace e APM em fundamentos\n\nO terceiro pilar, traces, também precisa de coleta, e a área Data Collection do guia inclui as bibliotecas de tracing: **ddtrace** em Python e equivalentes nas outras linguagens. Em fundamentos, a meta é uma só: entender o encadeamento aplicação instrumentada, Agent que recebe, APM que visualiza."
                    },
                    {
                        "type": "quote",
                        "value": "A prova de fundamentos não pede instrumentar na mão. Pede o **fluxo: a biblioteca gera spans, o Agent recebe e encaminha, o APM monta o trace por serviço**. ddtrace é o nome da biblioteca Python; cada linguagem tem a sua."
                    },
                    {
                        "type": "text",
                        "value": "## 1. De métrica para trace\n\nA métrica diz quanto; o trace diz por onde a requisição passou e onde demorou. Um **trace** é a árvore de **spans**: a span da requisição web contém a span da chamada ao banco, que contém a span da query. Cada span tem nome, duração e tags de serviço.\n\nSomando traces, o APM calcula latência, taxa de erro e throughput por serviço sem você instrumentar cada número à mão. A granularidade fina, tipo o tempo de uma função específica, vem de spans criadas no código quando valer a pena."
                    },
                    {
                        "type": "text",
                        "value": "## 2. ddtrace em Python\n\nO caminho mínimo em Python é instalar a biblioteca e rodar a aplicação pelo launcher dela:"
                    },
                    {
                        "type": "code",
                        "value": "```bash\npip install ddtrace\nDD_AGENT_HOST=127.0.0.1 ddtrace-run python app.py\n```"
                    },
                    {
                        "type": "text",
                        "value": "O `ddtrace-run` ativa a **instrumentação automática**: web frameworks, drivers de banco e clientes HTTP comuns passam a emitir spans sem tocar no código da aplicação. Quando você quer uma span sua, o tracer marca o trecho:"
                    },
                    {
                        "type": "code",
                        "value": "```python\nfrom ddtrace import tracer\n\n@tracer.wrap(name=\"pagamento.processar\")\ndef processar(pedido):\n    debitar(pedido)\n```"
                    },
                    {
                        "type": "table",
                        "value": "[[\"Linguagem\",\"Biblioteca de tracing\",\"Ponto de partida\"],[\"Python\",\"ddtrace\",\"ddtrace-run python app.py\"],[\"Node.js\",\"dd-trace\",\"require e init no entrypoint\"],[\"Java\",\"dd-trace-java\",\"javaagent na linha de comando\"],[\"Go\",\"dd-trace-go\",\"import do tracer no código\"]]"
                    },
                    {
                        "type": "text",
                        "value": "## 3. O caminho do trace até o APM\n\nO fluxo que a prova cobra, em três etapas:\n\n1. A aplicação instrumentada gera spans e envia pro **Agent**, cujo trace Agent escuta localmente (porta 8126 TCP por padrão).\n2. O Agent **encaminha** os traces pro Datadog junto com o resto da telemetria do host.\n3. No **APM**, os traces aparecem agrupados por serviço, com service map, latência e taxa de erro.\n\nDetalhe que aparece em cenário de contêiner: quando a aplicação roda fora do localhost do Agent, é preciso aceitar tráfego não local no APM do Agent (`apm_config` com `apm_non_local_traffic: true`, ou `DD_APM_NON_LOCAL_TRAFFIC=true`). Sem isso a aplicação manda e o Agent não escuta."
                    },
                    {
                        "type": "quote",
                        "value": "Vocabulário exato: **span é a unidade, trace é a requisição inteira**. A biblioteca só coleta; quem visualiza é o APM. E o trio `env`, `service`, `version` amarra trace, métrica e log do mesmo contexto."
                    },
                    {
                        "type": "text",
                        "value": "## 4. O serviço amarra tudo\n\nA tag `service` é o que dá identidade ao trace no APM: a plataforma lista `service:pagamento-api`, `service:checkout-web`, e o service map desenha as dependências entre eles. Junto com `env` e `version` forma o **unified service tagging**, o trio que permite pular do trace pro log e pra métrica do mesmo deploy.\n\nO erro mais comum na prática é service name inconsistente entre réplicas do mesmo serviço: gera serviço fantasma no APM e buraco no service map."
                    },
                    {
                        "type": "text",
                        "value": "## 5. Resumo da aula\n\n- ddtrace é a biblioteca de tracing do Python; dd-trace no Node, dd-trace-java no Java.\n\n- Fluxo: aplicação instrumentada gera spans, Agent recebe e encaminha, APM visualiza.\n\n- Span é o trecho; trace é a requisição; service agrupa no APM.\n\n- Fora do localhost, o APM do Agent pede tráfego não local habilitado."
                    }
                ],
                "questions": [
                    {
                        "statement": "Qual é o nome da biblioteca de tracing oficial do Datadog para Python?",
                        "difficulty": "facil",
                        "explanation": "Resolução: em Python a biblioteca é a ddtrace, instalada com pip e ativada com ddtrace-run. dogstatsd é o servidor de métricas do Agent e dd-trace é a biblioteca de Node.js.",
                        "options": [
                            {
                                "text": "ddtrace",
                                "isCorrect": true
                            },
                            {
                                "text": "dogstatsd",
                                "isCorrect": false
                            },
                            {
                                "text": "datadog-agent",
                                "isCorrect": false
                            },
                            {
                                "text": "dd-trace-node",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "No fluxo do APM em fundamentos, qual é o papel do Agent?",
                        "difficulty": "facil",
                        "explanation": "Resolução: o Agent recebe os traces que a biblioteca da aplicação envia e encaminha pro Datadog. Quem gera spans é a instrumentação no código, e quem visualiza é o APM na plataforma.",
                        "options": [
                            {
                                "text": "Receber os traces da aplicação e enviar ao Datadog",
                                "isCorrect": true
                            },
                            {
                                "text": "Gerar spans instrumentando o código da aplicação",
                                "isCorrect": false
                            },
                            {
                                "text": "Renderizar o flame graph do trace na interface",
                                "isCorrect": false
                            },
                            {
                                "text": "Guardar os traces em disco por quinze dias",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "No vocabulário do APM, o que é uma span?",
                        "difficulty": "medio",
                        "explanation": "Resolução: a span é um trecho nomeado e cronometrado dentro do trace, como uma chamada ao banco. O trace é o conjunto completo da requisição atravessando os serviços, não uma métrica nem um host.",
                        "options": [
                            {
                                "text": "Um trecho com nome e duração dentro do trace",
                                "isCorrect": true
                            },
                            {
                                "text": "O conjunto completo de uma requisição entre serviços",
                                "isCorrect": false
                            },
                            {
                                "text": "Uma métrica de latência derivada do serviço",
                                "isCorrect": false
                            },
                            {
                                "text": "O host onde a aplicação instrumentada roda",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Como ativar a instrumentação automática de tracing numa aplicação Flask já existente em Python?",
                        "difficulty": "medio",
                        "explanation": "Resolução: o launcher ddtrace-run carrega a instrumentação automática de frameworks e bibliotecas sem alterar o código. Não existe check flask em conf.d para tracing nem POST de spans no endpoint de séries.",
                        "options": [
                            {
                                "text": "Rodar com ddtrace-run python app.py",
                                "isCorrect": true
                            },
                            {
                                "text": "Ativar o check flask no conf.d do Agent",
                                "isCorrect": false
                            },
                            {
                                "text": "Postar as spans em /api/v1/series por curl",
                                "isCorrect": false
                            },
                            {
                                "text": "Reinstalar o Agent com a flag de APM",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Cenário: num cluster, a aplicação de um pod manda traces pro Agent do nó e nada chega ao APM, mas as métricas de sistema do nó sobem normal. Qual é a suspeita mais provável?",
                        "difficulty": "dificil",
                        "explanation": "Resolução: métrica de sistema é coleta local do Agent; trace vem de fora, do pod da aplicação, e o recebimento de tráfego não local no APM do Agent é uma configuração separada (DD_APM_NON_LOCAL_TRAFFIC). Sem ela, a aplicação envia e o Agent não escuta.",
                        "options": [
                            {
                                "text": "O Agent não aceita tráfego APM não local",
                                "isCorrect": true
                            },
                            {
                                "text": "O tracer precisa da application key da org",
                                "isCorrect": false
                            },
                            {
                                "text": "O APM exige uma span por requisição validada",
                                "isCorrect": false
                            },
                            {
                                "text": "O check do Agent não conhece esse framework",
                                "isCorrect": false
                            }
                        ]
                    }
                ]
            }
        ]
    },
    {
        "titulo": "Módulo 5 - Tags e métricas",
        "aulas": [
            {
                "titulo": "Estratégia de tags e boas práticas",
                "blocks": [
                    {
                        "type": "text",
                        "value": "# Estratégia de tags e boas práticas\n\nA área Data Collection do guia da prova cita tagging explicitamente, e a área de visualização cobra tags de novo em busca e filtro. Tag é o metadado que amarra seus dados: sem estratégia, cada time etiqueta do seu jeito e a plataforma inteira vira um armário sem ordem. Esta aula monta a estratégia do jeito que a doc oficial recomenda."
                    },
                    {
                        "type": "quote",
                        "value": "Decore as três: **formato chave:valor**, **case consistente** e **chaves fixas** como env, service e region. A prova adora o cenário em que a mesma informação foi parar em duas tags diferentes."
                    },
                    {
                        "type": "text",
                        "value": "## 1. O que é uma tag\n\nUma **tag** é um par `chave:valor` anexado a um host, uma métrica, um log ou um trace. Ela não muda o dado: ela o descreve. `env:prod` num ponto de CPU diz que aquele ponto veio de produção, e é isso que permite fatiar qualquer gráfico por ambiente depois.\n\nSem tag, você tem uma pilha de números com nome; com tag, você tem perguntas que dão pra responder: CPU por ambiente, latência por versão, erro por região."
                    },
                    {
                        "type": "text",
                        "value": "## 2. Formato e sintaxe\n\nRegras de escrita que a doc oficial fixa:\n\n1. A tag inteira usa **chave:valor**; os dois pontos separam os dois lados.\n2. Deve começar com **letra**; o resto pode ter letras, números, underscore, hífen, ponto e barra.\n3. Tags são **case-sensitive**: `env:prod` e `Env:prod` são duas tags diferentes.\n4. A tag de valor simples sem chave (`prod`) é aceita, mas chave e valor é a prática que escala.\n\nA recomendação de ouro é tudo em **minúsculas**: `env:prod`, `region:sudeste`, `service:checkout`."
                    },
                    {
                        "type": "code",
                        "value": "```yaml\n# Tags do host no datadog.yaml\n# Tudo que o Agent coleta neste host herda essas tags\ntags:\n  - env:prod\n  - region:sudeste\n  - team:plataforma\n```"
                    },
                    {
                        "type": "text",
                        "value": "## 3. Boas práticas de estratégia\n\n1. **Case consistente**: padronize minúsculas e escreva no runbook. `Env:prod` num host e `env:prod` no resto quebra qualquer busca.\n2. **Chaves fixas e poucas**: defina um conjunto estrito (`env`, `service`, `version`, `region`, `team`) e proíba variações criativas tipo `ambiente`, `environment`, `env-prod`.\n3. **Granularidade com propósito**: cada tag precisa responder uma pergunta que alguém faz. Tag que ninguém filtra é ruído.\n4. **Cardinalidade baixa em métricas**: valores possíveis na casa das dezenas. Identificador como `user_id` vira milhares de séries, assunto da última aula deste módulo.\n5. **Um vocabulário pra tudo**: as mesmas chaves em métricas, logs e traces são o que permite a correlação entre pilares."
                    },
                    {
                        "type": "table",
                        "value": "[[\"Prática\",\"Certo\",\"Errado\"],[\"Case\",\"env:prod em toda a stack\",\"Env:prod num host, env:prod no resto\"],[\"Chaves\",\"conjunto fixo: env, service, region\",\"time novo inventa ambiente:prod\"],[\"Valores\",\"poucos valores previsíveis\",\"user_id com milhões de valores\"],[\"Escopo\",\"a mesma chave nos três pilares\",\"chaves diferentes em log e métrica\"]]"
                    },
                    {
                        "type": "text",
                        "value": "## 4. Herança de tags\n\nTags se aplicam em camadas e as camadas se somam:\n\n- **Tags do host**, configuradas no `datadog.yaml` ou pela UI, são aplicadas automaticamente a **todas as métricas coletadas naquele host**: sistema, integrações e o que vier de DogStatsD.\n- **Tags da métrica**, enviadas no DogStatsD ou pela API, viajam junto do ponto e se somam às do host.\n- **Tags de serviço**, do unified service tagging e da identificação automática de processos, entram por biblioteca.\n\nÉ por isso que `region:sudeste` no `datadog.yaml` já aparece no gráfico de CPU sem tocar em mais nada."
                    },
                    {
                        "type": "text",
                        "value": "## 5. Unified service tagging\n\nO padrão oficial pra contêineres e orquestradores é o **unified service tagging**: as três tags reservadas `env`, `service` e `version` aplicadas juntas na mesma stack. Com as três no lugar, métricas, traces e logs do mesmo deploy se correlacionam, e você compara a latência da versão 1.4 contra a 1.5 sem esforço.\n\nEm contêiner, o caminho canônico são as variáveis de ambiente:"
                    },
                    {
                        "type": "code",
                        "value": "```yaml\n# Unified service tagging no docker-compose\nservices:\n  checkout:\n    image: loja/checkout:1.4.2\n    environment:\n      - DD_ENV=prod\n      - DD_SERVICE=checkout\n      - DD_VERSION=1.4.2\n```"
                    },
                    {
                        "type": "quote",
                        "value": "Pegadinha clássica: `env:prod` e `Env:prod` **não são a mesma tag**. A prova monta o cenário da busca que não acha o host exatamente com esse detalhe de case."
                    },
                    {
                        "type": "text",
                        "value": "## 6. Onde aplicar tags\n\nQuatro portas de entrada que a prova espera você conhecer:\n\n1. **Agent**: lista `tags` no `datadog.yaml`; vale pro host inteiro por herança.\n2. **Integração de nuvem**: tags de conta no arquivo da integração, como `account_tags` no `datadog-aws.yaml`, aplicadas às métricas coletadas pelo crawler.\n3. **DogStatsD e API**: tags no momento do envio da métrica, junto do valor.\n4. **UI**: na página do host, editando as tags direto na interface.\n\nQuanto mais pra baixo na stack a tag nasce, no host ou na conta, menos repetição sobra no código da aplicação."
                    },
                    {
                        "type": "text",
                        "value": "## 7. Resumo da aula\n\n- Tag é `chave:valor`, case-sensitive, melhor sempre em minúsculas.\n- Conjunto estrito de chaves: env, service, version, region, team.\n- Tags do host são herdadas por tudo que o host coleta.\n- Unified service tagging: env, service e version juntas em contêiner.\n- Identificador de alta cardinalidade não é assunto de tag de métrica; fica nos logs."
                    }
                ],
                "questions": [
                    {
                        "statement": "Qual opção escreve uma tag no formato que o Datadog espera?",
                        "difficulty": "facil",
                        "explanation": "A sintaxe de tag é chave:valor com dois pontos separando os lados. Igual, underscore e hífen não separam chave de valor, então as outras opções viram um único termo sem estrutura.",
                        "options": [
                            {
                                "text": "env:prod",
                                "isCorrect": true
                            },
                            {
                                "text": "env=prod",
                                "isCorrect": false
                            },
                            {
                                "text": "env_prod",
                                "isCorrect": false
                            },
                            {
                                "text": "prod-ambiente",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "O time aplicou a tag Env:prod num host e env:prod nos outros nove hosts da mesma stack. Por que a busca por env:prod não traz o dado desse host?",
                        "difficulty": "medio",
                        "explanation": "Tags são case-sensitive: Env:prod e env:prod são duas tags distintas, e a busca pela minúscula não alcança o host etiquetado com maiúscula. A prática recomendada é padronizar tudo em minúsculas no runbook.",
                        "options": [
                            {
                                "text": "Tags são case-sensitive: Env e env são chaves distintas",
                                "isCorrect": true
                            },
                            {
                                "text": "A tag do host é aplicada apenas aos checks de integração",
                                "isCorrect": false
                            },
                            {
                                "text": "O Agent precisa de restart para indexar a busca",
                                "isCorrect": false
                            },
                            {
                                "text": "Busca por tag só funciona com tags da integração",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Você quer que toda métrica coletada num host já carregue region:sudeste, sem tocar na aplicação. Onde configurar?",
                        "difficulty": "medio",
                        "explanation": "Tags definidas no host são herdadas por tudo que o Agent coleta nele, incluindo métricas de sistema e integrações, sem mexer na aplicação. Tags por métrica exigiriam editar cada envio.",
                        "options": [
                            {
                                "text": "Nas tags do host, no datadog.yaml",
                                "isCorrect": true
                            },
                            {
                                "text": "Nas tags enviadas junto de cada métrica pelo DogStatsD",
                                "isCorrect": false
                            },
                            {
                                "text": "Na cláusula by de cada query dos dashboards",
                                "isCorrect": false
                            },
                            {
                                "text": "No filtro de tag de cada monitor da stack",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Numa stack de contêineres, o time quer correlacionar métricas, traces e logs por deploy, comparando versões do serviço. Qual conjunto de tags a prática oficial recomenda?",
                        "difficulty": "dificil",
                        "explanation": "O unified service tagging é o padrão oficial com as três tags reservadas env, service e version aplicadas juntas, em contêiner via DD_ENV, DD_SERVICE e DD_VERSION. Com elas, os três pilares se correlacionam por deploy.",
                        "options": [
                            {
                                "text": "env, service e version juntas",
                                "isCorrect": true
                            },
                            {
                                "text": "host, region e datacenter em cada métrica",
                                "isCorrect": false
                            },
                            {
                                "text": "team, squad e canal de suporte por serviço",
                                "isCorrect": false
                            },
                            {
                                "text": "image, release e data do build no Agent",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Qual tag é a pior escolha pra acompanhar uma métrica de negócio no Datadog?",
                        "difficulty": "facil",
                        "explanation": "Tags com milhões de valores possíveis, como user_id, multiplicam a quantidade de séries da métrica e estouram o volume de custom metrics. env, region e team têm cardinalidade baixa e segura.",
                        "options": [
                            {
                                "text": "user_id com milhões de valores",
                                "isCorrect": true
                            },
                            {
                                "text": "env com os valores prod e staging",
                                "isCorrect": false
                            },
                            {
                                "text": "region com as 4 regiões da loja",
                                "isCorrect": false
                            },
                            {
                                "text": "team com os nomes dos times",
                                "isCorrect": false
                            }
                        ]
                    }
                ]
            },
            {
                "titulo": "Métricas e timeseries",
                "blocks": [
                    {
                        "type": "text",
                        "value": "# Métricas e timeseries\n\nMétrica é o pilar que a prova mais usa em cenário de gráfico, alerta e dashboard. Esta aula destrincha a anatomia de uma métrica, o que exatamente é uma timeseries e os tipos que o Datadog suporta, do namespace de sistema ao prefixo de métrica de negócio."
                    },
                    {
                        "type": "quote",
                        "value": "Saiba de cabeça o par **gauge contra count**: gauge é valor medido no instante (memória em uso), count é acumulado de eventos (pedidos criados). A questão que mostra um número e pergunta o tipo é a mais comum da área."
                    },
                    {
                        "type": "text",
                        "value": "## 1. Anatomia de uma métrica\n\nUma métrica é um fluxo de **pontos**: pares de `valor` e `carimbo de tempo`, enviados ao longo do tempo e identificados por um **nome** e por um conjunto de **tags**. Um ponto de `system.cpu.user` com valor 42 às 10:03 é só isso: número, hora, nome e etiquetas.\n\nO nome diz o que foi medido, as tags dizem de onde veio, os pontos dizem quando e quanto."
                    },
                    {
                        "type": "text",
                        "value": "## 2. O que é uma timeseries\n\nUma **timeseries** (série temporal) é a sequência de pontos de uma combinação única de nome + tags. `system.cpu.user` com `host:web-1` é uma série; `system.cpu.user` com `host:web-2` é outra série, separada.\n\nQuando um gráfico mostra 10 linhas de CPU, são 10 timeseries da mesma métrica, uma por host. Mudou qualquer tag, mudou de série: é esse detalhe que rege o volume de métricas customizadas na última aula do módulo."
                    },
                    {
                        "type": "table",
                        "value": "[[\"Tipo\",\"O que representa\",\"Exemplo típico\"],[\"Gauge\",\"valor medido num instante\",\"system.mem.used\"],[\"Count\",\"quantidade de eventos no intervalo\",\"pedidos criados por minuto\"],[\"Rate\",\"count derivado por segundo\",\"requisições por segundo\"],[\"Histogram\",\"distribuição de valores amostrados\",\"latência das requisições\"]]"
                    },
                    {
                        "type": "text",
                        "value": "## 3. Gauge, count, rate e histogram\n\n- **Gauge**: fotografia do valor agora. Memória em uso, temperatura, tamanho da fila. O Datadog plota o valor recebido no momento.\n- **Count**: acumulado de eventos num intervalo de flush. Contar requisições processadas, arquivos criados, erros.\n- **Rate**: a variação por segundo derivada de um count; serve pra comparar throughput de janelas diferentes.\n- **Histogram**: amostra da distribuição de valores. O Datadog deriva várias séries do mesmo histogram, como média, máximo, mediana e percentis (p95), e cada derivada conta como série própria.\n\nNo DogStatsD, cada tipo tem chamada própria:"
                    },
                    {
                        "type": "code",
                        "value": "```python\nfrom datadog import initialize, statsd\n\ninitialize()\nstatsd.gauge(\"loja.fila.pagamentos\", 34, tags=[\"env:prod\"])\nstatsd.increment(\"loja.pedido.criado\", tags=[\"env:prod\"])\nstatsd.histogram(\"loja.checkout.latencia\", 245, tags=[\"env:prod\"])\n```"
                    },
                    {
                        "type": "text",
                        "value": "## 4. O namespace system.*\n\nO Agent instala e já coleta o essencial do host sem configuração nenhuma: o namespace **system** cobre CPU, memória, disco, rede e load. Os nomes que mais aparecem em prova:\n\n- `system.cpu.user`: tempo de CPU em espaço de usuário.\n- `system.mem.used`: memória em uso.\n- `system.swap.free`: swap livre.\n- `system.disk.in_use`: fração de disco ocupada.\n- `system.net.bytes_rcvd`: bytes recebidos na rede.\n\nJunto vem o namespace `agent.*`, métricas do próprio Agent (forwarder, coleta), útil no troubleshooting do módulo 7."
                    },
                    {
                        "type": "text",
                        "value": "## 5. Métricas de negócio e o prefixo custom\n\nMétrica de negócio é a que não existe em lugar nenhum: pedidos, carrinhos, assinaturas. Ela entra por DogStatsD, check customizado ou API, e o nome é escolha sua. Convenção que evita colisão: **prefixo do domínio**, ponto, o fato medido.\n\n`loja.pedido.criado`, `checkout.pagamento.aprovado`, `app.fila.pendente`: leitura imediata e nenhuma chance de conflitar com `system.*` ou com namespace de integração como `docker.*`."
                    },
                    {
                        "type": "quote",
                        "value": "A prova troca as palavras: mostra **quantidade acumulada de eventos** e espera count; mostra **valor medido num instante** e espera gauge. Leia o que o número é, não o nome bonito da métrica."
                    },
                    {
                        "type": "text",
                        "value": "## 6. Unidades e metadados da métrica\n\nCada métrica aceita metadados de **unidade** (byte, segundo, porcentagem) e tipo, definidos na página da métrica. A unidade não muda o valor: muda o eixo do gráfico, a leitura do operador e o limiar de alerta legível. Definir `system.disk.in_use` como fração e `loja.checkout.latencia` como milissegundo é parte da estratégia, não enfeite."
                    },
                    {
                        "type": "text",
                        "value": "## 7. Resumo da aula\n\n- Métrica é nome + tags + pontos (valor, carimbo de tempo).\n- Timeseries: uma por combinação única de nome e tags.\n- Gauge mede instante, count acumula eventos, rate deriva por segundo, histogram amostra distribuição.\n- system.* vem por padrão do Agent; métrica de negócio usa prefixo próprio."
                    }
                ],
                "questions": [
                    {
                        "statement": "Qual tipo de métrica representa a memória em uso medida num instante específico?",
                        "difficulty": "facil",
                        "explanation": "Gauge é o valor medido num instante, como memória em uso ou tamanho de fila. Count acumula eventos num intervalo e histogram amostra uma distribuição.",
                        "options": [
                            {
                                "text": "Gauge",
                                "isCorrect": true
                            },
                            {
                                "text": "Count",
                                "isCorrect": false
                            },
                            {
                                "text": "Histogram",
                                "isCorrect": false
                            },
                            {
                                "text": "Rate",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "A aplicação deve reportar o total de requisições processadas a cada intervalo de flush. Qual tipo de métrica envia?",
                        "difficulty": "medio",
                        "explanation": "Count acumula a quantidade de eventos no intervalo, exatamente o total de requisições processadas. Gauge mede estado instantâneo e rate é derivado por segundo na plataforma, não enviado pela aplicação.",
                        "options": [
                            {
                                "text": "Count, que acumula eventos no intervalo",
                                "isCorrect": true
                            },
                            {
                                "text": "Gauge, que mede o valor do instante",
                                "isCorrect": false
                            },
                            {
                                "text": "Histogram, que amostra a distribuição dos valores",
                                "isCorrect": false
                            },
                            {
                                "text": "Rate, que é derivado por segundo",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "O time quer ver a distribuição das latências das requisições, incluindo mediana e p95. Qual tipo de métrica entrega isso?",
                        "difficulty": "medio",
                        "explanation": "Histogram amostra a distribuição de valores e gera séries derivadas como média, mediana, máximo e percentis. Os outros tipos entregam um número só, sem distribuição.",
                        "options": [
                            {
                                "text": "Histogram",
                                "isCorrect": true
                            },
                            {
                                "text": "Gauge",
                                "isCorrect": false
                            },
                            {
                                "text": "Count",
                                "isCorrect": false
                            },
                            {
                                "text": "Service check",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "O Agent acabou de ser instalado e já coleta CPU, memória e disco sem configuração. Sob qual namespace essas métricas aparecem?",
                        "difficulty": "facil",
                        "explanation": "Métricas de sistema vêm por padrão no namespace system.*, como system.cpu.user e system.mem.used. O namespace agent.* monitora o próprio Agent.",
                        "options": [
                            {
                                "text": "system.*",
                                "isCorrect": true
                            },
                            {
                                "text": "agent.*",
                                "isCorrect": false
                            },
                            {
                                "text": "host.*",
                                "isCorrect": false
                            },
                            {
                                "text": "metrics.*",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "A métrica system.cpu.user é reportada por 10 hosts, cada um com sua tag host. Quantas timeseries essa métrica representa?",
                        "difficulty": "dificil",
                        "explanation": "Cada combinação única de nome e valores de tags é uma timeseries própria: 10 hosts geram 10 séries de system.cpu.user. O nome ser o mesmo não funde as séries, e o intervalo do gráfico não muda essa contagem.",
                        "options": [
                            {
                                "text": "10, uma por combinação única de nome e tags",
                                "isCorrect": true
                            },
                            {
                                "text": "1, porque o nome da métrica é o mesmo nos hosts",
                                "isCorrect": false
                            },
                            {
                                "text": "20, porque cada host gera linha e agregação",
                                "isCorrect": false
                            },
                            {
                                "text": "Depende do intervalo de tempo do gráfico aberto",
                                "isCorrect": false
                            }
                        ]
                    }
                ]
            },
            {
                "titulo": "Busca e filtro com tags e facets",
                "blocks": [
                    {
                        "type": "text",
                        "value": "# Busca e filtro com tags e facets\n\nDe nada vale etiquetar tudo se você não souber perguntar. A prova cobra a sintaxe de busca com tags em qualquer pilar: Log Explorer, lista de métricas, monitores, host map. Esta aula é o kit de perguntas: operadores lógicos, curinga e facets."
                    },
                    {
                        "type": "quote",
                        "value": "Sintaxe de prova: `env:prod AND region:sudeste`. Dois pontos dentro do termo, **AND maiúsculo** entre termos. Usar `and` minúsculo ou `=` no lugar dos dois pontos são os distratores favoritos."
                    },
                    {
                        "type": "text",
                        "value": "## 1. A busca por tag\n\nO filtro básico é o par `chave:valor`, exatamente o formato da tag. `env:prod` no Log Explorer traz só os logs que carregam essa tag; a mesma sintaxe vale na busca de traces, de monitores e de hosts. A busca casa o valor por inteiro: `env:prod` não traz `env:staging`."
                    },
                    {
                        "type": "code",
                        "value": "```text\n# Um termo\nenv:prod\n\n# Dois termos juntos: AND maiúsculo\nenv:prod AND region:sudeste\n\n# Um dos dois: OR\nservice:checkout OR service:pagamentos\n\n# Excluir um termo: NOT\nenv:prod NOT status:error\n\n# Curinga no valor: casa o prefixo\nservice:check*\n```"
                    },
                    {
                        "type": "text",
                        "value": "## 2. AND, OR, NOT e curinga\n\n- **AND**: os dois termos precisam estar presentes. O operador explícito em maiúsculo é o que a prova espera ver.\n- **OR**: um dos lados basta, inclusive na mesma chave (`region:sudeste OR region:sul`).\n- **NOT**: exclui o que casa o termo seguinte. `env:prod NOT status:error` é produção sem erro de cliente.\n- **Curinga**: o asterisco casa qualquer sequência. `service:check*` pega `checkout` e `checkout-api`.\n\nMaiúsculo e minúsculo importam nos operadores também: `and` minúsculo não é o operador."
                    },
                    {
                        "type": "table",
                        "value": "[[\"Operador\",\"Função\",\"Exemplo\"],[\"AND\",\"os dois presentes\",\"env:prod AND region:sudeste\"],[\"OR\",\"um dos lados\",\"region:sudeste OR region:sul\"],[\"NOT\",\"exclui o termo\",\"env:prod NOT status:error\"],[\"*\",\"curinga de sequência\",\"service:check*\"]]"
                    },
                    {
                        "type": "text",
                        "value": "## 3. Facets no Log Explorer\n\nLogs chegam com atributos estruturados, campos do log parseado como `http.status_code`. Um **facet** é um atributo promovido a filtro: aparece no painel lateral com contagem por valor, permite filtrar a busca com um clique e serve pra agrupar resultados.\n\nFacet é diferente de tag: tag é metadado anexado na coleta, facet é um atributo de log que você promoveu na interface pra virar alavanca de filtro. A prova descreve o painel lateral com valores contados e pergunta o nome disso: facet."
                    },
                    {
                        "type": "text",
                        "value": "## 4. Filtrando métricas\n\nNo lado das métricas, duas portas:\n\n1. **Metrics Explorer**: plota qualquer métrica por nome e filtro de tag num gráfico ad hoc, sem criar dashboard. É o rascunho de investigação.\n2. **Lista de métricas** (Metrics > Summary): todas as métricas da org com volume de custom metrics, última vez vista e metadados; o lugar de descobrir o que existe e quanto ocupa.\n\nEm ambas, o filtro de tag é a mesma sintaxe `chave:valor` dos logs."
                    },
                    {
                        "type": "quote",
                        "value": "Tags são a **cola entre os pilares**: o mesmo `env:prod` filtra métrica, log, trace e monitor. Questão de fatiar qualquer pilar tem tag como resposta."
                    },
                    {
                        "type": "text",
                        "value": "## 5. A mesma sintaxe em todo lugar\n\nO que vale pro Log Explorer vale pro APM (filtrar traces por `service:checkout`), pro monitor (escopo do alerta por `env:prod`), pro Host Map (destacar hosts `region:sudeste`) e pro Security. Uma sintaxe só é o retorno do investimento em estratégia de tags da aula 1: vocabulário único, pergunta em qualquer pilar."
                    },
                    {
                        "type": "text",
                        "value": "## 6. Resumo da aula\n\n- Busca por tag: `chave:valor`, operadores AND, OR e NOT em maiúsculo, curinga com asterisco.\n- Facet: atributo de log promovido a filtro com contagem por valor.\n- Metrics Explorer plota por nome e tag; a lista de métricas resume volume.\n- A mesma sintaxe filtra qualquer pilar da plataforma."
                    }
                ],
                "questions": [
                    {
                        "statement": "Qual busca traz os logs de produção da região sudeste no Log Explorer?",
                        "difficulty": "facil",
                        "explanation": "A sintaxe casa chave:valor com dois pontos e une termos com AND maiúsculo. Igual no lugar dos dois pontos não é sintaxe de tag, e OR traria os dois conjuntos misturados.",
                        "options": [
                            {
                                "text": "env:prod AND region:sudeste",
                                "isCorrect": true
                            },
                            {
                                "text": "env=prod AND region=sudeste",
                                "isCorrect": false
                            },
                            {
                                "text": "env:prod OR region:sudeste",
                                "isCorrect": false
                            },
                            {
                                "text": "prod and region:sudeste",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "O time quer filtrar checkout e checkout-api com um só termo de busca. Qual sintaxe usa?",
                        "difficulty": "medio",
                        "explanation": "O asterisco é curinga e casa qualquer sequência depois do prefixo: check* pega checkout e checkout-api de uma vez. Sem curinga, a busca exige o valor exato.",
                        "options": [
                            {
                                "text": "service:check*",
                                "isCorrect": true
                            },
                            {
                                "text": "service:checkout",
                                "isCorrect": false
                            },
                            {
                                "text": "service:check OR check",
                                "isCorrect": false
                            },
                            {
                                "text": "check* sem a chave service",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "No Log Explorer, o que é um facet?",
                        "difficulty": "medio",
                        "explanation": "Facet é um atributo de log promovido a filtro no painel lateral, com contagem por valor e seleção por clique. Parser de log e widget de dashboard são outros conceitos.",
                        "options": [
                            {
                                "text": "Atributo promovido a filtro com contagem",
                                "isCorrect": true
                            },
                            {
                                "text": "Atributo usado apenas na etapa de parsing do log",
                                "isCorrect": false
                            },
                            {
                                "text": "Palavra reservada da linguagem de busca",
                                "isCorrect": false
                            },
                            {
                                "text": "Painel lateral do dashboard do time",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Numa investigação, o time quer os logs de produção sem os erros de cliente. Qual busca monta?",
                        "difficulty": "dificil",
                        "explanation": "NOT exclui da busca o que casa o termo seguinte: produção sem os 4xx. AND traria só os erros de cliente, e OR somaria na busca o que se quer evitar.",
                        "options": [
                            {
                                "text": "env:prod NOT status:error",
                                "isCorrect": true
                            },
                            {
                                "text": "env:prod AND status:4xx",
                                "isCorrect": false
                            },
                            {
                                "text": "env:prod OR NOT status:4xx",
                                "isCorrect": false
                            },
                            {
                                "text": "status:4xx NOT env:staging",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Onde explorar uma métrica por nome e tag num gráfico ad hoc, sem criar dashboard?",
                        "difficulty": "facil",
                        "explanation": "O Metrics Explorer plota qualquer métrica por nome e filtro de tag num gráfico temporário, sem dashboard. A lista de métricas resume volume e metadados.",
                        "options": [
                            {
                                "text": "No Metrics Explorer",
                                "isCorrect": true
                            },
                            {
                                "text": "No Host Map da infraestrutura",
                                "isCorrect": false
                            },
                            {
                                "text": "No Log Explorer com facets",
                                "isCorrect": false
                            },
                            {
                                "text": "No flare enviado pelo Agent",
                                "isCorrect": false
                            }
                        ]
                    }
                ]
            },
            {
                "titulo": "Agregação: espaço, tempo e rollup",
                "blocks": [
                    {
                        "type": "text",
                        "value": "# Agregação: espaço, tempo e rollup\n\nUm gráfico de 24 horas não desenha cada ponto recebido: ele agrega. A prova cobra o nome das duas agregações e o que cada uma combina, além do rollup manual em queries. Esta aula é a aritmética do gráfico, que é onde dashboard e monitor nascem."
                    },
                    {
                        "type": "quote",
                        "value": "Decore o par: **espaço** combina séries diferentes no mesmo instante; **tempo** combina pontos da mesma série dentro do bucket do gráfico. A função antes dos dois pontos é espacial."
                    },
                    {
                        "type": "text",
                        "value": "## 1. Duas agregações: espaço e tempo\n\nQuando o Datadog desenha uma linha, dois grupos de números precisam virar um:\n\n1. **Espaço**: entre as timeseries que satisfazem o filtro. Dez hosts, dez séries de `system.cpu.user`; uma linha pede um número só: média, soma, máximo, mínimo entre as séries.\n2. **Tempo**: entre os pontos de cada série dentro da janela de cada bucket. Uma hora de pontos de 10 segundos num bucket de 1 minuto vira um número.\n\nA ordem do pipeline: agrega no tempo dentro do bucket, depois agrega no espaço entre as séries."
                    },
                    {
                        "type": "table",
                        "value": "[[\"Agregação\",\"O que combina\",\"Como se escreve\"],[\"Espaço\",\"séries distintas no mesmo instante\",\"função antes dos dois pontos\"],[\"Tempo\",\"pontos da série dentro do bucket\",\"janela do gráfico por padrão\"],[\"Rollup\",\"pontos da série em janela manual\",\".rollup(avg, 60) na query\"]]"
                    },
                    {
                        "type": "text",
                        "value": "## 2. Agregação espacial\n\nNa query, a função espacial vem **antes dos dois pontos**: `avg:system.cpu.user{env:prod}` calcula, em cada instante, a média entre todos os hosts de produção.\n\n- `avg`: o comportamento típico do grupo.\n- `max`: o pior caso do instante, ótimo pra enxergar o host saturado escondido na média.\n- `min`: o melhor caso.\n- `sum`: o total do grupo, por exemplo somar bytes recebidos de todos os hosts.\n\nMédia esconde pico: o clássico é o gráfico de CPU média plano com um host em 100%. Trocar pra `max:` expõe o problema."
                    },
                    {
                        "type": "text",
                        "value": "## 3. Agregação temporal e os buckets do gráfico\n\nCada largura de pixel do gráfico cobre uma janela de tempo, o **bucket**. Se a janela tem vários pontos, o Datadog os combina num valor só por bucket (a média é o caminho típico em gauge).\n\nConsequência prática: mudar o período do gráfico muda o bucket e pode mudar o desenho da curva. Um pico curto some na média de um bucket largo e reaparece quando você estreita a janela. Por isso investigação de pico sempre zooma no horário exato."
                    },
                    {
                        "type": "text",
                        "value": "## 4. Rollup manual em queries\n\nQuando você quer controlar a janela de agregação temporal, o **rollup** é explícito na query: `.rollup(funcao, segundos)` agrupa os pontos de cada série em buckets do tamanho pedido. É a ferramenta pra comparar janelas do mesmo tamanho: soma de vendas por hora, pico por janela de 5 minutos."
                    },
                    {
                        "type": "code",
                        "value": "```text\n# Uma linha por ambiente, média espacial dentro de cada um\navg:system.cpu.user{env:*} by {env}\n\n# Pico de cada host em buckets de 5 minutos\navg:system.cpu.user{env:prod} by {host}.rollup(max, 300)\n\n# Soma total por hora\nsum:loja.pedido.criado{env:prod}.rollup(sum, 3600)\n```"
                    },
                    {
                        "type": "text",
                        "value": "## 5. Group by: uma linha por valor de tag\n\nO `by {tag}` no fim da query divide o resultado em grupos: uma linha pra cada valor único da tag. `avg:system.cpu.user{*} by {env}` desenha uma curva por ambiente, cada uma com a média espacial dos hosts daquele ambiente.\n\nGroup by não filtra: ele particiona. Pra restringir o conjunto, o filtro vai entre chaves; pra dividir em linhas, o by vai no fim. A prova mostra uma query com `by {host}` e pergunta quantas linhas o gráfico tem: uma por host presente no filtro."
                    },
                    {
                        "type": "quote",
                        "value": "Pegadinha dupla: `max:` antes dos dois pontos é **espaço** (pior host do instante); `.rollup(max, N)` é **tempo** (pior momento da janela em cada série). A prova troca um pelo outro no distrator."
                    },
                    {
                        "type": "text",
                        "value": "## 6. Resumo da aula\n\n- Espaço combina séries no mesmo instante; a função vai antes dos dois pontos.\n- Tempo combina pontos da série dentro do bucket do gráfico.\n- Rollup explicita a janela temporal em segundos na query.\n- by {tag} particiona o resultado em uma linha por valor da tag."
                    }
                ],
                "questions": [
                    {
                        "statement": "O que a agregação espacial combina numa query de métrica?",
                        "difficulty": "facil",
                        "explanation": "Agregação espacial combina as timeseries que satisfazem o filtro num mesmo ponto do tempo. Pontos da mesma série dentro do bucket é a agregação temporal.",
                        "options": [
                            {
                                "text": "Séries distintas no mesmo ponto do tempo",
                                "isCorrect": true
                            },
                            {
                                "text": "Pontos da mesma série dentro do bucket",
                                "isCorrect": false
                            },
                            {
                                "text": "Métricas de nomes diferentes do mesmo host",
                                "isCorrect": false
                            },
                            {
                                "text": "Alertas do mesmo monitor num período",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "O gráfico mostra avg:system.cpu.user{env:prod}, todos os hosts de produção numa linha só. O que significa o valor de cada ponto?",
                        "difficulty": "medio",
                        "explanation": "A função antes dos dois pontos é espacial: avg calcula a média entre as séries de todos os hosts de produção em cada instante. Sum somaria os valores e max mostraria o pior host.",
                        "options": [
                            {
                                "text": "A média dos hosts de produção naquele instante",
                                "isCorrect": true
                            },
                            {
                                "text": "A soma do uso de todos os hosts naquele instante",
                                "isCorrect": false
                            },
                            {
                                "text": "O pior host de produção naquele instante",
                                "isCorrect": false
                            },
                            {
                                "text": "A média das médias dos buckets anteriores",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Qual query soma os pontos de cada série em buckets de 1 hora?",
                        "difficulty": "medio",
                        "explanation": "rollup(sum, 3600) soma os pontos de cada série em buckets de 3600 segundos, ou seja, uma hora. avg faria a média da janela e max pegaria o pico.",
                        "options": [
                            {
                                "text": ".rollup(sum, 3600)",
                                "isCorrect": true
                            },
                            {
                                "text": ".rollup(avg, 3600)",
                                "isCorrect": false
                            },
                            {
                                "text": ".rollup(max, 3600)",
                                "isCorrect": false
                            },
                            {
                                "text": ".rollup(sum, 60)",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "A query avg:system.cpu.user{env:*} by {env} desenha uma linha por ambiente. O que o by {env} faz de fato?",
                        "difficulty": "dificil",
                        "explanation": "by {env} particiona o resultado em uma linha por valor único da tag, com a agregação espacial aplicada dentro de cada grupo. Filtrar por um ambiente seria papel do filtro entre chaves.",
                        "options": [
                            {
                                "text": "Agrupa as séries por valor da tag",
                                "isCorrect": true
                            },
                            {
                                "text": "Filtra apenas o ambiente de produção no gráfico",
                                "isCorrect": false
                            },
                            {
                                "text": "Ordena as linhas pelo maior uso de CPU",
                                "isCorrect": false
                            },
                            {
                                "text": "Divide o valor da métrica pelo número de envs",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "max:system.mem.used{*} mostra o pior host de cada instante num gráfico de uma linha. Qual agregação está em uso?",
                        "difficulty": "facil",
                        "explanation": "max antes dos dois pontos é agregação espacial: o maior valor entre as séries no mesmo ponto do tempo, expondo o pior host. max dentro de rollup seria agregação temporal.",
                        "options": [
                            {
                                "text": "Espacial, com max entre séries",
                                "isCorrect": true
                            },
                            {
                                "text": "Temporal, com max entre buckets",
                                "isCorrect": false
                            },
                            {
                                "text": "Rollup manual com janela de 1 minuto",
                                "isCorrect": false
                            },
                            {
                                "text": "Nenhuma, o max vem do DogStatsD",
                                "isCorrect": false
                            }
                        ]
                    }
                ]
            },
            {
                "titulo": "Métricas customizadas e o volume delas",
                "blocks": [
                    {
                        "type": "text",
                        "value": "# Métricas customizadas e o volume delas\n\nToda métrica fora do catálogo padrão é customizada, e customizada tem custo: cada série reportada conta contra o limite do contrato. A prova cobra a aritmética: como tags multiplicam séries e o que fazer quando o volume estoura."
                    },
                    {
                        "type": "quote",
                        "value": "A conta que a prova adora: **uma combinação única de nome + tags é uma métrica customizada**. Uma tag com um milhão de valores transforma um nome de métrica em um milhão de séries."
                    },
                    {
                        "type": "text",
                        "value": "## 1. O que é uma métrica customizada\n\nMétrica customizada (custom metric) é qualquer métrica enviada por você: DogStatsD, check customizado, API. O que conta não é o nome: é a **combinação única de nome e valores de tags**.\n\n`loja.pedido.criado` com `env:prod` é uma custom metric; o mesmo nome com `env:staging` é outra. Se a métrica também carrega `region`, cada região de cada ambiente é uma série que conta separado."
                    },
                    {
                        "type": "code",
                        "value": "```text\nloja.venda.total carrega: env (3 valores), region (4), store (120)\n\nseries = 3 x 4 x 120 = 1440 combinações de um único nome\n```"
                    },
                    {
                        "type": "text",
                        "value": "## 2. Cardinalidade multiplica séries\n\n**Cardinalidade** é a quantidade de valores possíveis de uma tag. `env` tem cardinalidade 3, `region` tem 4, `store` tem 120. O número de séries de um nome é o **produto** das cardinalidades das tags que ele carrega.\n\nO vilão é a tag de alta cardinalidade: `user_id` num site com um milhão de usuários transforma qualquer métrica em um milhão de séries na primeira sessão. Identificador de pedido, sessão, e-mail: todos explodem o volume do mesmo jeito."
                    },
                    {
                        "type": "table",
                        "value": "[[\"Tag\",\"Cardinalidade típica\",\"Efeito no volume\"],[\"env\",\"poucos valores\",\"seguro\"],[\"region\",\"dezenas\",\"seguro\"],[\"store\",\"centenas\",\"cresce rápido\"],[\"user_id\",\"milhões\",\"explode o limite\"]]"
                    },
                    {
                        "type": "text",
                        "value": "## 3. O que conta contra o limite\n\n1. Cada **combinação única ativa** de nome + tags conta uma vez; a frequência não entra: mandar a cada 10 ou a cada 60 segundos dá no mesmo.\n2. Histogram conta as séries derivadas (média, máximos, percentis) como séries próprias.\n3. Série que **para de ser reportada** deixa de contar depois de um período sem pontos; o número que importa é o de séries ativas.\n4. Tag inconsistente (`Env` num lugar, `env` no outro) cria séries extras sem agregar nada.\n\nA página de métricas da org mostra o volume e a última vez que cada métrica foi vista: o raio-x do gasto."
                    },
                    {
                        "type": "text",
                        "value": "## 4. Estratégia de controle de volume\n\n1. **Tag de baixa cardinalidade em métricas**: env, region, team. Se a pergunta é de negócio agregado, o agregado basta.\n2. **Identificador vai pro log**: o `user_id` de um pedido específico é investigação de log, não de gráfico. Log indexa e busca; métrica agrega.\n3. **Quantizar quando precisa de granularidade**: em vez de `duracao:147`, a faixa `latencia:120-180` troca infinitos valores por faixas contadas.\n4. **Conferir antes de subir**: toda tag nova numa métrica de alto tráfego multiplica o volume pela cardinalidade dela.\n\nO critério é o uso: se ninguém vai plotar por aquele valor, ele não deve ser tag de métrica."
                    },
                    {
                        "type": "quote",
                        "value": "Distrator clássico: renomear a métrica ou enviar menos vezes. O volume **não depende do nome nem da frequência**: depende da quantidade de combinações de tags ativas."
                    },
                    {
                        "type": "text",
                        "value": "## 5. Acompanhando o volume\n\nA página de métricas (Metrics > Summary) lista cada métrica com o número de custom metrics ativas por período, e o Datadog fornece estimativa de uso por tipo de métrica. O hábito saudável do time: revisar os maiores consumidores antes de cada release que adiciona tag em métrica quente.\n\nTags resolvem a pergunta certa até o tamanho certo; passado isso, o custo cobra o excesso de granularidade."
                    },
                    {
                        "type": "text",
                        "value": "## 6. Resumo da aula\n\n- Custom metric é a combinação única de nome + tags, não o nome isolado.\n- Séries = produto das cardinalidades das tags da métrica.\n- Frequência de envio não muda a contagem; série inativa deixa de contar.\n- Controle: tag de baixa cardinalidade em métricas, identificador em log, quantização quando precisa."
                    }
                ],
                "questions": [
                    {
                        "statement": "O que conta como uma métrica customizada no Datadog?",
                        "difficulty": "facil",
                        "explanation": "O que conta é a combinação única de nome e valores de tags, não o nome isolado nem a frequência de envio. O mesmo nome com tags diferentes gera várias séries contadas.",
                        "options": [
                            {
                                "text": "Cada combinação única de nome e tags",
                                "isCorrect": true
                            },
                            {
                                "text": "Cada nome de métrica diferente enviado",
                                "isCorrect": false
                            },
                            {
                                "text": "Cada ponto enviado pelo DogStatsD",
                                "isCorrect": false
                            },
                            {
                                "text": "Cada dashboard que consulta a métrica",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Uma métrica carrega env (3 valores), region (4 valores) e store (100 valores). Quantas séries ela gera no máximo?",
                        "difficulty": "medio",
                        "explanation": "O número de séries é o produto das cardinalidades das tags: 3 x 4 x 100 = 1200 combinações. Somar as cardinalidades, que daria 107, é o erro clássico da prova.",
                        "options": [
                            {
                                "text": "1200",
                                "isCorrect": true
                            },
                            {
                                "text": "107",
                                "isCorrect": false
                            },
                            {
                                "text": "300",
                                "isCorrect": false
                            },
                            {
                                "text": "12",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Por que a tag user_id é perigosa numa métrica de negócio?",
                        "difficulty": "medio",
                        "explanation": "user_id tem cardinalidade na casa dos milhões, e cada valor cria uma série que conta como custom metric. Identificadores pertencem aos logs, onde são buscáveis e indexáveis.",
                        "options": [
                            {
                                "text": "Gera milhões de séries, uma por usuário",
                                "isCorrect": true
                            },
                            {
                                "text": "Não é aceita como chave de tag pelo Agent",
                                "isCorrect": false
                            },
                            {
                                "text": "Só funciona em logs e traces, nunca em métricas",
                                "isCorrect": false
                            },
                            {
                                "text": "Exige configuração extra no datadog.yaml",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "O volume de custom metrics estourou o limite do contrato. Qual ação resolve o problema mantendo a visão agregada do negócio?",
                        "difficulty": "dificil",
                        "explanation": "Reduzir a cardinalidade das tags é o que corta o número de séries ativas, mantendo a visão agregada. Frequência de envio, nome da métrica e rollup no dashboard não mudam a contagem de combinações.",
                        "options": [
                            {
                                "text": "Trocar user_id por tags de baixa cardinalidade",
                                "isCorrect": true
                            },
                            {
                                "text": "Aumentar o intervalo entre os envios dos pontos",
                                "isCorrect": false
                            },
                            {
                                "text": "Renomear a métrica com um prefixo mais curto",
                                "isCorrect": false
                            },
                            {
                                "text": "Reagrupar o dashboard com mais rollups",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Uma série customizada parou de ser enviada pela aplicação. O que acontece com a contagem de custom metrics?",
                        "difficulty": "facil",
                        "explanation": "Séries que param de ser reportadas deixam de contar contra o limite depois de um período sem pontos. O cobrado é o conjunto de combinações ativas.",
                        "options": [
                            {
                                "text": "Deixa de contar após um tempo sem envio",
                                "isCorrect": true
                            },
                            {
                                "text": "Conta para sempre depois do primeiro ponto",
                                "isCorrect": false
                            },
                            {
                                "text": "É apagada do gráfico no mesmo minuto",
                                "isCorrect": false
                            },
                            {
                                "text": "Passa a contar o dobro até o fim do mês",
                                "isCorrect": false
                            }
                        ]
                    }
                ]
            }
        ]
    },
    {
        "titulo": "Módulo 6 - Visualização e alertas",
        "aulas": [
            {
                "titulo": "Host Map",
                "blocks": [
                    {
                        "type": "text",
                        "value": "# Host Map\n\nO guia da prova lista o Host Map como item de Data Visualization. Ele mora em Infrastructure > Host Map e mostra a frota inteira numa grade de hexágonos, um por host, colorida pela métrica que você escolher. É a ferramenta da pergunta \"qual máquina está diferente das outras?\", e a prova cobra exatamente esse uso."
                    },
                    {
                        "type": "quote",
                        "value": "A prova cobra o par clássico: **preencher os hexágonos por uma métrica** (CPU, memória) e **achar o outlier na cor**. E o filtro por tag: ver só `env:prod` ou só um time é lembrar que a tag vira filtro."
                    },
                    {
                        "type": "text",
                        "value": "## 1. A grade que respira\n\nO **Host Map** organiza todos os hosts que reportam ao Datadog numa grade. Cada **hexágono é um host**, com nome e tags a um clique. A página aceita três ajustes que respondem três perguntas:\n\n1. **Filtro** (filter): quais hosts aparecem.\n2. **Agrupamento** (group by): como eles se organizam na grade.\n3. **Preenchimento e tamanho** (fill e size): por qual métrica cada hexágono se colore e qual muda seu tamanho.\n\nO mesmo mapa existe como **widget** dentro de dashboards, com os mesmos controles."
                    },
                    {
                        "type": "text",
                        "value": "## 2. Cor por métrica: o outlier salta aos olhos\n\nO preenchimento colore cada hexágono pelo valor de uma métrica, numa paleta que vai do verde ao vermelho. Com `system.cpu.user` no preenchimento, uma frota equilibrada fica num degradê uniforme e **o host com CPU destoando aparece como mancha vermelha**: é achar outlier sem abrir um gráfico por máquina.\n\nO **tamanho** pode seguir uma segunda métrica. Um mapa clássico de capacidade: preencher por CPU e dimensionar por `system.mem.used`, e você enxerga de longe a máquina quente e pesada."
                    },
                    {
                        "type": "code",
                        "value": "```yaml\n# tags do host no datadog.yaml: viram filtro e agrupamento no Host Map\ntags:\n  - env:prod\n  - team:plataforma\n  - role:web\n```"
                    },
                    {
                        "type": "text",
                        "value": "## 3. Filtro e agrupamento por tag\n\nO **filtro** por tag restringe o mapa: `env:prod` mostra só produção, `team:plataforma` mostra só a frota de um time. O **agrupamento** organiza os hexágonos em quadrantes por tag, o que responde perguntas de concentração: agrupar por `region` e ver se a lentidão toda mora numa região só.\n\nÉ a estratégia de tags do módulo 5 virando ferramenta visual: host sem tag boa é host que não filtra."
                    },
                    {
                        "type": "table",
                        "value": "[[\"Objetivo\",\"Como no Host Map\"],[\"Achar o host de CPU destoante\",\"preencher por system.cpu.user e caçar a mancha\"],[\"Ver só os hosts de produção\",\"filtro pela tag env:prod\"],[\"Agrupar a frota por região\",\"group by na tag region\"],[\"Achar o host apertado de memória\",\"preencher por métrica de memória\"],[\"Desconfiar de host sem dados\",\"procurar hexágono sem cor na grade\"]]"
                    },
                    {
                        "type": "text",
                        "value": "## 4. Usos clássicos que a prova descreve\n\nTrês cenários que aparecem em enunciados:\n\n1. **Achar outlier de CPU**: preencher por CPU e caçar o vermelho.\n2. **Achar host apertado de memória**: preencher por uso de memória e achar quem foge do padrão; a máquina sem memória disponível entra em swap e engasga.\n3. **Caçar host sem reportar**: o hexágono que não colore é o suspeito de Agent parado; a partir dele, `datadog-agent status` no terminal conta o resto."
                    },
                    {
                        "type": "quote",
                        "value": "Pegadinha: hexágono sem cor não é CPU baixa, é **ausência de dado**. Antes de concluir qualquer coisa sobre desempenho, confirme que o host está reportando."
                    },
                    {
                        "type": "text",
                        "value": "## 5. Do hexágono ao detalhe\n\nClicar num hexágono abre a página do host com métricas de sistema, processos, contêineres e logs daquela máquina. O Host Map é a porta de entrada: ele diz **onde** olhar, e o resto da plataforma assume a investigação.\n\nDo alerta ao mapa também funciona: um monitor dispara, você abre o Host Map filtrado pela tag do alerta e vê se o problema é de uma máquina ou da frota inteira."
                    },
                    {
                        "type": "text",
                        "value": "## 6. Resumo da aula\n\n- Um hexágono por host; cor e tamanho por métrica; filtro e agrupamento por tag.\n- Preencher por CPU acha outlier; preencher por memória acha máquina apertada.\n- Hexágono sem cor é falta de dado, não valor baixo.\n- O clique no hexágono abre o detalhe do host pra investigar."
                    }
                ],
                "questions": [
                    {
                        "statement": "A frota tem 300 hosts e o time quer achar, em segundos e de forma visual, o host com uso de CPU destoando dos demais. Qual ferramenta usar?",
                        "difficulty": "facil",
                        "explanation": "O Host Map colore cada hexágono pela métrica escolhida, e o outlier de CPU aparece como mancha fora do padrão da frota. Um timeseries por host exigiria comparar dezenas de gráficos, e monitor só avisa depois do limite violado.",
                        "options": [
                            {
                                "text": "Host Map preenchendo os hexágonos pela métrica de CPU",
                                "isCorrect": true
                            },
                            {
                                "text": "Um dashboard com um gráfico de timeseries por host",
                                "isCorrect": false
                            },
                            {
                                "text": "A lista de hosts exportada em CSV e ordenada numa planilha",
                                "isCorrect": false
                            },
                            {
                                "text": "Um monitor de CPU por host e esperar o alerta disparar",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "No Host Map do Datadog, o que cada hexágono da grade representa?",
                        "difficulty": "facil",
                        "explanation": "Cada hexágono representa um host que reporta ao Datadog, com suas tags a um clique. Não é serviço, contêiner ou região: esses agrupamentos existem, mas a unidade da grade é a máquina.",
                        "options": [
                            {
                                "text": "Um host que reporta à organização",
                                "isCorrect": true
                            },
                            {
                                "text": "Um serviço do catálogo de software",
                                "isCorrect": false
                            },
                            {
                                "text": "Um contêiner em execução no cluster",
                                "isCorrect": false
                            },
                            {
                                "text": "Uma região da conta de nuvem integrada",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "O time quer ver no Host Map apenas os hosts de produção, organizados na grade por time dono. Como configurar?",
                        "difficulty": "medio",
                        "explanation": "O filtro por tag restringe quais hosts aparecem e o agrupamento organiza os hexágonos por tag. `env:prod` no filtro e `team` no agrupamento entregam exatamente essa visão.",
                        "options": [
                            {
                                "text": "Filtro pela tag env:prod e agrupamento pela tag team",
                                "isCorrect": true
                            },
                            {
                                "text": "Filtro pelo nome do host e agrupamento por região",
                                "isCorrect": false
                            },
                            {
                                "text": "Renomear os hosts com o prefixo do time na frente",
                                "isCorrect": false
                            },
                            {
                                "text": "Criar um screenboard com um hexágono por time",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Lentidão intermitente e suspeita de um host com memória apertada. Como o Host Map ajuda a confirmar?",
                        "difficulty": "medio",
                        "explanation": "Preencher o mapa por uma métrica de memória faz o host apertado saltar como outlier de cor na grade. A partir do suspeito, o clique abre o detalhe do host pra confirmar com swap e memória disponível.",
                        "options": [
                            {
                                "text": "Preencher por métrica de memória e achar o destoante",
                                "isCorrect": true
                            },
                            {
                                "text": "Preencher por tráfego de rede e olhar a saída",
                                "isCorrect": false
                            },
                            {
                                "text": "Ordenar os hosts por nome e abri-los um a um",
                                "isCorrect": false
                            },
                            {
                                "text": "Trocar a paleta pra escala binária e contar vermelhos",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "No Host Map preenchido por uso de CPU, o hexágono do host web-12 aparece sem cor enquanto os vizinhos seguem o padrão. Qual a leitura e o próximo passo?",
                        "difficulty": "dificil",
                        "explanation": "Hexágono sem cor indica ausência de dado, não valor baixo: o host não está reportando. O próximo passo é verificar o Agent na máquina, com `datadog-agent status`, antes de qualquer conclusão sobre desempenho.",
                        "options": [
                            {
                                "text": "O host não está reportando; verificar o Agent no host",
                                "isCorrect": true
                            },
                            {
                                "text": "A CPU está em zero; nada precisa ser feito agora",
                                "isCorrect": false
                            },
                            {
                                "text": "O host migrou de ambiente; refazer o filtro de tags",
                                "isCorrect": false
                            },
                            {
                                "text": "A escala estourou; diminuir o máximo da paleta",
                                "isCorrect": false
                            }
                        ]
                    }
                ]
            },
            {
                "titulo": "Dashboards e widgets",
                "blocks": [
                    {
                        "type": "text",
                        "value": "# Dashboards e widgets\n\nDashboards são a resposta do Datadog para \"mostrar isso pros outros\": gráficos, números e listas arrumados numa tela. A prova cobra duas escolhas de projeto: **qual tipo de dashboard** para cada finalidade e **qual widget** para cada pergunta."
                    },
                    {
                        "type": "quote",
                        "value": "Decore o par: **timeboard** tem janela de tempo comum e serve pra análise; **screenboard** tem layout livre e serve pra status. E a tabela de widgets: **Toplist** pra ranking, **Query Value** pra número único, **Heatmap** pra distribuição."
                    },
                    {
                        "type": "text",
                        "value": "## 1. Timeboard: todos os gráficos no mesmo minuto\n\nO **timeboard** tem layout automático e uma **janela de tempo comum** a todos os widgets: o dashboard inteiro representa um único ponto no tempo, fixo ou em tempo real. É a ferramenta de **análise e correlação**: durante um incidente às 14h, você posiciona CPU, memória, tráfego e logs lado a lado sabendo que todos falam do mesmo intervalo."
                    },
                    {
                        "type": "text",
                        "value": "## 2. Screenboard: o painel de parede\n\nO **screenboard** tem **layout livre**: widgets arrastados pra qualquer posição, tamanhos variados, texto e imagem intercalados. É a peça de **status e visão geral**, pensada pra ser lida de longe e compartilhada por inteiro, incluindo o modo TV pra pendurar na parede do time.\n\nA criação de dashboards novos também oferece layout em grade, mas o par conceitual que a prova cobra continua sendo timeboard contra screenboard."
                    },
                    {
                        "type": "table",
                        "value": "[[\"Aspecto\",\"Timeboard\",\"Screenboard\"],[\"Janela de tempo\",\"comum a todos os widgets\",\"cada widget com a sua\"],[\"Layout\",\"automático, grade uniforme\",\"livre, widgets arrastáveis\"],[\"Força\",\"análise e correlação de incidente\",\"status e visão geral do dia a dia\"],[\"Compartilhamento\",\"gráficos no contexto da análise\",\"o board inteiro, inclusive modo TV\"]]"
                    },
                    {
                        "type": "text",
                        "value": "## 3. O widget certo pra cada pergunta\n\nCada widget é uma resposta pronta:\n\n- **Timeseries**: a métrica ao longo do tempo, a linha padrão da análise.\n- **Query Value**: um número único e grande, o valor atual ou agregado de uma query.\n- **Toplist**: o ranking, os maiores ou menores valores por grupo.\n- **Heatmap**: a distribuição de uma métrica em muitas fontes, como a latência de cada requisição.\n- **Log Stream**: os logs ao vivo, filtrados por query.\n- **Host Map**: a grade de hexágonos como widget, a frota num canto da tela."
                    },
                    {
                        "type": "table",
                        "value": "[[\"Pergunta do time\",\"Widget\"],[\"Qual a taxa de erro agora, em número?\",\"Query Value\"],[\"Quais os 10 endpoints mais lentos?\",\"Toplist\"],[\"Como se distribui a latência das requisições?\",\"Heatmap\"],[\"Como andou a CPU na última hora?\",\"Timeseries\"],[\"O que dizem os logs do serviço ao vivo?\",\"Log Stream\"]]"
                    },
                    {
                        "type": "text",
                        "value": "## 4. Template variables: o filtro do dashboard\n\n**Template variables** são variáveis ligadas a uma tag, com um seletor no topo do dashboard. Definida a variável `env` sobre a tag `env`, as queries que usam `$env` passam a obedecer ao seletor: trocar de `prod` pra `staging` refiltra todos os widgets de uma vez.\n\nUm dashboard bem feito tem poucas variáveis boas (`env`, `service`, `region`) em vez de dez cópias do mesmo gráfico."
                    },
                    {
                        "type": "code",
                        "value": "```text\n# query de um widget que obedece à variável env do dashboard\navg:system.cpu.user{env:$env}by{host}\n\n# com duas variáveis: ambiente e serviço\navg:trace.http.request.duration{env:$env,service:$service}\n```"
                    },
                    {
                        "type": "text",
                        "value": "## 5. Compartilhamento e permissões\n\nDashboards se compartilham por link, e a versão pública atualiza sozinha em intervalo curto (a documentação fala de aproximadamente 60 segundos, sem opção de customizar), o que alimenta painéis de parede. Dá pra exportar gráficos, agendar relatórios por email e copiar widgets entre dashboards.\n\nPermissões seguem os papéis da organização: quem edita e quem só vê é controlado por role, e dashboards expostos publicamente pedem cuidado com o que mostram."
                    },
                    {
                        "type": "quote",
                        "value": "Questão clássica de enunciado: \"cada gráfico com uma janela diferente\" é screenboard; \"todos os gráficos no mesmo intervalo pra correlacionar\" é timeboard. E a template variable troca o filtro de todas as queries, não de um widget só."
                    },
                    {
                        "type": "text",
                        "value": "## 6. Resumo da aula\n\n- Timeboard: janela comum, análise de incidente. Screenboard: layout livre, status.\n- Widget por pergunta: Toplist pra ranking, Query Value pra número, Heatmap pra distribuição.\n- Template variable filtra o dashboard inteiro pela tag com um seletor.\n- Compartilhamento por link (público atualiza sozinho) e permissões por role."
                    }
                ],
                "questions": [
                    {
                        "statement": "O time quer na parede um número grande e legível de longe com a taxa de erros do momento. Qual widget escolher?",
                        "difficulty": "facil",
                        "explanation": "Query Value exibe um número único e grande, ideal pra leitura de longe. Timeseries desenha a evolução no tempo e Heatmap mostra distribuição; nenhum dos dois é um número solto.",
                        "options": [
                            {
                                "text": "Query Value",
                                "isCorrect": true
                            },
                            {
                                "text": "Timeseries",
                                "isCorrect": false
                            },
                            {
                                "text": "Heatmap",
                                "isCorrect": false
                            },
                            {
                                "text": "Log Stream",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Num incidente às 14h, o time precisa comparar CPU, memória, tráfego e logs exatamente no mesmo intervalo. Qual dashboard escolher?",
                        "difficulty": "facil",
                        "explanation": "O timeboard aplica a mesma janela de tempo a todos os widgets, permitindo comparar as quatro visões do mesmo intervalo. O screenboard tem layout livre, mas cada widget pode ter janela própria.",
                        "options": [
                            {
                                "text": "Timeboard, com janela de tempo comum aos widgets",
                                "isCorrect": true
                            },
                            {
                                "text": "Screenboard, com layout livre e widgets soltos",
                                "isCorrect": false
                            },
                            {
                                "text": "Host Map, com hexágonos coloridos por métrica",
                                "isCorrect": false
                            },
                            {
                                "text": "Notebook, com células de texto e gráficos",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Um dashboard com 12 widgets precisa alternar a visão entre prod e staging sem editar as queries uma a uma. Qual recurso resolve?",
                        "difficulty": "medio",
                        "explanation": "A template variable ligada à tag env muda o filtro de todas as queries que a usam, com um seletor no topo do dashboard. Duplicar dashboards multiplica manutenção e o modo somente leitura não filtra nada.",
                        "options": [
                            {
                                "text": "Template variable ligada à tag env nas queries",
                                "isCorrect": true
                            },
                            {
                                "text": "Duas cópias do dashboard, uma por ambiente",
                                "isCorrect": false
                            },
                            {
                                "text": "Modo somente leitura com seletor de ambiente",
                                "isCorrect": false
                            },
                            {
                                "text": "Filtro de busca salvo no Dashboard List",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Qual widget responde 'quais os 10 endpoints mais lentos da semana' num único olhar?",
                        "difficulty": "medio",
                        "explanation": "A Toplist rankeia os valores por grupo e mostra os maiores de uma vez, a cara de um top 10. Heatmap mostraria a distribuição da latência e Query Value resumiria tudo num número só.",
                        "options": [
                            {
                                "text": "Toplist com a latência por endpoint",
                                "isCorrect": true
                            },
                            {
                                "text": "Heatmap com a latência por requisição",
                                "isCorrect": false
                            },
                            {
                                "text": "Query Value com a latência média global",
                                "isCorrect": false
                            },
                            {
                                "text": "Timeseries com latência por endpoint",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "O time quer um painel de parede com números grandes por serviço, alguns widgets em tempo real e outros com janelas de tempo diferentes. Qual montagem?",
                        "difficulty": "dificil",
                        "explanation": "O screenboard permite layout livre com widgets de janelas diferentes e números grandes, a cara do painel de parede. O timeboard forçaria a mesma janela de tempo em todos os gráficos.",
                        "options": [
                            {
                                "text": "Screenboard com widgets Query Value",
                                "isCorrect": true
                            },
                            {
                                "text": "Timeboard com widgets de série temporal",
                                "isCorrect": false
                            },
                            {
                                "text": "Notebook compartilhado com o time",
                                "isCorrect": false
                            },
                            {
                                "text": "Host Map com hexágonos por serviço",
                                "isCorrect": false
                            }
                        ]
                    }
                ]
            },
            {
                "titulo": "Queries de métrica nos gráficos",
                "blocks": [
                    {
                        "type": "text",
                        "value": "# Queries de métrica nos gráficos\n\nTodo gráfico do Datadog nasce de uma query na barra do editor. A sintaxe é curta e a prova cobra a leitura dela: o que é filtro, o que é agrupamento, o que é função."
                    },
                    {
                        "type": "quote",
                        "value": "Decore a anatomia: `avg:system.cpu.user{env:prod}by{host}` lê-se agregador, métrica, filtro, agrupamento. E as duas agregações: **de espaço** combina as fontes (hosts), **de tempo** (rollup) combina os pontos na linha do tempo."
                    },
                    {
                        "type": "text",
                        "value": "## 1. Anatomia da barra de query\n\nUma query tem até quatro partes: **agregador : métrica { filtro } by { grupo }**.\n\n- O **agregador** (avg, max, min, sum) define como combinar valores.\n- A **métrica** é o nome, como `system.cpu.user`.\n- O **filtro** entre chaves restringe por tag.\n- O **by** agrupa: cada valor da tag vira uma série própria."
                    },
                    {
                        "type": "code",
                        "value": "```text\n# uma série única: média de CPU em produção\navg:system.cpu.user{env:prod}\n\n# uma série por host: média de CPU por máquina\navg:system.cpu.user{env:prod}by{host}\n\n# uma série por serviço: requisições somadas por serviço\nsum:trace.http.request.hits{env:prod}by{service}\n```"
                    },
                    {
                        "type": "text",
                        "value": "## 2. Agregação de espaço\n\nO agregador combina **as fontes** da métrica (hosts, contêineres) num valor por instante: `avg` tira a média entre elas, `sum` soma, `max` pega o maior, `min` o menor. A escolha muda a história: `avg` de CPU descreve a frota; `max` de CPU denuncia o pior host. A prova troca um pelo outro no distrator."
                    },
                    {
                        "type": "text",
                        "value": "## 3. Filtro por tag na query\n\nO trecho entre chaves filtra os pontos que entram: `{env:prod}` usa só os pontos com aquela tag, e várias tags combinam com vírgula (`{env:prod,service:api}`), exigindo todas ao mesmo tempo. É a mesma sintaxe de busca do módulo 5 aplicada ao gráfico."
                    },
                    {
                        "type": "text",
                        "value": "## 4. Agregação no tempo: rollup\n\nO **rollup** agrupa os pontos **ao longo do tempo** em buckets: `rollup(avg, 300)` resume cada janela de 5 minutos num ponto de média. Ele suaviza séries ruidosas e controla quantos pontos o gráfico desenha. Janelas de tempo grandes usam buckets maiores automaticamente."
                    },
                    {
                        "type": "table",
                        "value": "[[\"Função\",\"O que faz\",\"Uso típico\"],[\"rollup(avg, 300)\",\"média em buckets de 300 s\",\"suavizar série ruidosa\"],[\"timeshift(-1h)\",\"desloca a série no tempo\",\"comparar com uma hora atrás\"],[\"per_second()\",\"contagem vira taxa por segundo\",\"volume de requisições\"],[\"exclude(host:web-1)\",\"remove um grupo da série\",\"esconder um host do gráfico\"]]"
                    },
                    {
                        "type": "text",
                        "value": "## 5. Raw contra agregado no gráfico\n\nA métrica chega por fonte: cada host reporta seus pontos. No gráfico, **sem by** as fontes viram uma única linha agregada pelo agregador de espaço; **com by{host}**, cada fonte vira sua linha, o modo raw por host. A mesma métrica conta duas histórias: `avg:...{*}` resume a frota, `avg:...{*}by{host}` mostra quem está pior."
                    },
                    {
                        "type": "code",
                        "value": "```text\n# suavizar a CPU com buckets de 5 minutos\navg:system.cpu.user{env:prod}by{host}.rollup(avg, 300)\n\n# a série de uma hora atrás, como segunda linha no gráfico\navg:requests.total{env:prod}.timeshift(-1h)\n```"
                    },
                    {
                        "type": "quote",
                        "value": "Pegadinha dupla: linha única não é bug, é falta de **by**; e rollup não agrega hosts, agrega **tempo**. Se a opção confundir as duas agregações, está errada."
                    },
                    {
                        "type": "text",
                        "value": "## 6. Resumo da aula\n\n- Anatomia: agregador, métrica, filtro entre chaves, grupo no by.\n- Espaço combina fontes (avg, sum, max, min); tempo combina pontos (rollup).\n- Sem by vira uma linha; com by{host} vira uma por host.\n- Funções entram depois da query, encadeadas: rollup, timeshift, per_second, exclude."
                    }
                ],
                "questions": [
                    {
                        "statement": "Na query avg:system.cpu.user{env:prod}, o que faz o trecho entre chaves?",
                        "difficulty": "facil",
                        "explanation": "O trecho entre chaves filtra por tag: só os pontos com `env:prod` entram na série. Agrupar por tag seria papel do by, e renomear série não existe nessa posição da query.",
                        "options": [
                            {
                                "text": "Filtra os pontos que têm a tag env:prod",
                                "isCorrect": true
                            },
                            {
                                "text": "Renomeia a série na legenda do gráfico",
                                "isCorrect": false
                            },
                            {
                                "text": "Agrupa uma série por valor da tag env",
                                "isCorrect": false
                            },
                            {
                                "text": "Converte a unidade da métrica exibida",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "A query avg:system.cpu.user{env:prod}by{host} desenha quantas linhas no timeseries?",
                        "difficulty": "facil",
                        "explanation": "O `by{host}` cria uma série por cada valor da tag host, ou seja, uma linha por máquina que reporta. Sem o by, as fontes seriam combinadas numa única série agregada.",
                        "options": [
                            {
                                "text": "Uma por host que reporta a métrica",
                                "isCorrect": true
                            },
                            {
                                "text": "Uma única linha com a média geral",
                                "isCorrect": false
                            },
                            {
                                "text": "Duas linhas, uma de média e uma de máximo",
                                "isCorrect": false
                            },
                            {
                                "text": "Uma por região da infraestrutura",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Com 40 hosts reportando, o gráfico de avg:system.cpu.user{env:prod} mostra uma linha só. Por quê?",
                        "difficulty": "medio",
                        "explanation": "Sem group by, o agregador de espaço combina todas as fontes, os 40 hosts, numa única série. Para enxergar por host, basta acrescentar `by{host}` na query.",
                        "options": [
                            {
                                "text": "Sem by, a agregação de espaço combina os hosts",
                                "isCorrect": true
                            },
                            {
                                "text": "O gráfico limita o resultado em uma linha por padrão",
                                "isCorrect": false
                            },
                            {
                                "text": "O rollup juntou os pontos no mesmo bucket",
                                "isCorrect": false
                            },
                            {
                                "text": "A métrica não aceita ser aberta por host",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "O gráfico de CPU por host serra demais por causa de picos curtos. Como suavizar a série sem perder a visão por host?",
                        "difficulty": "medio",
                        "explanation": "O rollup agrega pontos no tempo: buckets de 5 minutos suavizam os picos curtos mantendo uma linha por host. Trocar avg por max ressaltaria os picos, o efeito oposto do pedido.",
                        "options": [
                            {
                                "text": "Aplicar rollup com bucket maior, como 5 minutos",
                                "isCorrect": true
                            },
                            {
                                "text": "Trocar o agregador de espaço de avg pra max",
                                "isCorrect": false
                            },
                            {
                                "text": "Aumentar a janela do dashboard pra um mês",
                                "isCorrect": false
                            },
                            {
                                "text": "Remover o filtro de tag da query do gráfico",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "O time quer o tráfego de agora e o de uma hora atrás sobrepostos no mesmo gráfico. Qual função resolve?",
                        "difficulty": "dificil",
                        "explanation": "O timeshift desloca a série no tempo, permitindo sobrepor o comportamento de uma hora atrás como segunda linha. O rollup suaviza a própria série e o per_second normaliza taxa; nenhum dos dois compara com o passado.",
                        "options": [
                            {
                                "text": "timeshift(-1h) numa segunda query",
                                "isCorrect": true
                            },
                            {
                                "text": "rollup(avg, 3600) na mesma query",
                                "isCorrect": false
                            },
                            {
                                "text": "exclude(host:*) na query atual",
                                "isCorrect": false
                            },
                            {
                                "text": "per_second() nas duas queries",
                                "isCorrect": false
                            }
                        ]
                    }
                ]
            },
            {
                "titulo": "Monitores e seus tipos",
                "blocks": [
                    {
                        "type": "text",
                        "value": "# Monitores e seus tipos\n\nMonitor é o Datadog virando ativo: uma query avaliada periodicamente contra uma condição, mudando de estado e notificando quando o combinado é violado. A prova cobra os tipos, a anatomia da condição e os estados."
                    },
                    {
                        "type": "quote",
                        "value": "Grave a anatomia: **threshold** (limite), direção (acima ou abaixo) e **janela de avaliação** (nos últimos X minutos). E os estados: OK, Warning, Alert e No Data. A questão mostra um valor entre o warning e o alert e pergunta o estado."
                    },
                    {
                        "type": "text",
                        "value": "## 1. O que um monitor faz\n\nUm **monitor** roda uma query de minuto a minuto, reduz a janela avaliada a um valor e compara com os thresholds. Conforme o resultado, assume um estado e dispara notificação nas transições. Monitores ainda carregam prioridade, tags e a mensagem de notificação, assunto da próxima aula."
                    },
                    {
                        "type": "text",
                        "value": "## 2. Os tipos e quando cada um serve\n\nOs tipos que aparecem na prova:\n\n- **Metric**: uma métrica contra threshold, o clássico de CPU acima de 90%.\n- **Host**: o host está reportando? Alerta em máquina fora do ar.\n- **Process**: um processo escolhido por nome existe e está saudável.\n- **Integration**: o status de um check de integração, como um banco indisponível.\n- **Anomaly**: aprende o padrão da métrica e alerta no desvio, sem threshold fixo.\n- **Forecast**: projeta a métrica no futuro e alerta antes de cruzar o limite.\n- **Log**: um padrão de busca em logs, como volume de erros 500.\n- **APM**: métricas de trace, como latência p95 por serviço."
                    },
                    {
                        "type": "table",
                        "value": "[[\"Tipo\",\"Vigia\",\"Exemplo de alerta\"],[\"Metric\",\"métrica com threshold\",\"CPU acima de 90% por 5 minutos\"],[\"Host\",\"o Agent de cada máquina\",\"host sem reportar\"],[\"Process\",\"um processo por nome\",\"worker fora do ar\"],[\"Integration\",\"o status de um check\",\"banco redis indisponível\"],[\"Anomaly\",\"o desvio do padrão\",\"tráfego despencando fora da hora\"],[\"Forecast\",\"pra onde a métrica vai\",\"disco cheio em dois dias\"],[\"Log\",\"padrão de busca em logs\",\"explosão de mensagens de erro\"]]"
                    },
                    {
                        "type": "text",
                        "value": "## 3. Threshold e janela de avaliação\n\nA condição tem duas partes. O **threshold**: o de **Alert** é obrigatório e o de **Warning** é opcional e avisa antes. E a **janela de avaliação**: \"acima de 90% durante os últimos 5 minutos\", com um agregador (average, max, min, sum) reduzindo a janela a um valor.\n\nAs opções avançadas controlam a **janela de dados** (data window): exigir a janela completa de pontos (once) ou aceitar a partir de um ponto (at least once). Janela curta reage rápido mas engole pico passageiro como alarme; janela longa exige que o problema se sustente."
                    },
                    {
                        "type": "text",
                        "value": "## 4. Os estados do monitor\n\nEstado é a situação corrente do monitor, ou de cada grupo no modo multi alert:\n\n1. **OK**: dentro do combinado.\n2. **Warning**: cruzou o limite de aviso, não o crítico.\n3. **Alert**: cruzou o limite crítico.\n4. **No Data**: a query não retornou pontos na janela, sintoma de coleta parada.\n\nA transição de volta pra OK é a **recovery**, e existe threshold de recuperação opcional pra segurar o alerta que oscila na borda do limite."
                    },
                    {
                        "type": "table",
                        "value": "[[\"Estado\",\"Significado\"],[\"OK\",\"condição dentro do normal\"],[\"Warning\",\"limite de aviso violado\"],[\"Alert\",\"limite crítico violado\"],[\"No Data\",\"sem pontos na janela avaliada\"]]"
                    },
                    {
                        "type": "text",
                        "value": "## 5. Renotificação, prioridade e dado ausente\n\nMonitores que ninguém resolveu podem **renotificar** depois de um intervalo configurável. A **prioridade** vai de P1 a P5 e sinaliza severidade na mensagem e nas ferramentas de paginação.\n\nO comportamento com dado ausente é configurável: mostrar No Data e notificar, avaliar como zero ou manter o último status conhecido. Host que devia sempre reportar pede notificação de No Data."
                    },
                    {
                        "type": "quote",
                        "value": "Pegadinha de estado: valor entre o warning e o alert é **Warning**, não Alert. E No Data não é erro do threshold, é ausência de pontos: a investigação vai pro Agent e a coleta."
                    },
                    {
                        "type": "text",
                        "value": "## 6. Resumo da aula\n\n- Tipos: metric, host, process, integration, anomaly, forecast, log, APM.\n- Condição: threshold de alert (obrigatório) e warning (opcional), janela de avaliação e agregador.\n- Estados: OK, Warning, Alert, No Data; a volta é a recovery, com threshold opcional.\n- Renotificação reavisa quem não resolveu; prioridade P1 a P5 ordena a severidade."
                    }
                ],
                "questions": [
                    {
                        "statement": "O disco cresce 2% por dia e está em 91%. O time quer ser avisado antes de encher, sem fixar threshold de valor. Qual monitor usar?",
                        "difficulty": "facil",
                        "explanation": "O monitor de forecast projeta a tendência da métrica e alerta quando a projeção cruza o limite dentro do horizonte configurado. O anomaly detecta desvio do padrão atual, não tendência futura.",
                        "options": [
                            {
                                "text": "Forecast",
                                "isCorrect": true
                            },
                            {
                                "text": "Anomaly",
                                "isCorrect": false
                            },
                            {
                                "text": "Metric",
                                "isCorrect": false
                            },
                            {
                                "text": "Host",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Qual estado um monitor assume quando a query não retorna nenhum ponto na janela de avaliação?",
                        "difficulty": "facil",
                        "explanation": "No Data é o estado de query sem pontos na janela, o sintoma de coleta parada. Alert e Warning exigem valores avaliados contra thresholds, e OK é o estado dentro do normal.",
                        "options": [
                            {
                                "text": "No Data",
                                "isCorrect": true
                            },
                            {
                                "text": "Warning",
                                "isCorrect": false
                            },
                            {
                                "text": "Alert",
                                "isCorrect": false
                            },
                            {
                                "text": "OK",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Monitor de CPU com warning em 80 e alert em 90. A métrica está em 85 há 10 minutos. Qual é o estado?",
                        "difficulty": "medio",
                        "explanation": "Com warning em 80 e alert em 90, o valor 85 viola só o limite de aviso, e o estado é Warning. O estado Alert exigiria cruzar o limite crítico de 90.",
                        "options": [
                            {
                                "text": "Warning, cruzou o aviso, não o crítico",
                                "isCorrect": true
                            },
                            {
                                "text": "Alert, qualquer cruzamento já vale",
                                "isCorrect": false
                            },
                            {
                                "text": "No Data, valor entre dois limites",
                                "isCorrect": false
                            },
                            {
                                "text": "OK, só o limite crítico conta",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "O tráfego do site varia ao longo do dia e nenhum threshold fixo funciona: 100 req/min de madrugada é normal e de tarde é queda grave. Qual monitor?",
                        "difficulty": "medio",
                        "explanation": "O monitor de anomaly aprende a sazonalidade e o padrão da série e alerta no desvio, sem threshold fixo. Um threshold abaixo da média dispararia falso positivo toda madrugada.",
                        "options": [
                            {
                                "text": "Anomaly, que aprende o padrão da série",
                                "isCorrect": true
                            },
                            {
                                "text": "Metric com threshold abaixo da média",
                                "isCorrect": false
                            },
                            {
                                "text": "Forecast com projeção de queda",
                                "isCorrect": false
                            },
                            {
                                "text": "Host vigiando o balanceador de carga",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Picos de CPU de 1 minuto fazem o monitor disparar alarme falso com frequência. O time só quer alertar quando a CPU se sustentar elevada. O que ajustar?",
                        "difficulty": "dificil",
                        "explanation": "A janela de avaliação define por quanto tempo a condição precisa valer: 15 minutos ignora o pico de 1 minuto e só alerta na CPU sustentada. Baixar o threshold ou trocar o agregador pra max aumentaria os alarmes falsos.",
                        "options": [
                            {
                                "text": "Ampliar a janela de avaliação pra 15 minutos",
                                "isCorrect": true
                            },
                            {
                                "text": "Reduzir o threshold de alerta do monitor pra 85%",
                                "isCorrect": false
                            },
                            {
                                "text": "Trocar o agregador da query pra max",
                                "isCorrect": false
                            },
                            {
                                "text": "Ativar renotificação a cada hora",
                                "isCorrect": false
                            }
                        ]
                    }
                ]
            },
            {
                "titulo": "Notificações direcionadas",
                "blocks": [
                    {
                        "type": "text",
                        "value": "# Notificações direcionadas\n\nUm monitor sem roteamento certo vira ruído: avisa quem não pode agir e não acorda quem pode. Esta aula fecha o módulo com o canal (@), o conteúdo (variáveis) e o silêncio programado (downtime)."
                    },
                    {
                        "type": "quote",
                        "value": "A prova cobra o trio: **@destino** pra onde vai, **template variable** (`{{value}}`, `{{host.name}}`) que preenche a mensagem, e **conditional variable** (`is_match`) que direciona ao dono do serviço. Downtime silencia manutenção sem desligar monitor."
                    },
                    {
                        "type": "text",
                        "value": "## 1. Pra quem a notificação vai\n\nNa mensagem do monitor, **@menções** decidem o destino: o email de um usuário da organização (`@pessoa@empresa.com`), um canal do Slack (`@slack-canal`), o PagerDuty (`@pagerduty`) ou um webhook seu (`@webhook-nome`). Integrações precisam estar instaladas na organização: `@slack-canal` sem a integração do Slack configurada não entrega nada."
                    },
                    {
                        "type": "table",
                        "value": "[[\"Quer avisar\",\"Como\"],[\"Uma pessoa da organização\",\"@pessoa@empresa.com na mensagem\"],[\"O canal do time no Slack\",\"@slack-canal com integração instalada\"],[\"O plantonista de madrugada\",\"@pagerduty pela integração de paginação\"],[\"Um sistema seu\",\"@webhook-nome para um endpoint\"]]"
                    },
                    {
                        "type": "text",
                        "value": "## 2. Mensagem com template variables\n\nA mensagem e o título aceitam variáveis preenchidas no disparo: `{{value}}` traz o valor que violou, `{{threshold}}` o limite configurado, `{{host.name}}` o host do grupo (em monitores por host), `{{last_triggered_at}}` quando disparou. O título dinâmico que cita host e valor economiza o clique de quem recebe."
                    },
                    {
                        "type": "code",
                        "value": "```text\n# titulo do monitor com variaveis preenchidas no disparo\n[P2] CPU alta em {{host.name}} ({{value}})\n\n# mensagem enviada na notificacao\nCPU chegou a {{value}}, acima do limite {{threshold}}.\nAmbiente: {{env.name}}. Serviço: {{service.name}}.\nAcionar o time: @slack-plataforma @pagerduty\n```"
                    },
                    {
                        "type": "text",
                        "value": "## 3. Conditional variables: a mensagem certa pro grupo certo\n\nConditional variables são blocos if que renderizam só quando a condição bate: `{{#is_alert}}` aparece só em alerta, `{{#is_warning}}` só em aviso, `{{#is_recovery}}` na volta pra OK.\n\nPra direcionar ao dono do serviço, o bloco olha a tag do grupo: `{{#is_match \"service.name\" \"pagamentos\"}}` renderiza o texto e o @ do time dono quando o grupo que disparou é o serviço de pagamentos. Encadeie um bloco por serviço e deixe um canal default fora dos blocos."
                    },
                    {
                        "type": "code",
                        "value": "```text\n{{#is_alert}}\nProblema em {{service.name}}: valor {{value}} acima de {{threshold}}\n{{/is_alert}}\n\n{{#is_match \"service.name\" \"pagamentos\"}}\n@time-pagamentos@empresa.com @slack-pagamentos\n{{/is_match}}\n\n{{#is_match \"service.name\" \"checkout\"}}\n@time-checkout@empresa.com @slack-checkout\n{{/is_match}}\n```"
                    },
                    {
                        "type": "text",
                        "value": "## 4. Handles dinâmicos e prioridade\n\nQuando cada serviço tem canal próprio, o handle pode ser montado com a própria variável: `@slack-{{service.name}}` manda pro canal do serviço que falhou, sem um bloco por time.\n\nA **prioridade** de P1 a P5 diferencia o que acorda gente de madrugada do que espera a manhã, e aparece na mensagem e no roteamento das ferramentas de paginação."
                    },
                    {
                        "type": "text",
                        "value": "## 5. Downtime: silêncio programado\n\n**Downtime** agenda a suspensão de notificações por um escopo (um monitor, uma tag) numa janela, com opção de **recorrência** pra manutenções que se repetem toda semana. Durante a janela o monitor segue avaliando e o histórico fica registrado; o que se cala é a notificação.\n\nÉ o instrumento certo da manutenção programada, contra desligar o monitor e perder a cobertura sem perceber."
                    },
                    {
                        "type": "quote",
                        "value": "Pegadinha: downtime não apaga avaliação nem histórico, só silencia a notificação; monitor desligado não avisa nem se o incidente for de verdade. E @mention sem a integração instalada não entrega nada."
                    },
                    {
                        "type": "text",
                        "value": "## 6. Resumo da aula\n\n- @menções roteiam: email, @slack-canal, @pagerduty, @webhook-nome, sempre com integração instalada.\n- `{{value}}`, `{{threshold}}`, `{{host.name}}` preenchem título e mensagem no disparo.\n- `{{#is_match}}` em service.name direciona ao dono; `@slack-{{service.name}}` monta handle dinâmico.\n- Downtime recorrente silencia a manutenção mantendo avaliação e histórico."
                    }
                ],
                "questions": [
                    {
                        "statement": "Toda quarta um deploy dispara os mesmos monitores de CPU. Como silenciar essa janela toda semana sem perder a avaliação dos monitores?",
                        "difficulty": "facil",
                        "explanation": "O downtime recorrente silencia as notificações na janela, repetindo toda semana, e o monitor segue avaliando com histórico intacto. Desligar monitores remove a cobertura caso o incidente seja real.",
                        "options": [
                            {
                                "text": "Agendar um downtime recorrente semanal",
                                "isCorrect": true
                            },
                            {
                                "text": "Desligar os monitores durante o deploy",
                                "isCorrect": false
                            },
                            {
                                "text": "Excluir os monitores e recriar depois",
                                "isCorrect": false
                            },
                            {
                                "text": "Subir os thresholds na noite de quarta",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Como fazer o alerta de um monitor chegar a um canal específico do Slack da organização?",
                        "difficulty": "facil",
                        "explanation": "As @menções na mensagem definem o destino, e `@slack-canal` entrega no canal desde que a integração do Slack esteja instalada. Sem a integração configurada na organização, o handle não entrega.",
                        "options": [
                            {
                                "text": "@slack-canal na mensagem, com integração instalada",
                                "isCorrect": true
                            },
                            {
                                "text": "Enviar o email do canal no assunto da notificação",
                                "isCorrect": false
                            },
                            {
                                "text": "Exportar o monitor como JSON e importar no Slack",
                                "isCorrect": false
                            },
                            {
                                "text": "Colar manualmente o link do monitor no canal",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Num monitor com grupo por host, a mensagem deve citar o host que disparou cada alerta. Qual recurso preenche isso sozinho?",
                        "difficulty": "medio",
                        "explanation": "Em monitores agrupados por host, `{{host.name}}` é preenchido no disparo com o host do grupo que alertou. `{{value}}` traz o número medido, não o nome da máquina, e um monitor por host multiplica configuração.",
                        "options": [
                            {
                                "text": "A variável {{host.name}} na mensagem",
                                "isCorrect": true
                            },
                            {
                                "text": "Um monitor separado por host da frota",
                                "isCorrect": false
                            },
                            {
                                "text": "A variável {{value}} no fim do título",
                                "isCorrect": false
                            },
                            {
                                "text": "O nome do host digitado na configuração",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Um monitor com grupo por serviço deve avisar o time dono do serviço que falhou, sem criar um monitor por time. Qual construção entrega isso?",
                        "difficulty": "medio",
                        "explanation": "O bloco `{{#is_match}}` sobre a tag service renderiza o trecho com o @ do time dono apenas quando o grupo que disparou bate com o valor. Um único monitor assim cobre todos os serviços com roteamento certo.",
                        "options": [
                            {
                                "text": "Bloco is_match em service.name com o @ do dono",
                                "isCorrect": true
                            },
                            {
                                "text": "Webhook único que replica a mensagem pra todos",
                                "isCorrect": false
                            },
                            {
                                "text": "Mensagem fixa com o email do plantão geral",
                                "isCorrect": false
                            },
                            {
                                "text": "Renotificação diária até alguém assumir",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Durante uma janela de downtime agendado, o que acontece com o monitor silenciado?",
                        "difficulty": "dificil",
                        "explanation": "No downtime o monitor continua sendo avaliado e as transições ficam no histórico; apenas as notificações são suprimidas na janela. Desligar o monitor removeria também a avaliação e a cobertura.",
                        "options": [
                            {
                                "text": "Continua avaliando; só a notificação se cala",
                                "isCorrect": true
                            },
                            {
                                "text": "Para de avaliar e o histórico fica em branco",
                                "isCorrect": false
                            },
                            {
                                "text": "É arquivado e retorna sozinho ao fim",
                                "isCorrect": false
                            },
                            {
                                "text": "O estado muda pra OK até a janela passar",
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
                "titulo": "Comandos do Agent",
                "blocks": [
                    {
                        "type": "text",
                        "value": "# Comandos do Agent\n\nA área oficial Troubleshooting Datadog do guia começa pelos comandos do Agent. A CLI do Agent é organizada em subcomandos, e a prova cobra exatamente isso: dado um sintoma, escolher o subcomando certo. Esta aula percorre o kit completo, do panorama geral ao pacote de diagnóstico para o suporte."
                    },
                    {
                        "type": "quote",
                        "value": "A prova emparelha **sintoma e comando**: panorama completo é `status`, veredito curto é `health`, pacote para o suporte é `flare`, check na mão é `check`. Errar o par comando e situação é a forma mais comum de perder a questão."
                    },
                    {
                        "type": "text",
                        "value": "## 1. status: o panorama completo\n\nO `datadog-agent status` é a primeira parada de qualquer diagnóstico. Ele devolve o retrato completo do Agent: a seção **Running Checks** com cada integração, quantas vezes rodou e os erros e warnings de cada uma; o estado do **forwarder**, o componente que entrega os dados ao Datadog; e o do **DogStatsD**, que recebe as métricas customizadas.\n\nUma integração bem configurada aparece em Running Checks sem warnings nem erros, com os contadores de amostras crescendo. Integração ausente dali nunca coletou nada: problema de configuração, não de rede.\n\nEm contêiner, o mesmo panorama entra pelo binário encurtado:"
                    },
                    {
                        "type": "code",
                        "value": "```bash\n# Linux: panorama completo do Agent\nsudo datadog-agent status\n\n# Docker: dentro do contêiner do Agent\ndocker exec -it <CONTAINER_NAME> agent status\n\n# Kubernetes: no pod do Agent\nkubectl exec -it <POD_NAME> -- agent status\n```"
                    },
                    {
                        "type": "text",
                        "value": "## 2. health, version e hostname\n\nTrês subcomandos de resposta curta, um fato cada:\n\n- `datadog-agent health`: imprime um **veredito do estado atual** do Agent, pensado para checagem rápida e para scripts de automação.\n- `datadog-agent version`: imprime a **versão instalada**, útil antes de reportar um problema e para conferir a política de manter o Agent atualizado.\n- `datadog-agent hostname`: imprime o **hostname que o Agent reporta** ao Datadog, o comando das questões de host duplicado.\n\nO subcomando `info` é dos tempos do Agent 5 e não existe no Agent 7: quando aparece como opção, é distrator."
                    },
                    {
                        "type": "table",
                        "value": "[[\"Comando\",\"O que faz\",\"Quando usar\"],[\"status\",\"panorama com checks, forwarder e DogStatsD\",\"diagnóstico geral do Agent\"],[\"health\",\"veredito curto do estado atual\",\"checagem rápida em script\"],[\"flare\",\"coleta config e logs e envia ao suporte\",\"abrir caso com o suporte\"],[\"check <nome>\",\"roda uma integração uma vez\",\"validar conf.yaml recém editado\"],[\"configcheck\",\"mostra a configuração carregada e resolvida\",\"confirmar o merge de arquivo e env vars\"],[\"hostname\",\"imprime o nome que o Agent reporta\",\"investigar host duplicado\"]]"
                    },
                    {
                        "type": "text",
                        "value": "## 3. flare: o pacote para o suporte\n\nO `datadog-agent flare` coleta a configuração e os logs do Agent, **mascara segredos como chaves de API e senhas** e envia o pacote ao suporte do Datadog, pedindo o número do caso e o email durante o processo. É o que você usa quando abre um ticket e o engenheiro de suporte pede o diagnóstico completo.\n\nA máscara de segredos é o ponto mais cobrado: o flare foi desenhado para não vazar credencial. Ele também pode ser disparado pela UI do **Fleet Automation**, sem linha de comando, direto de um host gerenciado pela frota."
                    },
                    {
                        "type": "code",
                        "value": "```bash\n# Coleta diagnóstico, mascara segredos e envia ao suporte\nsudo datadog-agent flare\n```"
                    },
                    {
                        "type": "quote",
                        "value": "Pegadinha dupla do flare: ele **mascara segredos** antes do envio, e não é ferramenta de diagnóstico local, é pacote para o suporte. Para olhar o estado você mesmo, o comando é `status`."
                    },
                    {
                        "type": "text",
                        "value": "## 4. check: rodando uma integração na mão\n\nO `datadog-agent check <nome>` executa a integração indicada **uma única vez**, na hora, como em `sudo datadog-agent check redisdb`. É o jeito de validar um `conf.yaml` recém editado sem esperar o intervalo de coleta do Agent: a saída mostra as métricas coletadas e o erro de configuração, se houver.\n\nA prova gosta da diferença sutil: o `check` roda a integração agora; o `status` lista o que já roda no ciclo do Agent. Um testa, o outro relata."
                    },
                    {
                        "type": "text",
                        "value": "## 5. config, configcheck, diagnose e jmx\n\nQuatro subcomandos que completam o kit:\n\n1. **config**: gerência da configuração em runtime, como ler e alterar uma chave em memória.\n2. **configcheck**: imprime **todas as configurações carregadas e resolvidas** do Agent em execução, o resultado do merge entre o `datadog.yaml` e as variáveis de ambiente `DD_`.\n3. **diagnose**: executa uma bateria de **testes de conectividade** do sistema, checando o caminho até o Datadog.\n4. **jmx**: utilitários de troubleshooting das integrações JMX, como listar os beans disponíveis de uma JVM.\n\nO par `config` e `configcheck` confunde: o primeiro gerencia, o segundo mostra o que o Agent de verdade carregou. Na dúvida entre arquivo e variável de ambiente, o `configcheck` encerra a discussão."
                    },
                    {
                        "type": "text",
                        "value": "## 6. Resumo da aula\n\n- `status`: panorama completo, primeira parada; `health`: veredito curto.\n- `flare`: coleta, mascara segredos e envia ao suporte; também pela UI do Fleet Automation.\n- `check <nome>`: roda a integração uma vez para validar a configuração.\n- `configcheck`: configuração carregada e resolvida; `diagnose`: conectividade; `jmx`: beans da JVM.\n- `hostname`: o nome reportado, chave das questões de host duplicado."
                    }
                ],
                "questions": [
                    {
                        "statement": "Qual comando mostra o panorama completo do Agent, incluindo os checks em execução, o forwarder e o DogStatsD?",
                        "difficulty": "facil",
                        "explanation": "O subcomando status devolve o retrato completo: a seção Running Checks com cada integração e seus erros, o estado do forwarder que entrega os dados e o do DogStatsD. O health imprime só um veredito curto, e version e hostname mostram um fato único cada.",
                        "options": [
                            {
                                "text": "datadog-agent status",
                                "isCorrect": true
                            },
                            {
                                "text": "datadog-agent health",
                                "isCorrect": false
                            },
                            {
                                "text": "datadog-agent version",
                                "isCorrect": false
                            },
                            {
                                "text": "datadog-agent hostname",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "O time precisa enviar o diagnóstico do Agent para o suporte do Datadog sem expor a API key. Qual comando usa?",
                        "difficulty": "facil",
                        "explanation": "O flare coleta configuração e logs do Agent, mascara segredos como chaves e senhas antes do envio e entrega o pacote ao suporte, pedindo o número do caso. O diagnose testa conectividade, o configcheck mostra a configuração resolvida e o status mostra o estado local: nenhum deles envia pacote ao suporte.",
                        "options": [
                            {
                                "text": "datadog-agent flare",
                                "isCorrect": true
                            },
                            {
                                "text": "datadog-agent diagnose",
                                "isCorrect": false
                            },
                            {
                                "text": "datadog-agent configcheck",
                                "isCorrect": false
                            },
                            {
                                "text": "datadog-agent status",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Qual é a diferença prática entre datadog-agent health e datadog-agent status?",
                        "difficulty": "medio",
                        "explanation": "O health imprime apenas um veredito do estado atual, pensado para checagem rápida e scripts. O status traz o panorama completo, com runner, checks em execução, forwarder e DogStatsD, sendo o comando de diagnóstico de verdade.",
                        "options": [
                            {
                                "text": "health devolve um veredito curto; status traz o panorama inteiro",
                                "isCorrect": true
                            },
                            {
                                "text": "health mostra os logs; status mostra a configuração resolvida",
                                "isCorrect": false
                            },
                            {
                                "text": "health envia dados ao suporte; status roda um check único",
                                "isCorrect": false
                            },
                            {
                                "text": "health reinicia o serviço; status lista apenas os checks",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Você configurou a integração do Redis e quer validar o conf.yaml executando o check uma vez agora, sem esperar o intervalo de coleta. Qual comando?",
                        "difficulty": "medio",
                        "explanation": "O subcomando check roda a integração indicada uma única vez na mão, ideal para validar a configuração recém editada. O status lista todos os checks em execução e não recebe um nome de integração assim, e health e config têm outros propósitos.",
                        "options": [
                            {
                                "text": "datadog-agent check redisdb",
                                "isCorrect": true
                            },
                            {
                                "text": "datadog-agent status redisdb",
                                "isCorrect": false
                            },
                            {
                                "text": "datadog-agent health redisdb",
                                "isCorrect": false
                            },
                            {
                                "text": "datadog-agent config redisdb",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Depois de suspeitar que uma variável de ambiente sobrescreveu o datadog.yaml, como ver a configuração efetivamente carregada pelo Agent em execução?",
                        "difficulty": "dificil",
                        "explanation": "O configcheck imprime todas as configurações carregadas e resolvidas do Agent em execução, mostrando o resultado do merge entre arquivo e variáveis de ambiente. O health é só um veredito, o flare empacota diagnóstico para o suporte e o check executa uma integração: nenhum mostra a configuração resolvida.",
                        "options": [
                            {
                                "text": "datadog-agent configcheck",
                                "isCorrect": true
                            },
                            {
                                "text": "datadog-agent health",
                                "isCorrect": false
                            },
                            {
                                "text": "datadog-agent flare",
                                "isCorrect": false
                            },
                            {
                                "text": "datadog-agent check config",
                                "isCorrect": false
                            }
                        ]
                    }
                ]
            },
            {
                "titulo": "Logs do Agent",
                "blocks": [
                    {
                        "type": "text",
                        "value": "# Logs do Agent\n\nSegunda frente da área Troubleshooting Datadog: os logs do próprio Agent. Quando o Agent se comporta mal, a mensagem de erro já está escrita em algum arquivo do disco, e a prova cobra saber onde esse arquivo mora, como ler mais detalhe e o que procurar dentro dele."
                    },
                    {
                        "type": "quote",
                        "value": "Decore os três endereços: log do Agent em **/var/log/datadog**, journal do serviço no **journalctl -u datadog-agent** e mais detalhe com **log_level: DEBUG** no datadog.yaml. Questão de log quase sempre é uma dessas três."
                    },
                    {
                        "type": "text",
                        "value": "## 1. Onde os logs moram\n\nNo Linux, os logs do Agent ficam em **/var/log/datadog/**. Cada componente escreve seu próprio arquivo, e saber qual abrir corta metade do diagnóstico:\n\n- `agent.log`: o núcleo, com erros de check e do forwarder.\n- `trace-agent.log`: o coletor de traces do APM.\n- `process-agent.log`: a coleta de processos ao vivo.\n- `jmxfetch.log`: as integrações JMX.\n- `dogstatsd.log`: o servidor DogStatsD.\n\nNo Windows o diretório é `C:\\ProgramData\\Datadog\\logs`, e no macOS recente `/opt/datadog-agent/logs`. A tabela resume o que procurar em cada arquivo:"
                    },
                    {
                        "type": "table",
                        "value": "[[\"Arquivo\",\"Componente que registra\",\"O que procurar\"],[\"agent.log\",\"núcleo do Agent\",\"erros de check, forwarder e API key\"],[\"trace-agent.log\",\"coletor de traces do APM\",\"falhas de ingestão de traces\"],[\"process-agent.log\",\"coleta de processos\",\"falhas do live process view\"],[\"jmxfetch.log\",\"integrações JMX\",\"falhas de conexão com a JVM\"],[\"dogstatsd.log\",\"servidor DogStatsD\",\"pacotes descartados ou malformados\"]]"
                    },
                    {
                        "type": "text",
                        "value": "## 2. Rotação e os backups\n\nO Agent rotaciona o log sozinho: quando o `agent.log` atinge cerca de **10 MB**, ele vira `agent.log.1` e um arquivo novo começa. Por padrão **um único backup** fica guardado e é sobrescrito na rotação seguinte.\n\nDois campos do `datadog.yaml` controlam o comportamento: `log_file_max_size`, o tamanho que dispara a rotação, e `log_file_max_rolls`, quantos backups manter. Investigação longa com DEBUG ligado? Aumente os rolls antes, ou o erro que você procura pode já ter sido sobrescrito."
                    },
                    {
                        "type": "text",
                        "value": "## 3. Níveis de log e o DEBUG\n\nO volume do que é registrado vem do campo **`log_level`** no `datadog.yaml`. O padrão da instalação é `INFO`; subir para **DEBUG** (ou `TRACE`) faz o Agent registrar cada decisão interna, do carregamento de cada check aos payloads do forwarder.\n\nDuas regras de ouro: a mudança só vale **depois de reiniciar** o serviço, e DEBUG é **estado temporário de diagnóstico**, não configuração permanente, porque consome mais disco e I/O. Reproduziu o problema? Volte o nível para INFO."
                    },
                    {
                        "type": "code",
                        "value": "```yaml\n# datadog.yaml: mais detalhe durante o diagnóstico\nlog_level: DEBUG\n\n# Mais backups para a investigação não ser sobrescrita\nlog_file_max_rolls: 3\n```"
                    },
                    {
                        "type": "text",
                        "value": "## 4. O journal do systemd\n\nRevendo o M1: em Linux moderno o Agent roda como serviço do systemd, e o journal guarda as linhas de partida e queda do serviço. É a primeira parada quando o Agent **nem sobe**, porque o erro fatal de inicialização, como YAML quebrado, aparece ali.\n\nEm contêiner, o equivalente é `docker logs <CONTAINER_NAME>` ou `kubectl logs <POD_NAME>`."
                    },
                    {
                        "type": "code",
                        "value": "```bash\n# Últimas 50 linhas do serviço\nsudo journalctl -u datadog-agent -n 50\n\n# Seguir em tempo real\nsudo journalctl -u datadog-agent -f\n\n# Erros no arquivo do núcleo\ngrep -i error /var/log/datadog/agent.log | tail -20\n\n# O caminho clássico do host mudo\ngrep -i \"api key\" /var/log/datadog/agent.log\n```"
                    },
                    {
                        "type": "text",
                        "value": "## 5. O que procurar dentro dos logs\n\nTrês famílias de mensagem resolvem a maioria dos casos:\n\n1. **Erro de check**: linhas com o nome da integração e Error, quase sempre YAML ou credencial da integração.\n2. **Erro de forwarder e API key**: o forwarder reclama de 401 e 403 com chave inválida, a assinatura do host que roda mas não entrega nada.\n3. **DogStatsD**: descartes de pacotes malformados ou taxa acima do esperado.\n\nO `status` confirma o que o log acusa: o par status mais log é o fluxo completo de diagnóstico que a prova espera."
                    },
                    {
                        "type": "quote",
                        "value": "Pegadinha: a opção que sugere DEBUG como configuração permanente está errada; suba o nível para diagnosticar e **volte para INFO** depois. E rodar flare em loop não cria log novo nenhum."
                    },
                    {
                        "type": "text",
                        "value": "## 6. Resumo da aula\n\n- Linux: /var/log/datadog, com agent.log, trace-agent.log, process-agent.log, jmxfetch.log e dogstatsd.log.\n- Rotação a cada 10 MB com um backup agent.log.1; log_file_max_size e log_file_max_rolls controlam.\n- log_level: DEBUG no datadog.yaml mais restart; estado temporário de diagnóstico.\n- journalctl -u datadog-agent para o serviço; docker logs para contêiner.\n- Procure erro de check, 401 e 403 de API key no forwarder e descartes do DogStatsD."
                    }
                ],
                "questions": [
                    {
                        "statement": "Em qual diretório de um host Linux ficam os arquivos de log do Datadog Agent?",
                        "difficulty": "facil",
                        "explanation": "No Linux os logs do Agent ficam em /var/log/datadog, com o agent.log e os arquivos de cada componente. A configuração mora em /etc/datadog-agent, e o caminho /opt/datadog-agent/logs é do macOS em versões recentes do Agent.",
                        "options": [
                            {
                                "text": "/var/log/datadog",
                                "isCorrect": true
                            },
                            {
                                "text": "/etc/datadog-agent",
                                "isCorrect": false
                            },
                            {
                                "text": "/opt/datadog-agent/logs",
                                "isCorrect": false
                            },
                            {
                                "text": "/var/lib/datadog-agent",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Qual comando segue em tempo real o log do serviço do Agent mantido pelo systemd?",
                        "difficulty": "facil",
                        "explanation": "journalctl -u datadog-agent lê o journal do serviço, e a flag -f segue a saída em tempo real, como um tail -f. A opção -n limita a quantidade de linhas em vez de seguir, e systemctl status mostra o estado do serviço, não o log contínuo.",
                        "options": [
                            {
                                "text": "journalctl -u datadog-agent -f",
                                "isCorrect": true
                            },
                            {
                                "text": "journalctl -u datadog-agent -n 50",
                                "isCorrect": false
                            },
                            {
                                "text": "systemctl status datadog-agent",
                                "isCorrect": false
                            },
                            {
                                "text": "grep datadog /var/log/syslog",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Os traces sumiram e o time quer ler o log do componente do Agent responsável pelo APM. Qual arquivo?",
                        "difficulty": "medio",
                        "explanation": "Cada componente do Agent escreve seu próprio arquivo: o trace-agent.log é do coletor de traces do APM. O agent.log é do núcleo, o process-agent.log é da coleta de processos e o system-probe.log é do probe de rede em nível de sistema.",
                        "options": [
                            {
                                "text": "trace-agent.log",
                                "isCorrect": true
                            },
                            {
                                "text": "agent.log",
                                "isCorrect": false
                            },
                            {
                                "text": "process-agent.log",
                                "isCorrect": false
                            },
                            {
                                "text": "system-probe.log",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Para investigar um erro intermitente do Agent, o time quer mais detalhe nos logs por algumas horas. Como fazer?",
                        "difficulty": "medio",
                        "explanation": "O nível de log vem do campo log_level no datadog.yaml: subir para DEBUG e reiniciar o serviço passa a registrar muito mais detalhe, com custo de disco e I/O. O flare empacota o que já existe, e as opções de rotação só mudam tamanho e quantidade de backups.",
                        "options": [
                            {
                                "text": "log_level: DEBUG no datadog.yaml e reiniciar",
                                "isCorrect": true
                            },
                            {
                                "text": "apagar o agent.log.1 para liberar espaço",
                                "isCorrect": false
                            },
                            {
                                "text": "rodar datadog-agent flare em loop",
                                "isCorrect": false
                            },
                            {
                                "text": "aumentar log_file_max_rolls no conf.d",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "O agent.log rotacionou no meio da investigação. Onde estão as linhas de antes e o que controla essa rotação?",
                        "difficulty": "dificil",
                        "explanation": "Por padrão o Agent rotaciona o log a cada 10 MB, controlado por log_file_max_size, e mantém um único backup, o agent.log.1, sobrescrito na rotação seguinte; log_file_max_rolls aumenta quantos backups ficam. Se só um backup existe, ajuste esse campo antes de reproduzir o problema.",
                        "options": [
                            {
                                "text": "Em agent.log.1; a rotação ocorre a cada 10 MB por padrão",
                                "isCorrect": true
                            },
                            {
                                "text": "Em agent.log.old; a rotação é diária e feita pelo logrotate",
                                "isCorrect": false
                            },
                            {
                                "text": "No journalctl; a rotação apaga os arquivos antigos do disco",
                                "isCorrect": false
                            },
                            {
                                "text": "Em jmxfetch.log; cada componente herda o log do anterior",
                                "isCorrect": false
                            }
                        ]
                    }
                ]
            },
            {
                "titulo": "Arquivos de configuração no diagnóstico",
                "blocks": [
                    {
                        "type": "text",
                        "value": "# Arquivos de configuração no diagnóstico\n\nTerceira frente do troubleshooting: os arquivos de configuração do Agent. A maioria dos incidentes de coleta nasce de um YAML no lugar errado, com sintaxe quebrada ou sem o reinício que o aplica. A prova cobra o mapa dos arquivos e o checklist que passa por eles em ordem."
                    },
                    {
                        "type": "quote",
                        "value": "O trio de diretórios: **datadog.yaml** para o Agent, **conf.d** para cada integração, **checks.d** para check customizado em Python. E a regra que mais derruba candidato: editar sem reiniciar não aplica nada."
                    },
                    {
                        "type": "text",
                        "value": "## 1. datadog.yaml, a configuração principal\n\nO `datadog.yaml` em `/etc/datadog-agent` concentra a configuração do próprio Agent: `api_key`, `site` com a região do Datadog, `tags` do host, nível de log e proxy. Nada aqui vale sem o `systemctl restart datadog-agent`.\n\nNa leitura de diagnóstico, confirme primeiro as duas linhas que quebram silenciosamente: chave inválida, o Agent roda e o forwarder entrega para lugar nenhum, e `site` errado, o Agent entrega para a região errada, onde sua conta não está."
                    },
                    {
                        "type": "text",
                        "value": "## 2. conf.d, a configuração por integração\n\nCada integração tem sua pasta dentro de **/etc/datadog-agent/conf.d/**, no formato `conf.d/<nome>.d/conf.yaml`. O arquivo de exemplo vem como `conf.yaml.example` na instalação: copie sem o sufixo `.example`, preencha e reinicie.\n\nO erro clássico é o arquivo com nome ou pasta errados: um `conf.yaml` na raiz do conf.d, ou numa pasta com nome diferente da integração, simplesmente não é carregado, e o check nem aparece no status."
                    },
                    {
                        "type": "code",
                        "value": "```yaml\n# /etc/datadog-agent/conf.d/redisdb.d/conf.yaml\ninstances:\n  - host: localhost\n    port: 6379\n    tags:\n      - env:prod\n      - role:cache\n```"
                    },
                    {
                        "type": "text",
                        "value": "## 3. checks.d e os checks customizados\n\nCheck customizado é Python: o código mora em **/etc/datadog-agent/checks.d/** como `meu_check.py` e a configuração em `conf.d/meu_check.d/conf.yaml`. Os dois arquivos **precisam do mesmo nome**, e a métrica é publicada com `self.gauge` no código.\n\nSe o check customizado não aparece no status, confira o par de nomes e o reinício antes de suspeitar do código em si."
                    },
                    {
                        "type": "table",
                        "value": "[[\"Arquivo\",\"Papel\",\"Problema típico\"],[\"datadog.yaml\",\"configuração principal do Agent\",\"api_key errada, site errado, edição sem restart\"],[\"conf.d/<nome>.d/conf.yaml\",\"configuração de cada integração\",\"YAML inválido ou arquivo fora do lugar\"],[\"checks.d/<nome>.py\",\"check customizado em Python\",\"par .py e .yaml com nomes diferentes\"],[\"/var/log/datadog\",\"logs do Agent\",\"erros de check e do forwarder\"]]"
                    },
                    {
                        "type": "text",
                        "value": "## 4. O checklist de diagnóstico\n\nDiante de qualquer sintoma de coleta, a prova espera o checklist nesta ordem:\n\n1. O **YAML é válido**? Indentação de espaços, aspas em valores com dois pontos.\n2. O **restart foi feito** depois da última edição?\n3. A **api_key e o site** estão corretos no datadog.yaml?\n4. A **rede de saída** chega ao Datadog na 443, com DNS resolvendo?\n5. O **check aparece no status** sem erros?\n\nCada passo elimina uma família de causa, e cada linha tem seu comando: `configcheck` para o que foi carregado, `status` para o que está rodando, `diagnose` para o caminho de rede."
                    },
                    {
                        "type": "code",
                        "value": "```bash\n# 1. O arquivo está no lugar esperado?\nls /etc/datadog-agent/conf.d/redisdb.d/\n\n# 2. Chave e região no datadog.yaml\ngrep -E \"api_key|^site\" /etc/datadog-agent/datadog.yaml\n\n# 3. Reinício que aplica a edição\nsudo systemctl restart datadog-agent\n\n# 4. O check subiu sem erros?\nsudo datadog-agent status | grep -A 5 redisdb\n```"
                    },
                    {
                        "type": "text",
                        "value": "## 5. Três casos clássicos\n\n**Caso 1: o check não aparece no status.** Duas causas dominam: arquivo fora do lugar esperado (nome da pasta, sufixo .example que ficou) ou edição sem restart. Confira com `ls` no conf.d e reinicie.\n\n**Caso 2: a métrica de integração sumiu.** O check aparece no status com Error ou warning: a configuração perdeu a credencial ou o alvo mudou. Rode `datadog-agent check <nome>` para ver o erro na hora.\n\n**Caso 3: hostname duplicado.** Dois hosts aparecem como um só: rode `datadog-agent hostname` em cada um e compare com a resolução de nome da máquina. A identidade reportada é o argumento, não a API key."
                    },
                    {
                        "type": "quote",
                        "value": "Se a questão descreve alguém que editou o arquivo e nada mudou, a resposta é restart. Se descreve check que nem aparece no status, a resposta é o lugar do arquivo. São os dois casamentos mais cobrados da área."
                    },
                    {
                        "type": "text",
                        "value": "## 6. Resumo da aula\n\n- datadog.yaml configura o Agent (api_key, site, log_level, proxy); conf.d configura integrações; checks.d guarda custom checks em Python.\n- Checklist em ordem: YAML válido, restart, chave e site, saída 443, check no status.\n- Check ausente: lugar do arquivo ou restart; métrica sumida: erro no check; host duplicado: hostname.\n- configcheck mostra o carregado, status mostra o rodando, diagnose testa a rede."
                    }
                ],
                "questions": [
                    {
                        "statement": "Onde fica o arquivo de configuração da integração do Redis num host Linux?",
                        "difficulty": "facil",
                        "explanation": "Cada integração tem sua pasta em conf.d, no formato conf.d/redisdb.d/conf.yaml. O checks.d guarda checks customizados em Python, e o datadog.yaml concentra a configuração do Agent, não das integrações.",
                        "options": [
                            {
                                "text": "conf.d/redisdb.d/conf.yaml",
                                "isCorrect": true
                            },
                            {
                                "text": "checks.d/redisdb.d/conf.yaml",
                                "isCorrect": false
                            },
                            {
                                "text": "conf.d/redisdb.yaml na raiz",
                                "isCorrect": false
                            },
                            {
                                "text": "datadog.yaml na seção redisdb",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Você corrigiu o conf.yaml de uma integração, mas as métricas continuam com o valor antigo. O que faltou fazer?",
                        "difficulty": "facil",
                        "explanation": "O Agent lê a configuração ao iniciar: editar o arquivo sem reiniciar o serviço não aplica nada. O systemctl restart faz a nova configuração valer, e só depois vale conferir o check no status.",
                        "options": [
                            {
                                "text": "Reiniciar o serviço do Agent",
                                "isCorrect": true
                            },
                            {
                                "text": "Aguardar a próxima hora",
                                "isCorrect": false
                            },
                            {
                                "text": "Rodar datadog-agent flare",
                                "isCorrect": false
                            },
                            {
                                "text": "Recriar a API key da conta",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Quais arquivos formam um check customizado do Agent?",
                        "difficulty": "medio",
                        "explanation": "Um check customizado nasce de dois arquivos com o mesmo nome: o código Python em checks.d e a configuração YAML em conf.d. Sem o par, o Agent não carrega o check, e o datadog.yaml não é o lugar de configuração de check.",
                        "options": [
                            {
                                "text": "Um .py em checks.d e um .yaml em conf.d",
                                "isCorrect": true
                            },
                            {
                                "text": "Somente um .py em checks.d do Agent",
                                "isCorrect": false
                            },
                            {
                                "text": "Somente um bloco no datadog.yaml principal",
                                "isCorrect": false
                            },
                            {
                                "text": "Um .json em conf.d com o nome da métrica",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "A métrica redis.net.latency sumiu dos dashboards. Pelo checklist de diagnóstico, o que conferir primeiro no host?",
                        "difficulty": "medio",
                        "explanation": "O caminho do checklist começa no host: o datadog-agent status mostra se a integração roda sem erros na seção Running Checks. Só depois de confirmar a coleta faz sentido investigar dashboard, monitor ou faturamento, que consomem o dado já coletado.",
                        "options": [
                            {
                                "text": "Se o check roda sem erros no status do Agent",
                                "isCorrect": true
                            },
                            {
                                "text": "Se o widget do dashboard usa a função certa",
                                "isCorrect": false
                            },
                            {
                                "text": "Se o monitor tem recovery configurado",
                                "isCorrect": false
                            },
                            {
                                "text": "Se a fatura subiu com custom metrics",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Dois hosts diferentes aparecem como um único host na lista do Datadog. Qual investigação resolve?",
                        "difficulty": "dificil",
                        "explanation": "Host duplicado na interface é quase sempre hostname duplicado: dois Agents reportando o mesmo nome. O comando datadog-agent hostname mostra o nome que cada um reporta, e a correção vem da configuração de hostname ou da resolução de nome do host. Trocar a API key criaria outra conta de dados, não separaria os hosts.",
                        "options": [
                            {
                                "text": "Conferir o hostname de cada host com datadog-agent hostname",
                                "isCorrect": true
                            },
                            {
                                "text": "Trocar a API key de um dos hosts para separar os dados",
                                "isCorrect": false
                            },
                            {
                                "text": "Reinstalar o Agent com a versão mais recente nos dois hosts",
                                "isCorrect": false
                            },
                            {
                                "text": "Aumentar o intervalo de coleta das métricas de sistema",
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
                        "value": "# Cenários de prova\n\nEsta aula junta a trilha inteira no formato da prova: um sintoma, quatro opções, uma correta. São oito cenários que cobrem as áreas do guia, cada um resolvido por eliminação de distratores. Treine o método: marque o requisito do enunciado e jogue fora as opções de outra categoria."
                    },
                    {
                        "type": "quote",
                        "value": "Cenário de prova raramente exige decoreba: exige **casar sintoma com primeira parada**. Rede se diagnostica com status e diagnose, configuração com configcheck e restart, produto com a tela certa. Elimine primeiro a categoria errada."
                    },
                    {
                        "type": "table",
                        "value": "[[\"Sintoma\",\"Primeira parada\",\"Causa comum\"],[\"Host não envia dados\",\"datadog-agent status\",\"API key inválida ou saída 443 bloqueada\"],[\"Métrica de integração ausente\",\"status e check <nome>\",\"conf.d sem restart ou com erro\"],[\"Contêiner novo sem métrica\",\"labels do contêiner\",\"auto-discovery sem a label do check\"],[\"Fatura alta de custom metrics\",\"volume por métrica\",\"tag de alta cardinalidade\"],[\"Monitor mudo\",\"estado do monitor\",\"No Data, janela ou downtime\"],[\"DogStatsD não chega\",\"porta UDP 8125\",\"firewall bloqueando o caminho local\"],[\"Hostname trocando a cada deploy\",\"hostname reportado\",\"instância efêmera sem identidade fixa\"]]"
                    },
                    {
                        "type": "text",
                        "value": "## 1. Cenários 1 e 2: coleta\n\n**Cenário 1: o host não envia dados.** Primeira parada: `datadog-agent status`, lendo o forwarder e as mensagens de API key. Forwarder com erro 401 ou 403 aponta chave inválida; sem erro e sem entrega, o caminho é o `diagnose` e a saída 443 (proxy, firewall, DNS). Elimine distratores de dashboard e monitor: a coleta morreu antes deles.\n\n**Cenário 2: a métrica de integração ausente.** O check aparece no status com erro, ou nem aparece. Com erro: credencial ou alvo no conf.yaml, rode `datadog-agent check <nome>` para ver na hora. Sem aparecer: arquivo fora do lugar ou sem restart. Elimine rede: se os outros checks do mesmo host sobem, o caminho até o Datadog está bom."
                    },
                    {
                        "type": "text",
                        "value": "## 2. Cenários 3 e 4: contêiner e custo\n\n**Cenário 3: contêiner novo sem métrica.** No cluster, quem ativa check é a **auto-discovery**, por labels e annotations do contêiner. Contêiner sem a label da integração nunca ganha o check; confira as labels antes de olhar o Agent. Elimine API key: os outros contêineres do nó reportam normal.\n\n**Cenário 4: fatura alta de custom metrics.** O volume nasce da **cardinalidade**: cada combinação única de nome e tags é uma série cobrada. Tag com valor por usuário ou por requisição multiplica as séries; env, região e time quase não pesam. Elimine crawler de nuvem: integração de conta não gera custom metric por usuário."
                    },
                    {
                        "type": "text",
                        "value": "## 3. Cenários 5 e 6: visualização e alerta\n\n**Cenário 5: dashboard lento.** A causa típica está no que o dashboard pede: **template variable** com cardinalidade alta, que lista milhares de valores no filtro, e widgets com queries amplas que puxam séries demais. Encontre o widget culpado simplificando a query e refaça o filtro com tag de baixa cardinalidade. Elimine a régua de tempo como primeira suspeita: ela muda o recorte, não o custo de séries.\n\n**Cenário 6: monitor não dispara.** Três perguntas: a **condição** está acima ou abaixo do que você acha, a **janela de avaliação** não está longa demais atrasando o gatilho, e o estado não é **No Data**, o que acontece quando a métrica parou de chegar. Verifique também downtime ativo. Monitor mudo com métrica viva é condição; monitor mudo com métrica morta é coleta."
                    },
                    {
                        "type": "text",
                        "value": "## 4. Cenários 7 e 8: DogStatsD e hostname\n\n**Cenário 7: métricas DogStatsD não chegam.** A aplicação envia para o Agent por **UDP na porta 8125**, normalmente em localhost. Firewall ou segurança local bloqueando UDP, aplicação apontando para o host errado ou listener ausente: confira com `ss -ulnp | grep 8125`. Elimine API key: o resto do host segue reportando, porque o DogStatsD é caminho local.\n\n**Cenário 8: hostname trocando a cada deploy.** Instância efêmera de nuvem ganha hostname novo a cada criação, e cada deploy vira um host novo na lista. A correção é fixar a identidade: hostname explícito na configuração ou tags estáveis de identidade. Elimine site e chave errados: eles mudam o destino dos dados, não o nome do host."
                    },
                    {
                        "type": "code",
                        "value": "```bash\n# Sequência do host mudo: estado, chave, caminho\nsudo datadog-agent status | grep -A 3 Forwarder\ngrep -i \"api key\" /var/log/datadog/agent.log | tail -5\ncurl -sS -o /dev/null -w '%{http_code}\\n' https://api.datadoghq.com\n\n# DogStatsD está escutando?\nsudo ss -ulnp | grep 8125\n```"
                    },
                    {
                        "type": "quote",
                        "value": "Eliminação em duas passadas: primeiro jogue fora as opções de categoria errada (rede contra configuração contra produto), depois desempate as duas restantes pela palavra exata do requisito, como custo, cardinalidade ou No Data."
                    },
                    {
                        "type": "text",
                        "value": "## 5. Resumo do método\n\n1. Leia o requisito antes das opções e marque a palavra que decide.\n2. Escolha a primeira parada: status para coleta, conf.d e restart para integração, labels para contêiner.\n3. Custo quase sempre é cardinalidade de tags; alerta mudo quase sempre é No Data ou janela.\n4. Caminho local (UDP 8125) se separa de caminho de saída (443); hostname é identidade, não destino.\n5. Só sobra uma opção: confirme se ela responde ao requisito, não se é a sua favorita."
                    }
                ],
                "questions": [
                    {
                        "statement": "Um host parou de enviar dados ao Datadog. Qual é a primeira parada do diagnóstico?",
                        "difficulty": "facil",
                        "explanation": "O status mostra de uma vez o forwarder, que entrega os dados, e mensagens de API key inválida, as duas causas mais comuns de host mudo. Flare é para abrir caso com o suporte, e reinstalar é o último recurso depois do diagnóstico.",
                        "options": [
                            {
                                "text": "Rodar datadog-agent status no host",
                                "isCorrect": true
                            },
                            {
                                "text": "Abrir um flare para o suporte do Datadog",
                                "isCorrect": false
                            },
                            {
                                "text": "Reinstalar o Agent do zero no host",
                                "isCorrect": false
                            },
                            {
                                "text": "Criar um monitor de No Data e aguardar",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Um contêiner novo de nginx subiu no cluster e não ganhou métricas de integração. O que conferir?",
                        "difficulty": "medio",
                        "explanation": "A auto-discovery ativa checks por labels e annotations do contêiner: sem a label que associa o nginx à integração, o check nunca sobe. A API key e a régua de tempo vêm depois, porque o contêiner novo nem começou a coletar.",
                        "options": [
                            {
                                "text": "As labels de auto-discovery do contêiner",
                                "isCorrect": true
                            },
                            {
                                "text": "A API key do nó onde o contêiner roda",
                                "isCorrect": false
                            },
                            {
                                "text": "O buffer de logs do pod no cluster",
                                "isCorrect": false
                            },
                            {
                                "text": "A régua de tempo do dashboard usado",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "A fatura de custom metrics dobrou depois que o time adicionou uma tag nova. Qual tag é a suspeita?",
                        "difficulty": "medio",
                        "explanation": "Custom metrics são cobradas pela combinação única de nome e tags: uma tag com um valor por usuário multiplica as séries pelo número de usuários. Tags de ambiente, região e time têm cardinalidade baixa e quase não mexem no volume.",
                        "options": [
                            {
                                "text": "user:id, com um valor por usuário",
                                "isCorrect": true
                            },
                            {
                                "text": "env:prod, com três valores fixos",
                                "isCorrect": false
                            },
                            {
                                "text": "region:sa, com duas regiões",
                                "isCorrect": false
                            },
                            {
                                "text": "team:nome, com cinco times",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Um monitor de métrica parou de alertar e a métrica nem chega mais ao Datadog. Qual a leitura correta?",
                        "difficulty": "facil",
                        "explanation": "Quando a métrica para de chegar, o monitor passa ao estado No Data em vez de avaliar a condição de limite, então fica mudo mesmo com o problema real sendo a coleta. O diagnóstico volta ao host e ao check, não ao limiar do monitor.",
                        "options": [
                            {
                                "text": "O monitor entrou em No Data",
                                "isCorrect": true
                            },
                            {
                                "text": "O limite está alto demais para alertar",
                                "isCorrect": false
                            },
                            {
                                "text": "O monitor está em downtime sem data final",
                                "isCorrect": false
                            },
                            {
                                "text": "A janela de avaliação está longa demais",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Numa nuvem com instâncias efêmeras, a lista de hosts do Datadog ganha um host novo a cada deploy. Qual a causa e a correção?",
                        "difficulty": "dificil",
                        "explanation": "Instância efêmera ganha hostname novo a cada criação, e o Agent reporta esse nome: cada deploy vira um host diferente na lista. A correção é fixar a identidade com hostname explícito ou tags estáveis; API key, site e check não criam host novo por deploy.",
                        "options": [
                            {
                                "text": "Hostname efêmero: fixar hostname ou tag de identidade",
                                "isCorrect": true
                            },
                            {
                                "text": "API key trocando: gerar uma nova key por deploy",
                                "isCorrect": false
                            },
                            {
                                "text": "Site errado no Agent: mudar o campo site do datadog.yaml",
                                "isCorrect": false
                            },
                            {
                                "text": "Check parado: rodar datadog-agent check system",
                                "isCorrect": false
                            }
                        ]
                    }
                ]
            },
            {
                "titulo": "Estratégia de prova e fechamento",
                "blocks": [
                    {
                        "type": "text",
                        "value": "# Estratégia de prova e fechamento\n\nÚltima aula da trilha: o formato oficial da prova, o perfil recomendado, o ritmo dentro das duas horas e a preparação final. Termina com o fechamento do que você construiu nos sete módulos."
                    },
                    {
                        "type": "quote",
                        "value": "Formato oficial: **2 horas**, **75 questões pontuadas** mais **15 pré-teste** que não valem nota, somente múltipla escolha, **US$ 100**, sem pré-requisito e **sem pesos publicados por domínio**. Isso orienta tudo: cobrir as seis áreas e responder cada questão."
                    },
                    {
                        "type": "text",
                        "value": "## 1. O formato da prova\n\nA Datadog Fundamentals tem duração de **2 horas** e **75 questões pontuadas**, com outras **15 de pré-teste** misturadas que não contam para a nota. Todas são de múltipla escolha com uma resposta correta, o exame custa US$ 100 e não exige pré-requisito.\n\nDuas consequências práticas: você não sabe quais são as pré-teste, então trate todas com o mesmo cuidado; e são 90 itens em 120 minutos, o que dá **cerca de 1,5 minuto por questão**, ritmo confortável para quem treinou o conteúdo. O guia oficial descreve seis áreas, sem publicar peso de nenhuma delas."
                    },
                    {
                        "type": "table",
                        "value": "[[\"Área oficial do guia\",\"O que cobre\"],[\"Essential Concepts\",\"hardware, arquivo de configuração, rede e observabilidade\"],[\"Infrastructure Development\",\"instalação do Agent, chaves de API, hostname\"],[\"Networking & Agent Configuration\",\"portas, IPs e auto-discovery\"],[\"Data Collection\",\"DogStatsD, crawlers, integrações, API e tags\"],[\"Troubleshooting Datadog\",\"comandos, logs e arquivos de configuração\"],[\"Data Visualization & Utilization\",\"Host Map, dashboards, métricas e monitores\"]]"
                    },
                    {
                        "type": "text",
                        "value": "## 2. O público recomendado\n\nA recomendação oficial descreve o candidato ideal como usuário de **nível inicial que usa com frequência os produtos core** da plataforma: monitoramento de infraestrutura, dashboards, métricas e monitores no dia a dia. Não pede experiência profunda em nenhum produto avançado.\n\nO que isso significa na prática: a prova valida vocabulário e decisão do dia a dia, não casos extremos de produto. Quem instala Agent, configura integrações, monta dashboard e responde alerta já opera no nível esperado."
                    },
                    {
                        "type": "text",
                        "value": "## 3. O ritmo dentro das 2 horas\n\n1. Primeira passada: responda na hora o que está firme, cerca de 1,5 minuto por questão.\n2. Marque as longas para voltar depois, sem gastar nelas o tempo das fáceis.\n3. **Sem crédito negativo**: não existe penalidade por errar, então nenhuma questão fica em branco; marque sempre a melhor opção.\n4. Nas de cenário, leia o requisito antes das opções e elimine por categoria, como na aula anterior.\n5. Reserve os minutos finais para conferir se nenhuma ficou sem resposta."
                    },
                    {
                        "type": "text",
                        "value": "## 4. Preparação até o dia\n\n- **Simulados**: treine no ritmo real da prova, questões contra o relógio.\n- **Caderno de erradas**: cada erro vira uma linha com o porquê, relida na véspera; refazer a errada lendo a resolução completa vale mais que fazer questão nova.\n- **Reforço nos alicerces**: os módulos de Agent, rede e coleta sustentam a área de troubleshooting; visite-os de novo se os quizzes apontarem queda.\n- **Prática de campo**: quebre e conserte um Agent de teste, chave errada, edição sem restart, DEBUG ligado; a memória das mãos responde questão que a leitura esquece."
                    },
                    {
                        "type": "quote",
                        "value": "Questão em branco e questão errada valem o mesmo zero, mas a marcada tem chance de acerto. Esse único fato decide a estratégia de prova: **responda tudo**."
                    },
                    {
                        "type": "text",
                        "value": "## 5. Fechamento da trilha\n\nVocê saiu dos três pilares da observabilidade e chegou ao diagnóstico completo: instala e opera o Agent, entende a rede que ele usa, coleta por integrações, DogStatsD e API, organiza tags e métricas, visualiza no dashboard e no Host Map, alerta com monitores e agora depura tudo isso com comandos, logs e arquivos de configuração.\n\nDessa base saem direções naturais de aprofundamento, cada uma com sua certificação irmã na própria Datadog: APM e tracing distribuído para seguir o caminho das requisições, Log Management para logs em escala, e segurança na nuvem com Cloud Security e SIEM. A fundação construída aqui é a mesma para todas.\n\nAntes de agendar, faça os simulados, revise o caderno de erradas e confie no repertório: a prova valida o que você já sabe usar. Bom exame."
                    },
                    {
                        "type": "text",
                        "value": "## 6. Resumo do módulo\n\n- Comandos: status, health, flare, check, configcheck, diagnose, hostname; o flare mascara segredos e também sai pela UI do Fleet Automation.\n- Logs: /var/log/datadog com rotação de 10 MB, DEBUG temporário, journalctl para o serviço.\n- Configuração: datadog.yaml, conf.d e checks.d; checklist de YAML, restart, chave, rede e status.\n- Cenários: primeira parada por sintoma, cardinalidade atrás de fatura alta, No Data atrás de monitor mudo.\n- Prova: 2 horas, 75 pontuadas mais 15 pré-teste, sem crédito negativo; cobrir as seis áreas e responder tudo."
                    }
                ],
                "questions": [
                    {
                        "statement": "Quantas questões pontuadas a prova Datadog Fundamentals tem e qual a duração?",
                        "difficulty": "facil",
                        "explanation": "A prova tem 75 questões pontuadas em 2 horas, além de 15 pré-teste que não valem nota. São 90 itens no total, o que dá cerca de 1,5 minuto por questão.",
                        "options": [
                            {
                                "text": "75 questões em 2 horas",
                                "isCorrect": true
                            },
                            {
                                "text": "60 questões em 90 minutos",
                                "isCorrect": false
                            },
                            {
                                "text": "100 questões em 3 horas",
                                "isCorrect": false
                            },
                            {
                                "text": "50 questões em 1 hora",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "O que fazer com uma questão da prova que você não sabe responder?",
                        "difficulty": "facil",
                        "explanation": "A prova não tem crédito negativo: errar e deixar em branco valem o mesmo zero, mas marcada a questão tem chance de acerto. Responda todas, mesmo por eliminação, e administre o tempo nas longas.",
                        "options": [
                            {
                                "text": "Marcar a melhor opção: não há penalidade",
                                "isCorrect": true
                            },
                            {
                                "text": "Deixar em branco para evitar perder pontos",
                                "isCorrect": false
                            },
                            {
                                "text": "Responder apenas quando tiver certeza total",
                                "isCorrect": false
                            },
                            {
                                "text": "Gastar cinco minutos até ter certeza total",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "O que são as 15 questões pré-teste da prova Datadog Fundamentals?",
                        "difficulty": "medio",
                        "explanation": "As 15 pré-teste estão misturadas na prova e não contam para a nota: servem para o Datadog calibrar questões de exames futuros. Você não sabe quais são, então trata todas com o mesmo cuidado.",
                        "options": [
                            {
                                "text": "Não pontuadas; calibram provas futuras",
                                "isCorrect": true
                            },
                            {
                                "text": "Extras, usadas só em caso de empate técnico",
                                "isCorrect": false
                            },
                            {
                                "text": "Bônus, valem ponto adicional na nota final",
                                "isCorrect": false
                            },
                            {
                                "text": "Opcionais, ficam no fim e podem ser puladas",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Sabendo que o guia oficial lista seis áreas sem pesos publicados, como distribuir o estudo?",
                        "difficulty": "medio",
                        "explanation": "Sem pesos publicados por domínio, qualquer aposta em área dominante é chute: o caminho seguro é cobrir as seis áreas e reforçar as piores nos quizzes. O guia descreve o conteúdo de cada área, não a quantidade de questões.",
                        "options": [
                            {
                                "text": "Cobrir as seis áreas com peso parecido",
                                "isCorrect": true
                            },
                            {
                                "text": "Focar só em Troubleshooting, que pesa mais",
                                "isCorrect": false
                            },
                            {
                                "text": "Estudar apenas as duas primeiras áreas",
                                "isCorrect": false
                            },
                            {
                                "text": "Priorizar a área com mais aulas na trilha",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Qual perfil a recomendação oficial da prova descreve como público ideal da Fundamentals?",
                        "difficulty": "dificil",
                        "explanation": "O guia oficial descreve o público como usuário de nível inicial que usa com frequência os produtos core, como monitoramento de infraestrutura, dashboards e monitores. Papéis que só cuidam da fatura ou de uma especialidade estreita ficam fora desse desenho.",
                        "options": [
                            {
                                "text": "Quem usa os produtos core com frequência",
                                "isCorrect": true
                            },
                            {
                                "text": "Quem só administra a fatura e o contrato",
                                "isCorrect": false
                            },
                            {
                                "text": "Arquiteto que nunca abriu a interface",
                                "isCorrect": false
                            },
                            {
                                "text": "Especialista em SIEM focado em detecção",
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
