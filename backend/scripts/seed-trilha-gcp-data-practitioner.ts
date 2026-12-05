// Seed da trilha Google Cloud Associate Data Practitioner. Idempotente e nao destrutivo: se a trilha ja tiver
// aulas, nao faz nada. Conteudo autorado no pipeline da campanha AWS 2026-12
// (modulos em ~/.cache/trilhas-tec, QC estrutural e de equilibrio aplicados).
//
// Rodar em prod: docker compose -f docker-compose.prod.yml exec -T backend node scripts/seed-trilha-gcp-data-practitioner.ts
import { db } from "../db.ts";
import { trails, modules, lessons, questions, questionOptions } from "../schema.ts";
import { eq } from "drizzle-orm";

const NOME = "Google Cloud Associate Data Practitioner";
const LEVEL: "iniciante" | "intermediario" | "avancado" = "intermediario";
const DESCRICAO = "Trilha para a certificação Google Cloud Associate Data Practitioner: preparo e ingestão de dados, escolha de armazenamento, análise com SQL, notebooks e Looker, machine learning no BigQuery, pipelines orquestrados e governança de acesso, custo e criptografia. Alinhada às 4 seções oficiais da prova.";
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
        "titulo": "Módulo 1 - Fundamentos de dados na nuvem",
        "aulas": [
            {
                "titulo": "Nuvem e modelos de serviço pra dados",
                "blocks": [
                    {
                        "type": "text",
                        "value": "# Nuvem e modelos de serviço pra dados\n\nAntes de escolher qualquer produto, a prova espera que você saiba o que muda quando o dado sai do data center da empresa e passa a viver em nuvem: quem cuida do quê, o que escala sozinho e por que o modelo de serviço define o trabalho do time de dados."
                    },
                    {
                        "type": "quote",
                        "value": "A prova cobra os três modelos pelo **quem gerencia**: IaaS você administra o sistema, PaaS a plataforma cuida do runtime, SaaS você só usa. Serviço de dados gerenciado é PaaS: é essa a família que domina o exame."
                    },
                    {
                        "type": "text",
                        "value": "## 1. Os três modelos de serviço\n\n- **IaaS** (Infrastructure as a Service): a nuvem entrega máquinas, rede e disco; você instala e administra sistema operacional, runtime e aplicação. No Google Cloud, uma **VM do Compute Engine**.\n- **PaaS** (Platform as a Service): a nuvem entrega a plataforma pronta; você cuida do código e da configuração, não de servidor. Um job do **Dataflow** ou o **BigQuery** são PaaS.\n- **SaaS** (Software as a Service): a aplicação inteira é do fornecedor; você configura e usa. Um painel pronto num produto de terceiros que roda fora da sua conta.\n\nA prova do Associate Data Practitioner deixa explícito que espera essa base: entender IaaS, PaaS e SaaS pra situar os serviços de dados."
                    },
                    {
                        "type": "table",
                        "value": "[[\"Modelo\",\"Você gerencia\",\"Exemplo no Google Cloud\",\"Papel do time de dados\"],[\"IaaS\",\"SO, runtime, app e dados\",\"Compute Engine (VM)\",\"raro: só em workload legado\"],[\"PaaS\",\"Código e configuração\",\"BigQuery, Dataflow, Cloud Storage\",\"o território do exame\"],[\"SaaS\",\"Só configuração e uso\",\"Aplicação de terceiros\",\"consumidor, sem infraestrutura\"]]"
                    },
                    {
                        "type": "text",
                        "value": "## 2. O que muda pra dados: escala sob demanda\n\nNo data center, capacity planning: você compra hardware pro pico de fim de ano e ele passa o resto do tempo parado. Na nuvem, o mesmo pico se resolve com mais recursos na hora e some depois, e a cobrança acompanha o uso.\n\nTrês consequências práticas:\n\n1. **Armazenamento separa-se da computação**: você guarda terabytes no **Cloud Storage** quase parados e paga pra processar só quando consulta.\n2. **Serviços gerenciados viram o padrão**: em vez de manter um cluster de Spark, você usa **Dataproc** ou **Dataflow** e deixa a infraestrutura com o Google.\n3. **O custo vira responsabilidade de quem projeta**: escolher formato, partição e classe de armazenamento passa a ser decisão de engenharia de dados, não de infraestrutura."
                    },
                    {
                        "type": "quote",
                        "value": "Questão clássica: o time quer reduzir custo e operação de um cluster que mantém. A direção da resposta é sempre migrar pra serviço gerenciado equivalente, não redimensionar o cluster na mão."
                    },
                    {
                        "type": "text",
                        "value": "## 3. Projetos e hierarquia de recursos\n\nTudo no Google Cloud vive num **projeto**: nele ficam os serviços, a cobrança, as permissões e as APIs. Projetos se agrupam em **pastas** (folders) e o topo é a **organização**. Essa hierarquia aparece na prova duas vezes: herdando permissões de cima pra baixo e agrupando ambientes (um projeto pra produção, outro pra desenvolvimento).\n\nPra trabalhar com dados, o essencial:\n\n- Habilitar as **APIs** que o serviço pede (bigquery.googleapis.com, dataflow.googleapis.com) por projeto.\n- Um projeto de dados costuma concentrar o BigQuery, o Cloud Storage e as ferramentas de pipeline."
                    },
                    {
                        "type": "code",
                        "value": "```bash\n# Quem sou eu e em que projeto estou\ngcloud config list\n\n# Criar um projeto de dados e selecioná-lo\ngcloud projects create dados-prod --name=\"Dados Producao\"\ngcloud config set project dados-prod\n\n# Habilitar as APIs do exame\ngcloud services enable bigquery.googleapis.com dataflow.googleapis.com \\\n  storage.googleapis.com dataproc.googleapis.com\n```"
                    },
                    {
                        "type": "text",
                        "value": "## 4. A CLI do dia a dia\n\nA ferramenta de linha de comando é o **gcloud**, e o exame cita comandos dele nas questões de ingestão. Pra armazenamento, o comando atual é **gcloud storage** (o `gsutil` é legado, em manutenção mínima, e sai do pacote da CLI depois de março de 2027; se a pergunta comparar os dois, o caminho atual é gcloud storage)."
                    },
                    {
                        "type": "code",
                        "value": "```bash\n# Upload com a CLI atual (gcloud storage, não gsutil)\ngcloud storage cp vendes.csv gs://meu-lake/prata/\n\n# Listar objetos\ngcloud storage ls gs://meu-lake/prata/\n```"
                    },
                    {
                        "type": "text",
                        "value": "## 5. Resumo da aula\n\n- IaaS, PaaS e SaaS definem quem gerencia o quê; serviços de dados são PaaS.\n- Escala sob demanda separa armazenamento de computação e transfere decisões de custo pra quem projeta.\n- Tudo nasce num projeto; permissões e APIs são por projeto.\n- A CLI atual é gcloud e `gcloud storage` cobre o Cloud Storage."
                    },
                    {
                        "type": "quote",
                        "value": "Na dúvida entre manter infraestrutura própria e serviço gerenciado, a prova quase sempre aponta pro gerenciado: menos operação é requisito de cenário, não gosto pessoal."
                    }
                ],
                "questions": [
                    {
                        "statement": "O time de dados quer rodar pipelines de transformação sem administrar servidores, mantendo controle total do código do pipeline. Qual modelo de serviço atende?",
                        "difficulty": "facil",
                        "explanation": "PaaS entrega a plataforma pronta e deixa o código com o time, exatamente o caso de um job do Dataflow. IaaS exigiria administrar servidor; SaaS não dá controle do pipeline.",
                        "options": [
                            {
                                "text": "IaaS com VMs do Compute Engine",
                                "isCorrect": false
                            },
                            {
                                "text": "PaaS com um job do Dataflow",
                                "isCorrect": true
                            },
                            {
                                "text": "SaaS com um painel de terceiros",
                                "isCorrect": false
                            },
                            {
                                "text": "On-premises com cluster próprio",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Qual comando é o caminho ATUAL da CLI pra subir um arquivo CSV pra um bucket do Cloud Storage?",
                        "difficulty": "facil",
                        "explanation": "gcloud storage cp é o comando atual; gsutil é CLI legada em manutenção mínima que sai do pacote depois de março de 2027. Os demais nem são comandos de upload.",
                        "options": [
                            {
                                "text": "gcloud storage cp vendas.csv gs://bucket/",
                                "isCorrect": true
                            },
                            {
                                "text": "gcloud compute scp vendes.csv gs://bucket/",
                                "isCorrect": false
                            },
                            {
                                "text": "bq load gs://bucket/vendas.csv",
                                "isCorrect": false
                            },
                            {
                                "text": "gcloud projects upload vendes.csv",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Uma empresa mantém um cluster próprio de processamento que fica ocioso entre as cargas mensais e quer cortar custo e operação. Qual direção a prova considera correta?",
                        "difficulty": "medio",
                        "explanation": "Migrar pra serviço gerenciado que cobra por processamento (Dataflow) elimina a ociosidade e a operação do cluster. Redimensionar o cluster ou reservar mantém a operação; mover pra disco mais barato não ataca processamento.",
                        "options": [
                            {
                                "text": "Redimensionar o cluster próprio pra um tamanho menor fixo",
                                "isCorrect": false
                            },
                            {
                                "text": "Migrar as cargas pra um serviço gerenciado como Dataflow",
                                "isCorrect": true
                            },
                            {
                                "text": "Comprar reservas de capacidade por três anos",
                                "isCorrect": false
                            },
                            {
                                "text": "Mover os dados pra discos mais baratos",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "No Google Cloud, onde as permissões IAM e as APIs habilitadas se aplicam aos serviços de dados?",
                        "difficulty": "medio",
                        "explanation": "O projeto é o recipiente: permissões e APIs valem por projeto, e a hierarquia acima (pasta e organização) só herda pra baixo. Não existe permissão por região nem por bucket no nível do projeto.",
                        "options": [
                            {
                                "text": "Por região, independente do projeto",
                                "isCorrect": false
                            },
                            {
                                "text": "Por bucket, sempre que ele é criado",
                                "isCorrect": false
                            },
                            {
                                "text": "Por projeto, herdando da hierarquia acima",
                                "isCorrect": true
                            },
                            {
                                "text": "Por organização, valendo pra todas as contas",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Cenário: o time precisa de um data lake que receba terabytes por mês, consultados em apenas 5% do volume, com custo mínimo de armazenamento e computação independentes. Qual combinação reflete o raciocínio que a prova espera?",
                        "difficulty": "dificil",
                        "explanation": "Cloud Storage guarda barato o volume parado e o BigQuery cobra a consulta por bytes processados: computação e armazenamento separados. Cloud SQL e Spanner são OLTP; Firestore é de documentos pra apps.",
                        "options": [
                            {
                                "text": "Cloud Storage pra guardar e BigQuery pra consultar",
                                "isCorrect": true
                            },
                            {
                                "text": "Cloud SQL pra guardar e consultar tudo",
                                "isCorrect": false
                            },
                            {
                                "text": "Firestore com sincronização pra BigQuery",
                                "isCorrect": false
                            },
                            {
                                "text": "Spanner com tabelas particionadas por mês do ano",
                                "isCorrect": false
                            }
                        ]
                    }
                ]
            },
            {
                "titulo": "Estruturado, semiestruturado e não estruturado",
                "blocks": [
                    {
                        "type": "text",
                        "value": "# Estruturado, semiestruturado e não estruturado\n\nClassificar o dado pelo grau de estrutura é o primeiro passo de qualquer decisão de armazenamento, e o exame pede isso literalmente: dada a descrição do dado, classifique e escolha o serviço."
                    },
                    {
                        "type": "quote",
                        "value": "Três rótulos: **estruturado** tem esquema rígido de tabela, **semiestruturado** tem esquema flexível que viaja com o dado (JSON, Avro), **não estruturado** é conteúdo sem esquema (imagem, PDF, áudio)."
                    },
                    {
                        "type": "text",
                        "value": "## 1. Dado estruturado\n\nÉ o dado que nasce dentro de um esquema: colunas, tipos e chaves definidos antes do dado existir. O exemplo canônico é a **tabela do sistema transacional**: `pedido(id, cliente_id, data, valor)`, com o banco recusando um valor fora do tipo.\n\nNo Google Cloud, dado estruturado consulta-se com SQL no **BigQuery** ou vive transacional no **Cloud SQL** e no **Spanner**."
                    },
                    {
                        "type": "text",
                        "value": "## 2. Dado semiestruturado\n\nTem estrutura, mas ela é flexível e acompanha o próprio dado: campos nomeados que podem aparecer, sumir ou aninhar.\n\n- **JSON** de uma API de eventos: cada evento traz seus campos.\n- **Avro** e **Parquet** com schema embutido no arquivo.\n- Logs de aplicação com linhas de campos variáveis.\n\nO BigQuery entende nativamente os tipos **RECORD** (struct) e **REPEATED** (array), que é como o JSON aninhado mapeia numa tabela: um campo pode ser uma lista de produtos do pedido. A prova cobra esse mapeamento."
                    },
                    {
                        "type": "table",
                        "value": "[[\"Tipo\",\"Esquema\",\"Exemplos\",\"Serviços típicos\"],[\"Estruturado\",\"rígido, definido antes\",\"tabelas transacionais\",\"BigQuery, Cloud SQL, Spanner\"],[\"Semiestruturado\",\"flexível, viaja com o dado\",\"JSON, Avro, logs\",\"Cloud Storage, BigQuery (RECORD)\"],[\"Não estruturado\",\"sem esquema\",\"imagens, PDF, áudio\",\"Cloud Storage\"]]"
                    },
                    {
                        "type": "text",
                        "value": "## 3. Dado não estruturado\n\nConteúdo sem esquema algum: fotos de exames, PDFs de contrato, áudio de atendimento, vídeo. O tratamento é armazenamento bruto no **Cloud Storage** e, quando precisa extrair sentido, um pipeline que GERA estrutura (extração de texto, transcrição, classificação) antes de analisar."
                    },
                    {
                        "type": "quote",
                        "value": "Sequência clássica de prova: PDFs de contratos no bucket, texto extraído pra uma tabela BigQuery. O dado não estruturado vira semiestruturado DEPOIS de processado; a resposta certa descreve as duas etapas."
                    },
                    {
                        "type": "text",
                        "value": "## 4. Classificando na prova\n\nLeia o enunciado procurando as pistas:\n\n1. \"Tabela\", \"colunas fixas\", \"integridade referencial\": **estruturado**.\n2. \"API\", \"eventos\", \"campos que variam\", \"aninhado\": **semiestruturado**.\n3. \"Imagens\", \"documentos digitalizados\", \"áudio\": **não estruturado**.\n\nDepois vem a segunda pergunta, implícita: onde guardar e como consultar. Estruturado consulta em warehouse; semiestruturado chega ao warehouse via ingestão que respeita o schema; não estruturado fica no storage até virar estrutura."
                    },
                    {
                        "type": "code",
                        "value": "```sql\n-- JSON aninhado virando tabela: o campo itens é um array de structs\nSELECT pedido_id, cliente_id,\n       item.nome, item.quantidade\nFROM pedidos_raw,\n     UNNEST(itens) AS item\nWHERE DATE(_PARTITIONTIME) = CURRENT_DATE();\n```"
                    },
                    {
                        "type": "text",
                        "value": "## 5. Resumo da aula\n\n- Estruturado: esquema rígido, casa com warehouse e OLTP.\n- Semiestruturado: schema viaja com o dado; BigQuery resolve com RECORD e REPEATED.\n- Não estruturado: sem esquema; storage bruto e pipeline que gera estrutura.\n- Classificar corretamente é metade da questão de escolha de armazenamento."
                    }
                ],
                "questions": [
                    {
                        "statement": "Eventos de uma API chegam como JSON com campos que variam entre os tipos de evento. Como classificar esse dado?",
                        "difficulty": "facil",
                        "explanation": "JSON com campos variáveis é semiestruturado: há estrutura, mas flexível e embutida no próprio dado. Estruturado exigiria esquema rígido; não estruturado não teria campos nomeados.",
                        "options": [
                            {
                                "text": "Semiestruturado",
                                "isCorrect": true
                            },
                            {
                                "text": "Estruturado",
                                "isCorrect": false
                            },
                            {
                                "text": "Não estruturado",
                                "isCorrect": false
                            },
                            {
                                "text": "Estruturado apenas depois de convertido",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "No BigQuery, como um array de objetos JSON do evento aparece na tabela?",
                        "difficulty": "medio",
                        "explanation": "O array vira um campo REPEATED de RECORD (struct): lista de structs que se abre com UNNEST. Coluna extra por objeto não existe; VARCHAR com JSON exige parse manual e linha duplicada não é o modelo.",
                        "options": [
                            {
                                "text": "Uma coluna REPEATED do tipo RECORD",
                                "isCorrect": true
                            },
                            {
                                "text": "Uma tabela separada por objeto",
                                "isCorrect": false
                            },
                            {
                                "text": "Uma coluna STRING com o JSON comprimido",
                                "isCorrect": false
                            },
                            {
                                "text": "Linhas duplicadas uma por objeto",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Um hospital acumula exames em imagem e precisa, no futuro, consultar achados por paciente. Qual desenho reflete a classificação correta?",
                        "difficulty": "medio",
                        "explanation": "Imagem é dado não estruturado: fica no Cloud Storage e um pipeline de extração gera a estrutura consultável. Carregar imagens no BigQuery ou tratar como semiestruturado confunde a classificação.",
                        "options": [
                            {
                                "text": "Storage hoje, pipeline de extração gerando tabela estruturada",
                                "isCorrect": true
                            },
                            {
                                "text": "BigQuery com uma coluna BYTES carregando a imagem inteira",
                                "isCorrect": false
                            },
                            {
                                "text": "Cloud SQL com BLOB por paciente",
                                "isCorrect": false
                            },
                            {
                                "text": "Firestore com os arquivos embutidos",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Qual propriedade distingue dado estruturado do semiestruturado na leitura da prova?",
                        "difficulty": "facil",
                        "explanation": "O estruturado tem esquema rígido definido antes do dado existir; o semiestruturado carrega esquema flexível junto consigo. Tamanho, origem em nuvem e presença de timestamp não distinguem nada.",
                        "options": [
                            {
                                "text": "Esquema rígido e pré-definido contra esquema flexível no dado",
                                "isCorrect": true
                            },
                            {
                                "text": "Volume maior contra volume menor",
                                "isCorrect": false
                            },
                            {
                                "text": "Origem transacional de banco contra origem exclusiva de API",
                                "isCorrect": false
                            },
                            {
                                "text": "Presença de marca de tempo nos registros",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Cenário: logs de aplicação com campos comuns (nível, mensagem) e campos extras que só alguns eventos trazem, que precisam ser consultados por SQL com o resto do warehouse. Qual caminho a prova espera?",
                        "difficulty": "dificil",
                        "explanation": "Log semiestruturado entra no BigQuery, que aceita campos variáveis e aninhados nativamente, unificando a consulta com SQL. Guardar só no storage perde consulta; Cloud SQL não é warehouse; converter tudo a esquema rígido perde os campos extras.",
                        "options": [
                            {
                                "text": "Ingerir no BigQuery explorando os campos aninhados",
                                "isCorrect": true
                            },
                            {
                                "text": "Guardar apenas no Cloud Storage sem consulta",
                                "isCorrect": false
                            },
                            {
                                "text": "Modelar tabela rígida descartando campos extras",
                                "isCorrect": false
                            },
                            {
                                "text": "Replicar pro Cloud SQL e consultar por lá",
                                "isCorrect": false
                            }
                        ]
                    }
                ]
            },
            {
                "titulo": "Formatos de arquivo: CSV, JSON, Parquet e Avro",
                "blocks": [
                    {
                        "type": "text",
                        "value": "# Formatos de arquivo: CSV, JSON, Parquet e Avro\n\nO exame nomeia os quatro formatos e espera que você saiba o custo de cada escolha: leitura, tamanho e schema. A lógica é a mesma de qualquer lake: texto pra borda, colunar pra análise."
                    },
                    {
                        "type": "quote",
                        "value": "**Parquet** é a resposta padrão pra dado em repouso que será consultado: colunar e comprimido. **Avro** é o formato de mensagens com schema versionado. CSV e JSON são formatos de origem e troca."
                    },
                    {
                        "type": "text",
                        "value": "## 1. CSV: legível e frágil\n\nO CSV separa valores por vírgula: abre em planilha, todo sistema exporta. O preço é a fragilidade: **sem tipos** (tudo é texto), sem schema embutido, campos com vírgula exigem aspas, e codificação e separador variam entre exportadores.\n\nNo BigQuery, carregar CSV pede que você diga o esquema e o delimitador; o autodetect ajuda, mas valor com vírgula mal cercada quebra a linha."
                    },
                    {
                        "type": "text",
                        "value": "## 2. JSON e JSON Lines\n\nJSON carrega estrutura e aninhamento, ideal pra eventos. Em arquivo, o padrão pra carregar no BigQuery é **JSON Lines** (newline-delimited): um objeto JSON por linha, streaming de carga linha a linha; o arquivo com um único array de objetos não é o formato de carga."
                    },
                    {
                        "type": "code",
                        "value": "```bash\n# Carregar JSON Lines no BigQuery com autodetect\nbq load --autodetect --source_format=NEWLINE_DELIMITED_JSON \\\n  dados-prod:dataset.eventos gs://meu-lake/bronze/eventos.jsonl\n```"
                    },
                    {
                        "type": "text",
                        "value": "## 3. Parquet: colunar, comprimido, com schema\n\n**Apache Parquet** reorganiza o dado por coluna e embute schema e estatísticas. O ganho tripla:\n\n1. A consulta lê só as colunas mencionadas.\n2. Compressão colunar reduz drasticamente o tamanho.\n3. O schema viaja no arquivo: carga sem definir esquema à mão.\n\nO BigQuery cobra por bytes processados em consulta de tabela nativa; em **external table** sobre o storage, formatos e partições certos definem a fatura. Arquivos Parquet particionados por data no bucket são o desenho padrão."
                    },
                    {
                        "type": "text",
                        "value": "## 4. Avro: schema versionado pra mensagens\n\n**Avro** é binário com schema que viaja no arquivo e resolução de compatibilidade: produtores e consumidores evoluem o schema sem quebrar leitura antiga. É o formato clássico de fila e mensageria (e do Dataflow entre estágios). Não é colunar: pra consulta em warehouse, converte-se pra Parquet."
                    },
                    {
                        "type": "table",
                        "value": "[[\"Formato\",\"Organização\",\"Schema\",\"Papel típico\"],[\"CSV\",\"linha, texto\",\"nenhum, frágil\",\"borda: exportação legado\"],[\"JSON Lines\",\"linha, texto\",\"flexível no dado\",\"borda: eventos de API\"],[\"Avro\",\"linha, binário\",\"viaja no arquivo e evolutivo\",\"mensagens e filas\"],[\"Parquet\",\"colunar, binário\",\"embutido no arquivo\",\"repouso pra consulta\"]]"
                    },
                    {
                        "type": "quote",
                        "value": "Pergunta de fatura: dados consultados sempre pelas mesmas 3 colunas de 60. A resposta converte pra Parquet e consulta colunas seletivas; o trio CSV/JSON/Avro não tem colunarismo."
                    },
                    {
                        "type": "text",
                        "value": "## 5. Resumo da aula\n\n- CSV: borda legível, sem tipo nem schema.\n- JSON Lines: eventos com aninhamento; carga NEWLINE_DELIMITED_JSON.\n- Avro: mensagens com schema versionado.\n- Parquet: colunar, comprimido, schema embutido; padrão de repouso."
                    }
                ],
                "questions": [
                    {
                        "statement": "Qual formato reduz mais o custo de consultas que sempre selecionam poucas colunas de muitas?",
                        "difficulty": "facil",
                        "explanation": "Parquet é colunar: a leitura toca só as colunas pedidas e ainda comprime. CSV, JSON e Avro são formatos de linha, sem seleção por coluna.",
                        "options": [
                            {
                                "text": "CSV compactado com gzip",
                                "isCorrect": false
                            },
                            {
                                "text": "JSON Lines com um campo por linha",
                                "isCorrect": false
                            },
                            {
                                "text": "Avro com schema registrado",
                                "isCorrect": false
                            },
                            {
                                "text": "Parquet particionado por data",
                                "isCorrect": true
                            }
                        ]
                    },
                    {
                        "statement": "Como carregar um arquivo de eventos JSON no BigQuery?",
                        "difficulty": "facil",
                        "explanation": "O formato de carga é JSON Lines com source_format NEWLINE_DELIMITED_JSON, um objeto por linha. CSV não é JSON e array único num arquivo não é o formato de carga.",
                        "options": [
                            {
                                "text": "NEWLINE_DELIMITED_JSON, um objeto por linha",
                                "isCorrect": true
                            },
                            {
                                "text": "CSV com delimitador de dois pontos",
                                "isCorrect": false
                            },
                            {
                                "text": "Um array JSON único no arquivo",
                                "isCorrect": false
                            },
                            {
                                "text": "Avro com o mesmo conteúdo apenas renomeado do arquivo",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Produtores e consumidores de uma fila evoluem schema sem quebrar consumidores antigos. Qual formato nasceu pra isso?",
                        "difficulty": "medio",
                        "explanation": "Avro traz resolução de schema compatível entre versões, o padrão de mensageria. Parquet é colunar pra consulta; CSV e JSON não têm schema versionado.",
                        "options": [
                            {
                                "text": "Parquet com compressão Snappy",
                                "isCorrect": false
                            },
                            {
                                "text": "Avro com schema versionado",
                                "isCorrect": true
                            },
                            {
                                "text": "CSV com cabeçalho estável",
                                "isCorrect": false
                            },
                            {
                                "text": "JSON Lines com campo de versão",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Por que carregar CSV no BigQuery é mais frágil que carregar Parquet?",
                        "difficulty": "medio",
                        "explanation": "O CSV não traz tipos nem schema: o esquema é declarado à parte e valores mal cercados quebram linha. Parquet embute schema e tipos no próprio arquivo, dispensando essa declaração.",
                        "options": [
                            {
                                "text": "O CSV não traz schema nem tipos embutidos",
                                "isCorrect": true
                            },
                            {
                                "text": "O BigQuery não aceita CSV em nenhuma situação",
                                "isCorrect": false
                            },
                            {
                                "text": "O Parquet comprime qualquer dado em 90%",
                                "isCorrect": false
                            },
                            {
                                "text": "O CSV exige obrigatoriamente tabela externa",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Cenário: 40 TB de JSON Lines por ano no storage, consultas mensais por 4 colunas, fatura alta de varredura. Qual reestruturação ataca o custo mantendo a consulta?",
                        "difficulty": "dificil",
                        "explanation": "Converter pra Parquet particionado por data reduz leitura (colunas seletivas e partições) sem mudar a consulta SQL. External table sobre JSON mantém a varredura; migrar pra Cloud SQL troca o modelo e aumentar slot não reduz bytes.",
                        "options": [
                            {
                                "text": "Converter pra Parquet particionado e ler colunas seletivas",
                                "isCorrect": true
                            },
                            {
                                "text": "External table consultando direto o arquivo JSON original inteiro",
                                "isCorrect": false
                            },
                            {
                                "text": "Migrar tudo pra Cloud SQL com índices",
                                "isCorrect": false
                            },
                            {
                                "text": "Aumentar a reserva de slots do BigQuery",
                                "isCorrect": false
                            }
                        ]
                    }
                ]
            },
            {
                "titulo": "ETL, ELT e ETLT",
                "blocks": [
                    {
                        "type": "text",
                        "value": "# ETL, ELT e ETLT\n\nO exame pede que você diferencie as metodologias de manipulação de dado e escolha ferramenta conforme a ordem em que transformação e carga acontecem. É decisão de arquitetura, não de sigla decorada."
                    },
                    {
                        "type": "quote",
                        "value": "No **ETL** transforma-se antes de carregar; no **ELT** carrega-se cru e transforma-se dentro do warehouse com SQL. O guia do exame também cita **ETLT**: carregar cru, transformar em camadas dentro do destino."
                    },
                    {
                        "type": "text",
                        "value": "## 1. ETL: transformar fora, carregar pronto\n\nO dado é **extraído** da origem, **transformado** num mecanismo intermediário (limpeza, junção, padronização) e só então **carregado** no destino já modelado.\n\nNo Google Cloud, o mecanismo intermediário clássico é o **Dataflow** (Apache Beam) ou o **Cloud Data Fusion** (interface visual). Cenário típico: origens heterogêneas, transformação pesada, destino que só deve receber dado pronto."
                    },
                    {
                        "type": "text",
                        "value": "## 2. ELT: carregar cru, transformar dentro\n\nO dado é carregado cru no warehouse e a transformação roda **lá dentro**, com SQL, aproveitando a escala do destino. O BigQuery é o caso de escola: tabela bronze cru, e jobs SQL geram as camadas limpas.\n\nVantagens cobradas: o dado cru fica preservado pra reprocessar, a transformação usa o poder do warehouse sem cluster próprio, e mudança de regra é reexecutar SQL."
                    },
                    {
                        "type": "table",
                        "value": "[[\"Abordagem\",\"Onde transforma\",\"Ferramentas típicas\",\"Quando brilha\"],[\"ETL\",\"fora, antes da carga\",\"Dataflow, Cloud Data Fusion\",\"origens heterogêneas, dado não pode chegar cru\"],[\"ELT\",\"dentro do destino\",\"BigQuery (SQL), Dataform\",\"regra muda com frequência, dado cru precisa ficar\"],[\"ETLT\",\"as duas: carga cru e camadas dentro\",\"Dataflow + BigQuery, Dataform\",\"lake em camadas bronze/prata/ouro\"]]"
                    },
                    {
                        "type": "text",
                        "value": "## 3. ETLT: as camadas dentro do warehouse\n\nO guia do exame cita ETLT como variação: o dado é carregado cru e passa por **múltiplas camadas de transformação** no destino, bronze cru, prata limpa, ouro de consumo. É o data lake em camadas implementado com SQL dentro do BigQuery, frequentemente orquestrado pelo **Dataform** ou pelo **Cloud Composer**."
                    },
                    {
                        "type": "quote",
                        "value": "Pergunta de decisão: a regra de negócio muda toda semana e o time quer reprocessar histórico sem tocar a origem. Isso é ELT: cru guardado, transformação SQL reexecutável dentro do warehouse."
                    },
                    {
                        "type": "code",
                        "value": "```sql\n-- ELT no BigQuery: a bronze cru já carregada, a prata nasce por SQL\nCREATE OR REPLACE TABLE dados.prata_pedidos AS\nSELECT\n  p.pedido_id,\n  p.cliente_id,\n  DATE(p.criado_em) AS data_pedido,\n  CAST(p.valor AS NUMERIC) AS valor_limpo,\n  c.regiao\nFROM dados.bronze_pedidos_raw p\nJOIN dados.dim_clientes c USING (cliente_id)\nWHERE p._PARTITIONTIME >= TIMESTAMP_SUB(CURRENT_TIMESTAMP(), INTERVAL 1 DAY);\n```"
                    },
                    {
                        "type": "text",
                        "value": "## 4. Escolhendo na prova\n\n- Origens heterogêneas, transformação pesada, destino exige pronto: **ETL** com Dataflow.\n- Regra volátil, reprocessar histórico, dado cru valioso: **ELT** com BigQuery.\n- Lake em camadas com SQL no warehouse: **ETLT** com Dataform/Composer.\n- Baixa latência fim a fim entre origem e destino também pende pro ETL com Dataflow streaming."
                    },
                    {
                        "type": "text",
                        "value": "## 5. Resumo da aula\n\n- ETL transforma fora (Dataflow, Data Fusion); ELT transforma dentro (BigQuery SQL).\n- ETLT é o lake em camadas dentro do warehouse.\n- Regra volátil e reprocessamento pedem cru guardado: ELT.\n- A escolha acompanha a ferramenta: cite o serviço junto da sigla."
                    }
                ],
                "questions": [
                    {
                        "statement": "O que muda do ETL pro ELT?",
                        "difficulty": "facil",
                        "explanation": "No ETL a transformação acontece antes da carga, num mecanismo externo; no ELT o dado cru é carregado e transformado dentro do destino com SQL. A sigla troca a ordem de L e T literalmente.",
                        "options": [
                            {
                                "text": "A transformação passa de fora pra dentro do destino",
                                "isCorrect": true
                            },
                            {
                                "text": "O destino obrigatoriamente deixa de ser um warehouse",
                                "isCorrect": false
                            },
                            {
                                "text": "A extração passa a ser manual",
                                "isCorrect": false
                            },
                            {
                                "text": "O dado deixa de ser limpo",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Regras de negócio mudam semanalmente e o time quer reprocessar histórico sem voltar na origem. Qual abordagem a prova indica?",
                        "difficulty": "facil",
                        "explanation": "ELT guarda o cru no warehouse e reexecuta a transformação SQL: reprocessar é rodar a query de novo. ETL exigiria reprocessar a extração; ETLT só se houvesse camadas múltiplas no requisito.",
                        "options": [
                            {
                                "text": "ELT com dado cru no BigQuery",
                                "isCorrect": true
                            },
                            {
                                "text": "ETL reextraindo da origem a cada mudança",
                                "isCorrect": false
                            },
                            {
                                "text": "Snapshots manuais de CSV no storage",
                                "isCorrect": false
                            },
                            {
                                "text": "Replicação transacional pro Cloud SQL",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Qual par de serviços representa o caminho ETL clássico no Google Cloud?",
                        "difficulty": "medio",
                        "explanation": "Dataflow e Cloud Data Fusion são os mecanismos de transformação fora do destino. Dataform e SQL dentro do BigQuery são ELT; Looker é visualização; Storage Transfer é cópia.",
                        "options": [
                            {
                                "text": "Dataflow e Cloud Data Fusion",
                                "isCorrect": true
                            },
                            {
                                "text": "Dataform e scheduled queries",
                                "isCorrect": false
                            },
                            {
                                "text": "Looker e Looker Studio",
                                "isCorrect": false
                            },
                            {
                                "text": "Storage Transfer Service e gcloud storage",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "O que caracteriza o ETLT citado no guia do exame?",
                        "difficulty": "medio",
                        "explanation": "ETLT carrega o dado cru e aplica múltiplas camadas de transformação dentro do destino, o lake em camadas (bronze, prata, ouro) operado por SQL. Não é extração dupla nem transformação fora.",
                        "options": [
                            {
                                "text": "Carga cru e camadas de transformação dentro do destino",
                                "isCorrect": true
                            },
                            {
                                "text": "A extração do dado executada duas vezes por segurança",
                                "isCorrect": false
                            },
                            {
                                "text": "Transformação fora e carga em dois destinos",
                                "isCorrect": false
                            },
                            {
                                "text": "Carga direta pra ferramenta de visualização",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Cenário: origens heterogêneas (API, banco legado, arquivos), destino único no BigQuery que só pode receber dado pronto e validado, com necessidade de streaming contínuo. O que a prova espera como desenho?",
                        "difficulty": "dificil",
                        "explanation": "Origens heterogêneas com transformação antes do destino pedem ETL com Dataflow (que também faz streaming); a validação de qualidade pode estar no pipeline. ELT carregaria cru, ferindo o requisito de pronto; ETLT idem; Data Fusion sozinho cobre menos o streaming.",
                        "options": [
                            {
                                "text": "ETL com Dataflow transformando antes da carga",
                                "isCorrect": true
                            },
                            {
                                "text": "ELT carregando cru e limpando depois",
                                "isCorrect": false
                            },
                            {
                                "text": "ETLT mantendo a bronze visível pro consumidor final",
                                "isCorrect": false
                            },
                            {
                                "text": "Cópias agendadas por scheduled queries",
                                "isCorrect": false
                            }
                        ]
                    }
                ]
            },
            {
                "titulo": "Qualidade e limpeza de dados",
                "blocks": [
                    {
                        "type": "text",
                        "value": "# Qualidade e limpeza de dados\n\nO guia do exame lista avaliar qualidade e conduzir limpeza (com Cloud Data Fusion, BigQuery, SQL e Dataflow) como habilidade da primeira seção. A prova cobra menos ferramenta e mais o raciocínio: o que é dado sujo e qual etapa o resolve."
                    },
                    {
                        "type": "quote",
                        "value": "Dimensões que a prova reconhece: **completude** (faltando valor), **unicidade** (duplicata), **consistência** (formatos conflitantes), **validade** (fora do domínio) e **atualidade** (velho demais). Limpeza corrige; qualidade mede."
                    },
                    {
                        "type": "text",
                        "value": "## 1. As dimensões de qualidade\n\n- **Completude**: campo obrigatório vazio (`telefone = NULL`).\n- **Unicidade**: o mesmo pedido carregado duas vezes.\n- **Consistência**: `SP` numa linha e `São Paulo` na outra pra mesma UF.\n- **Validade**: idade negativa, e-mail sem arroba, data impossível.\n- **Atualidade**: snapshot de ontem pra decisão de agora.\n\nClassificar o problema pela dimensão é meio caminho da resposta; a outra metade é onde corrigir."
                    },
                    {
                        "type": "table",
                        "value": "[[\"Problema visto\",\"Dimensão\",\"Correção típica\"],[\"CPF vazio em 3% das linhas\",\"completude\",\"regra de obrigatoriedade ou default\"],[\"Pedido duplicado na carga\",\"unicidade\",\"deduplicação por chave estável\"],[\"Datas em dois formatos\",\"consistência\",\"normalização com PARSE_DATE\"],[\"Valor negativo de quantidade\",\"validade\",\"restrição e revisão da origem\"],[\"Dado de ontem pra decisão agora\",\"atualidade\",\"reduzir a janela de ingestão\"]]"
                    },
                    {
                        "type": "text",
                        "value": "## 2. Limpeza com SQL no BigQuery\n\nA maior parte da limpeza é SQL: normalizar tipo, padronizar valor, deduplicar. As funções que aparecem: `PARSE_DATE` e `SAFE_CAST` (conversão sem explodir), `TRIM` e `UPPER` (padronização), `ROW_NUMBER` (deduplicação por chave) e `COALESCE` (default pra vazio)."
                    },
                    {
                        "type": "code",
                        "value": "```sql\n-- Deduplicação por chave estável mantendo a versão mais recente\nCREATE OR REPLACE TABLE dados.prata_clientes AS\nSELECT * EXCEPT(rn)\nFROM (\n  SELECT *,\n         ROW_NUMBER() OVER (\n           PARTITION BY cliente_id\n           ORDER BY atualizado_em DESC\n         ) AS rn\n  FROM dados.bronze_clientes\n)\nWHERE rn = 1;\n```"
                    },
                    {
                        "type": "text",
                        "value": "## 3. Onde limpar: pipeline ou warehouse\n\n- **No pipeline (Dataflow, Cloud Data Fusion)**: quando a sujeira não pode chegar ao destino, ou a origem exige correção de schema e unidade em fluxo contínuo. O Data Fusion traz transformações visuais (deduplicar, normalizar, validar) prontas.\n- **No warehouse (SQL no BigQuery)**: quando o cru fica guardado e a regra pode mudar, o padrão ELT da aula passada.\n\nA prova junta as duas: leia se o enunciado exige dado pronto no destino (pipeline) ou regra volátil com cru preservado (warehouse)."
                    },
                    {
                        "type": "quote",
                        "value": "Duplicata na carga é a pegadinha mais comum: a resposta certa deduplica por chave estável com janela (ROW_NUMBER) ou agrega, nunca conta as duas linhas como válidas."
                    },
                    {
                        "type": "text",
                        "value": "## 4. Avaliando qualidade: medir antes de corrigir\n\nAvaliar qualidade é produzir métricas do dado: percentual de nulos por coluna, contagem de duplicatas, valores fora do domínio. Um query de perfil responde e vira alarme recorrente: se `NULL` em `cliente_id` passar de 1%, a carga veio errada.\n\nEm pipeline visual do Data Fusion, os validadores (required, not null, range) fazem essa avaliação em fluxo e desviam registro inválido pra saída de erro, mantendo o destino limpo."
                    },
                    {
                        "type": "text",
                        "value": "## 5. Resumo da aula\n\n- Dimensões: completude, unicidade, consistência, validade, atualidade.\n- SQL resolve a maior parte: SAFE_CAST, PARSE_DATE, ROW_NUMBER, COALESCE.\n- Pipeline limpa quando o destino exige pronto; warehouse quando a regra muda.\n- Avaliar é medir (perfil, validadores) antes de corrigir."
                    }
                ],
                "questions": [
                    {
                        "statement": "A mesma cidade aparece como \"São Paulo\" e \"SAO PAULO\" em linhas diferentes. Qual dimensão de qualidade foi violada?",
                        "difficulty": "facil",
                        "explanation": "Mesma informação em formatos diferentes é quebra de consistência. Completude seria valor faltando; unicidade seria duplicata; validade seria valor fora do domínio.",
                        "options": [
                            {
                                "text": "Consistência",
                                "isCorrect": true
                            },
                            {
                                "text": "Completude",
                                "isCorrect": false
                            },
                            {
                                "text": "Unicidade",
                                "isCorrect": false
                            },
                            {
                                "text": "Atualidade",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Qual função SQL converte um texto pra DATE sem derrubar a query quando o formato está errado?",
                        "difficulty": "facil",
                        "explanation": "PARSE_DATE converte com formato declarado; a família SAFE devolve NULL em erro em vez de quebrar a query. CAST direto explode; TRIM só tira espaço; COALESCE trata nulo.",
                        "options": [
                            {
                                "text": "PARSE_DATE com a família SAFE do BigQuery",
                                "isCorrect": true
                            },
                            {
                                "text": "CAST direto pra DATE",
                                "isCorrect": false
                            },
                            {
                                "text": "TRIM no campo de data",
                                "isCorrect": false
                            },
                            {
                                "text": "COALESCE substituindo por uma data fixa padrão",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Uma carga reexecutada por engano duplicou pedidos no dataset. Qual correção a prova espera?",
                        "difficulty": "medio",
                        "explanation": "Deduplicação por chave estável mantendo a versão mais recente, com ROW_NUMBER em janela particionada. Somar tudo conta duplicata; apagar a tabela perde dado; média disfarça sem corrigir.",
                        "options": [
                            {
                                "text": "Deduplicar por pedido_id mantendo o mais recente",
                                "isCorrect": true
                            },
                            {
                                "text": "Somar tudo e dividir por dois",
                                "isCorrect": false
                            },
                            {
                                "text": "Apagar a tabela e recarregar do zero",
                                "isCorrect": false
                            },
                            {
                                "text": "Calcular a média entre as duas versões de cada pedido",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "O destino só pode receber dado válido e a origem emite registros fora do domínio com frequência. Onde a limpeza deve acontecer?",
                        "difficulty": "medio",
                        "explanation": "Validação em fluxo no pipeline (Dataflow ou Data Fusion), desviando inválidos pra saída de erro antes do destino. Limpar depois no warehouse deixa o destino receber sujeira, contra o requisito.",
                        "options": [
                            {
                                "text": "No pipeline, com validadores antes da carga",
                                "isCorrect": true
                            },
                            {
                                "text": "No warehouse, depois da carga",
                                "isCorrect": false
                            },
                            {
                                "text": "No painel de visualização",
                                "isCorrect": false
                            },
                            {
                                "text": "Na origem terceira, que não está sob controle do time",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Cenário: relatório executivo com números que não batem; investigação acha 2% de clientes com região nula vindos de uma integração nova e pedidos duplicados de um replay. Qual sequência de resposta a prova prefere?",
                        "difficulty": "dificil",
                        "explanation": "Primeiro medir (perfil de nulos e contagem de duplicatas) pra dimensionar, depois corrigir com SQL (default por COALESCE e dedupe por chave) e reprocessar o relatório. Apagar tudo ou corrigir só o painel atacam o sintoma.",
                        "options": [
                            {
                                "text": "Medir nulos e duplicatas, corrigir com SQL e reprocessar",
                                "isCorrect": true
                            },
                            {
                                "text": "Corrigir apenas o cálculo do número no painel do Looker",
                                "isCorrect": false
                            },
                            {
                                "text": "Apagar a integração nova e recomeçar",
                                "isCorrect": false
                            },
                            {
                                "text": "Aguardar a próxima carga sobrescrever",
                                "isCorrect": false
                            }
                        ]
                    }
                ]
            }
        ]
    },
    {
        "titulo": "Módulo 2 - Onde o dado vive",
        "aulas": [
            {
                "titulo": "Cloud Storage: classes e localização",
                "blocks": [
                    {
                        "type": "text",
                        "value": "# Cloud Storage: classes e localização\n\nO Cloud Storage é o armazenamento de objetos do Google Cloud: qualquer arquivo, qualquer tamanho, sem servidor pra administrar. Antes de subir o primeiro objeto você toma as duas decisões que a prova mais cobra juntas: qual classe de armazenamento e em qual localização o bucket nasce."
                    },
                    {
                        "type": "quote",
                        "value": "A prova cobra classe de armazenamento pelo **padrão de acesso** e localização pelo **trade-off entre latência e disponibilidade**. Errar uma das duas erra a questão inteira."
                    },
                    {
                        "type": "text",
                        "value": "## 1. Buckets e objetos\n\nUm **bucket** é o contêiner que recebe os objetos; o **objeto** é o arquivo junto dos metadados (nome, classe, quando foi criado). Nomes de bucket são globalmente únicos no Google Cloud: não existem dois buckets com o mesmo nome, nem em projetos diferentes.\n\nDois fatos que a prova usa:\n\n- **Objetos são imutáveis**: alterar um objeto é gravar uma nova versão dele, não editar no lugar.\n- **Durabilidade de 11 noves**: 99,999999999% de durabilidade anual projetada, igual em todas as classes e localizações. A classe muda o preço e o padrão de acesso, nunca a durabilidade."
                    },
                    {
                        "type": "code",
                        "value": "```bash\n# Criar um bucket em São Paulo com acesso uniforme\ngcloud storage buckets create gs://dados-empresa-br \\\n  --location=southamerica-east1 \\\n  --uniform-bucket-level-access\n\n# Subir um arquivo e conferir\ngcloud storage cp vendas.csv gs://dados-empresa-br/bronze/\ngcloud storage ls gs://dados-empresa-br/bronze/\n```"
                    },
                    {
                        "type": "text",
                        "value": "## 2. As quatro classes de armazenamento\n\nA escolha da classe é uma aposta no padrão de acesso. O custo de **armazenamento** cai da Standard pra Archive; o custo de **recuperação** (leitura) sobe na mesma direção. A recomendação oficial resume pelo número de acessos:\n\n1. **Standard**: dado acessado com frequência, conteúdo vivo de aplicação e pipeline.\n2. **Nearline**: acesso cerca de uma vez por mês, como backup mensal.\n3. **Coldline**: acesso cerca de uma vez por trimestre, retenção com auditoria periódica.\n4. **Archive**: acesso cerca de uma vez por ano ou menos, retenção fiscal e legal.\n\nAs classes frias também têm **duração mínima de armazenamento**: 30 dias na Nearline, 90 na Coldline e 365 na Archive. Apagar antes do mínimo cobra o período restante."
                    },
                    {
                        "type": "table",
                        "value": "[[\"Classe\",\"Padrão de acesso típico\",\"Exemplo de uso\"],[\"Standard\",\"acesso frequente\",\"conteúdo de site, dados de pipeline ativo\"],[\"Nearline\",\"cerca de uma vez por mês\",\"backup mensal, dados de projeto encerrado\"],[\"Coldline\",\"cerca de uma vez por trimestre\",\"auditoria trimestral, disaster recovery\"],[\"Archive\",\"cerca de uma vez por ano ou menos\",\"retenção fiscal e legal de longa data\"]]"
                    },
                    {
                        "type": "quote",
                        "value": "Pegadinha recorrente: Archive tem o menor preço por GB e ainda assim é a pior resposta pra acesso frequente, porque a recuperação das classes frias é cobrada por GB lido. Leia o padrão de acesso antes do preço."
                    },
                    {
                        "type": "text",
                        "value": "## 3. Regional, dual-regional e multi-regional\n\nA localização do bucket é declarada na criação e define onde o dado é replicado:\n\n- **Regional**: uma região, como southamerica-east1 (São Paulo). Menor latência pra quem está perto e sobrevivência à perda de uma zona.\n- **Dual-regional**: duas regiões definidas, como nam4 e eur4. Duas cópias distantes com latência previsível.\n- **Multi-regional**: uma área geográfica ampla (Estados Unidos, Europa, Ásia) com o dado replicado em várias regiões da área. Máxima disponibilidade, desenho típico de dado quente global.\n\nO guia do exame também cita **zonal** como nível de localização do Google Cloud: uma zona dentro de uma região, típica de disco e VM. Bucket não nasce zonal; se a opção oferecer bucket zonal, a opção está errada.\n\nA regra de decisão: **latência manda regional, sobrevivência a desastre geográfico manda multi-regional**, e o dual-regional fica no meio, com duas regiões escolhidas uma a uma."
                    },
                    {
                        "type": "table",
                        "value": "[[\"Localização\",\"Onde o dado vive\",\"Quando escolher\"],[\"Regional\",\"uma região, ex.: southamerica-east1\",\"menor latência pra usuários de uma área\"],[\"Dual-regional\",\"duas regiões definidas, ex.: nam4\",\"HA em duas áreas com latência previsível\"],[\"Multi-regional\",\"área ampla, ex.: Estados Unidos\",\"disponibilidade mesmo perdendo uma região\"]]"
                    },
                    {
                        "type": "text",
                        "value": "## 4. Lifecycle de objetos: a visão de agora\n\nO padrão de acesso muda com a idade do dado, e a ferramenta pra acompanhar é o **lifecycle de objetos**: regras declarativas que trocam a classe ou apagam objetos conforme condições como idade e versão. O exemplo clássico nasce Standard, vira Nearline em 30 dias, Archive em 90 e some no fim da retenção.\n\nAqui fica só a visão: a aula de governança (módulo 7) monta a política completa. O que a prova cobra neste ponto é reconhecer a situação: transição automática e previsível por idade é lifecycle."
                    },
                    {
                        "type": "code",
                        "value": "```bash\n# Trocar a classe padrão de um bucket existente\ngcloud storage buckets update gs://dados-empresa-br \\\n  --default-storage-class=NEARLINE\n\n# Mudar a classe de um objeto específico (regrava o objeto)\ngcloud storage objects update gs://dados-empresa-br/bronze/vendas.csv \\\n  --storage-class=COLDLINE\n```"
                    },
                    {
                        "type": "text",
                        "value": "## 5. Autoclass: deixar a decisão com o bucket\n\nCom **Autoclass**, o bucket observa o padrão de acesso de cada objeto e o move entre classes automaticamente, sem cobrar recuperação nas transições. É a resposta quando o padrão de acesso é imprevisível e não existe política de idade fixa.\n\nQuando o enunciado exige transição em data determinada ou política auditável, o lifecycle declarativo continua sendo a resposta: Autoclass decide pelo comportamento observado, não por regra de idade."
                    },
                    {
                        "type": "text",
                        "value": "## 6. Resumo da aula\n\n- Classe é padrão de acesso: Standard frequente, Nearline mensal, Coldline trimestral, Archive anual.\n- Classes frias cobram recuperação por GB e têm duração mínima de armazenamento.\n- Localização: regional pra latência, multi-regional pra HA ampla, dual-regional com duas regiões definidas.\n- Lifecycle transiciona por idade; Autoclass transiciona por comportamento observado.\n- A CLI atual é gcloud storage; gsutil é legado."
                    }
                ],
                "questions": [
                    {
                        "statement": "Uma transportadora guarda logs de rastreamento para auditoria e prevê acessá-los cerca de uma vez por trimestre. Qual classe de armazenamento minimiza o custo?",
                        "difficulty": "facil",
                        "explanation": "A Coldline é a classe recomendada pra dado acessado cerca de uma vez por trimestre, como esses logs de auditoria. A Nearline serve acesso mensal e a Archive acesso anual, então as duas erram o padrão. A Standard teria o maior custo de armazenamento num volume parado.",
                        "options": [
                            {
                                "text": "Standard",
                                "isCorrect": false
                            },
                            {
                                "text": "Nearline",
                                "isCorrect": false
                            },
                            {
                                "text": "Coldline",
                                "isCorrect": true
                            },
                            {
                                "text": "Archive",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Um sistema usado só no Brasil quer a menor latência de acesso aos arquivos a partir de São Paulo. Qual localização de bucket escolher?",
                        "difficulty": "facil",
                        "explanation": "Menor latência pra quem está em São Paulo é bucket regional em southamerica-east1, que replica dentro da região. Multi-regional nos EUA e dual-regional nam4 afastam o dado do usuário. Regional europe-west3 está do outro lado do oceano.",
                        "options": [
                            {
                                "text": "Regional southamerica-east1",
                                "isCorrect": true
                            },
                            {
                                "text": "Regional europe-west3, na Europa",
                                "isCorrect": false
                            },
                            {
                                "text": "Multi-regional nos EUA (US)",
                                "isCorrect": false
                            },
                            {
                                "text": "Dual-regional nam4, nos EUA",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Notas fiscais digitais devem ser retidas por 10 anos; depois do primeiro mês o acesso esperado é raro, cerca de uma vez por ano ou menos. Qual classe minimiza o custo total?",
                        "difficulty": "medio",
                        "explanation": "Acesso raro com retenção longa é o perfil exato da Archive, que tem o menor custo de armazenamento e duração mínima de 365 dias. Coldline e Nearline cobram mais por GB parado nesse prazo. Autoclass brilha quando o padrão de acesso é imprevisível; com padrão conhecido e raríssimo, a classe fixa Archive é mais simples e barata.",
                        "options": [
                            {
                                "text": "Archive, com sua duração mínima de 365 dias",
                                "isCorrect": true
                            },
                            {
                                "text": "Coldline, com sua duração mínima de 90 dias",
                                "isCorrect": false
                            },
                            {
                                "text": "Nearline, com a menor taxa de recuperação",
                                "isCorrect": false
                            },
                            {
                                "text": "Standard com Autoclass habilitado no bucket",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Qual comando cria um bucket com classe padrão Coldline usando a CLI atual?",
                        "difficulty": "medio",
                        "explanation": "gcloud storage buckets create cria o bucket e --default-storage-class define a classe padrão dos objetos novos. buckets update muda a classe de um bucket que já existe, não cria. gsutil é a CLI legada em descontinuação e cp copia objeto, não cria bucket.",
                        "options": [
                            {
                                "text": "gcloud storage buckets create gs://auditoria --default-storage-class=COLDLINE",
                                "isCorrect": true
                            },
                            {
                                "text": "gcloud storage buckets update gs://auditoria --default-storage-class=COLDLINE",
                                "isCorrect": false
                            },
                            {
                                "text": "gsutil mb -c COLDLINE -l SOUTHAMERICA-EAST1 gs://auditoria-logs",
                                "isCorrect": false
                            },
                            {
                                "text": "gcloud storage cp dados.csv gs://auditoria --storage-class=COLDLINE",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Logs de requisições ficam quentes por 30 dias, consultados diariamente, e depois seguem retenção legal de anos sem acesso previsto. A política exige transição automática e previsível após os 30 dias. O que fazer?",
                        "difficulty": "dificil",
                        "explanation": "Transição declarativa por idade é exatamente o papel de uma regra de lifecycle, que mantém os objetos em Standard durante o acesso diário e os move pra Archive após 30 dias. Autoclass transiciona pelo comportamento observado e não garante a data fixa que a política exige. Bucket já em Archive pagaria recuperação nos acessos diários, e troca manual de classe não escala.",
                        "options": [
                            {
                                "text": "Regra de lifecycle que move pra Archive após 30 dias",
                                "isCorrect": true
                            },
                            {
                                "text": "Bucket criado em Archive com a taxa de recuperação aceita",
                                "isCorrect": false
                            },
                            {
                                "text": "Troca manual da classe dos objetos no fim de cada mês",
                                "isCorrect": false
                            },
                            {
                                "text": "Autoclass habilitado, com transições conforme o acesso",
                                "isCorrect": false
                            }
                        ]
                    }
                ]
            },
            {
                "titulo": "BigQuery como warehouse",
                "blocks": [
                    {
                        "type": "text",
                        "value": "# BigQuery como warehouse\n\nO BigQuery é o data warehouse serverless do Google Cloud: consulta SQL padrão em escala de petabytes, sem provisionar nada. A prova cobra os três eixos desta aula: como o dado entra (tabela nativa ou external table), como você paga (bytes processados ou slots) e como a consulta custa menos (partição e clustering)."
                    },
                    {
                        "type": "quote",
                        "value": "Nas questões de custo, as respostas da prova são quase sempre **partição**, **clustering** e leitura de colunas seletivas. Aumentar slots muda a velocidade, não a quantidade de bytes processados."
                    },
                    {
                        "type": "text",
                        "value": "## 1. Datasets, tabelas e o modelo serverless\n\nO **dataset** é o contêiner que organiza tabelas e views: nele ficam o controle de acesso (IAM) e a **localização**, que precisa casar com a região dos dados de origem pra permitir carga e consulta externa sem transferência entre regiões.\n\nO BigQuery é serverless com **armazenamento separado da computação**: guardar terabytes custa pouco e pode ficar parado; o que pesa na fatura é o que a consulta varre. É o princípio do módulo 1 agora com nome e sobrenome."
                    },
                    {
                        "type": "code",
                        "value": "```bash\n# Dataset em São Paulo, mesma região do bucket de origem\nbq mk --location=southamerica-east1 --dataset dados-prod:analytics\n\n# Consulta com SQL padrão\nbq query --use_legacy_sql=false \\\n  'SELECT canal, COUNT(*) AS pedidos FROM analytics.pedidos GROUP BY canal'\n```"
                    },
                    {
                        "type": "text",
                        "value": "## 2. Tabelas nativas e external tables\n\nA **tabela nativa** guarda o dado dentro do BigQuery: você carrega com load job ou streaming, o armazenamento é cobrado pelo BigQuery e o dado fica em formato colunar comprimido, otimizado pra consulta.\n\nA **external table** não guarda nada: referencia arquivos que continuam no Cloud Storage. O armazenamento é cobrado no bucket e a consulta processa os arquivos na hora. É o desenho pra dado grande que já vive no lake e é consultado de vez em quando, sem duplicar armazenamento.\n\nO preço da external table é a performance e parte das otimizações: consulta recorrente e pesada rende mais em tabela nativa."
                    },
                    {
                        "type": "table",
                        "value": "[[\"Aspecto\",\"Tabela nativa\",\"External table\"],[\"Onde fica o dado\",\"dentro do BigQuery\",\"no Cloud Storage de origem\"],[\"Armazenamento\",\"cobrado pelo BigQuery\",\"cobrado pelo bucket\"],[\"Custo de consulta\",\"bytes processados\",\"bytes processados\"],[\"Performance\",\"colunar otimizada\",\"depende do layout dos arquivos\"],[\"Quando usar\",\"análise recorrente\",\"dado grande consultado de vez em quando\"]]"
                    },
                    {
                        "type": "quote",
                        "value": "External table não é consulta grátis: você continua pagando os bytes processados. O que ela elimina é a duplicação de armazenamento."
                    },
                    {
                        "type": "text",
                        "value": "## 3. Como você paga: on-demand e slots\n\nNo modelo **on-demand**, a consulta cobra por **bytes processados**: um `SELECT *` numa tabela de colunas largas varre tudo; um filtro de partição que corta 90% do período processa 10%. Sem cluster, sem mínimo: bom pra uso intermitente e exploratório.\n\nNo modelo por capacidade, as **edições do BigQuery** cobram por **slots**, a unidade de computação. O custo fica estável e independe do volume varrido, o que compensa em carga constante e alta durante o dia todo. Carga esporádica fica no on-demand.\n\nA prova traduz isso em cenário: fatura variando demais com bytes leva pra partição e clustering; carga previsível que roda o dia todo quer custo estável com slots."
                    },
                    {
                        "type": "text",
                        "value": "## 4. Partitioning e clustering: o par que reduz a fatura\n\n- **Partição**: divide a tabela em blocos pelo valor de uma coluna, tipicamente data ou timestamp. O filtro de partição faz a consulta pular os blocos que não interessam: os bytes processados caem na hora.\n- **Clustering**: ordena o dado por até 4 colunas no armazenamento. Filtros nessas colunas leem blocos muito menores.\n\nO desenho clássico combina os dois: particionar por data e clusterar pela coluna mais filtrada depois dela, como cliente, produto ou região."
                    },
                    {
                        "type": "code",
                        "value": "```sql\nCREATE TABLE analytics.eventos (\n  evento_id STRING NOT NULL,\n  cliente_id STRING,\n  criado_em TIMESTAMP,\n  itens ARRAY<STRUCT<produto STRING, qtd INT64>>\n)\nPARTITION BY DATE(criado_em)\nCLUSTER BY cliente_id\nOPTIONS (description = 'eventos com particao diaria e cluster');\n```"
                    },
                    {
                        "type": "text",
                        "value": "## 5. Semiestruturado de novo: RECORD e REPEATED\n\nO BigQuery não achata o JSON: ele o modela como veio. **RECORD** (struct) guarda campos aninhados; **REPEATED** (array) guarda listas. Um pedido com vários itens vira uma linha com `itens ARRAY<STRUCT<produto STRING, qtd INT64>>`.\n\nPra consultar dentro do array, a função é `UNNEST`: ela abre cada elemento do array como linha virtual ao lado da tabela."
                    },
                    {
                        "type": "code",
                        "value": "```sql\n-- Agregando dentro do array com filtro de partição e colunas seletivas\nSELECT DATE(e.criado_em) AS dia, i.produto, SUM(i.qtd) AS total\nFROM analytics.eventos e, UNNEST(e.itens) AS i\nWHERE e.criado_em >= TIMESTAMP('2026-11-01')\n  AND e.cliente_id = 'cli-77'\nGROUP BY dia, i.produto;\n```"
                    },
                    {
                        "type": "text",
                        "value": "## 6. Resumo da aula\n\n- Dataset organiza tabelas, define acesso e localização; a localização casa com a origem.\n- Tabela nativa guarda no BigQuery; external table referencia o bucket sem duplicar armazenamento.\n- On-demand cobra bytes processados; edições com slots dão custo estável pra carga constante.\n- Partição corta períodos, clustering corta blocos por coluna: o par reduz a fatura.\n- RECORD e REPEATED modelam o semiestruturado; UNNEST abre os arrays."
                    }
                ],
                "questions": [
                    {
                        "statement": "Uma tabela de eventos cobre 3 anos e a query diária lê só o dia anterior. O que reduz diretamente a fatura?",
                        "difficulty": "facil",
                        "explanation": "Particionar por data e filtrar a partição do dia corta os bytes processados de anos inteiros: só o bloco do dia é lido. Slots mudam a velocidade de execução, não a quantidade de bytes varrida. External table sobre arquivos sem partição mantém a varredura completa.",
                        "options": [
                            {
                                "text": "Particionar por data e filtrar a partição do dia",
                                "isCorrect": true
                            },
                            {
                                "text": "Aumentar a reserva de slots do projeto",
                                "isCorrect": false
                            },
                            {
                                "text": "Criar uma external table sobre os arquivos originais",
                                "isCorrect": false
                            },
                            {
                                "text": "Duplicar a tabela por ano em datasets separados",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "No BigQuery, o que é um dataset?",
                        "difficulty": "facil",
                        "explanation": "O dataset é o contêiner que agrupa tabelas e views e define acesso IAM e localização. Não existe máquina a gerenciar porque o serviço é serverless. Agendar queries e receber arquivos são papéis de outros recursos.",
                        "options": [
                            {
                                "text": "Contêiner de tabelas que define acesso e localização",
                                "isCorrect": true
                            },
                            {
                                "text": "Máquina virtual dedicada às queries do projeto",
                                "isCorrect": false
                            },
                            {
                                "text": "Regra que agenda a execução de queries do projeto",
                                "isCorrect": false
                            },
                            {
                                "text": "Bucket do Cloud Storage que recebe os arquivos de carga",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "O time já mantém 5 TB de Parquet num bucket e consulta o dado poucas vezes por mês, sem querer duplicar armazenamento. Qual caminho?",
                        "difficulty": "medio",
                        "explanation": "A external table referencia os arquivos Parquet no bucket e consulta sem duplicar armazenamento, cobrando os bytes processados a cada consulta. Carregar em tabela nativa duplicaria o custo de armazenamento. Cloud SQL e Bigtable são outro modelo de dado.",
                        "options": [
                            {
                                "text": "External table sobre os arquivos Parquet do bucket",
                                "isCorrect": true
                            },
                            {
                                "text": "Carregar tudo em tabela nativa comprimida do BigQuery",
                                "isCorrect": false
                            },
                            {
                                "text": "Migrar os arquivos pra tabelas do Cloud SQL na região",
                                "isCorrect": false
                            },
                            {
                                "text": "Consultar pelo Bigtable com cache dos resultados",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "A empresa roda queries o dia inteiro, com carga constante e previsível, e quer custo de computação estável mês a mês. Como contratar o BigQuery?",
                        "difficulty": "medio",
                        "explanation": "Carga constante e previsível pede capacidade contratada: edições do BigQuery com slots dão custo estável por período. O on-demand cobra por bytes processados e varia com cada query. Cache de resultados não controla o custo de computação nova.",
                        "options": [
                            {
                                "text": "Edições com capacidade em slots reservados",
                                "isCorrect": true
                            },
                            {
                                "text": "On-demand com cobrança por TB processado",
                                "isCorrect": false
                            },
                            {
                                "text": "On-demand com cache de resultados ativado",
                                "isCorrect": false
                            },
                            {
                                "text": "Edições com cobrança por bytes processados",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Eventos têm campo itens ARRAY<STRUCT<produto STRING, qtd INT64>>; a tabela já é particionada por data. O relatório mensal soma qtd por produto de um cliente. Qual consulta custa menos?",
                        "difficulty": "dificil",
                        "explanation": "UNNEST abre o array itens elemento a elemento e, com filtro de partição e seleção de colunas, varre o mínimo de bytes possível. SELECT * processa todas as colunas da tabela. JOIN com tabela auxiliar exige duplicar dado e tabela nova sem partição nem cluster perde o corte de período.",
                        "options": [
                            {
                                "text": "UNNEST(itens) com filtro de partição e colunas seletivas",
                                "isCorrect": true
                            },
                            {
                                "text": "JOIN com tabela auxiliar de itens por produto e cliente",
                                "isCorrect": false
                            },
                            {
                                "text": "Subconsulta com SELECT * e agregação externa por produto",
                                "isCorrect": false
                            },
                            {
                                "text": "Carga dos itens numa tabela nova sem partição nem cluster",
                                "isCorrect": false
                            }
                        ]
                    }
                ]
            },
            {
                "titulo": "Cloud SQL e Spanner",
                "blocks": [
                    {
                        "type": "text",
                        "value": "# Cloud SQL e Spanner\n\nAté aqui o dado era arquivo e análise. Quando a pergunta vira transação, com INSERT e UPDATE a cada clique do usuário, entram os dois OLTP do Google Cloud: o **Cloud SQL**, o relacional gerenciado do dia a dia, e o **Spanner**, o relacional que escala horizontal com consistência forte. A prova cobra exatamente a fronteira entre os dois."
                    },
                    {
                        "type": "quote",
                        "value": "Cloud SQL é **OLTP gerenciado de escala comum** (MySQL, PostgreSQL, SQL Server). Spanner entra quando o enunciado junta **escala horizontal**, **transações consistentes entre regiões** e **disponibilidade de cinco noves**. BigQuery não é OLTP; não caia nessa."
                    },
                    {
                        "type": "text",
                        "value": "## 1. Cloud SQL: o relacional gerenciado\n\nO **Cloud SQL** entrega instância de **MySQL**, **PostgreSQL** ou **SQL Server** sem você administrar sistema operacional: backup automático, patches, réplicas e alta disponibilidade ficam por conta do serviço. O banco continua sendo o de sempre, com SQL nativo e migração fácil.\n\nA escala é **vertical**: mais memória e CPU numa máquina maior. Pra leitura, **réplicas de leitura** descarregam consultas; a escrita continua numa instância só. É o teto que separa o Cloud SQL do Spanner na prova."
                    },
                    {
                        "type": "code",
                        "value": "```bash\n# Instância PostgreSQL com HA regional (failover entre zonas)\ngcloud sql instances create pedidos-db \\\n  --database-version=POSTGRES_16 \\\n  --tier=db-custom-2-7680 \\\n  --region=southamerica-east1 \\\n  --availability-type=REGIONAL\n\n# Réplica de leitura pra descarregar relatórios\ngcloud sql instances create-replica pedidos-db-replica \\\n  --master-instance-name=pedidos-db \\\n  --region=southamerica-east1\n```"
                    },
                    {
                        "type": "text",
                        "value": "## 2. Alta disponibilidade e réplicas no Cloud SQL\n\nCom disponibilidade **ZONAL**, a instância vive numa zona só. Com **REGIONAL**, o Cloud SQL mantém uma standby em outra zona da mesma região e o failover é automático. O parâmetro descreve zonas dentro de uma região, não regiões distintas.\n\n**Réplicas de leitura** podem ser cross-region: úteis pra servir consulta perto do usuário, mas sempre **assíncronas** (a replicação síncrona no Cloud SQL existe só na standby de HA entre zonas). Assíncrona significa lag, leitura possivelmente desatualizada. Guarde essa palavra pra seção 4."
                    },
                    {
                        "type": "text",
                        "value": "## 3. Spanner: relacional que escala horizontal\n\nO **Spanner** é um banco relacional que escala adicionando **nós** ou processing units: o dado é distribuído automaticamente entre servidores e o SQL continua padrão. Instâncias **regionais** replicam em zonas da mesma região; instâncias **multi-region** mantêm réplicas em várias regiões, na maioria dos configs dentro do mesmo continente (como o nam3, todo nos EUA; os configs nam-eur-asia1 e nam-eur-asia3 usam três continentes), com até 99,999% de disponibilidade.\n\nO que o Spanner vende não é só tamanho: é **consistência externa**, a forma mais forte de consistência transacional."
                    },
                    {
                        "type": "table",
                        "value": "[[\"Aspecto\",\"Cloud SQL\",\"Spanner\"],[\"Motores\",\"MySQL, PostgreSQL, SQL Server\",\"SQL proprietário do Spanner\"],[\"Escala\",\"vertical, máquina maior\",\"horizontal, mais nós\"],[\"Consistência\",\"relacional padrão\",\"externa, entre regiões\"],[\"HA\",\"failover entre zonas da região\",\"réplicas em vários continentes\"],[\"Quando\",\"OLTP comum de aplicação\",\"OLTP global de grande escala\"]]"
                    },
                    {
                        "type": "text",
                        "value": "## 4. Consistência externa: o argumento decisivo\n\nRéplica assíncrona dá leitura velha: um estoque lido na Europa pode já ter mudado nos EUA. O Spanner entrega **transações externamente consistentes**: a leitura mais recente confirmada, em qualquer região, sem lag. É o que resolve oversell em catálogo global e saldo em banco.\n\nNa prova, a frase costuma ser \"a réplica já causou venda de item inexistente\" ou \"transações ACID entre continentes\": a resposta é Spanner multi-region."
                    },
                    {
                        "type": "quote",
                        "value": "A pegadinha clássica oferece Cloud SQL com réplicas cross-region pra um cenário global consistente. Réplica de leitura é assíncrona; não é consistência forte. O Spanner é o único do par que garante transações globais."
                    },
                    {
                        "type": "code",
                        "value": "```bash\n# Instância Spanner regional em São Paulo\ngcloud spanner instances create pedidos-spanner \\\n  --config=regional-southamerica-east1 \\\n  --processing-units=1000 \\\n  --description=\"Pedidos transacional\"\n\n# Banco dentro da instância\ngcloud spanner databases create pedidos --instance=pedidos-spanner\n```"
                    },
                    {
                        "type": "text",
                        "value": "## 5. Quando cada um, na leitura da prova\n\n- \"App comum, MySQL/PostgreSQL, sem administrar servidor\": **Cloud SQL**.\n- \"Escrita estourando a máquina única\": **Spanner**.\n- \"Usuários em vários continentes com transação consistente na hora\": **Spanner multi-region**.\n- \"Relatório pesado derrubando o OLTP\": réplica de leitura ou levar o BI pro BigQuery.\n- \"SQL analítico com JOIN em bilhões de linhas\": BigQuery, que é outra aula."
                    },
                    {
                        "type": "text",
                        "value": "## 6. Resumo da aula\n\n- Cloud SQL: gerenciado nos três motores, escala vertical, HA entre zonas da região.\n- Réplicas de leitura aliviam consulta, mas são assíncronas.\n- Spanner: escala horizontal somando nós, instância regional ou multi-regional.\n- Consistência externa é o diferencial: leitura mais recente em qualquer região, sem lag.\n- OLTP comum é Cloud SQL; OLTP global e consistente é Spanner."
                    }
                ],
                "questions": [
                    {
                        "statement": "Um app interno usa PostgreSQL e o time quer backup, patch e HA sem administrar sistema operacional. Qual serviço escolher?",
                        "difficulty": "facil",
                        "explanation": "Cloud SQL entrega PostgreSQL gerenciado com backup, patch e HA automática, que é o pedido do enunciado. Compute Engine deixaria o sistema operacional com o time. Spanner é superdimensionado e BigQuery não é OLTP.",
                        "options": [
                            {
                                "text": "Cloud SQL",
                                "isCorrect": true
                            },
                            {
                                "text": "Compute Engine",
                                "isCorrect": false
                            },
                            {
                                "text": "Spanner",
                                "isCorrect": false
                            },
                            {
                                "text": "BigQuery",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Qual serviço entrega SQL relacional com escala horizontal e consistência forte entre regiões?",
                        "difficulty": "facil",
                        "explanation": "Spanner é o relacional que escala somando nós e mantém transações externamente consistentes entre regiões. Cloud SQL escala vertical. Bigtable é NoSQL wide-column e Firestore é de documentos.",
                        "options": [
                            {
                                "text": "Spanner",
                                "isCorrect": true
                            },
                            {
                                "text": "Cloud SQL",
                                "isCorrect": false
                            },
                            {
                                "text": "Bigtable",
                                "isCorrect": false
                            },
                            {
                                "text": "Firestore",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Um varejo global mantém o estoque único servido dos EUA, Europa e Ásia; a leitura em réplica já causou venda de item inexistente. O que resolve?",
                        "difficulty": "medio",
                        "explanation": "Oversell por lag de réplica é sintoma de ausência de consistência forte, e Spanner multi-regional entrega transações externamente consistentes nos continentes. Réplicas do Cloud SQL são assíncronas e mantêm o problema. BigQuery não serve transação.",
                        "options": [
                            {
                                "text": "Spanner multi-regional com transações fortes",
                                "isCorrect": true
                            },
                            {
                                "text": "Cloud SQL com réplicas de leitura em cada continente",
                                "isCorrect": false
                            },
                            {
                                "text": "BigQuery com tabelas replicadas e views por região",
                                "isCorrect": false
                            },
                            {
                                "text": "Firestore com documentos replicados por continente",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Como Cloud SQL e Spanner diferem na forma de escalar?",
                        "difficulty": "medio",
                        "explanation": "Cloud SQL escala trocando por uma máquina maior e alivia leitura com réplicas; Spanner distribui a carga somando nós horizontalmente. Dizer que os dois escalam horizontalmente ignora o modelo vertical do Cloud SQL.",
                        "options": [
                            {
                                "text": "Cloud SQL sobe verticalmente; Spanner soma nós",
                                "isCorrect": true
                            },
                            {
                                "text": "Cloud SQL soma nós horizontalmente; Spanner sobe de máquina",
                                "isCorrect": false
                            },
                            {
                                "text": "Os dois escalam apenas com mais réplicas de leitura",
                                "isCorrect": false
                            },
                            {
                                "text": "Os dois escalam horizontalmente sem limite prático",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Uma fintech processa transferências nos três continentes com ACID e consistência imediata, sem janela de indisponibilidade aceitável. O que a prova aponta?",
                        "difficulty": "dificil",
                        "explanation": "Transações ACID com consistência imediata entre continentes e disponibilidade de cinco noves é a definição de Spanner em config multi-regional. Cloud SQL regional falha no requisito geográfico, BigQuery não é transacional e Firestore não entrega SQL relacional global.",
                        "options": [
                            {
                                "text": "Spanner em config multi-regional",
                                "isCorrect": true
                            },
                            {
                                "text": "Cloud SQL regional com failover",
                                "isCorrect": false
                            },
                            {
                                "text": "BigQuery com cargas por região",
                                "isCorrect": false
                            },
                            {
                                "text": "Firestore com transações globais",
                                "isCorrect": false
                            }
                        ]
                    }
                ]
            },
            {
                "titulo": "Firestore e Bigtable",
                "blocks": [
                    {
                        "type": "text",
                        "value": "# Firestore e Bigtable\n\nOs dois NoSQL que a prova cobra lado a lado, e confundi-los derruba candidato. O **Firestore** guarda documentos pra aplicação, com sincronização em tempo real. O **Bigtable** guarda bilhões de células wide-column com latência de milissegundos. O caso de uso decide, e ele vem escrito no enunciado."
                    },
                    {
                        "type": "quote",
                        "value": "**Firestore**: documentos, aplicação mobile/web, atualização em tempo real, serverless. **Bigtable**: wide-column, telemetria e séries temporais, milhões de escritas por segundo. Se o enunciado citar sensor ou painel operacional, é Bigtable."
                    },
                    {
                        "type": "text",
                        "value": "## 1. Firestore: documentos e coleções\n\nNo **Firestore** (Native mode), o dado vive em **documentos** reunidos em **coleções**; um documento pode ter **subcoleções** dentro de si. O schema é flexível: cada documento traz seus campos, e um campo pode ser um mapa aninhado. As consultas usam índices que o serviço cria pra você.\n\nExiste também o **Datastore mode**, herdeiro do antigo Datastore, voltado a backend de servidor. Quando a prova fala de app mobile, é Native mode."
                    },
                    {
                        "type": "text",
                        "value": "## 2. O que faz o Firestore brilhar: mobile e realtime\n\nO Firestore é serverless de ponta a ponta: sem instância, sem tamanho pra escolher. Os SDKs de mobile e web mantêm o dado **em cache offline** e sincronizam quando a rede volta, e os **listeners** empurram mudanças pra tela em tempo real, sem polling.\n\nÉ o perfil do carrinho de compras, do perfil do usuário, do chat. O que ele não é: motor de agregação pesada ou de scan gigante; isso mora no warehouse."
                    },
                    {
                        "type": "code",
                        "value": "```json\n{\n  \"uid\": \"cli-77\",\n  \"nome\": \"Ana\",\n  \"endereco\": { \"cidade\": \"Sao Paulo\", \"uf\": \"SP\" },\n  \"preferencias\": { \"tema\": \"escuro\", \"notificar\": true }\n}\n```"
                    },
                    {
                        "type": "text",
                        "value": "## 3. Bigtable: wide-column na escala do Google\n\nO **Bigtable** é um mapa esparso: linhas ordenadas pela **row key**, com **famílias de colunas** e número aberto de colunas e versões por célula. Ele soma **petabytes** e milhões de operações por segundo com **latência de milissegundos de um dígito**, e também fala a API do HBase.\n\nO acesso é por chave e faixa de chave: ler a janela de tempo de um sensor, o histórico de um dispositivo. Não há JOIN nem SQL ad hoc: analytics exploratório fica pro BigQuery."
                    },
                    {
                        "type": "text",
                        "value": "## 4. A row key decide o desenho\n\nComo a leitura é por faixa de chave, a **row key** carrega a modelagem: `sensor#timestamp` agrupa a série de cada sensor em ordem de tempo; o inverso agrupa o mesmo instante de todos os sensores. Chave monotônica, como timestamp puro, cria hotspot com tudo caindo no mesmo servidor.\n\nEscolher a chave é a decisão de modelagem que a prova menciona de longe: o que importa aqui é que o Bigtable lê por chave e faixa, não por consulta declarativa."
                    },
                    {
                        "type": "table",
                        "value": "[[\"Aspecto\",\"Firestore\",\"Bigtable\"],[\"Modelo\",\"documentos em coleções\",\"wide-column com row key\"],[\"Latência\",\"baixa pra aplicação\",\"milissegundos em escala alta\"],[\"Realtime\",\"listeners e sync offline\",\"não é o papel dele\"],[\"Casos\",\"perfil, carrinho, chat\",\"IoT, telemetria, série temporal\"],[\"Operação\",\"serverless total\",\"instância com clusters\"]]"
                    },
                    {
                        "type": "quote",
                        "value": "Série temporal no Bigtable e BI no BigQuery não disputam: o Bigtable serve o operacional em milissegundos e exporta pro warehouse. Cada um responde uma pergunta diferente."
                    },
                    {
                        "type": "code",
                        "value": "```bash\n# Instância de desenvolvimento pra telemetria\ngcloud bigtable instances create telemetria \\\n  --cluster=telemetria-c1 \\\n  --cluster-zone=southamerica-east1-b \\\n  --display-name=\"Telemetria IoT\"\n```"
                    },
                    {
                        "type": "text",
                        "value": "## 5. Resumo da aula\n\n- Firestore: documentos flexíveis em coleções, SDK mobile com offline e listeners realtime.\n- Firestore Native mode pra app; Datastore mode pra backend legado.\n- Bigtable: wide-column, row key ordenada, latência de milissegundos em escala de petabytes.\n- Bigtable lê por chave e faixa; JOIN e SQL ad hoc não existem nele.\n- Telemetria e série temporal são Bigtable; estado de aplicação é Firestore."
                    }
                ],
                "questions": [
                    {
                        "statement": "Um app mobile precisa funcionar offline, sincronizar quando a rede volta e atualizar a tela em tempo real. Qual serviço guarda esse estado?",
                        "difficulty": "facil",
                        "explanation": "Firestore mantém cache offline no dispositivo, sincroniza ao reconectar e empurra mudanças pra tela com listeners. Os outros serviços não têm sync offline nativo nem SDK mobile com realtime.",
                        "options": [
                            {
                                "text": "Firestore",
                                "isCorrect": true
                            },
                            {
                                "text": "Bigtable",
                                "isCorrect": false
                            },
                            {
                                "text": "Cloud SQL",
                                "isCorrect": false
                            },
                            {
                                "text": "BigQuery",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Sensores de fábrica escrevem milhões de leituras por segundo; a leitura é a janela de tempo de cada sensor, com latência de milissegundos. Qual serviço?",
                        "difficulty": "facil",
                        "explanation": "Milhões de escritas por segundo com leitura por faixa de chave é o caso clássico do Bigtable wide-column. Firestore não tem esse throughput, BigQuery é analítico e Cloud SQL não escala pra esse volume de escrita.",
                        "options": [
                            {
                                "text": "Bigtable",
                                "isCorrect": true
                            },
                            {
                                "text": "Firestore",
                                "isCorrect": false
                            },
                            {
                                "text": "BigQuery",
                                "isCorrect": false
                            },
                            {
                                "text": "Cloud SQL",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Como o Bigtable organiza o dado armazenado?",
                        "difficulty": "medio",
                        "explanation": "Bigtable é um mapa esparso: linhas ordenadas pela row key e famílias de colunas largas. Documentos aninhados em coleções é Firestore, JOIN e chave estrangeira são relacionais, e Parquet no bucket é arquivo no lake.",
                        "options": [
                            {
                                "text": "Linhas ordenadas por row key com famílias de colunas",
                                "isCorrect": true
                            },
                            {
                                "text": "Documentos aninhados em coleções com índice automático",
                                "isCorrect": false
                            },
                            {
                                "text": "Tabelas relacionais com JOIN e chaves estrangeiras",
                                "isCorrect": false
                            },
                            {
                                "text": "Arquivos Parquet particionados por data no bucket",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "No Firestore Native mode, como o dado se organiza?",
                        "difficulty": "medio",
                        "explanation": "No Native mode o dado são documentos de campos flexíveis reunidos em coleções, com subcoleções possíveis. Linha larga com row key é Bigtable, esquema rígido é relacional e blocos de bytes são objetos de bucket.",
                        "options": [
                            {
                                "text": "Documentos de campos flexíveis dentro de coleções",
                                "isCorrect": true
                            },
                            {
                                "text": "Linhas largas ordenadas por uma row key única",
                                "isCorrect": false
                            },
                            {
                                "text": "Tabelas com esquema rígido e colunas tipadas",
                                "isCorrect": false
                            },
                            {
                                "text": "Blocos de bytes nomeados numa hierarquia de pastas",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Um jogo mobile guarda perfil, inventário e progresso consultados pelo app em tempo real; o time de BI precisa do relatório mensal agregado. Qual desenho?",
                        "difficulty": "dificil",
                        "explanation": "A divisão correta separa operação e análise: Firestore serve o app com sync e realtime e o dado exportado alimenta o BigQuery no mensal. Firestore sozinho não agrega bem histórico. Bigtable não atende perfil mobile e Cloud SQL não entrega offline nem realtime.",
                        "options": [
                            {
                                "text": "Firestore pro app e export pro BigQuery pro BI",
                                "isCorrect": true
                            },
                            {
                                "text": "Bigtable pra tudo, com export mensal manual",
                                "isCorrect": false
                            },
                            {
                                "text": "Firestore sozinho, com agregações na leitura",
                                "isCorrect": false
                            },
                            {
                                "text": "Cloud SQL pro app e BigQuery com query federada",
                                "isCorrect": false
                            }
                        ]
                    }
                ]
            },
            {
                "titulo": "O mapa de decisão de armazenamento",
                "blocks": [
                    {
                        "type": "text",
                        "value": "# O mapa de decisão de armazenamento\n\nHora de amarrar o módulo. O guia da Associate Data Practitioner cobra literalmente escolher a solução de armazenamento adequada, incluindo a localização (regional, dual-regional, multi-regional, zonal). Esta aula resume as quatro anteriores numa tabela e num roteiro de leitura de enunciado."
                    },
                    {
                        "type": "quote",
                        "value": "Pergunte o que o dado **faz**, não o tamanho dele: transacional, analítico, arquivo, documento ou wide-column. O workload escolhe o serviço; escala e localização só refinam."
                    },
                    {
                        "type": "text",
                        "value": "## 1. O mapa em uma tabela\n\nCinco perguntas cobrem quase todo enunciado. A primeira separa dado bruto de arquivo de dado consultável. A segunda separa transacional de analítico. As últimas refinam por modelo e escala de acesso."
                    },
                    {
                        "type": "table",
                        "value": "[[\"Caso de uso\",\"Sinal no enunciado\",\"Serviço\"],[\"OLTP relacional de app\",\"PostgreSQL, MySQL, SQL Server\",\"Cloud SQL\"],[\"OLTP global consistente\",\"transações entre continentes\",\"Spanner\"],[\"Documentos pra aplicação\",\"mobile, sync offline, realtime\",\"Firestore\"],[\"Wide-column em escala\",\"IoT, telemetria, série temporal\",\"Bigtable\"],[\"Warehouse analítico\",\"BI, SQL, dashboards\",\"BigQuery\"],[\"Data lake de arquivos\",\"imagens, PDF, Parquet bruto\",\"Cloud Storage\"]]"
                    },
                    {
                        "type": "text",
                        "value": "## 2. Percorrendo o mapa em cenários\n\n- **BI de varejo**: 8 anos de vendas alimentando dashboards com SQL. Analítico: BigQuery, com partição por data.\n- **App mobile**: perfil, preferências e sync offline. Documento de aplicação: Firestore.\n- **Telemetria de fábrica**: milhões de leituras por segundo num painel operacional em milissegundos. Wide-column: Bigtable.\n- **Contratos digitalizados**: arquivos que esperarão extração futura. Data lake: Cloud Storage.\n- **Pedidos global**: um sistema transacional servindo três continentes. OLTP global: Spanner.\n\nRepare que o volume quase nunca decide sozinho: bilhões de linhas pra BI são BigQuery e milhões de escritas por segundo são Bigtable. O padrão de acesso manda."
                    },
                    {
                        "type": "text",
                        "value": "## 3. Combinações que a prova ama\n\nOs serviços não competem: eles se encadeiam.\n\n- **Cloud Storage + BigQuery**: o lake guarda Parquet barato e a external table ou a carga alimenta o warehouse. É o desenho canônico de lakehouse.\n- **Cloud SQL + BigQuery**: o OLTP segue no Cloud SQL e o BI consulta o warehouse, sem sacrificar o transacional.\n- **Bigtable + BigQuery**: telemetria quente no operacional e exportação pro analítico.\n- **Firestore + BigQuery**: o dado do app exportado pro warehouse pra relatório.\n\nQuando o cenário tem dois requisitos de natureza diferente, operação e análise, a resposta costuma ser dois serviços encadeados, não um só sacrificando um lado."
                    },
                    {
                        "type": "text",
                        "value": "## 4. Localização e disponibilidade no mapa\n\nA segunda dimensão do mapa é onde o dado vive: **regional**, **dual-regional**, **multi-regional** e **zonal**, termos que o guia do exame cobra.\n\n- Usuários concentrados e latência mínima: bucket regional, dataset regional, instância regional.\n- Sobrevivência à perda de uma região: bucket multi-regional ou Spanner multi-region; no Firestore, escolher uma localidade multi-regional (como nam5) na criação do banco cobre isso.\n- Zonal é o nível de disco e VM; bucket zonal não existe.\n\nNa prova, \"menor latência pra usuários do Brasil\" escolhe southamerica-east1; \"continuar no ar mesmo perdendo uma região\" escolhe multi-regional."
                    },
                    {
                        "type": "quote",
                        "value": "Pergunta capciosa de escala: \"milhões de escritas por segundo\" empurra pra Bigtable e \"bilhões de linhas em SQL\" empurra pra BigQuery. Quem decide por tamanho cai na pegadinha; decida pelo padrão de acesso."
                    },
                    {
                        "type": "text",
                        "value": "## 5. Como resolver a questão em 30 segundos\n\n1. É arquivo bruto (imagem, PDF, áudio, Parquet parado)? **Cloud Storage**.\n2. É transacional? App comum com banco conhecido: **Cloud SQL**. Global e consistente: **Spanner**.\n3. É analítico, com SQL e BI? **BigQuery**.\n4. É dado de aplicação, mobile, realtime, offline? **Firestore**.\n5. É telemetria, série temporal, leitura por chave em escala brutal? **Bigtable**.\n\nSó depois disso vêm localização, classe de armazenamento e classe de custo. Workload primeiro, geografia depois."
                    },
                    {
                        "type": "text",
                        "value": "## 6. Resumo do módulo\n\n- Cloud Storage: arquivo de qualquer tipo; classe pelo padrão de acesso e localização entre latência e HA.\n- BigQuery: warehouse serverless; tabela nativa contra external, on-demand contra slots, partição e clustering cortando bytes.\n- Cloud SQL: OLTP gerenciado de escala vertical; Spanner: OLTP horizontal com consistência externa.\n- Firestore: documentos e realtime pro app; Bigtable: wide-column de latência baixa em escala.\n- O mapa: o workload escolhe o serviço; localização e escala refinam a resposta."
                    }
                ],
                "questions": [
                    {
                        "statement": "Dashboards de BI consultam 8 anos de vendas, bilhões de linhas, com SQL e JOINs. Qual serviço guarda esse dado?",
                        "difficulty": "facil",
                        "explanation": "BI com SQL sobre bilhões de linhas é o papel do warehouse, BigQuery. Cloud SQL não é analítico nessa escala e Bigtable e Firestore não oferecem SQL analítico.",
                        "options": [
                            {
                                "text": "BigQuery",
                                "isCorrect": true
                            },
                            {
                                "text": "Cloud SQL",
                                "isCorrect": false
                            },
                            {
                                "text": "Bigtable",
                                "isCorrect": false
                            },
                            {
                                "text": "Firestore",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Uma empresa recebe PDFs de contratos digitalizados que alimentarão extração futura. Qual serviço guarda esses arquivos hoje?",
                        "difficulty": "facil",
                        "explanation": "Arquivo bruto esperando processamento mora no Cloud Storage, que aceita qualquer binário com custo baixo. Coluna BYTEA em banco ou BYTES no BigQuery inflaciona custo e complica o pipeline; Firestore não é pra binário grande.",
                        "options": [
                            {
                                "text": "Cloud Storage",
                                "isCorrect": true
                            },
                            {
                                "text": "Cloud SQL com coluna BYTEA",
                                "isCorrect": false
                            },
                            {
                                "text": "BigQuery com coluna BYTES",
                                "isCorrect": false
                            },
                            {
                                "text": "Firestore com dados binários",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Um sistema transacional único serve América, Europa e Ásia, com transações ACID consistentes no momento da confirmação. Qual serviço?",
                        "difficulty": "medio",
                        "explanation": "OLTP com transações consistentes entre continentes é Spanner multi-regional, com consistência externa. Réplicas do Cloud SQL são assíncronas e mantêm leitura atrasada; BigQuery não é transacional e Firestore não entrega SQL relacional global.",
                        "options": [
                            {
                                "text": "Spanner com instância multi-regional",
                                "isCorrect": true
                            },
                            {
                                "text": "Cloud SQL com réplicas de leitura em cada continente",
                                "isCorrect": false
                            },
                            {
                                "text": "BigQuery com tabelas particionadas por região",
                                "isCorrect": false
                            },
                            {
                                "text": "Firestore com banco replicado em cada continente",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "O app mobile mostra perfil e preferências do usuário que mudam em tempo real na tela, com schema que evolui rápido. Onde guardar esse dado?",
                        "difficulty": "medio",
                        "explanation": "Estado por usuário com atualização em tempo real e schema flexível é documento de aplicação: Firestore. Bigtable atende telemetria, e Cloud SQL e BigQuery não cobrem o requisito mobile com offline e realtime.",
                        "options": [
                            {
                                "text": "Firestore com documentos por usuário",
                                "isCorrect": true
                            },
                            {
                                "text": "Bigtable com row key por sessão do usuário",
                                "isCorrect": false
                            },
                            {
                                "text": "Cloud SQL com tabela de perfis normalizada",
                                "isCorrect": false
                            },
                            {
                                "text": "BigQuery com tabela de perfis desnormalizada",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Uma plataforma de IoT mantém telemetria lida por painel operacional em milissegundos e relatório trimestral agregado no BI. Qual par de serviços?",
                        "difficulty": "dificil",
                        "explanation": "O painel operacional pede Bigtable, com leitura por faixa de chave em milissegundos, e o relatório trimestral pede BigQuery, o warehouse das agregações. Um serviço só degrada um dos lados, e Cloud SQL não sustenta milhões de escritas por segundo.",
                        "options": [
                            {
                                "text": "Bigtable pra telemetria e BigQuery pro BI",
                                "isCorrect": true
                            },
                            {
                                "text": "BigQuery sozinho pra telemetria e pro BI",
                                "isCorrect": false
                            },
                            {
                                "text": "Bigtable sozinho com SQL pro BI",
                                "isCorrect": false
                            },
                            {
                                "text": "Cloud SQL pra telemetria e BigQuery pro BI",
                                "isCorrect": false
                            }
                        ]
                    }
                ]
            }
        ]
    },
    {
        "titulo": "Módulo 3 - Ingestão e transferência",
        "aulas": [
            {
                "titulo": "Storage Transfer Service e Transfer Appliance",
                "blocks": [
                    {
                        "type": "text",
                        "value": "# Storage Transfer Service e Transfer Appliance\n\nA primeira pergunta de qualquer pipeline é como o dado chega ao Google Cloud. Esta aula cobre o par de serviços pensado pra levar volume ao Cloud Storage: a transferência online e agendada do **Storage Transfer Service** e a via física do **Transfer Appliance** quando a rede não acompanha o prazo."
                    },
                    {
                        "type": "quote",
                        "value": "A prova cobra a escolha pela **origem e pelo volume**: bucket, S3 ou lista de HTTP com job agendado é Storage Transfer Service; volume que a rede não leva no prazo é Transfer Appliance. Decore esse par."
                    },
                    {
                        "type": "text",
                        "value": "## 1. Storage Transfer Service\n\nÉ o serviço gerenciado que copia objetos de uma origem pra um bucket do Cloud Storage, sem infraestrutura e sem código. As origens nativas que a prova cita: **outro bucket do Cloud Storage** (mesma conta ou outra), o **S3 da AWS** com credenciais de leitura e uma **lista de URLs HTTP(S)** publicada pela origem.\n\nO job roda em dois modos: **pontual** (one-time, uma única execução) e **recorrente** (agenda repetida, como todo dia às 03:00). Numa migração de nuvem, o job recorrente vai sincronizando a origem até o corte final."
                    },
                    {
                        "type": "table",
                        "value": "[[\"Origem\",\"Autenticação típica\",\"Modo comum\"],[\"Bucket do Cloud Storage\",\"IAM da conta de origem\",\"pontual ou recorrente\"],[\"S3 da AWS\",\"chave de acesso da conta AWS\",\"job recorrente sincronizado\"],[\"Lista de URLs HTTP(S)\",\"origem pública ou cabeçalhos\",\"carga pontual\"]]"
                    },
                    {
                        "type": "text",
                        "value": "## 2. Agendamento e sincronização incremental\n\nNas execuções seguintes o job não recopia tudo: ele compara origem e destino e transfere só o que é **novo ou modificado** desde a última rodada. Dá pra configurar se sobrescreve objetos alterados e se **deleta no destino** o que deixou de existir na origem, o comportamento de espelho.\n\nCada execução produz um relatório do que copiou e do que falhou, que vira a base pra monitorar a transferência."
                    },
                    {
                        "type": "code",
                        "value": "```bash\n# Job diário copiando de um bucket S3, com sincronização incremental\ngcloud transfer jobs create s3://origem-aws gs://meu-lake \\\n  --source-creds-file=./credenciais-aws.json \\\n  --schedule-repeats-every=1d\n\n# Acompanhar as execuções do job\ngcloud transfer operations list\n```"
                    },
                    {
                        "type": "text",
                        "value": "## 3. Transfer Appliance: quando a rede não dá conta\n\nQuando o volume é grande demais pro link, transferir pela rede vira o gargalo do projeto. O **Transfer Appliance** inverte o problema: o Google envia um equipamento de armazenamento, você copia os dados pela **rede local** do data center (que é rápida), devolve o aparelho e os dados aparecem no seu bucket do Cloud Storage.\n\nÉ a via física: o tráfego não disputa o link de internet. A prova aciona esse serviço com gatilhos como petabytes, link compartilhado com a produção e prazo curto."
                    },
                    {
                        "type": "quote",
                        "value": "Pegadinha clássica: o appliance não é pra \"muitos arquivos\", é pra **volume que a banda disponível não leva no prazo**. Se a conta da rede fecha com folga, a resposta é Storage Transfer Service, mesmo com dezenas de terabytes."
                    },
                    {
                        "type": "text",
                        "value": "## 4. O mapa de decisão da aula\n\n- Outro bucket, S3 ou lista HTTP, pontual ou agendado: **Storage Transfer Service**.\n- Volume físico com link curto pro prazo: **Transfer Appliance**.\n- Banco transacional (MySQL, PostgreSQL): **Database Migration Service**, aula 3.\n- Relatórios de SaaS direto no BigQuery: **BigQuery Data Transfer Service**, aula 2.\n\nLeia o enunciado procurando a origem primeiro e o volume depois; a ferramenta sai dessa tabela."
                    },
                    {
                        "type": "text",
                        "value": "## 5. Resumo da aula\n\n- Storage Transfer Service: cópia gerenciada de bucket, S3 e lista HTTP, pontual ou recorrente.\n- Job recorrente sincroniza de forma incremental, só o novo e o modificado.\n- Transfer Appliance: equipamento físico quando a rede não transfere o volume no prazo.\n- Origem define o serviço: arquivo é transferência, banco é DMS, SaaS é Data Transfer."
                    }
                ],
                "questions": [
                    {
                        "statement": "O time precisa copiar 5 TB de objetos de um bucket S3 da AWS para um bucket do Cloud Storage, de forma recorrente e sem escrever código. Qual serviço atende?",
                        "difficulty": "facil",
                        "explanation": "O Storage Transfer Service copia de S3 para um bucket com job pontual ou recorrente, sem código. Transfer Appliance é via física para volume que a rede não leva; Database Migration Service é para banco; BigQuery Data Transfer Service carrega SaaS no warehouse.",
                        "options": [
                            {
                                "text": "Transfer Appliance",
                                "isCorrect": false
                            },
                            {
                                "text": "Storage Transfer Service",
                                "isCorrect": true
                            },
                            {
                                "text": "Database Migration Service",
                                "isCorrect": false
                            },
                            {
                                "text": "BigQuery Data Transfer Service",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Em qual cenário o Transfer Appliance é a escolha correta?",
                        "difficulty": "facil",
                        "explanation": "O appliance existe para volume que a banda disponível não transferiria no prazo: a cópia acontece pela rede local e o equipamento volta ao Google. Cópia diária de S3 é job do Storage Transfer Service; banco é caso do DMS; Google Ads é do BigQuery Data Transfer Service.",
                        "options": [
                            {
                                "text": "Petabytes com link que inviabiliza a cópia pela rede",
                                "isCorrect": true
                            },
                            {
                                "text": "Cópia diária incremental de um bucket S3 para o lake",
                                "isCorrect": false
                            },
                            {
                                "text": "Migração contínua de um banco MySQL on-premises",
                                "isCorrect": false
                            },
                            {
                                "text": "Cargas agendadas do Google Ads no BigQuery",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "O que um job recorrente do Storage Transfer Service faz nas execuções seguintes?",
                        "difficulty": "medio",
                        "explanation": "As execuções seguintes comparam origem e destino e transferem apenas objetos novos ou modificados, sem recopiar tudo. Não há script de delta para manter, e a região dos buckets não bloqueia o job.",
                        "options": [
                            {
                                "text": "Copia só objetos novos ou alterados desde a última execução",
                                "isCorrect": true
                            },
                            {
                                "text": "Recopia todos os objetos do bucket de origem a cada rodada",
                                "isCorrect": false
                            },
                            {
                                "text": "Exige um script próprio pra calcular o delta a copiar",
                                "isCorrect": false
                            },
                            {
                                "text": "Funciona apenas entre buckets da mesma região",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Qual origem NÃO é suportada nativamente pelo Storage Transfer Service?",
                        "difficulty": "medio",
                        "explanation": "As origens nativas incluem outro bucket do Cloud Storage, o S3 da AWS, o Azure Blob Storage e uma lista de URLs HTTP(S). Banco on-premises não é origem de transferência de objetos: esse cenário pertence ao Database Migration Service.",
                        "options": [
                            {
                                "text": "Um bucket S3 da AWS",
                                "isCorrect": false
                            },
                            {
                                "text": "Outro bucket do Cloud Storage",
                                "isCorrect": false
                            },
                            {
                                "text": "Uma lista de URLs HTTP(S)",
                                "isCorrect": false
                            },
                            {
                                "text": "Um banco Oracle on-premises",
                                "isCorrect": true
                            }
                        ]
                    },
                    {
                        "statement": "Cenário: 1 PB de imagens num data center próprio, link de 500 Mbps compartilhado com a produção e prazo de 6 semanas pra deixar o dado num bucket. Qual caminho a prova espera?",
                        "difficulty": "dificil",
                        "explanation": "Por um link de 500 Mbps compartilhado, 1 PB levaria muitos meses; o appliance tira a cópia do link de internet e entrega o dado no bucket. Storage Transfer Service sobre HTTP e gcloud storage cp dependem justamente da rede que é o gargalo, e o DMS é serviço de banco.",
                        "options": [
                            {
                                "text": "Transfer Appliance com envio físico do equipamento",
                                "isCorrect": true
                            },
                            {
                                "text": "Storage Transfer Service sobre lista de URLs da origem",
                                "isCorrect": false
                            },
                            {
                                "text": "gcloud storage cp retomando a cópia toda semana",
                                "isCorrect": false
                            },
                            {
                                "text": "Database Migration Service com job contínuo",
                                "isCorrect": false
                            }
                        ]
                    }
                ]
            },
            {
                "titulo": "BigQuery Data Transfer Service",
                "blocks": [
                    {
                        "type": "text",
                        "value": "# BigQuery Data Transfer Service\n\nCom o lake no lugar, a próxima fonte é a mais burocrática: os relatórios dos SaaS que o negócio usa todo dia. O **BigQuery Data Transfer Service** automatiza essas cargas no warehouse com agendamento, sem uma linha de código."
                    },
                    {
                        "type": "quote",
                        "value": "A prova cobra o trio: **cargas agendadas de SaaS** (Google Ads, YouTube), **sem código**, direto num dataset do BigQuery. E lembra: ele copia o dado pronto, não transforma nada no caminho."
                    },
                    {
                        "type": "text",
                        "value": "## 1. O que o serviço faz\n\nVocê cria uma **transfer configuration** por fonte: escolhe o tipo, aponta o dataset de destino e define a agenda. Daí em diante o serviço executa a carga sozinho nas datas marcadas, com as credenciais autorizadas uma única vez.\n\nÉ a resposta padrão quando o enunciado diz \"carregar automaticamente sem escrever código\" e a origem é um produto Google ou parceiro suportado."
                    },
                    {
                        "type": "text",
                        "value": "## 2. Fontes suportadas\n\nAs fontes que a prova cita: **Google Ads** (campanhas, cliques, custos) e **YouTube** (canais e proprietários de conteúdo), além de outras suportadas como **Amazon S3** e **Teradata**. A mesma família também roda as **scheduled queries**, SQL recorrente dentro do próprio BigQuery, que a aula 6 aprofunda.\n\nO dataset de destino precisa estar numa localidade compatível com a fonte escolhida; a criação da transferência valida isso."
                    },
                    {
                        "type": "table",
                        "value": "[[\"Fonte\",\"O que carrega\",\"Papel típico\"],[\"Google Ads\",\"campanhas, cliques, custos\",\"dashboard de mídia\"],[\"YouTube\",\"canais e conteúdo\",\"análise de audiência\"],[\"Amazon S3\",\"objetos de outra nuvem\",\"carga recorrente agendada\"],[\"Scheduled queries\",\"resultado de SQL no BigQuery\",\"ELT agendado\"]]"
                    },
                    {
                        "type": "text",
                        "value": "## 3. Agendamento e backfill\n\nAs execuções seguem a agenda da configuração, tipicamente diária. Quando uma carga atrasa ou a origem corrige o relatório depois, o **backfill** repõe um período histórico: você pede os dias de novo e o serviço recarrega aquele intervalo, sem recriar a transferência.\n\nEssa dupla, agenda automática mais reposição de histórico, é o que separa o serviço de um script de carga."
                    },
                    {
                        "type": "code",
                        "value": "```bash\n# Transferência do Google Ads para o dataset midia\nbq mk --transfer_config \\\n  --project_id=dados-prod \\\n  --data_source=google_ads \\\n  --target_dataset=midia \\\n  --display_name='Campanhas Google Ads' \\\n  --params='{\"customer_id\": \"1234567890\"}'\n```"
                    },
                    {
                        "type": "text",
                        "value": "## 4. O que ele não é\n\nO serviço move dado **pronto**: schema e conteúdo chegam como a fonte entrega. Se o cenário pede juntar, limpar ou enriquecer durante a carga, a resposta muda de aula: pipeline com **Dataflow** ou **Cloud Data Fusion**. E se a origem é um banco transacional, é o **Database Migration Service**.\n\nGuarde a divisão: transferir é copiar com agenda; transformar no caminho é pipeline."
                    },
                    {
                        "type": "text",
                        "value": "## 5. Resumo da aula\n\n- Cargas agendadas de SaaS (Google Ads, YouTube) sem código, direto no dataset.\n- Outras fontes suportadas incluem Amazon S3 e Teradata; scheduled queries são da família.\n- Backfill repõe períodos históricos sem recriar a configuração.\n- Ele não transforma no caminho: transformação é pipeline (aula 4)."
                    }
                ],
                "questions": [
                    {
                        "statement": "O time de mídia quer os relatórios de campanha do Google Ads no BigQuery, atualizados automaticamente, sem escrever código. Qual serviço?",
                        "difficulty": "facil",
                        "explanation": "O BigQuery Data Transfer Service faz cargas agendadas de fontes como Google Ads direto num dataset, sem código. Storage Transfer Service copia objetos entre storages; Data Fusion é pipeline visual; DMS é banco transacional.",
                        "options": [
                            {
                                "text": "BigQuery Data Transfer Service",
                                "isCorrect": true
                            },
                            {
                                "text": "Storage Transfer Service",
                                "isCorrect": false
                            },
                            {
                                "text": "Cloud Data Fusion",
                                "isCorrect": false
                            },
                            {
                                "text": "Database Migration Service",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Qual fonte é atendida nativamente pelo BigQuery Data Transfer Service?",
                        "difficulty": "facil",
                        "explanation": "Google Ads é uma das fontes nativas do serviço, junto de YouTube e outras suportadas. Dump de Oracle, logs de firewall de VPC e métricas de Compute Engine não são fontes desse serviço.",
                        "options": [
                            {
                                "text": "Relatórios de campanha do Google Ads",
                                "isCorrect": true
                            },
                            {
                                "text": "Dump de um banco Oracle on-premises",
                                "isCorrect": false
                            },
                            {
                                "text": "Logs de firewall de uma VPC",
                                "isCorrect": false
                            },
                            {
                                "text": "Métricas de CPU do Compute Engine",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "O que o BigQuery Data Transfer Service NÃO faz?",
                        "difficulty": "medio",
                        "explanation": "O serviço copia o dado pronto, com o schema como a fonte entrega; transformação no caminho é papel de Dataflow ou Data Fusion. Agendar execuções, carregar YouTube e repor períodos com backfill ele faz.",
                        "options": [
                            {
                                "text": "Transforma o dado durante a carga",
                                "isCorrect": true
                            },
                            {
                                "text": "Executa cargas em horário agendado",
                                "isCorrect": false
                            },
                            {
                                "text": "Carrega relatórios do YouTube",
                                "isCorrect": false
                            },
                            {
                                "text": "Reprocessa períodos com backfill",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "De qual serviço do BigQuery as scheduled queries fazem parte?",
                        "difficulty": "medio",
                        "explanation": "Scheduled queries são um tipo de configuração do BigQuery Data Transfer Service: SQL rodando de forma recorrente dentro do warehouse. Os outros três serviços não executam SQL do BigQuery em agenda.",
                        "options": [
                            {
                                "text": "BigQuery Data Transfer Service",
                                "isCorrect": true
                            },
                            {
                                "text": "Storage Transfer Service",
                                "isCorrect": false
                            },
                            {
                                "text": "Database Migration Service",
                                "isCorrect": false
                            },
                            {
                                "text": "Cloud Data Fusion",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Cenário: dados do Google Ads e do YouTube precisam chegar ao BigQuery todo dia sem código, e os últimos 30 dias devem ser repostos quando o painel atrasa. Qual desenho?",
                        "difficulty": "dificil",
                        "explanation": "O desenho é BigQuery Data Transfer Service nas duas fontes, com agendamento diário e backfill dos 30 dias quando atrasa. Dataflow exigiria código contra as APIs; cp no cron e queries manuais escalam mal e não são a resposta da prova.",
                        "options": [
                            {
                                "text": "Data Transfer Service com backfill dos períodos",
                                "isCorrect": true
                            },
                            {
                                "text": "Dataflow com job de streaming lendo as APIs do Ads",
                                "isCorrect": false
                            },
                            {
                                "text": "gcloud storage cp agendado num cron de VM",
                                "isCorrect": false
                            },
                            {
                                "text": "Consultas manuais com bq query a cada manhã",
                                "isCorrect": false
                            }
                        ]
                    }
                ]
            },
            {
                "titulo": "Database Migration Service",
                "blocks": [
                    {
                        "type": "text",
                        "value": "# Database Migration Service\n\nAté aqui o dado era arquivo e objeto. Quando a origem é um **banco transacional** que não pode parar, copiar arquivo não basta: é preciso levar schema, dados e as mudanças contínuas. O **Database Migration Service** (DMS) existe pra isso."
                    },
                    {
                        "type": "quote",
                        "value": "A prova cobra: migração **homogênea** de MySQL e PostgreSQL com **mínimo downtime**, destino **Cloud SQL ou AlloyDB**, e Oracle por um caminho com agentes. Se a origem é arquivo ou SaaS, não é esse serviço."
                    },
                    {
                        "type": "text",
                        "value": "## 1. Por que dump e restore não bastam\n\nO caminho manual, exportar um dump e importar no destino, exige que a aplicação pare de gravar durante toda a cópia. Num banco grande ou ocupado, essa janela de manutenção é inviável.\n\nO DMS troca a janela grande por uma pequena: replica primeiro a carga inicial e depois as mudanças contínuas, até o momento do corte."
                    },
                    {
                        "type": "text",
                        "value": "## 2. Como funciona\n\nVocê cria um **migration job** ligando um perfil de conexão de origem (on-premises ou outra nuvem) a um destino **Cloud SQL** (MySQL ou PostgreSQL) ou **AlloyDB** (PostgreSQL). O serviço replica os dados e as mudanças contínuas; com a réplica em dia, você testa e **promove** o destino na janela combinada.\n\nA conectividade entre origem e destino pode passar por IP permitido, VPC peering ou SSH reverso, conforme a rede da origem."
                    },
                    {
                        "type": "table",
                        "value": "[[\"Origem\",\"Destino\",\"Natureza\"],[\"MySQL\",\"Cloud SQL for MySQL\",\"homogênea\"],[\"PostgreSQL\",\"Cloud SQL for PostgreSQL\",\"homogênea\"],[\"PostgreSQL\",\"AlloyDB for PostgreSQL\",\"homogênea\"],[\"Oracle\",\"PostgreSQL no Cloud SQL ou AlloyDB\",\"heterogênea com agentes\"]]"
                    },
                    {
                        "type": "text",
                        "value": "## 3. Homogênea x heterogênea\n\nMigração **homogênea** é a de mesmo motor: MySQL pra MySQL, PostgreSQL pra PostgreSQL. O caminho é direto, com mínimo downtime, e é o caso de uso central do serviço.\n\n**Oracle** troca de motor ao virar PostgreSQL no destino: é **heterogênea**, usa **agentes** na origem e exige conversão de schema e tipos avaliada antes. A prova cita os agentes sem aprofundar."
                    },
                    {
                        "type": "code",
                        "value": "```bash\n# Job contínuo de MySQL para Cloud SQL\ngcloud database-migration migration-jobs create mj-vendas \\\n  --region=us-central1 \\\n  --source=perfil-origem-mysql \\\n  --destination=perfil-destino-cloudsql \\\n  --type=CONTINUOUS\n```"
                    },
                    {
                        "type": "quote",
                        "value": "Pegadinha de prova: DMS é pra **banco transacional**. Arquivo e objeto vão por Storage Transfer Service; relatório de SaaS vai por BigQuery Data Transfer Service. A origem decide a ferramenta, de novo."
                    },
                    {
                        "type": "text",
                        "value": "## 4. O caminho completo da migração\n\n1. **Avaliar** schema, versão e dependências da origem.\n2. **Preparar** o destino e a conectividade entre as pontas.\n3. **Executar** o migration job e acompanhar a replicação.\n4. **Testar** leitura e escrita contra o destino replicado.\n5. **Promover** o destino na janela curta e apontar a aplicação pra ele.\n\nO downtime fica concentrado no passo 5, que é justamente o que a prova chama de mínimo downtime."
                    },
                    {
                        "type": "text",
                        "value": "## 5. Resumo da aula\n\n- DMS migra banco transacional com replicação contínua e downtime mínimo.\n- Destinos: Cloud SQL (MySQL, PostgreSQL) e AlloyDB (PostgreSQL).\n- Homogênea é mesmo motor; Oracle é heterogênea com agentes e conversão.\n- A promoção do destino acontece na janela curta do corte."
                    }
                ],
                "questions": [
                    {
                        "statement": "Migrar um banco MySQL on-premises para o Cloud SQL com downtime mínimo. Qual serviço?",
                        "difficulty": "facil",
                        "explanation": "O Database Migration Service replica um banco MySQL para o Cloud SQL com downtime mínimo. Os demais servem para objeto (Storage Transfer Service), SaaS no BigQuery (Data Transfer Service) ou volume físico (appliance).",
                        "options": [
                            {
                                "text": "Database Migration Service",
                                "isCorrect": true
                            },
                            {
                                "text": "Storage Transfer Service",
                                "isCorrect": false
                            },
                            {
                                "text": "BigQuery Data Transfer Service",
                                "isCorrect": false
                            },
                            {
                                "text": "Transfer Appliance",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Como o Database Migration Service alcança downtime mínimo na migração?",
                        "difficulty": "facil",
                        "explanation": "O serviço mantém uma replicação contínua da origem no destino, e o downtime fica só na promoção final. Dump na janela, aplicação parada durante a cópia e CSV por tabela são o caminho manual com janela grande.",
                        "options": [
                            {
                                "text": "Replica as mudanças contínuas até promover o destino",
                                "isCorrect": true
                            },
                            {
                                "text": "Faz dump completo apenas na janela de manutenção",
                                "isCorrect": false
                            },
                            {
                                "text": "Exige que a aplicação pare de gravar durante a cópia",
                                "isCorrect": false
                            },
                            {
                                "text": "Exporta CSV por tabela e recarrega no destino",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Além do Cloud SQL, qual destino o Database Migration Service suporta?",
                        "difficulty": "medio",
                        "explanation": "AlloyDB for PostgreSQL é destino suportado pelo DMS, além do Cloud SQL. Bigtable, Firestore e Spanner não são destinos desse serviço.",
                        "options": [
                            {
                                "text": "AlloyDB for PostgreSQL",
                                "isCorrect": true
                            },
                            {
                                "text": "Bigtable com famílias de colunas",
                                "isCorrect": false
                            },
                            {
                                "text": "Firestore no modo datastore",
                                "isCorrect": false
                            },
                            {
                                "text": "Spanner com tabelas interleaved",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "O que muda numa migração de Oracle em relação a uma de MySQL?",
                        "difficulty": "medio",
                        "explanation": "Oracle virando PostgreSQL muda de motor: é migração heterogênea, com agentes na origem e conversão de schema a avaliar antes. MySQL e PostgreSQL para o mesmo motor são casos homogêneos, diretos no DMS.",
                        "options": [
                            {
                                "text": "Usa agentes por ser heterogênea, exigindo conversão",
                                "isCorrect": true
                            },
                            {
                                "text": "É homogênea e roda com um único clique no console",
                                "isCorrect": false
                            },
                            {
                                "text": "Só funciona entre projetos do Google Cloud",
                                "isCorrect": false
                            },
                            {
                                "text": "Depende de um Transfer Appliance no caminho",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Cenário: PostgreSQL de 4 TB on-premises, aplicação transacional que não pode parar e janela de manutenção de 20 minutos no fim de semana. Qual plano a prova espera?",
                        "difficulty": "dificil",
                        "explanation": "Com replicação contínua do DMS, a janela de 20 minutos só recebe a promoção do destino já sincronizado. pg_dump do banco de 4 TB não cabe na janela; bq load é warehouse e não OLTP; copiar o diretório de dados não produz um banco consistente no destino.",
                        "options": [
                            {
                                "text": "DMS replicando contínuo e promoção na janela",
                                "isCorrect": true
                            },
                            {
                                "text": "pg_dump na sexta e restore completo na janela",
                                "isCorrect": false
                            },
                            {
                                "text": "Exportar CSV e carregar com bq load no BigQuery",
                                "isCorrect": false
                            },
                            {
                                "text": "Copiar o diretório de dados com gcloud storage cp",
                                "isCorrect": false
                            }
                        ]
                    }
                ]
            },
            {
                "titulo": "Dataflow e Cloud Data Fusion",
                "blocks": [
                    {
                        "type": "text",
                        "value": "# Dataflow e Cloud Data Fusion\n\nTransferir copia; quando é preciso **transformar no caminho**, entram os serviços de pipeline. Esta aula separa os dois que a prova mais confunde: o **Dataflow**, de código, e o **Cloud Data Fusion**, de canvas visual."
                    },
                    {
                        "type": "quote",
                        "value": "Regra de bolso: pipeline em **código Apache Beam**, batch e streaming, sem servidor: **Dataflow**. ETL **visual** com transformações prontas (dedupe, validação) pro time de análise: **Cloud Data Fusion**."
                    },
                    {
                        "type": "text",
                        "value": "## 1. Dataflow: Beam gerenciado\n\n**Apache Beam** é o modelo de programação: você escreve o pipeline uma vez e ele roda em batch ou streaming. O **Dataflow** é o serviço gerenciado que executa esse pipeline: dimensiona os trabalhadores sozinho, cuida de janelas e marcas d'água e não pede cluster.\n\nÉ a resposta quando o cenário tem regras próprias, janelas de sessão ou streaming contínuo com transformação no caminho."
                    },
                    {
                        "type": "text",
                        "value": "## 2. Flex Templates\n\nPra não escrever pipeline pra caso comum, o Google publica os **Flex Templates**, os templates prontos atuais do Dataflow. O exemplo da prova é o clássico Pub/Sub para BigQuery: você aponta a assinatura e a tabela de destino, e o job roda.\n\nNa CLI, o comando atual é `gcloud dataflow flex-template run`. Se a questão comparar formas de rodar template pronto, é esse o caminho."
                    },
                    {
                        "type": "code",
                        "value": "```bash\n# Template pronto: Pub/Sub para BigQuery, sem escrever pipeline\ngcloud dataflow flex-template run eventos-pubsub-bq \\\n  --region=us-central1 \\\n  --template-file-gcs-location=gs://dataflow-templates/latest/flex/PubSub_to_BigQuery_Flex \\\n  --parameters=subscription=projects/dados-prod/subscriptions/eventos,outputTable=dados-prod:analytics.eventos\n```"
                    },
                    {
                        "type": "text",
                        "value": "## 3. Cloud Data Fusion: ETL visual\n\nO **Cloud Data Fusion** é o ETL visual: o pipeline se monta num canvas, arrastando **source**, transformações e **sink**. Traz plugins prontos como **deduplicação**, **validação de campos** e junções, ligando origens (Oracle, MySQL, S3, Cloud Storage) ao BigQuery.\n\nÉ a escolha quando quem constrói o fluxo é o time de análise, com pouco ou nenhum código em jogo."
                    },
                    {
                        "type": "table",
                        "value": "[[\"Eixo\",\"Dataflow\",\"Cloud Data Fusion\"],[\"Como se define\",\"pipeline Apache Beam em código\",\"canvas visual com plugins\"],[\"Quem constrói\",\"engenharia de dados\",\"time de análise\"],[\"Força\",\"streaming e regras próprias\",\"ETL clássico sem código\"]]"
                    },
                    {
                        "type": "quote",
                        "value": "Pergunta de decisão: enunciado descreve código próprio ou streaming, é Dataflow; descreve analista montando fluxo com dedupe e validação, é Data Fusion. Sem transformação nenhuma, nenhum dos dois: é transferência (STS, DTS, bq load)."
                    },
                    {
                        "type": "text",
                        "value": "## 4. Escolhendo na prova\n\n- Ler o enunciado procurando a palavra **transformação**: se existe, um dos dois desta aula.\n- Código em Beam, streaming, janelas, latência baixa: **Dataflow** (ou Flex Template pronto).\n- Canvas visual, plugins prontos, time de análise: **Cloud Data Fusion**.\n- Só copiar com agenda: volta pra aula 1 ou 2.\n\nOs dois gravam no BigQuery e leem de fontes variadas; o que decide é quem escreve o pipeline e se há streaming."
                    },
                    {
                        "type": "text",
                        "value": "## 5. Resumo da aula\n\n- Dataflow: Apache Beam gerenciado, batch e streaming, sem servidor, com autoscaling.\n- Templates prontos atuais são Flex Templates: `gcloud dataflow flex-template run`.\n- Data Fusion: ETL visual com dedupe e validação prontos pro time de análise.\n- Transformação no caminho é pipeline; cópia pura é transferência."
                    }
                ],
                "questions": [
                    {
                        "statement": "Qual serviço executa pipelines Apache Beam de forma gerenciada, em batch e streaming, sem provisionar servidores?",
                        "difficulty": "facil",
                        "explanation": "O Dataflow executa pipelines Apache Beam de forma gerenciada, em batch e streaming, com autoscaling e sem cluster para manter. Data Fusion é ETL visual; Dataproc é Spark e Hadoop gerenciados; Composer orquestra tarefas.",
                        "options": [
                            {
                                "text": "Dataflow",
                                "isCorrect": true
                            },
                            {
                                "text": "Cloud Data Fusion",
                                "isCorrect": false
                            },
                            {
                                "text": "Dataproc",
                                "isCorrect": false
                            },
                            {
                                "text": "Cloud Composer",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Analistas querem montar ETL num canvas visual, com deduplicação e validação prontas, sem escrever código. Qual serviço?",
                        "difficulty": "facil",
                        "explanation": "O Cloud Data Fusion monta o pipeline num canvas com transformações prontas como dedupe e validação, sem código. Dataflow pede pipeline em Beam; Storage Transfer Service copia sem transformar; Composer orquestra.",
                        "options": [
                            {
                                "text": "Cloud Data Fusion",
                                "isCorrect": true
                            },
                            {
                                "text": "Dataflow com Apache Beam",
                                "isCorrect": false
                            },
                            {
                                "text": "Storage Transfer Service",
                                "isCorrect": false
                            },
                            {
                                "text": "Cloud Composer com Airflow",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Qual comando executa um template pronto atual do Dataflow?",
                        "difficulty": "medio",
                        "explanation": "Os templates prontos atuais são Flex Templates e rodam com gcloud dataflow flex-template run, apontando o arquivo em --template-file-gcs-location. Os outros três comandos não existem para executar template do Dataflow.",
                        "options": [
                            {
                                "text": "gcloud dataflow flex-template run",
                                "isCorrect": true
                            },
                            {
                                "text": "gcloud dataflow template deploy",
                                "isCorrect": false
                            },
                            {
                                "text": "gcloud dataflow jobs start beam",
                                "isCorrect": false
                            },
                            {
                                "text": "gsutil dataflow flex-template run",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Cenário: ler um tópico do Pub/Sub continuamente, transformar em janelas e gravar no BigQuery com autoscaling. Qual desenho?",
                        "difficulty": "medio",
                        "explanation": "Streaming contínuo com transformação e autoscaling é território do Dataflow, inclusive com o Flex Template pronto de Pub/Sub para BigQuery. Pipeline visual agendado, scheduled query e job de transferência não leem tópico em fluxo contínuo.",
                        "options": [
                            {
                                "text": "Dataflow com Flex Template de Pub/Sub para BigQuery",
                                "isCorrect": true
                            },
                            {
                                "text": "Data Fusion com pipeline visual agendado por hora",
                                "isCorrect": false
                            },
                            {
                                "text": "Scheduled query lendo o tópico a cada dia",
                                "isCorrect": false
                            },
                            {
                                "text": "Storage Transfer Service com job recorrente",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Cenário: regras de negócio próprias em código, janelas de sessão e latência baixa entre o evento e a tabela. Quem implementa o pipeline?",
                        "difficulty": "dificil",
                        "explanation": "Regras próprias em código com janelas de sessão e latência baixa pedem pipeline Apache Beam executado no Dataflow. Data Fusion cobre ETL visual sem código; lote diário e transferência não atendem o requisito de latência.",
                        "options": [
                            {
                                "text": "Dataflow com pipeline Beam escrito em código",
                                "isCorrect": true
                            },
                            {
                                "text": "Data Fusion com plugins visuais encadeados",
                                "isCorrect": false
                            },
                            {
                                "text": "Scheduled queries do BigQuery em lote diário",
                                "isCorrect": false
                            },
                            {
                                "text": "Transfer Appliance seguido de bq load manual",
                                "isCorrect": false
                            }
                        ]
                    }
                ]
            },
            {
                "titulo": "Carregando com gcloud, bq e client libraries",
                "blocks": [
                    {
                        "type": "text",
                        "value": "# Carregando com gcloud, bq e client libraries\n\nLonge dos cenários gigantes, o dia a dia carrega dado com três ferramentas: a CLI do Cloud Storage, o comando `bq` e as client libraries dentro da aplicação. A prova cobra o comando certo pra cada etapa."
                    },
                    {
                        "type": "quote",
                        "value": "Três respostas prontas: subir arquivo no bucket é `gcloud storage cp`; carregar no BigQuery é `bq load` com o `--source_format` certo; SQL pelo terminal é `bq query --use_legacy_sql=false`."
                    },
                    {
                        "type": "text",
                        "value": "## 1. gcloud storage cp\n\nO caminho atual da CLI pro Cloud Storage é o **gcloud storage** (o `gsutil` é legado e sai do pacote da CLI depois de março de 2027). O `cp` sobe arquivos e pastas, com `-r` pra recursivo e curingas pra lotes."
                    },
                    {
                        "type": "code",
                        "value": "```bash\n# Subir um arquivo\ngcloud storage cp vendas.csv gs://meu-lake/bronze/\n\n# Subir uma pasta inteira\ngcloud storage cp -r ./dados gs://meu-lake/bronze/\n\n# Listar o que chegou\ngcloud storage ls gs://meu-lake/bronze/\n```"
                    },
                    {
                        "type": "text",
                        "value": "## 2. bq load e os formatos\n\nCom o arquivo no bucket, o `bq load` cria ou substitui a tabela. O `--source_format` diz como ler: `CSV`, `PARQUET`, `AVRO` ou `NEWLINE_DELIMITED_JSON` (JSON Lines, um objeto por linha). Com `--autodetect`, o BigQuery infere o schema; sem ele, você declara o schema na mão."
                    },
                    {
                        "type": "code",
                        "value": "```bash\n# JSON Lines com schema detectado\nbq load --autodetect --source_format=NEWLINE_DELIMITED_JSON \\\n  dados-prod:analytics.eventos gs://meu-lake/bronze/eventos.jsonl\n\n# Lote de arquivos Parquet no formato colunar\nbq load --source_format=PARQUET \\\n  dados-prod:analytics.vendas gs://meu-lake/prata/vendas-*.parquet\n```"
                    },
                    {
                        "type": "text",
                        "value": "## 3. bq query com SQL padrão\n\nO comando `bq query` roda SQL do terminal; a flag da prova é `--use_legacy_sql=false`, que liga o SQL padrão (GoogleSQL) em vez do dialeto legado. Com `CREATE OR REPLACE TABLE ... AS SELECT`, a mesma carga vira ELT: o cru fica na bronze e a prata nasce por SQL."
                    },
                    {
                        "type": "code",
                        "value": "```bash\n# SQL padrão gerando a camada limpa (ELT)\nbq query --use_legacy_sql=false \\\n  'CREATE OR REPLACE TABLE analytics.prata_pedidos AS\n   SELECT pedido_id, SAFE_CAST(valor AS NUMERIC) AS valor\n   FROM analytics.bronze_pedidos'\n```"
                    },
                    {
                        "type": "table",
                        "value": "[[\"Caminho\",\"Comando\",\"Quando\"],[\"Subir pro bucket\",\"gcloud storage cp\",\"arquivo local indo pro lake\"],[\"Carregar no BigQuery\",\"bq load\",\"tabela a partir de arquivo\"],[\"Transformar por SQL\",\"bq query\",\"ELT dentro do warehouse\"],[\"Carregar da aplicação\",\"client library\",\"carga vinda de código\"]]"
                    },
                    {
                        "type": "text",
                        "value": "## 4. Client libraries\n\nQuando a carga nasce dentro de um sistema (um serviço que recebe eventos e grava no warehouse), o caminho é a **client library** da linguagem. Em Python, o pacote `google-cloud-bigquery` faz a mesma carga do `bq load` em poucas linhas, com a autenticação da aplicação."
                    },
                    {
                        "type": "code",
                        "value": "```python\nfrom google.cloud import bigquery\n\ncliente = bigquery.Client()\ntabela = bigquery.TableReference(cliente.dataset(\"analytics\"), \"eventos\")\nconfig = bigquery.LoadJobConfig(\n    source_format=bigquery.SourceFormat.NEWLINE_DELIMITED_JSON,\n    autodetect=True,\n)\nwith open(\"eventos.jsonl\", \"rb\") as arquivo:\n    job = cliente.load_table_from_file(arquivo, tabela, job_config=config)\njob.result()  # espera a carga terminar\nprint(\"carga concluida\")\n```"
                    },
                    {
                        "type": "text",
                        "value": "## 5. Resumo da aula\n\n- `gcloud storage cp` sobe pro bucket (com `-r` pra pasta); gsutil é legado.\n- `bq load` carrega com `--source_format` certo e `--autodetect` pra inferir schema.\n- `bq query --use_legacy_sql=false` roda SQL padrão e vira ELT com CTAS.\n- Client library carrega de dentro da aplicação, no fluxo do código."
                    }
                ],
                "questions": [
                    {
                        "statement": "Qual comando sobe uma pasta local inteira de CSVs para um bucket do Cloud Storage?",
                        "difficulty": "facil",
                        "explanation": "gcloud storage cp com -r sobe a pasta de forma recursiva pro bucket, no comando atual da CLI. bq load carrega tabela do BigQuery; compute scp é para VM; projects upload não existe.",
                        "options": [
                            {
                                "text": "gcloud storage cp -r ./dados gs://meu-lake/bronze/",
                                "isCorrect": true
                            },
                            {
                                "text": "bq load ./dados gs://meu-lake/bronze/",
                                "isCorrect": false
                            },
                            {
                                "text": "gcloud compute scp -r ./dados gs://meu-lake/bronze/",
                                "isCorrect": false
                            },
                            {
                                "text": "gcloud projects upload ./dados bronze",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Qual par carrega um arquivo de eventos JSON Lines no BigQuery?",
                        "difficulty": "facil",
                        "explanation": "Eventos em JSON Lines carregam com bq load e source_format NEWLINE_DELIMITED_JSON, um objeto por linha. CSV, Parquet e Avro são formatos de arquivo diferentes do JSON em linhas.",
                        "options": [
                            {
                                "text": "bq load com NEWLINE_DELIMITED_JSON",
                                "isCorrect": true
                            },
                            {
                                "text": "bq load com CSV e delimitador |",
                                "isCorrect": false
                            },
                            {
                                "text": "bq load com PARQUET comprimido",
                                "isCorrect": false
                            },
                            {
                                "text": "bq load com AVRO sem schema",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Qual flag faz o bq query usar SQL padrão em vez do legado?",
                        "difficulty": "medio",
                        "explanation": "A flag --use_legacy_sql=false liga o SQL padrão (GoogleSQL) no bq query. use_legacy_sql=true mantém o dialeto legado; standard_sql=on e dialect=googleql não são flags reais do comando.",
                        "options": [
                            {
                                "text": "--use_legacy_sql=false",
                                "isCorrect": true
                            },
                            {
                                "text": "--use_legacy_sql=true",
                                "isCorrect": false
                            },
                            {
                                "text": "--standard_sql=on",
                                "isCorrect": false
                            },
                            {
                                "text": "--dialect=googleql",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Quando a client library é o caminho certo em vez da CLI bq?",
                        "difficulty": "medio",
                        "explanation": "A client library é o caminho quando a própria aplicação carrega dados, dentro do código e no fluxo dela. Arquivo pontual usa gcloud storage e bq load; SaaS agendado usa o Data Transfer Service; petabytes offline usam appliance.",
                        "options": [
                            {
                                "text": "A aplicação carrega dados do próprio código",
                                "isCorrect": true
                            },
                            {
                                "text": "O analista sobe um arquivo pontual por mês",
                                "isCorrect": false
                            },
                            {
                                "text": "A carga recorrente vem de um SaaS",
                                "isCorrect": false
                            },
                            {
                                "text": "A migração física envia petabytes offline",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Cenário: subir Parquet do disco para o lake, carregar no BigQuery e gerar a tabela limpa. Qual sequência usa as ferramentas certas?",
                        "difficulty": "dificil",
                        "explanation": "A sequência é cp com gcloud storage pro bucket, bq load com Parquet e bq query pra gerar a tabela limpa, cada ferramenta no papel dela. As outras trocam etapas ou inventam passos, como bq load de disco local ou carga via SaaS.",
                        "options": [
                            {
                                "text": "cp com gcloud storage, bq load, bq query",
                                "isCorrect": true
                            },
                            {
                                "text": "bq load do disco, bq query, gcloud storage cp",
                                "isCorrect": false
                            },
                            {
                                "text": "gcloud storage cp, bq query, bq load do disco",
                                "isCorrect": false
                            },
                            {
                                "text": "bq load via SaaS, gcloud storage cp, scheduled query",
                                "isCorrect": false
                            }
                        ]
                    }
                ]
            }
        ]
    },
    {
        "titulo": "Módulo 4 - Análise e visualização",
        "aulas": [
            {
                "titulo": "SQL no BigQuery pra relatórios",
                "blocks": [
                    {
                        "type": "text",
                        "value": "# SQL no BigQuery pra relatórios\n\nO guia do Associate Data Practitioner pede, literalmente, identificar tendências, padrões e insights usando BigQuery e notebooks Jupyter. A primeira metade dessa habilidade é SQL bem escrito: agregar, juntar, ranquear e segmentar sem varrer mais bytes do que o relatório precisa."
                    },
                    {
                        "type": "quote",
                        "value": "A prova cobra duas coisas juntas: a **query certa** pro relatório pedido (GROUP BY, JOIN, função de janela, CASE) e a **query barata** (colunas seletivas e filtro na partição). Toda questão de SQL do exame tem essas duas caras."
                    },
                    {
                        "type": "text",
                        "value": "## 1. Agregação: o esqueleto do relatório\n\nTodo relatório nasce de **agregação**: colapsar milhões de linhas em números que cabem num painel. O trio é `GROUP BY` com funções de agregação (`SUM`, `COUNT`, `AVG`, `MIN`, `MAX`) e `HAVING` pra filtrar o grupo já agregado, enquanto o `WHERE` filtra a linha antes de agregar.\n\nDuas pegadinhas frequentes:\n\n1. `COUNT(*)` conta linhas; `COUNT(DISTINCT pedido_id)` conta pedidos únicos. Se o enunciado diz \"pedidos\", a resposta conta distinto.\n2. Toda coluna do SELECT que não está agregada precisa estar no GROUP BY, senão a query falha."
                    },
                    {
                        "type": "code",
                        "value": "```sql\n-- Receita mensal por região: o esqueleto de quase todo painel\nSELECT\n  DATE_TRUNC(data_pedido, MONTH) AS mes,\n  regiao,\n  SUM(valor) AS receita,\n  COUNT(DISTINCT cliente_id) AS clientes\nFROM dados.prata_pedidos\nWHERE data_pedido >= DATE_SUB(CURRENT_DATE(), INTERVAL 90 DAY)\nGROUP BY mes, regiao\nHAVING SUM(valor) > 0\nORDER BY mes, regiao;\n```"
                    },
                    {
                        "type": "text",
                        "value": "## 2. JOIN: juntando fatos e dimensões\n\nO relatório real cruza tabelas: pedidos (fato) com clientes (dimensão). O **JOIN** casa a chave estrangeira do fato com a primária da dimensão no `ON`. Pra contagem, o tipo decide: `INNER JOIN` descarta o pedido sem cliente na dimensão; `LEFT JOIN` preserva o pedido com região nula. Se o número do painel precisa bater com o total da tabela de fatos, o LEFT é o seguro."
                    },
                    {
                        "type": "code",
                        "value": "```sql\n-- Ticket médio por região: fato de pedidos com dimensão de clientes\nSELECT\n  c.regiao,\n  COUNT(*) AS pedidos,\n  ROUND(SUM(p.valor) / COUNT(*), 2) AS ticket_medio\nFROM dados.prata_pedidos AS p\nLEFT JOIN dados.dim_clientes AS c\n  ON p.cliente_id = c.cliente_id\nGROUP BY c.regiao\nORDER BY ticket_medio DESC;\n```"
                    },
                    {
                        "type": "text",
                        "value": "## 3. Funções de janela: agregar sem colapsar a linha\n\nO `GROUP BY` reduz a tabela; a **função de janela** calcula mantendo a linha. A sintaxe é `funcao() OVER (PARTITION BY ... ORDER BY ...)`: o `PARTITION BY` abre uma janela por grupo e o `ORDER BY` ordena dentro dela.\n\nAs duas que a prova usa:\n\n- `ROW_NUMBER()`: numera as linhas da janela. Com `ORDER BY valor DESC`, a linha 1 de cada grupo é a líder, e filtrar `posicao <= 3` entrega o **ranking** de top N por categoria.\n- `SUM() OVER`: soma que caminha pela janela. Com `ORDER BY data`, vira o **acumulado** (receita do ano somada mês a mês).\n\nO BigQuery ainda encurta o ranking com `QUALIFY`, que filtra o resultado da janela sem subquery."
                    },
                    {
                        "type": "code",
                        "value": "```sql\n-- Top 3 produtos por categoria: ranking com ROW_NUMBER\nSELECT * FROM (\n  SELECT\n    categoria,\n    produto,\n    SUM(valor) AS receita,\n    ROW_NUMBER() OVER (\n      PARTITION BY categoria\n      ORDER BY SUM(valor) DESC\n    ) AS posicao\n  FROM dados.prata_itens\n  GROUP BY categoria, produto\n)\nWHERE posicao <= 3\nORDER BY categoria, posicao;\n\n-- A mesma resposta em uma passada só com QUALIFY\nSELECT categoria, produto, SUM(valor) AS receita\nFROM dados.prata_itens\nGROUP BY categoria, produto\nQUALIFY ROW_NUMBER() OVER (\n  PARTITION BY categoria ORDER BY SUM(valor) DESC\n) <= 3;\n\n-- Receita diária e acumulada: SUM com ORDER BY na janela\nSELECT\n  data_pedido,\n  SUM(valor) AS receita_dia,\n  SUM(SUM(valor)) OVER (ORDER BY data_pedido) AS receita_acumulada\nFROM dados.prata_pedidos\nGROUP BY data_pedido\nORDER BY data_pedido;\n```"
                    },
                    {
                        "type": "text",
                        "value": "## 4. Funções de data e CASE WHEN pra segmentar\n\nSérie temporal pede truncar a data no nível do gráfico: `DATE_TRUNC(data, MONTH)` devolve o primeiro dia do mês e `DATE_TRUNC(data, WEEK)` devolve o domingo que abre a semana no BigQuery; pra semana começando na segunda, use `WEEK(MONDAY)` ou `ISOWEEK`. **EXTRACT** pega só a parte: `EXTRACT(YEAR FROM data)`, `EXTRACT(QUARTER FROM data)`; `DATE_DIFF(fim, inicio, DAY)` mede a distância entre datas.\n\n**CASE WHEN** segmenta a linha sem alterar a tabela: classifica valor em faixa, converte código em rótulo. É a resposta quando o enunciado pede \"segmentar em faixas\" ou \"classificar cada pedido\"."
                    },
                    {
                        "type": "code",
                        "value": "```sql\n-- Pedidos por trimestre e faixa de valor: segmentação na própria query\nSELECT\n  EXTRACT(YEAR FROM data_pedido) AS ano,\n  EXTRACT(QUARTER FROM data_pedido) AS trimestre,\n  CASE\n    WHEN valor < 100 THEN '1. ate 100'\n    WHEN valor < 500 THEN '2. de 100 a 500'\n    ELSE '3. acima de 500'\n  END AS faixa_valor,\n  COUNT(*) AS pedidos\nFROM dados.prata_pedidos\nGROUP BY ano, trimestre, faixa_valor\nORDER BY ano, trimestre, faixa_valor;\n```"
                    },
                    {
                        "type": "text",
                        "value": "## 5. Custo: a query cobra por bytes varridos\n\nNo modelo on demand, o preço da consulta é o de **bytes processados**: o BigQuery varre as colunas mencionadas, nas partições que o filtro deixa passar. (Existe também o modelo de capacidade com slots reservados, mas o relatório ad hoc do exame vive no on demand.) Três consequências que a prova adora:\n\n1. `SELECT *` varre todas as colunas: o pior caso. Relatório de produção lista as colunas que usa.\n2. Em tabela **particionada** por data, o filtro na coluna de partição (`WHERE data_pedido >= ...`) corta as partições lidas.\n3. O **dry run** estima os bytes sem executar nada, e `--maximum_bytes_billed` faz a query falhar antes de estourar o teto.\n\nE a pegadinha clássica: `LIMIT` não reduz bytes, porque a varredura das colunas acontece antes de cortar as linhas."
                    },
                    {
                        "type": "code",
                        "value": "```bash\n# Dry run: quantos bytes essa query vai varrer, sem executar?\nbq query --dry_run --use_legacy_sql=false \\\n  'SELECT pedido_id, valor FROM dados.prata_pedidos\n   WHERE data_pedido >= DATE_SUB(CURRENT_DATE(), INTERVAL 7 DAY)'\n\n# Teto de gasto: a query falha se passar do limite declarado\nbq query --maximum_bytes_billed=1000000000 --use_legacy_sql=false \\\n  'SELECT pedido_id, valor FROM dados.prata_pedidos\n   WHERE data_pedido >= DATE_SUB(CURRENT_DATE(), INTERVAL 7 DAY)'\n```"
                    },
                    {
                        "type": "table",
                        "value": "[[\"Prática na query\",\"Efeito na varredura\"],[\"SELECT de colunas específicas\",\"lê só o que o relatório usa\"],[\"WHERE na coluna de partição\",\"pula as partições fora do período\"],[\"SELECT *\",\"lê todas as colunas: o pior caso\"],[\"Dry run\",\"estima os bytes sem executar nem cobrar\"]]"
                    },
                    {
                        "type": "text",
                        "value": "## 6. Resumo da aula\n\n- Agregação é o esqueleto: GROUP BY, HAVING e COUNT DISTINCT quando o enunciado pede únicos.\n- JOIN liga fato a dimensão; LEFT JOIN preserva a fato.\n- Janela (ROW_NUMBER, SUM OVER) agrega sem colapsar a linha: ranking e acumulado.\n- DATE_TRUNC e EXTRACT nivelam a série temporal; CASE WHEN segmenta.\n- Bytes varridos são a fatura: colunas seletivas, filtro de partição e dry run."
                    }
                ],
                "questions": [
                    {
                        "statement": "Uma consulta on demand em uma tabela grande do BigQuery está custando caro. Qual mudança na query reduz os bytes processados?",
                        "difficulty": "facil",
                        "explanation": "Resolução: no modelo on demand a fatura são os bytes varridos, e só duas coisas os reduzem: menos colunas no SELECT e filtro que corta partições. LIMIT não reduz varredura, slots são capacidade de processamento e horário não muda os bytes.",
                        "options": [
                            {
                                "text": "Selecionar só as colunas usadas e filtrar a partição",
                                "isCorrect": true
                            },
                            {
                                "text": "Adicionar LIMIT 1000 ao final da consulta",
                                "isCorrect": false
                            },
                            {
                                "text": "Aumentar a reserva de slots do projeto de dados",
                                "isCorrect": false
                            },
                            {
                                "text": "Rodar a mesma consulta em horário de menor movimento",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "O relatório precisa da receita consolidada por mês. Qual função devolve a data do primeiro dia do mês de uma coluna DATE?",
                        "difficulty": "facil",
                        "explanation": "Resolução: DATE_TRUNC trunca a data na unidade pedida e devolve o primeiro dia do mês, ideal pra agrupar série mensal. EXTRACT devolve número (a parte, não a data), MONTH não é função do BigQuery e FORMAT_DATE devolve texto formatado, não DATE.",
                        "options": [
                            {
                                "text": "DATE_TRUNC(data_pedido, MONTH)",
                                "isCorrect": true
                            },
                            {
                                "text": "EXTRACT(DAY FROM data_pedido)",
                                "isCorrect": false
                            },
                            {
                                "text": "MONTH(data_pedido)",
                                "isCorrect": false
                            },
                            {
                                "text": "FORMAT_DATE('%Y-%m', data_pedido)",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "O relatório lista os 3 produtos mais vendidos de cada categoria, mantendo as linhas no resultado. Qual recurso SQL entrega esse ranking?",
                        "difficulty": "medio",
                        "explanation": "Resolução: a função de janela ROW_NUMBER numera as linhas dentro de cada partição sem colapsar o resultado; filtrando posicao <= 3 sai o pódio de cada categoria. GROUP BY não numera linhas, COUNT DISTINCT só conta e LIMIT 3 pegaria os 3 maiores no total, não por categoria.",
                        "options": [
                            {
                                "text": "ROW_NUMBER com PARTITION BY categoria",
                                "isCorrect": true
                            },
                            {
                                "text": "GROUP BY categoria com RANK no SELECT",
                                "isCorrect": false
                            },
                            {
                                "text": "COUNT(DISTINCT produto) agrupado por categoria",
                                "isCorrect": false
                            },
                            {
                                "text": "ORDER BY receita DESC com LIMIT 3 na query",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "O relatório deve classificar cada pedido em faixa de valor (baixo, médio, alto) na própria linha. Qual construção faz a segmentação?",
                        "difficulty": "medio",
                        "explanation": "Resolução: CASE WHEN avalia as condições em ordem e devolve um rótulo por linha, exatamente a segmentação pedida. WHERE filtra linhas em vez de classificar, GROUP BY agregaria o dado e PIVOT gira linhas em colunas.",
                        "options": [
                            {
                                "text": "CASE WHEN com faixas encadeadas",
                                "isCorrect": true
                            },
                            {
                                "text": "WHERE com três condições de valor",
                                "isCorrect": false
                            },
                            {
                                "text": "GROUP BY direto sobre a coluna valor",
                                "isCorrect": false
                            },
                            {
                                "text": "PIVOT girando a coluna de valor",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Cenário: um dashboard mensal lê uma tabela particionada por data com SELECT *; a fatura de bytes veio alta e o relatório não pode mudar. Qual sequência a prova espera?",
                        "difficulty": "dificil",
                        "explanation": "Resolução: o custo vem dos bytes varridos, então o caminho é reduzir as colunas lidas e restringir as partições com o filtro de data, conferindo o efeito no dry run antes de produção. Horário de execução e cache não mudam os bytes de uma consulta e exportar CSV troca o modelo de análise.",
                        "options": [
                            {
                                "text": "Trocar SELECT * por colunas seletivas e conferir no dry run",
                                "isCorrect": true
                            },
                            {
                                "text": "Agendar a consulta para rodar em horário de menor movimento",
                                "isCorrect": false
                            },
                            {
                                "text": "Exportar a tabela para CSV e ler o arquivo no painel",
                                "isCorrect": false
                            },
                            {
                                "text": "Ativar o cache e repetir exatamente a mesma consulta",
                                "isCorrect": false
                            }
                        ]
                    }
                ]
            },
            {
                "titulo": "Jupyter e Colab Enterprise",
                "blocks": [
                    {
                        "type": "text",
                        "value": "# Jupyter e Colab Enterprise\n\nA segunda metade da habilidade de análise do exame é o notebook: documento vivo onde SQL, Python e gráfico convivem com a narrativa da análise. No Google Cloud, o notebook corporativo tem endereço fixo: **Colab Enterprise**."
                    },
                    {
                        "type": "quote",
                        "value": "A prova cobra duas coisas: o papel do notebook na análise (pandas, matplotlib, dados do BigQuery) e **onde ele vive** quando o dado é da empresa: Colab Enterprise, dentro do projeto, com IAM. O Colab padrão é outra coisa, fora da conta corporativa."
                    },
                    {
                        "type": "text",
                        "value": "## 1. O que é um notebook Jupyter\n\nUm **notebook** é um arquivo de células: células de código executam uma de cada vez, células de texto em Markdown contam a história. O código roda num **kernel** que mantém estado na memória: você carrega o DataFrame numa célula, filtra na seguinte e desenha o gráfico depois, sem recomeçar.\n\nÉ o formato padrão de quem explora dado: hipótese, código e resultado no mesmo documento reexecutável, pronto pra virar relatório, virar apresentação ou um dia virar pipeline."
                    },
                    {
                        "type": "text",
                        "value": "## 2. pandas e matplotlib: explorar e enxergar\n\n**pandas** é a biblioteca de tabela em memória (o DataFrame); **matplotlib** desenha o gráfico. O caminho clássico no notebook do Google Cloud é o magic `%%bigquery`: o SQL roda no BigQuery e o resultado já chega como DataFrame, sem exportar arquivo."
                    },
                    {
                        "type": "code",
                        "value": "```python\n%%bigquery df\nSELECT\n  DATE_TRUNC(data_pedido, MONTH) AS mes,\n  regiao,\n  SUM(valor) AS receita\nFROM dados.prata_pedidos\nWHERE data_pedido >= DATE_SUB(CURRENT_DATE(), INTERVAL 365 DAY)\nGROUP BY mes, regiao\nORDER BY mes\n```"
                    },
                    {
                        "type": "code",
                        "value": "```python\nimport matplotlib.pyplot as plt\n\n# Tendência por região: pivot coloca uma região por linha do gráfico\ndf_pivot = df.pivot(index=\"mes\", columns=\"regiao\", values=\"receita\")\ndf_pivot.plot(figsize=(10, 4))\nplt.title(\"Receita por regiao nos ultimos 12 meses\")\nplt.ylabel(\"BRL\")\nplt.tight_layout()\nplt.show()\n```"
                    },
                    {
                        "type": "text",
                        "value": "## 3. BigQuery DataFrames: pandas que roda no warehouse\n\nQuando a tabela não cabe na memória do kernel, a resposta do Google Cloud é a biblioteca **bigframes** (BigQuery DataFrames): a API é estilo pandas, mas cada operação vira SQL e executa **dentro do BigQuery**. O dado não desce pro notebook; a computação sobe pro warehouse.\n\nÉ a pegadinha reversa da prova: se o enunciado diz que o DataFrame é grande demais ou que a política proíbe baixar o dado, a resposta não é pandas local, é bigframes."
                    },
                    {
                        "type": "code",
                        "value": "```python\nimport bigframes.pandas as bpd\n\n# DataFrame apontando pra tabela do BigQuery, sem baixar nada\npedidos = bpd.read_gbq(\"dados.prata_pedidos\")\n\n# O groupby vira SQL e roda no BigQuery\nresumo = (\n    pedidos[pedidos[\"data_pedido\"] >= \"2026-01-01\"]\n    .groupby(\"regiao\")[\"valor\"]\n    .sum()\n    .sort_values(ascending=False)\n)\nprint(resumo)\n```"
                    },
                    {
                        "type": "text",
                        "value": "## 4. Colab Enterprise: o notebook da conta corporativa\n\n**Colab Enterprise** é a oferta de notebooks gerenciados do Google Cloud: o notebook e os **runtimes** de execução ficam associados ao seu projeto, o acesso passa pelo **IAM** da organização e a conexão com o BigQuery usa essas permissões. O console cobre criar o notebook, anexar o runtime e compartilhar com o time pelo Drive da empresa. Quem usava os notebooks do antigo Vertex AI Workbench migrou pra cá, hoje a oferta de notebooks gerenciados da plataforma.\n\nO **Colab padrão** (colab.research.google.com) é o serviço de consumo: conta Google pessoal, runtime do Google fora do seu projeto, sem o IAM nem a governança da organização. A prova pergunta onde vive o notebook corporativo: a resposta é Colab Enterprise, porque dado e execução ficam dentro da conta da empresa."
                    },
                    {
                        "type": "table",
                        "value": "[[\"Aspecto\",\"Colab padrão\",\"Colab Enterprise\"],[\"Conta\",\"conta Google pessoal\",\"projeto da organização\"],[\"Acesso ao BigQuery\",\"credencial própria do usuário\",\"IAM do projeto e da organização\"],[\"Execução\",\"runtime do Google fora do projeto\",\"runtimes gerenciados no projeto\"],[\"Compartilhamento\",\"link ou Drive pessoal\",\"Drive da empresa com governança\"]]"
                    },
                    {
                        "type": "quote",
                        "value": "Pegadinha recorrente: a questão descreve notebook que acessa dado de produção com auditoria e controle de acesso. Qualquer opção com conta pessoal fora da organização está errada; o notebook corporativo é o Colab Enterprise."
                    },
                    {
                        "type": "text",
                        "value": "## 5. Resumo da aula\n\n- Notebook: células de código e texto, kernel com estado, análise reexecutável.\n- pandas traz a tabela e matplotlib desenha; %%bigquery devolve SQL como DataFrame.\n- bigframes: API estilo pandas que executa dentro do BigQuery, sem baixar o dado.\n- Notebook corporativo vive no Colab Enterprise, com IAM e runtimes do projeto."
                    }
                ],
                "questions": [
                    {
                        "statement": "O time precisa criar notebooks que consultam o BigQuery com as permissões IAM da organização. Onde criá-los?",
                        "difficulty": "facil",
                        "explanation": "Resolução: o Colab Enterprise é o notebook gerenciado do Google Cloud, com execução e acesso dentro do projeto e sujeitos ao IAM. O Colab padrão vive fora da conta corporativa e VM com Jupyter na mão devolve operação que o cenário não pediu.",
                        "options": [
                            {
                                "text": "Colab Enterprise, no projeto da organização",
                                "isCorrect": true
                            },
                            {
                                "text": "Colab padrão com conta Google pessoal",
                                "isCorrect": false
                            },
                            {
                                "text": "Compute Engine com Jupyter instalado na mão",
                                "isCorrect": false
                            },
                            {
                                "text": "Looker Studio com bloco de código Python",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Qual biblioteca oferece API estilo pandas em que o processamento das operações roda dentro do BigQuery?",
                        "difficulty": "facil",
                        "explanation": "Resolução: bigframes é a biblioteca BigQuery DataFrames: sintaxe de pandas em que cada operação vira SQL executado no warehouse. pandas local exige baixar o dado, o Transfer Service move dados entre fontes e matplotlib desenha gráficos.",
                        "options": [
                            {
                                "text": "bigframes (BigQuery DataFrames)",
                                "isCorrect": true
                            },
                            {
                                "text": "pandas local baixando a tabela",
                                "isCorrect": false
                            },
                            {
                                "text": "BigQuery Data Transfer Service",
                                "isCorrect": false
                            },
                            {
                                "text": "matplotlib com dados agregados",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Num notebook, o que faz o magic %%bigquery numa célula de código?",
                        "difficulty": "medio",
                        "explanation": "Resolução: o magic executa a consulta no BigQuery e entrega o resultado como DataFrame pandas na variável declarada. Ele não gera job do Dataflow nem copia arquivo para o kernel, e o editor do console é outra interface.",
                        "options": [
                            {
                                "text": "Roda o SQL no BigQuery e devolve um DataFrame",
                                "isCorrect": true
                            },
                            {
                                "text": "Exporta o notebook como job do Dataflow em lote",
                                "isCorrect": false
                            },
                            {
                                "text": "Copia a tabela inteira para um CSV do kernel",
                                "isCorrect": false
                            },
                            {
                                "text": "Abre o editor de SQL do console em nova aba",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Qual diferença entre o Colab Enterprise e o Colab padrão aparece direto na prova?",
                        "difficulty": "medio",
                        "explanation": "Resolução: o Colab Enterprise roda dentro da conta Google Cloud, com runtimes no projeto, acesso pelo IAM e compartilhamento sob a governança da organização. Ambos executam células de Python, nenhum dispensa a consulta ao BigQuery e formato de gráfico não é a diferença.",
                        "options": [
                            {
                                "text": "Executa no projeto da empresa, com IAM e governança",
                                "isCorrect": true
                            },
                            {
                                "text": "É a única versão que executa células de código Python",
                                "isCorrect": false
                            },
                            {
                                "text": "Dispensa conexão com o BigQuery para consultar dados",
                                "isCorrect": false
                            },
                            {
                                "text": "Tem formatos de gráfico que o Jupyter não oferece",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Cenário: a cientista de dados precisa explorar 800 GB de vendas no notebook; baixar o dado viola a política de segurança e a máquina local não aguenta. Qual caminho?",
                        "difficulty": "dificil",
                        "explanation": "Resolução: bigframes processa dentro do BigQuery sem mover o dado, e o Colab Enterprise dá a execução dentro da conta com IAM. Baixar CSV, montar disco ou amostrar no Sheets viola a política ou continua dependendo de máquina local.",
                        "options": [
                            {
                                "text": "Notebook no Colab Enterprise consultando com bigframes",
                                "isCorrect": true
                            },
                            {
                                "text": "Notebook local com pandas lendo o CSV exportado do bucket",
                                "isCorrect": false
                            },
                            {
                                "text": "Amostra manual carregada numa planilha do Sheets",
                                "isCorrect": false
                            },
                            {
                                "text": "Máquina maior com o CSV inteiro montado em disco",
                                "isCorrect": false
                            }
                        ]
                    }
                ]
            },
            {
                "titulo": "Looker Studio: dashboards rápidos",
                "blocks": [
                    {
                        "type": "text",
                        "value": "# Looker Studio: dashboards rápidos\n\nDo SQL do BigQuery pro painel que a área de negócio abre toda segunda: o guia do exame pede visualizar dados e criar dashboards no Looker, e o **Looker Studio** é a porta de entrada, a ferramenta leve de dashboard do Google."
                    },
                    {
                        "type": "quote",
                        "value": "No Looker Studio a prova cobra o desenho: **conector** pra fonte, **relatório** com gráficos e filtros, **compartilhamento** estilo Drive. Ele brilha no dashboard rápido e ad hoc; não tem modelo central de métrica, e a prova sabe disso."
                    },
                    {
                        "type": "text",
                        "value": "## 1. A ferramenta de dashboard rápido\n\nO Looker Studio nasceu do Google Data Studio e segue a filosofia dos apps do Google Workspace: abre no navegador, conecta na fonte, arrasta o gráfico e compartilha por link. A edição básica é gratuita; a edição Pro acrescenta gerenciamento central e recursos de equipe.\n\nO fluxo de montagem tem três peças: a **fonte de dados** (a conexão com o BigQuery ou outra origem), o **relatório** (as páginas com gráficos, tabelas e placares) e os **controles** (filtros de data e de dimensão que o leitor manipula)."
                    },
                    {
                        "type": "text",
                        "value": "## 2. Conectores: de onde o painel lê\n\nO conector é a ponte entre o relatório e a origem. O conector nativo de **BigQuery** é o caminho do exame: o painel consulta a tabela inteira ou uma consulta customizada, e o acesso ao dado passa pelas permissões do BigQuery configuradas na fonte. Conectores nativos cobrem Sheets, Google Analytics e Ads; conectores de parceiro estendem pra bancos de mercado."
                    },
                    {
                        "type": "table",
                        "value": "[[\"Fonte\",\"Tipo de conector\",\"Uso típico\"],[\"BigQuery\",\"nativo do Google\",\"warehouse e relatórios da plataforma\"],[\"Google Sheets\",\"nativo do Google\",\"planilha da área de negócio\"],[\"Google Analytics\",\"nativo do Google\",\"dado de marketing do site\"],[\"Bancos parceiros\",\"conector de parceiro\",\"MySQL, SQL Server e outros\"]]"
                    },
                    {
                        "type": "text",
                        "value": "## 3. Montando o painel sobre o BigQuery\n\nNo conector BigQuery você escolhe a tabela inteira ou cola uma **consulta customizada**. A consulta customizada é o atalho de prova: quando o enunciado diz que o painel precisa de um SQL específico, a resposta é usar a opção no conector, sem construir pipeline nenhum.\n\nDentro do relatório, cada gráfico aponta pros campos da fonte: dimensão no eixo, métrica no valor, filtro no painel inteiro ou no gráfico só. A atualização segue a interação do leitor ou o cache configurável da fonte."
                    },
                    {
                        "type": "code",
                        "value": "```sql\n-- Consulta customizada colada no conector BigQuery do relatório\nSELECT\n  DATE_TRUNC(data_pedido, MONTH) AS mes,\n  regiao,\n  SUM(valor) AS receita\nFROM dados.prata_pedidos\nWHERE data_pedido >= DATE_SUB(CURRENT_DATE(), INTERVAL 12 MONTH)\nGROUP BY mes, regiao\nORDER BY mes\n```"
                    },
                    {
                        "type": "text",
                        "value": "## 4. Compartilhamento simples, modelo ausente\n\nO compartilhamento é o do Drive: convida por e-mail com papel de ver ou editar, ou gera link. É exatamente essa leveza que define o limite: cada relatório carrega a própria definição de cálculo. Dois painéis sobre a mesma tabela podem computar \"receita\" de jeitos diferentes, e nada na ferramenta avisa.\n\nQuando o cenário da prova menciona definição única de métrica, auditoria do cálculo ou reuso do modelo por vários times, o Looker Studio não é a resposta: é o Looker da próxima aula."
                    },
                    {
                        "type": "quote",
                        "value": "A pergunta que decide: quem define a métrica? No Looker Studio, cada relatório define a própria; a alternativa errada é a que promete métrica central numa ferramenta que não tem modelo."
                    },
                    {
                        "type": "text",
                        "value": "## 5. Resumo da aula\n\n- Fluxo: conector na fonte, relatório com gráficos, compartilhamento por link.\n- Conector BigQuery nativo, com opção de consulta customizada pro SQL específico.\n- Rápido, leve e ad hoc: a ferramenta do dashboard de ontem pra reunião de hoje.\n- Sem modelo central de métrica: o cálculo é definido por relatório."
                    }
                ],
                "questions": [
                    {
                        "statement": "O analista precisa montar hoje um dashboard sobre uma tabela do BigQuery e compartilhar por link com a diretoria. Qual ferramenta?",
                        "difficulty": "facil",
                        "explanation": "Resolução: o Looker Studio é a ferramenta de dashboard rápido: conector BigQuery, gráfico arrastado, link compartilhado no mesmo dia. Looker pediria modelagem, e Dataform e Data Fusion são de transformação, não de painel.",
                        "options": [
                            {
                                "text": "Looker Studio",
                                "isCorrect": true
                            },
                            {
                                "text": "Looker com LookML",
                                "isCorrect": false
                            },
                            {
                                "text": "Dataform",
                                "isCorrect": false
                            },
                            {
                                "text": "Cloud Data Fusion",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Como o relatório do Looker Studio obtém dados de uma tabela do BigQuery?",
                        "difficulty": "facil",
                        "explanation": "Resolução: o conector nativo aponta o relatório direto pra tabela ou pra consulta customizada, respeitando as permissões configuradas na fonte. Nenhuma etapa intermediária de export ou pipeline é necessária.",
                        "options": [
                            {
                                "text": "Pelo conector nativo do BigQuery",
                                "isCorrect": true
                            },
                            {
                                "text": "Exportando a tabela para um CSV antes",
                                "isCorrect": false
                            },
                            {
                                "text": "Pelo Dataflow com um job dedicado",
                                "isCorrect": false
                            },
                            {
                                "text": "Pelo Data Transfer Service agendado",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "O painel precisa cruzar no mesmo gráfico dados do BigQuery com uma planilha do Sheets. Qual recurso do Looker Studio resolve?",
                        "difficulty": "medio",
                        "explanation": "Resolução: blended data combina múltiplas fontes já conectadas dentro do relatório, com a junção configurada na própria tela. Pipeline, repositório de SQL e duplicação de tabela são operações de dados fora da ferramenta de painel.",
                        "options": [
                            {
                                "text": "Blended data combinando as duas fontes",
                                "isCorrect": true
                            },
                            {
                                "text": "Dataflow juntando as fontes num pipeline",
                                "isCorrect": false
                            },
                            {
                                "text": "Dataform versionando a planilha no repositório",
                                "isCorrect": false
                            },
                            {
                                "text": "Tabela duplicada com a planilha carregada junto",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "O painel exige um SQL específico que a seleção simples de tabela não monta. O que usar no conector BigQuery do Looker Studio?",
                        "difficulty": "medio",
                        "explanation": "Resolução: o conector BigQuery aceita colar uma consulta customizada, e o relatório lê o resultado dela como se fosse a tabela. Trocar de conector muda a origem, e pipeline ou export é solução de dados pra um problema de painel.",
                        "options": [
                            {
                                "text": "A opção de consulta customizada com o SQL",
                                "isCorrect": true
                            },
                            {
                                "text": "Trocar o conector do painel para o Cloud SQL",
                                "isCorrect": false
                            },
                            {
                                "text": "Pedir um export CSV para o time de dados",
                                "isCorrect": false
                            },
                            {
                                "text": "Criar um job do Dataflow só para esse painel",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Dois times publicam no Looker Studio painéis sobre a mesma tabela e a receita diverge entre eles. O que explica a divergência e qual o remédio estrutural?",
                        "difficulty": "dificil",
                        "explanation": "Resolução: o Looker Studio não tem modelo central: cada relatório carrega a própria definição de cálculo, então filtros e fórmulas diferentes geram números diferentes. O remédio estrutural é definir a métrica uma vez, no LookML do Looker.",
                        "options": [
                            {
                                "text": "Cada relatório tem query própria; modelar a métrica no Looker",
                                "isCorrect": true
                            },
                            {
                                "text": "O BigQuery retornou valores distintos em cada projeto consultado",
                                "isCorrect": false
                            },
                            {
                                "text": "Um painel leu o cache e o outro a tabela recém atualizada",
                                "isCorrect": false
                            },
                            {
                                "text": "Um time leu uma replicação antiga da mesma tabela",
                                "isCorrect": false
                            }
                        ]
                    }
                ]
            },
            {
                "titulo": "Looker e LookML",
                "blocks": [
                    {
                        "type": "text",
                        "value": "# Looker e LookML\n\nO Looker é a plataforma de BI empresarial do Google Cloud: a diferença pro Looker Studio é o **LookML**, a linguagem que descreve o dado uma vez e vira a fonte única de verdade pra toda a empresa. O exame cita o Looker e pede manipular parâmetros simples de LookML."
                    },
                    {
                        "type": "quote",
                        "value": "A prova cobra o vocabulário: **view** modela a tabela, **dimension** descreve, **measure** agrega, **explore** é a porta de entrada da análise. E a pegadinha número um é trocar dimension por measure."
                    },
                    {
                        "type": "text",
                        "value": "## 1. Looker: BI com modelo no meio\n\nNo Looker, ninguém escreve SQL no painel: o analista de negócio parte de um **Explore** e arrasta campos; o Looker gera a SQL a partir do modelo **LookML** versionado no repositório. A instância corporativa pode rodar como **Looker (Google Cloud core)**, provisionada no seu projeto.\n\nO ganho é a governança: a definição de \"receita líquida\" vive num arquivo, revisada como código. Mudou a regra de negócio? Muda a measure uma vez, e todo painel, agendamento e API que a usam passam a contar a mesma história."
                    },
                    {
                        "type": "text",
                        "value": "## 2. A view: a tabela descrita em LookML\n\nA **view** mapeia uma tabela do BigQuery e declara os campos. Cada campo aponta pro SQL da coluna com `${TABLE}.coluna` ou reaproveita outro campo com `${campo}`. O **explore** expõe a view pro analista e declara os joins entre views com o relacionamento (`relationship: many_to_one` quando vários pedidos têm um cliente)."
                    },
                    {
                        "type": "code",
                        "value": "```lookml\nview: pedidos {\n  sql_table_name: dados.prata_pedidos ;;\n\n  dimension: pedido_id {\n    primary_key: yes\n    type: string\n    sql: ${TABLE}.pedido_id ;;\n  }\n\n  dimension: regiao {\n    type: string\n    sql: ${TABLE}.regiao ;;\n  }\n\n  dimension: valor_pedido {\n    type: number\n    sql: ${TABLE}.valor ;;\n  }\n\n  measure: total_pedidos {\n    type: count\n  }\n\n  measure: receita_total {\n    type: sum\n    sql: ${valor_pedido} ;;\n  }\n}\n\n# explore: a porta de entrada da análise, com o join declarado\nexplore: pedidos {\n  join: clientes {\n    type: left_outer\n    sql_on: ${pedidos.cliente_id} = ${clientes.cliente_id} ;;\n    relationship: many_to_one\n  }\n}\n```"
                    },
                    {
                        "type": "text",
                        "value": "## 3. Dimension descreve, measure agrega\n\nÉ a distinção mais cobrada do módulo:\n\n- **dimension**: atributo descritivo, a coluna tal como é (região, data, categoria, faixa). Serve pra agrupar e filtrar.\n- **measure**: cálculo agregado sobre campos, declarado com `type` de agregação (`sum`, `count`, `count_distinct`, `average`, `max`, `min`).\n\nRegra de leitura rápida na prova: se o campo responde \"quanto\" somando ou contando linhas, é measure; se responde \"qual\" ou \"quando\", é dimension."
                    },
                    {
                        "type": "table",
                        "value": "[[\"Elemento\",\"O que é\",\"Exemplo\"],[\"dimension\",\"atributo descritivo da linha\",\"regiao, categoria, data do pedido\"],[\"measure\",\"agregação declarada no modelo\",\"soma de valor, contagem distinta\"],[\"explore\",\"análise self-service sobre views\",\"pedidos com clientes\"],[\"view\",\"tabela modelada em LookML\",\"dados.prata_pedidos\"]]"
                    },
                    {
                        "type": "text",
                        "value": "## 4. Parameter simples: o usuário escolhe, o LookML troca\n\nO guia do exame pede manipular parâmetros simples de LookML. Um **parameter** declara uma lista de valores permitidos (`allowed_value`) que aparece como filtro no painel; o valor escolhido entra no SQL de um campo via Liquid, com `{% parameter nome %}`.\n\nO uso clássico é granularidade: um parameter com Dia e Mês alimenta a mesma dimension de data, e o leitor troca o eixo do gráfico sem o time duplicar coluna no warehouse."
                    },
                    {
                        "type": "code",
                        "value": "```lookml\nparameter: granularidade {\n  type: unquoted\n  default_value: \"month\"\n  allowed_value: { label: \"Dia\" value: \"day\" }\n  allowed_value: { label: \"Mes\" value: \"month\" }\n}\n\ndimension: periodo_venda {\n  label: \"Periodo da venda\"\n  type: date\n  sql: DATE_TRUNC(${TABLE}.data_pedido,\n       {% parameter granularidade %}) ;;\n}\n```"
                    },
                    {
                        "type": "text",
                        "value": "## 5. A métrica governada\n\nO argumento central do Looker é o que a prova chama de fonte única de verdade: a measure no LookML é a definição oficial. Dashboard, **Look** (uma visual salva), agendamento por e-mail e API consultam a mesma measure; o número do painel do CFO e o do analista coincidem porque são a mesma query gerada a partir do modelo.\n\nO custo dessa governança é disciplina: alguém escreve e mantém o LookML, revisa como código e testa o modelo. É investimento de plataforma, e é por isso que nem toda empresa começa por aí (a próxima aula junta as peças)."
                    },
                    {
                        "type": "quote",
                        "value": "Se a questão mostra dois painéis com números divergentes da mesma métrica e pede a causa raiz, a resposta é falta de definição central: o remédio é modelar no LookML, não ajustar painel por painel."
                    },
                    {
                        "type": "text",
                        "value": "## 6. Resumo da aula\n\n- Looker gera SQL a partir do modelo LookML; o analista usa o Explore.\n- View modela a tabela; dimension descreve; measure agrega com type.\n- Parameter com allowed_value e Liquid troca o cálculo pelo filtro do usuário.\n- A measure é a definição oficial: muda uma vez, vale pra todos os painéis."
                    }
                ],
                "questions": [
                    {
                        "statement": "No LookML, o que é uma measure?",
                        "difficulty": "facil",
                        "explanation": "Resolução: measure é o campo agregado do modelo: soma, contagem ou média declaradas uma vez em LookML. Coluna descritiva é dimension, join fica no explore e a conexão com o BigQuery é outro nível do modelo.",
                        "options": [
                            {
                                "text": "Uma agregação sobre campos, com type como sum ou count",
                                "isCorrect": true
                            },
                            {
                                "text": "Uma coluna descritiva que aparece nos filtros do explore",
                                "isCorrect": false
                            },
                            {
                                "text": "A junção entre duas views declarada no explore",
                                "isCorrect": false
                            },
                            {
                                "text": "A conexão do Looker com o projeto do BigQuery",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "No Looker, onde o analista de negócio monta a própria análise sem escrever LookML?",
                        "difficulty": "facil",
                        "explanation": "Resolução: o Explore é a interface de self-service: o analista combina dimensions e measures do modelo e o Looker gera o SQL. Editar LookML é papel de quem modela, e Dataform e Looker Studio são outras ferramentas.",
                        "options": [
                            {
                                "text": "No Explore, arrastando dimensions e measures",
                                "isCorrect": true
                            },
                            {
                                "text": "No arquivo model do repositório, editando o LookML",
                                "isCorrect": false
                            },
                            {
                                "text": "No Dataform, criando a tabela derivada",
                                "isCorrect": false
                            },
                            {
                                "text": "No conector do Looker Studio com SQL",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "A regra da receita líquida mudou e todos os painéis precisam refletir a mudança. Onde alterar?",
                        "difficulty": "medio",
                        "explanation": "Resolução: a measure é a definição oficial compartilhada por painéis, Looks e API: muda uma vez e propaga pra todos. Editar painel por painel ou consultas espalhadas mantém exatamente o risco de divergência que o modelo existe pra eliminar.",
                        "options": [
                            {
                                "text": "Na measure do LookML, num único lugar",
                                "isCorrect": true
                            },
                            {
                                "text": "Em cada dashboard do Looker, um por um",
                                "isCorrect": false
                            },
                            {
                                "text": "Na consulta customizada de cada relatório Studio",
                                "isCorrect": false
                            },
                            {
                                "text": "Na query agendada que gera a tabela final",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Qual a diferença correta entre dimension e measure?",
                        "difficulty": "medio",
                        "explanation": "Resolução: dimension é o atributo descritivo, como região e data, e measure é a agregação sobre os campos, como soma e contagem. As demais alternativas invertem os papéis ou criam regra de tipo que não existe no LookML.",
                        "options": [
                            {
                                "text": "Dimension descreve; measure agrega valores",
                                "isCorrect": true
                            },
                            {
                                "text": "Dimension calcula totais; measure filtra o explore",
                                "isCorrect": false
                            },
                            {
                                "text": "Dimension é numérica; measure é sempre texto",
                                "isCorrect": false
                            },
                            {
                                "text": "Dimension vem de join; measure vem da view",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "O usuário quer escolher no painel entre eixo diário ou mensal, sem duplicar colunas de data no warehouse. Qual recurso LookML atende?",
                        "difficulty": "dificil",
                        "explanation": "Resolução: o parameter expõe as opções ao usuário e o Liquid injeta o valor escolhido no SQL da dimension, trocando a granularidade sem tocar o warehouse. Duplicar dimensões ou criar derived table resolve com redundância, e measure não guarda data.",
                        "options": [
                            {
                                "text": "Parameter com allowed_value aplicado via Liquid",
                                "isCorrect": true
                            },
                            {
                                "text": "Duas dimensions de data filtradas no dashboard",
                                "isCorrect": false
                            },
                            {
                                "text": "Uma measure de data com drill_fields no explore",
                                "isCorrect": false
                            },
                            {
                                "text": "Derived table com as duas granularidades geradas",
                                "isCorrect": false
                            }
                        ]
                    }
                ]
            },
            {
                "titulo": "Looker ou Looker Studio: quando cada um",
                "blocks": [
                    {
                        "type": "text",
                        "value": "# Looker ou Looker Studio: quando cada um\n\nAs duas ferramentas têm o sobrenome Looker e moram na mesma família de BI do Google Cloud. A prova testa exatamente a fronteira: dado o requisito do cenário, qual delas implementar ou recomendar."
                    },
                    {
                        "type": "quote",
                        "value": "A regra de bolso: **Looker Studio** pra dashboard rápido de análise, sem time de modelagem; **Looker** pra métrica governada e modelada que a empresa inteira usa. Toda questão da família cai num destes dois lados."
                    },
                    {
                        "type": "text",
                        "value": "## 1. Duas ferramentas, propósitos diferentes\n\nO **Looker Studio** é a ferramenta de dashboard: rápida, gratuita na edição básica, conecta no BigQuery e compartilha como um documento do Drive. O **Looker** é a plataforma de BI: modela o dado em LookML, governa a métrica e serve self-service, agendamento e API em cima do modelo.\n\nA prova raramente pergunta recurso por recurso; ela dá um cenário com dois ou três requisitos e espera a ferramenta que atende o requisito dominante. A tabela resume o mapa de decisão."
                    },
                    {
                        "type": "table",
                        "value": "[[\"Requisito do cenário\",\"Ferramenta que atende\"],[\"Dashboard rápido, ad hoc, pra amanhã\",\"Looker Studio\"],[\"Definição única de métrica pra todos os times\",\"Looker com LookML\"],[\"Compartilhar painel como documento do Drive\",\"Looker Studio\"],[\"Self-service sobre modelo auditável\",\"Looker com explores\"],[\"Visual leve em cima da métrica governada\",\"Looker Studio conectado no Looker\"]]"
                    },
                    {
                        "type": "text",
                        "value": "## 2. Quando o Looker Studio ganha\n\nO sinal no enunciado é velocidade e leveza: a diretoria pediu um painel pra reunião de amanhã, o analista quer explorar uma tabela nova, o time de marketing precisa publicar números da campanha sem passar pela fila de dados. Nada precisa de modelo: conecta no BigQuery, monta o gráfico, compartilha o link.\n\nO Looker Studio também é a resposta quando não existe time pra manter LookML. Sem engenharia de dados dedicada, a modelagem central vira gargalo, e o painel autoral é o compromisso honesto com o momento da empresa."
                    },
                    {
                        "type": "text",
                        "value": "## 3. Quando o Looker ganha\n\nO sinal no enunciado é governança e reuso: a métrica precisa ser oficial (CFO e operação citando o mesmo número), o cálculo precisa ser auditável, vários times constroem análises próprias sobre o mesmo modelo, o painel precisa de agendamento confiável ou de embutir em produto.\n\nNesses cenários o custo de modelar se paga: a regra muda uma vez na measure e propaga. É também a resposta quando a pergunta menciona LookML, explore ou definição consistente: essas palavras não existem no vocabulário do Looker Studio."
                    },
                    {
                        "type": "text",
                        "value": "## 4. Os dois juntos: o conector do Looker no Looker Studio\n\nAs ferramentas se conectam: o Looker Studio tem conector nativo pro Looker e consulta um explore do modelo. A empresa governa a métrica no LookML e deixa a visual rápida e autoral no Studio, lendo a measure oficial.\n\nÉ a arquitetura das questões mais difíceis: governança no Looker, agilidade de painel no Looker Studio e uma única definição de cálculo no meio das duas."
                    },
                    {
                        "type": "quote",
                        "value": "Cuidado com as alternativas que invertem os papéis: modelar métricas no Looker Studio não existe, e dashboard rápido via LookML atrasa exatamente o que o cenário pede. Cada ferramenta pelo seu talento."
                    },
                    {
                        "type": "text",
                        "value": "## 5. Resumo da aula\n\n- Looker Studio: rápido, leve e ad hoc; cálculo definido por relatório.\n- Looker: modelo LookML, métrica oficial, self-service, agendamento e API.\n- O requisito dominante decide: prazo e leveza contra governança e reuso.\n- Os dois coexistem: o Studio conectado no explore do Looker usa a métrica oficial."
                    }
                ],
                "questions": [
                    {
                        "statement": "A diretoria pediu pra amanhã um painel com as vendas do mês a partir do BigQuery. Qual ferramenta a prova indica?",
                        "difficulty": "facil",
                        "explanation": "Resolução: prazo curto e painel único é o território do Looker Studio, que conecta no BigQuery e compartilha o link no mesmo dia. Looker exigiria modelagem que o cenário não tem tempo de construir.",
                        "options": [
                            {
                                "text": "Looker Studio, pela montagem rápida",
                                "isCorrect": true
                            },
                            {
                                "text": "Looker, pela modelagem central em LookML",
                                "isCorrect": false
                            },
                            {
                                "text": "Dataform, pela versionação do SQL",
                                "isCorrect": false
                            },
                            {
                                "text": "Dataflow, pelo pipeline em lote",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "A empresa quer uma definição oficial de receita usada por todos os times. Qual ferramenta entrega isso?",
                        "difficulty": "facil",
                        "explanation": "Resolução: a measure do LookML é a definição única, revisada como código, que todos os painéis herdam. Métrica dentro de relatório é cálculo por painel, e views por time multiplicam definições, o oposto de oficial.",
                        "options": [
                            {
                                "text": "Looker, com a measure no LookML",
                                "isCorrect": true
                            },
                            {
                                "text": "Looker Studio, com a métrica no relatório",
                                "isCorrect": false
                            },
                            {
                                "text": "BigQuery, com uma view por time",
                                "isCorrect": false
                            },
                            {
                                "text": "Sheets, com a fórmula do controller",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Qual requisito de cenário aponta pro Looker em vez do Looker Studio?",
                        "difficulty": "medio",
                        "explanation": "Resolução: self-service sobre modelo único e auditável é o papel do LookML, o coração do Looker. Os outros três são casos de dashboard leve e autoral, que é o talento do Looker Studio.",
                        "options": [
                            {
                                "text": "Self-service sobre um modelo único e auditável",
                                "isCorrect": true
                            },
                            {
                                "text": "Painel rápido montado para a reunião semanal",
                                "isCorrect": false
                            },
                            {
                                "text": "Gráfico simples embutido num documento do time",
                                "isCorrect": false
                            },
                            {
                                "text": "Painel público de estatísticas atualizadas",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "O time quer a agilidade de painel do Looker Studio usando a métrica já governada no LookML. Qual caminho?",
                        "difficulty": "medio",
                        "explanation": "Resolução: o conector do Looker no Looker Studio consulta o explore e lê as measures oficiais, unindo painel ágil e métrica governada. Reescrever ou duplicar a definição quebra a governança, e exportar CSV congela o dado.",
                        "options": [
                            {
                                "text": "Conectar o Looker Studio no explore do Looker",
                                "isCorrect": true
                            },
                            {
                                "text": "Reescrever a métrica dentro do painel do Studio",
                                "isCorrect": false
                            },
                            {
                                "text": "Duplicar a view LookML no repositório do Studio",
                                "isCorrect": false
                            },
                            {
                                "text": "Exportar o explore para CSV e subir no painel",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Cenário: marketing publica campanhas no Looker Studio e o financeiro governa a receita no Looker; o CFO passou a exigir o mesmo número nos dois ambientes. Qual mudança resolve?",
                        "difficulty": "dificil",
                        "explanation": "Resolução: o conector do Looker no Looker Studio faz os painéis de marketing lerem a measure oficial do explore, com um único número nos dois ambientes. Recalcular fora do modelo ou padronizar na ferramenta sem modelo multiplica definições, e manter dois valores é o problema, não a solução.",
                        "options": [
                            {
                                "text": "Apontar os painéis de marketing pro explore do Looker",
                                "isCorrect": true
                            },
                            {
                                "text": "Padronizar tudo no Looker Studio com métrica recalculada",
                                "isCorrect": false
                            },
                            {
                                "text": "Recalcular a receita no BigQuery para cada painel",
                                "isCorrect": false
                            },
                            {
                                "text": "Explicar ao CFO as duas fontes e manter como está",
                                "isCorrect": false
                            }
                        ]
                    }
                ]
            }
        ]
    },
    {
        "titulo": "Módulo 5 - Machine learning no BigQuery",
        "aulas": [
            {
                "titulo": "O ciclo de um projeto de ML",
                "blocks": [
                    {
                        "type": "text",
                        "value": "# O ciclo de um projeto de ML\n\nA última fatia de análise do exame não pede que você treine redes profundas: pede que você conduza um modelo de ponta a ponta, da definição do problema até a previsão, sabendo em que serviço do Google Cloud cada etapa vive. Esta aula monta o mapa; as próximas descem nos detalhes do BigQuery ML, do AutoML e dos modelos remotos."
                    },
                    {
                        "type": "quote",
                        "value": "A prova cobra o ciclo como sequência: **coletar, preparar, treinar, avaliar e servir/prever**. A pegadinha clássica é trocar a ordem das etapas ou associar o serviço errado a cada uma."
                    },
                    {
                        "type": "text",
                        "value": "## 1. As cinco etapas do ciclo\n\nO guia do exame descreve o trabalho de ML como um ciclo, não como um comando isolado. Cada etapa entrega insumo pra próxima:\n\n1. **Coletar**: trazer o dado das origens pro lugar onde será trabalhado.\n2. **Preparar**: limpar, unificar e transformar colunas em **features**, as variáveis que o modelo usa pra aprender.\n3. **Treinar**: ajustar um modelo ao histórico, minimizando o erro entre previsão e valor real.\n4. **Avaliar**: medir o modelo em dados que ele não viu no treino.\n5. **Servir/prever**: aplicar o modelo ao dado novo e gerar valor de negócio."
                    },
                    {
                        "type": "table",
                        "value": "[[\"Etapa\",\"O que acontece\",\"Onde vive no Google Cloud\"],[\"Coletar\",\"trazer o dado das origens\",\"Cloud Storage, Dataflow, Transfer Service\"],[\"Preparar\",\"limpar, unificar e criar features\",\"BigQuery com SQL, Dataflow, Data Fusion\"],[\"Treinar\",\"ajustar o modelo ao histórico\",\"BigQuery ML, AutoML\"],[\"Avaliar\",\"medir em dados que o modelo não viu\",\"ML.EVALUATE, console do AutoML\"],[\"Servir e prever\",\"gerar previsão pro dado novo\",\"ML.PREDICT, endpoint de previsão\"]]"
                    },
                    {
                        "type": "text",
                        "value": "## 2. Coletar e preparar\n\nColeta e preparação são os módulos 1 a 3 desta trilha em ação: arquivos e APIs chegam ao **Cloud Storage** ou direto ao BigQuery, pipelines de **Dataflow** ou **Cloud Data Fusion** normalizam em fluxo, e o **ELT** com SQL dentro do warehouse gera as tabelas de treino. Na prática, a preparação concentra a maior parte do tempo do projeto: é nela que se decide o que entra como feature, como tratar nulo e duplicata, e de que janela temporal cada linha pode usar.\n\nO teste mental pra feature: ela precisa existir **no momento da previsão**. Prever cancelamento usando a data do cancelamento é o erro clássico de **vazamento de dados**, quando uma coluna que só existe depois do evento vaza pro treino e infla a métrica."
                    },
                    {
                        "type": "quote",
                        "value": "Regra que a prova repete em cenário: a qualidade do modelo nasce da qualidade do dado de treino. Preparação malfeita não se conserta com modelo mais sofisticado."
                    },
                    {
                        "type": "text",
                        "value": "## 3. Treinar\n\nTreinar é o algoritmo ajustar parâmetros ao histórico. No Google Cloud de dados, três caminhos:\n\n- **BigQuery ML**: um `CREATE MODEL` em SQL, treinando onde o dado já vive. Aula 2.\n- **AutoML**: treino guiado por interface, sem código. Aula 4.\n- **Treino customizado**: código próprio em contêineres, fora do escopo da prova ADP.\n\nA decisão cai no exame como cenário: dado no warehouse e time que escreve SQL apontam pro BigQuery ML; time sem código ou dado de imagem aponta pro AutoML."
                    },
                    {
                        "type": "text",
                        "value": "## 4. Avaliar\n\nModelo que decora o treino não serve: o que se mede é a **generalização**, sempre em dados que ficaram de fora do ajuste. Por isso o treino separa uma fatia do próprio dado pra avaliação (o `data_split_method` da aula 3), e as métricas dependem da forma do problema: erro médio na regressão, precisão e recall na classificação, coesão dos grupos no agrupamento."
                    },
                    {
                        "type": "text",
                        "value": "## 5. Servir e prever\n\nA previsão tem dois ritmos. Em **lote**, o modelo roda sobre uma tabela inteira: um `ML.PREDICT` classifica os clientes do mês num job SQL, sem servidor nenhum. **Online**, a previsão responde em milissegundos pra uma aplicação, e o modelo vive atrás de um endpoint de previsão. A prova ADP concentra no lote dentro do BigQuery, mas cobra o conceito: prever é etapa distinta do treinar."
                    },
                    {
                        "type": "code",
                        "value": "```sql\n-- Preparação: a feature de média móvel nasce junto do dado, no warehouse\nCREATE OR REPLACE TABLE dados.features_vendas AS\nSELECT\n  loja_id,\n  DATE(data_venda) AS dia,\n  SAFE_CAST(valor AS NUMERIC) AS valor_dia,\n  AVG(valor) OVER (\n    PARTITION BY loja_id\n    ORDER BY DATE(data_venda)\n    ROWS BETWEEN 6 PRECEDING AND 1 PRECEDING\n  ) AS media_7_dias\nFROM dados.bronze_vendas\nWHERE valor IS NOT NULL;\n```"
                    },
                    {
                        "type": "text",
                        "value": "## 6. Resumo da aula\n\n- Ciclo: coletar, preparar, treinar, avaliar, servir/prever, nessa ordem.\n- Coletar e preparar vivem no storage e no warehouse; é onde o tempo realmente vai.\n- Treinar tem três caminhos; a prova foca em BigQuery ML e AutoML.\n- Avaliar é medir em dados não vistos; prever é etapa separada do treino."
                    }
                ],
                "questions": [
                    {
                        "statement": "Qual sequência descreve o ciclo de um projeto de ML como o exame apresenta?",
                        "difficulty": "facil",
                        "explanation": "Resolução: o ciclo segue coletar, preparar, treinar, avaliar e servir/prever, nessa ordem. As demais trocam etapas de lugar ou misturam tarefas de pipeline de dados que não fazem parte do ciclo de ML.",
                        "options": [
                            {
                                "text": "Coletar, preparar, treinar, avaliar e servir",
                                "isCorrect": true
                            },
                            {
                                "text": "Coletar, treinar, avaliar, exportar e visualizar",
                                "isCorrect": false
                            },
                            {
                                "text": "Preparar, coletar, inferir, treinar e arquivar",
                                "isCorrect": false
                            },
                            {
                                "text": "Ingerir, agendar, monitorar, particionar e arquivar",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "O time analisa vendas no BigQuery, escreve SQL todos os dias e quer um modelo de regressão sem exportar nada. Qual serviço a prova indica?",
                        "difficulty": "facil",
                        "explanation": "Resolução: com o dado no warehouse e um time de SQL, o BigQuery ML treina com um CREATE MODEL sem mover nada. Dataflow e Colab exigiriam exportar o dado; Cloud SQL não é ferramenta de ML.",
                        "options": [
                            {
                                "text": "BigQuery ML com CREATE MODEL",
                                "isCorrect": true
                            },
                            {
                                "text": "Dataflow treinando num pipeline próprio",
                                "isCorrect": false
                            },
                            {
                                "text": "Colab Enterprise treinando com exportação",
                                "isCorrect": false
                            },
                            {
                                "text": "Cloud SQL com funções estatísticas do banco",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Ao mapear o ciclo nos serviços do Google Cloud, qual par etapa e serviço está correto?",
                        "difficulty": "medio",
                        "explanation": "Resolução: o Storage Transfer Service é serviço de ingestão de arquivos, etapa de coletar. ML.PREDICT gera previsões e o Model Registry versiona modelos; nenhum dos dois prepara features nem avalia.",
                        "options": [
                            {
                                "text": "Coletar arquivos de origens: Storage Transfer Service",
                                "isCorrect": true
                            },
                            {
                                "text": "Avaliar as métricas do modelo: Storage Transfer Service",
                                "isCorrect": false
                            },
                            {
                                "text": "Servir previsões em lote: Model Registry",
                                "isCorrect": false
                            },
                            {
                                "text": "Preparar features de treino: ML.PREDICT",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "O que caracteriza uma avaliação honesta do modelo dentro do ciclo de ML?",
                        "difficulty": "medio",
                        "explanation": "Resolução: avaliar é medir o modelo em dados que ficaram fora do ajuste, o que revela generalização. Métrica calculada no próprio treino infla o resultado; publicar previsão ou medir tempo de treino não avalia qualidade.",
                        "options": [
                            {
                                "text": "Medir métricas em dados que o modelo não viu no treino",
                                "isCorrect": true
                            },
                            {
                                "text": "Medir métricas no mesmo conjunto usado pra ajustar o modelo",
                                "isCorrect": false
                            },
                            {
                                "text": "Gerar previsões de produção e publicar direto no painel",
                                "isCorrect": false
                            },
                            {
                                "text": "Comparar o tempo de treino com o volume processado",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Um modelo de cancelamento obteve acurácia altíssima usando como feature a coluna data_do_cancelamento, mas falhou em produção. Qual diagnóstico a prova espera?",
                        "difficulty": "dificil",
                        "explanation": "Resolução: a data_do_cancelamento só é preenchida quando o cliente cancela; usar a consequência pra prever o próprio evento é vazamento de dados. Underfitting derrubaria também a métrica de treino, e split maior não conserta feature que não existe na hora da previsão.",
                        "options": [
                            {
                                "text": "Vazamento de dados: a feature só existe depois do evento",
                                "isCorrect": true
                            },
                            {
                                "text": "Underfitting: o modelo simples demais pra relação complexa",
                                "isCorrect": false
                            },
                            {
                                "text": "Split incorreto: falta reservar fração maior pra avaliação",
                                "isCorrect": false
                            },
                            {
                                "text": "Dado desbalanceado: faltam exemplos da classe majoritária",
                                "isCorrect": false
                            }
                        ]
                    }
                ]
            },
            {
                "titulo": "BigQuery ML: criar e treinar",
                "blocks": [
                    {
                        "type": "text",
                        "value": "# BigQuery ML: criar e treinar\n\nO BigQuery ML (BQML) é a resposta do warehouse ao ciclo da aula passada: criar, treinar e usar um modelo com a mesma instrução que o time já escreve todos os dias, o SQL. Esta aula destrincha o `CREATE MODEL`, as OPTIONS de treino e a cláusula TRANSFORM."
                    },
                    {
                        "type": "quote",
                        "value": "Frase que a prova repete: com BQML **o modelo vai até o dado**, que não sai do warehouse. Cenários de exportar treino pra outro lugar quase sempre apontam pro BQML."
                    },
                    {
                        "type": "text",
                        "value": "## 1. O problema que o BQML resolve\n\nAntes do BQML, treinar sobre dado do BigQuery seguia um roteiro caro: exportar o dado, treinar fora (Python, cluster, notebook) e importar o modelo de volta. Cada passo movia bytes, exigia outra skill e atrasava a iteração.\n\nO BQML inverte a lógica: a query de treino roda **dentro do BigQuery**, o modelo fica guardado como objeto do dataset e quem escreve SQL opera o ciclo inteiro. Pra prova, guarde a associação: dado no BigQuery e time de SQL é BQML."
                    },
                    {
                        "type": "text",
                        "value": "## 2. Anatomia do CREATE MODEL\n\nUm `CREATE MODEL` tem três partes: o nome do modelo no dataset, a lista de `OPTIONS` que configura o algoritmo e, depois do `AS`, a query que entrega os dados de treino. O alvo do aprendizado é apontado em `input_label_cols`; as demais colunas do SELECT entram como features."
                    },
                    {
                        "type": "code",
                        "value": "```sql\n-- Treino de classificação: o alvo é a coluna cancelou\nCREATE OR REPLACE MODEL dados.modelo_cancelamento\nOPTIONS (\n  model_type = 'logistic_reg',\n  input_label_cols = ['cancelou'],\n  data_split_method = 'AUTO_SPLIT'\n) AS\nSELECT\n  meses_contrato,\n  plano,\n  valor_mensal,\n  reclamacoes_90d,\n  cancelou\nFROM dados.prd_assinaturas\nWHERE data_assinatura < CURRENT_DATE();\n```"
                    },
                    {
                        "type": "text",
                        "value": "## 3. O model_type define o problema\n\nA opção central é a `model_type`, que escolhe a família do modelo pela forma do problema. A prova cobra as três famílias básicas: classificação, regressão e agrupamento."
                    },
                    {
                        "type": "table",
                        "value": "[[\"model_type\",\"Problema\",\"Alvo (label)\",\"Pergunta típica\"],[\"logistic_reg\",\"classificação\",\"categórica\",\"este cliente vai cancelar a assinatura?\"],[\"linear_reg\",\"regressão\",\"numérica\",\"qual a receita prevista da loja amanhã?\"],[\"kmeans\",\"agrupamento\",\"não usa label\",\"quais segmentos naturais de cliente existem?\"]]"
                    },
                    {
                        "type": "text",
                        "value": "## 4. Agrupamento com kmeans\n\nQuando não existe variável alvo, o problema é **não supervisionado**: o `kmeans` agrupa linhas parecidas e você define quantos grupos em `num_clusters`. Não há `input_label_cols`, porque não existe resposta certa a aprender; a avaliação mede coesão e separação dos grupos."
                    },
                    {
                        "type": "code",
                        "value": "```sql\n-- Segmentação de clientes sem variável alvo\nCREATE MODEL dados.segmenta_clientes\nOPTIONS (\n  model_type = 'kmeans',\n  num_clusters = 4\n) AS\nSELECT idade, gasto_mensal, visitas_30d\nFROM dados.prd_clientes;\n```"
                    },
                    {
                        "type": "text",
                        "value": "## 5. Options de treino que a prova cita\n\n- `model_type`: a família do algoritmo.\n- `input_label_cols`: a coluna alvo que o modelo aprende a prever.\n- `data_split_method`: como o treino separa a fatia de avaliação; `AUTO_SPLIT` é o padrão e a aula próxima detalha.\n- `num_clusters`: quantidade de grupos no `kmeans`."
                    },
                    {
                        "type": "text",
                        "value": "## 6. Feature engineering e a cláusula TRANSFORM\n\nO BQML já faz boa parte do pré-processamento sozinho: codifica colunas categóricas e trata nulos conforme a família do modelo. Quando a transformação precisa ser explícita, a cláusula **TRANSFORM** declara as expressões dentro do próprio CREATE MODEL: bucketização com `ML.BUCKETIZE`, cruzamento de categorias com `ML.FEATURE_CROSS`, casts e normalizações.\n\nO ganho decisivo: as transformações ficam **salvas com o modelo**. Na inferência, o `ML.PREDICT` aplica tudo de novo nas tabelas novas, sem ninguém reescrever a receita."
                    },
                    {
                        "type": "code",
                        "value": "```sql\nCREATE OR REPLACE MODEL dados.modelo_churn\nTRANSFORM (\n  ML.BUCKETIZE(meses_contrato, [0, 6, 12, 24]) AS faixa_contrato,\n  ML.FEATURE_CROSS(STRUCT(plano, regiao)) AS plano_x_regiao,\n  cancelou\n)\nOPTIONS (\n  model_type = 'logistic_reg',\n  input_label_cols = ['cancelou']\n) AS\nSELECT * FROM dados.prd_assinaturas;\n```"
                    },
                    {
                        "type": "quote",
                        "value": "Pegadinha recorrente: transformação calculada num CREATE TABLE antes do treino não acompanha o modelo, e quem inferiu precisa reproduzi-la na mão. Com TRANSFORM, o preprocessing viaja com o modelo."
                    },
                    {
                        "type": "text",
                        "value": "## 7. Resumo da aula\n\n- CREATE MODEL nome OPTIONS(...) AS SELECT: treino em SQL dentro do warehouse.\n- model_type pela forma do problema: logistic_reg, linear_reg, kmeans.\n- input_label_cols aponta o alvo; kmeans não tem alvo.\n- TRANSFORM grava o preprocessing no modelo e o reaplica na inferência."
                    }
                ],
                "questions": [
                    {
                        "statement": "Qual model_type treina um modelo pra responder se um cliente vai cancelar a assinatura, resposta sim ou não?",
                        "difficulty": "facil",
                        "explanation": "Resolução: alvo categórico binário é classificação, logo logistic_reg. linear_reg prevê valor numérico, kmeans agrupa sem alvo e AUTO_SPLIT é option de divisão de treino, não modelo.",
                        "options": [
                            {
                                "text": "logistic_reg",
                                "isCorrect": true
                            },
                            {
                                "text": "linear_reg",
                                "isCorrect": false
                            },
                            {
                                "text": "kmeans",
                                "isCorrect": false
                            },
                            {
                                "text": "AUTO_SPLIT",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Qual é a vantagem central do BigQuery ML que a prova repete em cenários?",
                        "difficulty": "facil",
                        "explanation": "Resolução: o BQML cria e treina o modelo onde o dado já vive, com uma instrução SQL, sem exportação. Não há gratuidade automática, não é ferramenta de streaming nem de visualização.",
                        "options": [
                            {
                                "text": "Treinar sem mover o dado do warehouse",
                                "isCorrect": true
                            },
                            {
                                "text": "Treinar modelos sem nenhum custo de computação",
                                "isCorrect": false
                            },
                            {
                                "text": "Substituir o Dataflow em pipelines de streaming",
                                "isCorrect": false
                            },
                            {
                                "text": "Gerar dashboards sem escrever consultas SQL",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "No CREATE MODEL do BQML, o que a option input_label_cols define?",
                        "difficulty": "medio",
                        "explanation": "Resolução: input_label_cols aponta o alvo, a variável resposta que o modelo aprende; as features são as demais colunas do SELECT. A fração de avaliação vem de data_split_eval_fraction e nulos não são descartados por essa option.",
                        "options": [
                            {
                                "text": "A coluna alvo que o modelo deve prever",
                                "isCorrect": true
                            },
                            {
                                "text": "As colunas que entram como features do treino",
                                "isCorrect": false
                            },
                            {
                                "text": "A fração do dado reservada pra avaliação",
                                "isCorrect": false
                            },
                            {
                                "text": "As colunas descartadas por valores nulos no treino",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "O marketing quer segmentar clientes por comportamento de compra, mas os dados não têm variável alvo. Qual model_type resolve?",
                        "difficulty": "medio",
                        "explanation": "Resolução: kmeans é aprendizado não supervisionado: agrupa linhas parecidas sem variável alvo. logistic_reg e linear_reg precisam de label e TRANSFORM é cláusula de transformação, não modelo.",
                        "options": [
                            {
                                "text": "kmeans, que agrupa sem label",
                                "isCorrect": true
                            },
                            {
                                "text": "logistic_reg, que descobre grupos sozinho",
                                "isCorrect": false
                            },
                            {
                                "text": "linear_reg, que prevê o grupo de cada cliente",
                                "isCorrect": false
                            },
                            {
                                "text": "TRANSFORM, que cria a coluna de segmento",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Por que declarar as transformações na cláusula TRANSFORM do CREATE MODEL, em vez de calcular as colunas num CREATE TABLE antes do treino?",
                        "difficulty": "dificil",
                        "explanation": "Resolução: com TRANSFORM o preprocessing fica salvo no modelo e é reaplicado automaticamente na inferência. Sem a cláusula, quem chama ML.PREDICT precisa reproduzir as mesmas transformações na mão em cada tabela nova, com risco de divergência.",
                        "options": [
                            {
                                "text": "O modelo guarda as transformações e as reaplica no ML.PREDICT",
                                "isCorrect": true
                            },
                            {
                                "text": "O treino fica mais rápido porque roda só nas colunas numéricas",
                                "isCorrect": false
                            },
                            {
                                "text": "A cláusula dispensa escolher o model_type nas OPTIONS",
                                "isCorrect": false
                            },
                            {
                                "text": "As colunas calculadas antes ocupam menos armazenamento",
                                "isCorrect": false
                            }
                        ]
                    }
                ]
            },
            {
                "titulo": "Avaliar e inferir com SQL",
                "blocks": [
                    {
                        "type": "text",
                        "value": "# Avaliar e inferir com SQL\n\nTreinar é metade do trabalho; a prova cobra o fechamento do ciclo com duas funções: `ML.EVALUATE` pra medir o modelo e `ML.PREDICT` pra gerar previsão, tudo em SQL. Esta aula também esclarece como o próprio treino separa os dados de avaliação."
                    },
                    {
                        "type": "quote",
                        "value": "Memorize o par: **ML.EVALUATE mede, ML.PREDICT infere**. E o split entre treino e avaliação vem do `data_split_method` no CREATE MODEL, não de tabelas montadas à mão."
                    },
                    {
                        "type": "text",
                        "value": "## 1. ML.EVALUATE\n\nA função recebe o modelo e devolve as métricas de qualidade. Chamada sem dados, ela avalia na fatia de avaliação que o próprio treino reservou; chamada com uma tabela ou query, avalia nessas linhas."
                    },
                    {
                        "type": "code",
                        "value": "```sql\n-- Métricas do modelo na fatia de avaliação separada no treino\nSELECT *\nFROM ML.EVALUATE(MODEL dados.modelo_cancelamento);\n```"
                    },
                    {
                        "type": "text",
                        "value": "As métricas mudam com a família do modelo: não existe métrica única de qualidade. A tabela organiza o que esperar em cada caso."
                    },
                    {
                        "type": "table",
                        "value": "[[\"Família do modelo\",\"Métricas que aparecem\",\"Leitura rápida\"],[\"logistic_reg\",\"precision, recall, accuracy, roc_auc\",\"acerto e equilíbrio da classificação\"],[\"linear_reg\",\"mean_absolute_error, r2_score\",\"distância do valor previsto ao real\"],[\"kmeans\",\"davies_bouldin, distância média\",\"coesão e separação dos grupos\"]]"
                    },
                    {
                        "type": "text",
                        "value": "## 2. data_split_method\n\nPra avaliar honestamente, parte do dado fica fora do ajuste. O `data_split_method` controla isso no próprio treino:\n\n- `AUTO_SPLIT`: padrão; separa treino e avaliação automaticamente.\n- `RANDOM`: sorteio aleatório nas frações configuradas.\n- `SEQ`: divisão sequencial por uma coluna ordenada (`data_split_col`), ideal pra série temporal, onde o futuro não pode treinar o passado.\n- `CUSTOM`: a própria coluna `data_split_col` marca com 0 e 1 qual linha é treino e qual é avaliação.\n- `NO_SPLIT`: usa tudo no treino; a avaliação fica por sua conta, com dados externos.\n\nA fração de avaliação se ajusta em `data_split_eval_fraction`."
                    },
                    {
                        "type": "text",
                        "value": "## 3. Avaliando em dados novos\n\nQuando o treino usou NO_SPLIT, ou quando se quer medir o comportamento num mês que ficou fora do ajuste, o `ML.EVALUATE` aceita a tabela ou query de avaliação como segundo argumento."
                    },
                    {
                        "type": "code",
                        "value": "```sql\n-- Avaliar o modelo nos dados de dezembro, fora do treino\nSELECT *\nFROM ML.EVALUATE(\n  MODEL dados.modelo_cancelamento,\n  (SELECT * FROM dados.assinaturas_dez)\n);\n```"
                    },
                    {
                        "type": "text",
                        "value": "## 4. ML.PREDICT\n\nA inferência em lote é um SELECT: o modelo recebe a tabela nova e devolve as linhas originais acrescidas das colunas previstas, com o prefixo `predicted_`. Como a previsão é SQL, ela entra em qualquer lugar que SQL entra: dashboard, tabela de resultado, pipeline agendado. O modelo treinado não precisa de servidor pra isso; o próprio warehouse executa a inferência em lote."
                    },
                    {
                        "type": "code",
                        "value": "```sql\nSELECT\n  cliente_id,\n  plano,\n  predicted_cancelou,\n  predicted_label_probs\nFROM ML.PREDICT(\n  MODEL dados.modelo_cancelamento,\n  TABLE dados.assinaturas_dez\n);\n```"
                    },
                    {
                        "type": "quote",
                        "value": "Cenário que a prova adora: modelo ótimo no treino e ruim em produção. A resposta passa por avaliar em dados não vistos: split sequencial quando há temporalidade, ou avaliação explícita numa janela fora do treino."
                    },
                    {
                        "type": "text",
                        "value": "## 5. Iterar comparando avaliações\n\nO ciclo vivo é iterar: feature nova, retreino, avaliação, comparação. Guarde as métricas de cada versão e escolha por critério de negócio: recall maior quando falso negativo custa caro, erro médio menor na regressão, grupos mais coesos no kmeans. Iteração sem avaliação padronizada é chute."
                    },
                    {
                        "type": "text",
                        "value": "## 6. Resumo da aula\n\n- ML.EVALUATE mede o modelo; ML.PREDICT gera previsão sobre tabela nova.\n- As métricas dependem da família: erro na regressão, precisão e recall na classificação.\n- data_split_method separa treino e avaliação no próprio CREATE MODEL.\n- Avaliação externa: ML.EVALUATE com a query de avaliação como segundo argumento."
                    }
                ],
                "questions": [
                    {
                        "statement": "Qual função do BigQuery ML devolve as métricas de qualidade de um modelo treinado?",
                        "difficulty": "facil",
                        "explanation": "Resolução: ML.EVALUATE devolve as métricas do modelo, como precision e recall na classificação. ML.PREDICT gera previsões e ML.TRAINING_INFO mostra a evolução das iterações de treino.",
                        "options": [
                            {
                                "text": "ML.EVALUATE",
                                "isCorrect": true
                            },
                            {
                                "text": "ML.PREDICT",
                                "isCorrect": false
                            },
                            {
                                "text": "ML.TRAINING_INFO",
                                "isCorrect": false
                            },
                            {
                                "text": "ML.CONFUSION_MATRIX",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Como gerar, com SQL, as previsões de um modelo BQML sobre uma tabela de clientes novos?",
                        "difficulty": "facil",
                        "explanation": "Resolução: ML.PREDICT recebe o modelo e a tabela de dados novos e devolve as colunas previstas. ML.EVALUATE mede métricas e rodar o CREATE MODEL de novo seria retreinar o modelo.",
                        "options": [
                            {
                                "text": "Chamar ML.PREDICT apontando o MODEL e a TABLE nova",
                                "isCorrect": true
                            },
                            {
                                "text": "Chamar ML.EVALUATE passando a tabela de clientes novos",
                                "isCorrect": false
                            },
                            {
                                "text": "Reexecutar o CREATE MODEL com a tabela nova no SELECT",
                                "isCorrect": false
                            },
                            {
                                "text": "Exportar o modelo e consultar com um SELECT comum",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Como reservar parte do dado pra avaliação no BigQuery ML, sem criar tabelas separadas à mão?",
                        "difficulty": "medio",
                        "explanation": "Resolução: data_split_method define como o próprio treino separa a fatia de avaliação, com AUTO_SPLIT por padrão. A coluna data_split_col só entra nos métodos que a exigem e ML.EVALUATE não tem option de split.",
                        "options": [
                            {
                                "text": "data_split_method no CREATE MODEL",
                                "isCorrect": true
                            },
                            {
                                "text": "ML.EVALUATE com a opção NO_SPLIT",
                                "isCorrect": false
                            },
                            {
                                "text": "Uma scheduled query que divide a tabela",
                                "isCorrect": false
                            },
                            {
                                "text": "data_split_col obrigatória em todo treino",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Qual métrica pode aparecer na avaliação de um modelo linear_reg?",
                        "difficulty": "medio",
                        "explanation": "Resolução: mean_absolute_error mede a distância média entre previsto e real, métrica de regressão do linear_reg. precision e roc_auc avaliam classificação e davies_bouldin avalia clusters do kmeans.",
                        "options": [
                            {
                                "text": "mean_absolute_error",
                                "isCorrect": true
                            },
                            {
                                "text": "precision",
                                "isCorrect": false
                            },
                            {
                                "text": "roc_auc",
                                "isCorrect": false
                            },
                            {
                                "text": "davies_bouldin_index",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "O time treinou com data_split_method = 'NO_SPLIT' e agora precisa medir o modelo nos dados de dezembro. Qual chamada mede esse modelo nessas linhas?",
                        "difficulty": "dificil",
                        "explanation": "Resolução: ML.EVALUATE aceita tabela ou query como segundo argumento e avalia o modelo nessas linhas, o caminho certo quando o treino usou NO_SPLIT. Chamada sem argumento avaliaria o split interno do treino, que aqui não existe, e ML.PREDICT gera previsões, não métricas.",
                        "options": [
                            {
                                "text": "ML.EVALUATE com uma query de dezembro como segundo argumento",
                                "isCorrect": true
                            },
                            {
                                "text": "ML.PREDICT com a query de dezembro e ler o retorno como nota",
                                "isCorrect": false
                            },
                            {
                                "text": "ML.EVALUATE sem argumentos, pois ele acha o último split usado",
                                "isCorrect": false
                            },
                            {
                                "text": "CREATE MODEL de novo com a tabela de dezembro e mesmo nome",
                                "isCorrect": false
                            }
                        ]
                    }
                ]
            },
            {
                "titulo": "AutoML e Model Registry",
                "blocks": [
                    {
                        "type": "text",
                        "value": "# AutoML e Model Registry\n\nNem todo time que precisa de modelo escreve SQL ou Python. O AutoML treina modelos pela interface, e o Model Registry versiona o resultado. A prova cobra os dois como complementos do BigQuery ML, não como concorrentes dele."
                    },
                    {
                        "type": "quote",
                        "value": "Decisão de cenário: **BQML quando o time escreve SQL e o dado está no warehouse; AutoML quando o time quer interface sem código ou o dado é de imagem**. Registro e versão de modelo vivem no Agent Platform Model Registry."
                    },
                    {
                        "type": "text",
                        "value": "## 1. AutoML: treino guiado pela interface\n\nO AutoML é a família de treino sem código: você aponta o dado, marca a coluna alvo e a interface cuida da engenharia de features, testa combinações de algoritmos e devolve um modelo treinado com métricas prontas. Ele cobre dados **tabulares** (AutoML Tables), **imagem** e **texto**. Esse treino sem código vive hoje no console da Gemini Enterprise Agent Platform, que em abril de 2026 absorveu os serviços de IA do Google Cloud.\n\nO AutoML não mudou de nome na absorção: continua sendo o caminho de interface pra quem não escreve código."
                    },
                    {
                        "type": "text",
                        "value": "## 2. Do BigQuery pro AutoML\n\nO AutoML Tables aceita como origem justamente uma tabela do BigQuery: você seleciona o dataset, marca a coluna alvo e o serviço cuida do resto, do pré-processamento à busca do melhor modelo. Ou seja, o mesmo warehouse que treina no BQML alimenta o AutoML quando o cenário pede interface."
                    },
                    {
                        "type": "text",
                        "value": "## 3. AutoML ou BigQuery ML\n\nOs dois treinam modelo sobre dado tabular; a diferença é quem opera e o que se ganha com cada um. A tabela resume os critérios que o exame usa."
                    },
                    {
                        "type": "table",
                        "value": "[[\"Critério\",\"BigQuery ML\",\"AutoML\"],[\"Quem opera\",\"analista que escreve SQL\",\"quem prefere interface sem código\"],[\"Onde o dado treina\",\"dentro do próprio BigQuery\",\"importado pro serviço de treino\"],[\"Tipos de dado\",\"tabelas já modeladas no warehouse\",\"tabelas, imagens e texto rotulado\"],[\"Melhor quando\",\"o dado já está no warehouse\",\"time sem código ou dado de imagem\"]]"
                    },
                    {
                        "type": "quote",
                        "value": "Na dúvida da prova, procure a skill do time no enunciado: analista de SQL com dado no BigQuery é BQML; time de negócio sem código, ou foto de produto pra classificar, é AutoML."
                    },
                    {
                        "type": "text",
                        "value": "## 4. Onde versionar: o Model Registry\n\nModelo treinado é artefato que evolui: features novas, retreino mensal, experimento fracassado. O **Agent Platform Model Registry** (antes Vertex AI Model Registry) centraliza os modelos com **versões**: cada treino registrado cria uma versão nova do mesmo modelo, com metadados e estágio de vida, num lugar só pra times diferentes encontrarem."
                    },
                    {
                        "type": "text",
                        "value": "## 5. Registrando um modelo do BQML\n\nO BQML registra direto no registry no momento do treino com duas options: `model_registry` ativa o registro e `model_registry_id` dá o nome do modelo lá dentro. O treino usa uma connection com a permissão de registro, criada como a da aula 5."
                    },
                    {
                        "type": "code",
                        "value": "```sql\n-- Treinar e registrar no Model Registry na mesma instrução\nCREATE OR REPLACE MODEL dados.modelo_churn_v2\nOPTIONS (\n  model_type = 'logistic_reg',\n  input_label_cols = ['churn'],\n  model_registry = 'vertex_ai',\n  model_registry_id = 'churn_classifier'\n) AS\nSELECT * FROM dados.features_churn;\n```"
                    },
                    {
                        "type": "text",
                        "value": "Terminado o treino, o modelo aparece no registry com o ID definido, sem passo manual de exportação. Quem consome o modelo (pipeline, endpoint, auditoria) encontra a versão certa pelo registry em vez de caçar modelos espalhados por datasets."
                    },
                    {
                        "type": "text",
                        "value": "## 6. Versões, estágios e rollback\n\nRetreinar com o mesmo `model_registry_id` cria uma **nova versão** em vez de sobrescrever a anterior. Você compara versões pelas métricas, promove uma pra produção e volta pra anterior se a nova piorar, sem retreinar nada. É o versionamento de código aplicado ao artefato de ML."
                    },
                    {
                        "type": "text",
                        "value": "## 7. Resumo da aula\n\n- AutoML: treino sem código pela interface, pra tabelas, imagem e texto.\n- A origem pode ser tabela do próprio BigQuery.\n- BQML quando há SQL e dado no warehouse; AutoML sem código ou pra imagem.\n- model_registry e model_registry_id registram no treino; cada retreino gera versão nova."
                    }
                ],
                "questions": [
                    {
                        "statement": "Um time sem ninguém que escreve código precisa treinar um modelo tabular usando interface gráfica. Qual caminho?",
                        "difficulty": "facil",
                        "explanation": "Resolução: AutoML é o treino guiado por interface, pensado pra quem não programa. BQML exige SQL, Dataflow é pipeline de dados e o Model Registry versiona modelos prontos.",
                        "options": [
                            {
                                "text": "AutoML, treinando pela interface",
                                "isCorrect": true
                            },
                            {
                                "text": "BigQuery ML, escrevendo CREATE MODEL",
                                "isCorrect": false
                            },
                            {
                                "text": "Dataflow, montando o pipeline visual",
                                "isCorrect": false
                            },
                            {
                                "text": "Model Registry, registrando o dataset",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Onde versionar um modelo criado com BigQuery ML, acompanhando versões e promoção pra produção?",
                        "difficulty": "facil",
                        "explanation": "Resolução: o Agent Platform Model Registry é o registro de versões de modelos do Google Cloud, integrado ao BQML. O Artifact Registry é pra artefatos de código e pacotes; bucket e Knowledge Catalog não gerenciam ciclo de vida de modelo.",
                        "options": [
                            {
                                "text": "No Agent Platform Model Registry",
                                "isCorrect": true
                            },
                            {
                                "text": "No Artifact Registry do projeto",
                                "isCorrect": false
                            },
                            {
                                "text": "Num bucket do Cloud Storage versionado",
                                "isCorrect": false
                            },
                            {
                                "text": "No Knowledge Catalog junto das entradas de dado",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Qual cenário favorece o BigQuery ML em vez do AutoML de tabelas?",
                        "difficulty": "medio",
                        "explanation": "Resolução: quando o dado já está no warehouse e o time domina SQL, o BQML treina sem mover nada nem sair da ferramenta do dia. Os demais cenários pedem interface sem código ou modelo de visão, território do AutoML.",
                        "options": [
                            {
                                "text": "Dado já no BigQuery e time forte em SQL",
                                "isCorrect": true
                            },
                            {
                                "text": "Time sem código e dados de imagem rotulados",
                                "isCorrect": false
                            },
                            {
                                "text": "Necessidade de interface com treino sem código",
                                "isCorrect": false
                            },
                            {
                                "text": "Modelo de visão pra classificar fotos de produto",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Quais OPTIONS do CREATE MODEL registram o modelo no Model Registry no momento do treino?",
                        "difficulty": "medio",
                        "explanation": "Resolução: model_registry ativa o registro e model_registry_id define o identificador do modelo lá dentro. model_type e input_label_cols definem o treino em si e as outras opções combinadas não existem no BQML.",
                        "options": [
                            {
                                "text": "model_registry e model_registry_id",
                                "isCorrect": true
                            },
                            {
                                "text": "model_type e input_label_cols",
                                "isCorrect": false
                            },
                            {
                                "text": "model_version e registry_endpoint",
                                "isCorrect": false
                            },
                            {
                                "text": "remote_connection e model_registry",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "O cientista retreinou o modelo de churn com features novas usando o mesmo model_registry_id. Como o registry reage e qual o benefício?",
                        "difficulty": "dificil",
                        "explanation": "Resolução: cada retreino com o mesmo registry_id gera uma nova versão no registry, sem tocar a versão que produção usa até a promoção explícita. Isso dá comparação lado a lado das métricas e retorno rápido à versão anterior se a nova piorar.",
                        "options": [
                            {
                                "text": "Cria uma nova versão; produção segue na anterior até promover",
                                "isCorrect": true
                            },
                            {
                                "text": "Substitui a versão em produção; o rollback exige retreino completo",
                                "isCorrect": false
                            },
                            {
                                "text": "Rejeita o treino; cada versão exige um registry_id novo",
                                "isCorrect": false
                            },
                            {
                                "text": "Cria nova versão e já promove; a anterior é apagada",
                                "isCorrect": false
                            }
                        ]
                    }
                ]
            },
            {
                "titulo": "LLMs por conexão remota no BigQuery",
                "blocks": [
                    {
                        "type": "text",
                        "value": "# LLMs por conexão remota no BigQuery\n\nA parte mais recente do guia do exame: usar modelos de linguagem do Gemini direto no SQL, sem sair do BigQuery. O modelo não é treinado nem copiado: ele é **remoto**, e o BigQuery o chama por uma connection autenticada."
                    },
                    {
                        "type": "quote",
                        "value": "O desenho tem três peças: a **connection** que autentica, o **modelo remoto** criado com REMOTE WITH CONNECTION e a função **ML.GENERATE_TEXT** que gera texto em escala sobre colunas da tabela."
                    },
                    {
                        "type": "text",
                        "value": "## 1. O que é um modelo remoto\n\nTodo modelo desta trilha até aqui é treinado no seu dado. O modelo remoto é diferente: é uma **referência** dentro do BigQuery a um modelo hospedado fora, da família Gemini. Não há treino: o `CREATE MODEL ... REMOTE WITH CONNECTION` só registra o ponteiro e o endpoint, e cada consulta repassa o pedido ao serviço do modelo.\n\nO caso de uso canônico é texto livre em escala: classificar o sentimento de avaliações, resumir comentários de atendimento, extrair entidades de contratos, tudo com SQL sobre a tabela inteira."
                    },
                    {
                        "type": "text",
                        "value": "## 2. A connection\n\nA **connection** é o objeto do BigQuery que dá identidade a essa chamada: ela tem uma conta de serviço própria, e é a ela que se concede a permissão de usar os modelos do Gemini. Nada de chave de API escrita dentro da query; a autenticação é da plataforma."
                    },
                    {
                        "type": "code",
                        "value": "```bash\n# Connection que autentica o BigQuery junto ao serviço de IA\nbq mk --connection \\\n  --location=US \\\n  --connection_type=CLOUD_RESOURCE \\\n  gemini_conn\n\n# Ver a conta de serviço criada, pra receber a permissão de uso\nbq show --connection --format=prettyjson meu-projeto.US.gemini_conn\n```"
                    },
                    {
                        "type": "text",
                        "value": "## 3. Criando o modelo remoto\n\nCom a connection pronta e autorizada, o modelo remoto nasce com uma instrução só: aponta a connection e o `ENDPOINT` da família Gemini (use o nome vigente na documentação). Ele aparece no dataset como qualquer modelo, mas sem dados de treino."
                    },
                    {
                        "type": "code",
                        "value": "```sql\n-- O modelo remoto: referência ao Gemini, não um treino\nCREATE MODEL dados.llm_gemini\nREMOTE WITH CONNECTION `meu-projeto.US.gemini_conn`\nOPTIONS (ENDPOINT = 'gemini-2.5-flash');\n```"
                    },
                    {
                        "type": "text",
                        "value": "## 4. ML.GENERATE_TEXT\n\nA função recebe o modelo remoto, a fonte de prompts (tabela ou query com a coluna `prompt`) e um `STRUCT` de parâmetros como `temperature` e `max_output_tokens`. O texto gerado volta na coluna `ml_generate_text_llm_result`."
                    },
                    {
                        "type": "code",
                        "value": "```sql\n-- Classificar o sentimento de reviews com um LLM, em SQL\nSELECT\n  review_id,\n  ml_generate_text_llm_result AS resposta\nFROM ML.GENERATE_TEXT(\n  MODEL dados.llm_gemini,\n  (\n    SELECT CONCAT(\n      'Classifique o sentimento em positivo, neutro ou negativo. Review: ',\n      texto) AS prompt\n    FROM dados.reviews\n  ),\n  STRUCT(0.2 AS temperature, 64 AS max_output_tokens)\n);\n```"
                    },
                    {
                        "type": "text",
                        "value": "A classificação com LLM se faz pedindo o rótulo no próprio prompt; a resposta do modelo volta como coluna e pode ser gravada em tabela por um `CREATE TABLE ... AS SELECT`, alimentando painéis e pipelines. Um job desses roda uma vez por noite por scheduled query, sem servidor."
                    },
                    {
                        "type": "table",
                        "value": "[[\"Necessidade\",\"Caminho\",\"Ferramenta\"],[\"Prever valor numérico a partir do histórico\",\"treinar no warehouse\",\"CREATE MODEL linear_reg\"],[\"Classificar alvo binário do histórico\",\"treinar no warehouse\",\"CREATE MODEL logistic_reg\"],[\"Resumir textos livres em escala\",\"chamar LLM sem treino\",\"ML.GENERATE_TEXT\"],[\"Vetorizar texto pra busca semântica\",\"chamar LLM sem treino\",\"ML.GENERATE_EMBEDDING\"]]"
                    },
                    {
                        "type": "quote",
                        "value": "Pegadinha: o modelo remoto não treina com seu dado. Adaptar o comportamento do LLM se faz pelo prompt, com instruções e exemplos, e não com CREATE MODEL de retreino."
                    },
                    {
                        "type": "text",
                        "value": "## 5. Resumo da aula\n\n- Modelo remoto é referência ao Gemini; não há treino nem cópia de dado.\n- A connection autentica com conta de serviço própria e permissão concedida a ela.\n- ML.GENERATE_TEXT gera texto sobre colunas com SQL, em lote.\n- Texto livre é do LLM remoto; previsão sobre histórico estruturado é do BQML."
                    }
                ],
                "questions": [
                    {
                        "statement": "Qual função do BigQuery gera texto chamando um modelo remoto do Gemini dentro do SQL?",
                        "difficulty": "facil",
                        "explanation": "Resolução: ML.GENERATE_TEXT recebe o modelo remoto, os prompts e os parâmetros, e devolve o texto gerado como coluna. As demais funções não existem no BigQuery ML.",
                        "options": [
                            {
                                "text": "ML.GENERATE_TEXT",
                                "isCorrect": true
                            },
                            {
                                "text": "ML.GENERATE_MODEL",
                                "isCorrect": false
                            },
                            {
                                "text": "ML.PREDICT_TEXT",
                                "isCorrect": false
                            },
                            {
                                "text": "ML.EVALUATE_TEXT",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Pra que serve a connection usada num modelo remoto do BigQuery?",
                        "difficulty": "facil",
                        "explanation": "Resolução: a connection dá ao BigQuery a identidade, uma conta de serviço própria, pra chamar o endpoint do Gemini com a permissão concedida a ela. Ela não treina modelo nem guarda prompt; é só autenticação.",
                        "options": [
                            {
                                "text": "Autenticar o BigQuery junto ao serviço do Gemini",
                                "isCorrect": true
                            },
                            {
                                "text": "Guardar o histórico de prompts usados no dataset",
                                "isCorrect": false
                            },
                            {
                                "text": "Duplicar as respostas do modelo numa tabela auxiliar",
                                "isCorrect": false
                            },
                            {
                                "text": "Definir a região onde o modelo remoto é treinado",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Classificar 400 mil avaliações de clientes em positiva, neutra ou negativa com SQL, sem treinar nada. Qual desenho?",
                        "difficulty": "medio",
                        "explanation": "Resolução: classificar texto livre em escala, sem histórico rotulado, é caso de LLM por ML.GENERATE_TEXT com modelo remoto. logistic_reg exigiria dado rotulado e o kmeans agrupa por similaridade sem devolver rótulo pedido.",
                        "options": [
                            {
                                "text": "ML.GENERATE_TEXT com modelo remoto Gemini",
                                "isCorrect": true
                            },
                            {
                                "text": "logistic_reg treinado com as avaliações rotuladas",
                                "isCorrect": false
                            },
                            {
                                "text": "kmeans agrupando os textos por similaridade",
                                "isCorrect": false
                            },
                            {
                                "text": "AutoML de tabelas com a coluna de texto",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Qual comando cria a connection que um modelo remoto do BigQuery usa?",
                        "difficulty": "medio",
                        "explanation": "Resolução: connections do BigQuery nascem com bq mk --connection e o tipo CLOUD_RESOURCE. gcloud storage é cópia de arquivos, bq load carrega tabela e habilitar API não cria connection nenhuma.",
                        "options": [
                            {
                                "text": "bq mk --connection --connection_type=CLOUD_RESOURCE",
                                "isCorrect": true
                            },
                            {
                                "text": "gcloud storage cp connection --type=CLOUD_RESOURCE",
                                "isCorrect": false
                            },
                            {
                                "text": "bq load --connection --location=US gemini_conn",
                                "isCorrect": false
                            },
                            {
                                "text": "gcloud services enable bigqueryconnection.googleapis.com",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "O produto quer resumir, toda noite, os comentários livres do dia e gravar o resultado numa tabela. O que a prova espera desse desenho?",
                        "difficulty": "dificil",
                        "explanation": "Resolução: resumir texto livre é tarefa de LLM sem treino: modelo remoto chamado por ML.GENERATE_TEXT dentro de um SELECT que grava o resultado. logistic_reg não resume texto e exportar pro Dataflow tira o trabalho do warehouse sem ganho.",
                        "options": [
                            {
                                "text": "Modelo remoto com ML.GENERATE_TEXT e CREATE TABLE AS",
                                "isCorrect": true
                            },
                            {
                                "text": "Treinar um logistic_reg por dia com os comentários do dia",
                                "isCorrect": false
                            },
                            {
                                "text": "Exportar os comentários e resumir com Dataflow no pipeline",
                                "isCorrect": false
                            },
                            {
                                "text": "Modelo remoto, mas só via ML.PREDICT numa tabela de resumo",
                                "isCorrect": false
                            }
                        ]
                    }
                ]
            }
        ]
    },
    {
        "titulo": "Módulo 6 - Pipelines e orquestração",
        "aulas": [
            {
                "titulo": "Dataflow na prática",
                "blocks": [
                    {
                        "type": "text",
                        "value": "# Dataflow na prática\n\nNo módulo 3 o Dataflow apareceu como o caminho do pipeline em código Apache Beam. A seção de orquestração da prova pede mais: como o mesmo serviço roda batch e streaming, o que são janelas e triggers, como o autoscaling trabalha e onde acompanhar tudo no **Dataflow job UI**, que o guia do exame cita pelo nome."
                    },
                    {
                        "type": "quote",
                        "value": "A prova cobra quatro pontos do Dataflow: **batch e streaming no mesmo modelo Beam**, **execução sem servidor com autoscaling**, **janela e trigger** conceituais em streaming e **monitoração pelo Dataflow job UI**. Se a questão falar de job lento ou passo do pipeline, a resposta começa nessa interface."
                    },
                    {
                        "type": "text",
                        "value": "## 1. O pipeline Beam em 60 segundos\n\nTodo job Dataflow é um pipeline **Apache Beam** com três peças: a **PCollection** (o dado em movimento), o **PTransform** (cada passo de leitura, transformação e escrita) e o **Pipeline** (a costura dos passos). O mesmo código roda em batch e streaming mudando a fonte: arquivo finito no Cloud Storage é batch; assinatura do Pub/Sub é streaming.\n\nO runner é o serviço: com `--runner=DataflowRunner` o Beam entrega a execução pro Dataflow, que provisiona os workers e cuida do resto."
                    },
                    {
                        "type": "code",
                        "value": "```python\nimport json\nimport apache_beam as beam\nfrom apache_beam import window\n\nwith beam.Pipeline(runner=\"DataflowRunner\",\n                   argv=[\"--project\", \"dados-prod\",\n                         \"--region\", \"us-central1\"]) as p:\n    (p\n     | \"ler\" >> beam.io.ReadFromPubSub(subscription=SUB)\n     | \"janela\" >> beam.WindowInto(window.FixedWindows(60))\n     | \"parear\" >> beam.Map(lambda m: (json.loads(m)[\"tipo\"], 1))\n     | \"somar\" >> beam.CombinePerKey(sum)\n     | \"gravar\" >> beam.io.WriteToBigQuery(\n           \"dados-prod:analytics.eventos_minuto\"))\n```"
                    },
                    {
                        "type": "text",
                        "value": "## 2. Batch e streaming: a mesma engine\n\n- **Batch**: fonte **bounded**, com fim conhecido. O job processa o backlog e termina; a cobrança acompanha o tempo de execução.\n- **Streaming**: fonte **unbounded**, sem fim previsto. O job roda continuamente consumindo eventos conforme chegam.\n\nNo streaming, dois conceitos organizam o dado no tempo: a **janela** agrupa eventos em fatias e a **watermark** marca o progresso do pipeline, ou seja, até onde o sistema considera que o dado de um período já chegou."
                    },
                    {
                        "type": "table",
                        "value": "[[\"Eixo\",\"Batch\",\"Streaming\"],[\"Dado\",\"finito, com começo e fim\",\"infinito, sem fim previsto\"],[\"Fonte típica\",\"arquivos no Cloud Storage\",\"tópico do Pub/Sub\"],[\"Execução\",\"termina ao consumir tudo\",\"roda continuamente\"],[\"Saúde do job\",\"duração e bytes processados\",\"system lag e watermark\"]]"
                    },
                    {
                        "type": "text",
                        "value": "## 3. Janelas e triggers, sem susto\n\n- **Janela fixa** (fixed): fatias de tamanho constante, como o minuto do exemplo acima.\n- **Janela deslizante** (sliding): fatias que se movem, com sobreposição entre elas.\n- **Janela de sessão** (session): abre com atividade e fecha após um período de silêncio; ideal pra sessões de usuário.\n\nA janela **agrupa**; o **trigger** decide **quando** o resultado agrupado é emitido. O gatilho padrão fecha a janela quando a watermark passa do fim dela; triggers customizados emitem resultados parciais antes do fechamento ou aceitam dado atrasado. A prova cobra essa divisão de papéis de forma conceitual."
                    },
                    {
                        "type": "quote",
                        "value": "Pegadinha recorrente: a frase \"resultado parcial antes de fechar a janela\" aponta pra trigger, não pra janela. Janela define o agrupamento; trigger define a emissão."
                    },
                    {
                        "type": "text",
                        "value": "## 4. Sem servidor, com autoscaling\n\nO Dataflow é **serverless**: não existe cluster pra dimensionar. O serviço cria os **workers**, monitora o backlog de cada passo e escala horizontalmente conforme a demanda, diminuindo quando o volume cai. Recursos como **Dataflow Shuffle** e **Streaming Engine** movem partes da execução pra infraestrutura do serviço e aparecem nas questões como otimizações de custo e desempenho."
                    },
                    {
                        "type": "text",
                        "value": "## 5. Monitorar no Dataflow job UI\n\nO guia do exame cita explicitamente o **Dataflow job UI**: no console, Dataflow e depois Jobs, abra o job e você encontra:\n\n1. O **grafo do pipeline** com cada passo e suas métricas de entrada e saída; o passo que acumula registros é o gargalo.\n2. Em streaming, o **system lag** (o quanto o pipeline está atrasado em relação ao dado que chega) e a watermark de cada passo.\n3. O botão **Logs**, que abre os registros dos workers, que vivem no **Cloud Logging** (assunto da última aula).\n\nRotina de diagnóstico que a prova espera: job lento ou travado, abra o job UI, procure o passo com acúmulo no grafo, confira o system lag e desça pros logs do worker."
                    },
                    {
                        "type": "code",
                        "value": "```bash\n# Job batch com Flex Template\ngcloud dataflow flex-template run vendas-batch \\\n  --region=us-central1 \\\n  --template-file-gcs-location=gs://dataflow-templates/latest/flex/GCS_Text_to_BigQuery_Flex \\\n  --parameters=inputFilePattern=gs://meu-lake/bronze/vendas/*.csv,outputTable=dados-prod:analytics.vendas\n\n# Acompanhar os jobs do projeto\ngcloud dataflow jobs list --region=us-central1 --status=active\n```"
                    },
                    {
                        "type": "text",
                        "value": "## 6. Resumo da aula\n\n- Beam é o modelo, Dataflow é a execução gerenciada: batch e streaming no mesmo código.\n- Fonte bounded é batch e termina; unbounded é streaming e roda sempre.\n- Janela agrupa (fixa, deslizante, sessão); trigger decide quando emitir; watermark marca o progresso.\n- Autoscaling sem cluster; a investigação começa no Dataflow job UI."
                    }
                ],
                "questions": [
                    {
                        "statement": "Um job do Dataflow está demorando e o time quer ver o grafo do pipeline com as métricas de cada passo. Onde o guia do exame manda investigar?",
                        "difficulty": "facil",
                        "explanation": "O guia cita o Dataflow job UI pelo nome: grafo do pipeline, métricas por passo, system lag e logs dos workers numa tela só. O Monitoring e o Logging entram depois, como número e texto; o Composer só enxerga a tarefa que disparou o job.",
                        "options": [
                            {
                                "text": "No Dataflow job UI do console",
                                "isCorrect": true
                            },
                            {
                                "text": "No painel de DAGs do Cloud Composer",
                                "isCorrect": false
                            },
                            {
                                "text": "No Logs Explorer, sem ver os passos",
                                "isCorrect": false
                            },
                            {
                                "text": "No Cloud Monitoring, com gráfico de slots",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Um job Dataflow processa 500 arquivos Parquet que já estão no Cloud Storage e encerra ao consumir o último. Como se classifica a fonte e o job?",
                        "difficulty": "facil",
                        "explanation": "Arquivo com fim conhecido é fonte bounded e o job que a consome até terminar é batch. Unbounded é o fluxo contínuo de eventos do Pub/Sub; janela e trigger são conceitos de streaming.",
                        "options": [
                            {
                                "text": "Bounded, pipeline batch",
                                "isCorrect": true
                            },
                            {
                                "text": "Unbounded, pipeline streaming",
                                "isCorrect": false
                            },
                            {
                                "text": "Infinita, janela de sessão",
                                "isCorrect": false
                            },
                            {
                                "text": "Contínua, trigger por watermark",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Pipeline de streaming precisa somar eventos por minuto. Qual recurso do Beam agrupa o dado no tempo antes da agregação?",
                        "difficulty": "medio",
                        "explanation": "A janela fixa fatia o fluxo em intervalos e a agregação roda dentro de cada fatia: WindowInto com FixedWindows. O trigger só decide a emissão, a watermark marca progresso e CombinePerKey sem janela somaria tudo desde o início.",
                        "options": [
                            {
                                "text": "WindowInto com FixedWindows",
                                "isCorrect": true
                            },
                            {
                                "text": "CombinePerKey sem janela definida",
                                "isCorrect": false
                            },
                            {
                                "text": "Trigger de tempo de processamento",
                                "isCorrect": false
                            },
                            {
                                "text": "Watermark do Pub/Sub atrasada",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "O painel precisa da contagem da janela corrente mesmo antes de ela fechar. O que controla o momento de emitir o resultado?",
                        "difficulty": "medio",
                        "explanation": "O trigger decide quando o resultado agrupado sai: o padrão espera a watermark passar do fim da janela e um trigger customizado emite resultados parciais antes disso. A janela só agrupa, o autoscaling dimensiona e a fonte não controla emissão.",
                        "options": [
                            {
                                "text": "O trigger configurado no pipeline",
                                "isCorrect": true
                            },
                            {
                                "text": "O tipo bounded da fonte de dados",
                                "isCorrect": false
                            },
                            {
                                "text": "O autoscaling dos workers do job",
                                "isCorrect": false
                            },
                            {
                                "text": "A assinatura pull do tópico Pub/Sub",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Job de streaming com system lag crescendo há uma hora. Qual a primeira ação coerente com o que a prova espera?",
                        "difficulty": "dificil",
                        "explanation": "System lag crescente significa que um passo não está acompanhando a chegada do dado: o diagnóstico começa no job UI, no grafo, procurando o passo com acúmulo e seus logs. Recriar com mais workers sem medir é chute, e trocar por batch muda o requisito de latência.",
                        "options": [
                            {
                                "text": "Abrir o job UI e achar o passo que acumula",
                                "isCorrect": true
                            },
                            {
                                "text": "Recriar o job do zero com o dobro de workers",
                                "isCorrect": false
                            },
                            {
                                "text": "Trocá-lo por um pipeline batch diário",
                                "isCorrect": false
                            },
                            {
                                "text": "Reduzir a janela fixa para cinco segundos",
                                "isCorrect": false
                            }
                        ]
                    }
                ]
            },
            {
                "titulo": "Dataproc e Dataform",
                "blocks": [
                    {
                        "type": "text",
                        "value": "# Dataproc e Dataform\n\nDuas ferramentas com filosofias opostas dividem esta aula. O **Dataproc** roda o processamento que o time já tem em Spark e Hadoop sem operar cluster na mão. O **Dataform** transforma com **SQL versionado num repositório**, executando o ELT dentro do próprio BigQuery. A prova separa os dois pela pergunta: o código já existe em Spark, ou a transformação nasce em SQL?"
                    },
                    {
                        "type": "quote",
                        "value": "Cenário com \"já temos jobs PySpark\" leva a **Dataproc** (com **Workflow Templates** pra sequenciar). Cenário com \"SQL revisado em pull request, transformando dado que já está no BigQuery\" leva a **Dataform**."
                    },
                    {
                        "type": "text",
                        "value": "## 1. Dataproc: o Spark gerenciado\n\nO **Dataproc** provisiona clusters de **Spark e Hadoop** em minutos, com componentes como Hive e itens opcionais pra notebooks. É a resposta de migração: código Spark existente, jars prontos e notebooks rodam com pouca ou nenhuma alteração.\n\nO padrão de custo que a prova cobra é o **cluster efêmero**: criar o cluster, rodar a carga e deletar em seguida, pagando só pelas horas de uso, em vez de manter um cluster ocioso esperando o próximo processamento."
                    },
                    {
                        "type": "code",
                        "value": "```bash\n# Cluster sob demanda, dois workers\ngcloud dataproc clusters create etl-diario \\\n  --region=us-central1 \\\n  --master-machine-type=e2-standard-4 \\\n  --num-workers=2\n\n# Rodar o job PySpark que o time já tem\ngcloud dataproc jobs submit pyspark gs://meu-lake/jobs/etl_vendas.py \\\n  --cluster=etl-diario --region=us-central1\n\n# Carga acabou: cluster efêmero não fica parado gerando custo\ngcloud dataproc clusters delete etl-diario --region=us-central1\n```"
                    },
                    {
                        "type": "text",
                        "value": "## 2. Workflow Templates do Dataproc\n\nO guia do exame cita os **Dataproc Workflow Templates**: um template define uma **sequência de jobs** Spark, PySpark, Hive e afins, com cluster próprio pra execução. O template instancia um **cluster gerenciado**, executa os jobs em ordem de dependência e **deleta o cluster** ao final.\n\nÉ orquestração leve de jobs Spark sem montar Airflow: a escolha certa quando a cadeia é só de jobs Dataproc."
                    },
                    {
                        "type": "code",
                        "value": "```bash\ngcloud dataproc workflow-templates create etl-vendas --region=us-central1\n\n# Cluster gerenciado: o template cria e destrói\ngcloud dataproc workflow-templates set-managed-cluster etl-vendas \\\n  --region=us-central1 \\\n  --master-machine-type=e2-standard-4 \\\n  --num-workers=2\n\n# Jobs entram no template e executam em sequência\ngcloud dataproc workflow-templates add-job pyspark gs://meu-lake/jobs/bronze.py \\\n  etl-vendas --region=us-central1 --step-id=bronze\ngcloud dataproc workflow-templates add-job pyspark gs://meu-lake/jobs/prata.py \\\n  etl-vendas --region=us-central1 --step-id=prata\n\n# Instanciar: cria o cluster, roda os jobs em ordem e deleta\ngcloud dataproc workflow-templates run etl-vendas --region=us-central1\n```"
                    },
                    {
                        "type": "text",
                        "value": "## 3. Dataproc Serverless: Spark sem cluster\n\nPra quem nem quer ver cluster, o **Dataproc Serverless** executa **batches** de Spark sob demanda: `gcloud dataproc batches submit pyspark gs://meu-lake/jobs/etl.py` e o serviço provisiona a infraestrutura da carga. Vale citar quando a questão pede Spark com o mínimo de operação possível."
                    },
                    {
                        "type": "text",
                        "value": "## 4. Dataform: ELT com SQL versionado\n\nO **Dataform** organiza a transformação de dado que **já está no BigQuery** (ELT) com o ciclo do desenvolvimento de software:\n\n1. **Repositório** com o projeto conectado ao **Git**: cada mudança passa por revisão.\n2. Arquivos **SQLX** que declaram tabelas, views e dependências entre elas; a compilação monta a ordem de execução.\n3. **Assertions**, os testes de qualidade: unicidade de chave, valores não nulos, faixas válidas.\n4. A execução roda **dentro do BigQuery**, como jobs SQL."
                    },
                    {
                        "type": "code",
                        "value": "```sql\n-- definitions/prata/prata_pedidos.sqlx\nconfig {\n  type: \"table\",\n  dependencies: [\"bronze_pedidos\", \"dim_clientes\"],\n  assertions: {\n    uniqueKey: [\"pedido_id\"],\n  }\n}\n\nselect\n  p.pedido_id,\n  p.cliente_id,\n  date(p.criado_em) as data_pedido,\n  c.regiao\nfrom ${ref(\"bronze_pedidos\")} p\njoin ${ref(\"dim_clientes\")} c using (cliente_id)\nwhere p.valor > 0\n```"
                    },
                    {
                        "type": "table",
                        "value": "[[\"Eixo\",\"Dataproc\",\"Dataform\"],[\"O que executa\",\"Spark e Hadoop gerenciados\",\"SQL dentro do BigQuery\"],[\"Quando brilha\",\"time já tem código Spark\",\"ELT com SQL versionado no git\"],[\"Orquestração própria\",\"Workflow Templates\",\"dependências e assertions\"],[\"O código vive em\",\"jars e scripts PySpark\",\"arquivos sqlx no repositório\"]]"
                    },
                    {
                        "type": "quote",
                        "value": "O Dataform não move dado entre sistemas: ele transforma o que já foi carregado no BigQuery. Se o enunciado pede processamento fora do warehouse ou código Spark, não é Dataform."
                    },
                    {
                        "type": "text",
                        "value": "## 5. Resumo da aula\n\n- Dataproc: Spark e Hadoop gerenciados pra código existente; cluster efêmero corta custo.\n- Workflow Templates sequenciam jobs e cuidam do ciclo de vida do cluster.\n- Dataproc Serverless roda batches sem cluster nenhum.\n- Dataform: SQL versionado no Git, com dependências e assertions, ELT dentro do BigQuery."
                    }
                ],
                "questions": [
                    {
                        "statement": "O time tem 200 jobs PySpark num cluster on-premises e quer migrar pra nuvem sem reescrever nada. Qual serviço leva o código como está?",
                        "difficulty": "facil",
                        "explanation": "Dataproc roda Spark gerenciado: scripts PySpark e jars existentes sobem com mudança mínima. Dataflow exigiria reescrever em Beam, Dataform reescreveria em SQL e Data Fusion remontaria o fluxo num canvas.",
                        "options": [
                            {
                                "text": "Dataproc",
                                "isCorrect": true
                            },
                            {
                                "text": "Dataform",
                                "isCorrect": false
                            },
                            {
                                "text": "Dataflow",
                                "isCorrect": false
                            },
                            {
                                "text": "Cloud Data Fusion",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "O que o Dataform entrega na prática num pipeline de ELT?",
                        "difficulty": "facil",
                        "explanation": "Dataform concentra o ELT em arquivos SQLX versionados no repositório e executa tudo como jobs SQL dentro do BigQuery. Cluster Spark é Dataproc, canvas é Data Fusion e fila de eventos é Pub/Sub.",
                        "options": [
                            {
                                "text": "SQL versionado no Git, executado dentro do BigQuery",
                                "isCorrect": true
                            },
                            {
                                "text": "cluster Spark gerenciado com Workflow Templates em série",
                                "isCorrect": false
                            },
                            {
                                "text": "canvas visual com transformações prontas de dedupe",
                                "isCorrect": false
                            },
                            {
                                "text": "fila que desacopla produtores e consumidores de eventos",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Sequenciar jobs Spark criando o cluster no início e deletando ao final, sem manter Airflow. Qual recurso o guia cita?",
                        "difficulty": "medio",
                        "explanation": "Workflow Template define a sequência de jobs com cluster gerenciado: cria, executa em ordem e deleta. O Composer resolve, mas mantém um ambiente Airflow rodando, o que o enunciado descarta.",
                        "options": [
                            {
                                "text": "Dataproc Workflow Templates",
                                "isCorrect": true
                            },
                            {
                                "text": "Uma DAG do Cloud Composer",
                                "isCorrect": false
                            },
                            {
                                "text": "Scheduled query do BigQuery",
                                "isCorrect": false
                            },
                            {
                                "text": "Assertion de um projeto Dataform",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Em Dataform, como testar que pedido_id não se repete na tabela antes de liberar a publicação?",
                        "difficulty": "medio",
                        "explanation": "Assertions são os testes do Dataform: uniqueKey valida unicidade, notNull valida presença, e a publicação falha quando a asserção quebra. Os demais recursos não testam dado de tabela do BigQuery dentro do fluxo do Dataform.",
                        "options": [
                            {
                                "text": "Com assertion de uniqueKey no config",
                                "isCorrect": true
                            },
                            {
                                "text": "Com view materializada no dataset",
                                "isCorrect": false
                            },
                            {
                                "text": "Com Workflow Template do Dataproc",
                                "isCorrect": false
                            },
                            {
                                "text": "Com log-based metric no Monitoring",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "O dado já está no BigQuery; o time quer camadas bronze e prata com SQL revisado em pull request e teste de unicidade automático. Qual ferramenta?",
                        "difficulty": "dificil",
                        "explanation": "O requisito inteiro é ELT com SQL versionado e teste de qualidade: Dataform declara dependências entre as camadas e assertions como uniqueKey, rodando dentro do BigQuery. Composer agendaria, mas não versiona o SQL nem testa unicidade; Dataproc e Dataflow trocam a engine sem necessidade.",
                        "options": [
                            {
                                "text": "Dataform, com dependencies e assertions",
                                "isCorrect": true
                            },
                            {
                                "text": "Dataproc, com Workflow Templates de jobs",
                                "isCorrect": false
                            },
                            {
                                "text": "Dataflow, com Flex Template de streaming",
                                "isCorrect": false
                            },
                            {
                                "text": "Composer, com BashOperator chamando bq query",
                                "isCorrect": false
                            }
                        ]
                    }
                ]
            },
            {
                "titulo": "Cloud Composer e scheduled queries",
                "blocks": [
                    {
                        "type": "text",
                        "value": "# Cloud Composer e scheduled queries\n\nOrquestrar é decidir **ordem, agenda e reação a falha**. O **Cloud Composer** traz o Apache Airflow gerenciado pra cadeias com dependências entre tarefas e serviços. A **scheduled query** do BigQuery agenda um SQL recorrente sem infraestrutura nenhuma. Boa parte da seção de orquestração da prova vive nessa escolha."
                    },
                    {
                        "type": "quote",
                        "value": "Regra que decide: enunciado com **dependência entre etapas** (\"depois que\", \"somente após\") ou serviços misturados é **Composer**; **um SQL que roda sozinho em intervalo fixo** é **scheduled query**. Composer mantém um ambiente rodando, então canhão pra passarinho custa caro na prova."
                    },
                    {
                        "type": "text",
                        "value": "## 1. Composer: Airflow gerenciado\n\nO **Cloud Composer** cria um **ambiente** com o **Apache Airflow** instalado e operado pelo Google (o ambiente roda sobre o GKE, mas você não gerencia os nós). Você escreve **DAGs** em Python: cada DAG declara tarefas, agenda em **notação cron** e argumentos padrão como **retries**.\n\nTrês peças do Airflow aparecem nas questões: o **scheduler**, que agenda e dispara; a **UI do Airflow**, com o grafo das execuções; e os **operators**, blocos prontos que chamam serviços: BigQuery, Dataproc, Dataflow, Cloud Storage e mais."
                    },
                    {
                        "type": "code",
                        "value": "```python\nfrom datetime import datetime\nfrom airflow import DAG\nfrom airflow.operators.bash import BashOperator\nfrom airflow.providers.google.cloud.operators.bigquery import (\n    BigQueryInsertJobOperator,\n)\n\nwith DAG(\n    dag_id=\"pipeline_vendas\",\n    schedule=\"0 5 * * *\",  # todo dia às 05:00\n    start_date=datetime(2026, 1, 1),\n    catchup=False,\n    default_args={\"retries\": 2},\n) as dag:\n    carregar = BigQueryInsertJobOperator(\n        task_id=\"carregar_particao\",\n        configuration={\n            \"query\": {\n                \"query\": \"CALL dados.sp_carregar_particao()\",\n                \"useLegacySql\": False,\n            }\n        },\n    )\n    avisar = BashOperator(task_id=\"avisar_time\", bash_command=\"echo pronto\")\n    carregar >> avisar\n```"
                    },
                    {
                        "type": "text",
                        "value": "## 2. Dependências, retry e sensor\n\nO operador `>>` encadeia tarefas: `carregar >> transformar >> publicar` roda na ordem, e a tarefa seguinte só executa se a anterior terminou com sucesso (a regra padrão de disparo). Com `default_args={\"retries\": 2}`, uma tarefa que falha é **retentada** antes de marcar o DAG como falho, e as tarefas seguintes ficam **esperando**.\n\nO **sensor** é o operator que espera uma condição externa, como um arquivo chegar ou uma partição existir, e serve pra dependências de fora do pipeline."
                    },
                    {
                        "type": "text",
                        "value": "## 3. Scheduled queries do BigQuery\n\nUma **scheduled query** agenda um SQL pra rodar em intervalo fixo dentro do BigQuery, criada no console com o botão *Schedule* ou por `bq mk --transfer_config`. É a resposta de menor esforço pra atualização recorrente: particionar o dia, agregar uma tabela, chamar uma procedure.\n\nO que ela **não** faz: orquestrar outros serviços, garantir ordem entre queries distintas ou aplicar retry com lógica própria. É um agendador de SQL, não um orquestrador."
                    },
                    {
                        "type": "code",
                        "value": "```bash\n# Scheduled query diária no BigQuery\nbq mk --transfer_config \\\n  --data_source=scheduled_query \\\n  --project_id=dados-prod \\\n  --target_dataset=analytics \\\n  --schedule='every 24 hours' \\\n  --params='{\"query\": \"SELECT * FROM dados.bronze_vendas WHERE DATE(criado_em) = CURRENT_DATE()\"}'\n```"
                    },
                    {
                        "type": "table",
                        "value": "[[\"Necessidade\",\"Ferramenta\",\"Por quê\"],[\"SQL único recorrente no BigQuery\",\"scheduled query\",\"agenda nativa, sem infraestrutura\"],[\"Dependência entre tarefas\",\"Cloud Composer\",\"a DAG controla ordem e retry\"],[\"Orquestrar Dataproc, Dataflow e BigQuery\",\"Cloud Composer\",\"operators nativos desses serviços\"],[\"Esperar arquivo do parceiro chegar\",\"Cloud Composer\",\"sensor cuida da espera\"],[\"Evitar custo de ambiente rodando\",\"scheduled query\",\"não paga Airflow parado\"]]"
                    },
                    {
                        "type": "quote",
                        "value": "Pergunta \"menor esforço e custo pra rodar este SQL diário\": scheduled query. Se a alternativa oferecer Composer pro mesmo SQL, o ambiente rodando o tempo inteiro pesa contra."
                    },
                    {
                        "type": "text",
                        "value": "## 4. Lendo a questão de decisão\n\n1. Circule as palavras de dependência: \"depois que\", \"somente após\", \"se a carga anterior\". Tem uma: Composer.\n2. Serviços misturados no mesmo pipeline, como Dataproc, depois Dataflow, depois SQL: Composer com operators nativos.\n3. Um SQL só, intervalo fixo, sem dependência: scheduled query.\n4. Falha transitória que precisa de retentativa orquestrada: Composer com retries."
                    },
                    {
                        "type": "text",
                        "value": "## 5. Resumo da aula\n\n- Composer é o Airflow gerenciado: DAGs em Python, cron, retries, sensors e operators de vários serviços.\n- `>>` define dependência; a tarefa seguinte espera sucesso da anterior.\n- Scheduled query agenda SQL no BigQuery sem infraestrutura, sem dependência e sem orquestração de serviços.\n- A decisão cai na prova pelo custo do ambiente e pela presença de dependências."
                    }
                ],
                "questions": [
                    {
                        "statement": "Qual serviço entrega o Apache Airflow gerenciado no Google Cloud?",
                        "difficulty": "facil",
                        "explanation": "Composer é o Airflow gerenciado: ambiente pronto, scheduler e UI. Data Fusion é ETL visual, Dataproc Serverless roda Spark e Workflows orquestra chamadas de serviços.",
                        "options": [
                            {
                                "text": "Cloud Composer",
                                "isCorrect": true
                            },
                            {
                                "text": "Cloud Data Fusion",
                                "isCorrect": false
                            },
                            {
                                "text": "Dataproc Serverless",
                                "isCorrect": false
                            },
                            {
                                "text": "Workflows",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Atualizar uma tabela do BigQuery com o mesmo SQL todo dia às 6h, sem dependências e com o mínimo de esforço. O que usar?",
                        "difficulty": "facil",
                        "explanation": "Scheduled query agenda o SQL dentro do BigQuery sem infraestrutura, o menor esforço pro caso. Composer manteria um ambiente rodando pra um único SQL, Workflow Template roda Spark e função do Cloud Run exigiria escrever o código de chamada.",
                        "options": [
                            {
                                "text": "Scheduled query do BigQuery",
                                "isCorrect": true
                            },
                            {
                                "text": "Uma DAG do Cloud Composer",
                                "isCorrect": false
                            },
                            {
                                "text": "Workflow Template do Dataproc",
                                "isCorrect": false
                            },
                            {
                                "text": "Função do Cloud Run com agendador",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Numa DAG do Composer, como declarar que a tarefa publicar só roda depois de transformar terminar com sucesso?",
                        "difficulty": "medio",
                        "explanation": "O operador >> define a dependência: a tarefa à direita espera a da esquerda terminar com sucesso, pela regra padrão de disparo. schedule define agenda, retries retentam falhas e catchup controla execuções retroativas.",
                        "options": [
                            {
                                "text": "transformar >> publicar",
                                "isCorrect": true
                            },
                            {
                                "text": "schedule=\"0 6 * * *\" no DAG",
                                "isCorrect": false
                            },
                            {
                                "text": "retries definidos em default_args",
                                "isCorrect": false
                            },
                            {
                                "text": "catchup=False na criação do DAG",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "O pipeline diário roda um job no Dataproc, depois um job no Dataflow e por fim um SQL no BigQuery, cada etapa só após a anterior. Qual a escolha?",
                        "difficulty": "medio",
                        "explanation": "Cadeia com dependência entre serviços é o território do Composer: operators nativos pra Dataproc, Dataflow e BigQuery, com ordem e retry num DAG. Scheduled query não orquestra serviços e Eventarc reage a eventos, não a encadeamento de cargas.",
                        "options": [
                            {
                                "text": "Cloud Composer com uma DAG",
                                "isCorrect": true
                            },
                            {
                                "text": "Três scheduled queries em série",
                                "isCorrect": false
                            },
                            {
                                "text": "Eventarc com um gatilho por etapa",
                                "isCorrect": false
                            },
                            {
                                "text": "Pub/Sub com três assinaturas",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "No Composer com retries=2, a tarefa de carga falhou às 05:02 com erro transitório. Como a DAG reage, por padrão?",
                        "difficulty": "dificil",
                        "explanation": "retries retenta a própria task com intervalo entre tentativas; enquanto isso a dependente fica aguardando, porque a regra padrão exige sucesso da anterior. Reexecutar o DAG inteiro não é o comportamento e seguir marcando como aviso exigiria mudar a regra de disparo.",
                        "options": [
                            {
                                "text": "Retenta a task e segura a seguinte até sucesso",
                                "isCorrect": true
                            },
                            {
                                "text": "Reexecuta o DAG inteiro desde a primeira task",
                                "isCorrect": false
                            },
                            {
                                "text": "Segue pra seguinte marcando a carga como avisada",
                                "isCorrect": false
                            },
                            {
                                "text": "Cancela o DAG e todas as tarefas restantes de vez",
                                "isCorrect": false
                            }
                        ]
                    }
                ]
            },
            {
                "titulo": "Pub/Sub e Eventarc em pipelines orientados a eventos",
                "blocks": [
                    {
                        "type": "text",
                        "value": "# Pub/Sub e Eventarc em pipelines orientados a eventos\n\nAté aqui o pipeline respondeu a **agenda**: roda às 5 da manhã. O pipeline orientado a eventos responde a **fato**: o pedido aconteceu, o arquivo chegou. Dois serviços sustentam esse modelo e a prova cobra o papel de cada: o **Pub/Sub** transporta o evento, o **Eventarc** dispara um destino quando um evento de serviço acontece."
                    },
                    {
                        "type": "quote",
                        "value": "Papéis que não podem trocar: **Pub/Sub** move mensagens entre produtor e consumidor (tópico e assinatura); **Eventarc** entrega eventos de serviços do Google a um destino (função do Cloud Run, Dataform, Dataflow); **Workflows** costura chamadas entre serviços, citado pelo guia como orquestrador leve."
                    },
                    {
                        "type": "text",
                        "value": "## 1. Pub/Sub: tópicos e assinaturas\n\nO produtor publica mensagens num **tópico**; cada **assinatura** (subscription) recebe as mensagens do tópico e entrega ao consumidor, por **pull** (o consumidor puxa) ou **push** (o Pub/Sub empurra pra um endpoint). O produtor não conhece o consumidor: é o **desacoplamento** que sustenta ingestão de alta vazão.\n\nDois comportamentos que a prova cobra:\n\n- Entrega **at-least-once**: a mensagem pode ser entregue mais de uma vez até receber **ack**; o consumidor precisa ser **idempotente**.\n- **Retenção**: a assinatura guarda as mensagens por um período, mesmo com o consumidor fora do ar."
                    },
                    {
                        "type": "code",
                        "value": "```bash\n# Tópico e assinatura pull\ngcloud pubsub topics create eventos-vendas\ngcloud pubsub subscriptions create eventos-vendas-etl \\\n  --topic=eventos-vendas --ack-deadline=60\n\n# Publicar mensagem de teste\ngcloud pubsub topics publish eventos-vendas \\\n  --message='{\"pedido_id\": 42, \"valor\": 199.9}'\n```"
                    },
                    {
                        "type": "text",
                        "value": "## 2. Do Pub/Sub pro BigQuery\n\nDois caminhos, e a escolha é a pegadinha:\n\n1. **Assinatura com destino BigQuery**: o Pub/Sub grava as mensagens numa tabela **sem computação intermediária**. Serve quando o dado entra cru, sem transformação.\n2. **Dataflow com Flex Template `PubSub_to_BigQuery`**: o job consome a assinatura, **transforma** no caminho (parse, dedupe, enriquecimento) e grava na tabela.\n\nA regra: com transformação ou deduplicação em fluxo, é Dataflow; sem nenhuma, a assinatura direta resolve."
                    },
                    {
                        "type": "code",
                        "value": "```bash\n# Streaming com transformação: Dataflow consumindo a assinatura\ngcloud dataflow flex-template run eventos-bq \\\n  --region=us-central1 \\\n  --template-file-gcs-location=gs://dataflow-templates/latest/flex/PubSub_to_BigQuery_Flex \\\n  --parameters=subscription=projects/dados-prod/subscriptions/eventos-vendas-etl,outputTable=dados-prod:analytics.eventos\n```"
                    },
                    {
                        "type": "text",
                        "value": "## 3. Eventarc: eventos de serviços\n\nO **Eventarc** entrega eventos de serviços do Google a um **destino**: uma **função do Cloud Run** (o nome atual das Cloud Functions, com deploy por `gcloud run deploy --function`), um serviço do Cloud Run, uma execução de workflow do **Dataform** ou um job do **Dataflow**.\n\nO gatilho filtra **tipo de evento e recurso**: o clássico é `google.cloud.storage.object.v1.finalized` num bucket, que dispara o destino a cada objeto finalizado, sem polling e sem cron."
                    },
                    {
                        "type": "code",
                        "value": "```bash\n# Função do Cloud Run (antes Cloud Functions)\ngcloud run deploy processar-arquivo \\\n  --source=. --function=processar --region=us-central1\n\n# Gatilho: objeto finalizado no bucket chama a função\ngcloud eventarc triggers create novo-arquivo \\\n  --location=us-central1 \\\n  --destination-run-service=processar-arquivo \\\n  --event-filters=type=google.cloud.storage.object.v1.finalized \\\n  --event-filters=bucket=meu-lake \\\n  --service-account=sa-pipelines@dados-prod.iam.gserviceaccount.com\n```"
                    },
                    {
                        "type": "table",
                        "value": "[[\"Ferramenta\",\"Papel no pipeline\"],[\"Pub/Sub\",\"transporta eventos entre produtor e consumidor\"],[\"Eventarc\",\"dispara um destino em evento de serviço do Google\"],[\"Workflows\",\"costura chamadas entre serviços em passos\"],[\"Composer\",\"orquestra DAGs complexas com Airflow\"]]"
                    },
                    {
                        "type": "text",
                        "value": "## 4. Workflows: o orquestrador leve\n\nO guia também cita o **Workflows** pra automação que costura serviços: uma definição em YAML ou JSON declara **passos** que chamam serviços por HTTP ou conectores, com condição, paralelismo e tratamento de erro. É serverless e sem Airflow: a escolha quando a sequência é de chamadas e o Composer seria infraestrutura demais."
                    },
                    {
                        "type": "text",
                        "value": "## 5. Escolhendo o gatilho na prova\n\n- Agenda fixa de SQL: **scheduled query**; DAG com dependências: **Composer**.\n- Volume contínuo de eventos de negócio: **Pub/Sub** até o consumidor.\n- Reação a evento de serviço do Google, como objeto no bucket: **Eventarc**.\n- Sequência de chamadas entre serviços com condição: **Workflows**.\n- As peças se combinam: Eventarc pode disparar um job Dataflow; Pub/Sub alimenta streaming contínuo."
                    },
                    {
                        "type": "text",
                        "value": "## 6. Resumo da aula\n\n- Pub/Sub: tópico e assinatura, entrega at-least-once, consumidor idempotente.\n- Sem transformação, assinatura com destino BigQuery; com transformação, Flex Template PubSub_to_BigQuery.\n- Eventarc liga evento de serviço a destino como função do Cloud Run, Dataform ou Dataflow.\n- Workflows orquestra chamadas entre serviços de forma leve e serverless."
                    }
                ],
                "questions": [
                    {
                        "statement": "Qual o papel do Pub/Sub num pipeline orientado a eventos?",
                        "difficulty": "facil",
                        "explanation": "Pub/Sub transporta mensagens: o produtor publica no tópico e a assinatura entrega ao consumidor, desacoplando os dois lados. Objeto no bucket é evento de serviço do Eventarc, agenda é scheduled query e sequência de jobs Spark é Dataproc.",
                        "options": [
                            {
                                "text": "Levar eventos ao consumidor via tópico e assinatura",
                                "isCorrect": true
                            },
                            {
                                "text": "Disparar uma função quando um objeto novo chega ao bucket",
                                "isCorrect": false
                            },
                            {
                                "text": "Agendar SQL recorrente dentro do BigQuery",
                                "isCorrect": false
                            },
                            {
                                "text": "Orquestrar jobs Spark com templates sequenciais",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Um CSV novo no bucket precisa disparar uma função do Cloud Run que valida o arquivo. Qual serviço conecta o evento ao destino?",
                        "difficulty": "facil",
                        "explanation": "Eventarc roteia eventos de serviços do Google, como objeto finalizado no Cloud Storage, pra um destino como uma função do Cloud Run. Pub/Sub exigiria alguém publicar a mensagem; os outros dois não reagem a evento de bucket.",
                        "options": [
                            {
                                "text": "Eventarc",
                                "isCorrect": true
                            },
                            {
                                "text": "Pub/Sub",
                                "isCorrect": false
                            },
                            {
                                "text": "Workflows",
                                "isCorrect": false
                            },
                            {
                                "text": "Composer",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Eventos de vendas chegam sem parar e precisam ser convertidos e deduplicados antes de gravar no BigQuery. Qual caminho?",
                        "difficulty": "medio",
                        "explanation": "Com transformação no caminho, o Flex Template PubSub_to_BigQuery processa o fluxo no Dataflow antes de gravar. A assinatura direta grava sem computação nenhuma e não converte nem deduplica; Eventarc e scheduled query não servem pra fluxo contínuo.",
                        "options": [
                            {
                                "text": "Dataflow com Flex Template PubSub_to_BigQuery",
                                "isCorrect": true
                            },
                            {
                                "text": "Assinatura direta do Pub/Sub pra tabela do BigQuery",
                                "isCorrect": false
                            },
                            {
                                "text": "Eventarc com gatilho de objeto finalizado no bucket",
                                "isCorrect": false
                            },
                            {
                                "text": "Scheduled query que consome a assinatura de hora em hora",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "O Pub/Sub entrega at-least-once. O que o consumidor do pipeline precisa tratar?",
                        "difficulty": "medio",
                        "explanation": "At-least-once garante entrega, não unicidade: a mesma mensagem pode chegar duas vezes até o ack, então o consumidor deduplica ou tolera o reprocessamento. Push muda o modo de entrega e não a garantia, e ordenação é recurso próprio da assinatura, não obrigação do consumidor.",
                        "options": [
                            {
                                "text": "Duplicatas, processando de forma idempotente",
                                "isCorrect": true
                            },
                            {
                                "text": "Ordenação global, serializando as mensagens na mão",
                                "isCorrect": false
                            },
                            {
                                "text": "Exactly once, ativando o modo push da assinatura",
                                "isCorrect": false
                            },
                            {
                                "text": "Retenção eterna, arquivando tudo em texto no bucket",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Costurar uma sequência de chamadas entre serviços internos (disparar job, chamar API, notificar), com condição no meio e sem manter Airflow. O que o guia cita?",
                        "difficulty": "dificil",
                        "explanation": "Workflows é o orquestrador leve: define passos que chamam serviços, com condição e paralelismo, serverless e sem Airflow. Composer resolveria mas mantém ambiente rodando, Eventarc dispara um destino por evento e Pub/Sub transporta mensagens em vez de orquestrar chamadas.",
                        "options": [
                            {
                                "text": "Workflows, com passos declarados em YAML",
                                "isCorrect": true
                            },
                            {
                                "text": "Composer, com um DAG completo em Python",
                                "isCorrect": false
                            },
                            {
                                "text": "Eventarc, com um gatilho para cada serviço",
                                "isCorrect": false
                            },
                            {
                                "text": "Pub/Sub, com uma assinatura push em cadeia",
                                "isCorrect": false
                            }
                        ]
                    }
                ]
            },
            {
                "titulo": "Monitorar pipeline com Logging e Monitoring",
                "blocks": [
                    {
                        "type": "text",
                        "value": "# Monitorar pipeline com Logging e Monitoring\n\nPipeline em produção precisa de duas respostas rápidas: **o que aconteceu** quando algo falhou e **como está evoluindo** a saúde da execução. O Google Cloud divide essa observabilidade em dois serviços com papéis distintos: o **Cloud Logging** guarda e consulta os registros; o **Cloud Monitoring** mede com métricas, dashboards e alertas."
                    },
                    {
                        "type": "quote",
                        "value": "Divisão de papéis que a prova cobra: **Logging** é o texto (registros com severidade e filtros); **Monitoring** é o número (métricas, gráficos e alertas). O alerta de falha de pipeline quase sempre nasce de uma **log-based metric**, a ponte entre os dois."
                    },
                    {
                        "type": "text",
                        "value": "## 1. Cloud Logging: onde o texto vive\n\nTodo serviço do pipeline escreve registros no **Cloud Logging**: workers do Dataflow, jobs do BigQuery, tarefas do Composer. Cada entrada tem **payload**, **severity** (de DEBUG a CRITICAL, com ERROR no meio) e **resource**, o tipo de recurso que gerou o registro, como `dataflow_step`.\n\nO **Logs Explorer** consulta com filtros que combinam esses campos; salvar a consulta deixa o diagnóstico a um clique."
                    },
                    {
                        "type": "code",
                        "value": "```bash\n# Erros de jobs Dataflow no mês\ngcloud logging read '\n  resource.type=\"dataflow_step\"\n  severity>=ERROR\n  timestamp>=\"2026-12-01T00:00:00Z\"\n' --limit=20 --format='value(textPayload)'\n```"
                    },
                    {
                        "type": "text",
                        "value": "## 2. Log-based metrics: log virando número\n\nUma **log-based metric** conta (ou distribui) as entradas que casam com um filtro e publica o resultado como métrica no **Cloud Monitoring**. O exemplo prático: contar entradas ERROR do resource `dataflow_step` por minuto transforma \"houve erro no job\" num número com histórico, pronto pra gráfico e alerta."
                    },
                    {
                        "type": "text",
                        "value": "## 3. Cloud Monitoring: métricas, dashboards e alertas\n\nO **Cloud Monitoring** coleta as métricas dos serviços (o **system lag** do Dataflow, o backlog de assinaturas do Pub/Sub, os bytes processados do BigQuery) junto com as log-based metrics. Sobre elas:\n\n- **Dashboards**: gráficos de séries temporais pra acompanhar a saúde do pipeline.\n- **Alerting policies**: condição na métrica, duração e **notification channels** (e-mail, Pub/Sub, Slack e outros) pra avisar o time.\n\nÉ o Monitoring, não o Logging, que **notifica**: ver o erro é diferente de ser avisado dele."
                    },
                    {
                        "type": "code",
                        "value": "```json\n{\n  \"displayName\": \"Erros no pipeline de Dataflow\",\n  \"combiner\": \"OR\",\n  \"conditions\": [\n    {\n      \"displayName\": \"Mais de zero erros\",\n      \"conditionThreshold\": {\n        \"filter\": \"metric.type=\\\"logging.googleapis.com/user/erros_pipeline\\\" AND resource.type=\\\"dataflow_step\\\"\",\n        \"comparison\": \"COMPARISON_GT\",\n        \"thresholdValue\": 0,\n        \"duration\": \"300s\"\n      }\n    }\n  ]\n}\n```"
                    },
                    {
                        "type": "table",
                        "value": "[[\"Eixo\",\"Cloud Logging\",\"Cloud Monitoring\"],[\"O que guarda\",\"entradas de log com severidade\",\"métricas em séries temporais\"],[\"Onde se usa\",\"Logs Explorer com filtros\",\"dashboards e alerting policies\"],[\"Pergunta que responde\",\"o que aconteceu no job\",\"como está evoluindo ao longo do tempo\"],[\"Ponte entre os dois\",\"cria a log-based metric\",\"recebe a métrica e alerta\"]]"
                    },
                    {
                        "type": "text",
                        "value": "## 4. O alerta de falha, passo a passo\n\n1. Criar a **log-based metric** que conta as entradas de erro do job no Cloud Logging.\n2. Criar a **alerting policy** no Monitoring com condição sobre essa métrica, como maior que zero por 5 minutos (`gcloud alpha monitoring policies create --policy-from-file=alerta.json`).\n3. Escolher o **notification channel** do time plantonista.\n\nO desenho serve pra job batch noturno que falha em silêncio: sem alerta, a falha espera alguém abrir o console pra ser notada."
                    },
                    {
                        "type": "quote",
                        "value": "Pegadinha: \"dashboard com o gráfico de erros\" não notifica ninguém; a resposta certa tem alerting policy com canal de notificação. Na outra direção, Logging sozinho não dispara alerta: a ponte é a log-based metric."
                    },
                    {
                        "type": "text",
                        "value": "## 5. Resumo da aula\n\n- Logging guarda e filtra o texto dos serviços do pipeline; severity e resource guiam a busca.\n- Log-based metric transforma filtro de log em número monitorável.\n- Monitoring tem dashboards e alerting policies com canais de notificação.\n- Alerta de falha: log-based metric, condição na policy, canal pro time."
                    }
                ],
                "questions": [
                    {
                        "statement": "Onde consultar o texto do erro registrado pelos workers de um job do Dataflow?",
                        "difficulty": "facil",
                        "explanation": "Os workers do Dataflow escrevem no Cloud Logging; o Logs Explorer filtra por resource e severity>=ERROR. O Monitoring mostra números e o job UI enxerga o grafo, mas o texto do erro vive no Logging.",
                        "options": [
                            {
                                "text": "No Logs Explorer do Cloud Logging, por severidade",
                                "isCorrect": true
                            },
                            {
                                "text": "No dashboard do Cloud Monitoring, com gráficos",
                                "isCorrect": false
                            },
                            {
                                "text": "No Dataflow job UI, aba de templates",
                                "isCorrect": false
                            },
                            {
                                "text": "No histórico de jobs do BigQuery",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Dashboards de métricas e alerting policies pertencem a qual serviço?",
                        "difficulty": "facil",
                        "explanation": "O Monitoring concentra métricas, dashboards e alertas com canais de notificação. Logging guarda registros, Error Reporting agrupa exceções de aplicação e Trace segue requisições distribuídas.",
                        "options": [
                            {
                                "text": "Cloud Monitoring",
                                "isCorrect": true
                            },
                            {
                                "text": "Cloud Logging",
                                "isCorrect": false
                            },
                            {
                                "text": "Error Reporting",
                                "isCorrect": false
                            },
                            {
                                "text": "Cloud Trace",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "O time quer um número por minuto com as entradas ERROR do job. Qual recurso cria essa métrica a partir dos logs?",
                        "difficulty": "medio",
                        "explanation": "A log-based metric conta as entradas que casam com o filtro e publica a série no Monitoring, com histórico e alerta. Filtro salvo só organiza a busca, uptime check testa endpoint e scheduled query roda SQL no BigQuery.",
                        "options": [
                            {
                                "text": "Log-based metric no Cloud Logging",
                                "isCorrect": true
                            },
                            {
                                "text": "Filtro salvo no Logs Explorer",
                                "isCorrect": false
                            },
                            {
                                "text": "Uptime check do Cloud Monitoring",
                                "isCorrect": false
                            },
                            {
                                "text": "Scheduled query do BigQuery",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Acompanhar o system lag de um job Dataflow em gráfico ao longo da semana. Onde isso é montado?",
                        "difficulty": "medio",
                        "explanation": "System lag é uma métrica do serviço Dataflow: o gráfico de série temporal vive num dashboard do Cloud Monitoring. Sink exporta logs, severity classifica a entrada e o BigQuery não expõe métrica de job Dataflow.",
                        "options": [
                            {
                                "text": "Num dashboard do Cloud Monitoring",
                                "isCorrect": true
                            },
                            {
                                "text": "Num sink do Cloud Logging",
                                "isCorrect": false
                            },
                            {
                                "text": "Na severity das entradas de log",
                                "isCorrect": false
                            },
                            {
                                "text": "No botão Schedule do BigQuery",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Job batch noturno falha em silêncio e o time só percebe dias depois. Qual desenho a prova espera pra avisar na hora?",
                        "difficulty": "dificil",
                        "explanation": "A cadeia correta é log-based metric contando os erros, alerting policy com condição sobre ela e canal de notificação avisando o time. Dashboard e consulta manual dependem de alguém olhando, e aumentar o retry disfarça a falha em vez de avisar.",
                        "options": [
                            {
                                "text": "Log-based metric com alerting policy e canal de notificação",
                                "isCorrect": true
                            },
                            {
                                "text": "Dashboard com o gráfico de erros das últimas quatro semanas",
                                "isCorrect": false
                            },
                            {
                                "text": "Consulta manual do Logs Explorer no começo do dia",
                                "isCorrect": false
                            },
                            {
                                "text": "Retry maior no Composer mascarando a falha transitória",
                                "isCorrect": false
                            }
                        ]
                    }
                ]
            }
        ]
    },
    {
        "titulo": "Módulo 7 - Governança e fechamento",
        "aulas": [
            {
                "titulo": "IAM pra dados: papéis e least privilege",
                "blocks": [
                    {
                        "type": "text",
                        "value": "# IAM pra dados: papéis e least privilege\n\nGovernança começa por quem pode fazer o quê. A seção Data Management do exame cobra IAM de forma prática: dado um cenário de acesso a dados, escolher o papel certo, no escopo certo, para a entidade certa. Nada de decoreba de console: a prova quer o raciocínio de menor privilégio aplicado a dados."
                    },
                    {
                        "type": "quote",
                        "value": "A prova cobra três escolhas juntas: o **papel** (predefined contra basic), o **escopo** (projeto contra dataset ou bucket) e a **entidade** (grupo contra pessoa). Least privilege é responder as três com a opção mais estreita que resolve."
                    },
                    {
                        "type": "text",
                        "value": "## 1. Papel, permissão e binding\n\nTrês conceitos que sustentam tudo:\n\n1. **Permissão**: a menor unidade, no formato `serviço.recurso.verbo`, como `bigquery.tables.getData` (ler dados de tabela) ou `storage.objects.get` (baixar objeto).\n2. **Papel** (role): coleção nomeada de permissões, como `roles/bigquery.dataViewer`. Você concede papel, não permissão avulsa.\n3. **Binding**: a linha da policy que liga membro (pessoa, grupo ou conta de serviço) + papel + recurso. É o que você cria com `add-iam-policy-binding`."
                    },
                    {
                        "type": "text",
                        "value": "## 2. Papéis básicos, os legados\n\nOs papéis **basic** (`Owner`, `Editor`, `Viewer`) são anteriores à granularidade por serviço e valem para quase tudo dentro de um projeto: a documentação os chama de legacy basic roles e desaconselha em produção.\n\nO perigo para dados é o `Viewer`: no nível de projeto ele inclui ler metadados e **dados** de todos os datasets do BigQuery e listar objetos de todos os buckets. Um analista que devia ver só vendas passa a ver tudo. Existem também as versões finas `Admin`, `Writer` e `Reader` por serviço, mas estão em Preview: a prova não trata como padrão."
                    },
                    {
                        "type": "text",
                        "value": "## 3. Papéis predefinidos pra dados\n\nOs papéis **predefined** são por serviço e escopo estreito. Os que o exame mais cita:"
                    },
                    {
                        "type": "table",
                        "value": "[[\"Papel\",\"O que concede\",\"Uso típico\"],[\"roles/bigquery.dataViewer\",\"ler metadados e dados das tabelas\",\"analista que só consulta\"],[\"roles/bigquery.dataEditor\",\"criar, atualizar e excluir tabelas\",\"engenheiro de carga\"],[\"roles/bigquery.jobUser\",\"rodar jobs como queries e cargas\",\"quem executa consultas\"],[\"roles/storage.objectViewer\",\"listar e ler objetos do bucket\",\"consumidor do lake\"],[\"roles/storage.objectCreator\",\"subir objetos sem poder ler\",\"aplicação que só escreve\"]]"
                    },
                    {
                        "type": "code",
                        "value": "```bash\n# jobUser no projeto: sem ele a query nem chega a rodar\ngcloud projects add-iam-policy-binding dados-prod \\\n  --member=group:analistas@empresa.com.br \\\n  --role=roles/bigquery.jobUser\n\n# dataViewer só no dataset de vendas, não no projeto\nbq add-iam-policy-binding \\\n  --member=group:analistas@empresa.com.br \\\n  --role=roles/bigquery.dataViewer \\\n  dados-prod:vendas\n```"
                    },
                    {
                        "type": "text",
                        "value": "## 4. O escopo: o menor que resolve\n\nO IAM do BigQuery aceita binding no projeto, no **dataset** e até na **tabela**; o do Storage, no projeto e no **bucket**. Least privilege manda descer: em vez de `dataViewer` no projeto (todos os datasets), conceda só no dataset de vendas.\n\nUm refinamento clássico é a **authorized view**: uma view no dataset A autorizada a ler tabela do dataset B. O analista ganha acesso à view, que expõe só as colunas permitidas, sem enxergar o dataset original. É a resposta padrão quando o enunciado pede expor um recorte sem abrir o dataset inteiro."
                    },
                    {
                        "type": "quote",
                        "value": "Pegadinha recorrente: o analista tem `dataViewer` no dataset mas a query falha citando `bigquery.jobs.create`. Falta `roles/bigquery.jobUser`, porque rodar query é executar um job, permissão separada da leitura de dados."
                    },
                    {
                        "type": "text",
                        "value": "## 5. Grupos, não pessoas\n\nConceda papel para um **grupo Google** (como `group:analistas@empresa.com.br`), nunca para cada pessoa. Quem entra no grupo ganha o acesso; quem sai, perde; e a policy do projeto não vira uma lista de pessoas com licenças de saída. A prova quase sempre coloca \"conceder o papel ao grupo\" como a opção correta contra \"conceder a cada usuário\" e \"conta de serviço compartilhada\"."
                    },
                    {
                        "type": "text",
                        "value": "## 6. Resumo da aula\n\n- Permissão é a unidade; papel é o pacote; binding liga papel, membro e recurso.\n- Basic roles são legados e amplos demais: `Viewer` de projeto lê dados de todos os datasets.\n- Predefined por serviço: `bigquery.dataViewer`, `bigquery.dataEditor`, `bigquery.jobUser`, `storage.objectViewer`.\n- Escopo no menor nível: dataset e tabela no BigQuery, bucket no Storage; authorized view para recortes.\n- Sempre grupo, nunca pessoa; e query precisa de `jobUser` além de `dataViewer`."
                    }
                ],
                "questions": [
                    {
                        "statement": "O time de analistas precisa apenas consultar as tabelas de um dataset do BigQuery, sem criar nem excluir nada. Qual concessão segue o least privilege?",
                        "difficulty": "facil",
                        "explanation": "roles/bigquery.dataViewer dá leitura de metadados e dados, e aplicado apenas no dataset restringe o alcance ao necessário. O papel básico Viewer no projeto exporia todos os datasets; dataEditor e dataOwner concedem escrita e controle demais.",
                        "options": [
                            {
                                "text": "Papel básico Viewer em todo o projeto",
                                "isCorrect": false
                            },
                            {
                                "text": "roles/bigquery.dataViewer apenas no dataset",
                                "isCorrect": true
                            },
                            {
                                "text": "roles/bigquery.dataEditor em todo o projeto",
                                "isCorrect": false
                            },
                            {
                                "text": "roles/bigquery.dataOwner no projeto",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Por que os papéis básicos (Owner, Editor, Viewer) são desaconselhados pela prova em cenários de dados?",
                        "difficulty": "facil",
                        "explanation": "Os papéis básicos são amplos demais: um Viewer de projeto lê dados de todos os datasets e buckets, violando o least privilege. Eles seguem existindo como legados, não foram descontinuados, e o problema não é nem o nível nem o faturamento.",
                        "options": [
                            {
                                "text": "São amplos demais e violam o least privilege",
                                "isCorrect": true
                            },
                            {
                                "text": "Foram descontinuados e não funcionam mais",
                                "isCorrect": false
                            },
                            {
                                "text": "Só podem ser usados no nível da organização",
                                "isCorrect": false
                            },
                            {
                                "text": "Exigem habilitar o faturamento antes do uso",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Um analista recebeu roles/bigquery.dataViewer no dataset, mas toda query falha com Access Denied citando bigquery.jobs.create. O que está faltando?",
                        "difficulty": "medio",
                        "explanation": "Rodar consulta é executar um job, o que exige a permissão bigquery.jobs.create, entregue pelo papel roles/bigquery.jobUser. O dataViewer já cobre a leitura; dataEditor, Editor e admin são excesso para o problema.",
                        "options": [
                            {
                                "text": "roles/bigquery.jobUser no projeto",
                                "isCorrect": true
                            },
                            {
                                "text": "roles/bigquery.dataEditor no dataset",
                                "isCorrect": false
                            },
                            {
                                "text": "Papel básico Editor no projeto",
                                "isCorrect": false
                            },
                            {
                                "text": "roles/bigquery.admin no dataset",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Analistas devem acessar somente o dataset de vendas, sem ver os demais datasets do projeto de dados. Qual é o menor escopo de concessão?",
                        "difficulty": "medio",
                        "explanation": "O IAM do BigQuery aceita binding no próprio dataset, que é o menor escopo que resolve o caso. Conceder no projeto, na pasta ou na organização atinge muito mais recursos do que o necessário.",
                        "options": [
                            {
                                "text": "No próprio dataset, para o grupo do time",
                                "isCorrect": true
                            },
                            {
                                "text": "No projeto que contém o dataset de vendas",
                                "isCorrect": false
                            },
                            {
                                "text": "Na organização, herdando para todos os projetos",
                                "isCorrect": false
                            },
                            {
                                "text": "Na pasta acima do projeto de dados",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Cenário: consultoria com alta rotatividade precisa dar a 15 analistas leitura de um dataset e permissão de rodar queries, revogando o acesso quando alguém sai. Qual prática a prova espera?",
                        "difficulty": "dificil",
                        "explanation": "Criar um grupo Google, adicionar o dataViewer no dataset e o jobUser no projeto centraliza o ciclo de vida: entrar no grupo dá acesso, sair revoga, sem tocar a policy a cada mudança. Concessão individual não escala, papel básico Viewer expõe o projeto e conta de serviço compartilhada é antipadrão de segurança.",
                        "options": [
                            {
                                "text": "Um grupo com dataViewer no dataset e jobUser",
                                "isCorrect": true
                            },
                            {
                                "text": "Papel básico Viewer para cada pessoa do time",
                                "isCorrect": false
                            },
                            {
                                "text": "dataViewer individual para cada analista que entra",
                                "isCorrect": false
                            },
                            {
                                "text": "Conta de serviço compartilhada com chave exportada",
                                "isCorrect": false
                            }
                        ]
                    }
                ]
            },
            {
                "titulo": "Acesso no Cloud Storage e Analytics Hub",
                "blocks": [
                    {
                        "type": "text",
                        "value": "# Acesso no Cloud Storage e Analytics Hub\n\nO Cloud Storage nasceu com dois sistemas de controle, IAM e ACLs, e a prova cobra justamente essa história: quando usar cada um, o que o uniform bucket-level access muda e como dar acesso temporário ou público. Depois entra o Analytics Hub, o jeito gerenciado de compartilhar datasets entre organizações."
                    },
                    {
                        "type": "quote",
                        "value": "Quatro perguntas clássicas desta aula: bucket **público ou privado**; o que o **uniform bucket-level access** muda; como dar download temporário (**signed URL**); como compartilhar dados entre organizações (**Analytics Hub**)."
                    },
                    {
                        "type": "text",
                        "value": "## 1. IAM e ACLs: os dois sistemas\n\nO **IAM** concede papéis no projeto ou no bucket, para pessoas, grupos e contas de serviço: é o sistema recomendado. As **ACLs** são o mecanismo antigo, com até 100 entradas por objeto, que permite conceder leitura ou escrita objeto a objeto.\n\nA regra moderna é gerenciar tudo por IAM e deixar as ACLs de lado. O acesso público por ACL de objeto é justamente o que costuma vazar em auditorias, porque o time esquece qual objeto foi aberto."
                    },
                    {
                        "type": "text",
                        "value": "## 2. Uniform bucket-level access\n\nAtivar o **uniform bucket-level access** desliga as concessões por ACL: todo o acesso ao bucket passa a ser decidido só pelo IAM (do bucket ou de níveis acima). O Google recomenda como padrão para buckets novos, e combinado com o **public access prevention** ele garante que nenhum objeto fique público sem decisão explícita.\n\nA pegadinha: com uniform ativado, uma ACL pública colocada num objeto simplesmente não tem efeito. Se o enunciado diz que o bucket usa uniform e pergunta por que o objeto está inacessível, a resposta é que o acesso vem do IAM do bucket, não da ACL."
                    },
                    {
                        "type": "code",
                        "value": "```bash\n# Uniform bucket-level access no bucket (recomendado)\ngcloud storage buckets update gs://lake-empresa \\\n  --uniform-bucket-level-access\n\n# Site estático: acesso público de leitura pelo IAM\ngcloud storage buckets add-iam-policy-binding gs://site-estatico \\\n  --member=allUsers \\\n  --role=roles/storage.objectViewer\n```"
                    },
                    {
                        "type": "text",
                        "value": "## 3. Bucket público contra privado\n\nTodo bucket nasce **privado**: sem binding explícito, ninguém além das concessões IAM acessa. Existem dois membros especiais para abrir:\n\n- **allUsers**: qualquer pessoa na internet, sem login.\n- **allAuthenticatedUsers**: qualquer conta Google autenticada.\n\nO caso legítimo de público é conteúdo de site estático ou assets públicos: `allUsers` com `roles/storage.objectViewer`. Dado de negócio nunca vai pra esses membros."
                    },
                    {
                        "type": "text",
                        "value": "## 4. Signed URL pra acesso temporário\n\nA **signed URL** é um link assinado (por você ou por uma conta de serviço) que dá acesso a **um objeto** por um período curto, e o destinatário não precisa de credencial Google nenhuma: quem tem o link dentro da validade, baixa.\n\nÉ a resposta para \"o parceiro precisa baixar o relatório nas próximas 48 horas e não tem conta Google\". Não abre bucket, não vale para outros objetos e expira sozinha: três propriedades que o distrator \"conceder Viewer\" não tem."
                    },
                    {
                        "type": "code",
                        "value": "```bash\n# Link de download válido por 48 horas para um objeto\ngcloud storage sign-url gs://lake-empresa/relatorios/parceiro.pdf \\\n  --duration=12h\n```"
                    },
                    {
                        "type": "text",
                        "value": "## 5. Analytics Hub: data exchanges entre organizações\n\nO **Analytics Hub** é o serviço de data exchange do BigQuery: um **publicador** cria um exchange e publica **listings** (catálogos de datasets); **assinantes** de outra organização, com convite, criam um **linked dataset** na conta deles e consultam.\n\nO ponto que a prova cobra: o dado não é copiado para a conta do assinante, ele permanece na conta do publicador, que segue governando quem acessa o quê. O assinante consulta e paga o processamento das próprias queries. É o desenho para comercializar dados, trocar dados entre subsidiárias ou com parceiros, sem exportar arquivos."
                    },
                    {
                        "type": "table",
                        "value": "[[\"Mecanismo\",\"O que entrega\",\"Quando usar\"],[\"IAM do bucket\",\"acesso duradouro a contas e grupos\",\"times internos\"],[\"allUsers com objectViewer\",\"acesso público a qualquer pessoa\",\"site estático e assets\"],[\"Signed URL\",\"download temporário de um objeto\",\"parceiro sem conta Google\"],[\"Analytics Hub\",\"listings entre organizações\",\"trocar ou vender dados\"]]"
                    },
                    {
                        "type": "quote",
                        "value": "Distinção cobrada: signed URL resolve acesso pontual e temporário a um objeto; Analytics Hub resolve compartilhamento recorrente e governado de datasets entre organizações. Troque um pelo outro e a questão cai."
                    },
                    {
                        "type": "text",
                        "value": "## 6. Resumo da aula\n\n- IAM é o sistema recomendado; ACL por objeto é legado e fonte de vazamento.\n- Uniform bucket-level access desativa ACLs e centraliza no IAM; público só com decisão explícita.\n- Público significa `allUsers` ou `allAuthenticatedUsers`; caso legítimo é site estático.\n- Signed URL: objeto específico, validade curta, sem credencial Google do lado de quem baixa.\n- Analytics Hub: exchange com listings e linked datasets, o dado fica com o publicador."
                    }
                ],
                "questions": [
                    {
                        "statement": "Um fornecedor precisa baixar um relatório do seu bucket nas próximas 48 horas e não tem conta Google. Qual mecanismo entrega o acesso?",
                        "difficulty": "facil",
                        "explanation": "A signed URL dá acesso temporário a um objeto específico sem exigir credencial Google de quem recebe o link. Conceder allUsers abre o bucket para a internet, e Viewer ou ACL não têm prazo de expiração.",
                        "options": [
                            {
                                "text": "Signed URL com validade de 48 horas",
                                "isCorrect": true
                            },
                            {
                                "text": "Conceder allUsers por dois dias",
                                "isCorrect": false
                            },
                            {
                                "text": "Papel Viewer para a pessoa no projeto",
                                "isCorrect": false
                            },
                            {
                                "text": "ACL de leitura no objeto sem expiração",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "O que muda num bucket quando o uniform bucket-level access é ativado?",
                        "difficulty": "facil",
                        "explanation": "Com uniform ativado, as ACLs deixam de valer e todo o acesso passa a ser decidido apenas pelo IAM do bucket e de níveis acima. Ele não bloqueia downloads, não libera público por padrão e não filtra objetos sem ACL.",
                        "options": [
                            {
                                "text": "As ACLs deixam de valer e o acesso vira só IAM",
                                "isCorrect": true
                            },
                            {
                                "text": "O bucket aceita apenas objetos sem ACL pública",
                                "isCorrect": false
                            },
                            {
                                "text": "Os objetos ficam bloqueados para qualquer download",
                                "isCorrect": false
                            },
                            {
                                "text": "O acesso público passa a ser permitido por padrão",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Uma equipe publica o front de um site estático num bucket do Cloud Storage que qualquer visitante deve acessar. Qual concessão atende?",
                        "difficulty": "medio",
                        "explanation": "Site estático público é o caso legítimo de allUsers com roles/storage.objectViewer no IAM do bucket. Signed URL não serve para página inicial e ACL por objeto é legado, contrário ao uniform bucket-level access.",
                        "options": [
                            {
                                "text": "allUsers com roles/storage.objectViewer",
                                "isCorrect": true
                            },
                            {
                                "text": "allAuthenticatedUsers com storage.admin",
                                "isCorrect": false
                            },
                            {
                                "text": "Signed URL permanente para a home do site",
                                "isCorrect": false
                            },
                            {
                                "text": "ACL pública por objeto em cada arquivo novo",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Dois bancos vão trocar conjuntos analíticos de forma recorrente, cada um na sua organização, sem copiar arquivos nem abrir a rede. Qual serviço a prova indica?",
                        "difficulty": "medio",
                        "explanation": "O Analytics Hub existe para compartilhar datasets entre organizações com data exchanges e listings: o assinante consulta um linked dataset e o dado permanece com o publicador. Transfer Appliance é migração física, signed URL é pontual para um objeto e bucket com allUsers seria público.",
                        "options": [
                            {
                                "text": "Analytics Hub com data exchange e listings",
                                "isCorrect": true
                            },
                            {
                                "text": "Transfer Appliance entre as duas contas",
                                "isCorrect": false
                            },
                            {
                                "text": "Signed URLs diárias para cada tabela",
                                "isCorrect": false
                            },
                            {
                                "text": "Bucket compartilhado com acesso allUsers",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Cenário: uma provedora quer publicar centenas de conjuntos para clientes de outras organizações, controlando quem assina o quê e mantendo a governança e o dado na origem. O que a prova espera?",
                        "difficulty": "dificil",
                        "explanation": "Um data exchange no Analytics Hub com listings dá controle de assinatura por cliente e mantém o dado na conta da provedora, que governa acesso e cobrança de armazenamento. Exportar para buckets dos clientes perde governança, signed URLs em lote não escala e Viewer do projeto expõe muito mais que os listings.",
                        "options": [
                            {
                                "text": "Criar um data exchange com listings no Analytics Hub",
                                "isCorrect": true
                            },
                            {
                                "text": "Exportar CSVs para um bucket público dos clientes",
                                "isCorrect": false
                            },
                            {
                                "text": "Gerar signed URLs em lote para cada consumidor",
                                "isCorrect": false
                            },
                            {
                                "text": "Conceder papel Viewer do projeto a cada cliente",
                                "isCorrect": false
                            }
                        ]
                    }
                ]
            },
            {
                "titulo": "Lifecycle, custo e arquivamento",
                "blocks": [
                    {
                        "type": "text",
                        "value": "# Lifecycle, custo e arquivamento\n\nDado parado é dinheiro parado, e a seção Data Management cobra as alavancas: classe de armazenamento conforme o padrão de acesso (revendo o M2), regras de lifecycle que movem e apagam objetos, expiration de tabelas e partições no BigQuery e arquivamento como requisito de negócio."
                    },
                    {
                        "type": "quote",
                        "value": "Pergunta de custo quase sempre responde **lifecycle**: transição de classe pela idade, expiração automática de objeto e de tabela ou partição. \"Reduzir custo sem perder dado\" é transição de classe; \"apagar ao fim da retenção\" é regra Delete."
                    },
                    {
                        "type": "text",
                        "value": "## 1. Classes de armazenamento pelo acesso\n\nRevisão do M2 com foco em decisão de custo. O preço do armazenamento cai de classe em classe, e o da recuperação sobe; a regra é escolher pela frequência de acesso esperada:\n\n1. **Standard**: acesso frequente, dados de pipeline ativo.\n2. **Nearline**: acesso da ordem de uma vez por mês, como backup mensal.\n3. **Coldline**: acesso da ordem de uma vez por trimestre, como auditoria.\n4. **Archive**: acesso menos de uma vez por ano, retenção longa.\n\nA pegadinha de custo: guardar dado de acesso raro em Standard, ou acesso frequente em Archive, que paga recuperação alta a cada leitura."
                    },
                    {
                        "type": "table",
                        "value": "[[\"Classe\",\"Padrão de acesso típico\",\"Exemplo de uso\"],[\"Standard\",\"várias vezes por mês\",\"dados de pipeline ativo\"],[\"Nearline\",\"cerca de uma vez por mês\",\"backups mensais\"],[\"Coldline\",\"cerca de uma vez por trimestre\",\"auditoria trimestral\"],[\"Archive\",\"menos de uma vez por ano\",\"retenção por compliance\"]]"
                    },
                    {
                        "type": "text",
                        "value": "## 2. Regras de lifecycle no bucket\n\nO **lifecycle management** aplica ações automáticas quando as condições casam. As ações principais são `Delete` (apagar objeto) e `SetStorageClass` (mudar a classe), e as condições usam idade (`age` em dias), data de criação, número de versões mais novas e prefixo de nome, entre outras.\n\nO desenho típico de lake: objetos nascem em Standard, descem de classe conforme envelhecem e são apagados ao fim da retenção. Tudo sem cron e sem alguém lembrando."
                    },
                    {
                        "type": "code",
                        "value": "```json\n{\n  \"rule\": [\n    {\n      \"action\": {\"type\": \"SetStorageClass\", \"storageClass\": \"COLDLINE\"},\n      \"condition\": {\"age\": 90}\n    },\n    {\n      \"action\": {\"type\": \"Delete\"},\n      \"condition\": {\"age\": 2555}\n    }\n  ]\n}\n```"
                    },
                    {
                        "type": "code",
                        "value": "```bash\n# Aplicar as regras acima ao bucket\ngcloud storage buckets update gs://lake-empresa \\\n  --update-lifecycle-file=lifecycle.json\n```"
                    },
                    {
                        "type": "text",
                        "value": "## 3. Expiration de tabelas e partições no BigQuery\n\nO BigQuery tem o equivalente do lifecycle para o armazenamento de tabelas: **expiração**. No dataset, `default_table_expiration_days` faz toda tabela morrer tantos dias após a criação; em tabela particionada, `partition_expiration_days` apaga cada partição pela idade dela.\n\nÉ a resposta para o custo de staging que cresce sem controle: tabelas e partições temporárias deixam de ser um problema de memória do time e viram uma regra declarada uma vez."
                    },
                    {
                        "type": "code",
                        "value": "```sql\n-- Tabelas do dataset de staging expiram 30 dias após a criação\nALTER SCHEMA `dados-prod.staging`\nSET OPTIONS (default_table_expiration_days = 30);\n\n-- Partição expira 30 dias após a própria data de referência\nCREATE TABLE `dados-prod.staging.eventos` (\n  evento_id STRING,\n  payload STRING,\n  data_evento DATE\n)\nPARTITION BY data_evento\nOPTIONS (partition_expiration_days = 30);\n```"
                    },
                    {
                        "type": "text",
                        "value": "## 4. Arquivamento como requisito de negócio\n\nArquivar não é otimização: é requisito. Quando o enunciado traz compliance (\"guardar por 5 anos\", \"retenção regulatória\"), a resposta descreve a regra, não a boa vontade: classe **Archive** (ou Coldline) pela raridade de acesso, com expiração automática na idade exata exigida.\n\nPara histórico antigo que ainda pode ser consultado no warehouse, o padrão é exportar a tabela do BigQuery para o bucket em Parquet e aplicar lifecycle lá, expirando a tabela para tirar o custo do warehouse."
                    },
                    {
                        "type": "quote",
                        "value": "Se a opção falar em script manual mensal ou \"treinar o time\", é distrator: a prova quer gerência de ciclo de vida automática, com regras declaradas no bucket ou no dataset."
                    },
                    {
                        "type": "text",
                        "value": "## 5. Resumo da aula\n\n- Classe pelo padrão de acesso: Standard frequente até Archive para acesso raro.\n- Lifecycle: ações `SetStorageClass` e `Delete` com condições como `age`; automático, sem cron.\n- BigQuery: `default_table_expiration_days` no dataset e `partition_expiration_days` na tabela.\n- Arquivamento por compliance: Archive com expiração na idade exigida; histórico em Parquet no bucket.\n- Custo cai com transição de classe; retenção termina com Delete."
                    }
                ],
                "questions": [
                    {
                        "statement": "Logs de auditoria precisam ser guardados por anos e são acessados menos de uma vez por ano. Qual classe de armazenamento minimiza o custo?",
                        "difficulty": "facil",
                        "explanation": "Archive tem o menor preço de armazenamento e é indicada para acesso raro, o perfil exato do enunciado. Standard, Nearline e Coldline cobram mais por GB guardado para dados parados.",
                        "options": [
                            {
                                "text": "Archive",
                                "isCorrect": true
                            },
                            {
                                "text": "Standard",
                                "isCorrect": false
                            },
                            {
                                "text": "Nearline",
                                "isCorrect": false
                            },
                            {
                                "text": "Coldline",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Qual regra de lifecycle apaga objetos 365 dias depois da criação?",
                        "difficulty": "facil",
                        "explanation": "A ação Delete combinada com a condição age de 365 dias apaga cada objeto ao completar um ano. As outras ações movem de classe, abortam multipart upload ou usam condição que não mede idade.",
                        "options": [
                            {
                                "text": "action Delete com condition age de 365",
                                "isCorrect": true
                            },
                            {
                                "text": "action Delete com condition isLive true",
                                "isCorrect": false
                            },
                            {
                                "text": "action SetStorageClass Archive com age 365",
                                "isCorrect": false
                            },
                            {
                                "text": "action AbortIncompleteMultipartUpload age 365",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Tabelas de staging criadas a cada carga no BigQuery acumulam custo de armazenamento e ninguém lembra de apagá-las. Qual recurso resolve?",
                        "difficulty": "medio",
                        "explanation": "O default table expiration do dataset faz cada tabela expirar sozinha N dias após a criação, sem intervenção. Lifecycle de bucket não alcança tabelas do BigQuery, e scheduled query manual volta a depender de alguém.",
                        "options": [
                            {
                                "text": "Default table expiration no dataset",
                                "isCorrect": true
                            },
                            {
                                "text": "Regra de lifecycle Delete no bucket",
                                "isCorrect": false
                            },
                            {
                                "text": "Scheduled query que apaga tabelas antigas",
                                "isCorrect": false
                            },
                            {
                                "text": "Particionamento das tabelas por data",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Um regulador exige guardar os dados por 5 anos, com acesso raro e estimado, e apagar tudo ao fim do prazo. Qual desenho corta custo e cumpre a regra?",
                        "difficulty": "medio",
                        "explanation": "Classe Archive minimiza o custo de dado parado de acesso raro e a regra Delete com age de 5 anos cumpre a retenção e apaga no prazo. Cópias manuais e renovações anuais dependem de processo, e CSV local tira o dado da governança da nuvem.",
                        "options": [
                            {
                                "text": "Classe Archive com expiração em 5 anos por lifecycle",
                                "isCorrect": true
                            },
                            {
                                "text": "Classe Standard com cópia manual anual pro storage",
                                "isCorrect": false
                            },
                            {
                                "text": "Classe Nearline renovada a cada ano pela equipe",
                                "isCorrect": false
                            },
                            {
                                "text": "Exportação para CSV local com retenção no sistema",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Cenário: 3 anos de logs num bucket Standard, 90% sem acesso há mais de um ano, fatura alta e nenhum dado pode ser perdido. Qual ação ataca o custo sem risco?",
                        "difficulty": "dificil",
                        "explanation": "Uma regra de lifecycle com SetStorageClass move os objetos antigos para classe mais barata sem apagar nada, atacando 90% da fatura de armazenamento. Apagar objetos viola o requisito de não perder dados, trocar região não muda classe e recomprimir objetos é operação manual com risco e pouco ganho.",
                        "options": [
                            {
                                "text": "Regra lifecycle que move objetos antigos de classe",
                                "isCorrect": true
                            },
                            {
                                "text": "Regra lifecycle que apaga objetos com mais de um ano",
                                "isCorrect": false
                            },
                            {
                                "text": "Migrar o bucket para uma região mais barata",
                                "isCorrect": false
                            },
                            {
                                "text": "Compactar tudo com gzip e recriar os objetos",
                                "isCorrect": false
                            }
                        ]
                    }
                ]
            },
            {
                "titulo": "HA, DR e criptografia (GMEK, CMEK, CSEK)",
                "blocks": [
                    {
                        "type": "text",
                        "value": "# HA, DR e criptografia (GMEK, CMEK, CSEK)\n\nDuas perguntas fecham a gestão de dados: se a infraestrutura cai, o dado sobrevive (HA e DR)? Se alguém erra, dá pra voltar (backup)? E por baixo de tudo, criptografia: em trânsito, em repouso e quem segura a chave."
                    },
                    {
                        "type": "quote",
                        "value": "**Backup** protege contra erro lógico (delete errado, UPDATE sem WHERE); **replicação** protege contra falha de infraestrutura. A prova troca um pelo outro nos distratores. Criptografia: GMEK é o padrão automático, CMEK é controle no Cloud KMS, CSEK o Google nem guarda."
                    },
                    {
                        "type": "text",
                        "value": "## 1. Backup contra replicação\n\n- **Backup** é uma cópia de um ponto no tempo, lida raramente. Salva de erro lógico: rollback de um DELETE, restauração de um drop, retorno a ontem.\n- **Replicação** é uma cópia viva e sincronizada em outro lugar. Salva de falha de infraestrutura: zona que cai, região indisponível.\n\nA distinção que derruba candidato: uma réplica síncrona replica o erro também. O UPDATE sem WHERE chega à réplica em milissegundos; só um backup com recuperação point-in-time devolve o estado anterior."
                    },
                    {
                        "type": "text",
                        "value": "## 2. Backups gerenciados por serviço\n\nO essencial por serviço de dados:"
                    },
                    {
                        "type": "table",
                        "value": "[[\"Serviço\",\"Mecanismo\",\"Protege contra\"],[\"Cloud SQL\",\"backup automático com PITR\",\"erro lógico e restauração de ponto\"],[\"BigQuery\",\"time travel e table snapshot\",\"delete ou edição recente\"],[\"BigQuery\",\"exportação da tabela pro storage\",\"cópia lógica de longo prazo\"],[\"Cloud Storage\",\"object versioning\",\"sobrescrita e exclusão de objeto\"]]"
                    },
                    {
                        "type": "text",
                        "value": "No **Cloud SQL**, os backups automáticos combinados com o **point-in-time recovery (PITR)** refazem o log de transações até um ponto escolhido. No **BigQuery**, o **time travel** permite consultar o estado da tabela numa janela configurável entre 2 e 7 dias, e o **table snapshot** congela uma versão por mais tempo; a **exportação** da tabela para o Cloud Storage é a cópia lógica que sobrevive até à exclusão do dataset."
                    },
                    {
                        "type": "code",
                        "value": "```bash\n# Cloud SQL: backup na madrugada e PITR ligado\ngcloud sql instances patch vendas-prod \\\n  --backup-start-time=03:00 \\\n  --enable-point-in-time-recovery\n```"
                    },
                    {
                        "type": "text",
                        "value": "## 3. Replicação e escolha de região\n\nAlta disponibilidade começa pela região: perto dos usuários, com pelo menos duas zonas, porque zona cai com manutenção e incidente. Para sobreviver à perda de uma **região inteira**, a réplica precisa estar em outra região:\n\n- **Cloud SQL**: a alta disponibilidade usa uma réplica de zona síncrona com failover automático; as **réplicas de leitura** em outras regiões são assíncronas e servem leitura e recuperação.\n- **Spanner**: instância **multi-região** mantém réplicas de votação síncronas em mais de uma região e continua servindo com SLO de 99,999% mesmo perdendo uma região.\n- **Cloud Storage**: bucket **dual-region** replica em duas regiões específicas; **multi-region** espalha por um território, com replicação geográfica automática."
                    },
                    {
                        "type": "text",
                        "value": "## 4. Criptografia: em trânsito e em repouso\n\n**Em trânsito** é o dado viajando: protegido por TLS nas APIs e conexões do Google Cloud. **Em repouso** é o dado parado em disco, incluindo backups: o Google Cloud criptografa por padrão com AES-256, sem você configurar nada. A pergunta da prova nunca é \"existe criptografia?\" e sim \"quem segura a chave?\", e aí existem três modelos."
                    },
                    {
                        "type": "text",
                        "value": "## 5. GMEK, CMEK e CSEK\n\n1. **GMEK** (Google-managed encryption keys): o Google cria, guarda e roda as chaves. É o padrão de todos os serviços, sem configuração e sem custo extra de gerência.\n2. **CMEK** (customer-managed): a chave vive num keyring do **Cloud KMS** na SUA conta. O serviço usa a chave via service agent; você define rotação, desativa a chave para cortar acesso e audita cada uso nos logs. Para o requisito \"a empresa controla e audita a chave\", é a resposta.\n3. **CSEK** (customer-supplied): você cria e guarda a chave fora do Google e a fornece no cabeçalho de cada operação; o Google **não a armazena**. Disponível para poucos serviços (Cloud Storage e discos de VM). Perdeu a chave, perdeu o dado: é o modelo extremo, para exigência regulatória específica."
                    },
                    {
                        "type": "table",
                        "value": "[[\"Modelo\",\"Quem guarda a chave\",\"Quando a prova pede\"],[\"GMEK\",\"o Google, sem configuração\",\"cenário padrão sem exigência\"],[\"CMEK\",\"sua conta, no Cloud KMS\",\"controle, rotação e auditoria\"],[\"CSEK\",\"você, fora do Google\",\"regulatório extremo, poucos serviços\"]]"
                    },
                    {
                        "type": "code",
                        "value": "```bash\n# CMEK: chave de criptografia no KMS com rotação automática\ngcloud kms keyrings create anel-dados --location=southamerica-east1\n\ngcloud kms keys create chave-bq \\\n  --keyring=anel-dados \\\n  --location=southamerica-east1 \\\n  --purpose=encryption \\\n  --rotation-period=90d \\\n  --next-rotation-time=2027-01-05T12:00:00Z\n```"
                    },
                    {
                        "type": "quote",
                        "value": "Na prova, CMEK aparece quando o enunciado quer controle, rotação ou auditoria da chave pela empresa. CSEK só quando o requisito é o Google não ter como guardar a chave; GMEK é o silêncio do enunciado."
                    },
                    {
                        "type": "text",
                        "value": "## 6. Resumo da aula\n\n- Backup salva de erro lógico; replicação salva de falha de infraestrutura; réplica não desfaz erro.\n- Cloud SQL: backups automáticos com PITR. BigQuery: time travel, snapshots e exportação.\n- HA: zonas na mesma região; sobreviver região: Spanner multi-região, bucket dual ou multi-region.\n- Em repouso é padrão; a escolha é a chave: GMEK do Google, CMEK seu no KMS, CSEK sua e fora do Google."
                    }
                ],
                "questions": [
                    {
                        "statement": "Como o BigQuery criptografa os dados em repouso por padrão, sem nenhuma configuração?",
                        "difficulty": "facil",
                        "explanation": "O padrão é GMEK: chaves gerenciadas pelo Google, com criptografia automática em repouso. CMEK e CSEK são escolhas explícitas do cliente, e nenhum serviço do Google Cloud fica sem criptografia em repouso.",
                        "options": [
                            {
                                "text": "Com GMEK, chaves gerenciadas pelo Google",
                                "isCorrect": true
                            },
                            {
                                "text": "Com CMEK, chaves do cliente no Cloud KMS",
                                "isCorrect": false
                            },
                            {
                                "text": "Com CSEK, chaves enviadas a cada operação",
                                "isCorrect": false
                            },
                            {
                                "text": "Sem criptografia até ativar o Cloud KMS",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Um DBA roda um UPDATE sem WHERE no Cloud SQL e corrompe a base. Qual recurso recupera o estado anterior?",
                        "difficulty": "facil",
                        "explanation": "Erro lógico se recupera com backup: os backups automáticos com point-in-time recovery refazem a base até antes do comando. Réplica e failover devolvem a mesma base corrompida, porque a replicação copiou o erro.",
                        "options": [
                            {
                                "text": "Backup com point-in-time recovery",
                                "isCorrect": true
                            },
                            {
                                "text": "A réplica de leitura da mesma região",
                                "isCorrect": false
                            },
                            {
                                "text": "A replicação síncrona entre duas zonas",
                                "isCorrect": false
                            },
                            {
                                "text": "O failover automático da zona secundária",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Um regulador exige que a empresa controle, rote e audite a chave que criptografa os datasets do BigQuery. O que configurar?",
                        "difficulty": "medio",
                        "explanation": "CMEK coloca a chave num keyring do Cloud KMS na conta da empresa, com rotação configurável e cada uso auditado nos logs. GMEK deixa o controle com o Google, CSEK não é suportado do jeito amplo exigido e TLS protege o trânsito, não o repouso.",
                        "options": [
                            {
                                "text": "CMEK com a chave no Cloud KMS da conta",
                                "isCorrect": true
                            },
                            {
                                "text": "CSEK enviado em cada requisição de leitura",
                                "isCorrect": false
                            },
                            {
                                "text": "GMEK com rotação anual feita pelo Google",
                                "isCorrect": false
                            },
                            {
                                "text": "TLS obrigatório nas conexões do BigQuery",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Uma carga transacional no Spanner não pode parar nem com a perda de uma região inteira. Qual configuração atende?",
                        "difficulty": "medio",
                        "explanation": "A instância multi-região do Spanner mantém réplicas de votação síncronas em múltiplas regiões e continua servindo com alta disponibilidade mesmo perdendo uma região. Instância regional, réplicas de leitura ou backup não sustentam escrita contínua nesse cenário.",
                        "options": [
                            {
                                "text": "Instância multi-região com réplicas síncronas",
                                "isCorrect": true
                            },
                            {
                                "text": "Instância regional com failover manual",
                                "isCorrect": false
                            },
                            {
                                "text": "Réplicas de leitura em outras regiões",
                                "isCorrect": false
                            },
                            {
                                "text": "Backup diário exportado para outro continente",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Cenário de DR: o RPO admitido é de minutos e a política exige reverter erros lógicos como deletes acidentais no Cloud SQL. Qual combinação a prova espera?",
                        "difficulty": "dificil",
                        "explanation": "Backups automáticos com PITR cobrem o erro lógico com ponto de restauração de minutos, e a réplica de leitura dá caminho de failover para falha de infraestrutura. Snapshot manual semanal e dump semanal estouram o RPO, e uma única réplica não desfaz delete.",
                        "options": [
                            {
                                "text": "Backups com PITR e réplica para o failover",
                                "isCorrect": true
                            },
                            {
                                "text": "Snapshots de disco manuais toda segunda-feira",
                                "isCorrect": false
                            },
                            {
                                "text": "Exportação semanal de dump para o Cloud Storage",
                                "isCorrect": false
                            },
                            {
                                "text": "Uma única réplica de leitura na mesma região",
                                "isCorrect": false
                            }
                        ]
                    }
                ]
            },
            {
                "titulo": "Cenários de prova e fechamento",
                "blocks": [
                    {
                        "type": "text",
                        "value": "# Cenários de prova e fechamento\n\nÚltima aula da trilha: junta este módulo e todos os anteriores. Primeiro o formato da prova e os pesos, depois sete cenários resolvidos no estilo do exame, cada um eliminando distratores, e por fim a estratégia de estudo e prova."
                    },
                    {
                        "type": "quote",
                        "value": "Formato: **2 horas**, **50 a 60 questões** de múltipla escolha e múltipla seleção, quatro seções com pesos **30, 27, 18 e 25**. Dá cerca de 2 minutos por questão: leia o requisito antes de olhar as opções."
                    },
                    {
                        "type": "text",
                        "value": "## 1. O formato da prova\n\nO Associate Data Practitioner é intermediário, sem pré-requisito, e distribui as questões em quatro seções oficiais. Os pesos orientam onde gastar hora de estudo: quase um terço da prova é ingestão."
                    },
                    {
                        "type": "table",
                        "value": "[[\"Seção\",\"Peso\",\"O que cobra\"],[\"Data Preparation and Ingestion\",\"30%\",\"ferramenta de carga por origem, formatos, qualidade\"],[\"Data Analysis and Presentation\",\"27%\",\"SQL, BI, visualização e ML\"],[\"Data Pipeline Orchestration\",\"18%\",\"Composer, Dataflow, agendamento, eventos\"],[\"Data Management\",\"25%\",\"armazenamento, lifecycle, acesso, DR\"]]"
                    },
                    {
                        "type": "text",
                        "value": "## 2. Cenários de ingestão\n\n**Cenário 1: migração única de 200 TB de um data center com link insuficiente.** Resposta: **Transfer Appliance**, o equipamento enviado fisicamente. Elimine Storage Transfer Service (cópia online agendada entre origens na nuvem), Datastream (CDC de bancos) e `gcloud storage cp` (pela internet, lento demais).\n\n**Cenário 2: cópia recorrente de um bucket S3 para o Cloud Storage.** Resposta: **Storage Transfer Service**, com agenda, verificação e repetição. Elimine Transfer Appliance (físico, para volume único), Dataflow (transformação, não cópia) e job manual."
                    },
                    {
                        "type": "text",
                        "value": "## 3. Cenários de armazenamento e análise\n\n**Cenário 3: catálogo transacional global com consistência forte e SQL.** Resposta: **Spanner**. Elimine Cloud SQL (regional, sem réplica síncrona entre regiões), Firestore (documentos, sem SQL relacional) e BigQuery (warehouse de análise, não OLTP).\n\n**Cenário 4: dashboard self-service rápido e barato sobre tabelas que já estão no BigQuery.** Resposta: **Looker Studio**. Se o enunciado pedir modelagem governada com métricas centrais em LookML, a resposta muda para **Looker**; elimine Colab (caderno, não painel) e BigQuery ML (modelos, não visualização)."
                    },
                    {
                        "type": "text",
                        "value": "## 4. Cenários de pipeline\n\n**Cenário 5: pipeline com DAG de dependências entre serviços: Dataflow transforma, BigQuery recebe, um job de BigQuery ML roda no fim, tudo agendado com retries.** Resposta: **Cloud Composer** (Airflow gerenciado). Elimine scheduled queries (só SQL dentro do BigQuery), Cloud Data Fusion (pipeline visual de transformação, não orquestrador amplo) e Pub/Sub (eventos em tempo real, não agendamento com dependências)."
                    },
                    {
                        "type": "text",
                        "value": "## 5. Cenários de acesso e custo\n\n**Cenário 6: o parceiro precisa baixar um relatório nas próximas 48 horas e não tem conta Google.** Resposta: **signed URL**. Elimine Analytics Hub (compartilhamento recorrente entre organizações), allUsers (público) e Viewer de projeto (conta necessária e escopo largo).\n\n**Cenário 7: a fatura do BigQuery dói porque a query diária filtra um dia e varre 90 de histórico.** Resposta: **particionar por data e clusterizar** pela chave de filtro, reduzindo bytes processados. Elimine reserva de slots (velocidade, não bytes) e migração para Cloud SQL (modelo errado)."
                    },
                    {
                        "type": "quote",
                        "value": "Método de eliminação: marque no enunciado o requisito (custo, gerenciado, latência, compliance, volume) e jogue fora as opções de outra categoria. As duas que sobram disputam pela palavra exata do requisito."
                    },
                    {
                        "type": "text",
                        "value": "## 6. Estratégia de prova e de estudo\n\nNa prova:\n\n1. Cerca de 2 minutos por questão; marque e volte nas longas depois.\n2. Múltipla seleção existe: confira quantas respostas a questão pede.\n3. Cenário pede o serviço que resolve o requisito, não o seu favorito.\n4. Distratores comuns: serviço da categoria errada (backup contra replicação, ETL contra ELT), escopo largo contra estreito, manual contra gerenciado.\n\nNo estudo: proporcione aos pesos, com foco em ingestão; faça os quizzes das aulas e os simulados; refaça erradas lendo a resolução completa; e monte um mini projeto pessoal (bucket com lifecycle, dataset com permissão por grupo, pipeline orquestrado) porque a prova cita telas, papéis e flags que só o uso fixa."
                    },
                    {
                        "type": "text",
                        "value": "## 7. Fechamento da trilha\n\nVocê percorreu o caminho completo de um practitioner de dados: fundamentos, armazenamento, ingestão, análise, machine learning no warehouse, pipelines e governança. Dessa base saem três direções naturais de continuidade: aprofundar machine learning com BigQuery ML e modelos, especializar em analytics e BI com Looker, ou consolidar arquitetura de dados construindo pipelines reais de ponta a ponta. Qualquer que seja a direção, pratique: a certificação valida vocabulário e decisão, e a prática transforma em repertório. Bom exame."
                    },
                    {
                        "type": "text",
                        "value": "## 8. Resumo do módulo\n\n- IAM: predefined contra basic, escopo mínimo, grupo no lugar de pessoa, jobUser para rodar query.\n- Storage: uniform bucket-level access, público consciente, signed URL temporária, Analytics Hub entre organizações.\n- Custo: classe pelo acesso, lifecycle no bucket, expiration no BigQuery, arquivamento como requisito.\n- Confiabilidade: backup contra replicação, PITR, multi-região para sobreviver região, GMEK, CMEK e CSEK.\n- Prova: 2 horas, 50 a 60 questões, pesos 30, 27, 18 e 25; elimine distratores por categoria."
                    }
                ],
                "questions": [
                    {
                        "statement": "A empresa vai migrar 200 TB de um data center com link de 1 Gbps e a janela de migração é curta. Qual serviço a prova indica?",
                        "difficulty": "facil",
                        "explanation": "Volume único e grande com link insuficiente é o caso do Transfer Appliance, que envia o equipamento fisicamente. Storage Transfer Service é cópia online pela rede, Datastream é CDC de bancos e gcloud storage cp não resolve a janela.",
                        "options": [
                            {
                                "text": "Transfer Appliance, envio físico do equipamento",
                                "isCorrect": true
                            },
                            {
                                "text": "Storage Transfer Service agendado pela internet",
                                "isCorrect": false
                            },
                            {
                                "text": "Datastream com CDC contínuo da origem",
                                "isCorrect": false
                            },
                            {
                                "text": "gcloud storage cp com resume entre as redes",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "O marketing quer um dashboard self-service rápido e barato sobre tabelas que já estão no BigQuery. Qual ferramenta?",
                        "difficulty": "facil",
                        "explanation": "Looker Studio conecta ao BigQuery e monta dashboards rapidamente, o perfil pedido. Looker com LookML é para modelagem governada central; Colab é caderno de código e BigQuery ML treina modelos.",
                        "options": [
                            {
                                "text": "Looker Studio conectado ao BigQuery",
                                "isCorrect": true
                            },
                            {
                                "text": "Looker com projeto LookML modelado",
                                "isCorrect": false
                            },
                            {
                                "text": "Colab Enterprise com consultas manuais",
                                "isCorrect": false
                            },
                            {
                                "text": "BigQuery ML com modelo de séries temporais",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Uma query diária filtra um único dia mas varre 90 de histórico, e a fatura de bytes processados do BigQuery dói. Qual reestruturação resolve?",
                        "difficulty": "medio",
                        "explanation": "Particionar por data faz a query ler só a partição do dia filtrado, e o clustering reduz ainda mais os bytes pelas chaves de filtro. Slots aceleram sem reduzir bytes, cópia diária duplica armazenamento e Cloud SQL é modelo errado para o warehouse.",
                        "options": [
                            {
                                "text": "Tabela particionada por data e clusterizada",
                                "isCorrect": true
                            },
                            {
                                "text": "Migrar a tabela para o Cloud SQL com índices",
                                "isCorrect": false
                            },
                            {
                                "text": "Reserva de slots dedicados no BigQuery",
                                "isCorrect": false
                            },
                            {
                                "text": "Materializar uma cópia por dia com scheduled query",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "O pipeline tem DAG com dependências: Dataflow transforma, BigQuery recebe e um job de BigQuery ML fecha o fluxo, com agenda e retries. Qual serviço orquestra?",
                        "difficulty": "medio",
                        "explanation": "Cloud Composer é o Airflow gerenciado, feito para DAGs com dependências entre serviços, agendamento e retries. Scheduled queries só rodam SQL, Data Fusion orquestra transformação visual e Pub/Sub encadeia eventos, não tarefas agendadas.",
                        "options": [
                            {
                                "text": "Cloud Composer com DAGs do Airflow",
                                "isCorrect": true
                            },
                            {
                                "text": "Cloud Data Fusion com pipelines visuais",
                                "isCorrect": false
                            },
                            {
                                "text": "Scheduled queries do próprio BigQuery",
                                "isCorrect": false
                            },
                            {
                                "text": "Pub/Sub com tópicos encadeados",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Cenário integrado: varejo com vendas em três continentes precisa de transações consistentes e escrita de baixa latência em qualquer região, mais um warehouse para o time de dados. Qual desenho?",
                        "difficulty": "dificil",
                        "explanation": "Spanner multi-região entrega consistência transacional e escrita de baixa latência em múltiplas regiões, e o BigQuery fica como warehouse de análise, alimentado por replicação. Cloud SQL não escala escrita global consistente, Bigtable não traz SQL transacional completo e um único BigQuery regional não serve OLTP nem HA global.",
                        "options": [
                            {
                                "text": "Spanner multi-região pro OLTP e BigQuery pra análise",
                                "isCorrect": true
                            },
                            {
                                "text": "Cloud SQL com réplicas de leitura por continente",
                                "isCorrect": false
                            },
                            {
                                "text": "Bigtable replicado com jobs de análise no BigQuery",
                                "isCorrect": false
                            },
                            {
                                "text": "Um único BigQuery regional para transação e análise",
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
