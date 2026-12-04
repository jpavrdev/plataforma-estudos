// Seed da trilha AWS Data Engineer Associate. Idempotente e nao destrutivo: se a trilha ja tiver
// aulas, nao faz nada. Conteudo autorado no pipeline da campanha AWS 2026-12
// (modulos em ~/.cache/trilhas-tec, QC estrutural e de equilibrio aplicados).
//
// Rodar em prod: docker compose -f docker-compose.prod.yml exec -T backend node scripts/seed-trilha-aws-data-engineer.ts
import { db } from "../db.ts";
import { trails, modules, lessons, questions, questionOptions } from "../schema.ts";
import { eq } from "drizzle-orm";

const NOME = "AWS Data Engineer Associate";
const LEVEL: "iniciante" | "intermediario" | "avancado" = "intermediario";
const DESCRICAO = "Trilha para a certificação AWS Certified Data Engineer Associate (DEA-C01): ingestão em lote e streaming com S3, DMS, Kinesis, Data Firehose e MSK; transformação e orquestração com Glue, EMR, Lambda, Step Functions e MWAA; armazenamento com S3, Redshift, DynamoDB e Aurora; operação, custo e segurança do pipeline. Alinhada aos 4 domínios da prova.";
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
        "titulo": "Módulo 1 - Fundamentos de engenharia de dados na AWS",
        "aulas": [
            {
                "titulo": "O trabalho do engenheiro de dados",
                "blocks": [
                    {
                        "type": "text",
                        "value": "# O trabalho do engenheiro de dados\n\nAntes de mergulhar em serviços, vale entender o trabalho inteiro: o que o engenheiro de dados entrega, quais problemas ele resolve e como a prova DEA-C01 organiza esse conhecimento. Esta aula desenha o mapa que os próximos módulos preenchem."
                    },
                    {
                        "type": "quote",
                        "value": "A prova enxerga o engenheiro de dados como o responsável por **mover, transformar, armazenar e governar dados** na AWS. Decore as quatro entregas: elas viram os quatro domínios oficiais do exame."
                    },
                    {
                        "type": "text",
                        "value": "## 1. O pipeline de dados de ponta a ponta\n\nTodo sistema de dados, por mais sofisticado que pareça, responde a quatro perguntas em sequência:\n\n1. **De onde vem o dado?** Bancos transacionais, aplicações, sensores, arquivos de parceiros, eventos de clique.\n2. **Como ele chega?** Carga em lote noturna, streaming contínuo, replicação de mudanças.\n3. **O que acontece com ele?** Limpeza, padronização, junção, agregação, enriquecimento.\n4. **Quem consome o resultado?** Painéis, relatórios, modelos de machine learning, outras aplicações.\n\nEssa cadeia é o **pipeline de dados**. O engenheiro de dados é quem projeta, constrói e opera esse pipeline com três metas: **confiável** (chega inteiro e correto), **pontual** (chega quando o consumidor precisa) e **econômico** (não custa mais do que o valor que gera)."
                    },
                    {
                        "type": "table",
                        "value": "[[\"Etapa\",\"Pergunta\",\"Exemplos na AWS\",\"Módulo desta trilha\"],[\"Ingestão\",\"Como o dado entra?\",\"S3, DMS, Kinesis, Data Firehose, MSK\",\"2\"],[\"Transformação\",\"Como o dado é processado?\",\"Glue, EMR, Lambda, Step Functions\",\"3\"],[\"Armazenamento\",\"Onde o dado vive?\",\"S3, Redshift, DynamoDB, Aurora\",\"4\"],[\"Consumo\",\"Quem usa o dado?\",\"Athena, Quick Sight, Redshift\",\"3 e 4\"]]"
                    },
                    {
                        "type": "text",
                        "value": "## 2. Engenheiro de dados, analista e cientista\n\nSão papéis complementares, e a prova espera que você saiba desenhar a fronteira:\n\n- O **engenheiro de dados** constrói a plataforma: pipelines, armazenamento, catálogo, permissões. O entregável é infraestrutura que outros usam.\n- O **analista de dados** consume a plataforma pra responder perguntas de negócio com SQL e painéis.\n- O **cientista de dados** usa os mesmos dados pra treinar e avaliar modelos.\n\nNa prática, em times pequenos uma pessoa acumula os três. O que não muda é a ordem das dependências: **sem engenharia de dados confiável, análise e ciência trabalham sobre areia**."
                    },
                    {
                        "type": "text",
                        "value": "## 3. Os quatro domínios da DEA-C01\n\nO exame publicado pela AWS divide o conteúdo em quatro domínios, com pesos que orientam onde gastar energia:\n\n- **Data Ingestion and Transformation (34%)**: ingestão em lote e streaming, processamento com Glue e EMR, orquestração de pipelines, conceitos de programação (SQL e Python no contexto de dados).\n- **Data Store Management (26%)**: escolher e operar armazenamentos: S3, Redshift, DynamoDB, Aurora, OpenSearch, além de modelagem e ciclo de vida.\n- **Data Operations and Support (22%)**: qualidade, observabilidade, partições, custo e reprocessamento do pipeline no dia a dia.\n- **Data Security and Governance, o domínio de segurança (18%)**: IAM, criptografia, governança com Lake Formation e auditoria.\n\nRepare no peso: **mais de um terço da prova é mover e transformar dado**. É também a metade do trabalho real."
                    },
                    {
                        "type": "quote",
                        "value": "Peso de domínio é informação de estudo, não de questão: a prova não avisa de qual domínio vem a pergunta. Use os pesos pra decidir tempo de estudo, não pra filtrar conteúdo."
                    },
                    {
                        "type": "text",
                        "value": "## 4. O que a prova cobra do engenheiro\n\nO estilo de pergunta da DEA-C01 é consistentemente de decisão: dado um cenário com restrições de **volume, latência, custo e habilidade do time**, escolha o serviço ou a configuração. Raramente pergunta definição pura; quase sempre compara:\n\n- **Volume**: terabytes por dia mudam a resposta (Glue em vez de Lambda).\n- **Latência**: minutos, horas ou dias até o dado estar disponível.\n- **Custo**: cobrança por dado varrido, por tempo de execução ou por capacidade provisionada.\n- **Operação**: quanto do serviço o time quer gerenciar (serverless contra cluster).\n\nEssas quatro lentes aparecem em todas as aulas desta trilha. Quando duas opções parecerem certas, procure qual atende **todas** as restrições do enunciado, não só a primeira."
                    },
                    {
                        "type": "text",
                        "value": "## 5. Pré-requisitos honestos\n\nA prova assume familiaridade com:\n\n- **SQL**: joins, agregações, funções de janela. A aula de Athena retoma o essencial.\n- **Python básico**: leitura de arquivo, dicionários, laços. Os jobs de Glue usam PySpark, mas o exame cobra conceito, não sintaxe avançada.\n- **Noções de nuvem**: região, IAM, o que é um bucket. Se isso ainda é novidade, a trilha **AWS CLF-C02** cobre a base.\n\nO resto é apresentado dentro dos módulos, sempre amarrado ao que a prova verifica."
                    },
                    {
                        "type": "code",
                        "value": "```bash\n# A ferramenta do dia a dia: a AWS CLI. Exemplos que voltam em todo módulo:\naws s3 ls                          # lista buckets\naws s3 cp vendas.csv s3://meu-lake/ # sobe um arquivo pro lake\naws glue get-jobs                  # lista jobs de transformação\naws athena start-query-execution \\\n  --query-string 'SELECT count(*) FROM vendas' \\\n  --result-configuration 'OutputLocation=s3://meu-resultado/'\n```"
                    },
                    {
                        "type": "text",
                        "value": "## 6. Resumo da aula\n\n- O pipeline responde: de onde vem, como chega, o que sofre, quem consome.\n- O engenheiro entrega plataforma confiável, pontual e econômica.\n- A prova pesa ingestão e transformação (34%), armazenamento (26%), operação (22%) e segurança (18%).\n- Questões decidem por volume, latência, custo e operação; leia as restrições antes das opções."
                    },
                    {
                        "type": "quote",
                        "value": "Na dúvida entre duas opções na prova, volte ao enunciado e lista as restrições: a resposta certa atende **todas**; a quase certa atende a maioria."
                    }
                ],
                "questions": [
                    {
                        "statement": "Em uma empresa, o time precisa responder perguntas de negócio com SQL e painéis sobre dados que já estão limpos e disponíveis. Qual papel descreve esse trabalho?",
                        "difficulty": "facil",
                        "explanation": "O analista de dados consome a plataforma pra responder perguntas de negócio. O engenheiro de dados constrói e opera o pipeline que deixa o dado limpo e disponível; o cientista treina modelos; o arquiteto desenha sistemas em geral, não a análise.",
                        "options": [
                            {
                                "text": "Engenheiro de dados",
                                "isCorrect": false
                            },
                            {
                                "text": "Analista de dados",
                                "isCorrect": true
                            },
                            {
                                "text": "Cientista de dados",
                                "isCorrect": false
                            },
                            {
                                "text": "Arquiteto de soluções",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Qual domínio da DEA-C01 tem o MAIOR peso na prova?",
                        "difficulty": "facil",
                        "explanation": "Data Ingestion and Transformation pesa 34%, mais de um terço da prova. Data Store Management vem com 26%, Data Operations and Support com 22% e Data Security and Governance, o domínio de segurança com 18%.",
                        "options": [
                            {
                                "text": "Data Store Management",
                                "isCorrect": false
                            },
                            {
                                "text": "Data Security and Governance, o domínio de segurança",
                                "isCorrect": false
                            },
                            {
                                "text": "Data Ingestion and Transformation",
                                "isCorrect": true
                            },
                            {
                                "text": "Data Operations and Support",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Um enunciado descreve 2 TB de eventos por dia que precisam estar disponíveis para consulta em até 15 minutos, com time pequeno e sem expertise em administrar clusters. Qual lente de decisão mais restringe a escolha do serviço?",
                        "difficulty": "medio",
                        "explanation": "As lentes são volume, latência, custo e operação. Aqui a restrição que elimina alternativas é a operação: time sem expertise em cluster pede serviço gerenciado ou serverless. Volume e latência qualificam os candidatos; custo não foi citado no cenário.",
                        "options": [
                            {
                                "text": "A latência de 15 minutos citada no requisito",
                                "isCorrect": false
                            },
                            {
                                "text": "O volume de 2 TB por dia",
                                "isCorrect": false
                            },
                            {
                                "text": "A capacidade do time de operar clusters",
                                "isCorrect": true
                            },
                            {
                                "text": "O custo por gigabyte armazenado",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Qual das entregas NÃO é responsabilidade típica do engenheiro de dados na visão da prova?",
                        "difficulty": "medio",
                        "explanation": "Escolher o algoritmo de recomendação e ajustar hiperparâmetros é trabalho de cientista de dados. Operar o pipeline, governar permissões do catálogo e particionar o lake são entregas centrais do engenheiro.",
                        "options": [
                            {
                                "text": "Operar os pipelines de ingestão e transformação do lake",
                                "isCorrect": false
                            },
                            {
                                "text": "Governar permissões de tabelas no catálogo",
                                "isCorrect": false
                            },
                            {
                                "text": "Ajustar hiperparâmetros do modelo de recomendação",
                                "isCorrect": true
                            },
                            {
                                "text": "Definir partições e ciclo de vida do lake",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Uma questão da prova oferece duas opções tecnicamente corretas para armazenar dados que serão consultados por SQL. O enunciado menciona custo como restrição principal e orçamento apertado. Como decidir?",
                        "difficulty": "dificil",
                        "explanation": "Com ambas corretas tecnicamente, vence a que atende a restrição explícita: aqui, o modelo de cobrança mais barato pro padrão de acesso descrito. Latência de milissegundos e recurso novo só entram se o enunciado pedir; contratar consultoria não é opção de prova.",
                        "options": [
                            {
                                "text": "Escolher a de cobrança mais adequada ao padrão de acesso do cenário",
                                "isCorrect": true
                            },
                            {
                                "text": "Escolher a que oferece a menor latência, mesmo custando mais",
                                "isCorrect": false
                            },
                            {
                                "text": "Escolher a que usa o recurso mais novo anunciado pela AWS",
                                "isCorrect": false
                            },
                            {
                                "text": "Marcar qualquer uma, pois questões com duas certas valem meio ponto",
                                "isCorrect": false
                            }
                        ]
                    }
                ]
            },
            {
                "titulo": "Formatos de arquivo para analytics",
                "blocks": [
                    {
                        "type": "text",
                        "value": "# Formatos de arquivo para analytics\n\nO formato em que o dado repousa no armazenamento decide custo, velocidade e compatibilidade de tudo que vem depois. A prova cobra essa escolha com frequência, quase sempre contrastando arquivos de texto com formatos colunares."
                    },
                    {
                        "type": "quote",
                        "value": "Para analytics, **Parquet** é a resposta padrão: colunar, comprimido e com schema embutido. CSV e JSON aparecem como origem comum, não como formato de destino no lake."
                    },
                    {
                        "type": "text",
                        "value": "## 1. Linha contra coluna\n\nUm **CSV** ou **JSON** guarda o dado linha a linha: pra ler uma coluna, o motor lê o arquivo inteiro. Um formato **colunar** reorganiza o mesmo dado por coluna: todos os valores de `data` juntos, todos de `valor` juntos.\n\nA diferença aparece na consulta analítica, que quase sempre seleciona poucas colunas de muitas linhas. Ler 3 colunas de um arquivo com 50 é passar por 6% dos dados, não por 100%. Somado à compressão, é a maior otimização barata de um lake."
                    },
                    {
                        "type": "table",
                        "value": "[[\"Formato\",\"Organização\",\"Compressão\",\"Schema\",\"Uso típico\"],[\"CSV\",\"linha a linha\",\"externa, se houver\",\"cabeçalho frágil\",\"troca com planilhas e legados\"],[\"JSON\",\"linha a linha (ou JSON Lines)\",\"externa\",\"flexível, aninhado\",\"eventos e APIs\"],[\"Parquet\",\"colunar\",\"interna, eficiente\",\"embutido no arquivo\",\"destino padrão no lake\"],[\"ORC\",\"colunar\",\"interna, eficiente\",\"embutido\",\"comum no ecossistema Hadoop\"],[\"Avro\",\"linha a linha, binário\",\"interna\",\"embutido, evoluível\",\"mensagens e filas\"]]"
                    },
                    {
                        "type": "text",
                        "value": "## 2. Parquet em detalhe\n\n**Apache Parquet** é o formato colunar padrão de fato para analytics na AWS: Athena, Glue, Redshift Spectrum e EMR leem e escrevem nativamente.\n\nTrês propriedades explicam a preferência:\n\n- **Colunas seletivas**: a consulta lê só o que menciona.\n- **Compressão colunar**: valores parecidos ficam juntos e comprimem melhor; arquivos Parquet costumam ficar muito menores que o CSV equivalente.\n- **Schema e estatísticas por bloco**: o arquivo guarda os tipos e mínimos e máximos por coluna em cada segmento, permitindo **predicate pushdown**, o motor pula blocos que não podem conter a resposta.\n\nO preço: Parquet é binário, não legível ao olho, e não serve pra edição manual. É formato de destino, não de edição."
                    },
                    {
                        "type": "text",
                        "value": "## 3. JSON Lines e Avro no streaming\n\nEm streaming, o dado nasce como **JSON**: fácil de produzir e consumir. Para arquivar em S3 com eficiência, converte-se pra Parquet no caminho, trabalho do Glue ou do Data Firehose (que faz a conversão de formato como recurso nativo de delivery stream).\n\n**Avro** ocupa o meio: binário compacto com schema separado e evolução de schema bem definida, comum em mensageria. A prova cita Avro como opção de formato com schema; Parquet segue como a escolha pra consulta."
                    },
                    {
                        "type": "text",
                        "value": "## 4. Compressão: gzip, Snappy e zstd\n\nComprimir economiza armazenamento e, na leitura, rede e I/O. A escolha clássica:\n\n- **gzip**: comprime bem, CPU alta. Boa pra arquivo frio.\n- **Snappy**: comprime menos, muito rápido. Preferido dentro do processamento.\n- **zstd**: bom equilíbrio atual entre taxa e velocidade.\n\nAthena cobra por dados varridos: compressão e colunarismo reduzem diretamente a fatura. Um mesmo dados em Parquet comprimido frequentemente varre uma fração do equivalente em CSV."
                    },
                    {
                        "type": "quote",
                        "value": "Cobrança do Athena é por bytes varridos: **colunar + comprimido + particionado** é o trio que derruba custo de consulta. A prova cobra esse raciocínio em cenários de fatura alta."
                    },
                    {
                        "type": "text",
                        "value": "## 5. Escolhendo na prova\n\nPadrões que se repetem em questões:\n\n- Dados de eventos em JSON chegam por streaming e serão consultados por SQL: **converta pra Parquet** no caminho (Glue ou Data Firehose).\n- CSV exportado por um sistema legado vai pra análise no Athena: **converta e particione** em vez de consultar o CSV direto.\n- Mensagens trafegam entre produtor e consumidor com schema versionado: **Avro** é citado.\n- Troca com área de negócios que só abre planilha: CSV continua válido **na borda**, não no lake."
                    },
                    {
                        "type": "code",
                        "value": "```sql\n-- Athena: criando uma tabela Parquet particionada a partir do CSV da borda\nCREATE TABLE vendas_parquet\nWITH (format = 'PARQUET', parquet_compression = 'SNAPPY',\n      external_location = 's3://meu-lake/curado/vendas/',\n      partitioned_by = ARRAY['ano','mes'])\nAS SELECT cliente, valor, ano, mes\n   FROM vendas_csv;\n```"
                    },
                    {
                        "type": "text",
                        "value": "## 6. Resumo da aula\n\n- Analytics vive de formato colunar: Parquet é o padrão; ORC é alternativa.\n- CSV e JSON são formatos de borda e troca; Avro cobre mensageria com schema.\n- Compressão (Snappy, gzip, zstd) e colunarismo reduzem custo e tempo de varredura.\n- Athena cobra por bytes varridos: formato decide fatura."
                    }
                ],
                "questions": [
                    {
                        "statement": "Uma empresa armazena eventos como JSON no S3 e consulta com Athena. A fatura de varredura é alta. Qual mudança reduz mais o custo das mesmas consultas?",
                        "difficulty": "facil",
                        "explanation": "Converter pra Parquet faz a consulta ler só as colunas usadas e ainda comprime: cai drasticamente a varredura. Adicionar réplicas não existe pra S3 nessa forma; trocar região não muda varredura; índice não é recurso do Athena.",
                        "options": [
                            {
                                "text": "Converter os dados para Parquet antes de consultar",
                                "isCorrect": true
                            },
                            {
                                "text": "Replicar o bucket em outra região",
                                "isCorrect": false
                            },
                            {
                                "text": "Renomear os arquivos com um prefixo de nome mais curto",
                                "isCorrect": false
                            },
                            {
                                "text": "Criar índices B-tree nos arquivos JSON",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Qual propriedade do Parquet permite ao motor de consulta pular blocos de dados que não podem conter as linhas filtradas?",
                        "difficulty": "medio",
                        "explanation": "Parquet guarda estatísticas por bloco de coluna, como mínimo e máximo, permitindo predicate pushdown: blocos fora do filtro são ignorados. Schema embutido valida tipos; compressão reduz tamanho; rodapé lista colunas, mas quem permite pular bloco é a estatística.",
                        "options": [
                            {
                                "text": "Estatísticas de mínimo e máximo por bloco de coluna",
                                "isCorrect": true
                            },
                            {
                                "text": "O schema embutido no rodapé do arquivo",
                                "isCorrect": false
                            },
                            {
                                "text": "A compressão Snappy aplicada por linha",
                                "isCorrect": false
                            },
                            {
                                "text": "A lista de colunas declarada no cabeçalho do CSV",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Produtor e consumidor trocam mensagens binárias com schema versionado que evolui sem quebrar leitores antigos. Qual formato atende esse cenário por design?",
                        "difficulty": "medio",
                        "explanation": "Avro nasceu pra isso: binário compacto com schema separado e regras de evolução compatíveis. Parquet é colunar pra consulta, não mensageria; CSV não tem schema; ORC é colunar do ecossistema Hadoop.",
                        "options": [
                            {
                                "text": "Parquet com compressão gzip",
                                "isCorrect": false
                            },
                            {
                                "text": "CSV com cabeçalho estável",
                                "isCorrect": false
                            },
                            {
                                "text": "Avro com schema registrado",
                                "isCorrect": true
                            },
                            {
                                "text": "ORC com índice de linhas",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Qual compressão é a escolha usual DENTRO do processamento distribuído, onde velocidade de compressão e descompressão importa mais que a taxa máxima?",
                        "difficulty": "medio",
                        "explanation": "Snappy prioriza velocidade, com compressão moderada: padrão intermediário no Spark e no Glue. gzip maximiza compressão com CPU alta, boa pra arquivo parado; zstd equilibra, mas a resposta clássica de prova segue Snappy.",
                        "options": [
                            {
                                "text": "gzip em nível máximo",
                                "isCorrect": false
                            },
                            {
                                "text": "Snappy",
                                "isCorrect": true
                            },
                            {
                                "text": "Sem compressão nenhuma",
                                "isCorrect": false
                            },
                            {
                                "text": "zip com senha protegida",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Cenário de prova: relatórios mensais de duas colunas (`total`, `regiao`) sobre uma base com 60 colunas gravada em CSV no S3, consultada no Athena. O time precisa cortar custo SEM reescrever a aplicação de relatórios. Qual combinação atende?",
                        "difficulty": "dificil",
                        "explanation": "Gerar uma tabela Parquet só com as colunas usadas reduz varredura ao mínimo necessário e mantém o SQL dos relatórios intacto. Migrar pro Redshift troca o motor e adiciona custo fixo; consultar o CSV direto mantém a varredura alta; particionar ajuda, mas sem colunarismo o ganho é parcial.",
                        "options": [
                            {
                                "text": "Tabela Parquet só com as colunas dos relatórios",
                                "isCorrect": true
                            },
                            {
                                "text": "Consultar o CSV direto com mais colunas no SELECT",
                                "isCorrect": false
                            },
                            {
                                "text": "Migrar tudo para um cluster Redshift provisionado",
                                "isCorrect": false
                            },
                            {
                                "text": "Particionar o CSV por dia de carregamento",
                                "isCorrect": false
                            }
                        ]
                    }
                ]
            },
            {
                "titulo": "O data lake em camadas",
                "blocks": [
                    {
                        "type": "text",
                        "value": "# O data lake em camadas\n\nO data lake guarda o dado no S3 em estrutura de pastas que conta a história dele: onde chegou cru, onde foi limpo, onde virou consumo. Essa organização em camadas é vocabulário básico da prova e de qualquer time de dados."
                    },
                    {
                        "type": "quote",
                        "value": "Padrão cobrado: **bronze/prata/ouro** (ou raw/staged/curated). Bronze recebe cru, prata recebe limpo e padronizado, ouro serve consumo com agregados prontos. Cada camada tem dono, formato e permissão próprios."
                    },
                    {
                        "type": "text",
                        "value": "## 1. Por que camadear\n\nJogar tudo num único prefixo do S3 parece prático até a primeira pergunta de auditoria: qual arquivo é original? Qual passou por qual transformação? De onde veio esse número?\n\nCamadas resolvem com contrato claro:\n\n- **Reprocessamento**: a camada crua permite reconstruir as seguintes se uma transformação tiver erro.\n- **Qualidade progressiva**: cada camada sobe o nível de qualidade declarado.\n- **Acesso**: consumo não precisa de permissão no dado sensível cru.\n- **Custo**: classe de armazenamento por camada, o cru pode esfriar mais rápido."
                    },
                    {
                        "type": "table",
                        "value": "[[\"Camada\",\"Outro nome\",\"Conteúdo\",\"Formato típico\",\"Consumidor\"],[\"Bronze\",\"raw, landing\",\"dado como chegou, imutável\",\"JSON/CSV/Parquet\",\"só o pipeline\"],[\"Prata\",\"staged, cleaned\",\"limpo, tipado, deduplicado\",\"Parquet\",\"analistas e cientistas\"],[\"Ouro\",\"curated, consumption\",\"agregados e modelos prontos\",\"Parquet/tables\",\"painéis e aplicações\"]]"
                    },
                    {
                        "type": "text",
                        "value": "## 2. Bronze: imutável e completo\n\nA bronze recebe **exatamente o que chegou**, sem correção de valor. Erros de origem ficam registrados: se a fonte mandou `idade = 999`, bronze guarda 999. Corrigir é papel da prata.\n\nImutabilidade tem valor forense e operacional: um bug na transformação se corrige reprocessando a bronze, e uma auditoria encontra o original. A regra prática: **quem escreve na bronze é só a ingestão**."
                    },
                    {
                        "type": "text",
                        "value": "## 3. Prata e ouro: qualidade crescente\n\nA **prata** aplica as regras: tipos corretos, campos padronizados, deduplicação, dados sensíveis mascarados quando a política manda. É a camada do **catálogo** com que analistas trabalham.\n\nA **ouro** agrega pra responder perguntas prontas: vendas por dia e região, coorte de clientes, fato consumida por painel. Cada tabela ouro tem um consumidor conhecido; tabela ouro sem consumidor é candidata a sair."
                    },
                    {
                        "type": "quote",
                        "value": "Na prova, \"dado cru que precisa ser consultável depois de limpo e padronizado\" desenha exatamente duas camadas: bronze de entrada, prata de consumo intermediário. A resposta certa respeita as duas."
                    },
                    {
                        "type": "text",
                        "value": "## 4. Partições: o endereço do dado\n\nCamadas organizam por estágio; **partições** organizam por valor. O padrão dominante particiona por tempo:\n\n```text\ns3://meu-lake/prata/vendas/ano=2026/mes=10/dia=15/part-0001.parquet\n```\n\nCom o dado particionado, a consulta que filtra `mes = 10` lê só esse diretório. Esquema de partição errado é causa clássica de custo alto: particionar por coluna de baixa cardinalidade (como booleano) quase não filtra: sobram poucas pastas gigantes; não particionar por data obriga varredura total.\n\nRegras de bolso: particione pela coluna **mais usada em filtros**, quase sempre data; cardinalidade moderada (dia e mês, não timestamp); e alinhe a granularidade à janela de consulta."
                    },
                    {
                        "type": "text",
                        "value": "## 5. Catálogo: o índice do lake\n\nO **AWS Glue Data Catalog** registra tabelas, colunas, tipos, localização e partições do lake. Athena, EMR e Redshift Spectrum consultam o catálogo em vez de varrer o S3 pra descobrir a estrutura. Crawlers do Glue mantêm o catálogo atualizado conforme arquivos chegam.\n\nSem catálogo, cada ferramenta improvisa schema; com catálogo, o lake ganha o papel de banco de dados de verdade, com governança central no Lake Formation, assunto do módulo 6."
                    },
                    {
                        "type": "code",
                        "value": "```sql\n-- Consulta que aproveita camada e partição: lê só outubro de 2026 na prata\nSELECT regiao, sum(total) AS total\nFROM vendas_prata\nWHERE ano = 2026 AND mes = 10\nGROUP BY regiao;\n```"
                    },
                    {
                        "type": "text",
                        "value": "## 6. Resumo da aula\n\n- Camadas contam a história do dado: bronze cru e imutável, prata limpa, ouro pronta pro consumo.\n- Partições dão endereço: quase sempre por data, cardinalidade moderada, alinhada aos filtros reais.\n- O Glue Data Catalog indexa o lake e é a ponte com Athena, EMR e Spectrum."
                    }
                ],
                "questions": [
                    {
                        "statement": "Qual camada do lake deve guardar o dado exatamente como chegou da origem, sem qualquer correção?",
                        "difficulty": "facil",
                        "explanation": "A bronze (raw) é imutável e fiel à origem; correção acontece na prata. Guardar corrigido na bronze destrói a capacidade de reprocessar e auditar; a ouro agrega consumo.",
                        "options": [
                            {
                                "text": "A camada bronze",
                                "isCorrect": true
                            },
                            {
                                "text": "A camada ouro",
                                "isCorrect": false
                            },
                            {
                                "text": "A camada prata",
                                "isCorrect": false
                            },
                            {
                                "text": "A zona de quarantena de schemas",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Consultas no Athena sobre a prata varrem todos os meses embora filtrem sempre um único mês. Qual ajuste no lake ataca diretamente essa varredura?",
                        "difficulty": "facil",
                        "explanation": "Particionar por ano e mês faz o filtro pular os diretórios de outros meses. Trocar a classe de armazenamento muda custo de repouso, não de varredura; mais concorrência não reduz bytes; o catálogo registra schema, não endereço por valor.",
                        "options": [
                            {
                                "text": "Migrar a prata para S3 Glacier Flexible",
                                "isCorrect": false
                            },
                            {
                                "text": "Particionar os dados por ano e mês",
                                "isCorrect": true
                            },
                            {
                                "text": "Registrar a tabela no Glue Data Catalog",
                                "isCorrect": false
                            },
                            {
                                "text": "Aumentar a concorrência de consultas",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Um time particionou a tabela por `ativo` (true/false) e agora tem duas pastas gigantes. Por que esse esquema fracassa?",
                        "difficulty": "medio",
                        "explanation": "Partição de baixíssima cardinalidade não filtra quase nada: cada pasta segue enorme. Partição útil tem cardinalidade moderada e bate nos filtros reais, como data. Compactar dentro da pasta e gzip não resolvem seleção.",
                        "options": [
                            {
                                "text": "A cardinalidade da coluna é baixa demais pra reduzir a varredura",
                                "isCorrect": true
                            },
                            {
                                "text": "Booleanos não podem ser gravados em Parquet",
                                "isCorrect": false
                            },
                            {
                                "text": "O Athena não lê partições com pastas nomeadas por true e false",
                                "isCorrect": false
                            },
                            {
                                "text": "Faltou comprimir as pastas com gzip",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Qual papel do Glue Data Catalog em um lake no S3?",
                        "difficulty": "medio",
                        "explanation": "O catálogo registra estrutura e localização das tabelas, servindo de índice pra Athena, EMR e Spectrum consultarem sem descobrir schema varrendo o bucket. Ele não armazena dados nem agenda jobs; crawlers é quem alimentam o catálogo.",
                        "options": [
                            {
                                "text": "Armazenar fisicamente os arquivos Parquet com replicação entre regiões",
                                "isCorrect": false
                            },
                            {
                                "text": "Servir de índice central de tabelas e partições do lake",
                                "isCorrect": true
                            },
                            {
                                "text": "Agendar jobs de transformação Spark no horário comercial",
                                "isCorrect": false
                            },
                            {
                                "text": "Substituir o S3 como camada bronze",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Uma transformação nova descobriu um erro de cálculo histórico: todos os agregados da ouro dos últimos dois anos estão errados. Qual propriedade da arquitetura em camadas permite a correção mais segura?",
                        "difficulty": "dificil",
                        "explanation": "A bronze imutável permite reprocessar prata e ouro do original sem depender da fonte reenviar. Reprocessar da ouro propagaria o erro; pedir reenvio à origem depende de terceiros; backup ajuda em perda, não em correção de lógica.",
                        "options": [
                            {
                                "text": "Reprocessar a ouro usando a própria ouro como fonte",
                                "isCorrect": false
                            },
                            {
                                "text": "Reconstruir prata e ouro a partir da bronze imutável",
                                "isCorrect": true
                            },
                            {
                                "text": "Pedir para a origem reenviar os dois anos de dados",
                                "isCorrect": false
                            },
                            {
                                "text": "Restaurar um backup do catálogo de seis meses atrás",
                                "isCorrect": false
                            }
                        ]
                    }
                ]
            },
            {
                "titulo": "Lotes e streaming",
                "blocks": [
                    {
                        "type": "text",
                        "value": "# Lotes e streaming\n\n\"Preciso dos dados o quanto antes\" esconde uma pergunta técnica: quanto antes? A resposta separa dois mundos de pipeline, com serviços e custos diferentes. A prova cobra essa classificação em quase todo cenário de ingestão."
                    },
                    {
                        "type": "quote",
                        "value": "Batch processa blocos agendados com latência de minutos a horas; streaming processa eventos contínuos com latência de segundos. **Não existe resposta universalmente melhor**: existe a que atende ao requisito de latência pelo menor custo e operação."
                    },
                    {
                        "type": "text",
                        "value": "## 1. O espectro de latência\n\n- **Batch (lote)**: dados acumulam e são processados em janelas agendadas (a cada hora, a cada dia). Latência alta, custo baixo, operação simples. Sobe um job, processa tudo, desliga.\n- **Micro-batch**: janelas curtas e repetidas (a cada minuto). Meio termo comum em Spark Structured Streaming.\n- **Streaming contínuo**: cada evento processado ao chegar, latência de segundos. Infraestrutura permanente e atenção a escala, ordem e reprocessamento."
                    },
                    {
                        "type": "table",
                        "value": "[[\"Necessidade\",\"Latência típica\",\"Abordagem\",\"Serviços comuns\"],[\"Relatório fiscal diário\",\"horas\",\"batch\",\"Glue agendado, S3, Athena\"],[\"Painel operacional por hora\",\"~1 hora\",\"micro-batch\",\"Glue a cada hora\"],[\"Detecção de fraude no ato\",\"segundos\",\"streaming\",\"Kinesis, Lambda, MSK\"],[\"Feed de posicionamento\",\"subsegundo\",\"streaming\",\"Kinesis com shard dedicado\"]]"
                    },
                    {
                        "type": "text",
                        "value": "## 2. O preço da pressa\n\nLatência menor custa mais que hardware: custa **complexidade**. Num mundo batch, reprocessar ontem é rodar o job de novo com outra data. Num mundo streaming, reprocessar exige reprojetar a fonte, guardar a janela ou versionar o estado.\n\nA prova valoriza o engenheiro que pergunta \"qual a latência mínima aceitável?\" antes de escolher tecnologia. Se o negócio decide com dados de hora em hora, responder em segundos é desperdício de complexidade, não virtude."
                    },
                    {
                        "type": "quote",
                        "value": "Cenário clássico de prova: painel de hora em hora e alguém sugere streaming \"pra ficar moderno\". A resposta certa é a ingestão agendada mais simples que atende à latência exigida."
                    },
                    {
                        "type": "text",
                        "value": "## 3. Janelas e estado\n\nProcessar streaming é processar janelas de tempo:\n\n- **Tumbling**: janelas fixas que não se sobrepõem (soma de vendas por minuto).\n- **Sliding**: janelas que deslizam, com sobreposição (média móvel).\n- **Session**: janela por atividade, fecha após inatividade (sessão de navegação).\n\nJanela exige **estado**: onde fica o acumulado da janela aberta? Kinesis, Flink e Spark mantêm estado em armazenamento próprio, e **checkpoint** permite recuperar após falha. Questões de \"após reiniciar, de onde continua?\" vivem aqui."
                    },
                    {
                        "type": "text",
                        "value": "## 4. Contratos de entrega\n\nPipeline de dados precisa declarar o que entrega:\n\n- **Ao menos uma** (at least once): pode duplicar em falha e retry; consumidor precisa deduplicar ou tolerar.\n- **Exatamente uma** (exactly once): o framework combina detecção de duplicata e transação; custa mais, simplifica o consumidor.\n- **No máximo uma** (at most once): aceita perda; raro em dados.\n\nKinesis Data Streams entrega ao menos uma vez; a deduplicação exata é construída com chaves de idempotência ou com frameworks transacionais. Este tema volta no módulo de operação, com idempotência de jobs."
                    },
                    {
                        "type": "code",
                        "value": "```python\n# Mesma pergunta de negócio nos dois mundos: total de vendas por minuto\n# Batch (SQL no Athena, roda a cada hora):\n#   SELECT date_trunc('minute', ts), sum(valor) FROM vendas GROUP BY 1\n\n# Streaming (consumidor Kinesis em Python, roda sempre):\nimport boto3, json\nkinesis = boto3.client(\"kinesis\")\nshard = kinesis.describe_stream(StreamName=\"vendas\")[\"StreamDescription\"][\"Shards\"][0]\n# iterador e loop de registros: acumula por janela tumbling de 60 s\n```"
                    },
                    {
                        "type": "text",
                        "value": "## 5. Resumo da aula\n\n- Latência é requisito: batch pra horas, micro-batch pra minutos, streaming pra segundos.\n- Streaming traz estado, janela e reprocessamento como problemas novos.\n- Entrega ao menos uma exige consumidor tolerante a duplicata; exatamente uma custa mais.\n- Serviço certo é o mais simples que atende à latência exigida."
                    }
                ],
                "questions": [
                    {
                        "statement": "Um painel executivo é atualizado com dados de uma hora atrás, e isso atende ao negócio. Qual abordagem de ingestão a prova considera correta?",
                        "difficulty": "facil",
                        "explanation": "Latência de hora é território de carga agendada em lote, a mais barata e simples. Streaming atende segundos, mas adiciona custo e complexidade sem necessidade; webhooks não cobrem agregação; pré-carregar tudo em memória não é arquitetura de dados.",
                        "options": [
                            {
                                "text": "Carga em lote agendada a cada hora",
                                "isCorrect": true
                            },
                            {
                                "text": "Streaming contínuo com Kinesis",
                                "isCorrect": false
                            },
                            {
                                "text": "Webhook por transação do ERP",
                                "isCorrect": false
                            },
                            {
                                "text": "Carga única no início do dia em memória",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Qual tipo de janela divide o tempo em blocos FIXOS que não se sobrepõem, como o total de vendas a cada minuto cheio?",
                        "difficulty": "facil",
                        "explanation": "Janela tumbling: blocos fixos e disjuntos. Sliding desliza com sobreposição; session fecha por inatividade; global não divide.",
                        "options": [
                            {
                                "text": "Janela sliding",
                                "isCorrect": false
                            },
                            {
                                "text": "Janela session",
                                "isCorrect": false
                            },
                            {
                                "text": "Janela global",
                                "isCorrect": false
                            },
                            {
                                "text": "Janela tumbling",
                                "isCorrect": true
                            }
                        ]
                    },
                    {
                        "statement": "Um pipeline declara entrega \"ao menos uma vez\". O que o consumidor precisa garantir?",
                        "difficulty": "medio",
                        "explanation": "Ao menos uma vez admite duplicata em retry; o consumidor deduplica por chave de idempotência ou tolera. Não há perda implícita (isso seria at most once) nem exigência de transação distribuída.",
                        "options": [
                            {
                                "text": "Deduplicar eventos por chave estável de idempotência",
                                "isCorrect": true
                            },
                            {
                                "text": "Aceitar perdas silenciosas de eventos",
                                "isCorrect": false
                            },
                            {
                                "text": "Implementar transação de duas fases entre S3 e o consumidor",
                                "isCorrect": false
                            },
                            {
                                "text": "Nada, o serviço garante unicidade exata",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Por que a prova considera errado propor streaming quando o requisito é um relatório diário?",
                        "difficulty": "medio",
                        "explanation": "Streaming resolve latência de segundos e traz custo e complexidade (estado, janelas, reprocessamento) desnecessários pro caso. A arquitetura correta é a mais simples que atende ao requisito declarado.",
                        "options": [
                            {
                                "text": "Streaming não consegue somar corretamente valores monetários",
                                "isCorrect": false
                            },
                            {
                                "text": "Adiciona custo e complexidade que o lote não precisa ter",
                                "isCorrect": true
                            },
                            {
                                "text": "Athena não lê dados produzidos por streaming",
                                "isCorrect": false
                            },
                            {
                                "text": "S3 proíbe gravação contínua de objetos",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Uma aplicação de detecção de fraude precisa decidir EM CADA transação, com estado acumulado dos últimos 10 minutos por cartão, e recuperar esse estado após restart do consumidor. O que o cenário exige da plataforma?",
                        "difficulty": "dificil",
                        "explanation": "Latência de decisão por evento exige streaming com janela e estado recuperável por checkpoint. Batch e micro-batch de hora não atendem; armazenar estado só em memória se perde no restart; a UI não é parte do pipeline.",
                        "options": [
                            {
                                "text": "Processamento batch com janela diária por emissor",
                                "isCorrect": false
                            },
                            {
                                "text": "Estado em memória do consumidor, reconstruído pela interface",
                                "isCorrect": false
                            },
                            {
                                "text": "Streaming com janela por cartão e checkpoint de estado",
                                "isCorrect": true
                            },
                            {
                                "text": "Micro-batch de hora em hora com Glue",
                                "isCorrect": false
                            }
                        ]
                    }
                ]
            },
            {
                "titulo": "O mapa dos serviços de dados",
                "blocks": [
                    {
                        "type": "text",
                        "value": "# O mapa dos serviços de dados\n\nFeche o módulo com o mapa geral: para cada etapa do pipeline, quais serviços entram em cena e qual o papel de cada um. Os módulos seguintes visitam cada casa deste mapa em detalhe; ter a visão antes evita a sensação de lista infinita de nomes."
                    },
                    {
                        "type": "quote",
                        "value": "Na prova, metade da dificuldade é **associação**: dado o verbo (engolir, transformar, armazenar, consultar, orquestrar, governar), lembrar o serviço certo. Este mapa é o treino dessa associação."
                    },
                    {
                        "type": "text",
                        "value": "## 1. Ingestão\n\n- **S3**: a porta universal de arquivos; upload direto, Transfer Family (SFTP/FTPS) pra parceiros.\n- **AWS DMS**: migra bancos e replica mudanças (CDC) pra alvos como S3 e Redshift.\n- **Amazon Kinesis Data Streams**: streaming escalável por shards, produtores e consumidores sob seu controle.\n- **Amazon Data Firehose**: entrega contínua gerenciada pra S3, Redshift, OpenSearch e terceiros, com transformação e conversão pra Parquet no caminho.\n- **Amazon MSK**: Kafka gerenciado quando o ecossistema e o contrato são Kafka.\n- **Amazon AppFlow**: ingesta de aplicações SaaS (como Salesforce) sem código."
                    },
                    {
                        "type": "text",
                        "value": "## 2. Transformação e processamento\n\n- **AWS Glue**: ETL serverless com Spark, catálogo de dados, crawlers e qualidade; o centro da trilha.\n- **Amazon EMR**: clusters Spark, Hive e Hadoop sob seu controle (e EMR Serverless pra escapar do cluster).\n- **AWS Lambda**: funções event-driven pra transformações leves e cola entre serviços.\n- **AWS Step Functions**: orquestra passos com estados, retry e tratamento de erro.\n- **Amazon MWAA**: Apache Airflow gerenciado pra quem já pensa em DAGs.\n- **Amazon Athena**: SQL serverless sobre o S3, tanto consumo quanto CTAS de transformação."
                    },
                    {
                        "type": "text",
                        "value": "## 3. Armazenamento e consumo\n\n- **S3**: o lake em si, com classes e ciclo de vida.\n- **Amazon Redshift**: warehouse pra SQL pesado e BI; Spectrum consulta o lake sem carregar.\n- **Amazon DynamoDB**: NoSQL de latência de milissegundo pra dados operacionais e streaming.\n- **Aurora e RDS**: transacional que alimenta analytics via DMS e zero-ETL.\n- **Amazon OpenSearch**: busca e análise de logs e texto.\n- **Amazon Quick Sight**: BI serverless pra painéis sobre tudo isso."
                    },
                    {
                        "type": "table",
                        "value": "[[\"Precisa...\",\"Serviço de entrada\",\"Nota de prova\"],[\"SFTP de parceiro pro lake\",\"Transfer Family\",\"sem servidor próprio de SFTP\"],[\"Replicar tabelas do Oracle\",\"AWS DMS\",\"CDC incluso\"],[\"Eventos a cada segundo\",\"Kinesis Data Streams\",\"shards escalam\"],[\"Entregar streaming em S3 Parquet\",\"Data Firehose\",\"conversão nativa\"],[\"Kafka sem operar ZooKeeper\",\"Amazon MSK\",\"compatível por API\"],[\"ETL Spark sem cluster\",\"AWS Glue\",\"serverless, cobrado por DPU\"],[\"SQL pontual sobre o lake\",\"Amazon Athena\",\"cobrado por varredura\"]]"
                    },
                    {
                        "type": "quote",
                        "value": "Zero-ETL é o nome de família das integrações que levam dado de um serviço AWS pra outro **sem pipeline seu no meio**: Aurora pra Redshift é o exemplo cobrado. Elegante quando os dois lados já são AWS."
                    },
                    {
                        "type": "text",
                        "value": "## 4. Governança e qualidade\n\n- **Glue Data Catalog**: o índice central de tabelas.\n- **AWS Lake Formation**: permissões finas sobre o catálogo e o dado.\n- **Glue Data Quality**: regras e avaliações automáticas sobre tabelas.\n- **Amazon Macie**: descobre dados sensíveis no S3.\n- **IAM e KMS**: quem acessa e como o dado é cifrado, módulo 6 inteiro."
                    },
                    {
                        "type": "text",
                        "value": "## 5. Como estudar com este mapa\n\nCada módulo daqui pra frente abre com a casa do mapa que visita. Se um nome ainda parecer solto, volte aqui e pergunte: qual etapa? Qual verbo? A associação verbo e serviço é o que a prova testa quando parece testar memorização."
                    },
                    {
                        "type": "code",
                        "value": "```text\nEtapa        Entram em cena\n-----------  -------------------------------------------\ningestão     S3, Transfer Family, DMS, Kinesis, Firehose, MSK, AppFlow\nprocessar    Glue, EMR, Lambda, Step Functions, MWAA, Athena\narmazenar    S3, Redshift, DynamoDB, Aurora, OpenSearch\nconsumir     Athena, Redshift, Quick Sight, EMR notebooks\ngovernar     Catalog, Lake Formation, Data Quality, Macie, IAM, KMS\n```"
                    },
                    {
                        "type": "text",
                        "value": "## 6. Resumo da aula\n\n- Cada etapa do pipeline tem serviços donos do verbo; o mapa fixa a associação.\n- Zero-ETL move dado entre serviços AWS sem pipeline seu.\n- Governança (catálogo, permissão, qualidade, sensibilidade) é parte do desenho, não acessório."
                    }
                ],
                "questions": [
                    {
                        "statement": "Parceiros entregam arquivos por SFTP e o time quer recebê-los direto no S3 sem manter servidor. Qual serviço atende?",
                        "difficulty": "facil",
                        "explanation": "AWS Transfer Family provê endpoint SFTP/FTPS gerenciado que grava direto no S3. DMS migra bancos; AppFlow é SaaS; Data Firehose entrega streaming, não recebe SFTP.",
                        "options": [
                            {
                                "text": "AWS Transfer Family",
                                "isCorrect": true
                            },
                            {
                                "text": "AWS DMS",
                                "isCorrect": false
                            },
                            {
                                "text": "Amazon AppFlow",
                                "isCorrect": false
                            },
                            {
                                "text": "Amazon Data Firehose",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Qual serviço entrega dados de streaming direto em Parquet no S3, com conversão no próprio caminho de entrega?",
                        "difficulty": "facil",
                        "explanation": "Amazon Data Firehose faz conversão de formato (JSON pra Parquet, por exemplo) como recurso do delivery stream. Kinesis Data Streams entrega registros brutos; MSK é Kafka; Glue transformaria depois, não na entrega.",
                        "options": [
                            {
                                "text": "Amazon Kinesis Data Streams",
                                "isCorrect": false
                            },
                            {
                                "text": "Amazon MSK",
                                "isCorrect": false
                            },
                            {
                                "text": "Amazon Data Firehose",
                                "isCorrect": true
                            },
                            {
                                "text": "Amazon EMR",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "O time já usa Apache Airflow pra orquestrar DAGs e quer a mesma ferramenta na AWS sem operar a infraestrutura dela. Qual serviço?",
                        "difficulty": "medio",
                        "explanation": "Amazon MWAA é o Airflow gerenciado. Step Functions orquestra com estados da AWS, não DAGs do Airflow; Glue tem workflows próprios; EventBridge agenda eventos.",
                        "options": [
                            {
                                "text": "AWS Step Functions",
                                "isCorrect": false
                            },
                            {
                                "text": "Amazon MWAA",
                                "isCorrect": true
                            },
                            {
                                "text": "AWS Glue Workflows",
                                "isCorrect": false
                            },
                            {
                                "text": "Amazon EventBridge",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "O que caracteriza a família de integrações chamada de zero-ETL?",
                        "difficulty": "medio",
                        "explanation": "Zero-ETL move dado entre serviços AWS (como Aurora pra Redshift) sem pipeline seu mantendo o meio. Não significa ausência de custo nem substitui streaming genérico; e continua havendo governança de acesso.",
                        "options": [
                            {
                                "text": "Integração nativa entre serviços AWS sem pipeline seu no meio",
                                "isCorrect": true
                            },
                            {
                                "text": "Ferramenta de ETL que não gera custo nenhum de transferência",
                                "isCorrect": false
                            },
                            {
                                "text": "Substituto universal de streaming com Kinesis",
                                "isCorrect": false
                            },
                            {
                                "text": "Modo do Glue que remove a necessidade de catálogo",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Cenário: dados de vendas transacionais no Aurora PostgreSQL precisam alimentar análises no Redshift com minutos de defasagem e mínimo de infraestrutura própria. Duas opções aparecem: DMS com tarefa contínua e a integração zero-ETL Aurora para Redshift. O que decide?",
                        "difficulty": "dificil",
                        "explanation": "Ambas atendem; zero-ETL é a opção com menos peças pra operar quando origem e destino são exatamente os serviços suportados. DMS continua a resposta quando a origem não tem integração nativa ou o alvo é outro. Custo de consulta e multiregião não são o eixo aqui.",
                        "options": [
                            {
                                "text": "A integração zero-ETL, sem pipeline próprio",
                                "isCorrect": true
                            },
                            {
                                "text": "O DMS, porque zero-ETL não replica para Redshift",
                                "isCorrect": false
                            },
                            {
                                "text": "O DMS, porque zero-ETL exige cluster multiregião",
                                "isCorrect": false
                            },
                            {
                                "text": "Nenhuma: o cenário exige MSK entre os dois lados",
                                "isCorrect": false
                            }
                        ]
                    }
                ]
            }
        ]
    },
    {
        "titulo": "Módulo 2 - Ingestão",
        "aulas": [
            {
                "titulo": "Ingestão em lote: S3 e AWS Transfer Family",
                "blocks": [
                    {
                        "type": "text",
                        "value": "# Ingestão em lote: S3 e AWS Transfer Family\n\nNem todo dado nasce em streaming. A maior parte do volume corporativo ainda chega em arquivos: exportações de ERP no fim do dia, planilhas de parceiros, dumps de sistemas legados. Esta aula cobre a porta de entrada mais básica e mais cobrada da prova: o S3 como landing zone do lake e o AWS Transfer Family pra quem só sabe entregar por SFTP."
                    },
                    {
                        "type": "quote",
                        "value": "A prova cobra três associações neste tema: **arquivo grande é multipart upload**, **SFTP de parceiro é Transfer Family gravando direto no S3**, e **a chegada do arquivo dispara o processamento por evento**, nunca por polling."
                    },
                    {
                        "type": "text",
                        "value": "## 1. Por que o lote segue vencendo\n\nQuando o negócio decide com dados de hora em hora ou de dia em dia, a carga em lote é a arquitetura certa, não a preguiçosa: custa menos, opera simples e falha pouco. Reprocessar ontem é rodar o mesmo job com outra data; auditar é olhar o arquivo original da bronze.\n\nA prova pune quem propõe streaming pra requisito que não pede segundos. Antes de escolher serviço, confirme a latência mínima aceitável declarada no enunciado; se ela for de minutos a horas, pense primeiro em arquivo no S3."
                    },
                    {
                        "type": "text",
                        "value": "## 2. S3 como porta de entrada\n\nO S3 recebe uploads pela CLI, pelos SDKs, pelo console e por serviços internos da AWS. Três recursos importam na ingestão de arquivos:\n\n- **Multipart upload**: o arquivo grande é dividido em partes transferidas em paralelo e retomadas individualmente após uma queda de rede. A CLI e os SDKs orquestram sozinhos, sem código seu.\n- **S3 Transfer Acceleration**: pra origens distantes do bucket, o upload entra pela edge mais próxima e viaja por rede privada da AWS.\n- **Sincronização incremental**: `aws s3 sync` compara origem e destino e envia só o que mudou, base pra rotinas diárias de exportação.\n\nCom versionamento no bucket, o reenvio do mesmo arquivo cria uma versão nova em vez de destruir a anterior: a bronze continua imutável no histórico e a rotina fica idempotente."
                    },
                    {
                        "type": "code",
                        "value": "```bash\n# Subida de arquivo grande: a CLI divide em partes e retoma falhas sozinha\naws s3 cp vendas_2026_12_03.csv.gz s3://meu-lake/bronze/erp/vendas/ano=2026/mes=12/dia=03/\n\n# Sincronização incremental: só o que mudou na pasta local\naws s3 sync /exports/diario/ s3://meu-lake/bronze/erp/ --exclude \"*\" --include \"*.csv.gz\"\n\n# Conferir tamanho e classe do objeto que chegou\naws s3api head-object \\\n  --bucket meu-lake \\\n  --key bronze/erp/vendas/ano=2026/mes=12/dia=03/vendas_2026_12_03.csv.gz\n```"
                    },
                    {
                        "type": "text",
                        "value": "## 3. A forma da chegada: janelas e prefixos\n\nArquivo de ingestão combina com prefixo de janela: o caminho já conta quando o dado chegou. A convenção `bronze/erp/vendas/ano=2026/mes=12/dia=03/` entrega particionamento de graça pro catálogo e faz o filtro por data pular todo o resto.\n\nO nome do arquivo também é contrato: um nome estável por janela, como `vendas_2026_12_03.csv.gz`, faz o reenvio virar uma nova versão do mesmo objeto em vez de uma duplicata de outro nome."
                    },
                    {
                        "type": "table",
                        "value": "[[\"Cenário de chegada\",\"Quem entrega\",\"Como chega\",\"Prefixo típico\"],[\"Export do ERP no fim do dia\",\"sistema interno\",\"aws s3 cp agendado\",\"bronze/erp/ano/mes/dia\"],[\"Parceiro por SFTP\",\"Transfer Family\",\"upload do parceiro\",\"bronze/parceiros/nome\"],[\"SaaS de CRM\",\"Amazon AppFlow\",\"fluxo agendado\",\"bronze/crm/entidade\"],[\"Streaming arquivado\",\"Amazon Data Firehose\",\"delivery stream\",\"bronze/eventos/hora\"]]"
                    },
                    {
                        "type": "text",
                        "value": "## 4. AWS Transfer Family: SFTP sem servidor\n\nO parceiro não vai aprender a CLI. Ele entrega por SFTP porque sempre entregou por SFTP. A resposta clássica da prova é o **AWS Transfer Family**: um endpoint gerenciado dos protocolos **SFTP, FTPS, AS2 e FTP** que autentica o parceiro e grava direto no **S3 ou no EFS**. Sem servidor de SSH pra patchar, sem disco local: o storage é o bucket do lake.\n\nA cobrança vem por hora de servidor ativo e por dados transferidos, e o endpoint pode ser público ou restrito a uma VPC, pro caso de parceiro conectado por link dedicado."
                    },
                    {
                        "type": "table",
                        "value": "[[\"Protocolo\",\"Transporte e segurança\",\"Uso típico\"],[\"SFTP\",\"SSH criptografado, porta 22\",\"padrão de fato na troca com parceiros\"],[\"FTPS\",\"FTP clássico sobre TLS\",\"quem exige FTP com criptografia\"],[\"AS2\",\"HTTP com criptografia e recibo MDN\",\"EDI corporativo com confirmação\"],[\"FTP\",\"texto puro, sem criptografia\",\"legados internos em rede isolada\"]]"
                    },
                    {
                        "type": "text",
                        "value": "## 5. Identidade e isolamento no endpoint\n\nQuem entra pelo endpoint? Três caminhos: usuários **service managed**, criados no próprio serviço com chave SSH; **IAM Identity Center**, pra força de trabalho corporativa; e **provedor de identidade próprio**, com LDAP ou Active Directory consultado por uma Lambda atrás de uma API Gateway.\n\nEm todos os caminhos, cada usuário carrega uma **role IAM** que define o que ele toca no bucket, e o **home directory lógico** mapeia a raiz que ele vê pra pasta dele no S3: o parceiro da Acme enxerga `/` e cai em `bronze/parceiros/acme`, sem ver os demais."
                    },
                    {
                        "type": "quote",
                        "value": "O Transfer Family é a **frente de protocolo** do S3, não um storage: ele autentica, autoriza e grava. Movimentação entre camadas, catálogo e transformação continuam sendo trabalho do pipeline, não dele."
                    },
                    {
                        "type": "text",
                        "value": "## 6. Da chegada do arquivo ao processamento\n\nA chegada vira evento: o **S3 Event Notifications** avisa sobre `ObjectCreated` pra Lambda, SQS e SNS, ou sobe pro **Amazon EventBridge** pra rotear pra Step Functions, Glue Workflow e outros destinos com regras ricas.\n\nDois cuidados clássicos: filtre por sufixo (`.csv.gz`) pra não disparar processamento em objeto lixo, e processe o evento do **objeto completo**, não das partes de um multipart em andamento."
                    },
                    {
                        "type": "code",
                        "value": "```bash\n# Endpoint SFTP gerenciado gravando direto no bucket do lake\naws transfer create-server --protocols SFTP --endpoint-type PUBLIC\n\n# Usuário do parceiro: home preso à pasta dele e chave SSH pública\naws transfer create-user \\\n  --server-id s-1234abcd5678efgh0 \\\n  --user-name parceiro-acme \\\n  --home-directory /meu-lake/bronze/parceiros/acme \\\n  --role arn:aws:iam::123456789012:role/TransferGravaBronze \\\n  --ssh-public-key-body \"ssh-ed25519 AAAAC3NzaC1lZDI1NTE5AAAAIEXAMPLE parceiro@acme\"\n```"
                    },
                    {
                        "type": "text",
                        "value": "## 7. Resumo da aula\n\n- S3 é a porta universal de arquivos; multipart cobre os grandes e sync as pastas.\n- Transfer Family entrega SFTP, FTPS e AS2 gerenciados gravando direto no S3 ou EFS.\n- Usuário com home directory lógico e role IAM isola cada parceiro no bucket.\n- A chegada do arquivo dispara o pipeline por evento, não por agendamento."
                    }
                ],
                "questions": [
                    {
                        "statement": "Um parceiro entrega arquivos por SFTP e a empresa não quer mais manter servidor SSH nenhum: o arquivo precisa parar direto no S3. Qual serviço resolve?",
                        "difficulty": "facil",
                        "explanation": "O Transfer Family expõe um endpoint SFTP gerenciado que autentica o parceiro e grava direto no S3 ou EFS, sem servidor pra manter. O Firehose entrega dados de streaming em destinos, não recebe arquivos por SFTP; o DMS migra bancos; website hosting publica conteúdo, não recebe carga de parceiro.",
                        "options": [
                            {
                                "text": "AWS Transfer Family",
                                "isCorrect": true
                            },
                            {
                                "text": "Amazon Data Firehose com destino no S3",
                                "isCorrect": false
                            },
                            {
                                "text": "AWS DMS com tarefa de carga total pro S3",
                                "isCorrect": false
                            },
                            {
                                "text": "Um bucket S3 com static website hosting",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Um job local precisa subir um dump de 90 GB pro S3 de forma resiliente, retomando automaticamente após uma queda de rede. Qual mecanismo?",
                        "difficulty": "facil",
                        "explanation": "O multipart divide o arquivo em partes enviadas em paralelo e retomadas uma a uma após a falha, e a CLI faz essa orquestração sozinha. Transfer Acceleration acelera a distância, não a retomada; split manual exige concatenação depois; FTP passivo não é caminho pro S3.",
                        "options": [
                            {
                                "text": "Multipart upload, feito sozinho pela CLI",
                                "isCorrect": true
                            },
                            {
                                "text": "Cortar o arquivo em blocos com o comando split",
                                "isCorrect": false
                            },
                            {
                                "text": "Ativar o S3 Transfer Acceleration no bucket",
                                "isCorrect": false
                            },
                            {
                                "text": "Subir por FTP passivo com checkpoint no cliente",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "O parceiro entrega por SFTP às 3 da manhã e o processamento deve começar minutos depois da chegada, sem cron nem polling. Qual padrão?",
                        "difficulty": "medio",
                        "explanation": "O S3 notifica `ObjectCreated` pra Lambda, SQS ou EventBridge, e o pipeline reage no minuto da chegada sem varredura periódica. Cron de meia hora entrega latência de até 30 minutos; query no Athena não detecta chegada; agente na máquina do parceiro não é arquitetura sua.",
                        "options": [
                            {
                                "text": "O evento do S3 dispara o processamento",
                                "isCorrect": true
                            },
                            {
                                "text": "Um cron que roda o job a cada meia hora",
                                "isCorrect": false
                            },
                            {
                                "text": "Uma query periódica no Athena sobre a bronze",
                                "isCorrect": false
                            },
                            {
                                "text": "Um agente na máquina do parceiro avisa por email",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Um parceiro corporativo exige troca EDI com confirmação assinada de recebimento, o MDN, sobre HTTPS. Qual protocolo do Transfer Family atende?",
                        "difficulty": "medio",
                        "explanation": "AS2 é o protocolo de EDI que carrega criptografia e devolve o MDN, a confirmação de recebimento que o parceiro exige. FTPS cifra o FTP mas não gera MDN; SFTP é SSH e também não; FTP nem criptografia tem.",
                        "options": [
                            {
                                "text": "AS2, devolvendo o MDN ao parceiro",
                                "isCorrect": true
                            },
                            {
                                "text": "FTPS explícito com certificado do parceiro",
                                "isCorrect": false
                            },
                            {
                                "text": "SFTP com chave SSH e túnel reverso",
                                "isCorrect": false
                            },
                            {
                                "text": "FTP sobre uma VPN dedicada entre as redes",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Cinco parceiros entregam por SFTP no mesmo bucket do lake. Cada um só pode enxergar a própria pasta e o time autentica com chaves SSH que já controla, sem Active Directory. Qual montagem do Transfer Family resolve?",
                        "difficulty": "dificil",
                        "explanation": "Usuários service managed vivem no próprio Transfer Family com chave SSH e home directory lógico apontando pra pasta de cada parceiro, com role IAM por usuário. IAM Identity Center resolve força de trabalho corporativa, não parceiros externos; provedor custom serve pra LDAP, que o cenário não tem; bucket por parceiro multiplica custo e gestão.",
                        "options": [
                            {
                                "text": "Usuários service managed com home lógico por parceiro",
                                "isCorrect": true
                            },
                            {
                                "text": "IAM Identity Center com diretório sincronizado por SCIM",
                                "isCorrect": false
                            },
                            {
                                "text": "Um bucket dedicado por parceiro com replicação",
                                "isCorrect": false
                            },
                            {
                                "text": "Provedor custom via API Gateway e Lambda no LDAP",
                                "isCorrect": false
                            }
                        ]
                    }
                ]
            },
            {
                "titulo": "AWS DMS: migração e CDC",
                "blocks": [
                    {
                        "type": "text",
                        "value": "# AWS DMS: migração e CDC\n\nMigrar um banco pra AWS ou mantê-lo sincronizado com o lake é o trabalho clássico do **AWS Database Migration Service (DMS)**. Na prova ele aparece em dois papéis: mover a carga histórica de uma vez e replicar as mudanças contínuas, o CDC. Esta aula cobre os componentes, os modos de tarefa e a decisão que mais cai: DMS contra integração zero-ETL."
                    },
                    {
                        "type": "quote",
                        "value": "Decore os três modos de tarefa: **full load**, **full load + CDC** e **CDC only**. E a regra de decisão: existindo integração **zero-ETL nativa** entre origem e destino, ela vence; sem integração, ou com destino S3 e Kinesis, o DMS entra em cena."
                    },
                    {
                        "type": "text",
                        "value": "## 1. Os três componentes\n\nUm arranjo DMS tem sempre três peças:\n\n- A **instância de replicação**: o compute gerenciado que move os dados. Não roda o banco; é o caminhão.\n- Os **endpoints**: as conexões com origem e destino, com credenciais e parâmetros de cada lado.\n- A **tarefa de migração**: define o que mover (quais tabelas e esquemas) e como (o modo).\n\nA tarefa lê os **table mappings**, JSON que seleciona tabelas por esquema e nome e aplica regras leves de transformação, como renomear coluna ou filtrar linha, no próprio caminho."
                    },
                    {
                        "type": "table",
                        "value": "[[\"Componente\",\"Papel\",\"Detalhe que cai em prova\"],[\"Instância de replicação\",\"compute que move os dados\",\"tamanho e tipo pela volumetria\"],[\"Endpoint de origem\",\"conexão com o banco que sai\",\"on-premises ou dentro da AWS\"],[\"Endpoint de destino\",\"conexão com o alvo\",\"S3, Redshift, Kinesis, bancos\"],[\"Tarefa de migração\",\"o que mover e em qual modo\",\"table mappings selecionam tabelas\"]]"
                    },
                    {
                        "type": "text",
                        "value": "## 2. Origens e destinos\n\nOrigem pode ser Oracle, SQL Server, MySQL, PostgreSQL, MariaDB, MongoDB e outros, rodando on-premises ou na AWS. Além de bancos, os destinos de analytics: **S3, Redshift, Kinesis Data Streams, Data Firehose, MSK e DynamoDB**.\n\nA migração é **homogênea** quando origem e destino são o mesmo motor (Oracle pra Oracle no RDS) e **heterogênea** quando mudam (Oracle pra PostgreSQL). Limite importante: o DMS move **dados de tabelas**; não converte schema, procedures, triggers e views entre motores. Essa conversão de objetos é projeto à parte, decidido antes da tarefa."
                    },
                    {
                        "type": "text",
                        "value": "## 3. Os modos de tarefa\n\nO clássico de prova é o **full load + CDC**: a tarefa copia as tabelas enquanto o sistema segue no ar, guarda em cache as mudanças que acontecem durante a cópia e, no fim, aplica tudo e segue replicando até o momento do corte, o cutover, com minutos de indisponibilidade em vez de horas.\n\nO **CDC only** serve quando o histórico já chegou por outro caminho e só falta a esteira de mudanças; o **full load** puro copia e para, aceitável quando existe janela de parada confortável."
                    },
                    {
                        "type": "table",
                        "value": "[[\"Modo\",\"O que faz\",\"Quando usar\"],[\"Full load\",\"copia as tabelas existentes\",\"corte com janela longa de parada\"],[\"Full load + CDC\",\"copia e depois replica mudanças\",\"migração com downtime mínimo\"],[\"CDC only\",\"replica só as mudanças\",\"histórico já carregado por outro caminho\"]]"
                    },
                    {
                        "type": "text",
                        "value": "## 4. Como o CDC funciona\n\nO CDC não consulta as linhas das tabelas: o DMS lê o **log de transação** da origem, o mesmo arquivo que o banco usa pra recover (redo log do Oracle, transaction log do SQL Server, WAL do PostgreSQL, binlog do MySQL) e traduz cada commit numa mudança aplicada no destino.\n\nDaí vêm dois pré-requisitos clássicos de questão: a origem precisa de log ativo e o usuário do DMS precisa de permissão de leitura dele. A saúde da esteira aparece nas métricas de latência CDC da tarefa, fonte e destino."
                    },
                    {
                        "type": "quote",
                        "value": "O CDC lê o **log, não as linhas**: gatilho e snapshot não entram no mecanismo. E se o log da origem estiver desativado ou girando antes da leitura, a tarefa para de replicar em vez de degradar."
                    },
                    {
                        "type": "text",
                        "value": "## 5. DMS contra zero-ETL\n\nAs integrações **zero-ETL** ligam serviços AWS nativamente, sem instância de replicação nem tarefa sua: Aurora pro Redshift é o exemplo cobrado, com defasagem de segundos e mínima operação. A regra de escolha:\n\n- Origem e destino são exatamente os serviços da integração: **zero-ETL** vence.\n- Origem on-premises, motor sem integração ou destino S3, Kinesis e MSK: **DMS**.\n- Precisa filtrar colunas, renomear campos ou transformar no caminho: **DMS**, com regras nos table mappings.\n\nZero-ETL troca flexibilidade por simplicidade: o dado chega como está, no destino suportado, sem parada no meio do caminho."
                    },
                    {
                        "type": "code",
                        "value": "```bash\n# Tarefa que migra com carga inicial e segue replicando mudanças\naws dms create-replication-task \\\n  --replication-task-identifier oracle-para-lake \\\n  --source-endpoint-arn arn:aws:dms:sa-east-1:123456789012:endpoint:SRC-ORACLE \\\n  --target-endpoint-arn arn:aws:dms:sa-east-1:123456789012:endpoint:TGT-S3 \\\n  --replication-instance-arn arn:aws:dms:sa-east-1:123456789012:rep:instancia-lab \\\n  --migration-type full-load-and-cdc \\\n  --table-mappings file://mapeamento-tabelas.json\n\n# Start e acompanhamento da latência do CDC\naws dms start-replication-task \\\n  --replication-task-arn arn:aws:dms:sa-east-1:123456789012:task:QWERTY9 \\\n  --start-replication-task-type start-replication\n\naws dms describe-replication-tasks \\\n  --filters Name=replication-task-id,Values=oracle-para-lake \\\n  --query 'ReplicationTasks[0].ReplicationTaskStats'\n```"
                    },
                    {
                        "type": "text",
                        "value": "## 6. Resumo da aula\n\n- DMS é instância de replicação + endpoints + tarefa; a tarefa escolhe o modo.\n- Full load + CDC entrega migração com downtime mínimo; CDC only complementa histórico já movido.\n- O CDC lê o log de transação da origem: log ativo e permissão são pré-requisito.\n- Zero-ETL vence quando os dois lados são os serviços da integração nativa; DMS cobre o resto."
                    }
                ],
                "questions": [
                    {
                        "statement": "A empresa vai migrar um banco Oracle on-premises para um Aurora PostgreSQL Compatible com janela de manutenção de poucas horas. Qual serviço faz a carga e mantém a réplica até o corte?",
                        "difficulty": "facil",
                        "explanation": "O DMS nasceu pra isso: tarefa full load + CDC copia as tabelas e segue replicando o log de transação até o cutover, com downtime mínimo. Glue por JDBC não replica mudanças contínuas nem deletes; Firehose entrega streaming; snapshot de S3 não é mecanismo de migração de banco.",
                        "options": [
                            {
                                "text": "AWS DMS com tarefa full load + CDC",
                                "isCorrect": true
                            },
                            {
                                "text": "Um job do Glue lendo JDBC e gravando no Aurora",
                                "isCorrect": false
                            },
                            {
                                "text": "Amazon Data Firehose com destino no Aurora",
                                "isCorrect": false
                            },
                            {
                                "text": "Um snapshot do S3 restaurado no cluster novo",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "A migração precisa copiar as tabelas existentes e, sem intervalo, continuar aplicando no destino novo tudo o que chega de transação até o momento do corte. Qual modo único de tarefa?",
                        "difficulty": "facil",
                        "explanation": "Full load seguido de CDC é o modo que encadeia cópia inicial e replicação contínua numa tarefa só, com cache das mudanças da janela de carga. Full load puro perde o que muda depois da cópia; CDC only não traz histórico; reload é reinício de tabela, não modo de tarefa.",
                        "options": [
                            {
                                "text": "Full load seguido de CDC",
                                "isCorrect": true
                            },
                            {
                                "text": "Full load puro executado em duas rodadas",
                                "isCorrect": false
                            },
                            {
                                "text": "CDC only iniciado junto com o full load",
                                "isCorrect": false
                            },
                            {
                                "text": "Full load com reload nas tabelas críticas",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Numa replicação contínua de um PostgreSQL on-premises, de onde o DMS extrai as mudanças que serão aplicadas no destino?",
                        "difficulty": "medio",
                        "explanation": "O CDC do DMS lê o log de transação da origem, que no PostgreSQL é o WAL, e traduz cada commit em mudança no destino. Triggers não são usados; a tabela awsdms é controle interno da tarefa; snapshot é cópia parada de um momento, não esteira contínua.",
                        "options": [
                            {
                                "text": "Do WAL, o log de transações da origem",
                                "isCorrect": true
                            },
                            {
                                "text": "De triggers de auditoria criados nas tabelas",
                                "isCorrect": false
                            },
                            {
                                "text": "Da tabela de controle awsdms no destino",
                                "isCorrect": false
                            },
                            {
                                "text": "De snapshots automáticos do volume de dados",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "O time quer levar dados do Aurora PostgreSQL pro Redshift com defasagem de minutos e o menor número de peças pra operar. Qual opção a prova considera ideal?",
                        "difficulty": "medio",
                        "explanation": "Zero-ETL é a integração nativa Aurora pra Redshift: sem instância de replicação, sem tarefa, defasagem de segundos e mínima operação. DMS atende, mas com mais peças no meio; Glue por JDBC não é contínuo; Firehose não lê Aurora como fonte.",
                        "options": [
                            {
                                "text": "A integração zero-ETL nativa entre os dois",
                                "isCorrect": true
                            },
                            {
                                "text": "DMS com instância dedicada e tarefa contínua",
                                "isCorrect": false
                            },
                            {
                                "text": "Job do Glue lendo o cluster por JDBC",
                                "isCorrect": false
                            },
                            {
                                "text": "Data Firehose com destino Redshift e COPY",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Um Oracle on-premises precisa alimentar um lake no S3: o histórico já existe e as mudanças contínuas devem chegar em near real time, em arquivos consultados pelo Athena. Qual arquitetura?",
                        "difficulty": "dificil",
                        "explanation": "DMS com destino S3 é o desenho: full load do histórico e CDC contínuo, com as mudanças chegando como arquivos nas camadas do lake. Zero-ETL não cobre Oracle on-premises; Glue JDBC perde deletes e não é contínuo; Firehose não tem fonte Oracle.",
                        "options": [
                            {
                                "text": "DMS com CDC e endpoint de destino no S3",
                                "isCorrect": true
                            },
                            {
                                "text": "Zero-ETL, pois elimina qualquer pipeline",
                                "isCorrect": false
                            },
                            {
                                "text": "Glue job JDBC incremental rodando por hora",
                                "isCorrect": false
                            },
                            {
                                "text": "Firehose lendo o Oracle com CDC nativo",
                                "isCorrect": false
                            }
                        ]
                    }
                ]
            },
            {
                "titulo": "Amazon Kinesis Data Streams",
                "blocks": [
                    {
                        "type": "text",
                        "value": "# Amazon Kinesis Data Streams\n\nO **Amazon Kinesis Data Streams** é o serviço de streaming em que você manda: define shards, escreve produtores, controla consumidores e decide a capacidade. A prova testa esse modelo com precisão: quem garante a ordem, quanto tempo o dado fica disponível, quando on-demand vence provisionado e como escalar shards."
                    },
                    {
                        "type": "quote",
                        "value": "Quase toda questão de Kinesis cai em três eixos: **ordem por chave de partição dentro do shard**, **retenção padrão de 24 horas** e a escolha entre **capacidade provisionada e on-demand**. Domine os três e a aula vira ponto ganho."
                    },
                    {
                        "type": "text",
                        "value": "## 1. Stream, shard e registro\n\nUm **stream** é um conjunto de **shards**. Cada shard é uma sequência ordenada de **registros**; cada registro carrega uma chave de partição, um blob de dados de até 1 MB e um sequence number atribuído pelo serviço na escrita.\n\nA capacidade clássica de um shard é de 1 MB/s (ou 1.000 registros por segundo) de escrita e 2 MB/s de leitura: a capacidade do stream é a soma dos shards. Dobrou o shard, dobrou a vazão possível."
                    },
                    {
                        "type": "table",
                        "value": "[[\"Conceito\",\"O que é\",\"Nota de prova\"],[\"Stream\",\"conjunto de shards\",\"a capacidade é a soma dos shards\"],[\"Shard\",\"sequência ordenada de registros\",\"unidade de escala e de ordem\"],[\"Registro\",\"chave + dados de até 1 MB\",\"imutável depois de escrito\"],[\"Chave de partição\",\"string de até 256 caracteres\",\"decide o shard via hash MD5\"],[\"Sequence number\",\"posição única no shard\",\"atribuído pelo serviço na escrita\"]]"
                    },
                    {
                        "type": "text",
                        "value": "## 2. Chave de partição e ordem\n\nO produtor informa a chave de partição em cada put; o serviço aplica um hash MD5 sobre ela e encaixa o registro no shard cuja faixa de hash contém o resultado. Consequência direta: **a mesma chave sempre cai no mesmo shard, e dentro do shard a ordem de chegada se preserva**. Entre chaves diferentes não existe ordem global.\n\nA escolha da chave é decisão de projeto: use a **entidade que precisa de ordem**, como id da conta, do dispositivo ou do pedido. Chave aleatória distribui bem mas quebra a ordem por entidade; chave constante mantém ordem global mas vira gargalo num shard só."
                    },
                    {
                        "type": "quote",
                        "value": "A prova formula assim: \"manter a ordem dos eventos de cada conta\". A resposta é **mesma chave de partição por conta**, nunca \"um único shard pro stream\" nem \"consumidor serial\"."
                    },
                    {
                        "type": "text",
                        "value": "## 3. Capacidade provisionada x on-demand\n\nNo modo **provisionado**, você escolhe o número de shards e paga pela capacidade alocada; o stream cresce quando você faz resharding. No modo **on-demand**, o serviço ajusta os shards sozinho acompanhando o tráfego e você paga pelo throughput efetivamente usado.\n\nRegra de escolha: volumetria estável e prevista gosta de provisionado; tráfego esporádico ou imprevisível, como campanhas e lançamentos, pede on-demand, pra não tomar erro de throughput nem pagar capacidade parada."
                    },
                    {
                        "type": "table",
                        "value": "[[\"Aspecto\",\"Provisionada\",\"On-demand\"],[\"Capacidade\",\"shards definidos por você\",\"shards ajustados pelo serviço\"],[\"Cobrança\",\"por shard alocado por hora\",\"pelo throughput efetivamente usado\"],[\"Quando brilha\",\"volumetria estável e prevista\",\"picos imprevisíveis e onboarding\"],[\"Risco típico\",\"subprovisionar no pico\",\"menos controle shard a shard\"]]"
                    },
                    {
                        "type": "text",
                        "value": "## 4. Produtores e consumidores\n\nDo lado da escrita: a API `PutRecord` (um registro) e `PutRecords` (lote), o **KPL (Kinesis Producer Library)** com buffering alto no produtor, agentes prontos pra arquivos de log e fontes gerenciadas, como o Data Firehose. Do lado da leitura, dois sabores:\n\n- **Shared fan-out**: consumidores pullando com `GetRecords`; dividem entre si os 2 MB/s de leitura de cada shard.\n- **Enhanced fan-out**: cada consumidor registrado recebe push dedicado, com até 2 MB/s por shard pra cada um, sem competir com ninguém.\n\nPra não reinventar roda, a **KCL (Kinesis Client Library)** é a biblioteca que distribui shards entre workers, guarda checkpoint da leitura numa tabela DynamoDB e rebalanceia quando uma instância cai. Na prova, ela é o jeito padrão de construir consumidor resiliente."
                    },
                    {
                        "type": "text",
                        "value": "## 5. Retenção e reprocessamento\n\nO registro gravado não é apagado após a leitura: fica acessível pelo período de **retenção**, padrão de **24 horas** e estendível até **8.760 horas (365 dias)** com custo adicional.\n\nComo o dado é imutável e fica retido, um consumidor novo pode começar no início da janela e **reler** tudo: esse replay é o mecanismo nativo de reprocessamento do serviço. E vários consumidores independentes leem o mesmo stream sem um atrapalhar o outro, cada um com sua posição."
                    },
                    {
                        "type": "code",
                        "value": "```bash\n# Escrevendo: a chave de partição decide o shard\naws kinesis put-record \\\n  --stream-name pedidos \\\n  --partition-key conta-98123 \\\n  --cli-binary-format raw-in-base64-out \\\n  --data '{\"conta\":\"98123\",\"evento\":\"pagamento\",\"valor\":149.90}'\n\n# Saúde do stream: resumo dos shards e atraso de leitura\naws kinesis describe-stream-summary --stream-name pedidos\naws cloudwatch get-metric-statistics --namespace AWS/Kinesis \\\n  --metric-name IteratorAge --start-time 2026-12-03T00:00:00Z \\\n  --end-time 2026-12-03T23:00:00Z --period 3600 --statistics Average\n```"
                    },
                    {
                        "type": "text",
                        "value": "## 6. Resharding\n\nShard demais é custo parado; de menos é throttling. O **split** divide um shard sobrecarregado em dois, repartindo as faixas de hash; o **merge** junta dois vizinhos ociosos. As métricas `IncomingBytes`, `IncomingRecords` e `IteratorAge` apontam o problema.\n\nDuas verdades de prova: no modo on-demand o serviço faz o resharding sozinho, e **resharding não conserta chave mal distribuída**: se quase todo o tráfego usa uma chave, ele continua junto no mesmo shard novo."
                    },
                    {
                        "type": "text",
                        "value": "## 7. Resumo da aula\n\n- Stream é soma de shards; registro é chave + dados + sequence number.\n- Ordem é por chave de partição, dentro do shard; escolha a chave pela entidade que precisa de ordem.\n- Retenção padrão de 24 horas, até 365 dias; dado retido permite replay.\n- Provisionado pra volumetria estável, on-demand pra pico imprevisível.\n- Shared fan-out divide a leitura; enhanced fan-out dá até 2 MB/s dedicado por consumidor."
                    }
                ],
                "questions": [
                    {
                        "statement": "Um stream recebe eventos de pagamento de milhares de contas e o consumidor exige que os eventos de uma mesma conta cheguem em ordem. Como o produtor deve enviar?",
                        "difficulty": "facil",
                        "explanation": "A mesma chave de partição cai sempre no mesmo shard, e dentro do shard a ordem de chegada se preserva: id da conta como chave entrega ordem por conta. Chave aleatória ou timestamp espalham os eventos de uma conta por shards diferentes; sorteio interno de shard não existe.",
                        "options": [
                            {
                                "text": "Usar o id da conta como chave de partição",
                                "isCorrect": true
                            },
                            {
                                "text": "Gerar um número aleatório novo a cada registro",
                                "isCorrect": false
                            },
                            {
                                "text": "Usar o timestamp do evento como chave de hash",
                                "isCorrect": false
                            },
                            {
                                "text": "Deixar o Kinesis sortear o shard de cada put",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Qual é a retenção padrão de um Kinesis Data Stream recém-criado?",
                        "difficulty": "facil",
                        "explanation": "O padrão é 24 horas, estendível até 8.760 horas, ou seja um ano, com custo adicional pelo período maior. Sete dias é padrão de outra ferramenta, não do Kinesis; 48 horas e retenção infinita não existem no serviço.",
                        "options": [
                            {
                                "text": "24 horas, estendível até 365 dias",
                                "isCorrect": true
                            },
                            {
                                "text": "7 dias, padrão herdado do Kafka",
                                "isCorrect": false
                            },
                            {
                                "text": "48 horas antes do descarte automático",
                                "isCorrect": false
                            },
                            {
                                "text": "Infinita enquanto o stream existir",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "O tráfego do stream tem picos imprevisíveis de campanha e o time não quer dimensionar shards nem tomar erro de throughput na escrita. Qual modo de capacidade resolve?",
                        "difficulty": "medio",
                        "explanation": "O modo on-demand ajusta os shards sozinho conforme o pico e cobra pelo uso, eliminando o planejamento e o throttling de subprovisionamento. Provisionado exige margem ou resharding na mão; KPL é buffer do produtor, não capacidade do stream.",
                        "options": [
                            {
                                "text": "On-demand, com escala automática",
                                "isCorrect": true
                            },
                            {
                                "text": "Provisionado com margem de três shards",
                                "isCorrect": false
                            },
                            {
                                "text": "Provisionado com resharding manual",
                                "isCorrect": false
                            },
                            {
                                "text": "On-demand com KPL no produtor",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "O CloudWatch mostra IteratorAge subindo e os produtores recebem ProvisionedThroughputExceededException no pico diário. Qual ação ataca a causa?",
                        "difficulty": "medio",
                        "explanation": "O erro de escrita indica capacidade insuficiente: o split de shards aumenta o throughput somado do stream no horário de pico. Reduzir retenção não muda capacidade; timestamp como chave piora a semântica da ordem; reiniciar consumidor não afeta o limite de escrita.",
                        "options": [
                            {
                                "text": "Dividir shards (split) no horário de pico",
                                "isCorrect": true
                            },
                            {
                                "text": "Reduzir a retenção do stream para 24 horas",
                                "isCorrect": false
                            },
                            {
                                "text": "Trocar as chaves de partição por timestamp",
                                "isCorrect": false
                            },
                            {
                                "text": "Reiniciar os consumidores para zerar o iterator",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Três aplicações consomem o mesmo stream, cada uma com seu ritmo, e uma delas não pode ter a leitura atrasada pelas outras. Qual mecanismo fornece throughput de leitura dedicado por aplicação?",
                        "difficulty": "dificil",
                        "explanation": "O enhanced fan-out dá a cada consumidor registrado push dedicado de até 2 MB/s por shard, sem dividir com os demais. GetRecords é o shared fan-out, que rateia a leitura; streams duplicados multiplicam produtores e custo; mais shards amplia o stream todo, não isola consumidor de consumidor.",
                        "options": [
                            {
                                "text": "Enhanced fan-out com consumidores dedicados",
                                "isCorrect": true
                            },
                            {
                                "text": "Cada aplicação lendo pela API GetRecords em polling",
                                "isCorrect": false
                            },
                            {
                                "text": "Três streams separados com produtores duplicados",
                                "isCorrect": false
                            },
                            {
                                "text": "Aumentar os shards do stream para triplicar a leitura",
                                "isCorrect": false
                            }
                        ]
                    }
                ]
            },
            {
                "titulo": "Amazon Data Firehose e AppFlow",
                "blocks": [
                    {
                        "type": "text",
                        "value": "# Amazon Data Firehose e AppFlow\n\nNem todo pipeline precisa de consumidores sofisticados: muitas vezes o objetivo é só levar o stream pra um destino, com buffer, conversão de formato e entrega confiável. Esse é o papel do **Amazon Data Firehose**, nome atual do antigo Kinesis Data Firehose e o serviço de entrega gerenciado da AWS. Fecha a aula o **Amazon AppFlow**, que faz o mesmo papel no mundo SaaS."
                    },
                    {
                        "type": "quote",
                        "value": "Firehose é a resposta quando a pergunta é **entregar**, não processar: buffer por **size ou interval**, conversão nativa de **JSON pra Parquet** e destinos prontos em S3, Redshift, OpenSearch e parceiros. Se o enunciado pede consumidores customizados e replay, a resposta é Kinesis Data Streams."
                    },
                    {
                        "type": "text",
                        "value": "## 1. O delivery stream\n\nO **delivery stream** é a unidade do Firehose: você configura origem, destino e parâmetros de entrega, e o serviço escala sozinho, sem shards pra planejar nem servidores pra manter, cobrando pelos dados ingeridos e entregues.\n\nAs origens são o **direct put** (API, SDK e agentes), um **Kinesis Data Stream**, tópicos do **Amazon MSK** e o próprio **AWS DMS**, que pode gravar o CDC num delivery stream. Ele é consumidor nativo do Kinesis: par stream e delivery stream é a arquitetura mais comum de arquivamento em S3."
                    },
                    {
                        "type": "text",
                        "value": "## 2. Buffers: size e interval\n\nO Firehose não escreve um objeto por registro: acumula em **buffer** e entrega quando o **primeiro** de dois gatilhos dispara, o tamanho em MiB ou o intervalo em segundos (de 60 a 900 no destino S3, com padrão de 300 segundos). Tráfego alto completa o tamanho antes do relógio; tráfego baixo entrega pelo intervalo.\n\nO ajuste é trade-off clássico de prova: buffer maior gera arquivos maiores, melhores pro Athena e pro custo de listagem; buffer menor reduz a latência da entrega, mas multiplica small files, o pesadelo do módulo de operação."
                    },
                    {
                        "type": "quote",
                        "value": "A entrega dispara no **primeiro** limite atingido, size OU interval, e não espera os dois. Essa meia dúzia de palavras resolve questões inteiras."
                    },
                    {
                        "type": "text",
                        "value": "## 3. Destinos\n\nO destino mais cobrado é o S3, seguido do Redshift e do OpenSearch; completam Splunk, endpoints HTTP de terceiros e tabelas Apache Iceberg. Pro Redshift o caminho merece atenção: o delivery stream grava primeiro num bucket de staging e de lá dispara um **COPY**; formato errado estoura nessa etapa e registros rejeitados vão pro bucket de erros. Pro OpenSearch, o registro precisa ser JSON de linha única em UTF-8 pra formar o bulk request."
                    },
                    {
                        "type": "table",
                        "value": "[[\"Destino\",\"Como entrega\",\"Nota de prova\"],[\"Amazon S3\",\"objeto concatenado por buffer\",\"conversão pra Parquet e prefixo dinâmico\"],[\"Amazon Redshift\",\"staging em S3 + comando COPY\",\"o stream nunca escreve direto no cluster\"],[\"OpenSearch\",\"bulk request indexado\",\"registro JSON de linha única\"],[\"Splunk e HTTP\",\"POST no endpoint do parceiro\",\"terceiros e backends custom\"],[\"Apache Iceberg\",\"commit transacional na tabela\",\"entrega idempotente, sem duplicatas\"]]"
                    },
                    {
                        "type": "text",
                        "value": "## 4. Transformação e conversão de formato\n\nDois recursos distintos que a prova mistura de propósito:\n\n- **Data transformation**: uma função Lambda invocada por registro no caminho, pra enriquecer, mascarar e filtrar; o que ela devolve é o que chega no destino.\n- **Format conversion**: conversão nativa de JSON pra **Parquet ou ORC** no próprio delivery stream, usando o schema de uma tabela do Glue Data Catalog e a compressão escolhida.\n\nA conversão exige registro JSON bem formado; se o dado nasce sujo, o Lambda limpa antes e a conversão faz o resto. Em retries de entrega podem aparecer duplicatas (entrega ao menos uma), S3, tabelas Iceberg e Snowflake recebem de forma idempotente."
                    },
                    {
                        "type": "text",
                        "value": "## 5. Prefixos dinâmicos: particionar na chegada\n\nNo destino S3, o prefixo do objeto pode ser gerado por expressão de tempo ou **extraído de um campo do registro**: a hora do evento vira `ano=2026/mes=12/dia=03/hora=07` e o dado já aterrissa particionado, sem job de reorganização.\n\nPro Athena, é a diferença entre varrer o stream inteiro e varrer uma partição. O tema volta no módulo de operação, com small files e compaction."
                    },
                    {
                        "type": "text",
                        "value": "## 6. Amazon AppFlow\n\nO AppFlow leva o mesmo raciocínio pro mundo SaaS: **fluxos** que movem registros entre dezenas de conectores, como Salesforce, Slack, ServiceNow e SAP, e destinos como S3 e Redshift, com mapeamento de campos e tarefas leves, como mascarar, truncar e concatenar.\n\nO disparo é **agendado, por evento ou sob demanda**, e a cobrança é por task de processamento. Pra importação recorrente de CRM sem escrever código, é a resposta da prova; pra SFTP de parceiro, continua Transfer Family; pra banco com CDC, DMS."
                    },
                    {
                        "type": "code",
                        "value": "```bash\n# Escrevendo direto no delivery stream, sem stream intermediário\naws firehose put-record \\\n  --delivery-stream-name eventos-para-s3 \\\n  --record '{\"Data\":\"conta=98123;evento=pagamento;valor=149.90\"}'\n\n# Lote de registros de uma vez\naws firehose put-record-batch \\\n  --delivery-stream-name eventos-para-s3 \\\n  --records file://lote.json\n\n# Buffer configurado hoje no destino S3 do stream\naws firehose describe-delivery-stream \\\n  --delivery-stream-name eventos-para-s3 \\\n  --query 'DeliveryStreamDescription.Destinations[0].ExtendedS3DestinationDescription.BufferingHints'\n```"
                    },
                    {
                        "type": "text",
                        "value": "## 7. Resumo da aula\n\n- Firehose entrega, Kinesis processa: sem consumidor seu, a resposta é delivery stream.\n- Buffer por size ou interval; o primeiro a completar entrega.\n- Lambda transforma o registro; conversão nativa JSON pra Parquet com schema do catálogo.\n- Prefixo dinâmico particiona na chegada; pro Redshift, staging em S3 e COPY.\n- AppFlow é a ingestão gerenciada de SaaS como Salesforce."
                    }
                ],
                "questions": [
                    {
                        "statement": "Eventos em JSON precisam chegar ao S3 já convertidos para Parquet, sem nenhum job de transformação depois. Qual recurso entrega isso no caminho?",
                        "difficulty": "facil",
                        "explanation": "A conversão de formato do Firehose transforma JSON em Parquet ou ORC no próprio delivery stream, usando o schema do Glue Data Catalog. Job do Glue, CTAS do Athena e crawler são passos posteriores, exatamente o que o enunciado manda evitar.",
                        "options": [
                            {
                                "text": "A conversão de formato do Data Firehose",
                                "isCorrect": true
                            },
                            {
                                "text": "Um job Spark do Glue disparado por evento do S3",
                                "isCorrect": false
                            },
                            {
                                "text": "O Athena com CTAS rodando a cada hora",
                                "isCorrect": false
                            },
                            {
                                "text": "Um crawler do Glue sobre o bucket destino",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "O time precisa importar oportunidades do Salesforce para o S3 duas vezes ao dia, sem escrever código. Qual serviço?",
                        "difficulty": "facil",
                        "explanation": "O AppFlow tem conector nativo de Salesforce, dispara agendado e grava no S3 com mapeamento de campos, tudo sem código. O DMS não tem endpoint de SaaS; o Firehose não lê sistemas SaaS; Lambda chamando API é código pra manter.",
                        "options": [
                            {
                                "text": "Amazon AppFlow com fluxo agendado",
                                "isCorrect": true
                            },
                            {
                                "text": "DMS com endpoint do Salesforce e CDC",
                                "isCorrect": false
                            },
                            {
                                "text": "Data Firehose com buffer de doze horas",
                                "isCorrect": false
                            },
                            {
                                "text": "Um conector Lambda chamando a API do CRM",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Um delivery stream com destino S3 tem buffer de 5 MiB e 300 segundos. De madrugada o volume cai e os registros chegam esparsos. O que acontece com eles?",
                        "difficulty": "medio",
                        "explanation": "A entrega dispara no primeiro dos dois limites; com pouco volume, o intervalo de 300 segundos completa antes do tamanho e o objeto sai pela hora. Esperar os 5 MiB seria ignorar metade da configuração; nada é descartado nem preenchido com nulos.",
                        "options": [
                            {
                                "text": "Saem ao completar 300 segundos",
                                "isCorrect": true
                            },
                            {
                                "text": "Ficam retidos até somar 5 MiB de dados",
                                "isCorrect": false
                            },
                            {
                                "text": "São descartados e reenviados pelo produtor",
                                "isCorrect": false
                            },
                            {
                                "text": "Formam objetos de 5 MiB preenchidos com nulos",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Antes de gravar no S3, cada registro precisa do campo email mascarado. Qual recurso do Firehose altera registros no caminho?",
                        "difficulty": "medio",
                        "explanation": "A data transformation do Firehose invoca uma Lambda por registro, e o retorno é o que segue pro destino: mascarar email é o caso típico. A conversão pra Parquet muda formato, não conteúdo; Glue Data Quality avalia depois da entrega; COPY é comando do Redshift.",
                        "options": [
                            {
                                "text": "Uma função Lambda no delivery stream",
                                "isCorrect": true
                            },
                            {
                                "text": "A conversão de formato para Parquet",
                                "isCorrect": false
                            },
                            {
                                "text": "Uma regra do Glue Data Quality avaliada na tabela",
                                "isCorrect": false
                            },
                            {
                                "text": "O comando COPY com mascaramento no destino",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "O Athena consulta os dados entregues pelo Firehose filtrando sempre por data e hora, e está lento porque tudo cai num prefixo único. O que configurar no delivery stream?",
                        "difficulty": "dificil",
                        "explanation": "O prefixo dinâmico extrai a hora do evento e monta ano, mes, dia e hora na chegada: o dado aterrissa particionado e o filtro do Athena lê só a partição. Aumentar o buffer melhora tamanho de arquivo, não seleção; job posterior é retrabalho; stream por dia é operação manual sem fim.",
                        "options": [
                            {
                                "text": "Prefixo dinâmico com a data extraída do registro",
                                "isCorrect": true
                            },
                            {
                                "text": "Aumentar o buffer size para o máximo possível",
                                "isCorrect": false
                            },
                            {
                                "text": "Agendar um job do Glue que reorganiza por data",
                                "isCorrect": false
                            },
                            {
                                "text": "Criar um delivery stream por dia com prefixo fixo",
                                "isCorrect": false
                            }
                        ]
                    }
                ]
            },
            {
                "titulo": "Amazon MSK",
                "blocks": [
                    {
                        "type": "text",
                        "value": "# Amazon MSK\n\nQuando o pipeline já fala Kafka, com produtores em Avro, consumers com offsets próprios e conectores de ecossistema, trocar de tecnologia custa mais do que administrar brokers. O **Amazon MSK** é o Kafka gerenciado da AWS: ele assume a operação e preserva o contrato. Esta aula cobre o modelo Kafka que a prova cobra e a decisão MSK contra Kinesis."
                    },
                    {
                        "type": "quote",
                        "value": "Kafka na prova se resolve em três conceitos: **ordem por partição**, **grupo de consumidores dividindo as partições** e **offset como posição livre de leitura**. O MSK vence quando o enunciado fala em **ecossistema Kafka, contratos de schema e releitura com controle de posição**."
                    },
                    {
                        "type": "text",
                        "value": "## 1. Kafka gerenciado na AWS\n\nO MSK roda um cluster Apache Kafka com brokers espalhados em multi-AZ e a infraestrutura por conta da AWS. No modo **provisionado**, você escolhe tipo e número de brokers e o tamanho do volume; no **MSK Serverless**, os brokers escalam sozinhos e você paga pelo uso.\n\nProtocolo e APIs seguem Apache Kafka: produtor e consumidor existentes continuam funcionando sem reescrita, com a mesma compatibilidade de cliente que o time já usa."
                    },
                    {
                        "type": "text",
                        "value": "## 2. Tópicos, partições e offsets\n\nO dado vive em **tópicos**, divididos em **partições** distribuídas pelos brokers. O produtor escolhe a partição, direta ou pelo hash da **chave** do registro; dentro da partição, cada registro recebe um **offset** monotônico.\n\nA ordem é garantida dentro da partição, nunca entre partições. Cada partição tem réplicas em outros brokers, com um líder eleito servindo leitura e escrita, o que sustenta a tolerância a falha de broker."
                    },
                    {
                        "type": "table",
                        "value": "[[\"Conceito Kafka\",\"O que é\",\"Equivalente no Kinesis\"],[\"Tópico\",\"fluxo nomeado de eventos\",\"stream\"],[\"Partição\",\"unidade de ordem e de escala\",\"shard\"],[\"Offset\",\"posição do registro na partição\",\"sequence number\"],[\"Chave do registro\",\"roteia pra partição por hash\",\"chave de partição\"],[\"Grupo de consumidores\",\"conjunto que divide as partições\",\"aplicação com KCL\"]]"
                    },
                    {
                        "type": "text",
                        "value": "## 3. Grupos de consumidores\n\nUm **consumer group** reparte as partições do tópico entre os consumidores que o compõem: cada partição é lida por **exatamente um** consumidor do grupo. O paralelismo máximo de um grupo é o número de partições; consumidores além disso ficam ociosos.\n\nSe um consumidor cai, o grupo rebalanceia as partições pros restantes. E grupos diferentes são independentes: cada um mantém seus offsets e lê o tópico inteiro do seu jeito, o que permite times distintos consumindo a mesma esteira."
                    },
                    {
                        "type": "text",
                        "value": "## 4. Retenção e releitura\n\nAs mensagens não são apagadas quando lidas: ficam retidas por **tempo** ou por **bytes** por partição, conforme a configuração do tópico. O consumidor controla o offset e pode **reposicioná-lo**: voltar ao início, pular um trecho, reler tudo que ainda está retido.\n\nEsse controle fino de posição é o que habilita replay e reprocessamento baratos, requisito recorrente nas questões de escolha entre plataformas de streaming."
                    },
                    {
                        "type": "quote",
                        "value": "Se o enunciado diz \"consumir múltiplas vezes, reler do início, manter contrato com apps Kafka existentes\", a resposta é **MSK**. Se diz \"sem operar nada, com integração nativa AWS\", é Kinesis."
                    },
                    {
                        "type": "text",
                        "value": "## 5. MSK x Kinesis Data Streams\n\nO Kinesis Data Streams vence em simplicidade e integração AWS: nada de brokers, KCL pro consumo resiliente, Lambda e Firehose do lado da entrega. O MSK vence quando o **contrato é Kafka**: produtores e consumidores existentes, schema registry, conectores e a necessidade de reler dados com controle de offset.\n\nNenhum dos dois é melhor em abstrato; o enunciado decide. A tabela resume os gatilhos que a prova usa:"
                    },
                    {
                        "type": "table",
                        "value": "[[\"Requisito do cenário\",\"Faz a vez\",\"Motivo\"],[\"Apps e contratos Kafka existentes\",\"Amazon MSK\",\"compatibilidade de protocolo e ecossistema\"],[\"Releitura com offset controlado\",\"Amazon MSK\",\"consumidor posiciona à vontade na retenção\"],[\"Operação mínima, sem brokers\",\"Kinesis Data Streams\",\"sem cluster pra dimensionar\"],[\"Entrega simples a S3 ou OpenSearch\",\"Amazon Data Firehose\",\"delivery stream sem consumidor\"],[\"CDC de banco virando stream\",\"AWS DMS\",\"tarefa com destino no MSK\"]]"
                    },
                    {
                        "type": "text",
                        "value": "## 6. MSK Serverless e MSK Connect\n\nNo MSK Serverless, a AWS dimensiona os brokers conforme o tráfego e você paga pelo cluster ativo e pelos dados produzidos e consumidos: porta de entrada sem projeto de capacidade. O **MSK Connect** roda **conectores Kafka**, como sinks pra S3 e origens de bancos, sem cluster de Connect seu pra operar.\n\nE o **DMS** grava CDC direto em tópicos do MSK: migração e streaming se encontram aqui, ligando o banco transacional à esteira de eventos."
                    },
                    {
                        "type": "code",
                        "value": "```bash\n# Cluster provisionado com três brokers em multi-AZ\naws kafka create-cluster \\\n  --cluster-name pedidos \\\n  --kafka-version \"3.7.x\" \\\n  --number-of-broker-nodes 3 \\\n  --broker-node-group-info '{\"InstanceType\":\"kafka.m5.large\",\"ClientSubnets\":[\"subnet-a\",\"subnet-b\",\"subnet-c\"]}'\n\n# Do cliente Kafka dentro da VPC, criando o tópico com 12 partições\nkafka-topics.sh --bootstrap-server \\\n  b-1.pedidos.abcd1234.kafka.sa-east-1.amazonaws.com:9098 \\\n  --create --topic pedidos --partitions 12 --replication-factor 3\n```"
                    },
                    {
                        "type": "text",
                        "value": "## 7. Resumo da aula\n\n- Tópico particionado, chave roteando, offset marcando posição; ordem por partição.\n- Grupo de consumidores divide as partições; o paralelismo máximo é o número delas.\n- Retenção por tempo ou tamanho, com offset livre: replay é nativo.\n- MSK quando o contrato é Kafka; Kinesis quando importa integração AWS sem brokers."
                    }
                ],
                "questions": [
                    {
                        "statement": "Dentro de um tópico Kafka, em qual escopo a ordem das mensagens é garantida?",
                        "difficulty": "facil",
                        "explanation": "A ordem vale dentro da partição, onde os offsets crescem monotonicamente. Entre partições não existe ordem global; a chave só decide a partição; o líder serve a partição, não cria ordem entre elas.",
                        "options": [
                            {
                                "text": "Dentro de uma mesma partição",
                                "isCorrect": true
                            },
                            {
                                "text": "Entre todas as partições do tópico",
                                "isCorrect": false
                            },
                            {
                                "text": "Por chave, lida por qualquer consumidor",
                                "isCorrect": false
                            },
                            {
                                "text": "No broker que lidera a réplica",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "O time mantém produtores e consumidores Kafka com schema registry e quer o mesmo ecossistema na AWS sem administrar ZooKeeper nem brokers. Qual serviço?",
                        "difficulty": "facil",
                        "explanation": "O MSK roda Apache Kafka gerenciado, mantendo protocolo, schema registry e apps existentes sem operar brokers nem ZooKeeper. O Kinesis fala API própria e exigiria reescrita; EMR com Kafka na mão é operação; migrar produtores pro KPL troca o problema de lado.",
                        "options": [
                            {
                                "text": "Amazon MSK, provisionado ou serverless",
                                "isCorrect": true
                            },
                            {
                                "text": "Kinesis Data Streams com o KCL no consumidor",
                                "isCorrect": false
                            },
                            {
                                "text": "Um cluster EMR com Kafka instalado manualmente",
                                "isCorrect": false
                            },
                            {
                                "text": "Kinesis on-demand com produtores migrados pro KPL",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Um grupo de consumidores com 6 instâncias lê um tópico de 4 partições. Qual é o efeito?",
                        "difficulty": "medio",
                        "explanation": "No grupo, cada partição tem um consumidor dono: 4 partições ocupam 4 instâncias e as outras 2 ficam paradas. Partição não é fatiada entre consumidores, não se dobra sozinha e o grupo continua sendo um só.",
                        "options": [
                            {
                                "text": "Só 4 instâncias leem; 2 ficam ociosas",
                                "isCorrect": true
                            },
                            {
                                "text": "Cada partição é lida pelas 6 por rodadas",
                                "isCorrect": false
                            },
                            {
                                "text": "O Kafka divide cada partição em duas novas",
                                "isCorrect": false
                            },
                            {
                                "text": "O grupo se divide em dois grupos distintos",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Depois de um bug no consumidor, o time precisa reler o tópico desde o início do mês, com os dados ainda retidos. O que permite essa releitura?",
                        "difficulty": "medio",
                        "explanation": "Como os dados ficam retidos e o offset pertence ao consumidor, basta reposicionar o offset do grupo e reler a faixa desejada. Reenviar pelo produtor duplicaria tudo no tópico; não existe snapshot de broker no S3; enhanced fan-out é conceito do Kinesis, não do Kafka.",
                        "options": [
                            {
                                "text": "Reposicionar o offset do grupo no tópico",
                                "isCorrect": true
                            },
                            {
                                "text": "O produtor reenviar todos os eventos do mês",
                                "isCorrect": false
                            },
                            {
                                "text": "Restaurar um snapshot antigo do broker no S3",
                                "isCorrect": false
                            },
                            {
                                "text": "Criar um consumidor com enhanced fan-out",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Um Kinesis Data Stream atende três consumidores internos. Um novo parceiro exige consumir pelo protocolo Kafka, com offsets próprios, e reler dados retidos por até 90 dias. O que fazer?",
                        "difficulty": "dificil",
                        "explanation": "O Kinesis não fala protocolo Kafka: pra atender o parceiro com offsets e ecossistema, provisiona-se um MSK e publica-se o mesmo evento nos dois lados. Aumentar a retenção resolve a janela, não o protocolo; e o Firehose lê do MSK como fonte, não entrega nele como destino.",
                        "options": [
                            {
                                "text": "Subir um MSK e produzir os eventos também lá",
                                "isCorrect": true
                            },
                            {
                                "text": "Habilitar o protocolo Kafka no endpoint do stream",
                                "isCorrect": false
                            },
                            {
                                "text": "Aumentar a retenção do Kinesis para 90 dias",
                                "isCorrect": false
                            },
                            {
                                "text": "Usar o Data Firehose com destino no cluster MSK",
                                "isCorrect": false
                            }
                        ]
                    }
                ]
            }
        ]
    },
    {
        "titulo": "Módulo 3 - Transformação e orquestração",
        "aulas": [
            {
                "titulo": "AWS Glue: catálogo, crawlers e jobs",
                "blocks": [
                    {
                        "type": "text",
                        "value": "# AWS Glue: catálogo, crawlers e jobs\n\nO Glue é o centro de gravidade do ETL serverless na AWS e o serviço mais cobrado desta prova. Ele reúne em um só lugar três peças: um catálogo que descreve seus dados, crawlers que descobrem a estrutura e jobs que transformam com Spark. Esta aula monta o trio e as pegadinhas que o exame costuma colocar em cada peça."
                    },
                    {
                        "type": "quote",
                        "value": "A prova cobra o Glue em três verbos: **descobrir** (crawler inferindo schema pro catálogo), **transformar** (jobs Spark cobrados por DPU-hora) e **não repetir** (job bookmarks processando só o que é novo). Toda questão de custo crescente em job Glue começa investigando o bookmark."
                    },
                    {
                        "type": "text",
                        "value": "## 1. Três peças, um serviço\n\n- **AWS Glue Data Catalog**: o repositório central de metadados: bancos, tabelas, colunas, tipos e partições do seu lake.\n- **Crawlers**: processos que leem os dados, inferem o schema e criam ou atualizam as tabelas no catálogo.\n- **Jobs**: programas de ETL que leem da origem, transformam com Apache Spark e escrevem no destino.\n\nTudo é serverless: você não provisiona cluster nem mantém serviço no ar. O Glue sobe a infraestrutura na hora da execução, cobra pelo tempo de uso e desmonta tudo no fim. Essa é a diferença operacional central contra o EMR, que a aula 3 detalha."
                    },
                    {
                        "type": "text",
                        "value": "## 2. O Data Catalog: onde o lake ganha índice\n\nO catálogo é organizado em **databases** que contêm **tables**, que por sua vez têm **columns**, **partitions** e a localização física no S3. Ele é **um por conta e por região**, e é consultado por Athena, EMR, Redshift Spectrum e pelos próprios jobs do Glue.\n\nDuas consequências práticas:\n\n- Sem tabela no catálogo, o Athena não enxerga o dado: consulta SQL pressupõe tabela catalogada.\n- O catálogo descreve, não armazena: os dados seguem no S3; o catálogo guarda o mapa.\n\nPermissões finas sobre esse catálogo são papel do **AWS Lake Formation**, tema do módulo 6. A prova costuma tratar o par como governança: Glue registra, Lake Formation autoriza."
                    },
                    {
                        "type": "text",
                        "value": "## 3. Crawlers: inferindo schema\n\nUm **crawler** recebe um caminho (um bucket S3 ou prefixo, uma tabela via JDBC, uma tabela DynamoDB) e um **classificador**. Os classificadores embutidos reconhecem CSV, JSON, Parquet, ORC, Avro e outros; se o seu formato for esquisito, você escreve um classificador próprio com **grok**.\n\nA execução segue sempre o mesmo roteiro:\n\n1. Lista os arquivos no caminho e escolhe um para inspecionar.\n2. Infere os tipos das colunas (string, int, timestamp...).\n3. Cria ou atualiza a tabela no catálogo, incluindo as partições que descobrir nas pastas no padrão `chave=valor`.\n4. Devolve uma **classificação** (o formato detectado) que fica marcada na tabela.\n\nDuas configurações decidem comportamento em questões de prova: a **política de mudança de schema**, que define se execuções seguintes atualizam a definição da tabela quando o dado muda, e o **table level**, que controla a profundidade de pastas considerada ao montar a tabela em estruturas aninhadas."
                    },
                    {
                        "type": "table",
                        "value": "[[\"Componente\",\"Papel\",\"Como a prova cobra\"],[\"Data Catalog\",\"índice central de tabelas e partições\",\"o Athena consulta por tabelas catalogadas\"],[\"Crawler\",\"infere schema e alimenta o catálogo\",\"coluna nova que não aparece na tabela\"],[\"Job\",\"ETL Spark que transforma os dados\",\"reprocesso total e custo crescente\"],[\"Trigger\",\"dispara jobs e crawlers\",\"rodar B quando A for bem-sucedido\"],[\"Bookmark\",\"memória do que já foi processado\",\"job que lê tudo de novo a cada noite\"]]"
                    },
                    {
                        "type": "text",
                        "value": "## 4. Jobs: ETL com Spark em PySpark\n\nO job do Glue é um programa **PySpark** (há também o modo Python shell pra scripts leves). A estrutura clássica lê com `GlueContext`, transforma e grava no destino:\n\n- **DynamicFrame**: extensão do Glue sobre o DataFrame Spark, com `resolveChoice` pra tratar campos ambíguos e escolha de tipos.\n- **DataFrame Spark**: quando a lógica é SQL ou você quer a API pura do Spark.\n\nO **Glue Studio** é a interface visual pra criar, editar e monitorar jobs, com grafo de etapas e editor de código. A ferramenta visual antiga de preparação de dados, o DataBrew, está sendo incorporada ao Glue Studio nessa consolidação. Em versões, prefira as linhas **4.x e 5.x**, as atuais; versões antigas como a 2.0 já saíram de suporte e nunca são a resposta certa em questão de versão."
                    },
                    {
                        "type": "code",
                        "value": "```python\nimport sys\nfrom awsglue.transforms import *\nfrom awsglue.utils import getResolvedOptions\nfrom pyspark.context import SparkContext\nfrom awsglue.context import GlueContext\nfrom awsglue.job import Job\n\nargs = getResolvedOptions(sys.argv, [\"JOB_NAME\"])\nsc = SparkContext()\nglueContext = GlueContext(sc)\njob = Job(glueContext)\njob.init(args[\"JOB_NAME\"], args)\n\n# Lê a bronze pelo catálogo e grava a prata particionada\ndyf = glueContext.create_dynamic_frame.from_catalog(\n    database=\"meu_lake\", table_name=\"pedidos_bronze\"\n)\nlimpo = dyf.resolveChoice(specs=[(\"valor\", \"cast:double\")]).drop_fields(\n    [\"_corrupt_record\"]\n)\n\nglueContext.write_dynamic_frame.from_options(\n    frame=limpo,\n    connection_type=\"s3\",\n    connection_options={\n        \"path\": \"s3://meu-lake/prata/pedidos/\",\n        \"partitionKeys\": [\"ano\", \"mes\"],\n    },\n    format=\"parquet\",\n)\njob.commit()  # persiste o bookmark do que foi processado\n```"
                    },
                    {
                        "type": "text",
                        "value": "## 5. Job bookmarks: processar só o novo\n\nO **job bookmark** guarda o estado da última execução: quais arquivos do S3 já foram processados (por tempo de modificação) ou qual coluna de marcação já foi lida em origens JDBC. Na execução seguinte, o job continua de onde parou em vez de recomeçar.\n\nSem bookmark, toda execução lê **tudo de novo**. O sintoma clássico de prova: job noturno cuja duração e custo crescem a cada dia porque reprocessa o histórico inteiro todas as noites. A correção é habilitar o bookmark no job (ou passar `--job-bookmark-option job-bookmark-enable` ao iniciar) e, quando o reprocessamento for desejado de propósito, usar o `reset-job-bookmark` de forma deliberada, por janela.\n\nCuidado com a direção contrária: se você corrigiu uma transformação e quer reconstruir o histórico, apenas reexecutar o job não volta no tempo. É preciso resetar o bookmark da janela que será reconstruída."
                    },
                    {
                        "type": "quote",
                        "value": "Pegadinha recorrente: \"o job ficou mais lento e mais caro a cada dia\". Antes de olhar DPUs e particionamento, verifique o **bookmark**: sem ele, o volume processado cresce junto com o acumulado do bucket."
                    },
                    {
                        "type": "text",
                        "value": "## 6. Triggers: o que dispara o quê\n\nJobs e crawlers não vivem soltos: os **triggers** do Glue conectam as execuções em três sabores:\n\n- **On demand**: execução manual ou via API, sem agendamento.\n- **Schedule (cron)**: dispara em horário fixo, ideal pra cargas noturnas.\n- **Conditional**: observa eventos de outros jobs e crawlers e dispara quando a condição, como `job A succeeded` junto com `crawler C succeeded`, é satisfeita.\n\nO trigger condicional é a resposta nativa do Glue pra \"rode a transformação só depois da ingestão terminar com sucesso\", sem cron estimando horário nem orquestrador externo."
                    },
                    {
                        "type": "text",
                        "value": "## 7. Capacidade e cobrança: DPUs\n\nA unidade de capacidade do Glue é a **DPU** (Data Processing Unit), medida relativa de processamento que corresponde a 4 vCPUs e 16 GB de memória. A cobrança dos jobs e crawlers é por **DPU-hora**, proporcional ao tempo de execução, com fração por segundo nas versões atuais. O que move o número de DPUs:\n\n- **Worker types**: `G.1X` tem 1 DPU por worker e serve a maioria dos jobs; `G.2X` dobra vCPU e memória pra cargas pesadas; Python shell usa fração de DPU.\n- **Número de workers**: mais workers, mais paralelismo e mais DPUs na fatura.\n- **Auto scaling**: o Glue ajusta a quantidade de workers durante a execução entre um mínimo e um máximo configurados.\n\nQuestões de custo pedem o raciocínio completo: um job com muitos workers roda rápido e custa caro; um job sem bookmark custa caro mesmo bem parametrizado."
                    },
                    {
                        "type": "code",
                        "value": "```bash\n# Cria um crawler para o prefixo bronze e executa\naws glue create-crawler \\\\\n  --name pedidos-crawler \\\\\n  --role arn:aws:iam::111122223333:role/GlueCrawlerRole \\\\\n  --database-name meu_lake \\\\\n  --targets 'S3Targets=[{Path=s3://meu-lake/bronze/pedidos/}]'\n\naws glue start-crawler --name pedidos-crawler\n\n# Executa o job de ETL com bookmark habilitado\naws glue start-job-run --job-name pedidos-etl \\\\\n  --arguments '{\"--job-bookmark-option\":\"job-bookmark-enable\"}'\n```"
                    },
                    {
                        "type": "text",
                        "value": "## 8. Resumo da aula\n\n- O catálogo descreve o lake; crawlers inferem schema e mantêm tabelas e partições em dia.\n- Jobs são PySpark com DynamicFrames, escritos à mão ou no Glue Studio; versões atuais são as linhas 4.x e 5.x.\n- Bookmark evita reprocesso: job que lê tudo de novo toda noite é questão clássica.\n- Triggers conectam execuções: on demand, cron e condicional.\n- Cobrança por DPU-hora: worker type, contagem de workers e auto scaling formam o trio de custo."
                    }
                ],
                "questions": [
                    {
                        "statement": "Arquivos CSV chegam diariamente a um prefixo do S3 e o time quer a estrutura descoberta e a tabela criada no Data Catalog sem schema escrito à mão. Qual componente do Glue entrega isso?",
                        "difficulty": "facil",
                        "explanation": "O crawler lê os arquivos do caminho, infere os tipos com classificadores embutidos e cria ou atualiza a tabela no catálogo, exatamente o pedido. Bookmark é memória de processamento do job; trigger dispara execuções; ruleset avalia qualidade, não descobre schema.",
                        "options": [
                            {
                                "text": "O crawler com classificador embutido",
                                "isCorrect": true
                            },
                            {
                                "text": "O bookmark do job de ETL",
                                "isCorrect": false
                            },
                            {
                                "text": "O trigger condicional de execuções",
                                "isCorrect": false
                            },
                            {
                                "text": "O ruleset do Glue Data Quality",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Como a AWS cobra um job de ETL Spark executado no AWS Glue?",
                        "difficulty": "facil",
                        "explanation": "O Glue cobra por DPU-hora, proporcional ao tempo de execução, já que a infraestrutura só existe durante a execução. Não há cobrança por volume movido, nem por consulta ao catálogo, nem instância dedicada ociosa.",
                        "options": [
                            {
                                "text": "Por DPU-hora, conforme capacidade e tempo de execução",
                                "isCorrect": true
                            },
                            {
                                "text": "Por gigabyte lido e gravado pelo job durante a execução",
                                "isCorrect": false
                            },
                            {
                                "text": "Por query executada contra as tabelas do Data Catalog",
                                "isCorrect": false
                            },
                            {
                                "text": "Por hora de instância EC2 dedicada, mesmo com job parado",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Um job do Glue roda toda noite sobre um prefixo do S3 que acumula arquivos novos. A duração e o custo da execução crescem a cada dia, e a investigação mostra que ele lê todos os arquivos do prefixo, antigos e novos. Qual mudança resolve a causa raiz?",
                        "difficulty": "medio",
                        "explanation": "O sintoma é o reprocesso total clássico: sem bookmark, toda execução relê todos os arquivos e o custo cresce com o acumulado do bucket. Habilitar o bookmark faz a execução continuar da última marca. Mais DPUs, G.2X ou particionar a saída mudam performance e leiaute, não a causa.",
                        "options": [
                            {
                                "text": "Habilitar o job bookmark no job de ETL",
                                "isCorrect": true
                            },
                            {
                                "text": "Aumentar o número de workers e DPUs do job",
                                "isCorrect": false
                            },
                            {
                                "text": "Trocar o worker type de G.1X por G.2X no job",
                                "isCorrect": false
                            },
                            {
                                "text": "Particionar a saída por ano e mês no destino",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Em um pipeline Glue, o job de transformação só deve rodar depois que o crawler atualizar as partições com sucesso. A equipe não quer estimar horários em cron nem manter código de orquestração externo. Qual recurso nativo do Glue atende?",
                        "difficulty": "medio",
                        "explanation": "O trigger condicional observa os eventos de outros recursos do Glue e dispara quando a condição é satisfeita, no caso o crawler bem-sucedido, sem cron e sem código externo. Trigger agendado estima horário; EventBridge com horário fixo repete a estimativa; bookmark é memória de dados, não orquestração.",
                        "options": [
                            {
                                "text": "Um trigger condicional que observa o crawler",
                                "isCorrect": true
                            },
                            {
                                "text": "Um trigger agendado com horário após o crawler",
                                "isCorrect": false
                            },
                            {
                                "text": "Um job bookmark compartilhado entre job e crawler",
                                "isCorrect": false
                            },
                            {
                                "text": "Uma regra de EventBridge com horário fixo diário",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Um crawler roda com sucesso sobre arquivos Parquet que ganharam uma coluna nova (`telefone`) na última entrega, mas a tabela no Data Catalog continua sem a coluna depois da execução. Qual a explicação e a correção mais prováveis?",
                        "difficulty": "dificil",
                        "explanation": "A causa provável é a política de atualização de schema do crawler configurada pra não atualizar a definição da tabela em execuções seguintes; a correção é permitir a atualização. DPUs não afetam descoberta de colunas; Parquet expõe schema sem classificador próprio; MSCK registra partições, não colunas.",
                        "options": [
                            {
                                "text": "A política de schema do crawler não está atualizando a tabela em execuções seguintes",
                                "isCorrect": true
                            },
                            {
                                "text": "O crawler precisa de mais DPUs para inspecionar colunas novas dos arquivos Parquet",
                                "isCorrect": false
                            },
                            {
                                "text": "A coluna nova exige um classificador grok próprio, pois Parquet não expõe schema",
                                "isCorrect": false
                            },
                            {
                                "text": "Falta rodar MSCK REPAIR TABLE, que adiciona colunas novas à tabela catalogada",
                                "isCorrect": false
                            }
                        ]
                    }
                ]
            },
            {
                "titulo": "Glue Data Quality e regras de qualidade",
                "blocks": [
                    {
                        "type": "text",
                        "value": "# Glue Data Quality e regras de qualidade\n\nTransformar sem validar é entregar números errados com confiança. O Glue Data Quality embute a verificação no pipeline: você declara regras sobre as colunas, o Glue avalia os dados contra elas e publica o resultado no CloudWatch. A prova cobra o nome das regras, onde a avaliação roda e o que acontece quando ela falha."
                    },
                    {
                        "type": "quote",
                        "value": "Decore a tríade: **ruleset** (o conjunto de regras em DQDL), **avaliação** (sob demanda ou dentro do job ETL) e **resultado** (métricas no CloudWatch). A opção de interromper o job quando uma regra falha é o mecanismo de gate mais cobrado."
                    },
                    {
                        "type": "text",
                        "value": "## 1. Qualidade como etapa do pipeline\n\nA regra arquitetural das camadas volta aqui: a bronze recebe tudo, a prata só deveria conter dado dentro do contrato. Entre as duas, um **gate de qualidade** decide se o lote segue, é rejeitado ou vai pra quarentena.\n\nImplementar esse gate com código próprio, um job que conta nulos e duplicatas à mão, é trabalho repetitivo e cheio de buraco. O Glue Data Quality padroniza: regras declarativas, avaliação automática e resultado observável. Por baixo, a engine é o **Deequ**, biblioteca open source da AWS pra qualidade de dados em Spark."
                    },
                    {
                        "type": "text",
                        "value": "## 2. Rulesets em DQDL\n\nUm **ruleset** é a lista de regras escrita em **DQDL** (Data Quality Definition Language). Cada regra tem um **tipo**, um alvo (a coluna ou a tabela) e um **limiar** numérico que define a aprovação:\n\n- **Completeness**: proporção de valores não nulos na coluna.\n- **Uniqueness**: proporção de valores distintos.\n- **ColumnLength**: tamanho do valor em caracteres.\n- **RowCount**: quantidade de linhas do lote.\n- **DataValidation**: expressão arbitrária sobre os dados.\n- **ColumnCorrelation**: correlação entre duas colunas.\n\nO Glue também **recomenda** um ruleset inicial: aponte pra tabela, peça a recomendação e o serviço propõe regras com limiares derivados de uma amostra dos dados; você revisa e refina antes de adotar."
                    },
                    {
                        "type": "code",
                        "value": "```json\n{\n  \"Name\": \"pedidos_prata_ruleset\",\n  \"Ruleset\": \"Rules = [\n      Completeness \\\"order_id\\\" = 1.0,\n      Completeness \\\"customer_email\\\" >= 0.95,\n      Uniqueness \\\"order_id\\\" >= 0.99,\n      ColumnLength \\\"customer_email\\\" <= 120,\n      RowCount between 1000 and 10000000\n  ]\",\n  \"TargetTable\": { \"DatabaseName\": \"meu_lake\", \"TableName\": \"pedidos_prata\" }\n}\n```"
                    },
                    {
                        "type": "table",
                        "value": "[[\"Regra\",\"O que mede\",\"Exemplo de uso\"],[\"Completeness\",\"proporção de valores preenchidos\",\"id de pedido sempre presente\"],[\"Uniqueness\",\"proporção de valores distintos\",\"detectar duplicidade de chaves\"],[\"RowCount\",\"quantidade de linhas do lote\",\"lote vazio ou explosão suspeita\"],[\"ColumnLength\",\"tamanho do valor em caracteres\",\"e-mail dentro do limite esperado\"],[\"DataValidation\",\"expressão arbitrária sobre os dados\",\"valor total nunca negativo\"]]"
                    },
                    {
                        "type": "text",
                        "value": "## 3. Onde a avaliação roda\n\nDuas formas, mesma engine:\n\n- **Sob demanda**: no console do Glue, você escolhe a tabela, cria ou recomenda o ruleset e manda avaliar. O Glue sobe uma execução de avaliação e entrega o resultado. Serve pra explorar e calibrar limiares.\n- **Dentro do job de ETL**: nas configurações do job, você habilita a avaliação de Data Quality e associa o ruleset. A avaliação passa a fazer parte da execução do pipeline, na hora certa, sem passo manual.\n\nNa avaliação dentro do job existe a opção de **interromper a execução quando uma regra falha**: o job para no lugar do gate em vez de gravar dado fora do contrato no destino. É essa combinação, avaliação no job com parada em falha, que fecha a questão de \"garantir que dado inválido não chegue na prata\"."
                    },
                    {
                        "type": "text",
                        "value": "## 4. Resultados no CloudWatch\n\nCada avaliação publica o resultado por regra como **métricas no CloudWatch**, além do histórico ficar consultável pela API e pelo console do Glue. Com métricas, o resto é CloudWatch padrão:\n\n- **Alarmes** quando uma regra específica cai abaixo do limiar.\n- **Dashboards** com a evolução da qualidade por tabela.\n- **Notificações** via SNS quando o gate reprova um lote.\n\nA avaliação mede e denuncia; ela não corrige dados nem decide sozinha o que fazer com o lote reprovado. A decisão de parar, reprocessar ou mandar pra quarentena é da sua arquitetura, com o alarme como gatilho."
                    },
                    {
                        "type": "quote",
                        "value": "Na prova, \"resultado de avaliação de Data Quality\" mora no **CloudWatch**. CloudTrail registra chamadas de API, não métricas de regra; Lake Formation cuida de permissão, não de qualidade."
                    },
                    {
                        "type": "text",
                        "value": "## 5. O fluxo prático de adoção\n\n1. Peça a recomendação de ruleset pra tabela da prata e revise as regras propostas.\n2. Ajuste os limiares com avaliações sob demanda até o ruído ficar aceitável.\n3. Habilite a avaliação no job que produz a tabela, com interrupção em falha.\n4. Crie alarme no CloudWatch pra regra crítica e defina o destino do lote rejeitado.\n\nRegra de bolso pra limiar: `Completeness \"order_id\" = 1.0` é contrato duro, chave nunca nula; tolerâncias menores servem pra campo de negócio onde nulo eventual é aceitável, como `customer_email >= 0.95`."
                    },
                    {
                        "type": "text",
                        "value": "## 6. Resumo da aula\n\n- Ruleset em DQDL declara regras com limiar: Completeness, Uniqueness, RowCount e companhia.\n- A avaliação roda sob demanda no console ou dentro do job ETL; no job, pode interromper a execução em falha.\n- Resultados viram métricas no CloudWatch, prontas pra alarme, dashboard e notificação.\n- A engine avalia e denuncia; a decisão de parar, quarentenar ou reprocessar é da arquitetura."
                    }
                ],
                "questions": [
                    {
                        "statement": "Qual tipo de regra do Glue Data Quality mede a proporção de valores não nulos de uma coluna?",
                        "difficulty": "facil",
                        "explanation": "Completeness mede a proporção de valores preenchidos da coluna, o limiar de nulos. Uniqueness mede valores distintos; RowCount conta linhas do lote; ColumnLength mede o tamanho do valor.",
                        "options": [
                            {
                                "text": "Completeness",
                                "isCorrect": true
                            },
                            {
                                "text": "Uniqueness",
                                "isCorrect": false
                            },
                            {
                                "text": "RowCount",
                                "isCorrect": false
                            },
                            {
                                "text": "ColumnLength",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Depois de uma avaliação de ruleset no Glue Data Quality, onde o time encontra as métricas de resultado por regra pra criar alarmes e dashboards?",
                        "difficulty": "facil",
                        "explanation": "Cada avaliação publica métricas por regra no CloudWatch, onde alarmes e dashboards se apoiam. CloudTrail registra chamadas de API; Lake Formation cuida de permissões do catálogo; workgroup do Athena é outro serviço.",
                        "options": [
                            {
                                "text": "Nas métricas do CloudWatch",
                                "isCorrect": true
                            },
                            {
                                "text": "Nos eventos do CloudTrail",
                                "isCorrect": false
                            },
                            {
                                "text": "Nas permissões do Lake Formation",
                                "isCorrect": false
                            },
                            {
                                "text": "Na cota do workgroup do Athena",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Um job do Glue produz a tabela da camada prata e o time quer garantir que lotes fora do contrato de qualidade nunca sejam gravados no destino: se qualquer regra falhar, o job deve parar ali. Como configurar?",
                        "difficulty": "medio",
                        "explanation": "A combinação pedida é a avaliação do ruleset habilitada dentro do job com interrupção em falha: a regra violada para a execução antes da gravação no destino. Avaliação sob demanda descobre o problema depois; alarme com script externo é reativo e frágil; avaliação diária deixa o lote passar.",
                        "options": [
                            {
                                "text": "Habilitar a avaliação do ruleset no job com interrupção em falha",
                                "isCorrect": true
                            },
                            {
                                "text": "Rodar a avaliação sob demanda no console após cada carga do job",
                                "isCorrect": false
                            },
                            {
                                "text": "Criar alarme no CloudWatch e um script que apaga o job em execução",
                                "isCorrect": false
                            },
                            {
                                "text": "Agendar a avaliação diária e comparar o resultado com o histórico",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Um ruleset do Glue Data Quality avaliado no job da prata contém:\n\n```\nRules = [\n  Completeness \"order_id\" = 1.0,\n  Uniqueness \"order_id\" >= 0.99,\n  RowCount > 0\n]\n```\n\nUm lote chega com 1 milhão de linhas, das quais 30 mil têm `order_id` repetido de outro pedido. O que a avaliação reporta nesse lote?",
                        "difficulty": "medio",
                        "explanation": "Com 30 mil ids duplicados em 1 milhão, a proporção de valores distintos fica em 0.97, abaixo do limiar 0.99, e a regra Uniqueness reprova o lote. Completeness segue em 1.0 porque os campos estão preenchidos, e RowCount também passa; duplicata não vira nulo.",
                        "options": [
                            {
                                "text": "Falha em Uniqueness, pois a proporção de distintos fica em 0.97, abaixo de 0.99",
                                "isCorrect": true
                            },
                            {
                                "text": "Passa em Uniqueness, pois RowCount maior que zero compensa as duplicatas existentes",
                                "isCorrect": false
                            },
                            {
                                "text": "Falha em Completeness, pois linhas duplicadas contam como valores nulos na coluna",
                                "isCorrect": false
                            },
                            {
                                "text": "Passa nas três regras, pois order_id repetido não afeta regra de limiar nenhum",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Dados de pedidos caem na bronze a cada hora. O contrato exige chave nunca nula, duplicidade abaixo de 1%, e lote reprovado não pode chegar à prata nem passar despercebido, com notificação imediata ao time. Qual desenho com Glue atende ao conjunto?",
                        "difficulty": "dificil",
                        "explanation": "O desenho que atende todas as restrições é a avaliação embutida no job com parada em falha, mais alarme e notificação sobre as métricas no CloudWatch. As alternativas dependem de ação manual, atribuem ao crawler papel que ele não tem, ou detectam o problema depois que o dado já chegou na prata.",
                        "options": [
                            {
                                "text": "Job de ETL com ruleset avaliado na execução, parada em falha e alarme com SNS",
                                "isCorrect": true
                            },
                            {
                                "text": "Avaliação sob demanda no console a cada hora por analista de plantão com registro",
                                "isCorrect": false
                            },
                            {
                                "text": "Crawler com trigger agendado e política de schema que rejeita arquivos duplicados",
                                "isCorrect": false
                            },
                            {
                                "text": "Query Athena diária sobre a prata contando nulos e duplicatas, enviada por e-mail",
                                "isCorrect": false
                            }
                        ]
                    }
                ]
            },
            {
                "titulo": "Amazon EMR e EMR Serverless",
                "blocks": [
                    {
                        "type": "text",
                        "value": "# Amazon EMR e EMR Serverless\n\nQuando o Glue começa a apertar, o EMR é o próximo degrau: clusters Spark, Hive e Hadoop completos sob seu controle. A prova compara os dois o tempo todo, e a comparação tem um eixo só: **quanto do ambiente você quer operar em troca de quanto controle**. O EMR Serverless entra como o meio termo que remove o cluster sem remover o Spark."
                    },
                    {
                        "type": "quote",
                        "value": "Questão clássica: time que quer **controle fino do Spark** (bibliotecas nativas, tuning, versão exata da engine) escolhe EMR; time que quer **ETL sem operação** escolhe Glue. O EMR Serverless aparece quando o trabalho é Spark puro e o incômodo é justamente o cluster."
                    },
                    {
                        "type": "text",
                        "value": "## 1. O cluster: master, core e task\n\nUm cluster EMR roda em instâncias EC2 divididas em três papéis:\n\n- **Master**: coordena o cluster e os frameworks; nó único e insubstituível em execução.\n- **Core**: processa e guarda dados no **HDFS**, o sistema de arquivos distribuído do Hadoop.\n- **Task**: só processa, sem armazenar nada; feito pra ser volátil.\n\nSobre esse conjunto rodam os frameworks escolhidos na criação: **Spark**, Hive, Presto, HBase e outros, na versão que você fixar na **release do EMR**. É esse acesso direto ao ecossistema Hadoop, incluindo bibliotecas nativas e configuração até do driver, que o Glue não oferece."
                    },
                    {
                        "type": "text",
                        "value": "## 2. Steps: a unidade de trabalho\n\nO trabalho chega ao cluster como **steps**: cada step é uma unidade de processamento (um `spark-submit`, um script Hive, um JAR) enviada por API, CLI ou console. Os steps formam uma fila executada em ordem; a **concorrência de steps** do cluster é configurável, permitindo rodar vários em paralelo no mesmo cluster em vez de criar um cluster por carga.\n\nDois perfis de cluster decoram os cenários:\n\n- **Transitório (auto-terminate)**: nasce pra uma carga e morre no fim dela. Evita pagar ociosidade.\n- **Long-running**: fica no ar atendendo cargas contínuas; combina com janelas curtas e steps frequentes."
                    },
                    {
                        "type": "table",
                        "value": "[[\"Aspecto\",\"AWS Glue\",\"Amazon EMR\",\"EMR Serverless\"],[\"O que você opera\",\"nada, só jobs e crawlers\",\"cluster EC2 completo\",\"aplicação sem nós visíveis\"],[\"Cobrança\",\"DPU-hora dos jobs\",\"instâncias EC2 mais taxa do cluster\",\"recursos dos workers em uso\"],[\"Tuning do ambiente\",\"limitado ao job\",\"total, incluindo Hadoop e libs\",\"capacidade da aplicação\"],[\"Quando brilha\",\"ETL padrão com catálogo\",\"controle fino e ecossistema Hadoop\",\"Spark pesado sem cluster\"]]"
                    },
                    {
                        "type": "text",
                        "value": "## 3. Custo: spot, reservas e Savings Plans\n\nO EMR cobra uma taxa sobre as instâncias EC2 que o compõem; o custo total é EC2 mais essa taxa. Três alavancas clássicas:\n\n- **Instâncias spot**: desconto grande sobre on-demand, com risco de interrupção. O encaixe natural são os **task nodes**, que não guardam dado; master e core em spot colocam o cluster inteiro em risco.\n- **On-demand**: previsibilidade pra master e core, que sustentam a coordenação e o HDFS.\n- **Savings Plans e Reserved Instances**: carga estável e contínua paga menos por compromisso, o argumento de custo do cluster long-running.\n\nEm questões de \"custo mínimo com interrupção tolerada\", a resposta recorrente é spot nos task nodes mantendo master e core on-demand."
                    },
                    {
                        "type": "text",
                        "value": "## 4. EMR Serverless: o Spark sem o cluster\n\nO **EMR Serverless** troca o cluster por uma **aplicação**: você cria a aplicação com limites de capacidade, submete jobs Spark ou Hive nela e o serviço provisiona os workers necessários.\n\n- **Capacidade pré-inicializada**: workers já mornos dentro da aplicação, reduzindo o tempo de partida dos jobs.\n- **Cobrança**: pelos recursos de vCPU, memória e armazenamento dos workers enquanto a aplicação executa trabalho.\n- **Sem nós pra gerenciar**: a infraestrutura é do serviço; você manda o job e define limites.\n\nO ponto de atenção: continua sendo ambiente Spark e Hive. Bibliotecas e JARs próprios seguem possíveis, mas o acesso de nível Hadoop do cluster provisionado, como configurar o ecossistema inteiro, não existe nessa modalidade."
                    },
                    {
                        "type": "code",
                        "value": "```bash\n# Cria a aplicação Spark e submete um job no EMR Serverless\naws emr-serverless create-application \\\\\n  --release-label emr-7.1.0 \\\\\n  --type SPARK \\\\\n  --name pedidos-spark-app\n\naws emr-serverless start-job-run \\\\\n  --application-id 00f01234567890abcdef01234 \\\\\n  --execution-role-arn arn:aws:iam::111122223333:role/EmrServerlessJobRole \\\\\n  --job-driver '{\n      \"sparkSubmit\": {\n        \"entryPoint\": \"s3://meu-lake/scripts/pedidos.py\",\n        \"sparkSubmitParameters\": \"--conf spark.executor.memory=8g\"\n      }\n    }'\n```"
                    },
                    {
                        "type": "text",
                        "value": "## 5. Quando EMR contra Glue\n\nO EMR ganha quando o cenário pede o que o Glue não deixa fazer:\n\n- **Controle fino do Spark**: versão da engine, configuração de driver e executors, recursos dedicados.\n- **Bibliotecas nativas e do ecossistema**: código nativo embutido, HBase, Hive com tuning próprio.\n- **Cluster persistente com estado**: HDFS reaquecido entre cargas, latência de partida baixa.\n- **Alavancas de custo por compromisso**: Savings Plans e spots aplicados a uma base estável de máquinas.\n\nO Glue ganha em operação: nada de escolher instância, aplicar patch ou decidir tamanho de cluster, com catálogo e bookmarks inclusos. Antes de responder EMR por \"ser mais potente\", confira se o enunciado pede algo que só o EMR entrega; potência não é argumento, os dois rodam Spark."
                    },
                    {
                        "type": "quote",
                        "value": "A prova raramente aceita \"EMR porque é mais barato\" sem qualificação: barato exige spot ou compromisso. Sem isso, o Glue tende a vencer por não cobrar ociosidade de cluster."
                    },
                    {
                        "type": "text",
                        "value": "## 6. Resumo da aula\n\n- Cluster EMR: master coordena, core processa e guarda o HDFS, task só processa e combina com spot.\n- Steps são a unidade de trabalho; a concorrência de steps permite paralelismo no mesmo cluster.\n- EMR Serverless troca o cluster por aplicação com capacidade pré-inicializada e cobrança pelos workers em uso.\n- EMR contra Glue se decide por controle fino, bibliotecas nativas e alavancas de custo com compromisso."
                    }
                ],
                "questions": [
                    {
                        "statement": "O que o Amazon EMR Serverless remove da operação em relação a um cluster EMR provisionado?",
                        "difficulty": "facil",
                        "explanation": "O EMR Serverless esconde a camada de nós: você cria aplicações e submete jobs, e o serviço provisiona e escala os workers. O código continua sendo seu Spark ou Hive, a cobrança e a release dos frameworks seguem existindo.",
                        "options": [
                            {
                                "text": "O gerenciamento de nós e cluster",
                                "isCorrect": true
                            },
                            {
                                "text": "A escrita de jobs em Spark ou Hive",
                                "isCorrect": false
                            },
                            {
                                "text": "A cobrança pelo processamento executado",
                                "isCorrect": false
                            },
                            {
                                "text": "A escolha da release dos frameworks",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Em um cluster EMR, qual uso clássico de instâncias spot alinha desconto com risco controlado?",
                        "difficulty": "facil",
                        "explanation": "Task nodes só processam e não guardam dado no HDFS, então a interrupção de um spot não corrompe armazenamento: é o encaixe natural do desconto. Master em spot arrisca o cluster e core em spot arrisca o HDFS.",
                        "options": [
                            {
                                "text": "Task nodes, que não armazenam dados",
                                "isCorrect": true
                            },
                            {
                                "text": "Master node, que coordena o cluster",
                                "isCorrect": false
                            },
                            {
                                "text": "Core nodes, que guardam o HDFS",
                                "isCorrect": false
                            },
                            {
                                "text": "Todos os nós, com desconto máximo",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Um time usa um cluster EMR long-running e reclama que as cargas ficam na fila: cada step espera o anterior terminar, embora haja capacidade ociosa no cluster. O que ajustar?",
                        "difficulty": "medio",
                        "explanation": "A fila descrita é o comportamento de steps executados em sequência; aumentar a concorrência de steps faz o cluster rodar vários em paralelo na capacidade existente. Um cluster por step desperdiça tempo de partida; bookmark não existe em steps; CTAS troca a engine de processamento.",
                        "options": [
                            {
                                "text": "Aumentar a concorrência de steps do cluster",
                                "isCorrect": true
                            },
                            {
                                "text": "Criar um cluster transitório novo para cada step",
                                "isCorrect": false
                            },
                            {
                                "text": "Habilitar job bookmarks nos steps do cluster",
                                "isCorrect": false
                            },
                            {
                                "text": "Substituir os steps por queries CTAS no Athena",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Um time precisa de controle fino do ambiente Spark: escolher a versão da engine, ajustar configuração de driver e executors, usar bibliotecas nativas do ecossistema Hadoop e manter capacidade com Savings Plans. Qual serviço atende a esse conjunto?",
                        "difficulty": "medio",
                        "explanation": "O conjunto pede o controle de ambiente que só o cluster EMR provisionado entrega: versão de engine, tuning fino, bibliotecas nativas do Hadoop e capacidade com compromisso de custo. Glue abstrai o ambiente; EMR Serverless permite configurar capacidade mas não o acesso de nível Hadoop; Lambda não é pra isso.",
                        "options": [
                            {
                                "text": "Amazon EMR com cluster provisionado",
                                "isCorrect": true
                            },
                            {
                                "text": "AWS Glue com jobs em PySpark",
                                "isCorrect": false
                            },
                            {
                                "text": "EMR Serverless com workers pré-inicializados",
                                "isCorrect": false
                            },
                            {
                                "text": "Lambda com camadas de bibliotecas Spark",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Cenário: jobs Spark empacotados em JARs pelo próprio time, executados várias vezes ao dia; o time não quer operar cluster, mas quer partida rápida com capacidade sempre morna e limites de custo por aplicação. Nenhuma biblioteca de nível Hadoop é necessária. Qual a escolha?",
                        "difficulty": "dificil",
                        "explanation": "JARs Spark frequentes com partida rápida e sem cluster apontam pro EMR Serverless com capacidade pré-inicializada e cobrança pelos workers em uso. Cluster long-running com spot no master adiciona risco; Glue cobre PySpark com catálogo mas não capacidade morna dedicada; cluster transitório paga partida a cada execução.",
                        "options": [
                            {
                                "text": "EMR Serverless com capacidade pré-inicializada na aplicação",
                                "isCorrect": true
                            },
                            {
                                "text": "Cluster EMR long-running com master em spot e Savings Plans",
                                "isCorrect": false
                            },
                            {
                                "text": "AWS Glue com jobs em PySpark e bookmark habilitado",
                                "isCorrect": false
                            },
                            {
                                "text": "Cluster EMR transitório criado a cada execução de job",
                                "isCorrect": false
                            }
                        ]
                    }
                ]
            },
            {
                "titulo": "Lambda, Step Functions e pipelines orientados a eventos",
                "blocks": [
                    {
                        "type": "text",
                        "value": "# Lambda, Step Functions e pipelines orientados a eventos\n\nTransformação não é só job agendado: dado novo no S3 pode disparar processamento na hora. Essa aula monta o estilo **event-driven** de pipeline, com Lambda como o executor leve e disparador, e Step Functions como o maestro de etapas com retry e ramificação. A prova cobra limites de um e estados do outro."
                    },
                    {
                        "type": "quote",
                        "value": "Guarde dois números e uma família: Lambda executa **até 15 minutos** com memória configurável; Step Functions orquestra com estados **Task, Choice, Map, Wait, Parallel** e trata erro com **Retry e Catch**. Transformação pesada em Lambda é distrator clássico."
                    },
                    {
                        "type": "text",
                        "value": "## 1. O dado chega e avisa\n\nO ponto de partida é a **notificação de evento do S3**: um objeto criado dispara `s3:ObjectCreated:*`, que pode ser entregue pra Lambda, SNS, SQS ou EventBridge. A partir do evento, há dois estilos de arquitetura:\n\n- **Coreografia**: cada serviço reage ao evento do anterior, sem maestro. Simples, mas o fluxo completo fica invisível.\n- **Orquestração**: um maestro conhece as etapas, decide a ordem e trata falhas. O Step Functions assume esse papel.\n\nA prova prefere orquestração quando o enunciado mostra dependência entre etapas, necessidade de retry ou ramificação; coreografia quando só há um consumidor leve do evento."
                    },
                    {
                        "type": "text",
                        "value": "## 2. Lambda no pipeline\n\nO Lambda é função sob demanda cobrada por execução e duração. No pipeline de dados, seus papéis naturais:\n\n- **Transformação leve**: normalizar um arquivo pequeno, validar header, converter encoding.\n- **Cola event-driven**: receber o evento do S3 e disparar o que pesa: um job do Glue, uma query no Athena, um step no EMR.\n- **Enriquecimento pontual**: chamar uma API e devolver o campo que falta.\n\nO limite que define a fronteira: **tempo máximo de execução de 15 minutos** e memória configurável. Arquivo que exige 40 minutos de processamento não é trabalho de Lambda, é trabalho de Glue. O padrão saudável que a prova valoriza: o evento chega no Lambda, o Lambda dispara o job certo e sai."
                    },
                    {
                        "type": "code",
                        "value": "```python\nimport json\nimport urllib.parse\nimport boto3\n\nglue = boto3.client(\"glue\")\n\ndef lambda_handler(event, context):\n    # Gatilho: notificação de objeto criado no S3\n    for record in event[\"Records\"]:\n        bucket = record[\"s3\"][\"bucket\"][\"name\"]\n        key = urllib.parse.unquote_plus(record[\"s3\"][\"object\"][\"key\"])\n\n        if key.startswith(\"bronze/pedidos/\"):\n            run = glue.start_job_run(\n                JobName=\"pedidos-etl\",\n                Arguments={\"--input_key\": key},\n            )\n            print(json.dumps({\n                \"job\": \"pedidos-etl\",\n                \"run_id\": run[\"JobRunId\"],\n                \"input\": f\"s3://{bucket}/{key}\",\n            }))\n    return {\"status\": \"job disparado\"}\n```"
                    },
                    {
                        "type": "text",
                        "value": "## 3. Step Functions: a máquina de estados\n\nO **Step Functions** executa uma **state machine** descrita em JSON (ASL, Amazon States Language). Cada estado tem um papel:\n\n- **Task**: executa uma ação, de chamar um Lambda a iniciar um job do Glue.\n- **Choice**: ramifica conforme condições sobre a saída do estado anterior.\n- **Map**: repete um bloco de estados pra cada item de uma lista, com paralelismo configurável.\n- **Wait**: pausa por tempo ou até um timestamp.\n- **Parallel**: executa ramos em paralelo.\n- **Succeed e Fail**: encerram o fluxo com sucesso ou falha explícita.\n\nO **Workflow Studio** monta essa máquina visualmente e gera o ASL, o caminho mais curto pra quem prefere desenhar o pipeline."
                    },
                    {
                        "type": "table",
                        "value": "[[\"Estado\",\"Papel\",\"Exemplo no pipeline\"],[\"Task\",\"executa uma ação ou serviço\",\"iniciar o job do Glue\"],[\"Choice\",\"ramifica por condição\",\"se arquivo pequeno, pular etapa\"],[\"Map\",\"repete por item com paralelismo\",\"processar cada partição da lista\"],[\"Wait\",\"pausa o fluxo\",\"aguardar a janela de carga\"],[\"Parallel\",\"executa ramos em paralelo\",\"gerar dois agregados ao mesmo tempo\"]]"
                    },
                    {
                        "type": "text",
                        "value": "## 4. Erros: Retry com backoff e Catch\n\nServiços falham em rajada: throttle, limite concorrente, nó cansado. O Step Functions trata isso de forma declarativa, dentro do próprio estado:\n\n- **Retry**: tenta de novo quando o erro casa com `ErrorEquals`. O espaçamento cresce exponencialmente: `IntervalSeconds` é a primeira espera, `BackoffRate` é o multiplicador de cada tentativa seguinte e `MaxAttempts` limita o total.\n- **Catch**: esgota as tentativas e encaminha pra um estado de fallback, de notificar a falha a registrar o lote em quarentena.\n\nCom `IntervalSeconds: 10`, `BackoffRate: 2.0` e `MaxAttempts: 4`, as esperas ficam 10, 20, 40 e 80 segundos. Esse cálculo aparece literalmente em prova."
                    },
                    {
                        "type": "code",
                        "value": "```json\n{\n  \"Comment\": \"Pipeline de pedidos com gate e retry\",\n  \"StartAt\": \"Rodar job Glue\",\n  \"States\": {\n    \"Rodar job Glue\": {\n      \"Type\": \"Task\",\n      \"Resource\": \"arn:aws:states:::glue:startJobRun.sync\",\n      \"Parameters\": {\n        \"JobName\": \"pedidos-etl\",\n        \"Arguments\": {\"--input_key.$\": \"$.key\"}\n      },\n      \"Retry\": [\n        {\n          \"ErrorEquals\": [\"States.TaskFailed\"],\n          \"IntervalSeconds\": 10,\n          \"BackoffRate\": 2.0,\n          \"MaxAttempts\": 3\n        }\n      ],\n      \"Catch\": [\n        {\n          \"ErrorEquals\": [\"States.ALL\"],\n          \"Next\": \"Notificar falha\",\n          \"ResultPath\": \"$.erro\"\n        }\n      ],\n      \"Next\": \"Checar qualidade\"\n    },\n    \"Checar qualidade\": {\n      \"Type\": \"Choice\",\n      \"Choices\": [\n        {\n          \"Variable\": \"$.score_qualidade\",\n          \"NumericGreaterThanEquals\": 0.95,\n          \"Next\": \"Publicar\"\n        }\n      ],\n      \"Default\": \"Notificar falha\"\n    },\n    \"Publicar\": {\"Type\": \"Succeed\"},\n    \"Notificar falha\": {\n      \"Type\": \"Task\",\n      \"Resource\": \"arn:aws:states:::sns:publish\",\n      \"Parameters\": {\n        \"TopicArn\": \"arn:aws:sns:sa-east-1:111122223333:pipeline-alertas\",\n        \"Message\": \"Falha no processamento do lote de pedidos\"\n      },\n      \"End\": true\n    }\n  }\n}\n```"
                    },
                    {
                        "type": "text",
                        "value": "## 5. Integrações com Glue, Athena e EMR\n\nO Step Functions conversa com os serviços de dados de duas formas: **integrações otimizadas**, mais baratas e com semântica de espera pronta, como `glue:startJobRun.sync`, que só avança quando o job termina, e **integrações SDK**, chamadas diretas de API, que polleam o resultado em transições extras. Com Athena, o par `startQueryExecution` e `getQueryResults` cobre o fluxo de consulta dentro da máquina; com EMR, `addStep` enfileira trabalho no cluster.\n\nA escolha arquitetural que a prova cobra: entre um Lambda monolítico encadeando tudo (limite de tempo, retry à mão, fluxo invisível) e uma máquina de estados com integrações diretas, a segunda vence sempre que o enunciado menciona retry, ordem, ramificação ou visibilidade."
                    },
                    {
                        "type": "quote",
                        "value": "Lambda é parafuso, não fundação: ele dispara e transforma o pequeno; o pesado e o sequenciado pertencem a Glue e Step Functions."
                    },
                    {
                        "type": "text",
                        "value": "## 6. Resumo da aula\n\n- Lambda faz transformação leve e cola event-driven; 15 minutos é o teto e define a fronteira com jobs do Glue.\n- Step Functions orquestra com estados: Task, Choice, Map, Wait, Parallel, Succeed e Fail.\n- Retry com backoff exponencial e Catch tratam falha de forma declarativa na máquina.\n- Integrações otimizadas conversam com Glue, Athena e EMR sem polling manual."
                    }
                ],
                "questions": [
                    {
                        "statement": "Uma transformação de arquivo no pipeline leva cerca de 40 minutos de processamento contínuo. Por que o Lambda não é a ferramenta certa?",
                        "difficulty": "facil",
                        "explanation": "O teto de execução do Lambda é 15 minutos, configurável apenas pra menos; carga de 40 minutos não cabe e a resposta é mover pra um job do Glue. O Lambda dispara por eventos do S3 normalmente, roda Python com camadas e cobra só quando executa.",
                        "options": [
                            {
                                "text": "O limite máximo de execução do Lambda é 15 minutos",
                                "isCorrect": true
                            },
                            {
                                "text": "O Lambda não pode ser disparado por eventos do S3",
                                "isCorrect": false
                            },
                            {
                                "text": "O Lambda não executa código Python com bibliotecas",
                                "isCorrect": false
                            },
                            {
                                "text": "O Lambda cobra por hora mesmo sem execução nenhuma",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Em uma state machine do Step Functions, qual estado ramifica o fluxo conforme condições sobre a saída do estado anterior?",
                        "difficulty": "facil",
                        "explanation": "O estado Choice avalia condições sobre a saída anterior e direciona pro ramo correspondente. Map repete bloco por item; Wait apenas pausa; Parallel executa ramos ao mesmo tempo sem avaliar condição.",
                        "options": [
                            {
                                "text": "Choice",
                                "isCorrect": true
                            },
                            {
                                "text": "Map",
                                "isCorrect": false
                            },
                            {
                                "text": "Wait",
                                "isCorrect": false
                            },
                            {
                                "text": "Parallel",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Um estado Task do Step Functions configura:\n\n```\n\"Retry\": [{\n  \"ErrorEquals\": [\"States.TaskFailed\"],\n  \"IntervalSeconds\": 10,\n  \"BackoffRate\": 2.0,\n  \"MaxAttempts\": 4\n}]\n```\n\nQuais são os intervalos de espera entre as tentativas?",
                        "difficulty": "medio",
                        "explanation": "Com IntervalSeconds 10 e BackoffRate 2, cada espera dobra a anterior: 10, 20, 40 e 80 segundos nas quatro tentativas. As outras opções ignoram o multiplicador exponencial ou invertem o papel dos campos.",
                        "options": [
                            {
                                "text": "10, 20, 40 e 80 segundos",
                                "isCorrect": true
                            },
                            {
                                "text": "10, 12, 14 e 16 segundos",
                                "isCorrect": false
                            },
                            {
                                "text": "10, 10, 10 e 10 segundos",
                                "isCorrect": false
                            },
                            {
                                "text": "40, 30, 20 e 10 segundos",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "O pipeline precisa aplicar o mesmo bloco de etapas (validar, converter, registrar partição) para cada uma das 30 partições de uma lista, com paralelismo limitado a 5 por vez. Qual estado do Step Functions foi feito pra isso?",
                        "difficulty": "medio",
                        "explanation": "O estado Map repete o bloco de estados pra cada item da lista e limita o paralelismo de forma configurável, exatamente o pedido. Parallel executa ramos diferentes ao mesmo tempo; Choice ramifica sem repetir; Wait apenas pausa o fluxo.",
                        "options": [
                            {
                                "text": "Map, com configuração de paralelismo máximo",
                                "isCorrect": true
                            },
                            {
                                "text": "Parallel, com os ramos duplicados manualmente",
                                "isCorrect": false
                            },
                            {
                                "text": "Choice, com um ramo por partição da lista",
                                "isCorrect": false
                            },
                            {
                                "text": "Wait, com pausa entre cada partição processada",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Cenário: cada objeto novo na pasta bronze precisa disparar validação leve, depois o job Glue correspondente ao tipo de arquivo, com retry pra falhas transitórias, ramificação pelo tipo e notificação em falha, tudo observável. Qual desenho a prova considera correto?",
                        "difficulty": "dificil",
                        "explanation": "O desenho event-driven com maestro é: a notificação do S3 chega por EventBridge e inicia a state machine, que usa Choice pro tipo, integração do Glue pro job, Retry pros transitórios e Task de SNS na falha. O Lambda monolítico esbarra no limite de tempo e no retry manual; o cron perde o gatilho por objeto; o SQS com Lambda recria orquestração à mão.",
                        "options": [
                            {
                                "text": "Notificação do S3 pro EventBridge iniciando a state machine com integrações do Glue",
                                "isCorrect": true
                            },
                            {
                                "text": "Um Lambda monolítico que encadeia validação, job Glue e notificação dentro do tempo",
                                "isCorrect": false
                            },
                            {
                                "text": "Cron noturno que roda tudo em sequência, com o tipo de arquivo decidido no script",
                                "isCorrect": false
                            },
                            {
                                "text": "Mensagens em fila SQS processadas por Lambda com retry manual por tipo e alerta",
                                "isCorrect": false
                            }
                        ]
                    }
                ]
            },
            {
                "titulo": "Athena: SQL sobre o lake e orquestração com MWAA",
                "blocks": [
                    {
                        "type": "text",
                        "value": "# Athena: SQL sobre o lake e orquestração com MWAA\n\nFaltam o consumidor leve e o maestro de longa data. O Athena dá SQL serverless direto sobre o S3, sem cluster pra manter, e ainda serve de ferramenta de transformação com CTAS. O MWAA traz o Apache Airflow gerenciado pra times que já pensam em DAGs. A aula fecha o módulo com as duas peças e a decisão entre Airflow e Step Functions."
                    },
                    {
                        "type": "quote",
                        "value": "Athena cobra **por dado varrido**: colunar, comprimir, particionar e workgroup com limite são as quatro alavancas de prova. MWAA entra quando o enunciado cita **DAG, time que já usa Airflow ou tarefas fora da AWS**."
                    },
                    {
                        "type": "text",
                        "value": "## 1. Athena por dentro\n\nO **Amazon Athena** é serviço de query serverless sobre dados no S3, usando as tabelas registradas no **Glue Data Catalog**. A engine é da linhagem **Presto/Trino**; você escreve SQL padrão e paga pela quantidade de dado que a query varre.\n\nO que isso significa em prática:\n\n- Sem capacidade pra provisionar: a query começa, varre e termina.\n- O resultado vai pra um local de saída no S3 configurado por query ou por **workgroup**.\n- O custo acompanha o formato: Parquet comprimido e particionado varre uma fração do CSV bagunçado equivalente."
                    },
                    {
                        "type": "text",
                        "value": "## 2. CTAS: converter e particionar com uma query\n\nO **CTAS** (`CREATE TABLE AS SELECT`) transforma o lake com SQL puro: lê a tabela (ou os arquivos crus), aplica projeção e filtro e grava o resultado já no formato e no esquema de partições escolhidos. É a resposta padrão pra \"converter CSV em Parquet particionado sem subir job\":\n\n- `format`: o formato de saída, como Parquet ou ORC.\n- `partitioned_by`: as colunas que viram pastas de partição.\n- `external_location`: onde a tabela nova nasce no S3.\n- `write_compression`: a compressão dos arquivos gravados.\n\nDetalhe operacional: uma CTAS gera um número limitado de partições por execução; pra converter anos de história, divida em janelas, um mês por execução por exemplo, em vez de tentar a conversão inteira de uma vez."
                    },
                    {
                        "type": "code",
                        "value": "```sql\n-- Converte o CSV da bronze em Parquet particionado na prata\nCREATE TABLE pedidos_prata\nWITH (\n  format = 'PARQUET',\n  parquet_compression = 'SNAPPY',\n  external_location = 's3://meu-lake/prata/pedidos/',\n  partitioned_by = ARRAY['ano', 'mes']\n)\nAS SELECT\n  order_id, customer_id, total, status,\n  year(event_date)  AS ano,\n  month(event_date) AS mes\nFROM pedidos_bronze_csv\nWHERE year(event_date) >= 2024;\n```"
                    },
                    {
                        "type": "text",
                        "value": "## 3. Registrar partições: quatro caminhos\n\nPartição só funciona se o motor conhece as pastas. Os caminhos pra registrar:\n\n- **`MSCK REPAIR TABLE`**: varre a árvore de pastas do bucket e registra as partições no padrão Hive (`chave=valor`). Simples e lenta demais pra virar rotina em lake grande.\n- **`ALTER TABLE ADD PARTITION`**: registra uma partição específica, o caminho cirúrgico quando a estrutura não é Hive ou você sabe exatamente o que chegou.\n- **Crawler do Glue**: descobre e registra partições junto com o schema, agendado ou disparado por evento.\n- **Projeção de partições**: o Athena **calcula** as partições na hora da query a partir de propriedades da tabela, sem registrar nada no catálogo.\n\nA projeção brilha no cenário de alta cardinalidade: partições por hora ao longo de anos somam centenas de milhares de entradas, volume que sobrecarrega o catálogo e torna o MSCK inviável. Com projeção, você declara tipo, intervalo e template de localização nas `TBLPROPERTIES` e a query enxerga a partição certa sem metastore."
                    },
                    {
                        "type": "table",
                        "value": "[[\"Método\",\"Como funciona\",\"Quando usar\"],[\"MSCK REPAIR\",\"varre pastas e registra no catálogo\",\"padrão Hive, lake pequeno\"],[\"ADD PARTITION\",\"registra partição específica\",\"estrutura fora do padrão Hive\"],[\"Crawler Glue\",\"descobre schema e partições\",\"rotina automática do pipeline\"],[\"Projeção de partições\",\"calcula partições na query\",\"alta cardinalidade, muitas partições\"]]"
                    },
                    {
                        "type": "text",
                        "value": "## 4. Workgroups: custo sob controle\n\nO **workgroup** agrupa queries, usuários, times ou aplicações com configuração própria: local de resultado, criptografia, tags e limites de custo. Dois limites interessam à prova:\n\n- **Limite de bytes varridos por query**: a query que estoura falha logo, na cara de quem exagerou no `SELECT *` sem filtro.\n- **Limite de uso agregado do workgroup**: teto de consumo do grupo, com ação configurável ao ultrapassar.\n\nAlém do freio, o workgroup organiza a fatura por time via tags e separa ambientes: o sandbox dos analistas não divide limite com a query do painel executivo. Cenário de prova: \"analista rodou consulta sem filtro e varreu terabytes\"; a resposta é limite por query no workgroup, não caça manual."
                    },
                    {
                        "type": "quote",
                        "value": "Cobrança do Athena é por bytes varridos: primeiro formato e partição, depois limite no workgroup. Aumentar \"capacidade\" não existe; o Athena não tem unidade pra provisionar."
                    },
                    {
                        "type": "text",
                        "value": "## 5. MWAA: Airflow gerenciado\n\nO **Amazon MWAA** roda **Apache Airflow** como serviço: você escreve **DAGs** em Python, guarda no S3 e o MWAA cuida de scheduler, webserver e workers. O time ganha agendamento em linguagem de pipeline de verdade: dependências entre tarefas, retries por tarefa, backfill histórico e o vocabulário que o mercado de dados já fala.\n\nNos pipelines AWS, os **operators** prontos chamam os serviços: `AWSGlueJobOperator`, `AthenaOperator`, `EmrAddStepsOperator` e companhia. O DAG descreve o pipeline inteiro; o executor cuida de quando e em que ordem."
                    },
                    {
                        "type": "text",
                        "value": "## 6. Airflow ou Step Functions\n\nA decisão de orquestrador que a prova cobra:\n\n- **MWAA** quando o time **já escreve DAGs**, mantém pipelines em Airflow, precisa de tarefas **fora da AWS** (SSH em VM on-premises, job em outro cloud) ou quer backfill e lógica Python complexa entre etapas.\n- **Step Functions** quando o fluxo é **nativo AWS**, quer baixo código, integração direta com os serviços e custo por transição de estado em vez de ambiente Airflow rodando.\n\nNenhum é universalmente melhor: a prova escolhe pelo vocabulário do time e pelo endereço das tarefas. Enunciado com \"DAG\" e \"on-premises\" aponta MWAA; enunciado com \"serverless, visual, AWS puro\" aponta Step Functions."
                    },
                    {
                        "type": "text",
                        "value": "## 7. Resumo da aula\n\n- Athena é SQL serverless sobre o S3 cobrado por bytes varridos; formato, compressão e partição mandam no custo.\n- CTAS converte formato e cria partições em uma query; janelas evitam o limite de partições por execução.\n- Partições se registram com MSCK, ADD PARTITION ou crawler; a projeção calcula na query e vence na alta cardinalidade.\n- Workgroup controla custo com limite por query e uso agregado; MWAA serve o time que pensa em DAGs e tem tarefas fora da AWS."
                    }
                ],
                "questions": [
                    {
                        "statement": "Um time quer converter uma tabela grande de CSV para Parquet particionado por mês usando apenas SQL no Athena. Qual recurso faz a conversão e a gravação da tabela nova em uma única query?",
                        "difficulty": "facil",
                        "explanation": "O CTAS lê a origem e grava a tabela nova já no formato e nas partições declarados, resolvendo em uma query. INSERT INTO pressupõe tabela convertida; MSCK apenas registra partições; UPDATE não é recurso de conversão.",
                        "options": [
                            {
                                "text": "Um comando CTAS com format e partitioned_by",
                                "isCorrect": true
                            },
                            {
                                "text": "Um INSERT INTO na tabela Parquet de destino",
                                "isCorrect": false
                            },
                            {
                                "text": "Um MSCK REPAIR TABLE sobre o prefixo do CSV",
                                "isCorrect": false
                            },
                            {
                                "text": "Um UPDATE com PARTITION CLAUSE no Athena",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Depois que um analista rodou um SELECT sem filtro e varreu terabytes, o time quer impedir consultas caras de estourarem a fatura. Qual recurso do Athena atende diretamente?",
                        "difficulty": "facil",
                        "explanation": "O workgroup do Athena permite fixar limite de bytes varridos por query: quem estoura, falha antes de encarecer a fatura. Memória de query não é parâmetro do Athena; classe fria complica a leitura; bucket de resultados não limita varredura.",
                        "options": [
                            {
                                "text": "Limite de bytes varridos por query no workgroup",
                                "isCorrect": true
                            },
                            {
                                "text": "Aumentar a memória da query no console do Athena",
                                "isCorrect": false
                            },
                            {
                                "text": "Mover os dados para uma classe de acesso mais fria",
                                "isCorrect": false
                            },
                            {
                                "text": "Criar um segundo bucket de resultados com criptografia",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Uma tabela Athena particionada por hora acumula vários anos de dados, e o time não consegue mais registrar as partições com MSCK ou crawler dentro da janela disponível. Qual recurso resolve?",
                        "difficulty": "medio",
                        "explanation": "A projeção de partições calcula as partições na hora da query a partir das TBLPROPERTIES, dispensando registro no catálogo e vencendo na alta cardinalidade. MSCK e crawler seguem registrando cada entrada, o que não escala; DPUs não existem no catálogo.",
                        "options": [
                            {
                                "text": "Projeção de partições via TBLPROPERTIES da tabela",
                                "isCorrect": true
                            },
                            {
                                "text": "MSCK REPAIR TABLE agendado a cada hora no Athena",
                                "isCorrect": false
                            },
                            {
                                "text": "ALTER TABLE ADD PARTITION executado por um crawler",
                                "isCorrect": false
                            },
                            {
                                "text": "Mais DPUs alocadas ao catálogo nas horas de carga",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "O time de dados já escreve DAGs em Airflow há anos e quer migrar pra AWS sem trocar de ferramenta; parte das tarefas roda por SSH em servidores on-premises. Qual orquestrador a prova indica?",
                        "difficulty": "medio",
                        "explanation": "O MWAA roda o Airflow gerenciado: DAGs em Python, operators prontos e espaço pra tarefas fora da AWS, como o SSH on-premises. Step Functions é poderoso, mas não é Airflow e não absorve o código existente do time; triggers do Glue e regras do EventBridge não orquestram o pipeline inteiro.",
                        "options": [
                            {
                                "text": "Amazon MWAA, mantendo os DAGs em Python",
                                "isCorrect": true
                            },
                            {
                                "text": "Step Functions com integrações SDK da AWS",
                                "isCorrect": false
                            },
                            {
                                "text": "Triggers condicionais do AWS Glue",
                                "isCorrect": false
                            },
                            {
                                "text": "Regras agendadas do EventBridge Scheduler",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Um lake guarda JSON sem partição; as queries diárias filtram sempre por data e varrem tudo, e a fatura do Athena é alta. O time também quer impedir queries avulsas de estourarem custo. Qual combinação ataca as duas frentes?",
                        "difficulty": "dificil",
                        "explanation": "As duas frentes se resolvem juntas: o CTAS gera a tabela Parquet particionada por data, reduzindo a varredura das queries diárias, e o limite do workgroup trava queries avulsas. Só o limite deixaria o dado caro de ler; migrar pra Redshift troca o modelo; MSCK não endereça formato nem limite.",
                        "options": [
                            {
                                "text": "CTAS gerando Parquet particionado por data e limite por query no workgroup",
                                "isCorrect": true
                            },
                            {
                                "text": "Limite por query no workgroup mantendo o JSON sem particionar nem converter",
                                "isCorrect": false
                            },
                            {
                                "text": "Migrar o lake para um cluster Redshift provisionado com carga agendada",
                                "isCorrect": false
                            },
                            {
                                "text": "MSCK REPAIR diário e aumento da concorrência de queries do workgroup",
                                "isCorrect": false
                            }
                        ]
                    }
                ]
            }
        ]
    },
    {
        "titulo": "Módulo 4 - Armazenamento",
        "aulas": [
            {
                "titulo": "S3 para dados: classes e ciclo de vida",
                "blocks": [
                    {
                        "type": "text",
                        "value": "# S3 para dados: classes e ciclo de vida\n\nO S3 é a base e o arquivo do lake ao mesmo tempo: o mesmo bucket pode guardar o dado quente de hoje e o registro frio de cinco anos atrás. O que separa um do outro é a classe de armazenamento, e a fatura do pipeline depende de acertar essa escolha. Esta aula cobre as classes, o modelo de cobrança e as regras de ciclo de vida que movem os objetos entre elas sem toque humano."
                    },
                    {
                        "type": "quote",
                        "value": "A prova cobra duas habilidades aqui: **escolher a classe pelo padrão de acesso** e **montar a regra de ciclo de vida que minimiza custo com os dias certos**. Quanto se acessa o dado decide onde ele mora."
                    },
                    {
                        "type": "text",
                        "value": "## 1. A frequência de acesso decide a classe\n\nCada classe do S3 troca custo de armazenamento por custo de recuperação. A pergunta que decide nunca é \"qual a mais barata por GB?\", e sim \"com que frequência esse dado é lido?\":\n\n- **S3 Standard**: acesso frequente. Maior custo por GB, sem taxa de recuperação. É a classe de chegada da ingestão e da camada prata.\n- **S3 Intelligent-Tiering**: padrão de acesso desconhecido ou variável. Monitora o objeto e move sozinho entre a faixa frequente e a infrequente, sem taxa de recuperação.\n- **S3 Standard-IA** (Infrequent Access): acesso raro, mas com latência de milissegundos quando acontece. GB mais barato, taxa por recuperação.\n- **S3 One Zone-IA**: igual à Standard-IA, porém numa única zona de disponibilidade. Serve dado que pode ser recriado.\n- **S3 Glacier Instant Retrieval**: arquivo consultado raramente (pensando em trimestres), mas ainda com recuperação em milissegundos.\n- **S3 Glacier Flexible Retrieval**: arquivo de longo prazo que aceita esperar de minutos a horas pela recuperação, em camadas como a expedited e a bulk.\n- **S3 Glacier Deep Archive**: o menor custo por GB do S3, pra retenção de anos; recuperação padrão em horas."
                    },
                    {
                        "type": "table",
                        "value": "[[\"Classe\",\"Acesso típico\",\"Latência de leitura\",\"Duração mínima cobrada\"],[\"Standard\",\"frequente\",\"milissegundos\",\"sem mínimo\"],[\"Intelligent-Tiering\",\"desconhecido ou variável\",\"milissegundos\",\"sem mínimo\"],[\"Standard-IA\",\"raro, mas urgente\",\"milissegundos\",\"30 dias\"],[\"One Zone-IA\",\"raro e recriável\",\"milissegundos\",\"30 dias\"],[\"Glacier Instant Retrieval\",\"trimestral\",\"milissegundos\",\"90 dias\"],[\"Glacier Flexible Retrieval\",\"anual\",\"minutos a horas\",\"90 dias\"],[\"Glacier Deep Archive\",\"retenção de anos\",\"horas\",\"180 dias\"]]"
                    },
                    {
                        "type": "text",
                        "value": "## 2. Como o S3 cobra: GB, requisições e recuperação\n\nTrês alavancas compõem a fatura:\n\n- **GB mês**: o preço de repouso, caindo da Standard até a Deep Archive.\n- **Requisições**: PUT, GET e LIST têm preço por mil; pipeline que escreve arquivos pequenos demais paga na requisição, não só no GB.\n- **Recuperação**: as classes IA e Glacier cobram taxa por GB recuperado; Standard e Intelligent-Tiering não cobram.\n\nA consequência prática: mover pra IA dado que continua sendo lido com frequência troca um GB um pouco mais barato por uma montanha de taxas de recuperação. Classe errada pro padrão de acesso errado é a pegadinha de custo mais comum da prova."
                    },
                    {
                        "type": "text",
                        "value": "## 3. Regras de ciclo de vida: transição e expiração\n\nUma **regra de ciclo de vida** age sobre um filtro (prefixo ou tag) e executa dois tipos de ação:\n\n- **Transição**: move o objeto pra outra classe depois de N dias contados da criação.\n- **Expiração**: deleta o objeto (e também versões antigas e multipartes incompletas) depois de N dias.\n\nDois detalhes que a prova explora:\n\n- **Dias mínimos antes de sair de Standard**: a transição pra Standard-IA e One Zone-IA exige ao menos 30 dias de vida do objeto; regra com dia menor não entrega a economia esperada.\n- **Duração mínima por classe**: cada classe fria cobra a sua (30 dias nas IA, 90 nas Glacier, 180 na Deep Archive). Excluir antes paga a diferença, o tal do early delete."
                    },
                    {
                        "type": "code",
                        "value": "```bash\ncat > lifecycle.json <<'EOF'\n{\n  \"Rules\": [\n    {\n      \"ID\": \"esfriar-bronze\",\n      \"Filter\": { \"Prefix\": \"bronze/logs/\" },\n      \"Status\": \"Enabled\",\n      \"Transitions\": [\n        { \"Days\": 30, \"StorageClass\": \"STANDARD_IA\" },\n        { \"Days\": 90, \"StorageClass\": \"GLACIER_IR\" },\n        { \"Days\": 365, \"StorageClass\": \"DEEP_ARCHIVE\" }\n      ],\n      \"Expiration\": { \"Days\": 2555 }\n    }\n  ]\n}\nEOF\n\n# 2555 dias equivalem a 7 anos de retenção exigidos pela auditoria\naws s3api put-bucket-lifecycle-configuration \\\n  --bucket meu-lake \\\n  --lifecycle-configuration file://lifecycle.json\n```"
                    },
                    {
                        "type": "text",
                        "value": "## 4. Armadilhas clássicas\n\n- **One Zone-IA não é pra dado de conformidade**: uma zona só; se a zona de disponibilidade for perdida, o objeto vai junto. Retenção legal pede classe multi-Z.\n- **Glacier IR contra Flexible**: as duas são arquivo; a IR responde em milissegundos, a Flexible leva de minutos a horas. \"Arquivar e ainda consultar direto no painel\" é IR.\n- **Intelligent-Tiering não cobra recuperação**: enunciado com padrão imprevisível e exigência de ausência de taxa aponta pra ela.\n- **Expiração também limpa o resto**: versões antigas e multipartes incompletas incham o bucket em silêncio; a mesma regra resolve."
                    },
                    {
                        "type": "quote",
                        "value": "\"Acesso raro, mas na hora da consulta tem que voltar em milissegundos\" aponta pra Standard-IA ou Glacier IR. \"Pode esperar horas\" aponta pra Flexible ou Deep Archive. A latência aceita é o divisor da questão."
                    },
                    {
                        "type": "text",
                        "value": "## 5. Resumo da aula\n\n- Frequência de acesso decide a classe; GB mais barato quase sempre significa taxa de recuperação.\n- Ciclo de vida automatiza transição e expiração por prefixo ou tag.\n- IA exige 30 dias de objeto antes da transição; classes frias cobram duração mínima de 30, 90 ou 180 dias.\n- Intelligent-Tiering cobre padrão imprevisível sem taxa de recuperação; One Zone-IA é pra dado recriável."
                    }
                ],
                "questions": [
                    {
                        "statement": "Uma auditoria exige guardar logs por 7 anos. Nada é consultado no dia a dia e, se algo for pedido, a empresa aceita esperar até 48 horas pela recuperação. Qual classe minimiza o custo de armazenamento?",
                        "difficulty": "facil",
                        "explanation": "Retenção longa com tolerância de horas na recuperação é o cenário exato do Glacier Deep Archive, o menor custo por GB do S3. A leitura em horas exclui Standard-IA e Glacier IR, que existem pra resposta em milissegundos, e o Intelligent-Tiering custa mais GB pra dados que nunca esquentam.",
                        "options": [
                            {
                                "text": "S3 Glacier Deep Archive",
                                "isCorrect": true
                            },
                            {
                                "text": "S3 Standard-IA durante os 7 anos",
                                "isCorrect": false
                            },
                            {
                                "text": "S3 Glacier Instant Retrieval",
                                "isCorrect": false
                            },
                            {
                                "text": "S3 Intelligent-Tiering sem monitoração",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "O time não sabe prever o padrão de acesso de dados novos: podem ser muito lidos no lançamento e esfriar depois. A exigência é não pagar taxa de recuperação nem fazer análise manual. Qual classe atende?",
                        "difficulty": "facil",
                        "explanation": "O Intelligent-Tiering monitora o padrão de cada objeto e move entre faixas frequente e infrequente de forma automática, sem taxa de recuperação. Standard-IA e One Zone-IA cobram recuperação, e Glacier congela dado que ainda pode estar quente.",
                        "options": [
                            {
                                "text": "S3 Intelligent-Tiering",
                                "isCorrect": true
                            },
                            {
                                "text": "S3 Standard-IA em todos os objetos",
                                "isCorrect": false
                            },
                            {
                                "text": "S3 Glacier Flexible Retrieval",
                                "isCorrect": false
                            },
                            {
                                "text": "S3 One Zone-IA com monitoração própria",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Dados ficam quentes nos primeiros 30 dias, depois são lidos cerca de uma vez por trimestre com resposta necessária em milissegundos, e a retenção é de 10 anos. Qual regra de ciclo de vida minimiza o custo?",
                        "difficulty": "medio",
                        "explanation": "A transição pra Standard-IA aos 30 dias derruba o custo de repouso mantendo milissegundos, e Glacier IR aos 90 dias atende a leitura trimestral em milissegundos com GB mais barato. Deep Archive aos 30 dias quebraria a exigência de latência, e transições antes de 30 dias não valem pela duração mínima.",
                        "options": [
                            {
                                "text": "Transicionar para Standard-IA em 30 dias e Glacier IR em 90",
                                "isCorrect": true
                            },
                            {
                                "text": "Transicionar para Glacier Flexible em 10 dias e expirar em 90 dias",
                                "isCorrect": false
                            },
                            {
                                "text": "Manter em Standard pelo período todo e expirar após 10 anos",
                                "isCorrect": false
                            },
                            {
                                "text": "Transicionar para Deep Archive em 30 dias para leitura trimestral",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Dados foram movidos para Standard-IA seguindo a política do time, mas continuam sendo lidos várias vezes ao dia por uma aplicação. A fatura do S3 subiu em vez de cair. Qual a explicação e a correção?",
                        "difficulty": "medio",
                        "explanation": "As classes IA cobram taxa por GB recuperado, e leitura frequente transforma a taxa no item dominante da fatura. O correto é voltar o dado pra Standard ou deixar no Intelligent-Tiering, que não cobra recuperação. A cobrança por GB da IA é menor que a da Standard, e a origem da leitura não muda o tipo de requisição.",
                        "options": [
                            {
                                "text": "IA cobra taxa por recuperação; voltar pra Standard ou Intelligent-Tiering",
                                "isCorrect": true
                            },
                            {
                                "text": "A Standard-IA cobra mais por GB armazenado que a Standard em qualquer volume",
                                "isCorrect": false
                            },
                            {
                                "text": "O bucket precisa de versionação habilitada pra permitir leituras frequentes",
                                "isCorrect": false
                            },
                            {
                                "text": "As leituras foram cobradas como requisições PUT por virem de outra conta",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Uma regra transiciona objetos para Standard-IA aos 30 dias de vida. Um objeto foi excluído no dia 40. Como fica a cobrança dos 10 dias que ele passou na classe fria?",
                        "difficulty": "dificil",
                        "explanation": "A Standard-IA tem duração mínima cobrada de 30 dias por objeto: excluído no dia 40, o objeto pagou apenas 10 dias reais, e a fatura completa os 30. A exclusão não é bloqueada pela classe, o objeto não volta pra Standard antes de sair, e não há desconto por saída antecipada.",
                        "options": [
                            {
                                "text": "Paga a duração mínima de 30 dias, mesmo excluído no dia 40",
                                "isCorrect": true
                            },
                            {
                                "text": "A exclusão é bloqueada até a duração mínima da classe se completar",
                                "isCorrect": false
                            },
                            {
                                "text": "O objeto volta automaticamente para Standard antes de ser excluído",
                                "isCorrect": false
                            },
                            {
                                "text": "A cobrança adicional cai porque o objeto saiu cedo da classe fria",
                                "isCorrect": false
                            }
                        ]
                    }
                ]
            },
            {
                "titulo": "Amazon Redshift",
                "blocks": [
                    {
                        "type": "text",
                        "value": "# Amazon Redshift\n\nO Redshift é o data warehouse da AWS: SQL pesado, joins grandes e BI sobre bilhões de linhas. A prova DEA cobra a arquitetura dele com detalhe incomum, porque as duas otimizações centrais, distribuição e ordenação de tabela, são decisões do engenheiro e não do serviço."
                    },
                    {
                        "type": "quote",
                        "value": "Duas otimizações dominam as questões de desempenho: **DISTKEY** decide em que nó a linha mora (join co-localizado) e **SORTKEY** decide a ordem no disco (filtro que varre pouco). Quase toda questão de consulta lenta no Redshift é uma dessas duas."
                    },
                    {
                        "type": "text",
                        "value": "## 1. Arquitetura: leader node e nós de computação\n\nUm cluster Redshift provisionado tem uma **leader node** e um ou mais **nós de computação**. A leader recebe o SQL, analisa, otimiza e planeja a execução, e distribui pedaços do trabalho compilado aos nós. Os nós guardam e processam os dados em paralelo, e os resultados voltam consolidados pela leader.\n\nDuas consequências práticas: o cliente nunca conecta direto num nó de computação, e o dialeto é baseado em PostgreSQL com extensões próprias do Redshift."
                    },
                    {
                        "type": "text",
                        "value": "## 2. Distribuição: DISTKEY\n\nQuando a tabela é carregada, cada linha vai pra um nó, e o **estilo de distribuição** decide qual:\n\n- **KEY (DISTKEY)**: linhas com o mesmo valor da coluna ficam no mesmo nó. É a escolha pra coluna de join: a fato distribuída por `produto_id` encontra a dimensão de produtos no mesmo nó, sem tráfego de rede.\n- **ALL**: a tabela inteira é replicada em todos os nós. Pra dimensão pequena que joina com tudo.\n- **EVEN**: rodízio uniforme, sem significado. Quando não há chave clara.\n- **AUTO**: o Redshift decide sozinho (bom começo, antes de medir).\n\nO erro clássico: distribuir a fato por uma coluna que ninguém joyna e pagar **redistribuição de dados pela rede** a cada consulta."
                    },
                    {
                        "type": "table",
                        "value": "[[\"Estilo\",\"Como distribui\",\"Quando usar\"],[\"KEY\",\"mesmo valor no mesmo nó\",\"joins grandes e co-localizados\"],[\"ALL\",\"réplica completa em cada nó\",\"dimensão pequena e muito usada\"],[\"EVEN\",\"rodízio uniforme\",\"sem chave de join clara\"],[\"AUTO\",\"o Redshift decide\",\"começo, antes de medir\"]]"
                    },
                    {
                        "type": "text",
                        "value": "## 3. Ordenação: SORTKEY\n\nA **sortkey** define a ordem física das linhas dentro dos blocos em disco. Consulta que filtra pela coluna ordenada lê menos blocos:\n\n- **Compound**: ordena por até algumas colunas em sequência (como `data_id, loja_id`). Ideal pra filtro de faixa, o caso mais comum sendo data.\n- **Interleaved**: dá peso igual a várias colunas pra consultas que variam o filtro. Mais caro de manter, uso específico.\n\nRegra de bolso: a coluna mais filtrada em faixa (quase sempre data) entra na sortkey; a coluna do join maior define a distkey."
                    },
                    {
                        "type": "text",
                        "value": "## 4. RA3, Redshift Managed Storage e Serverless\n\nOs clusters provisionados atuais usam nós **RA3**, que separam computação de armazenamento: os dados vivem no **Redshift Managed Storage**, camada gerenciada com base em S3, e os blocos quentes ficam num **cache gerenciado** de SSD nos próprios nós. Adicionar nós adiciona computação sem redistribuir o dado.\n\nO **Redshift Serverless** troca o cluster por capacidade sob demanda: o uso é medido em **RPU** (Redshift Processing Units), que escalam com a consulta e saem da fatura quando o trabalho para. Time pequeno, carga intermitente e ausência de DBA é o cenário."
                    },
                    {
                        "type": "text",
                        "value": "## 5. Spectrum: consultar o S3 sem carregar\n\nO **Redshift Spectrum** consulta dado que está no S3 sem carregá-lo pro cluster: cria-se uma tabela externa apontando pro lake (registrada no Glue Data Catalog) e o mesmo SQL junta tabela local e externa. A varredura no S3 roda em nós do Spectrum, em paralelo aos nós do cluster.\n\nO padrão clássico: fato recente no Redshift e histórico enorme em Parquet no S3; a consulta junta os dois sem manter cópia do histórico no cluster nem pagar o armazenamento dele lá dentro."
                    },
                    {
                        "type": "text",
                        "value": "## 6. WLM, filas e materialized views\n\nO **workload management (WLM)** divide a capacidade do cluster em **filas** com memória e slots de concorrência próprios: uma fila pro ETL noturno e outra pras consultas de BI, pra uma não sufocar a outra. O auto WLM deixa o Redshift gerenciar a alocação, com priorização por consulta.\n\nA **materialized view (MV)** pré-computa o resultado de uma query e guarda o dado físico: o painel que sempre agrega as mesmas métricas lê a MV em vez de revarrer a fato a cada abertura. O refresh pode ser automático, e a MV incrementa quando a query permite."
                    },
                    {
                        "type": "code",
                        "value": "```sql\n-- Fato distribuída pela chave de join e ordenada pela coluna de filtro\nCREATE TABLE fat_vendas (\n    venda_id      BIGINT,\n    data_id       DATE,\n    produto_id    BIGINT,\n    loja_id       BIGINT,\n    quantidade    INT,\n    valor_total   DECIMAL(12,2)\n)\nDISTSTYLE KEY\nDISTKEY (produto_id)\nSORTKEY (data_id);\n\n-- Join co-localizado e faixa de datas que varre pouco\nSELECT p.categoria, sum(f.valor_total) AS total\nFROM fat_vendas f\nJOIN dim_produto p ON p.produto_id = f.produto_id\nWHERE f.data_id BETWEEN '2026-10-01' AND '2026-10-31'\nGROUP BY p.categoria;\n```"
                    },
                    {
                        "type": "text",
                        "value": "## 7. Resumo da aula\n\n- A leader planeja e distribui o trabalho; os nós de computação guardam e processam.\n- DISTKEY co-localiza joins; ALL replica dimensão pequena; EVEN é neutro; AUTO decide no começo.\n- SORTKEY ordena o disco: a data de filtro entra no compound.\n- RA3 separa computação de armazenamento com cache gerenciado; Serverless cobra em RPU.\n- Spectrum consulta o lake no S3 sem carregar; WLM isola cargas em filas; MV pré-computa painel."
                    }
                ],
                "questions": [
                    {
                        "statement": "No Redshift provisionado, qual componente recebe a consulta, gera o plano de execução e distribui o trabalho aos nós de computação?",
                        "difficulty": "facil",
                        "explanation": "A leader node é a porta de entrada: compila, otimiza e coordena, enquanto os nós de computação executam e guardam os dados. O Glue Data Catalog só registra metadados e o Spectrum varre o S3; nenhum deles planeja a consulta do cluster.",
                        "options": [
                            {
                                "text": "A leader node",
                                "isCorrect": true
                            },
                            {
                                "text": "O Glue Data Catalog",
                                "isCorrect": false
                            },
                            {
                                "text": "Um nó de computação escolhido por rodízio",
                                "isCorrect": false
                            },
                            {
                                "text": "A camada de nós do Spectrum",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Como o Redshift Serverless dimensiona e cobra a capacidade de processamento usada?",
                        "difficulty": "facil",
                        "explanation": "No Serverless não há cluster pra dimensionar: o uso é medido em RPU, capacidade que escala com a consulta e é cobrada enquanto roda. Nós RA3 e DPUs pertencem aos modelos provisionado e ao Glue, e shard é vocabulário de streaming.",
                        "options": [
                            {
                                "text": "Em RPU, escalando conforme a carga",
                                "isCorrect": true
                            },
                            {
                                "text": "Em nós RA3 fixos contratados por hora",
                                "isCorrect": false
                            },
                            {
                                "text": "Em shards adicionados manualmente ao workgroup",
                                "isCorrect": false
                            },
                            {
                                "text": "Em DPUs do Glue compartilhadas entre jobs",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Uma tabela fato é filtrada, em quase toda consulta, por faixa de `data_id` (mês corrente, últimos 90 dias). Qual configuração reduz mais a quantidade de blocos lidos?",
                        "difficulty": "medio",
                        "explanation": "A sortkey compound com `data_id` mantém as linhas de cada período juntas nos blocos, e o filtro de faixa pula o resto do disco. DISTKEY decide nó e não ordem no disco, e interleaved custa mais caro pra manter sem ganho quando o filtro é fixo em data.",
                        "options": [
                            {
                                "text": "SORTKEY compound com data_id",
                                "isCorrect": true
                            },
                            {
                                "text": "DISTKEY por data_id na tabela fato",
                                "isCorrect": false
                            },
                            {
                                "text": "SORTKEY interleaved em todas as colunas",
                                "isCorrect": false
                            },
                            {
                                "text": "DISTSTYLE EVEN na tabela fato",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "O histórico com 5 anos e 80 TB está em Parquet no S3. Consultas mensais juntam esse histórico com a fato recente que já vive no Redshift, e carregar tudo pro cluster custaria armazenamento e janela de carga. Qual abordagem atende?",
                        "difficulty": "medio",
                        "explanation": "O Spectrum consulta a tabela externa no S3 no mesmo SQL que toca a tabela local, sem carregar o histórico pro cluster. O COPY noturno duplicaria 80 TB de armazenamento gerenciado, e exportar o Redshift inverte o problema.",
                        "options": [
                            {
                                "text": "Tabela externa consultada com Spectrum no mesmo SQL",
                                "isCorrect": true
                            },
                            {
                                "text": "COPY do histórico inteiro pro cluster toda noite",
                                "isCorrect": false
                            },
                            {
                                "text": "Exportar o Redshift pro S3 e consultar só no Athena",
                                "isCorrect": false
                            },
                            {
                                "text": "Criar um segundo cluster só para o histórico",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "A fato de vendas joyna o dia inteiro com `dim_produto` (o maior join do warehouse) e também com `dim_loja`, pequena com 200 linhas usada em vários painéis. Qual combinação de distribuição melhora as duas junções?",
                        "difficulty": "dificil",
                        "explanation": "Distribuir a fato por `produto_id` co-localiza o join grande sem movimento de rede, e DISTSTYLE ALL replica a dimensão pequena em todos os nós, servindo qualquer fato. EVEN redistribui os dois lados em cada join, e sortkey ordena o disco sem decidir em que nó a linha mora.",
                        "options": [
                            {
                                "text": "DISTKEY produto_id na fato e DISTSTYLE ALL na dim_loja",
                                "isCorrect": true
                            },
                            {
                                "text": "DISTKEY data_id na fato e recriar as dimensões a cada carga",
                                "isCorrect": false
                            },
                            {
                                "text": "DISTSTYLE EVEN na fato e nas duas dimensões de uma vez",
                                "isCorrect": false
                            },
                            {
                                "text": "SORTKEY produto_id na fato e nas duas dimensões juntas",
                                "isCorrect": false
                            }
                        ]
                    }
                ]
            },
            {
                "titulo": "DynamoDB para dados",
                "blocks": [
                    {
                        "type": "text",
                        "value": "# DynamoDB para dados\n\nO DynamoDB é o banco NoSQL da AWS pra dados operacionais: latência de milissegundo em qualquer escala, acesso por chave e schema por item. No trabalho do engenheiro de dados ele aparece como origem de eventos, via streams, e como loja de lookup de baixíssima latência. A prova cobra o desenho da chave, os índices e o modelo de capacidade."
                    },
                    {
                        "type": "quote",
                        "value": "Três decisões dominam a prova de DynamoDB: **o desenho da chave** (que define as partições), **GSI contra LSI** (novo padrão de acesso) e **sob demanda contra provisionada** (padrão de tráfego). Leitura eventual x forte decide custo."
                    },
                    {
                        "type": "text",
                        "value": "## 1. Chave de partição, sort key e item\n\nA tabela tem uma **chave de partição** (partition key), opcionalmente seguida de uma **sort key**: o par forma a chave primária. O valor da chave de partição passa por hash e decide em qual partição física o item mora; a sort key ordena os itens dentro da mesma partição.\n\nO **item** é o registro: atributos próprios, schema flexível, até 400 KB. `GetItem` busca pela chave inteira, `Query` busca por partição com condição na sort key, e `Scan` varre a tabela toda, que é o anti padrão que as questões adoram apontar."
                    },
                    {
                        "type": "text",
                        "value": "## 2. GSI e LSI\n\nO acesso direto pelo DynamoDB é um só: a chave primária. Pra acessar por outro ângulo existe índice secundário:\n\n- **GSI (Global Secondary Index)**: partição e ordenação quaisquer, podendo repetir as da tabela. Atende qualquer padrão de acesso novo; a replicação é eventualmente consistente e o índice tem capacidade própria.\n- **LSI (Local Secondary Index)**: mesma chave de partição da tabela, outra sort key. Permite leitura fortemente consistente, mas os itens de um mesmo valor de chave de partição não podem passar de 10 GB.\n\nRegra de bolso: trocar completamente o ângulo de consulta é GSI; refinar a consulta dentro da mesma partição é LSI."
                    },
                    {
                        "type": "table",
                        "value": "[[\"Aspecto\",\"GSI\",\"LSI\"],[\"Chave de partição\",\"pode ser outra\",\"igual à da tabela\"],[\"Leitura fortemente consistente\",\"não, eventual\",\"sim\"],[\"Limite por valor de chave\",\"sem vínculo com a tabela\",\"10 GB de itens\"],[\"Caso típico\",\"consultar por outro atributo\",\"ordenar a mesma partição\"]]"
                    },
                    {
                        "type": "text",
                        "value": "## 3. Capacidade: sob demanda contra provisionada\n\n- **Sob demanda (on-demand)**: paga por requisição de leitura e escrita. Tráfego imprevisível ou esporádico, aplicação nova sem histórico de uso.\n- **Provisionada com auto scaling**: define RCU e WCU alvo, e o auto scaling sobe e desce a capacidade conforme a utilização. Tráfego previsível e constante sai mais barato.\n\nOs dois erros clássicos: provisionar pro pico e pagar pico 24 horas por dia, e deixar sob demanda um tráfego estável e alto, pagando caro por requisição."
                    },
                    {
                        "type": "text",
                        "value": "## 4. Hot partition: a chave mal escolhida\n\nPartição quente acontece quando a chave concentra o tráfego: `status` como chave de partição espalha o dataset em meia dúzia de valores, e toda aplicação que lê `status = aberto` cai na mesma partição, com throttling mesmo sob tráfego modesto.\n\nA correção é desenho, não capacidade: chave de alta cardinalidade (`pedido_id`, `usuario_id`) ou chave composta que espalhe e ordene (partição por `usuario_id`, ordenação por `data_pedido`). O prefixo aleatório é o remédio extremo pra diluir chaves famosas demais."
                    },
                    {
                        "type": "text",
                        "value": "## 5. Streams do DynamoDB\n\nO **DynamoDB Streams** captura as mudanças de item (insert, modify, remove) num log ordenado por chave, retido por 24 horas. É a ponte do operacional pro analítico: uma Lambda consumindo o stream e gravando no S3 ou entregando por Data Firehose, ou a replicação pra outro destino.\n\nQuestão que diz \"levar cada mudança do DynamoDB pro pipeline em quase tempo real\" aponta pro stream, nunca pro Scan agendado."
                    },
                    {
                        "type": "text",
                        "value": "## 6. Consistência de leitura\n\nLeitura **eventualmente consistente** reflete a escrita depois de instantes; a leitura **fortemente consistente** reflete a última escrita confirmada, e consome o dobro da capacidade da eventual. Padrão de prova: painel e analytics toleram eventual; cobrança e estoque crítico pedem forte."
                    },
                    {
                        "type": "code",
                        "value": "```python\nimport boto3\nfrom boto3.dynamodb.conditions import Key\n\ndynamodb = boto3.resource(\"dynamodb\", region_name=\"sa-east-1\")\ntabela = dynamodb.Table(\"pedidos\")\n\n# Chave composta: usuario_id espalha partições, data_pedido ordena\ntabela.put_item(Item={\n    \"usuario_id\": \"u-8412\",\n    \"data_pedido\": \"2026-12-04T09:15:00\",\n    \"status\": \"aberto\",\n    \"valor\": 259.90,\n})\n\n# Query na partição, sem Scan\nresp = tabela.query(\n    KeyConditionExpression=\n        Key(\"usuario_id\").eq(\"u-8412\")\n        & Key(\"data_pedido\").begins_with(\"2026-12\")\n)\nprint(resp[\"Count\"])\n```"
                    },
                    {
                        "type": "text",
                        "value": "## 7. Resumo da aula\n\n- A chave de partição espalha o dado; a sort key ordena dentro da partição; Scan é o anti padrão.\n- GSI muda o ângulo de consulta com consistência eventual; LSI refina a mesma partição e permite leitura forte.\n- Sob demanda pra tráfego imprevisível; provisionada com auto scaling pra tráfego previsível.\n- Hot partition se corrige com chave de alta cardinalidade; streams alimentam o pipeline em quase tempo real.\n- Leitura forte custa o dobro da eventual em capacidade consumida."
                    }
                ],
                "questions": [
                    {
                        "statement": "Uma aplicação nova começou a operar sem histórico de tráfego: cargas imprevisíveis e picos raros. O time quer evitar throttling sem provisionar capacidade fixa. Qual modo de capacidade atende?",
                        "difficulty": "facil",
                        "explanation": "O modo sob demanda cobra por requisição e absorve qualquer pico sem provisionamento, ideal quando não há histórico. A provisionada com auto scaling exige uma meta e reage com atraso, e a fixa no pico paga capacity ociosa o resto do dia.",
                        "options": [
                            {
                                "text": "Sob demanda",
                                "isCorrect": true
                            },
                            {
                                "text": "Provisionada com auto scaling",
                                "isCorrect": false
                            },
                            {
                                "text": "Provisionada fixa no valor de pico",
                                "isCorrect": false
                            },
                            {
                                "text": "Provisionada com DAX na frente",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "O time precisa consultar pedidos pelo email do cliente, atributo que não faz parte da chave primária, e consistência eventual é aceitável. O que criar?",
                        "difficulty": "facil",
                        "explanation": "Um GSI com email como chave de partição atende o novo padrão de acesso, aceitando consistência eventual. O LSI mantém a chave de partição original e não serve pra trocar o ângulo, e Scan com filtro varre a tabela inteira.",
                        "options": [
                            {
                                "text": "Um GSI com chave de partição no email",
                                "isCorrect": true
                            },
                            {
                                "text": "Um LSI mantendo a chave de partição original",
                                "isCorrect": false
                            },
                            {
                                "text": "Scan com filtro por email em horário de folga",
                                "isCorrect": false
                            },
                            {
                                "text": "Tabela duplicada indexada por email",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Uma tabela usa `status` (aberto, pago, cancelado) como chave de partição e sofre throttling nas leituras de `aberto` mesmo com tráfego modesto. Qual a causa e a correção?",
                        "difficulty": "medio",
                        "explanation": "A chave de baixa cardinalidade concentra quase todo o tráfego numa partição, o hot partition, e a saída é redesenhar com chave de alta cardinalidade. Nem consistência de leitura nem tamanho de item causam throttling seletivo, e auto scaling não divide uma partição única.",
                        "options": [
                            {
                                "text": "A chave de partição concentra o tráfego; redesenhar com alta cardinalidade",
                                "isCorrect": true
                            },
                            {
                                "text": "A tabela exige leitura fortemente consistente em todas as consultas de leitura",
                                "isCorrect": false
                            },
                            {
                                "text": "O tamanho do item passou dos 400 KB e a partição parou de dividir o dado",
                                "isCorrect": false
                            },
                            {
                                "text": "O DynamoDB dividiu pouco a tabela porque o auto scaling está desligado hoje",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Cada mudança de item na tabela de pedidos precisa chegar ao lake em quase tempo real pra alimentar painéis. Qual é o ponto de partida da integração?",
                        "difficulty": "medio",
                        "explanation": "O DynamoDB Streams entrega cada mudança de item num log ordenado, que uma Lambda ou o Data Firehose consume em direção ao S3. Scan agendado perde mudanças intermediárias e lê a tabela inteira, e consistência de leitura não move dado pro pipeline.",
                        "options": [
                            {
                                "text": "Consumir o DynamoDB Streams com Lambda ou Firehose",
                                "isCorrect": true
                            },
                            {
                                "text": "Rodar um Scan completo agendado a cada minuto na tabela",
                                "isCorrect": false
                            },
                            {
                                "text": "Habilitar leitura fortemente consistente no painel de análise",
                                "isCorrect": false
                            },
                            {
                                "text": "Replicar com jobs noturnos de COPY a partir do Redshift",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Numa tabela com capacidade provisionada, como se compara o consumo de uma leitura fortemente consistente com o de uma leitura eventualmente consistente do mesmo item de 8 KB?",
                        "difficulty": "dificil",
                        "explanation": "A leitura fortemente consistente consome o dobro da capacidade da eventualmente consistente, refletindo a última escrita confirmada em vez de um estado de instantes atrás. O modo de consistência não zera nem mantém o consumo, e a eventual é a mais barata das duas.",
                        "options": [
                            {
                                "text": "O dobro: a leitura forte consome o dobro da capacidade",
                                "isCorrect": true
                            },
                            {
                                "text": "A metade: a leitura forte custa metade da eventualmente consistente",
                                "isCorrect": false
                            },
                            {
                                "text": "O mesmo valor: o modo de consistência não altera o consumo de capacidade",
                                "isCorrect": false
                            },
                            {
                                "text": "Zero: leitura forte de item pequeno não consome RCU da tabela",
                                "isCorrect": false
                            }
                        ]
                    }
                ]
            },
            {
                "titulo": "Aurora, RDS e zero-ETL",
                "blocks": [
                    {
                        "type": "text",
                        "value": "# Aurora, RDS e zero-ETL\n\nO warehouse e o lake são pra análise; a operação do negócio roda em bancos transacionais. O papel do engenheiro de dados é levar o dado do transacional pro analítico sem atrapalhar a operação, e a AWS oferece dois caminhos: pipeline próprio com DMS ou integração gerida com zero-ETL."
                    },
                    {
                        "type": "quote",
                        "value": "A prova cobra a fronteira: **Aurora e RDS pra transacional (OLTP), Redshift e o lake pra analítico (OLAP)**. E cobra a escolha do transporte: **DMS** pra origens variadas e transformações suas, **zero-ETL** pra Aurora pra Redshift com mínimo de peças."
                    },
                    {
                        "type": "text",
                        "value": "## 1. O papel transacional\n\nSistema de pedido, checkout, cadastro: muitas transações pequenas, ACID, latência de milissegundos. É o mundo **OLTP**, território do **RDS** (MySQL, PostgreSQL, MariaDB, Oracle e SQL Server) e do **Aurora** (compatível com MySQL e PostgreSQL).\n\nRodar agregação gigante sobre a base transacional, com BI varrendo a mesma máquina que processa checkout, degrada a operação. Por isso o dado viaja pra um warehouse antes da análise: separar OLTP de OLAP é decisão de arquitetura, não gosto pessoal."
                    },
                    {
                        "type": "text",
                        "value": "## 2. RDS e Aurora: o que muda\n\nO RDS gerencia a instância do banco: patch, backup, alta disponibilidade com implantação multi-AZ. O Aurora vai além: computação e armazenamento separados, com um storage que cresce automaticamente conforme o dado, e réplicas de leitura que compartilham esse storage.\n\nQuando a origem do pipeline é transacional e a empresa já está no MySQL ou PostgreSQL, Aurora é o candidato padrão; o RDS cobre os motores que o Aurora não tem."
                    },
                    {
                        "type": "text",
                        "value": "## 3. CDC com DMS\n\nO **AWS DMS** migra e replica: executa a carga completa (**full load**) e, com change data capture (**CDC**), aplica as mudanças contínuas lidas do log da origem (insert, update, delete) no alvo. Uma tarefa contínua mantém S3 ou Redshift atualizados com defasagem de minutos.\n\nO DMS brilha na variedade: Oracle on-premises, SQL Server, PostgreSQL auto gerenciado, origens e alvos que nenhuma integração nativa cobre. A contrapartida: a instância de replicação, a tarefa e o monitoramento são seus."
                    },
                    {
                        "type": "text",
                        "value": "## 4. Zero-ETL Aurora pra Redshift\n\nA integração **zero-ETL** leva dado do Aurora MySQL ou PostgreSQL pro Redshift quase em tempo real **sem pipeline seu no meio**: a AWS cuida da replicação, e o dado chega num banco de dados dedicado do Redshift, pronto pra consultar e cruzar com o resto do warehouse. Não há Glue, nem Lambda, nem instância de replicação pra operar; permissões e governança continuam sendo suas.\n\nÉ a resposta quando origem e destino são exatamente os serviços suportados, o requisito é defasagem de minutos e o time quer o mínimo de peças próprias. Não é a resposta quando a origem é outro motor ou quando o caminho precisa de transformação personalizada."
                    },
                    {
                        "type": "text",
                        "value": "## 5. Aurora Serverless v2\n\nO **Aurora Serverless v2** escala a capacidade do banco em **ACUs**, de frações de unidade até 256, acompanhando a carga em contínuo, e cobra pela capacidade usada no segundo. Workload variável, ambiente de demo que quase não roda de madrugada e picos imprevisíveis são o caso de uso.\n\nDiferente da primeira versão, o ajuste acontece sem interromper as conexões abertas. E, com a capacidade mínima fixada em 0 ACU, o banco também pausa sozinho após o intervalo de inatividade configurado e retoma quando chega conexão, em cerca de 15 segundos na retomada típica, o que remove a espera da primeira conexão depois de inatividade."
                    },
                    {
                        "type": "table",
                        "value": "[[\"Cenário\",\"Ferramenta\",\"Por quê\"],[\"Oracle on-premises pro Redshift\",\"DMS com CDC\",\"origem fora das integrações nativas\"],[\"Aurora MySQL ou PostgreSQL pro Redshift em minutos\",\"zero-ETL\",\"replicação gerida pela AWS\"],[\"Defasagem de minutos com time enxuto\",\"zero-ETL\",\"sem peças próprias pra operar\"],[\"Transformação pesada no caminho\",\"DMS e depois Glue\",\"zero-ETL não transforma\"]]"
                    },
                    {
                        "type": "quote",
                        "value": "Decore a régua: **origem suportada e sem transformação no meio é zero-ETL; qualquer coisa além disso é DMS, com Glue quando precisar transformar.** E análise pesada nunca roda no transacional de produção."
                    },
                    {
                        "type": "text",
                        "value": "## 6. Resumo da aula\n\n- Transacional é Aurora e RDS; analítico é Redshift e lake; a análise pesada nunca roda no primário de produção.\n- DMS: full load mais CDC pra origens variadas; instância de replicação e monitoramento são seus.\n- Zero-ETL: Aurora pra Redshift gerido pela AWS, defasagem de minutos, mínimo de operação.\n- Aurora Serverless v2: ACUs que escalam com a carga e cobrança por uso no segundo."
                    }
                ],
                "questions": [
                    {
                        "statement": "O time quer rodar agregações pesadas de histórico sobre dados de pedidos que hoje vivem num Aurora MySQL de produção. Onde a análise deve rodar?",
                        "difficulty": "facil",
                        "explanation": "A análise pertence ao warehouse: um Redshift alimentado pelo Aurora concentra a varredura longe do OLTP. Consultar o primário do Aurora degrada o checkout, e o DynamoDB atende acesso por chave, não agregação de BI.",
                        "options": [
                            {
                                "text": "Num Redshift alimentado pelo Aurora",
                                "isCorrect": true
                            },
                            {
                                "text": "Direto no Aurora, consultando a instância primária",
                                "isCorrect": false
                            },
                            {
                                "text": "No DynamoDB com capacidade sob demanda",
                                "isCorrect": false
                            },
                            {
                                "text": "Num OpenSearch alimentado pelo Aurora",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "A empresa roda Aurora MySQL e precisa do dado no Redshift com defasagem de minutos, com time enxuto e sem manter infraestrutura de replicação. Qual escolha?",
                        "difficulty": "medio",
                        "explanation": "O zero-ETL Aurora para Redshift é exatamente o par suportado, com a replicação gerida pela AWS e nenhuma peça própria no meio. O DMS com tarefa contínua atenderia, mas exige instância de replicação e monitoramento que o cenário quer evitar.",
                        "options": [
                            {
                                "text": "Integração zero-ETL Aurora para Redshift",
                                "isCorrect": true
                            },
                            {
                                "text": "Tarefa contínua de DMS com instância de replicação",
                                "isCorrect": false
                            },
                            {
                                "text": "Glue job incremental agendado de hora em hora",
                                "isCorrect": false
                            },
                            {
                                "text": "Data Firehose entregando as mudanças no Redshift",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "A origem dos dados é um Oracle on-premises e o alvo é uma zona do S3, com as mudanças contínuas replicadas após a carga inicial. Qual serviço atende?",
                        "difficulty": "medio",
                        "explanation": "O DMS executa o full load e mantém o CDC contínuo lendo o log do Oracle, entregando no S3. O zero-ETL não cobre essa origem, o AppFlow é pra aplicações SaaS e o Kinesis não se instala como capturador de log de banco.",
                        "options": [
                            {
                                "text": "DMS com carga completa e CDC contínuo",
                                "isCorrect": true
                            },
                            {
                                "text": "Integração zero-ETL apontando o Oracle pro S3",
                                "isCorrect": false
                            },
                            {
                                "text": "AppFlow agendado do Oracle direto pro S3",
                                "isCorrect": false
                            },
                            {
                                "text": "Kinesis Data Streams instalado dentro do Oracle",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Qual variante do Aurora escala a capacidade em ACUs conforme a carga, cobrando pela capacidade efetivamente usada, sem ninguém gerenciar tamanho de instância?",
                        "difficulty": "facil",
                        "explanation": "O Aurora Serverless v2 escala as ACUs com a carga e cobra pela capacidade usada no segundo, sem dimensionamento manual. Aurora provisionado e RDS com sizing manual exigem estimar pico, e o DynamoDB troca de modelo de dados, não de escala do relacional.",
                        "options": [
                            {
                                "text": "Aurora Serverless v2",
                                "isCorrect": true
                            },
                            {
                                "text": "Aurora provisionado com réplica de leitura sobressalente",
                                "isCorrect": false
                            },
                            {
                                "text": "RDS MySQL com dimensionamento manual da instância",
                                "isCorrect": false
                            },
                            {
                                "text": "DynamoDB com tabela global em duas regiões",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "A empresa vai consolidar no Redshift dados de um Aurora MySQL e de um SQL Server legado, com deduplicação e padronização no caminho. Qual desenho atende os dois lados?",
                        "difficulty": "dificil",
                        "explanation": "O DMS cobre as duas origens com full load e CDC, e o Glue aplica a deduplicação e a padronização antes de gravar no warehouse. O zero-ETL não cobre o SQL Server e não transforma nada no caminho, e snapshot restaurado congela o dado no instante da cópia.",
                        "options": [
                            {
                                "text": "DMS pras duas origens e transformação no Glue",
                                "isCorrect": true
                            },
                            {
                                "text": "Zero-ETL pras duas origens direto no Redshift",
                                "isCorrect": false
                            },
                            {
                                "text": "Zero-ETL pro Aurora e Scan do SQL Server no Athena",
                                "isCorrect": false
                            },
                            {
                                "text": "Snapshots noturnos dos dois bancos restaurados no Redshift",
                                "isCorrect": false
                            }
                        ]
                    }
                ]
            },
            {
                "titulo": "Modelagem: esquema estrela, SCD e agregados",
                "blocks": [
                    {
                        "type": "text",
                        "value": "# Modelagem: esquema estrela, SCD e agregados\n\nEscolhido o armazenamento, falta decidir a forma do dado: quais tabelas existem, que história elas contam e o que pode ser pré-calculado. A modelagem dimensional é o vocabulário que a prova usa em quase toda questão de warehouse, e SCD é o detalhe que separa histórico rastreável de passado reescrito."
                    },
                    {
                        "type": "quote",
                        "value": "**Fato guarda o evento com as medidas; dimensão guarda o contexto com os atributos.** Estrela denormaliza dimensões pra poucos joins; SCD2 guarda histórico com `valida_de` e `valida_ate`; agregado pré-calcula o que o painel repete todo dia."
                    },
                    {
                        "type": "text",
                        "value": "## 1. Fato e dimensão\n\nA **tabela de fato** registra eventos: uma venda, um acesso, uma entrega. Tem colunas numéricas **aditivas** (valor, quantidade) pra somar e **chaves estrangeiras** pras dimensões. Cresce linear, uma linha por evento, e concentra a maior parte do volume.\n\nA **tabela de dimensão** descreve o contexto: produto, cliente, loja, tempo. Atributos descritivos, texto, cardinalidade pequena comparada à fato. A `dim_tempo` é a única que se gera na mão, dia a dia, com calendário e feriados."
                    },
                    {
                        "type": "text",
                        "value": "## 2. Estrela contra snowflake\n\nNo **esquema estrela**, a fato fica no centro e as dimensões ao redor, **desnormalizadas**: `dim_produto` carrega categoria e departamento na mesma linha. No **snowflake**, as dimensões se normalizam em níveis (`dim_categoria` separada de `dim_produto`) e a consulta precisa de joins encadeados a mais.\n\nO warehouse prefere estrela: menos joins, menos blocos varridos, BI mais rápido, ao custo de redundância de armazenamento. É a troca certa quando disco é barato e tempo de consulta é caro; o snowflake se justifica quando a dimensão é enorme e os níveis se repetem demais."
                    },
                    {
                        "type": "table",
                        "value": "[[\"Aspecto\",\"Estrela\",\"Snowflake\"],[\"Dimensões\",\"desnormalizadas\",\"normalizadas em níveis\"],[\"Joins por consulta\",\"poucos\",\"mais encadeados\"],[\"Armazenamento\",\"redundância maior\",\"redundância menor\"],[\"Cenário típico\",\"BI e warehouse\",\"dimensões enormes e repetidas\"]]"
                    },
                    {
                        "type": "text",
                        "value": "## 3. SCD tipo 1 e tipo 2\n\nDimensão muda: o cliente muda de cidade, o produto muda de categoria. **Slowly Changing Dimension (SCD)** decide o que fazer com a mudança:\n\n- **Tipo 1 (sobrescreve)**: atualiza o atributo e esquece o passado. Sem histórico; a fato de ontem passa a enxergar o valor novo, retroativo e sem aviso.\n- **Tipo 2 (versiona)**: cria uma linha nova com o valor novo e marca a vigência. A história fica: a venda de ontem pertence à versão antiga da dimensão.\n\nA implementação clássica do tipo 2 usa as colunas `valida_de` e `valida_ate` (mais uma flag de versão atual): a versão ativa tem `valida_ate` nulo ou sentinela, e a consulta que quer o contexto na época do fato joina por faixa de datas."
                    },
                    {
                        "type": "code",
                        "value": "```sql\n-- Dimensão cliente com histórico (SCD tipo 2)\nCREATE TABLE dim_cliente (\n    cliente_sk   BIGINT IDENTITY,\n    cliente_id   BIGINT,\n    cidade       VARCHAR(120),\n    valida_de    DATE,\n    valida_ate   DATE,\n    versao_atual BOOLEAN DEFAULT TRUE\n);\n\n-- Versão vigente na data da venda (e não a versão de hoje)\nSELECT f.venda_id, f.valor_total, d.cidade\nFROM fat_vendas f\nJOIN dim_cliente d\n  ON d.cliente_id = f.cliente_id\n AND f.data_id >= d.valida_de\n AND f.data_id <  COALESCE(d.valida_ate, '9999-12-31');\n```"
                    },
                    {
                        "type": "text",
                        "value": "## 4. Agregados: quando pré-calcular\n\nConsultar a fato crua toda vez que o painel abre é caro. O **agregado** pré-computa a resposta comum: `vendas_dia_regiao` com uma linha por dia e região em vez de uma linha por item vendido.\n\nPré-calcular vale quando o padrão de consulta é **repetitivo e conhecido** (painel fixo, relatório diário) e a granularidade exigida é estável. Não vale quando a análise é exploratória, os filtros variam demais ou o dado ainda muda a cada carga, correndo o agregado velho mentir. A regra: agregado serve leitura repetida; fato crua serve pergunta nova."
                    },
                    {
                        "type": "quote",
                        "value": "Questão de SCD traduzida: \"preciso saber como o atributo estava na data do fato\" é tipo 2; \"só o valor atual interessa\" é tipo 1. Questão de agregado: \"o mesmo cálculo roda toda hora pro mesmo painel\" é pré-computar."
                    },
                    {
                        "type": "text",
                        "value": "## 5. Resumo da aula\n\n- Fato: evento, medidas aditivas, chaves pras dimensões. Dimensão: contexto, atributos descritivos.\n- Estrela denormaliza e acelera BI; snowflake normaliza e adiciona joins.\n- SCD1 sobrescreve sem histórico; SCD2 versiona com `valida_de` e `valida_ate`.\n- Agregado pré-calcula leitura repetitiva; análise exploratória fica na fato crua."
                    }
                ],
                "questions": [
                    {
                        "statement": "Num warehouse de varejo, qual das tabelas abaixo é a tabela de fato?",
                        "difficulty": "facil",
                        "explanation": "A fato registra eventos com medidas aditivas: uma linha por item vendido, com quantidade e valor pra somar. As outras são dimensões, descrevendo produto, loja e calendário, o contexto em que o evento acontece.",
                        "options": [
                            {
                                "text": "itens_venda: uma linha por item vendido com quantidade e valor",
                                "isCorrect": true
                            },
                            {
                                "text": "dim_produto: nome, categoria, marca e fornecedor de cada produto",
                                "isCorrect": false
                            },
                            {
                                "text": "dim_loja: endereço, bandeira e gerente de cada loja ativa",
                                "isCorrect": false
                            },
                            {
                                "text": "dim_tempo: uma linha por dia do calendário com feriados",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Por que o esquema estrela é o padrão de warehouse contra o snowflake?",
                        "difficulty": "facil",
                        "explanation": "A estrela mantém as dimensões desnormalizadas, o que reduz o número de joins de cada consulta de BI e acelera a leitura, pagando com redundância de armazenamento. Normalização é objetivo de banco transacional, não de warehouse, e a estrela não elimina fatos nem dimensões.",
                        "options": [
                            {
                                "text": "Menos joins nas consultas, com dimensões denormalizadas",
                                "isCorrect": true
                            },
                            {
                                "text": "Garante a terceira forma normal em todas as tabelas do modelo",
                                "isCorrect": false
                            },
                            {
                                "text": "Elimina a necessidade de uma tabela de tempo no warehouse",
                                "isCorrect": false
                            },
                            {
                                "text": "Reduz o número de fatos armazenados por evento de negócio",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "`dim_cliente` usa SCD tipo 2 com `valida_de` e `valida_ate`. Qual condição de join devolve a versão do cliente vigente na data da venda?",
                        "difficulty": "medio",
                        "explanation": "O join pela chave de negócio mais a faixa de vigência, com `valida_ate` nulo tratado como sentinela, pega exatamente a versão que estava ativa quando o fato ocorreu. Filtrar só a versão atual reescreve o passado, e igualar `valida_de` à data da venda quase nunca casa com nada.",
                        "options": [
                            {
                                "text": "A data da venda entre `valida_de` e `COALESCE(valida_ate, sentinela)`",
                                "isCorrect": true
                            },
                            {
                                "text": "Join só por cliente_id pegando a linha de maior valida_de da dimensão",
                                "isCorrect": false
                            },
                            {
                                "text": "Filtrar valida_ate nulo, pois só a versão atual interessa na análise",
                                "isCorrect": false
                            },
                            {
                                "text": "Comparar a flag de versão atual com a data da venda convertida",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "O RH precisa reconstituir o cargo de cada colaborador mês a mês nos últimos 5 anos; o atributo cargo muda na `dim_colaborador`. Qual SCD atende?",
                        "difficulty": "medio",
                        "explanation": "Reconstruir o atributo como ele estava em cada época exige versões com vigência, o SCD tipo 2. O tipo 1 sobrescreve o cargo e apaga o passado, e backup mensal não é consultável como dimensão integrada ao modelo.",
                        "options": [
                            {
                                "text": "Tipo 2, com vigência por faixa de datas",
                                "isCorrect": true
                            },
                            {
                                "text": "Tipo 1, atualizando o cargo e seguindo em frente",
                                "isCorrect": false
                            },
                            {
                                "text": "Tipo 1 com backup mensal da tabela de dimensão",
                                "isCorrect": false
                            },
                            {
                                "text": "Nenhum: atributo histórico vive na fato, nunca na dimensão",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "O painel do CFO leva 40 segundos varrendo dois anos de fato a cada abertura; as consultas dele são sempre por dia e região; os analistas ad hoc também usam a fato crua com filtros variados. O que fazer?",
                        "difficulty": "dificil",
                        "explanation": "O padrão do painel é repetitivo e de granularidade fixa, então uma tabela agregada por dia e região o serve em milissegundos, mantendo a fato crua disponível pros analistas. Descartar a fato crua mata a análise exploratória, e SCD2 e snowflake resolvem problemas de dimensão, não de varredura repetida.",
                        "options": [
                            {
                                "text": "Tabela agregada por dia e região só pro painel, mantendo a fato crua",
                                "isCorrect": true
                            },
                            {
                                "text": "Descartar a fato crua e manter apenas o agregado atualizado no warehouse",
                                "isCorrect": false
                            },
                            {
                                "text": "Aplicar SCD2 na fato pra versionar cada abertura do painel do CFO",
                                "isCorrect": false
                            },
                            {
                                "text": "Snowflakar as dimensões pra reduzir o tamanho da tabela de fatos",
                                "isCorrect": false
                            }
                        ]
                    }
                ]
            }
        ]
    },
    {
        "titulo": "Módulo 5 - Operação do pipeline",
        "aulas": [
            {
                "titulo": "Observabilidade com CloudWatch e OpenTelemetry",
                "blocks": [
                    {
                        "type": "text",
                        "value": "# Observabilidade com CloudWatch e OpenTelemetry\n\nPipeline que ninguém enxerga é pipeline que falha em silêncio. Operar dados é saber, a todo momento, o que entrou, o que foi processado, o que falhou e por quê. Esta aula monta a caixa de ferramentas de observabilidade da AWS e mostra como a prova cobra cada peça."
                    },
                    {
                        "type": "quote",
                        "value": "Associação que a prova cobra direto: **métricas e alarmes vivem no CloudWatch**, logs de Glue e Lambda ficam em **log groups**, e a instrumentação de traces hoje é **OpenTelemetry com ADOT**, a distribuição da AWS."
                    },
                    {
                        "type": "text",
                        "value": "## 1. Os três pilares\n\n- **Métricas**: números com timestamp, baratos de coletar, ideais pra detectar desvio. Exemplos: `Errors` da Lambda, métricas de execução do Glue, entrega do Firehose.\n- **Logs**: o texto detalhado do que aconteceu, um log group por job ou função, pesquisável com uma linguagem de consulta.\n- **Traces**: a jornada de um evento pelo pipeline, com o tempo gasto em cada salto entre serviços.\n\nNa rotina, você começa pelas métricas e alarmes, desce pros logs quando algo dispara e abre traces quando a pergunta é onde o tempo foi embora."
                    },
                    {
                        "type": "text",
                        "value": "## 2. Métricas e alarmes no CloudWatch\n\nTodo serviço de dados publica métricas no **Amazon CloudWatch** sem código: o Glue emite métricas de execução por job, o Data Firehose emite entrega e throttling, o Kinesis emite `IncomingRecords` e idade do iterador, a Lambda emite `Errors`, `Duration` e `Throttles`.\n\nO **alarme** transforma métrica em ação: um CloudWatch Alarm observa a métrica por período e notifica um tópico **SNS** quando cruza o limiar. Cobertura mínima de pipeline:\n\n- falha de job do Glue ou taxa de erro da Lambda acima de zero;\n- `DeliveryToS3.DataFreshness` do Firehose alto, sinal de dado atrasando no lake;\n- idade do iterador do Kinesis subindo, sinal de consumidor não acompanhando.\n\nMétrica de negócio também é métrica: registros processados por hora, emitida pelo código com `put_metric_data`, revela queda silenciosa de volume que nenhuma métrica técnica mostra."
                    },
                    {
                        "type": "text",
                        "value": "## 3. Logs: log groups, Insights e subscribe\n\nCada job do Glue e cada função Lambda tem um **log group** no CloudWatch Logs, com um **log stream** por execução. O log group de output dos jobs do Glue, por exemplo, é `/aws-glue/jobs/output`.\n\n- **Logs Insights**: consulta os logs com linguagem própria, filtrando por nível, período e padrão.\n- **Métrica a partir de log**: um **metric filter** conta ocorrências de um padrão, como `ERROR`, e vira métrica com alarme.\n- **Subscribe**: um **subscription filter** encadeia o log group num destino (Kinesis Data Streams, Data Firehose ou Lambda), base da centralização de logs de várias contas num único bucket.\n\nPadrão clássico de prova: log groups de muitas contas escoando por subscribe pra um Data Firehose que grava num bucket central, consultado depois no Athena."
                    },
                    {
                        "type": "code",
                        "value": "```bash\naws logs start-query \\\n  --log-group-name /aws-glue/jobs/output \\\n  --start-time 1764547200 --end-time 1764633600 \\\n  --query-string 'fields @timestamp, @message\n| filter @message like /ERROR/\n| sort @timestamp desc\n| limit 20'\n```"
                    },
                    {
                        "type": "code",
                        "value": "```bash\n# Alarme sobre métrica de negócio emitida pelo próprio pipeline\naws cloudwatch put-metric-alarm \\\n  --alarm-name vendas-registros-zero \\\n  --namespace MeuPipeline/Vendas \\\n  --metric-name RegistrosProcessados \\\n  --statistic Sum --period 3600 --evaluation-periods 1 \\\n  --threshold 1 --comparison-operator LessThanThreshold \\\n  --alarm-actions arn:aws:sns:sa-east-1:111122223333:alerta-pipeline\n```"
                    },
                    {
                        "type": "text",
                        "value": "## 4. Traces: OpenTelemetry e ADOT\n\nPra ver um evento atravessar função, fila e job, o código precisa ser **instrumentado**. A resposta atual da AWS é o padrão aberto **OpenTelemetry** com a **AWS Distro for OpenTelemetry (ADOT)**, a distribuição mantida pela AWS, que exporta os traces e alimenta o mapa de dependências.\n\nFato de 2026 que a prova pode explorar: o **X-Ray SDK e o daemon estão em manutenção desde 25 de fevereiro, sem data de fim**. Código novo não deve adotá-los; o que existe segue rodando e os **traces continuam visíveis no console do X-Ray**, que permanece a tela de análise de latência e dependências. Mudou o caminho de instrumentação, ADOT em vez do SDK nativo, e não o visualizador.\n\nTradução pra prova: enunciado pedindo instrumentação de traces aponta OpenTelemetry com ADOT; enunciado sobre onde analisar traces aponta o console do X-Ray."
                    },
                    {
                        "type": "quote",
                        "value": "Pegadinha recente: opção que propõe \"instrumentar com o X-Ray SDK\" como caminho novo está desatualizada. Instrumentação é OpenTelemetry com a ADOT; o console do X-Ray segue de pé pra visualizar os traces."
                    },
                    {
                        "type": "text",
                        "value": "## 5. A rotina de quem opera\n\n1. **Toda etapa com alarme**: ingestão, transformação e carga. Sem alarme, a falha é descoberta pelo usuário.\n2. **Ao menos uma métrica de negócio**: volume processado por janela, na frente de qualquer métrica técnica.\n3. **Um dashboard por pipeline**: no CloudWatch, as métricas do caminho inteiro na mesma tela.\n\nA prova costuma dar o sintoma, como \"o time levou horas pra perceber que o job falhou\", e pedir a peça ausente: alarme com notificação via SNS."
                    },
                    {
                        "type": "table",
                        "value": "[[\"Sintoma\",\"Onde olhar primeiro\",\"Ação típica\"],[\"Job falhou e ninguém notou\",\"alarmes do CloudWatch\",\"alarme de falha com SNS\"],[\"Lake atrasado\",\"métricas de entrega do Firehose\",\"revisar buffer e destino\"],[\"Consumidor não acompanha\",\"idade do iterador no Kinesis\",\"mais shards ou concorrência\"],[\"Onde o tempo foi gasto\",\"traces no console do X-Ray\",\"instrumentar com ADOT\"],[\"Volume caiu sem erro\",\"métrica de negócio custom\",\"investigar a origem\"]]"
                    },
                    {
                        "type": "text",
                        "value": "## 6. Resumo da aula\n\n- Métricas e alarmes: CloudWatch, com SNS pra notificar o time.\n- Logs: log group por execução, Logs Insights pra pesquisar, subscribe pra centralizar.\n- Traces: instrumentação com OpenTelemetry com a ADOT; o X-Ray SDK está em manutenção e não é caminho novo; o console do X-Ray segue exibindo.\n- Opere com alarme em toda etapa e pelo menos uma métrica de negócio."
                    }
                ],
                "questions": [
                    {
                        "statement": "Onde o engenheiro consulta os logs que cada execução de um job do AWS Glue produz?",
                        "difficulty": "facil",
                        "explanation": "Jobs do Glue escrevem seus logs em log groups do CloudWatch Logs, um log stream por execução, como o `/aws-glue/jobs/output`. O CloudTrail registra chamadas de API, não o output do job; o catálogo guarda schema; o X-Ray mostra traces.",
                        "options": [
                            {
                                "text": "No CloudWatch Logs, no log group do job",
                                "isCorrect": true
                            },
                            {
                                "text": "No CloudTrail, que registra as chamadas de API",
                                "isCorrect": false
                            },
                            {
                                "text": "No Glue Data Catalog, junto do histórico",
                                "isCorrect": false
                            },
                            {
                                "text": "No Trusted Advisor do console do Glue",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "O time quer ser avisado automaticamente quando a métrica de erros de uma função Lambda ficar acima de zero por dois períodos seguidos. Qual recurso monta o aviso?",
                        "difficulty": "facil",
                        "explanation": "O alarme do CloudWatch observa a métrica por período e notifica via SNS ao cruzar o limiar, exatamente o pedido. O metric filter cria métrica a partir de log, não notifica sozinho; o subscribe move logs de lugar; o dashboard só exibe.",
                        "options": [
                            {
                                "text": "CloudWatch Alarm com ação de tópico SNS",
                                "isCorrect": true
                            },
                            {
                                "text": "Metric filter com exportação diária pro S3",
                                "isCorrect": false
                            },
                            {
                                "text": "Subscribe filter para o Data Firehose",
                                "isCorrect": false
                            },
                            {
                                "text": "Dashboard do CloudWatch com refresh rápido",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Uma aplicação nova que compõe o pipeline precisa propagar traces entre os componentes. Qual caminho a prova considera atual?",
                        "difficulty": "medio",
                        "explanation": "A instrumentação distribuída hoje é OpenTelemetry com a ADOT, que propaga o contexto entre serviços. O CloudTrail registra chamadas de API, métrica custom mede valores e um ID no log ajuda a correlacionar na mão, mas nenhum deles gera trace nem mapa de dependências.",
                        "options": [
                            {
                                "text": "OpenTelemetry com a distribuição da AWS",
                                "isCorrect": true
                            },
                            {
                                "text": "Traces enviados ao CloudTrail da conta",
                                "isCorrect": false
                            },
                            {
                                "text": "Métricas custom no namespace do pipeline",
                                "isCorrect": false
                            },
                            {
                                "text": "Log estruturado com ID de correlação",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Dados chegam atrasados no bucket por um delivery stream do Data Firehose e o time só percebe dias depois, olhando o painel. Qual mudança dá a descoberta imediata?",
                        "difficulty": "medio",
                        "explanation": "A métrica `DeliveryToS3.DataFreshness` mede a idade do dado mais antigo ainda não entregue; um alarme nela avisa o atraso na hora. O tamanho do bucket não revela atraso, o log do job não cobre o Firehose e o trace mostra o código, não a entrega.",
                        "options": [
                            {
                                "text": "Alarme na métrica de entrega do Firehose",
                                "isCorrect": true
                            },
                            {
                                "text": "Alarme em BucketSizeBytes do bucket alvo",
                                "isCorrect": false
                            },
                            {
                                "text": "Log filter contando linhas do job de carga",
                                "isCorrect": false
                            },
                            {
                                "text": "Trace com ADOT no produtor do delivery stream",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Uma empresa roda pipelines em quatro contas e quer todos os logs de execução centralizados num único bucket, em tempo quase real, pra consultar com Athena. Qual mecanismo move os logs dos log groups?",
                        "difficulty": "dificil",
                        "explanation": "O subscription filter entrega os eventos de log em tempo real pra Kinesis, Firehose ou Lambda; com o Firehose gravando no bucket central, o Athena consulta. O CloudTrail registra APIs, não conteúdo de log; crawler não lê log groups; e a exportação com CreateExportTask pode levar horas, não é tempo real.",
                        "options": [
                            {
                                "text": "Subscription filter apontando pro Firehose",
                                "isCorrect": true
                            },
                            {
                                "text": "Trail de organização no CloudTrail",
                                "isCorrect": false
                            },
                            {
                                "text": "Crawler do Glue lendo os log groups",
                                "isCorrect": false
                            },
                            {
                                "text": "Exportação agendada com CreateExportTask",
                                "isCorrect": false
                            }
                        ]
                    }
                ]
            },
            {
                "titulo": "Partições, compactação e small files",
                "blocks": [
                    {
                        "type": "text",
                        "value": "# Partições, compactação e small files\n\nA aula das camadas mostrou partição como endereço do dado e a de formatos mostrou compressão como economia. Aqui as duas ideias voltam aplicadas à operação: como particionar de verdade, como o Athena dispensa a gestão de milhares de partições com projeção, e como defender o pipeline do inimigo silencioso, os small files."
                    },
                    {
                        "type": "quote",
                        "value": "Três sintomas, três remédios que a prova cobra juntos: **varredura demais** pede partição com colunar; **partições demais pra gerenciar** pede projeção do Athena; **arquivos minúsculos demais** pede consolidação e compactação no destino."
                    },
                    {
                        "type": "text",
                        "value": "## 1. O esquema por data, aplicado\n\nO padrão dominante segue `ano/mes/dia`, com hora quando o streaming pede, gravado como pastas `coluna=valor` no S3 e registrado no Glue Data Catalog. Regras operacionais que evitam as doenças clássicas:\n\n- granularidade alinhada à janela de consulta: relatório diário pede partição diária, não horária;\n- cardinalidade moderada: data funciona, `email` ou timestamp puro seriam um desastre de pastas;\n- filtro do SQL casando com a partição: `WHERE ano = 2026 AND mes = 11`."
                    },
                    {
                        "type": "text",
                        "value": "## 2. Projeção de partições do Athena\n\nTabela com anos de dados diários acumula dezenas de milhares de partições. Cada consulta perde tempo carregando esse inventário do catálogo, e alguém precisa criar partição nova todo dia. A **projeção de partições** resolve na definição da tabela: o Athena **calcula** as partições a partir de um padrão declarado (datas, inteiros ou enums), em vez de listar o que o catálogo registra.\n\nGanho duplo: o planejamento fica mais rápido e datas novas funcionam sem `MSCK REPAIR` nem `ADD PARTITION`, porque o padrão já descreve o futuro. É a resposta quando o enunciado reclama de tempo de planejamento alto ou de partições demais pra carregar."
                    },
                    {
                        "type": "code",
                        "value": "```sql\nCREATE EXTERNAL TABLE eventos_prata (\n  device string, tipo string, valor double\n)\nPARTITIONED BY (dt string)\nSTORED AS PARQUET\nLOCATION 's3://meu-lake/prata/eventos/'\nTBLPROPERTIES (\n  'projection.enabled' = 'true',\n  'projection.dt.type' = 'date',\n  'projection.dt.range' = '2026-01-01,2026-12-31',\n  'projection.dt.format' = 'yyyy-MM-dd',\n  'storage.location.template' = 's3://meu-lake/prata/eventos/dt=${dt}'\n);\n```"
                    },
                    {
                        "type": "text",
                        "value": "## 3. Partição dinâmica no Glue e no Firehose\n\n**AWS Glue**: a escrita com `partitionKeys` no `DynamicFrame` grava uma pasta por valor sem criar pastas na mão. O detalhe operacional é o exagero: particionar demais numa única escrita multiplica tarefas e arquivos; poucas colunas, quase sempre derivadas de data, são o saudável.\n\n**Amazon Data Firehose**: a **partição dinâmica** extrai chaves do registro em trânsito, com expressão sobre os campos, e entrega o dado já no prefixo certo do bucket. Combinada com a conversão de formato pra Parquet, o stream chega na prata no caminho e no formato certos, sem um job só pra reposicionar arquivo."
                    },
                    {
                        "type": "text",
                        "value": "## 4. Small files: o inimigo silencioso\n\nO problema é quantidade: muitos arquivos minúsculos onde caberiam poucos grandes. Um dia de streaming mal configurado gera milhares de arquivos de poucos KB. O que isso encarece:\n\n- **listagem e planejamento**: Athena, Glue e Spark listam cada objeto antes de ler; milhões de objetos deixam a consulta lenta mesmo com pouco volume;\n- **requisições do S3**: cada PUT e GET é cobrado; arquivos pequenos multiplicam a fatura de operações sem aumentar o dado;\n- **overhead de tarefa**: uma tarefa por arquivo minúsculo gasta mais tempo abrindo e fechando arquivo do que processando dado.\n\nAs causas típicas: buffer do Firehose curto demais, job Spark gravando com paralelismo alto demais, consumidor Lambda escrevendo um objeto por evento."
                    },
                    {
                        "type": "text",
                        "value": "## 5. Os remédios\n\n- **Buffer maior no Firehose**: tamanho e intervalo de buffer maiores pesam latência contra tamanho de arquivo.\n- **Job de consolidação**: um Glue periódico lê os minúsculos e regrava poucos arquivos grandes, particionados.\n- **Escrita controlada no Spark**: `repartition()` ou `coalesce()` antes do write define quantos arquivos saem por partição.\n- **Formato e compressão**: Parquet comprimido já nasce mais barato de guardar e de ler.\n\nA meta operacional é arquivos na casa de centenas de MB, não de KB. Não existe número universal; existe o princípio: **poucos arquivos grandes vencem muitos pequenos**."
                    },
                    {
                        "type": "code",
                        "value": "```python\n# Job Glue: consolida small files da bronze em Parquet na prata\ndf = spark.read.json(\"s3://meu-lake/bronze/eventos/2026/12/03/\")\n(df.repartition(8)  # 8 arquivos de saída por partição\n   .write.mode(\"overwrite\")\n   .partitionBy(\"ano\", \"mes\", \"dia\")\n   .parquet(\"s3://meu-lake/prata/eventos/\"))\n```"
                    },
                    {
                        "type": "table",
                        "value": "[[\"Sintoma\",\"Causa provável\",\"Remédio\"],[\"Consulta demora antes de ler\",\"partições demais no catálogo\",\"projeção de partições\"],[\"Fatura alta de PUT no S3\",\"milhares de arquivos pequenos\",\"buffer maior e consolidação\"],[\"Job lento abrindo arquivos\",\"small files na origem\",\"job que consolida e comprime\"],[\"Partição nova não aparece\",\"ninguém registrou a partição\",\"projeção ou ADD PARTITION\"],[\"Número de pastas explode\",\"cardinalidade alta demais\",\"reescolher colunas de partição\"]]"
                    },
                    {
                        "type": "text",
                        "value": "## 6. Resumo da aula\n\n- Partição por data segue o padrão, com granularidade alinhada à janela de consulta.\n- Projeção de partições calcula partições por padrão e elimina a gestão diária.\n- Partição dinâmica grava no caminho certo no Glue e no Firehose.\n- Small files encarecem listagem, requisição e planejamento; consolide, compacte e cresça os arquivos."
                    }
                ],
                "questions": [
                    {
                        "statement": "Uma tabela do Athena acumula cinco anos de partições diárias e as consultas gastam tempo visível apenas no planejamento, antes de ler qualquer dado. Qual recurso ataca esse tempo?",
                        "difficulty": "facil",
                        "explanation": "A projeção calcula as partições a partir de um padrão declarado na própria tabela, encurtando o planejamento e dispensando registro manual. O Snappy reduz bytes lidos, não o número de partições carregadas; o MSCK registra partições, gastando ainda mais; e timeout é limite, não otimização.",
                        "options": [
                            {
                                "text": "Projeção de partições na tabela",
                                "isCorrect": true
                            },
                            {
                                "text": "Compactação Snappy nos arquivos",
                                "isCorrect": false
                            },
                            {
                                "text": "MSCK REPAIR TABLE agendado toda semana",
                                "isCorrect": false
                            },
                            {
                                "text": "Aumento do timeout da consulta",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "O que o problema de small files encarece diretamente num lake no S3?",
                        "difficulty": "facil",
                        "explanation": "Arquivos minúsculos multiplicam as requisições PUT e GET pagas, alongam a listagem que antecede a leitura e incham o planejamento das tarefas. O armazenamento por GB até é pequeno nesse caso: o problema é operacional, de quantidade de objetos, não de volume.",
                        "options": [
                            {
                                "text": "Listagem, planejamento e requisições",
                                "isCorrect": true
                            },
                            {
                                "text": "Apenas o armazenamento por gigabyte",
                                "isCorrect": false
                            },
                            {
                                "text": "Somente a transferência entre regiões",
                                "isCorrect": false
                            },
                            {
                                "text": "A renovação do catálogo no Glue",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Um delivery stream do Amazon Data Firehose recebe eventos com campo `tenant` e precisa gravá-los já nos prefixos `tenant=...` do bucket, convertidos em Parquet no caminho. Qual recurso faz isso?",
                        "difficulty": "medio",
                        "explanation": "A partição dinâmica do Firehose deriva as chaves do registro em trânsito e entrega no prefixo certo, e a conversão de formato faz o Parquet no mesmo caminho. O job do Glue reposiciona depois da entrega; a Lambda transforma o registro, não particiona o destino; e a projeção é leitura do Athena.",
                        "options": [
                            {
                                "text": "Partição dinâmica com conversão de formato",
                                "isCorrect": true
                            },
                            {
                                "text": "Job do Glue agendado com bookmark ligado",
                                "isCorrect": false
                            },
                            {
                                "text": "Função Lambda de transformação no stream",
                                "isCorrect": false
                            },
                            {
                                "text": "Projeção de partições na tabela do Athena",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Um job do Glue lê a bronze e grava cerca de duas mil saídas de 5 MB por partição a cada execução. Qual ajuste na escrita reduz a quantidade de arquivos?",
                        "difficulty": "medio",
                        "explanation": "O número de arquivos vem do paralelismo da escrita; um `repartition()` antes do write consolida as saídas. Mais DPUs tende a aumentar as saídas paralelas; gzip muda o tamanho, não a quantidade; e JSON piora leitura e compressão.",
                        "options": [
                            {
                                "text": "repartition() definindo as saídas por partição",
                                "isCorrect": true
                            },
                            {
                                "text": "Aumentar os DPUs do job na próxima execução",
                                "isCorrect": false
                            },
                            {
                                "text": "Trocar a compressão de Snappy por gzip",
                                "isCorrect": false
                            },
                            {
                                "text": "Gravar a saída em JSON em vez de Parquet",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Consultas no Athena sobre a bronze em JSON demoram minutos. A investigação mostra quase todo o tempo na listagem de 3 milhões de objetos pequenos, e a tabela já é particionada por dia. Qual plano ataca a causa?",
                        "difficulty": "dificil",
                        "explanation": "A causa é a quantidade de objetos, não os bytes; consolidar em arquivos Parquet maiores reduz listagem e requisição de uma vez. O workgroup limita custo, não resolve lentidão; o Redshift muda a arquitetura; e a projeção acelera metadados, mas os 3 milhões de objetos continuam lá.",
                        "options": [
                            {
                                "text": "Job periódico que consolida em Parquet maiores",
                                "isCorrect": true
                            },
                            {
                                "text": "Workgroup com limite de varredura por consulta",
                                "isCorrect": false
                            },
                            {
                                "text": "Migração da tabela pra um Redshift provisionado",
                                "isCorrect": false
                            },
                            {
                                "text": "Projeção de partições na mesma tabela JSON",
                                "isCorrect": false
                            }
                        ]
                    }
                ]
            },
            {
                "titulo": "Custos do pipeline e carga sob demanda",
                "blocks": [
                    {
                        "type": "text",
                        "value": "# Custos do pipeline e carga sob demanda\n\nEngenheiro que não sabe onde a fatura nasce opera no escuro. Esta aula percorre o pipeline etapa por etapa mostrando o que gera custo em cada uma e os padrões de economia que a prova cobra como reflexo: particionar, comprimir, colunar, esfriar o dado frio e pagar computação só quando ela roda."
                    },
                    {
                        "type": "quote",
                        "value": "Mapa de cobrança pra decorar: **S3 cobra por GB e por requisição**, **Athena por TB varrido**, **Glue por DPU-hora**, **Kinesis por shard-hora**, **Redshift Serverless por RPU-hora**. A questão de custo da prova quase sempre associa o sintoma da fatura à etapa que o causa."
                    },
                    {
                        "type": "table",
                        "value": "[[\"Etapa\",\"Como cobra\",\"Alavanca de economia\"],[\"S3\",\"GB por mês, PUT e GET\",\"compactar, lifecycle, menos objetos\"],[\"Athena\",\"TB varrido na consulta\",\"Parquet, compressão, partição\"],[\"Glue\",\"DPU-hora do job\",\"auto scaling, timeout, bookmark\"],[\"Kinesis Streams\",\"shard-hora provisionado\",\"on-demand ou menos shards\"],[\"Data Firehose\",\"GB ingerido\",\"filtrar na origem o que não entra\"],[\"Redshift Serverless\",\"RPU-hora consumido\",\"ajustar capacidade e pausas\"]]"
                    },
                    {
                        "type": "text",
                        "value": "## 1. Athena: a fatura é a varredura\n\nO Athena cobra por **bytes varridos**, então as alavancas são as três da aula de formatos mais uma: particionar, colunar, comprimir e **materializar o que se repete**. Uma consulta que todo painel refaz é candidata a virar tabela com `CTAS`, varrendo a prata uma vez e servindo da ouro pra sempre.\n\nO **workgroup** fecha o cerco: além de agrupar consultas e credenciais, ele impõe **limite de varredura por consulta e por workgroup**, cortando o que estourar. Duas pegadinhas de custo:\n\n- `LIMIT` não é controle de custo: a consulta pode varrer tudo antes de devolver poucas linhas;\n- `SELECT *` varre todas as colunas; listar só as necessárias é economia direta em formato colunar."
                    },
                    {
                        "type": "code",
                        "value": "```sql\n-- Consulta repetida toda manhã: materialize em vez de varrer o dobro todo dia\nCREATE TABLE resumo_diario\nWITH (format = 'PARQUET', parquet_compression = 'ZSTD',\n      external_location = 's3://meu-lake/ouro/resumo_diario/')\nAS SELECT dt, tenant, count(*) AS eventos, sum(valor) AS total\n   FROM eventos_prata\n   WHERE ano = 2026 AND mes = 11\n   GROUP BY dt, tenant;\n```"
                    },
                    {
                        "type": "text",
                        "value": "## 2. Glue: DPU-hora e escala certa\n\nO Glue cobra por **DPU-hora**, com faturamento por segundo e mínimo de um minuto. Alavancas:\n\n- **tipo de worker certo** pra carga, em vez de superdimensionar por hábito;\n- **auto scaling** do Glue, que ajusta os DPUs conforme os estágios do Spark;\n- **timeout do job**, pra execução travada não queimar DPU a noite toda;\n- **bookmark ligado**, pra não pagar de novo pelo que já foi processado;\n- **Python shell** pra tarefa leve, sem levantar um cluster Spark inteiro."
                    },
                    {
                        "type": "text",
                        "value": "## 3. Escalar só quando roda\n\nO padrão de economia mais cobrado: **carga sob demanda contra capacidade parada**. Cluster provisionado parado também paga; pipeline de dados costuma rodar em janelas.\n\n- **Glue e EMR Serverless**: sobem pro job e somem; cobrança no processamento efetivo.\n- **Redshift Serverless**: cobra **RPU-hora** do que as consultas e cargas consomem, sem cluster parado na fatura.\n- **Kinesis provisionado x on-demand**: shards provisionados pagam shard-hora mesmo em vale; o modo on-demand absorve pico sem gestão de shard.\n\nTradução de prova: carga esporádica e time pequeno apontam serverless; carga constante e otimização agressiva do custo unitário justificam capacidade provisionada."
                    },
                    {
                        "type": "text",
                        "value": "## 4. Lifecycle pra esfriar o dado\n\nNem todo byte do lake precisa ficar pra sempre na classe Standard: bronze antiga raramente é relida. **Regras de lifecycle do S3** movem objetos por idade pra classes mais baratas (Standard IA, Glacier Instant Retrieval, Glacier Flexible, Deep Archive) ou expiram o que passou do prazo de retenção.\n\nRegras de bolso: transicionar a bronze depois da janela usual de reprocessamento; manter prata e ouro em Standard enquanto consultadas; aplicar regras por prefixo de camada. O **S3 Intelligent-Tiering** automatiza a decisão quando o padrão de acesso é imprevisível, sem taxa de recuperação e com uma pequena taxa mensal de monitoração e automação por objeto."
                    },
                    {
                        "type": "code",
                        "value": "```bash\naws s3api put-bucket-lifecycle-configuration \\\n  --bucket meu-lake \\\n  --lifecycle-configuration '{\n    \"Rules\": [\n      {\n        \"ID\": \"esfriar-bronze\",\n        \"Filter\": {\"Prefix\": \"bronze/\"},\n        \"Status\": \"Enabled\",\n        \"Transitions\": [\n          {\"Days\": 90, \"StorageClass\": \"GLACIER_IR\"}\n        ]\n      }\n    ]\n  }'\n```"
                    },
                    {
                        "type": "text",
                        "value": "## 5. Custos que passam batido\n\n- **Requisições do S3**: small files e crawlers ansiosos multiplicam PUT e GET, baratos por unidade e caros em volume.\n- **NAT gateway**: job em subnet privada que fala com S3 pelo NAT paga processamento de dados; o **gateway VPC endpoint** roteia o tráfego pro S3 sem NAT e sem esse custo.\n- **CloudWatch**: a ingestão de logs e métricas custom é cobrada por GB; log em nível de debug esquecido ligado é fatura escondida.\n- **Tráfego entre AZs**: componentes que se conversam entre zonas de disponibilidade pagam transferência; manter produtor e consumidor na mesma zona quando possível."
                    },
                    {
                        "type": "text",
                        "value": "## 6. Resumo da aula\n\n- Cada etapa tem unidade de cobrança própria; a associação resolve metade das questões.\n- Athena: colunar, comprimir, particionar, materializar com CTAS e workgroup com limite.\n- Glue: DPU-hora com worker certo, auto scaling, timeout e bookmark.\n- Carga esporádica pede serverless; constante justifica provisionado.\n- Lifecycle esfria a bronze antiga; o endpoint do S3 corta o NAT da fatura."
                    }
                ],
                "questions": [
                    {
                        "statement": "Qual é a unidade de cobrança dos jobs do AWS Glue?",
                        "difficulty": "facil",
                        "explanation": "O Glue cobra pela capacidade de processamento usada no tempo do job, o DPU-hora. TB varrido é a unidade do Athena, shard-hora é do Kinesis provisionado e RPU-hora é do Redshift Serverless.",
                        "options": [
                            {
                                "text": "DPU-hora de processamento",
                                "isCorrect": true
                            },
                            {
                                "text": "TB varrido por consulta",
                                "isCorrect": false
                            },
                            {
                                "text": "shard-hora por consumidor",
                                "isCorrect": false
                            },
                            {
                                "text": "RPU-hora por workgroup",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Consultas do Athena sobre uma tabela em JSON varrem centenas de GB todo mês e a fatura dobrou. Qual mudança reduz a varredura das mesmas consultas?",
                        "difficulty": "facil",
                        "explanation": "Parquet colunar lê só as colunas citadas, a compressão reduz bytes e a partição corta diretórios: as três atacam a varredura. Timeout não muda bytes, replicar o bucket dobra custo e view não reduz varredura, só organiza o SQL.",
                        "options": [
                            {
                                "text": "Converter pra Parquet comprimido e particionado",
                                "isCorrect": true
                            },
                            {
                                "text": "Aumentar o timeout das consultas do workgroup",
                                "isCorrect": false
                            },
                            {
                                "text": "Replicar o bucket em outra região da conta",
                                "isCorrect": false
                            },
                            {
                                "text": "Criar views menores no console pra cada painel",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "O time quer frear consultas fora do padrão: qualquer consulta do Athena que passar de 1 TB varrido deve ser cortada e o autor avisado. Qual recurso entrega esse controle?",
                        "difficulty": "medio",
                        "explanation": "O workgroup do Athena impõe limite de varredura por consulta e total, interrompendo o que estourar. A quota do Glue é limite de objetos do serviço, o tamanho do bucket não mede consulta e uma política IAM negaria o acesso em vez de controlar a varredura.",
                        "options": [
                            {
                                "text": "Limite de varredura do workgroup",
                                "isCorrect": true
                            },
                            {
                                "text": "Quota de serviço do Glue Catalog",
                                "isCorrect": false
                            },
                            {
                                "text": "Alarme de BucketSizeBytes no bucket",
                                "isCorrect": false
                            },
                            {
                                "text": "Política IAM negando SELECT nas tabelas",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Um relatório Spark roda uma vez ao dia por 40 minutos numa plataforma com cluster EMR ligado 24 horas. O time quer cortar custo mantendo o mesmo código. Qual mudança a prova indica?",
                        "difficulty": "medio",
                        "explanation": "O custo dominante é o cluster parado 23 horas por dia; o EMR Serverless cobra só quando o job roda. As instâncias spot barateiam a hora, mas o cluster segue pagando 24 horas; a Lambda não executa job Spark desse porte; e o Redshift é warehouse SQL, não roda o código Spark.",
                        "options": [
                            {
                                "text": "EMR Serverless, cobrando só a janela do job",
                                "isCorrect": true
                            },
                            {
                                "text": "EMR com instâncias spot no cluster permanente",
                                "isCorrect": false
                            },
                            {
                                "text": "Função Lambda com memória máxima pro relatório",
                                "isCorrect": false
                            },
                            {
                                "text": "Redshift provisionado com resize agendado",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "A fatura mostra processamento alto de NAT gateway vindo de jobs do Glue e consultas do Athena que rodam em subnets privadas de uma VPC. Qual ajuste ataca esse item sem mudar os jobs?",
                        "difficulty": "dificil",
                        "explanation": "O gateway endpoint do S3 roteia o tráfego das subnets direto pro serviço, sem passar pelo NAT e sem o custo de processamento de dados. O transfer acceleration atende upload pela internet, a região do bucket não muda a cobrança do NAT e não existe peering com a rede interna da AWS pra isso.",
                        "options": [
                            {
                                "text": "Gateway VPC endpoint do S3 nas rotas",
                                "isCorrect": true
                            },
                            {
                                "text": "Habilitar transfer acceleration no bucket",
                                "isCorrect": false
                            },
                            {
                                "text": "Mover o bucket pra região do NAT gateway",
                                "isCorrect": false
                            },
                            {
                                "text": "Criar VPC peering com a rede da AWS",
                                "isCorrect": false
                            }
                        ]
                    }
                ]
            },
            {
                "titulo": "Idempotência, retries e reprocessamento",
                "blocks": [
                    {
                        "type": "text",
                        "value": "# Idempotência, retries e reprocessamento\n\nPipeline real falha: a rede cai, o job estoura memória, a origem manda dado atrasado. A diferença entre pipeline amador e profissional está no depois da falha: rodar de novo tem que ser seguro, o retry tem que ter limite e a reconstrução tem que ter plano. Este é o coração do domínio Data Operations and Support."
                    },
                    {
                        "type": "quote",
                        "value": "A prova testa três reflexos: **job bookmark** do Glue pra não reler o que passou, **retry com backoff e DLQ** pra falha transitória, e **backfill a partir da bronze** pra reconstruir o que uma lógica errada corrompeu."
                    },
                    {
                        "type": "text",
                        "value": "## 1. Por que idempotência\n\nPipeline com entrega **ao menos uma vez**, o contrato comum de Kinesis, SQS e Firehose, admite duplicata: o produtor reenvia e o consumidor recebe duas vezes. **Idempotência** é processar o mesmo evento N vezes com o mesmo resultado final de uma só. Duas técnicas base:\n\n- **chave de idempotência**: identificador estável do evento (id da transação, hash do conteúdo) consultado antes de processar;\n- **escrita idempotente**: sobrescrever por partição no destino da janela, em vez de append cego; rodar de novo substitui, não duplica."
                    },
                    {
                        "type": "code",
                        "value": "```python\nimport hashlib, json\n\ndef chave_idempotencia(evento: dict) -> str:\n    # id estável da origem quando existe, conteúdo quando não\n    base = evento.get(\"event_id\") or json.dumps(evento, sort_keys=True)\n    return hashlib.sha256(base.encode()).hexdigest()\n\n# No consumidor: gravar a chave numa tabela de controle (DynamoDB é comum)\n# e responder sucesso imediato quando ela já existir, sem reprocessar.\n```"
                    },
                    {
                        "type": "text",
                        "value": "## 2. Job bookmark do Glue\n\nO **job bookmark** lembra até onde o job leu da origem: a execução seguinte continua do ponto, sem reprocessar arquivos e partições já tratados. Ele vem **desligado por padrão** e tem três posições:\n\n- `job-bookmark-enable`: liga e avança o estado a cada execução;\n- `job-bookmark-pause`: pausa mantendo o estado, útil pra reprocessar uma janela à força;\n- `job-bookmark-reset`: zera e recomeça do início, decisão deliberada.\n\nO bookmark guarda a **chave de transformação**, o identificador do que já foi processado naquela origem. Questões de \"job reprocessou tudo do zero\" geralmente apontam bookmark desligado ou resetado sem intenção."
                    },
                    {
                        "type": "text",
                        "value": "## 3. Retry com backoff, limite e DLQ\n\nFalha transitória, como throttle e timeout, pede nova tentativa; falha persistente pede parar e guardar a mensagem em algum lugar. Os três serviços fazem isso prontos:\n\n- **SQS**: a mensagem volta a ficar visível após o **visibility timeout**; após o máximo de recebimentos, a **redrive policy** manda pra **dead letter queue**.\n- **Lambda**: invocações assíncronas têm retentativas automáticas e podem enviar falhas pra **DLQ ou destino de falha**.\n- **Step Functions**: o estado declara `Retry` com `IntervalSeconds`, `BackoffRate` e `MaxAttempts`, e `Catch` desvia pro fluxo de erro.\n\nO padrão é **backoff exponencial com jitter**: intervalo dobrando a cada tentativa e um ruído aleatório pra os consumidores não reenfileirarem todos no mesmo milissegundo."
                    },
                    {
                        "type": "code",
                        "value": "```json\n{\n  \"Type\": \"Task\",\n  \"Resource\": \"arn:aws:states:::glue:startJobRun.sync\",\n  \"Parameters\": {\"JobName\": \"prata-eventos\"},\n  \"Retry\": [\n    {\n      \"ErrorEquals\": [\"States.TaskFailed\"],\n      \"IntervalSeconds\": 10,\n      \"BackoffRate\": 2.0,\n      \"MaxAttempts\": 3\n    }\n  ],\n  \"Catch\": [\n    {\"ErrorEquals\": [\"States.ALL\"], \"Next\": \"NotificarTime\"}\n  ],\n  \"Next\": \"Pronta\"\n}\n```"
                    },
                    {
                        "type": "text",
                        "value": "## 4. Backfill: reconstruir a partir da bronze\n\nQuando a própria lógica estava errada, retry não resolve: o código rodou e produziu erro em série. O plano é o **backfill**:\n\n1. corrigir a transformação e versionar o job;\n2. pausar ou resetar o bookmark conforme a janela;\n3. reprocessar a janela afetada **a partir da bronze imutável**, sobrescrevendo as partições de destino;\n4. validar amostras antes de liberar o consumo.\n\nÉ a bronze imutável, do módulo 1, que torna o backfill seguro: o original nunca foi corrompido. Reprocessar a prata usando a própria prata propaga o mesmo erro mais adiante."
                    },
                    {
                        "type": "quote",
                        "value": "Cenário recorrente: \"descobrimos que o cálculo erra desde março\". A resposta certa reprocessa da bronze por partição sobrescrevendo o destino; nunca pede reenvio à origem o que já está no lake."
                    },
                    {
                        "type": "table",
                        "value": "[[\"Situação\",\"Mecanismo certo\",\"Nota\"],[\"Throttle intermitente na origem\",\"retry com backoff\",\"transitório, tenta depois\"],[\"Mensagem venenosa na fila\",\"DLQ via redrive policy\",\"isola pra tratar à parte\"],[\"Job não pode reler a origem\",\"job bookmark do Glue\",\"continua do ponto\"],[\"Lógica errada em série\",\"backfill a partir da bronze\",\"sobrescreve a janela\"],[\"Evento chega duplicado\",\"chave de idempotência\",\"deduplica no consumidor\"]]"
                    },
                    {
                        "type": "text",
                        "value": "## 5. Resumo da aula\n\n- Entrega ao menos uma vez exige consumidor idempotente: chave estável e escrita que sobrescreve.\n- Bookmark continua do ponto; pause e reset são decisões deliberadas de reprocessamento.\n- SQS, Lambda e Step Functions trazem retry e DLQ próprios; backoff com jitter é o padrão.\n- Backfill reconstrói da bronze imutável sobrescrevendo as partições de destino."
                    }
                ],
                "questions": [
                    {
                        "statement": "Qual é a função do job bookmark num job do AWS Glue?",
                        "difficulty": "facil",
                        "explanation": "O bookmark guarda a chave de transformação da última leitura e faz a execução seguinte continuar do ponto. Versionar script e catalogar saída são papéis de outras peças, e DPUs não ficam reservados entre execuções.",
                        "options": [
                            {
                                "text": "Lembrar até onde leu a origem entre execuções",
                                "isCorrect": true
                            },
                            {
                                "text": "Versionar o script do job a cada execução",
                                "isCorrect": false
                            },
                            {
                                "text": "Reservar DPUs do job entre execuções",
                                "isCorrect": false
                            },
                            {
                                "text": "Catalogar automaticamente as tabelas de saída",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Numa fila SQS, mensagens que falham no processamento repetidamente precisam ser isoladas pra análise posterior. Qual recurso faz esse isolamento?",
                        "difficulty": "facil",
                        "explanation": "A redrive policy da fila define após quantas tentativas a mensagem vai pra DLQ, onde fica isolada pra tratamento. A FIFO garante ordem, o delay segura a entrega por um tempo e o SNS é pub/sub, não isolamento de falha.",
                        "options": [
                            {
                                "text": "Dead letter queue via redrive policy",
                                "isCorrect": true
                            },
                            {
                                "text": "Fila FIFO com grupo por mensagem",
                                "isCorrect": false
                            },
                            {
                                "text": "Delay queue com período mais longo",
                                "isCorrect": false
                            },
                            {
                                "text": "Tópico SNS com filtro de mensagem",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Um consumidor recebe throttle intermitente da API de origem e o retry fixo de 1 segundo em cascata piora a tempestade. Qual configuração é a indicada?",
                        "difficulty": "medio",
                        "explanation": "O backoff exponencial espaça as tentativas de forma crescente e o jitter dispersa os consumidores, esvaziando a tempestade. Retry imediato com mais paralelismo aumenta a pressão, e mais tentativas com intervalo fixo mantêm o congestionamento.",
                        "options": [
                            {
                                "text": "Backoff exponencial com jitter",
                                "isCorrect": true
                            },
                            {
                                "text": "Retry imediato com mais paralelismo",
                                "isCorrect": false
                            },
                            {
                                "text": "Mais tentativas com o mesmo intervalo",
                                "isCorrect": false
                            },
                            {
                                "text": "Timeout maior na chamada da API",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Um job grava agregados diários no destino e pode ser disparado duas vezes no mesmo dia sem duplicar resultado. Qual desenho de escrita garante isso?",
                        "difficulty": "medio",
                        "explanation": "Sobrescrever a partição do dia torna a segunda execução uma substituição, não um acúmulo: idempotência estrutural. Sufixo de timestamp e UUID no nome criam duplicatas que pedem deduplicação depois, que é pagar duas vezes pelo mesmo dado.",
                        "options": [
                            {
                                "text": "Sobrescrever a partição do dia no destino",
                                "isCorrect": true
                            },
                            {
                                "text": "Append com sufixo de timestamp no arquivo",
                                "isCorrect": false
                            },
                            {
                                "text": "Arquivos novos com UUID no nome a cada run",
                                "isCorrect": false
                            },
                            {
                                "text": "Gravar tudo e rodar job de deduplicação",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Em outubro o time descobriu que a regra de conversão de moeda erra desde julho; prata e ouro estão contaminadas e o job roda com bookmark habilitado. Qual sequência reconstrói os dados com segurança?",
                        "difficulty": "dificil",
                        "explanation": "A correção exige código novo e reprocessamento da janela desde a bronze imutável, sobrescrevendo os destinos; resetar o bookmark faz a releitura completa. Reprocessar da própria ouro propaga o erro, pausar sem corrigir repete a lógica errada e resetar sem corrigir reprocessa o mesmo bug.",
                        "options": [
                            {
                                "text": "Corrigir o job, resetar o bookmark e backfill da bronze",
                                "isCorrect": true
                            },
                            {
                                "text": "Reprocessar a ouro usando a própria ouro como fonte",
                                "isCorrect": false
                            },
                            {
                                "text": "Resetar o bookmark sem mexer no código do job",
                                "isCorrect": false
                            },
                            {
                                "text": "Rodar o job antigo de novo com bookmark pausado",
                                "isCorrect": false
                            }
                        ]
                    }
                ]
            },
            {
                "titulo": "O workflow moderno: Glue Studio e a saída do DataBrew",
                "blocks": [
                    {
                        "type": "text",
                        "value": "# O workflow moderno: Glue Studio e a saída do DataBrew\n\nA última peça do módulo é a interface onde o pipeline ganha forma. O **AWS Glue Studio** é hoje a tela central de autoria de jobs do Glue, de script a fluxo visual, e é pra lá que estão migrando as recipes do DataBrew, editor visual de limpeza sem código em descontinuação. A aula fecha o módulo mostrando o fluxo de trabalho atual."
                    },
                    {
                        "type": "quote",
                        "value": "Contexto em uma linha: o **DataBrew**, editor visual de limpeza sem código, está em descontinuação e suas **recipes migram pro Glue Studio**; autoria visual de transformação no Glue hoje é job visual do Glue Studio."
                    },
                    {
                        "type": "text",
                        "value": "## 1. O Glue Studio\n\nO Glue Studio é a interface visual do Glue: criar, rodar e acompanhar jobs numa tela só. Três frentes:\n\n- **Jobs visuais**: canvas onde fontes, transformações e destinos se ligam por nós; o desenho gera o código do job.\n- **Jobs de script**: editor Python pra Spark ou shell, com a opção de nascer do visual e partir pro código quando o canvas não basta.\n- **Execução e monitoramento**: runs com status, duração, métricas e logs de cada execução, incluindo o detalhamento das tarefas do Spark."
                    },
                    {
                        "type": "text",
                        "value": "## 2. O job visual por dentro\n\nNo canvas o fluxo nasce de nós: uma **source** (tabela do catálogo ou S3), uma cadeia de **transforms** (mudar schema, descartar campos, join, SQL) e um **target** que grava e atualiza o catálogo. Cada nó é configurado por formulário: caminho, formato, partições, mapeamento de colunas.\n\nO time ganha velocidade de protótipo e o resultado segue sendo um job auditável, com código e histórico de execução como qualquer outro. Pra quem vinha do DataBrew, o hábito de compor receita em passos encontra equivalente direto nos nós encadeados do canvas."
                    },
                    {
                        "type": "text",
                        "value": "## 3. Data preview: ver antes de rodar\n\nAutorar job Spark às cegas é caro: cada tentativa é uma execução paga. O **data preview** do Glue Studio mostra amostra do dado ao final de cada nó do canvas, com execução curta, permitindo iterar no esquema e nas transformações antes de rodar o job inteiro. É o recurso das questões sobre time sem especialista em Spark que precisa ajustar transformação com feedback imediato e seguro."
                    },
                    {
                        "type": "table",
                        "value": "[[\"Necessidade\",\"Caminho atual\",\"Nota de prova\"],[\"Limpeza visual sem código\",\"job visual no Glue Studio\",\"herdeiro das recipes\"],[\"Ver o dado durante a autoria\",\"data preview\",\"itera sem rodar o job\"],[\"Controle total do código\",\"job de script Python\",\"o visual pode virar script\"],[\"Acompanhar execuções\",\"runs e detalhes no Glue Studio\",\"métricas e logs na tela\"],[\"Processar sem cluster\",\"Glue serverless\",\"cobrado por DPU-hora\"]]"
                    },
                    {
                        "type": "quote",
                        "value": "Motores pra memorizar: **Spark (PySpark)** pro job distribuído pesado e **Python shell** pra tarefa leve. O Glue for Ray está fechado a clientes novos e não é apresentado como opção."
                    },
                    {
                        "type": "text",
                        "value": "## 4. Operando o que saiu do Studio\n\nJob pronto vira ativo operado como qualquer outro: agendamento com triggers do Glue ou EventBridge, orquestração por Step Functions e MWAA, alarme de falha no CloudWatch (aula 1) e bookmark configurado (aula 4). A tela de runs do Glue Studio mostra o histórico com estado, duração e erro de cada execução.\n\nO caminho de maturação comum: começa visual pra aprender e prototipar, exporta pro script quando surge lógica que o canvas não expressa, e opera igual: com alarme, bookmark e plano de reprocessamento."
                    },
                    {
                        "type": "code",
                        "value": "```bash\n# O job visual é um job do Glue como qualquer outro\naws glue start-job-run --job-name prata-eventos-visual\n\naws glue get-job-runs --job-name prata-eventos-visual \\\n  --query 'JobRuns[0].{estado:JobRunState,inicio:StartedOn}'\n```"
                    },
                    {
                        "type": "text",
                        "value": "## 5. Resumo da aula\n\n- DataBrew está em descontinuação: recipes migram pro Glue Studio, a resposta atual de autoria visual.\n- Jobs visuais desenham o fluxo em nós e geram código auditável.\n- Data preview itera sobre amostra sem pagar a execução completa.\n- Spark e Python shell seguem os motores; Glue for Ray não é opção pra clientes novos."
                    }
                ],
                "questions": [
                    {
                        "statement": "Qual interface a AWS considera atual pra autoria visual de jobs do Glue, herdando o papel do editor de recipes aposentado?",
                        "difficulty": "facil",
                        "explanation": "As recipes do editor aposentado migraram pro Glue Studio, que concentra a autoria de jobs do Glue. O Lake Formation governa permissões, o Quick Sight é BI e o MWAA orquestra DAGs do Airflow.",
                        "options": [
                            {
                                "text": "AWS Glue Studio",
                                "isCorrect": true
                            },
                            {
                                "text": "AWS Lake Formation",
                                "isCorrect": false
                            },
                            {
                                "text": "Amazon Quick Sight",
                                "isCorrect": false
                            },
                            {
                                "text": "Amazon MWAA",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Durante a autoria de um job visual, o time quer ver amostra do dado ao final de cada nó antes de rodar o job completo. Qual recurso do Glue Studio atende?",
                        "difficulty": "facil",
                        "explanation": "O data preview roda uma amostra por nó do canvas, com execução curta, permitindo iterar antes do job inteiro. O crawler cataloga schema, o CTAS materializa tabela e o subscribe move logs: nenhum mostra o dado durante a autoria.",
                        "options": [
                            {
                                "text": "Data preview dos nós",
                                "isCorrect": true
                            },
                            {
                                "text": "Crawler do Glue no bucket",
                                "isCorrect": false
                            },
                            {
                                "text": "Consulta CTAS no Athena",
                                "isCorrect": false
                            },
                            {
                                "text": "Subscribe do log group do job",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Um cliente tinha recipes de limpeza de arquivos de parceiros no editor visual aposentado e precisa do mesmo fluxo visual hoje. Qual caminho a prova indica?",
                        "difficulty": "medio",
                        "explanation": "As recipes migraram pro Glue Studio: os passos viram nós de um job visual, sem código. SQL no Redshift troca a ferramenta e pede escrita de consulta, o Lake Formation governa permissões e o EventBridge agenda, nenhum deles autora transformação visual.",
                        "options": [
                            {
                                "text": "Recriar os passos como job visual no Glue Studio",
                                "isCorrect": true
                            },
                            {
                                "text": "Reescrever cada receita como consulta SQL no Redshift",
                                "isCorrect": false
                            },
                            {
                                "text": "Migrar as recipes pro catálogo do Lake Formation",
                                "isCorrect": false
                            },
                            {
                                "text": "Agendar execuções manuais com triggers do EventBridge",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Um job visual precisa de uma janela de sessão complexa que o canvas não expressa. Qual caminho o Glue Studio oferece sem abandonar o job?",
                        "difficulty": "medio",
                        "explanation": "O fluxo visual pode ser exportado pra script Python e editado à mão, mantendo o mesmo job. Encadear dois jobs visuais complica a operação, o nó SQL cobre só parte dos casos e o crawler cataloga dados, não transforma.",
                        "options": [
                            {
                                "text": "Exportar e editar o script Python do job",
                                "isCorrect": true
                            },
                            {
                                "text": "Encadear dois jobs visuais com um trigger",
                                "isCorrect": false
                            },
                            {
                                "text": "Adicionar um nó SQL com a consulta inteira",
                                "isCorrect": false
                            },
                            {
                                "text": "Recriar o job como crawler do Data Catalog",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Um time de analistas, sem experiência em Spark e sem cluster pra administrar, precisa construir uma limpeza multi-etapa vendo o efeito de cada passo sobre o dado. Qual combinação a prova indica?",
                        "difficulty": "dificil",
                        "explanation": "O job visual atende o sem código e o data preview dá o feedback por passo sem rodar tudo, sobre o Glue serverless. O script PySpark exige escrever Spark, o EMR é um cluster pra administrar e o encadeamento de CTAS é SQL com orquestração, sem preview por etapa.",
                        "options": [
                            {
                                "text": "Job visual no Glue Studio com data preview",
                                "isCorrect": true
                            },
                            {
                                "text": "Job de script PySpark com logs no Insights",
                                "isCorrect": false
                            },
                            {
                                "text": "Cluster EMR com notebook e auto termination",
                                "isCorrect": false
                            },
                            {
                                "text": "CTAS no Athena encadeadas por Step Functions",
                                "isCorrect": false
                            }
                        ]
                    }
                ]
            }
        ]
    },
    {
        "titulo": "Módulo 6 - Segurança e governança",
        "aulas": [
            {
                "titulo": "IAM para pipelines: roles e least privilege",
                "blocks": [
                    {
                        "type": "text",
                        "value": "# IAM para pipelines: roles e least privilege\n\nCada peça do pipeline roda com uma identidade: o job do Glue que lê a bronze, a Lambda que valida o arquivo, o crawler que cataloga. O domínio de segurança da DEA-C01 cobra que você saiba dar a cada peça exatamente a identidade certa, nem mais nem menos. Esta aula monta esse desenho com IAM."
                    },
                    {
                        "type": "quote",
                        "value": "Dois reflexos que a prova testa sem parar: **credencial de longa duração nunca gravada em código** e **role mínima por job**. Enunciado que mostra access key em arquivo de configuração ou job com AdministratorAccess está pedindo a troca por role com política mínima."
                    },
                    {
                        "type": "text",
                        "value": "## 1. Nem usuário, nem access key: role\n\nUm **usuário IAM** tem senha ou access keys: credenciais de longa duração, que acabam vivendo em arquivos, variáveis de ambiente e repositórios. Um dia uma delas vaza, e rotação vira caça ao rastro.\n\nUma **role IAM** não tem credencial gravada: quem a assume recebe do **STS** (Security Token Service) um conjunto temporário, que expira em minutos ou horas. Cada serviço de compute assume roles automaticamente:\n\n- Job do **Glue**: role anexada na definição do job.\n- **Lambda**: role de execução anexada à função.\n- **EC2 e EMR**: role entregue pelo metadata service da instância, o **instance profile**.\n- **ECS**: task role, específica da tarefa.\n\nPor isso o código do job não mostra nenhum login: o SDK resolve sozinho, como a próxima seção mostra."
                    },
                    {
                        "type": "text",
                        "value": "## 2. A credential provider chain do SDK\n\nO SDK (boto3, por exemplo) procura credenciais numa **cadeia fixa de provedores**, nesta ordem aproximada:\n\n1. Variáveis de ambiente, como `AWS_ACCESS_KEY_ID`.\n2. Arquivos de configuração do perfil, como `~/.aws/credentials`, típicos da máquina de desenvolvimento.\n3. Credenciais de container, no ECS.\n4. Credenciais do instance profile, servidas pelo metadata service no EC2 e no EMR.\n\nNo Lambda e no Glue, o runtime injeta as credenciais da role anexada e a cadeia as encontra. O efeito prático interessa à prova: **o mesmo código roda no notebook do analista e em produção sem uma linha de credencial**. Na sua máquina a cadeia acha o perfil local; no job, acha a role.\n\nÉ por isso que gravar access key no código é sempre a alternativa errada em cenário de prova: a role já resolve, e a chave vira incidente esperando acontecer."
                    },
                    {
                        "type": "text",
                        "value": "## 3. Anatomia da role: trust e permissões\n\nUma role tem duas metades:\n\n- **Trust policy**: quem pode assumir a role. Pra job do Glue, o principal é o serviço `glue.amazonaws.com`.\n- **Permission policies**: o que a role pode fazer depois de assumida, como qualquer política IAM.\n\nNa trust policy, a proteção clássica contra o ataque de **confused deputy** é a condição `aws:SourceAccount`: o serviço só assume a role quando a chamada vem da sua conta, e não de outra que também usa o serviço."
                    },
                    {
                        "type": "code",
                        "value": "```json\n{\n  \"Version\": \"2012-10-17\",\n  \"Statement\": [{\n    \"Effect\": \"Allow\",\n    \"Principal\": { \"Service\": \"glue.amazonaws.com\" },\n    \"Action\": \"sts:AssumeRole\",\n    \"Condition\": {\n      \"StringEquals\": { \"aws:SourceAccount\": \"111122223333\" }\n    }\n  }]\n}\n```"
                    },
                    {
                        "type": "text",
                        "value": "## 4. Least privilege: política mínima por job\n\n**Least privilege** é dar só as ações necessárias e só nos recursos que o job toca. Na prática, listar o que o job faz de verdade:\n\n- Ler objetos da bronze: `s3:GetObject` em `arn:aws:s3:::meu-lake/bronze/*`.\n- Escrever a prata: `s3:PutObject` em `arn:aws:s3:::meu-lake/prata/*`.\n- Catalogar as partições novas: ações `glue:GetTable`, `glue:BatchCreatePartition` e `glue:UpdatePartition` no banco alvo.\n- Emitir logs: ações `logs:*` restritas ao grupo do job.\n\nRole larga é dívida que cobra caro: um script injetado no job herda tudo que a role permite. A prova adora o cenário do job com `AdministratorAccess` que funciona, mas expõe a conta inteira: a resposta certa é enxugar a política."
                    },
                    {
                        "type": "code",
                        "value": "```json\n{\n  \"Version\": \"2012-10-17\",\n  \"Statement\": [\n    {\n      \"Sid\": \"LerBronze\",\n      \"Effect\": \"Allow\",\n      \"Action\": [\"s3:GetObject\"],\n      \"Resource\": \"arn:aws:s3:::meu-lake/bronze/*\"\n    },\n    {\n      \"Sid\": \"EscreverPrata\",\n      \"Effect\": \"Allow\",\n      \"Action\": [\"s3:PutObject\"],\n      \"Resource\": \"arn:aws:s3:::meu-lake/prata/*\"\n    },\n    {\n      \"Sid\": \"Catalogo\",\n      \"Effect\": \"Allow\",\n      \"Action\": [\n        \"glue:GetTable\",\n        \"glue:BatchCreatePartition\",\n        \"glue:UpdatePartition\"\n      ],\n      \"Resource\": [\n        \"arn:aws:glue:sa-east-1:111122223333:catalog\",\n        \"arn:aws:glue:sa-east-1:111122223333:database/prd\",\n        \"arn:aws:glue:sa-east-1:111122223333:table/prd/*\"\n      ]\n    },\n    {\n      \"Sid\": \"Logs\",\n      \"Effect\": \"Allow\",\n      \"Action\": [\n        \"logs:CreateLogGroup\",\n        \"logs:CreateLogStream\",\n        \"logs:PutLogEvents\"\n      ],\n      \"Resource\": \"arn:aws:logs:sa-east-1:111122223333:log-group:/aws-glue/jobs/*\"\n    }\n  ]\n}\n```"
                    },
                    {
                        "type": "table",
                        "value": "[[\"Onde o código roda\",\"Como recebe a identidade\",\"Nome comum\"],[\"Job e crawler do Glue\",\"role anexada na definição do job\",\"role de serviço do job\"],[\"Função Lambda\",\"role injetada pelo runtime\",\"role de execução\"],[\"Nós de EC2 e EMR\",\"role servida pelo metadata service\",\"instance profile\"],[\"Tarefa do ECS\",\"role definida por tarefa\",\"task role\"]]"
                    },
                    {
                        "type": "text",
                        "value": "## 5. iam:PassRole: quem entrega a role\n\nQuem cria o job não precisa ter os poderes da role: precisa de `iam:PassRole`, a permissão de **entregar** a role ao serviço. O erro clássico de laboratório: o engenheiro cria a role mínima e a criação do job falha com `is not authorized to perform: iam:PassRole`. A role está boa; sem permissão está a identidade que cria o job.\n\nRestrinja a entrega com a condição `iam:PassedToService`: a role só pode ser passada ao serviço pretendido, e o engenheiro não consegue anexá-la a um EC2 qualquer."
                    },
                    {
                        "type": "quote",
                        "value": "Na prova, AccessDenied em job quase nunca é bug de código. Leia qual API falhou e confira a política da role: a resposta certa costuma ser a ação que falta no recurso certo."
                    },
                    {
                        "type": "text",
                        "value": "## 6. Resumo da aula\n\n- Role dá credencial temporária via STS; access key gravada em código é sempre a opção errada.\n- A credential provider chain do SDK resolve a role sem nenhuma linha de login.\n- Trust policy define quem assume; `aws:SourceAccount` fecha a porta do confused deputy.\n- Política mínima por job, com ações e recursos enumerados; `iam:PassRole` entrega a role ao serviço."
                    }
                ],
                "questions": [
                    {
                        "statement": "O time revisa um job do Glue em produção e encontra `AWS_ACCESS_KEY_ID` e `AWS_SECRET_ACCESS_KEY` gravadas no código. Qual ação corrige o problema na raiz?",
                        "difficulty": "facil",
                        "explanation": "O correto é remover as chaves e deixar o job usar a role anexada: o SDK resolve credenciais temporárias pela provider chain, sem nada gravado. Rotacionar, mover pra arquivo de configuração ou criptografar o repositório tratam o sintoma e mantêm a credencial de longa duração viva.",
                        "options": [
                            {
                                "text": "Rotacionar as chaves a cada 30 dias e mantê-las no código",
                                "isCorrect": false
                            },
                            {
                                "text": "Remover as chaves e usar a role anexada ao job",
                                "isCorrect": true
                            },
                            {
                                "text": "Mover as chaves para um arquivo de configuração do job",
                                "isCorrect": false
                            },
                            {
                                "text": "Criptografar o repositório onde o código é versionado",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Qual mecanismo dá a um job do Glue acesso ao S3 e ao catálogo sem nenhuma credencial gravada?",
                        "difficulty": "facil",
                        "explanation": "A role anexada assume credenciais temporárias do STS, e o SDK as encontra sem código de login. Access key de usuário é longa duração e vaza; chave SSH autentica máquina, não chama API de dados; a conta root nunca se compartilha.",
                        "options": [
                            {
                                "text": "Usuário IAM com access key de longa duração",
                                "isCorrect": false
                            },
                            {
                                "text": "Role IAM anexada ao job",
                                "isCorrect": true
                            },
                            {
                                "text": "Par de chaves SSH copiado para o bucket do job",
                                "isCorrect": false
                            },
                            {
                                "text": "Login da conta root compartilhado pelo time",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Um job de transformação roda com role de `AdministratorAccess` porque assim ninguém precisa depurar permissão. O que a prova considera correto?",
                        "difficulty": "medio",
                        "explanation": "Least privilege pede a política mínima com as ações e recursos que o job toca: ler a bronze, escrever a prata, catalogar e logar. Alarme não reduz o raio de explosão; conta dedicada e segunda role ampla só espalham o mesmo problema.",
                        "options": [
                            {
                                "text": "Manter a política ampla e monitorar o uso com alarme no CloudWatch",
                                "isCorrect": false
                            },
                            {
                                "text": "Trocar por política mínima com só as ações que o job usa",
                                "isCorrect": true
                            },
                            {
                                "text": "Mover o job para uma conta dedicada mantendo a política atual",
                                "isCorrect": false
                            },
                            {
                                "text": "Criar uma segunda role ampla dedicada aos reprocessamentos",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "A empresa quer que a role de serviço do Glue só possa ser assumida por jobs disparados da própria conta, evitando o confused deputy. Como fazer?",
                        "difficulty": "medio",
                        "explanation": "A trust policy com StringEquals em `aws:SourceAccount` garante que o serviço só assume a role quando a origem é a conta esperada. Condição na permission policy não muda quem assume; senha de perfil não existe pra role de serviço; bucket policy não controla AssumeRole.",
                        "options": [
                            {
                                "text": "Uma Condition com aws:SourceAccount na trust policy",
                                "isCorrect": true
                            },
                            {
                                "text": "Uma Condition com aws:PrincipalTag na política da role",
                                "isCorrect": false
                            },
                            {
                                "text": "Uma senha de perfil atribuída à role no console do IAM",
                                "isCorrect": false
                            },
                            {
                                "text": "Uma política de bucket negando chamadas de fora da conta",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Um engenheiro cria um job novo do Glue apontando para uma role recém-criada e recebe `User is not authorized to perform: iam:PassRole`. A role do job tem as permissões corretas de S3 e Glue. Qual a causa?",
                        "difficulty": "dificil",
                        "explanation": "PassRole é a permissão de entregar a role ao serviço, e quem cria o job precisa dela, ainda que a role esteja perfeita. Falta de confiança no Glue ou falta de s3:PutObject dariam outros erros, na execução do job e não na criação; região não restringe PassRole.",
                        "options": [
                            {
                                "text": "A identidade que cria o job não tem iam:PassRole na role",
                                "isCorrect": true
                            },
                            {
                                "text": "A role do job não confia no serviço glue da própria conta",
                                "isCorrect": false
                            },
                            {
                                "text": "A role do job não tem permissão de assumir a si mesma",
                                "isCorrect": false
                            },
                            {
                                "text": "A política da role não tem s3:PutObject no prefixo de destino",
                                "isCorrect": false
                            }
                        ]
                    }
                ]
            },
            {
                "titulo": "Criptografia do lake: SSE-S3, SSE-KMS e bucket keys",
                "blocks": [
                    {
                        "type": "text",
                        "value": "# Criptografia do lake: SSE-S3, SSE-KMS e bucket keys\n\nCriptografia é resposta padrão, não opcional: o lake nasce cifrado. A pergunta da prova não é se criptografa, é **com qual chave e quem controla o acesso a ela**. Esta aula percorre as opções de criptografia do S3, o efeito das bucket keys na fatura e a mesma pergunta nos outros armazenamentos."
                    },
                    {
                        "type": "quote",
                        "value": "Decore a régua: **SSE-S3** pra simplicidade, **SSE-KMS** quando o enunciado pede controle de chave, auditoria de uso ou revogação seletiva, **SSE-C** quando o cliente possui a chave. Bucket keys entram quando o custo de chamadas do KMS aparece no cenário."
                    },
                    {
                        "type": "text",
                        "value": "## 1. Em repouso e em trânsito\n\nProteção de dado tem dois momentos:\n\n- **Em repouso**: o objeto parado no disco. No S3, é a criptografia do lado do servidor, a família SSE.\n- **Em trânsito**: o dado viajando. Os endpoints da AWS falam TLS por padrão, e a política clássica nega na bucket policy todo request em que `aws:SecureTransport` é falso.\n\nDesde 2023, todo objeto novo em bucket recém-criado já nasce com SSE-S3 mesmo sem configuração: a pergunta virou qual SSE usar, e não se cifrar."
                    },
                    {
                        "type": "table",
                        "value": "[[\"Opção\",\"Quem tem a chave\",\"Controle por principal\",\"Custo extra\"],[\"SSE-S3\",\"o próprio serviço S3\",\"não passa de política de bucket\",\"nenhum\"],[\"SSE-KMS\",\"KMS, com CMK sua ou da AWS\",\"sim, via política da chave\",\"chamadas por objeto\"],[\"SSE-C\",\"o cliente, enviada por header\",\"só quem tem a chave lê\",\"nenhuma chamada KMS\"],[\"DSSE-KMS\",\"KMS com camada extra do S3\",\"sim, igual ao SSE-KMS\",\"chamadas por objeto\"]]"
                    },
                    {
                        "type": "text",
                        "value": "## 2. SSE-S3: a linha de base\n\nNa **SSE-S3**, a AWS gera a chave, cifra o objeto e descarta a chave em seguida; a gestão é inteira do serviço, sem política de chave e sem custo adicional. É o padrão saudável da maioria dos lakes sem requisito regulatório sobre chaves.\n\nA limitação que a prova cobra: **não há controle fino de quem usa a chave nem trilha do uso da chave**. O acesso ao objeto continua governado por IAM e bucket policy, mas a chave em si é caixa fechada."
                    },
                    {
                        "type": "text",
                        "value": "## 3. SSE-KMS: permissão fina e auditoria\n\nNa **SSE-KMS**, o objeto é cifrado com envelope cuja raiz é uma chave do **KMS**. As diferenças que valem pontos:\n\n- A política da **CMK** (customer managed key) controla quem cifra e decifra: dá pra revogar um consumidor na chave, sem tocar no bucket.\n- Cada uso da chave vira evento no **CloudTrail**, com quem chamou e quando.\n- O consumidor precisa das duas permissões: `s3:GetObject` no bucket e `kms:Decrypt` na chave. Só a primeira gera o AccessDenied clássico na query do Athena.\n\nO preço do controle: cada GET e PUT de objeto gera chamada ao KMS, e é daí que nascem as bucket keys."
                    },
                    {
                        "type": "code",
                        "value": "```bash\naws s3api put-bucket-encryption --bucket meu-lake \\\n  --server-side-encryption-configuration '{\n    \"Rules\": [{\n      \"ApplyServerSideEncryptionByDefault\": {\n        \"SSEAlgorithm\": \"aws:kms\",\n        \"KMSMasterKeyID\": \"arn:aws:kms:sa-east-1:111122223333:key/1111abcd-2222-3333-4444-5555eeee6666\"\n      },\n      \"BucketKeyEnabled\": true\n    }]\n  }'\n```"
                    },
                    {
                        "type": "text",
                        "value": "## 4. SSE-C e DSSE-KMS\n\nDuas variantes que aparecem menos, mas rendem questão:\n\n- **SSE-C**: a chave é sua e viaja no header de cada request, obrigatoriamente por HTTPS. O S3 usa, descarta e nunca armazena o material. Requisito do tipo a chave nunca sai da empresa desenha essa resposta.\n- **DSSE-KMS**: camada dupla, uma do KMS e uma do S3, pra exigências de múltiplas camadas de criptografia. Em permissões e operação, comporta-se como SSE-KMS."
                    },
                    {
                        "type": "text",
                        "value": "## 5. Bucket keys: a válvula de custo\n\nCom **S3 Bucket Keys**, o S3 pede ao KMS uma chave de nível de bucket e deriva dela as chaves de objeto no momento da cifragem. Em vez de uma requisição KMS por objeto, uma requisição atende uma leva de objetos: a fatura de requisições do KMS cai drasticamente sem trocar de algoritmo nem perder o rastro no CloudTrail.\n\nCenário de identificação instantânea: SSE-KMS com CMK, lake com milhões de objetos pequenos, fatura KMS alta e requisito de continuar controlando a chave. Resposta: ativar bucket keys."
                    },
                    {
                        "type": "quote",
                        "value": "Trocar SSE-KMS por SSE-S3 derruba o custo, mas o enunciado costuma amarrar o requisito de controle e auditoria de chave: nesse caso a resposta é bucket keys, e não a troca da opção de criptografia."
                    },
                    {
                        "type": "text",
                        "value": "## 6. Demais serviços e o trânsito\n\nA mesma pergunta nos outros armazenamentos, em uma passada:\n\n- **EBS**: volume cifrado com chave do KMS na criação; snapshots herdam a cifra.\n- **RDS e Aurora**: criptografia em repouso com KMS definida na criação; réplicas e snapshots seguem a chave.\n- **Redshift**: cifrado com KMS por padrão, com chave do serviço ou CMK própria.\n- **DynamoDB**: cifrado em repouso por padrão, com opção de CMK do cliente.\n\nNo trânsito, os endpoints falam TLS e a bucket policy com deny quando `aws:SecureTransport` é falso garante que nada entre por HTTP puro."
                    },
                    {
                        "type": "text",
                        "value": "## 7. Resumo da aula\n\n- SSE-S3 é a linha de base sem custo; SSE-KMS agrega controle, auditoria e revogação por chave.\n- Consumidor de objeto SSE-KMS precisa de `kms:Decrypt` além do `s3:GetObject`.\n- Bucket keys reduzem drasticamente as chamadas KMS mantendo SSE-KMS.\n- EBS, RDS, Redshift e DynamoDB cifram em repouso com KMS; o trânsito é TLS por padrão."
                    }
                ],
                "questions": [
                    {
                        "statement": "Qual opção de criptografia do S3 usa chave gerenciada inteiramente pela AWS, sem política de chave pra administrar e sem custo adicional?",
                        "difficulty": "facil",
                        "explanation": "SSE-S3 usa chave do próprio serviço, sem gestão nem cobrança extra: é a linha de base. As opções com KMS geram política de chave e chamadas cobradas; SSE-C exige a chave do cliente em cada request.",
                        "options": [
                            {
                                "text": "SSE-S3",
                                "isCorrect": true
                            },
                            {
                                "text": "SSE-KMS com customer managed key",
                                "isCorrect": false
                            },
                            {
                                "text": "SSE-C com chave enviada a cada request",
                                "isCorrect": false
                            },
                            {
                                "text": "DSSE-KMS com duas camadas de criptografia",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "O setor de compliance exige controlar quem cifra e decifra cada objeto, auditar o uso da chave no CloudTrail e revogar o acesso de um consumidor sem mexer no bucket. Qual opção atende?",
                        "difficulty": "facil",
                        "explanation": "SSE-KMS com CMK própria reúne os três requisitos: a política da chave controla principals, o uso vira evento no CloudTrail e a revogação acontece na chave. SSE-S3 não expõe controle de chave; SSE-C transfere a operação pro cliente; TLS protege o trânsito, não o repouso.",
                        "options": [
                            {
                                "text": "SSE-KMS com customer managed key",
                                "isCorrect": true
                            },
                            {
                                "text": "SSE-S3 com a chave padrão do próprio serviço",
                                "isCorrect": false
                            },
                            {
                                "text": "SSE-C com chaves mantidas pelo próprio cliente",
                                "isCorrect": false
                            },
                            {
                                "text": "TLS obrigatório com deny em requests HTTP",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Um lake cifrado com SSE-KMS e CMK própria tem milhões de objetos pequenos, e a fatura de requisições do KMS ficou alta. A política de segurança exige continuar com SSE-KMS na mesma chave. O que reduz o custo?",
                        "difficulty": "medio",
                        "explanation": "Bucket keys fazem o S3 derivar chaves de objeto de uma chave de nível de bucket, cortando a maior parte das chamadas ao KMS sem trocar algoritmo nem chave. Migrar pra chave gerenciada perde a política da CMK; versionamento e compactação não mexem nas requisições de cifragem.",
                        "options": [
                            {
                                "text": "Habilitar S3 Bucket Keys",
                                "isCorrect": true
                            },
                            {
                                "text": "Migrar a CMK para uma chave gerenciada pela AWS",
                                "isCorrect": false
                            },
                            {
                                "text": "Ativar o versionamento do bucket de dados",
                                "isCorrect": false
                            },
                            {
                                "text": "Reduzir a contagem de objetos com compactação",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Uma query no Athena sobre tabela com dados cifrados devolve AccessDenied. A role do trabalho tem `s3:GetObject` no bucket e o caminho dos objetos está correto. O bucket usa SSE-KMS com CMK do time. O que falta?",
                        "difficulty": "medio",
                        "explanation": "Objeto SSE-KMS exige as duas portas: `s3:GetObject` no bucket e `kms:Decrypt` na chave, concedida na política da CMK. Como a leitura de objeto está coberta, falta a permissão na chave; ACL pública e recriar a tabela não resolvem acesso a dado cifrado.",
                        "options": [
                            {
                                "text": "Conceder kms:Decrypt na CMK para a role",
                                "isCorrect": true
                            },
                            {
                                "text": "Adicionar s3:ListBucket na política da role",
                                "isCorrect": false
                            },
                            {
                                "text": "Tornar o objeto público por ACL de leitura",
                                "isCorrect": false
                            },
                            {
                                "text": "Recriar a tabela no catálogo sem criptografia",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Uma regulamentação exige que a empresa possua o material de chave, o envie em cada operação de leitura e escrita, e que a AWS nunca armazene esse material. Qual opção de criptografia do S3 atende?",
                        "difficulty": "dificil",
                        "explanation": "SSE-C é exatamente esse contrato: a chave viaja no header de cada request por HTTPS e o S3 descarta após o uso. CMK no KMS mantém o material guardado pela AWS; SSE-S3 e DSSE-KMS também deixam a guarda com o serviço.",
                        "options": [
                            {
                                "text": "SSE-C",
                                "isCorrect": true
                            },
                            {
                                "text": "SSE-KMS com customer managed key",
                                "isCorrect": false
                            },
                            {
                                "text": "SSE-S3 com chave gerenciada pelo serviço",
                                "isCorrect": false
                            },
                            {
                                "text": "DSSE-KMS com duas camadas independentes",
                                "isCorrect": false
                            }
                        ]
                    }
                ]
            },
            {
                "titulo": "Lake Formation: permissões no catálogo",
                "blocks": [
                    {
                        "type": "text",
                        "value": "# Lake Formation: permissões no catálogo\n\nIAM protege recursos da AWS, mas dado pede governo mais fino: este analista vê esta coluna, aquele time vê só este banco. O **AWS Lake Formation** senta sobre o Glue Data Catalog e concede permissão de banco, tabela, coluna e até linha. Esta aula mostra o modelo, as LF-tags e o compartilhamento entre contas."
                    },
                    {
                        "type": "quote",
                        "value": "Modelo cobrado: **IAM permite e Lake Formation concede**. Na hora da query, o Lake Formation entrega credenciais temporárias com o escopo exato do grant. Enunciado que fala de permissão em coluna ou governança central do catálogo aponta pra cá."
                    },
                    {
                        "type": "text",
                        "value": "## 1. O problema que o Lake Formation resolve\n\nSem Lake Formation, acesso a tabela do catálogo é tudo ou nada por IAM: quem tem permissão no catálogo e leitura no S3 lê a tabela inteira, todas as colunas, todas as linhas.\n\nO dado real tem granularidade fina: `salario` só pro time de pessoas, `cpf` só pra conformidade, o resto pra todo mundo. Empurrar esse controle pra views SQL espalhadas vira pesadelo de auditoria. O Lake Formation centraliza: registra os bancos do catálogo como recursos governados e passa a **autorizar cada acesso** por cima do IAM."
                    },
                    {
                        "type": "table",
                        "value": "[[\"Nível\",\"O que concede\",\"Exemplo de operação\"],[\"Banco de dados\",\"administrar as estruturas\",\"CREATE_TABLE, ALTER\"],[\"Tabela\",\"a tabela inteira\",\"SELECT, INSERT\"],[\"Coluna\",\"só as colunas nomeadas\",\"SELECT em id e regiao\"],[\"Linha\",\"só as linhas do filtro\",\"data filter por regiao\"]]"
                    },
                    {
                        "type": "text",
                        "value": "## 2. O grant que desce até a coluna\n\nO grant característico é o de **coluna**: o principal recebe `SELECT` apenas nas colunas listadas, e a query que referencia coluna fora da lista falha. Com **data filters**, o filtro desce à linha, liberando registros por predicado.\n\nTambém existem permissões de concessão, como `GRANT` e `REVOKE` dentro do Lake Formation, que permitem delegar a administração de um domínio de dado sem entregar o resto do catálogo."
                    },
                    {
                        "type": "text",
                        "value": "## 3. Credenciais temporárias na hora da query\n\nQuando o analista roda SQL no Athena sobre tabela governada, o caminho é: o Athena pede ao Lake Formation as credenciais daquele principal pra aquela tabela; o Lake Formation cruza os grants, emite credenciais **temporárias via STS** com o escopo do concedido, e a query roda com elas. O EMR e o Redshift Spectrum seguem o mesmo caminho de pedir credenciais ao Lake Formation.\n\nConsequência prática: o S3 do dado segue fechado por IAM; o acesso passa pela agência do Lake Formation, e revogar o grant corta o acesso na query seguinte."
                    },
                    {
                        "type": "text",
                        "value": "## 4. LF-tags: governança por atributo\n\nGrant tabela a tabela não escala pra centenas de tabelas. As **LF-tags** etiquetam recursos e principals com pares chave-valor (`dominio=financeiro`, `sensibilidade=alta`), e uma **LFTagPolicy** exprime a regra: quem carrega a tag X acessa recursos com a tag Y.\n\nMudar a permissão de um domínio inteiro vira mudar uma expressão, não quinhentos grants. É controle de acesso por atributo aplicado ao catálogo, e a resposta de prova pra governança de lake grande."
                    },
                    {
                        "type": "code",
                        "value": "```bash\naws lakeformation grant-permissions \\\n  --principal DataLakePrincipalIdentifier=arn:aws:iam::111122223333:user/analista-vendas \\\n  --resource 'TableWithColumns={DatabaseName=prd,Name=clientes,ColumnNames=[id,regiao,segmento]}' \\\n  --permissions SELECT\n```"
                    },
                    {
                        "type": "text",
                        "value": "## 5. Compartilhamento cross-account\n\nO Lake Formation também compartilha recursos do catálogo **entre contas** com o RAM por baixo: a conta dona concede à conta consumidora, e a conta consumidora cria um **resource link** no próprio catálogo apontando pro recurso compartilhado. O time da outra conta consulta pelo Athena local, sem que os dados saiam do lugar nem precisem de cópia.\n\nÉ o desenho clássico de conta de dados e conta de analytics: governança fica com a dona, consumo fica com quem analisa."
                    },
                    {
                        "type": "quote",
                        "value": "Pegadinha recorrente: conceder no Lake Formation e esquecer o IAM. O principal ainda precisa das permissões IAM do catálogo; acesso negado logo após o grant costuma ser a outra metade faltando."
                    },
                    {
                        "type": "text",
                        "value": "## 6. Resumo da aula\n\n- Lake Formation governa banco, tabela, coluna e linha sobre o catálogo do Glue.\n- Credenciais temporárias via STS na hora da query: Athena, EMR e Spectrum pedem ao LF.\n- LF-tags escalam a governança por atributo em vez de grant por tabela.\n- Cross-account usa RAM e resource link, sem copiar o dado."
                    }
                ],
                "questions": [
                    {
                        "statement": "Analistas de vendas precisam consultar a tabela `clientes`, mas as colunas `salario` e `cpf` só o time de conformidade pode ver. Qual recurso concede exatamente isso?",
                        "difficulty": "facil",
                        "explanation": "O Lake Formation concede SELECT na lista de colunas nomeadas; colunas fora da lista falham na query. IAM não desce à coluna; view espalha governança pelos bancos; bucket policy governa objeto, não campo.",
                        "options": [
                            {
                                "text": "Permissão de coluna no Lake Formation",
                                "isCorrect": true
                            },
                            {
                                "text": "Política IAM com Condition por faixa de IP",
                                "isCorrect": false
                            },
                            {
                                "text": "View SQL materializada no banco de destino",
                                "isCorrect": false
                            },
                            {
                                "text": "Bucket policy que nega os prefixos das colunas",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Como o acesso chega ao dado quando um analista roda no Athena uma query sobre tabela governada pelo Lake Formation?",
                        "difficulty": "facil",
                        "explanation": "O Athena pede ao Lake Formation credenciais temporárias via STS com o escopo exato dos grants do principal. Nada de access key ou senha: o modelo é agência de credenciais de curtíssima vida emitida na hora da query.",
                        "options": [
                            {
                                "text": "Credenciais temporárias emitidas pelo Lake Formation",
                                "isCorrect": true
                            },
                            {
                                "text": "Access key de longa duração compartilhada do catálogo",
                                "isCorrect": false
                            },
                            {
                                "text": "Senha do Glue Data Catalog cadastrada por usuário",
                                "isCorrect": false
                            },
                            {
                                "text": "Certificado TLS dedicado emitido pelo serviço Athena",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "O time concedeu `SELECT` na tabela da prata para o grupo de analistas no Lake Formation, mas a query no Athena ainda devolve AccessDenied. Qual a causa mais provável?",
                        "difficulty": "medio",
                        "explanation": "IAM permite e Lake Formation concede: o principal também precisa das permissões IAM básicas do catálogo. Partições faltando dariam erro de schema ou resultado vazio, e assinatura de request não é renovada manualmente; a dupla IAM e LF é o padrão cobrado.",
                        "options": [
                            {
                                "text": "Falta a permissão IAM no Glue Data Catalog",
                                "isCorrect": true
                            },
                            {
                                "text": "A tabela ficou sem as partições recém catalogadas",
                                "isCorrect": false
                            },
                            {
                                "text": "O Athena exige renovação da assinatura de request",
                                "isCorrect": false
                            },
                            {
                                "text": "O crawler reescreveu a tabela sem as permissões",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "O lake cresceu para centenas de tabelas em domínios como financeiro, RH e vendas, e conceder acesso tabela a tabela virou manutenção interminável. Qual recurso do Lake Formation escala essa governança?",
                        "difficulty": "medio",
                        "explanation": "LF-tags etiquetam recursos e principals, e a LFTagPolicy exprime quem acessa o quê por atributo; mudar um domínio é mudar a expressão. Script de grants multiplica manutenção; buckets por domínio fragmentam o lake; views não são governança.",
                        "options": [
                            {
                                "text": "LF-tags com política por expressão de tags",
                                "isCorrect": true
                            },
                            {
                                "text": "Um grant individual por tabela com script Python",
                                "isCorrect": false
                            },
                            {
                                "text": "Buckets separados por domínio com VPC endpoints",
                                "isCorrect": false
                            },
                            {
                                "text": "Views criadas no Athena por esquema de domínio",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "A conta de dados precisa deixar o time de analytics de outra conta consultar uma tabela governada pelo Athena deles, sem copiar arquivos e mantendo os grants na conta dona. Qual caminho?",
                        "difficulty": "dificil",
                        "explanation": "O Lake Formation compartilha o recurso do catálogo entre contas com o RAM; a conta consumidora cria um resource link e consulta com os grants da dona, sem mover dado. Copiar duplica a governança; role larga viola least privilege; DMS replicaria banco, não governa catálogo.",
                        "options": [
                            {
                                "text": "Compartilhamento cross-account com resource link",
                                "isCorrect": true
                            },
                            {
                                "text": "Copiar os arquivos Parquet para a conta de destino",
                                "isCorrect": false
                            },
                            {
                                "text": "Role assumível com acesso total na conta de dados",
                                "isCorrect": false
                            },
                            {
                                "text": "Replicação contínua com DMS para a outra conta",
                                "isCorrect": false
                            }
                        ]
                    }
                ]
            },
            {
                "titulo": "Macie, CloudTrail e auditoria de acesso",
                "blocks": [
                    {
                        "type": "text",
                        "value": "# Macie, CloudTrail e auditoria de acesso\n\nGovernança sem auditoria é promessa. Esta aula monta o trio de visibilidade do lake: **Macie** pra descobrir dado sensível que ninguém catalogou, **CloudTrail** pra registrar quem fez o quê e **CloudWatch Logs** com mascaramento pra log de aplicação sem vazamento. Juntos, respondem as perguntas que um auditor faz."
                    },
                    {
                        "type": "quote",
                        "value": "Associação de prova: **achar PII no S3 é Macie; saber quem chamou a API é CloudTrail; registrar cada GET de objeto é data event do S3**. Quando o enunciado junta auditoria e custo, a resposta é afunilar o escopo dos data events, e não criar mais trilha."
                    },
                    {
                        "type": "text",
                        "value": "## 1. Macie: descoberta de sensibilidade\n\nO **Amazon Macie** varre objetos do S3 e classifica conteúdo sensível com machine learning e identificadores gerenciados: números de documentos, cartões, e-mails, chaves de API. O resultado chega como **findings**, com severidade e localização (bucket, prefixo, objeto).\n\nO valor pro data lake é a descoberta que precede a governança: antes de proteger, você precisa saber que existe um dump de produção esquecido na bronze. O Macie aponta; a classificação das tabelas e a política de acesso são consequência do que ele achou."
                    },
                    {
                        "type": "text",
                        "value": "## 2. O que fazer com os findings\n\nFinding sem fluxo é ruído. O caminho saudável: findings publicam eventos no EventBridge, que dispara remediação (mover, cifrar, restringir acesso) e alimenta o inventário de dado sensível que sustenta tags e políticas do Lake Formation. O Macie também integra com o Security Hub pra visão consolidada de segurança da conta."
                    },
                    {
                        "type": "text",
                        "value": "## 3. CloudTrail: o livro caixa da conta\n\nO **CloudTrail** registra as chamadas de API da conta: quem (identidade), o quê (evento), quando, de onde (IP de origem) e a resposta. É a fonte primária pra perguntas do tipo quem apagou essa tabela e quem leu esse bucket na terça.\n\nUma trilha criada no console cobre todas as regiões por padrão, e pode ser organizacional, centralizando as contas do organization numa trilha só. Boas práticas de prova: trilha multi-região entregue num bucket de conta de segurança, com acesso restrito e entrega cifrada."
                    },
                    {
                        "type": "table",
                        "value": "[[\"Tipo de evento\",\"O que registra\",\"Custo\"],[\"Management\",\"APIs de controle de todos os serviços\",\"primeira cópia sem custo adicional\"],[\"Data event do S3\",\"GET e PUT de objeto por bucket escolhido\",\"cobrado por evento\"],[\"Data event do Lambda\",\"invocações de função por função\",\"cobrado por evento\"],[\"Insights\",\"anomalias de atividade detectadas\",\"cobrado por insight\"]]"
                    },
                    {
                        "type": "text",
                        "value": "## 4. Data events do S3: quando ligar\n\nManagement events cobrem a administração, mas **ler e gravar objeto não aparece neles**. Pra auditoria de acesso a dados, como todo GET e PUT no bucket de pagamentos, ligam-se os **data events do S3**, com escopo por bucket ou prefixo.\n\nO detalhe que a prova cobra é o custo: data events são cobrados por evento, e um lake movimentado gera milhões. A prática correta é ligar nos buckets que carregam dado sensível e deixar os demais de fora, em vez de ligar em tudo e descobrir na fatura."
                    },
                    {
                        "type": "text",
                        "value": "## 5. CloudWatch Logs e mascaramento\n\nLog de aplicação é o esconderijo favorito de dado pessoal: e-mail no stack trace, CPF na linha de request. Duas camadas resolvem:\n\n- **Mascarar na origem**: o código já registra `joao***@empresa.com`. É a proteção mais forte porque o valor original nunca é gravado.\n- **Data protection policy do CloudWatch Logs**: o grupo de logs recebe uma política que mascara identificadores sensíveis na exibição; ver o original exige permissão explícita de unmask.\n\nO mascaramento do CloudWatch não reescreve o que já está gravado: ele controla o que cada olho vê."
                    },
                    {
                        "type": "code",
                        "value": "```bash\n# Quem apagou a tabela do catálogo? Busque no histórico de eventos\naws cloudtrail lookup-events \\\n  --lookup-attributes AttributeKey=EventName,AttributeValue=DeleteTable \\\n  --max-results 10\n\n# Varredura pontual de descoberta de PII com Macie em um bucket\naws macie2 start-classification-job \\\n  --job-type ONE_TIME \\\n  --name auditoria-bronze \\\n  --s3-job-definition \\\n    'bucketDefinitions=[{accountId=111122223333,buckets=[meu-lake-bronze]}]'\n```"
                    },
                    {
                        "type": "quote",
                        "value": "Cenário assinado: auditar acesso a dados sem estourar custo. A resposta combina data events só nos buckets com dado sensível e uma trilha de management cobrindo a conta toda."
                    },
                    {
                        "type": "text",
                        "value": "## 6. Resumo da aula\n\n- Macie descobre PII em objetos do S3 e entrega findings pra classificação e remediação.\n- CloudTrail registra quem chamou qual API; management events têm a primeira cópia sem custo adicional.\n- Data events do S3 auditam leitura e escrita de objeto, com cobrança por evento: escopo enxuto.\n- Log de aplicação mascara na origem ou com data protection policy do CloudWatch Logs."
                    }
                ],
                "questions": [
                    {
                        "statement": "Antes de reforçar a governança, o time quer descobrir quais objetos do lake contêm CPF, números de cartão e e-mails. Qual serviço faz essa descoberta?",
                        "difficulty": "facil",
                        "explanation": "Macie classifica conteúdo sensível em objetos do S3 com machine learning e identificadores gerenciados, gerando findings. Config audita configuração, Inspector acha vulnerabilidade de compute e CloudTrail registra chamadas, não conteúdo.",
                        "options": [
                            {
                                "text": "Amazon Macie",
                                "isCorrect": true
                            },
                            {
                                "text": "AWS Config",
                                "isCorrect": false
                            },
                            {
                                "text": "Amazon Inspector",
                                "isCorrect": false
                            },
                            {
                                "text": "CloudTrail com data events",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "O auditor quer saber qual identidade apagou uma tabela do catálogo ontem às 3h da manhã. Onde procurar primeiro?",
                        "difficulty": "facil",
                        "explanation": "DeleteTable é chamada de API de controle, registrada nos management events do CloudTrail com identidade e horário. Log do job só existe se um job rodou; Data Quality mede regras; server access logs mostram objeto, não API de catálogo.",
                        "options": [
                            {
                                "text": "CloudTrail com eventos de management",
                                "isCorrect": true
                            },
                            {
                                "text": "CloudWatch Logs do job de Glue da madrugada",
                                "isCorrect": false
                            },
                            {
                                "text": "Glue Data Quality da tabela afetada",
                                "isCorrect": false
                            },
                            {
                                "text": "S3 server access logs do bucket de dados",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "O setor de pagamentos exige auditoria de cada leitura e escrita de objeto no bucket que guarda dados de cartão. Qual configuração do CloudTrail atende?",
                        "difficulty": "medio",
                        "explanation": "Operação em objeto aparece nos data events do S3, habilitados por bucket ou prefixo. Management events não registram GET e PUT de objeto; Macie classifica conteúdo; flow logs mostram tráfego de rede, não chamadas de API.",
                        "options": [
                            {
                                "text": "Data events do S3 nesse bucket",
                                "isCorrect": true
                            },
                            {
                                "text": "Management events globais em modo somente leitura",
                                "isCorrect": false
                            },
                            {
                                "text": "Macie com jobs agendados nesse bucket",
                                "isCorrect": false
                            },
                            {
                                "text": "VPC Flow Logs do endpoint do S3",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "O time ligou data events do S3 para todos os buckets da organização e a fatura do CloudTrail disparou. Qual prática reduz o custo mantendo a auditoria dos dados sensíveis?",
                        "difficulty": "medio",
                        "explanation": "Data events são cobrados por evento: o escopo certo é bucket a bucket, nos que carregam dado sensível. Retenção menor destrói histórico de auditoria; Glacier e gzip comprimem armazenamento sem tocar o volume de eventos cobrados.",
                        "options": [
                            {
                                "text": "Ativar data events só nos buckets sensíveis",
                                "isCorrect": true
                            },
                            {
                                "text": "Reduzir o período de retenção da trilha para 7 dias",
                                "isCorrect": false
                            },
                            {
                                "text": "Exportar a trilha para o S3 Glacier Flexible",
                                "isCorrect": false
                            },
                            {
                                "text": "Compactar os logs com gzip no upload",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "A aplicação grava logs estruturados no CloudWatch Logs com o e-mail do cliente em vários campos. O time precisa mascarar o que cada pessoa vê sem regravar os logs existentes. Qual recurso atende?",
                        "difficulty": "dificil",
                        "explanation": "A data protection policy mascara identificadores sensíveis na exibição, e o original só aparece pra quem tem permissão de unmask, sem reescrita. Macie varre S3, não grupos de logs; regravar stream é caro e perde ordenação; sed em arquivo não governa acesso.",
                        "options": [
                            {
                                "text": "Política de data protection do CloudWatch Logs",
                                "isCorrect": true
                            },
                            {
                                "text": "Macie apontado para os grupos de logs do serviço",
                                "isCorrect": false
                            },
                            {
                                "text": "Lambda que lê e regrava cada log stream do grupo",
                                "isCorrect": false
                            },
                            {
                                "text": "Pipeline com sed aplicado sobre os arquivos de log",
                                "isCorrect": false
                            }
                        ]
                    }
                ]
            },
            {
                "titulo": "LGPD no data lake: retenção e anonimização",
                "blocks": [
                    {
                        "type": "text",
                        "value": "# LGPD no data lake: retenção e anonimização\n\nA LGPD transforma escolhas de arquitetura em obrigações: dado pessoal tem prazo de validade, titular tem direitos, e log mal cuidado é dado pessoal exposto. Esta aula traduz a lei em ferramentas de engenharia: lifecycle pra retenção, transformação na prata pra anonimização e caminhos pra exclusão a pedido."
                    },
                    {
                        "type": "quote",
                        "value": "Regra de ouro: **retenção se resolve com lifecycle; privacidade se resolve transformando o dado na prata; exclusão a pedido se resolve reprocessando a bronze ou tombando por chave**. Dado pessoal em log é o risco que ninguém colocou no desenho original."
                    },
                    {
                        "type": "text",
                        "value": "## 1. O que a LGPD exige do engenheiro\n\nOs princípios da lei viram tarefas técnicas:\n\n- **Finalidade e minimização**: coletar só o necessário pro objetivo declarado. A tabela inteira de um CRM raramente precisa estar no lake.\n- **Retenção**: guardar só enquanto necessário; passado o prazo, eliminar.\n- **Direitos do titular**: acesso, correção e eliminação do dado pessoal, com prazo de resposta.\n- **Segurança**: proteção proporcional ao risco, incluindo cifrar e restringir acesso.\n\nDado anonimizado de verdade deixa de ser dado pessoal e sai do escopo dos direitos do titular: a lei vira projeto de pipeline, não documento de compliance."
                    },
                    {
                        "type": "text",
                        "value": "## 2. Retenção com lifecycle\n\nO prazo de retenção vira regra de **lifecycle do S3**: transição pra classes frias conforme o dado esfria e **expiration** quando o prazo acaba. Duas armadilhas:\n\n- **Versioning**: expirar a versão corrente sem expirar as antigas deixa o dado vivo no histórico. A regra precisa alcançar as versões anteriores.\n- **Bronze imutável não é retenção eterna**: o argumento forense não elimina o prazo legal; prefixo com dado pessoal pede janela menor.\n\nQuando a exigência é o contrário, dado imutável por lei, o recurso é o Object Lock em modo compliance. Retenção com prazo e imutabilidade são exigências diferentes com ferramentas diferentes."
                    },
                    {
                        "type": "code",
                        "value": "```json\n{\n  \"Rules\": [{\n    \"ID\": \"retencao-bronze-pessoal\",\n    \"Filter\": { \"Prefix\": \"bronze/clientes/\" },\n    \"Status\": \"Enabled\",\n    \"Transitions\": [{ \"Days\": 90, \"StorageClass\": \"GLACIER_IR\" }],\n    \"Expiration\": { \"Days\": 1825 },\n    \"NoncurrentVersionExpiration\": { \"NoncurrentDays\": 30 }\n  }]\n}\n```"
                    },
                    {
                        "type": "text",
                        "value": "## 3. Anonimizar e pseudonimizar na prata\n\nA prata é o lugar da transformação de privacidade, porque a bronze fica fiel à origem e a ouro serve consumo:\n\n- **Anonimização**: remover ou generalizar além da recuperação. Idade vira faixa, CEP vira cidade, e o valor original some. O resultado deixa de ser dado pessoal.\n- **Pseudonimização**: trocar o identificador por token estável, como hash com sal controlado. Não é anônimo: com o dicionário, reidentifica. Em troca, preserva a capacidade de juntar eventos do mesmo titular pra análise.\n\nA decisão clássica: análise agregada pede anonimização; jornada por titular sem expor identidade pede pseudonimização com o dicionário bem guardado."
                    },
                    {
                        "type": "code",
                        "value": "```sql\n-- Prata: o documento vira token estável; o sal chega como parâmetro do job\nSELECT\n  to_hex(sha256(to_utf8(concat(cpf, ':', 'exemplo-de-sal')))) AS titular_token,\n  regiao,\n  valor,\n  date_trunc('month', data_pedido) AS mes\nFROM clientes_bronze;\n```"
                    },
                    {
                        "type": "table",
                        "value": "[[\"Técnica\",\"O que faz com o identificador\",\"Reidentificação\"],[\"Anonimização\",\"remove ou generaliza o valor\",\"não é mais possível\"],[\"Pseudonimização\",\"troca por token estável\",\"possível com o dicionário\"],[\"Mascaramento\",\"esconde parte do valor na exibição\",\"o original segue gravado\"],[\"Criptografia\",\"cifra o valor em repouso\",\"possível com a chave em mãos\"]]"
                    },
                    {
                        "type": "text",
                        "value": "## 4. Direito de exclusão\n\nO titular pede eliminação. Três caminhos, do mais caro ao mais engenhoso:\n\n1. **Reprocessar a bronze**: refazer as partições afetadas sem o titular e reconstruir prata e ouro. Correto e caro em lake grande; viável quando os pedidos são raros.\n2. **Tombamento por chave**: gravar o token do titular numa tabela de exclusão; toda consulta filtra as chaves tombadas, e a reescrita física das partições acontece em janelas de manutenção.\n3. **Reescrita dirigida**: localizar as partições que contêm a chave e reescrever só elas, quando o particionamento permite mirar o titular.\n\nO que não atende: apagar a tabela do catálogo, negar acesso por Lake Formation ou esconder atrás de permissão. O dado continua existindo, e a lei pede eliminação."
                    },
                    {
                        "type": "text",
                        "value": "## 5. Dado pessoal em logs\n\nO risco subestimado: o pipeline loga payload, e payload tem CPF, e-mail e telefone. Três camadas de defesa:\n\n- Não logar dado pessoal: logar chaves e identificadores, nunca o corpo da mensagem.\n- Mascarar na origem quando o campo precisa aparecer no log.\n- Data protection policy do CloudWatch Logs como rede de segurança pra exibição.\n\nContar com expurgo tardio não funciona: log replicado pra ferramenta de observabilidade vira dado pessoal em mais um lugar pra governar."
                    },
                    {
                        "type": "quote",
                        "value": "Na prova, exclusão a pedido em lake com bronze imutável tem resposta dupla: reprocessar as partições da bronze sem o titular ou tombamento por chave com filtro nas consultas. Esconder o dado por permissão nunca conta como exclusão."
                    },
                    {
                        "type": "text",
                        "value": "## 6. Resumo da aula\n\n- Retenção vira lifecycle com expiration, alcançando também as versões antigas.\n- Anonimização remove a reidentificação; pseudonimização troca por token estável com dicionário guardado.\n- Exclusão do titular: reprocessar partições da bronze, tombamento por chave ou reescrita dirigida.\n- Log de pipeline é dado pessoal em potencial: mascare na origem."
                    }
                ],
                "questions": [
                    {
                        "statement": "A política da empresa determina que dados brutos de clientes fiquem disponíveis por 5 anos e sejam removidos depois. Qual recurso do S3 automatiza essa eliminação?",
                        "difficulty": "facil",
                        "explanation": "A regra de lifecycle com expiration apaga objetos ao fim do prazo, sem cron manual. Object Lock garante imutabilidade, o oposto de apagar; Intelligent-Tiering só muda classe de armazenamento; Scheduler exigiria job próprio pra deletar.",
                        "options": [
                            {
                                "text": "Lifecycle com expiration",
                                "isCorrect": true
                            },
                            {
                                "text": "Object Lock em modo governance",
                                "isCorrect": false
                            },
                            {
                                "text": "Intelligent-Tiering com arquivamento",
                                "isCorrect": false
                            },
                            {
                                "text": "EventBridge Scheduler mensal",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Na prata, o `cpf` é trocado por um token estável, e o dicionário que liga token a documento fica guardado à parte, com acesso restrito. As análises precisam continuar juntando eventos do mesmo titular. Qual técnica é essa?",
                        "difficulty": "facil",
                        "explanation": "Pseudonimização troca o identificador por token estável e mantém a reidentificação possível pelo dicionário: junta eventos sem expor a identidade. Anonimização remove a recuperação; SSE-KMS protege repouso; generalização perde o vínculo por titular.",
                        "options": [
                            {
                                "text": "Pseudonimização",
                                "isCorrect": true
                            },
                            {
                                "text": "Anonimização com supressão total",
                                "isCorrect": false
                            },
                            {
                                "text": "Criptografia com SSE-KMS",
                                "isCorrect": false
                            },
                            {
                                "text": "Generalização por faixa de CEP",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Um titular pede a eliminação dos dados dele no lake. O dado vive na bronze em Parquet particionado por data, imutável por política. Qual abordagem está alinhada com a arquitetura?",
                        "difficulty": "medio",
                        "explanation": "Reprocessar as partições afetadas sem o titular reconstrói as camadas sem o dado, usando a bronze como fonte. Apagar o bucket destrói dados de outros titulares; flag esconde sem eliminar; negar acesso não é exclusão.",
                        "options": [
                            {
                                "text": "Reprocessar as partições da bronze sem o titular",
                                "isCorrect": true
                            },
                            {
                                "text": "Apagar o bucket inteiro da camada bronze do lake",
                                "isCorrect": false
                            },
                            {
                                "text": "Marcar com flag deleted e manter o dado gravado",
                                "isCorrect": false
                            },
                            {
                                "text": "Negar acesso via Lake Formation e encerrar o pedido",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Os logs da aplicação de ingestão carregam IP completo e e-mail dos usuários, o que caracteriza dado pessoal. Qual ação reduz o risco na origem?",
                        "difficulty": "medio",
                        "explanation": "Mascarar no momento do log impede o dado pessoal de existir no armazenamento de observabilidade. Log com identificador é dado pessoal sim; Glacier estende a retenção; criptografar protege contra terceiros, mas não contra acesso legítimo interno.",
                        "options": [
                            {
                                "text": "Mascarar na origem antes de gravar o log",
                                "isCorrect": true
                            },
                            {
                                "text": "Deixar como está, pois log não é dado pessoal",
                                "isCorrect": false
                            },
                            {
                                "text": "Guardar os logs no Glacier por dez anos",
                                "isCorrect": false
                            },
                            {
                                "text": "Criptografar o grupo de logs com uma CMK dedicada",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "O lake tem anos de histórico e reprocessar tudo a cada pedido de exclusão é inviável, mas a eliminação precisa valer nas consultas desde o pedido. Qual padrão atende?",
                        "difficulty": "dificil",
                        "explanation": "O tombamento por chave grava o token do titular numa tabela de exclusão, toda consulta filtra as chaves tombadas e a reescrita física acontece em janelas de manutenção. Reprocessar tudo é o custo inviável citado; permissão não elimina; banco transacional troca a arquitetura do lake.",
                        "options": [
                            {
                                "text": "Índice de exclusão por titular aplicado nas consultas",
                                "isCorrect": true
                            },
                            {
                                "text": "Reprocessar toda a bronze a cada pedido de exclusão",
                                "isCorrect": false
                            },
                            {
                                "text": "Manter o dado e confiar na permissão do Lake Formation",
                                "isCorrect": false
                            },
                            {
                                "text": "Converter o lake em banco transacional com DELETE",
                                "isCorrect": false
                            }
                        ]
                    }
                ]
            }
        ]
    },
    {
        "titulo": "Módulo 7 - Fechamento e prova",
        "aulas": [
            {
                "titulo": "O mapa de decisão: escolhendo o serviço",
                "blocks": [
                    {
                        "type": "text",
                        "value": "# O mapa de decisão: escolhendo o serviço\n\nTodo o conteúdo da trilha agora cabe numa página: uma árvore de decisão que leva qualquer cenário de prova ao serviço certo. Esta aula consolida o mapa, treina o raciocínio em etapas e prepara o terreno pros cenários das próximas aulas."
                    },
                    {
                        "type": "quote",
                        "value": "A resposta certa atende a **todas** as restrições do enunciado: volume, latência, custo, operação e segurança. A quase certa resolve o problema principal e viola uma restrição que você deixou passar."
                    },
                    {
                        "type": "text",
                        "value": "## 1. Primeira bifurcação: a latência decide lote ou streaming\n\nAntes de pensar em nome de serviço, responda: quanto tempo pode passar entre o evento acontecer e o dado estar disponível?\n\n- **Horas ou dias**: lote. Dados acumulam no S3 e um job agendado processa tudo de uma vez. Mais barato, mais simples de operar e reprocessar.\n- **Minutos**: micro-batch, ainda território de jobs agendados em janelas curtas (Glue a cada 15 minutos, por exemplo).\n- **Segundos**: streaming. O evento é capturado, transportado e processado no ato.\n\nA prova pune quem propõe streaming pra requisito de horas: a frase 'o painel é atualizado uma vez por dia' fecha a questão no lote. E pune o contrário: 'detectar fraude no momento da transação' elimina qualquer resposta com carga agendada."
                    },
                    {
                        "type": "table",
                        "value": "[[\"Restrição de tempo\",\"Modelo\",\"Serviços típicos\"],[\"Horas ou dias\",\"lote\",\"Glue agendado, S3, Athena\"],[\"Minutos\",\"micro-batch\",\"Glue em janelas curtas\"],[\"Segundos\",\"streaming\",\"Kinesis, Data Firehose, MSK\"]]"
                    },
                    {
                        "type": "text",
                        "value": "## 2. Processamento: volume e controle decidem o motor\n\nDentro do lote, a escolha do motor de transformação segue duas variáveis: **quanto dado** entra e **quanto controle** o time quer ter sobre o ambiente.\n\n- **AWS Lambda**: transformações leves e orientadas a eventos. O arquivo chega, a função processa em segundos. Entra em cena quando o dado é pequeno e a lógica é curta; esbarra no limite de execução quando o trabalho passa de minutos.\n- **AWS Glue**: ETL com Spark **serverless**. Sem cluster pra provisionar, cobrado pelo que roda (DPU por minuto). É a resposta padrão pra volume grande com time que não quer operar infraestrutura, ainda mais com Data Catalog e qualidade integrados.\n- **Amazon EMR**: cluster Spark e além, sob seu controle. Vence quando o enunciado pede tuning fino, bibliotecas específicas, acesso ao runtime ou custo otimizado com instâncias sob medida; pressupõe time que sabe administrar cluster.\n- **EMR Serverless**: o meio termo atual, aplicações Spark sem cluster pra gerenciar.\n\nRegra de leitura: 'time pequeno, sem expertise em clusters' aponta Glue; 'controle total do ambiente, libs próprias, tuning' aponta EMR."
                    },
                    {
                        "type": "text",
                        "value": "## 3. Consulta: SQL sobre arquivos ou warehouse\n\nDuas frases do enunciado separam os mundos:\n\n- **Consulta SQL sobre arquivos no S3, esporádica, sem servidor**: **Amazon Athena**. Serverless, cobra por bytes varridos, zero infraestrutura. É a resposta pra análise ad hoc sobre o lake.\n- **Consumo pesado e contínuo, BI, joins grandes, muitos usuários simultâneos**: **Amazon Redshift**. Warehouse colunar com motor próprio; paga capacidade, não por consulta.\n\nO híbrido também cai: **Redshift Spectrum** consulta o lake sem carregar os dados pro warehouse. E quando a origem transacional já é Aurora, a integração **zero-ETL** leva o dado pro Redshift sem pipeline seu no meio."
                    },
                    {
                        "type": "text",
                        "value": "## 4. Streaming: contrato, consumo e entrega\n\n- **Amazon Kinesis Data Streams**: quando você precisa de **consumidores próprios**, replay de dados já ingeridos ou várias aplicações lendo o mesmo fluxo de forma independente, cada uma na sua posição.\n- **Amazon Data Firehose**: quando a necessidade é só **entregar** o stream num destino (S3, Redshift, OpenSearch e outros), com transformação e conversão pra Parquet no caminho, sem nada pra operar.\n- **Amazon MSK**: quando o **contrato é Kafka**: time que já roda Kafka, produtores e consumidores com APIs Kafka, ecossistema de conectores pra respeitar.\n\nA prova esconde a diferença em detalhes: 'várias equipes consomem os mesmos eventos com posições independentes' pede Kinesis Data Streams ou MSK; 'apenas persistir em S3 com o mínimo de operação' pede Firehose."
                    },
                    {
                        "type": "table",
                        "value": "[[\"Se o cenário pede...\",\"Resposta padrão\",\"Por quê\"],[\"Eventos consumidos em segundos\",\"Kinesis Data Streams\",\"shards, replay e consumidores próprios\"],[\"Entrega simples a um destino\",\"Data Firehose\",\"gerenciado de ponta a ponta\"],[\"Contrato e APIs Kafka\",\"Amazon MSK\",\"compatibilidade total com o ecossistema\"],[\"ETL Spark sem cluster\",\"AWS Glue\",\"serverless, cobrado por DPU\"],[\"Controle fino do ambiente\",\"Amazon EMR\",\"acesso ao runtime e tuning\"],[\"SQL ad hoc sobre o lake\",\"Amazon Athena\",\"paga por bytes varridos\"],[\"BI pesado e concorrente\",\"Amazon Redshift\",\"warehouse com motor próprio\"]]"
                    },
                    {
                        "type": "code",
                        "value": "```python\n# A arvore de decisao da DEA-C01 em pseudocodigo legivel\ndef escolher(cenario):\n    if cenario.latencia in ('horas', 'dias'):\n        return 'lote: S3 + Glue agendado + Athena'\n    if cenario.contrato == 'kafka':\n        return 'Amazon MSK'\n    if cenario.consumidor_proprio or cenario.replay:\n        return 'Kinesis Data Streams'\n    return 'Data Firehose'  # so entregar num destino\n```"
                    },
                    {
                        "type": "quote",
                        "value": "Duas alternativas tecnicamente corretas? O desempate está no enunciado: a restrição explícita de **custo, operação ou segurança** que uma delas ignora. Volte e sublinhe as restrições antes de escolher."
                    },
                    {
                        "type": "text",
                        "value": "## 5. Como aplicar o mapa na prova\n\nLeia o cenário em duas passadas. Na primeira, sublinhe as restrições: números (GB por dia, minutos, dólares), frases sobre o time ('sem expertise', 'já opera Kafka') e exigências de segurança. Na segunda, percorra a árvore: a latência define o modelo; volume e controle definem o motor; o padrão de consulta define Athena ou Redshift; o contrato define o transporte.\n\nSó então olhe as alternativas. A correta passa por todos os nós da árvore que as restrições ativaram. As erradas normalmente acertam o domínio e erram o detalhe: propõem Glue onde o volume pede Lambda, Firehose onde falta consumidor próprio, Redshift onde a consulta é esporádica."
                    },
                    {
                        "type": "text",
                        "value": "## 6. Resumo da aula\n\n- A latência decide lote contra streaming antes de qualquer nome de serviço entrar em cena.\n- Lambda pra carga leve e pontual, Glue pra volume serverless, EMR pra controle e tuning.\n- Consulta ad hoc sobre arquivos é Athena; consumo pesado de BI é Redshift.\n- Contrato Kafka é MSK; entrega simples é Data Firehose; consumidor próprio e replay é Kinesis Data Streams.\n- A resposta certa atravessa todas as restrições; a quase certa para no primeiro requisito atendido."
                    }
                ],
                "questions": [
                    {
                        "statement": "Uma questão descreve relatórios gerados uma vez por dia com dados do dia anterior. Qual pergunta organizou a escolha do modelo de ingestão?",
                        "difficulty": "facil",
                        "explanation": "A fronteira entre lote e streaming é a latência que o negócio aceita; relatório diário se resolve em lote. Tamanho de arquivo, número de leitores e compressão refinam o desenho, mas não decidem o modelo.",
                        "options": [
                            {
                                "text": "Qual a latência máxima aceitável entre evento e disponibilidade",
                                "isCorrect": true
                            },
                            {
                                "text": "Qual o tamanho médio dos arquivos enviados pelo sistema de origem",
                                "isCorrect": false
                            },
                            {
                                "text": "Quantos analistas vão consultar o relatório depois de pronto",
                                "isCorrect": false
                            },
                            {
                                "text": "Qual o formato de compressão usado no armazenamento final",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "O time precisa rodar consultas SQL esporádicas sobre arquivos Parquet guardados no S3, sem provisionar nada e pagando só pelo que consultar. Qual serviço?",
                        "difficulty": "facil",
                        "explanation": "Athena é SQL serverless sobre o S3 cobrado por bytes varridos, exatamente o pedido. Redshift provisiona capacidade pra consumo contínuo; EMR sobe cluster; Glue transforma dados, não é ferramenta de consulta ad hoc.",
                        "options": [
                            {
                                "text": "Amazon Athena",
                                "isCorrect": true
                            },
                            {
                                "text": "Amazon Redshift provisionado",
                                "isCorrect": false
                            },
                            {
                                "text": "Amazon EMR com Hive",
                                "isCorrect": false
                            },
                            {
                                "text": "AWS Glue com job de ETL",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Eventos de sensores precisam ser consumidos em segundos por três aplicações distintas, cada uma com sua posição de leitura no fluxo e possibilidade de reler trechos antigos. Qual serviço?",
                        "difficulty": "medio",
                        "explanation": "Múltiplos consumidores independentes com posição própria e replay é o contrato do Kinesis Data Streams, que retém os registros por um período configurável. O Firehose entrega a destinos fixos, sem leitor posicionado; job do Glue em janela dá latência de micro-batch.",
                        "options": [
                            {
                                "text": "Amazon Kinesis Data Streams",
                                "isCorrect": true
                            },
                            {
                                "text": "Amazon Data Firehose",
                                "isCorrect": false
                            },
                            {
                                "text": "AWS Glue com job de ETL streaming",
                                "isCorrect": false
                            },
                            {
                                "text": "Amazon Data Firehose com múltiplos destinos",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Cinco terabytes por noite de transformação Spark, time pequeno, exigência de ETL gerenciado com Data Catalog integrado e zero administração de cluster. Qual serviço?",
                        "difficulty": "medio",
                        "explanation": "Glue é o ETL Spark serverless com Data Catalog integrado, cobrado pela capacidade de execução; atende volume grande sem cluster. EMR pressupõe administração de cluster; Lambda não é motor pra esse volume; CTAS do Athena gera tabela a partir de consulta, não pipeline complexo.",
                        "options": [
                            {
                                "text": "AWS Glue",
                                "isCorrect": true
                            },
                            {
                                "text": "Amazon EMR com cluster persistente",
                                "isCorrect": false
                            },
                            {
                                "text": "AWS Lambda com funções em paralelo",
                                "isCorrect": false
                            },
                            {
                                "text": "Amazon Athena com CTAS agendado",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Uma rede de lojas mantém painéis de BI com joins pesados e consultas concorrentes o dia todo, e ocasionalmente precisa estender a análise aos arquivos históricos do S3 sem carregá-los. O que a arquitetura pede?",
                        "difficulty": "dificil",
                        "explanation": "Consumo pesado e concorrente pede warehouse: Redshift. O Spectrum estende a consulta ao lake sem carga, cobrindo o histórico esporádico. Athena sozinho cobre o ad hoc mas não a concorrência do BI; DynamoDB é operacional; Glue transforma antes, não serve consulta interativa.",
                        "options": [
                            {
                                "text": "Redshift com Redshift Spectrum",
                                "isCorrect": true
                            },
                            {
                                "text": "Amazon Athena sobre todo o histórico no S3",
                                "isCorrect": false
                            },
                            {
                                "text": "DynamoDB com tabelas desnormalizadas",
                                "isCorrect": false
                            },
                            {
                                "text": "AWS Glue preparando agregados a cada consulta",
                                "isCorrect": false
                            }
                        ]
                    }
                ]
            },
            {
                "titulo": "Cenários de prova: ingestão e processamento",
                "blocks": [
                    {
                        "type": "text",
                        "value": "# Cenários de prova: ingestão e processamento\n\nA partir daqui, a aula vira bancada de treino: cenários no formato do exame, cada um com a resolução comentada. Leia o enunciado, pense na sua resposta antes de seguir o texto e confira quais alternativas típicas a resolução elimina."
                    },
                    {
                        "type": "quote",
                        "value": "Método que funciona na prova: **liste as restrições do enunciado antes de olhar as alternativas**. Volume, latência, custo e operação anotados, o distrator que ignora uma delas salta aos olhos."
                    },
                    {
                        "type": "text",
                        "value": "## 1. CDC de um Oracle legado\n\n**Cenário.** A empresa vai trocar o data warehouse, mas o Oracle de origem segue no ar por meses. O time precisa copiar as tabelas cheias uma vez e, a partir daí, aplicar continuamente inserts, updates e deletes com poucos minutos de atraso.\n\n**Resolução.** **AWS DMS** com tarefa de carga completa seguida de replicação contínua (CDC). O DMS lê o log de transações da origem e aplica as mudanças no alvo, que pode ser S3, Redshift ou um banco. A presença de 'capturar mudanças contínuas de um banco relacional' fecha o DMS: job Glue agendado não vê updates e deletes entre janelas, e Firehose e Kinesis não leem log de banco. Se o alvo for S3, a tarefa ainda controla como cada mudança é gravada (arquivo por evento, por transação ou consolidado)."
                    },
                    {
                        "type": "text",
                        "value": "## 2. Eventos de clique consumidos em segundos\n\n**Cenário.** Um e-commerce quer medir cliques e navegação com o evento disponível pra consumo em poucos segundos. Três times leem os mesmos eventos: um calcula métricas em tempo real, outro treina recomendação, um terceiro arquiva. Cada um precisa ler no seu ritmo, sem atrapalhar os outros.\n\n**Resolução.** **Kinesis Data Streams**: produtores gravam por shard e cada consumidor mantém sua posição no fluxo, com possibilidade de reler a janela de retenção. O time que só arquiva pode receber via **Data Firehose** acoplado ao stream. A resposta errada clássica é Firehose puro: ele entrega a destinos fixos e não expõe fluxo pra consumo posicionado. E se o enunciado citasse produtores e consumidores já escritos com APIs Kafka, a resposta migraria pra **MSK**."
                    },
                    {
                        "type": "text",
                        "value": "## 3. CSV de parceiro por SFTP\n\n**Cenário.** Vinte parceiros enviam CSVs toda noite por SFTP. A empresa não quer manter servidor de SFTP, quer os arquivos caindo direto no bucket bronze e as tabelas registradas no catálogo sem trabalho manual.\n\n**Resolução.** **AWS Transfer Family** expõe o endpoint SFTP gerenciado, autentica cada parceiro por chave ou senha e grava direto no S3. Na sequência, um **crawler do Glue** registra ou atualiza a tabela no Data Catalog e um job Glue converte pra Parquet particionado na prata. 'Receber SFTP sem servidor próprio' aponta Transfer Family; DMS é banco, AppFlow é SaaS, Firehose é streaming. O distrator intermediário é uma EC2 com OpenSSH: funciona, mas mantém exatamente o fardo operacional que o enunciado manda eliminar."
                    },
                    {
                        "type": "text",
                        "value": "## 4. Chuva de arquivos pequenos do Firehose\n\n**Cenário.** O delivery stream entrega centenas de arquivos pequenos por hora no S3. O Athena ficou lento listando objetos e o custo de metadados subiu. A geração é contínua e não pode parar.\n\n**Resolução.** Ajustar os **buffer hints** do delivery stream: o tamanho e o intervalo de fechamento (até 128 MiB ou 900 segundos) definem quando o arquivo é selado; janelas maiores geram arquivos maiores e menos objetos. Complemento de arquitetura: um job de compactação periódico no Glue consolida pequenos em poucos arquivos grandes por partição. O erro comum é aumentar a concorrência do Athena: o problema não é paralelismo, é a quantidade de objetos."
                    },
                    {
                        "type": "text",
                        "value": "## 5. Bookmark ausente no job do Glue\n\n**Cenário.** Um job Glue roda a cada hora lendo arquivos novos da bronze. No fim do mês, a equipe percebe que cada execução relê todos os arquivos desde o começo, com custo alto e duplicidade na prata.\n\n**Resolução.** Habilitar o **job bookmark** e usar `transformation_ctx` nos readers: o bookmark registra até onde o job leu e a execução seguinte continua dali. Dois avisos que a prova gosta: mudanças relevantes no código podem invalidar o bookmark, e reprocessar de propósito exige controlar a opção de bookmark na execução (pausar ou resetar com critério). Se duplicata já existir na prata, a correção é deduplicar por chave estável na carga, porque o pipeline é 'ao menos uma vez' por natureza."
                    },
                    {
                        "type": "text",
                        "value": "## 6. JSON em Parquet com o mínimo de operação\n\n**Cenário.** Eventos JSON de aplicações precisam parar no S3 já em Parquet, organizados por data, com o menor esforço operacional possível. O time não quer manter nenhum consumidor.\n\n**Resolução.** **Amazon Data Firehose** com conversão de formato: o delivery stream usa um schema do Glue Data Catalog e grava Parquet no destino, com particionamento dinâmico pelas chaves do registro. Se houver transformação leve no caminho, a função Lambda acoplada ao próprio Firehose resolve dentro do mesmo serviço. O distrator pesado é arquitetura com consumidor próprio (Kinesis com EC2, Glue streaming, MSK com conector): atende, mas adiciona peças que o cenário não pede."
                    },
                    {
                        "type": "text",
                        "value": "## 7. Pipeline orientado a eventos com retry\n\n**Cenário.** Quando um arquivo grande chega num prefixo do S3, a empresa valida cabeçalho e contagem de linhas e, se ok, dispara a transformação pesada. O time quer encadear os passos com retry, sem cron e sem servidor de orquestração.\n\n**Resolução.** O evento de objeto no S3 (via Amazon EventBridge ou notificação do bucket) dispara **Lambda** pra validação leve; **Step Functions** orquestra validação, job Glue e carga com retry e tratamento de erro por estado, sem código de orquestração. MWAA com DAGs completos seria peso demais pra uma cadeia curta: a regra é Airflow quando a lógica de orquestração é rica, Step Functions quando o encadeamento é simples e orientado a serviço."
                    },
                    {
                        "type": "table",
                        "value": "[[\"Sintoma no cenário\",\"Causa provável\",\"Correção\"],[\"Job reprocessa tudo a cada rodada\",\"bookmark ausente ou invalidado\",\"habilitar bookmark com transformation_ctx\"],[\"Centenas de arquivos minúsculos no S3\",\"buffer hint pequeno no Firehose\",\"elevar tamanho e intervalo de buffer\"],[\"Updates somem no alvo final\",\"carga agendada sem CDC\",\"DMS com replicação contínua\"],[\"Arquivo do parceiro não chega no lake\",\"SFTP em servidor próprio fora da conta\",\"endpoint SFTP com Transfer Family\"]]"
                    },
                    {
                        "type": "text",
                        "value": "## 8. Resumo da aula\n\n- Banco relacional com mudanças contínuas é DMS; SFTP sem servidor é Transfer Family.\n- Múltiplos consumidores independentes com replay pede Kinesis Data Streams; só entregar pede Firehose.\n- Bookmark com `transformation_ctx` evita reprocessar a bronze inteira a cada execução.\n- Buffer hints do Firehose controlam o tamanho dos arquivos entregues.\n- Encadeamento leve com retry é Step Functions; orquestração rica é MWAA."
                    }
                ],
                "questions": [
                    {
                        "statement": "Um banco Oracle precisa ser copiado integralmente uma vez e, depois, receber continuamente inserts, updates e deletes com poucos minutos de atraso. Qual serviço resolve?",
                        "difficulty": "facil",
                        "explanation": "O DMS faz a carga completa e segue com CDC lendo o log de transações da origem, aplicando cada mudança no alvo. Job agendado de extração perde updates e deletes entre janelas; Firehose e Kinesis não leem logs de banco.",
                        "options": [
                            {
                                "text": "AWS DMS com replicação contínua",
                                "isCorrect": true
                            },
                            {
                                "text": "AWS Glue com job agendado de extração",
                                "isCorrect": false
                            },
                            {
                                "text": "Amazon Data Firehose lendo o redo log",
                                "isCorrect": false
                            },
                            {
                                "text": "Kinesis Data Streams com produtor JDBC",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Parceiros precisam entregar arquivos por SFTP direto num bucket S3, sem servidor de SFTP na empresa. Qual serviço atende?",
                        "difficulty": "facil",
                        "explanation": "A Transfer Family provê endpoint SFTP/FTPS gerenciado que grava direto no S3 autenticando cada usuário. DMS migra bancos, AppFlow integra aplicações SaaS e Firehose entrega streaming; nenhum recebe SFTP.",
                        "options": [
                            {
                                "text": "AWS Transfer Family",
                                "isCorrect": true
                            },
                            {
                                "text": "AWS DMS",
                                "isCorrect": false
                            },
                            {
                                "text": "Amazon AppFlow",
                                "isCorrect": false
                            },
                            {
                                "text": "Amazon Data Firehose",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Um job Glue horário reprocessa todos os arquivos da origem em toda execução, duplicando dados na prata e inflando custo. Qual correção ataca a causa?",
                        "difficulty": "medio",
                        "explanation": "O bookmark registra a posição de leitura entre execuções e depende de `transformation_ctx` no reader pra funcionar; sem ele cada rodada relê tudo. Mais DPU só gastaria mais rápido; reduzir a frequência mascara o sintoma; trocar por Lambda não resolve a duplicação de leitura.",
                        "options": [
                            {
                                "text": "Habilitar o job bookmark e usar transformation_ctx nos readers",
                                "isCorrect": true
                            },
                            {
                                "text": "Aumentar os DPUs do job pra terminar mais rápido",
                                "isCorrect": false
                            },
                            {
                                "text": "Agendar o job uma vez por dia em vez de por hora",
                                "isCorrect": false
                            },
                            {
                                "text": "Trocar o job por uma função Lambda acionada por evento de objeto",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Um delivery stream gera centenas de arquivos pequenos por hora no S3 e as consultas Athena degradaram. Qual ajuste ataca a causa?",
                        "difficulty": "medio",
                        "explanation": "Os buffer hints controlam quando o Firehose sela o arquivo; janelas maiores de tamanho e intervalo geram arquivos maiores e menos objetos. O gargalo é a quantidade de arquivos, não paralelismo de consulta; gzip manual não consolida objetos e workgroups não mudam a entrega.",
                        "options": [
                            {
                                "text": "Elevar o tamanho e o intervalo de buffer do Firehose",
                                "isCorrect": true
                            },
                            {
                                "text": "Criar mais workgroups no Athena pra distribuir consultas",
                                "isCorrect": false
                            },
                            {
                                "text": "Compactar manualmente os arquivos pequenos com gzip",
                                "isCorrect": false
                            },
                            {
                                "text": "Distribuir a entrega em vários prefixos do mesmo bucket",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Eventos JSON de aplicações precisam chegar ao S3 em Parquet com particionamento por data, sem nenhum consumidor pra manter. Qual arquitetura é a mais enxuta?",
                        "difficulty": "dificil",
                        "explanation": "O Firehose entrega e converte no mesmo serviço usando schema do Glue Catalog com particionamento dinâmico: zero consumidores pra operar. Kinesis com EC2 e job Glue streaming adicionam peças de manutenção; MSK resolve contrato Kafka que o cenário não pede.",
                        "options": [
                            {
                                "text": "Data Firehose com conversão de formato e schema do catálogo",
                                "isCorrect": true
                            },
                            {
                                "text": "Kinesis Data Streams com consumidor em EC2 gravando Parquet",
                                "isCorrect": false
                            },
                            {
                                "text": "Amazon MSK com job de streaming do Glue lendo os tópicos",
                                "isCorrect": false
                            },
                            {
                                "text": "Glue Studio com trigger disparado a cada objeto no bucket",
                                "isCorrect": false
                            }
                        ]
                    }
                ]
            },
            {
                "titulo": "Cenários de prova: armazenamento e custo",
                "blocks": [
                    {
                        "type": "text",
                        "value": "# Cenários de prova: armazenamento e custo\n\nA segunda rodada de cenários mira o domínio de armazenamento e a lente de custo: fatura alta, consulta lenta, cluster ocioso, classe errada. O padrão de resolução é sempre o mesmo: diagnosticar pelo padrão de acesso e aplicar o recurso exato."
                    },
                    {
                        "type": "quote",
                        "value": "Custo na AWS de dados é **função do padrão de acesso**: o que é lido com frequência e o que esfria. Antes de responder, classifique o dado por frequência de leitura, previsibilidade e tolerância de espera na recuperação."
                    },
                    {
                        "type": "text",
                        "value": "## 1. A fatura alta do Athena\n\n**Cenário.** O time abriu a fatura e o Athena responde por metade. As consultas rodam sobre uma tabela de 4 TB em CSV, sem partições, e os analistas usam sempre as mesmas 5 de 60 colunas.\n\n**Resolução.** O Athena cobra por **bytes varridos**; o ataque é triplo: converter pra **Parquet** (a consulta lê só as colunas citadas), **particionar** pelas colunas de filtro (quase sempre data, com o filtro aparecendo no `WHERE`) e comprimir (Snappy ou zstd). Colunas certas reduziram a leitura de 60 pra 5; partições reduzem os dias lidos. Complementos: evitar `SELECT *` em relatórios e configurar limite de dados varridos no workgroup, cenário mais adiante. Distrator clássico: mudar a classe de armazenamento do S3, que muda o custo de repouso, não o de varredura."
                    },
                    {
                        "type": "text",
                        "value": "## 2. Milhões de arquivos pequenos no lake\n\n**Cenário.** Depois de um ano de ingestão a cada minuto, a prata tem milhões de arquivos Parquet pequenos. O crawler demora, o Athena sofre com a lista de objetos e o EMR perde tempo abrindo arquivo por arquivo.\n\n**Resolução.** **Consolidação periódica**: job Glue que lê as mini-partições de um período e regrava em arquivos grandes, na casa de centenas de MB. Menos objetos significa menos metadados, menos requests e leitores mais eficientes. Se a origem for Firehose, o primeiro remédio é elevar o buffer hint, como na aula anterior; se o problema for a quantidade de partições consultadas no catálogo, a projeção de partições do Athena ajuda. Aqui o diagnóstico era quantidade de objetos: a resposta é compactar."
                    },
                    {
                        "type": "text",
                        "value": "## 3. A distkey errada no Redshift\n\n**Cenário.** Um join entre a fato de vendas e a dimensão de clientes redistribui dados entre nós em toda consulta; duas queries concorrentes derrubam a performance do cluster.\n\n**Resolução.** O problema é **distribuição**: com `DISTKEY` errada, os dados viajam entre slices no momento do join. Recriar a tabela com **DISTKEY na coluna do join** (a chave de cliente na fato) cola as linhas relacionadas no mesmo slice, e **SORTKEY nas colunas de filtro** (data) permite aos zone maps pular blocos. Confirme o diagnóstico nas tabelas de sistema de alertas de query e pelo plano de execução. Em tabela grande com join dominante, co-localizar vence; o distrator típico é aumentar o cluster, que paga mais pra manter o mesmo gargalo."
                    },
                    {
                        "type": "text",
                        "value": "## 4. Classe S3 pelo padrão de acesso\n\n**Cenário.** Logs brutos da bronze são escritos, consultados na primeira semana e nunca mais; auditoria exige guardá-los por 5 anos. Noutro prefixo, relatórios que o auditor abre uma vez por trimestre, tolerando esperar alguns minutos pela recuperação.\n\n**Resolução.** Duas escolhas diferentes. O log esfria cedo: regra de **ciclo de vida** com transição pra **S3 Glacier Flexible Retrieval** (recuperação em minutos) ou **S3 Glacier Deep Archive** quando o acesso é raríssimo e pode esperar horas; a economia por GB é grande em ambos. O relatório trimestral com tolerância de espera cabe no Glacier Flexible; se precisasse abrir em milissegundos, a classe seria **S3 Glacier Instant Retrieval**. Padrão de acesso imprevisível, sem histórico? **S3 Intelligent-Tiering** monitora e move sozinho. O erro comum é Standard-IA pra dado frio: cobra taxa de recuperação por GB lido."
                    },
                    {
                        "type": "text",
                        "value": "## 5. O cluster Redshift ocioso\n\n**Cenário.** O cluster Redshift roda 24 horas por dia, mas só tem carga entre 7h e 20h em dias úteis; o fim de semana inteiro paga ociosidade.\n\n**Resolução.** Em ordem de intervenção: **pausar e retomar** o cluster fora da janela (via API agendada), dimensionar melhor a capacidade, ou migrar pra **Amazon Redshift Serverless**, que cobra pela capacidade efetivamente consumida e elimina a noção de cluster parado. O trade que a prova cobra: workload intermitente e imprevisível pede Serverless; uso estável e denso aproveita cluster com capacidade reservada. O distrator é comprar reservas no cluster atual, que só compensa em uso contínuo."
                    },
                    {
                        "type": "text",
                        "value": "## 6. Teto de custo por consulta no Athena\n\n**Cenário.** Um analista rodou um `SELECT` sem filtro e varreu a tabela inteira numa sexta à noite. A empresa quer teto duro de custo por consulta, por time.\n\n**Resolução.** **Workgroup do Athena com limite de dados varridos por consulta**: a consulta que ultrapassa o limite falha, sem cobrar o excedente. Combine com workgroups separados por time e AWS Budgets com alertas pra visibilidade. Isso não substitui Parquet e partições, que atacam a causa; o limite blinda o acidente. O distrator: limite de taxa de requisições do S3, que protege throughput, não custo de varredura."
                    },
                    {
                        "type": "text",
                        "value": "## 7. O lake cresce 2 TB por mês\n\n**Cenário.** A bronze cresce 2 TB por mês e o custo de armazenamento começa a pesar; 90% do acesso se concentra nos últimos 45 dias.\n\n**Resolução.** **Regras de ciclo de vida por prefixo**: bronze com transição pra Intelligent-Tiering ou Standard-IA após 45 dias e Glacier depois, com exclusão ou retenção conforme a auditoria mandar. O lake em camadas permite regras diferentes: bronze esfria rápido; prata e ouro, mais acessadas, ficam em Standard. Com versionamento ativo, configure o ciclo de vida das versões antigas pra não pagar por histórico que ninguém consulta. A prova cobra a associação direta entre padrão de acesso e classe, sem número de preço."
                    },
                    {
                        "type": "table",
                        "value": "[[\"Sintoma de custo\",\"Diagnóstico\",\"Ação\"],[\"Fatura alta de varredura no Athena\",\"CSV sem colunarismo nem partições\",\"converter pra Parquet particionado\"],[\"Milhões de arquivos pequenos\",\"ingestão sem consolidação\",\"job de compactação periódico\"],[\"Join lento no Redshift\",\"redistribuição por DISTKEY errada\",\"DISTKEY na coluna do join\"],[\"Fim de semana pagando cluster parado\",\"ociosidade fora da janela de carga\",\"Redshift Serverless ou pausar\"],[\"Objetos antigos raramente lidos\",\"classe Standard eterna\",\"ciclo de vida pra Glacier ou IA\"]]"
                    },
                    {
                        "type": "text",
                        "value": "## 8. Resumo da aula\n\n- Athena cobra por varredura: Parquet, partições e compressão derrubam a fatura; workgroup põe teto.\n- Arquivos pequenos se resolvem com buffer hint na origem e compactação periódica no lake.\n- No Redshift, DISTKEY na coluna de join e SORTKEY nos filtros; ociosidade pede Serverless ou pausa.\n- Classe S3 segue o padrão de acesso: frequente, infrequente, raro e urgente, raríssimo e paciente.\n- Ciclo de vida por camada do lake alinha custo de armazenamento ao valor decaindo do dado."
                    }
                ],
                "questions": [
                    {
                        "statement": "Dados de auditoria precisam ser guardados por 7 anos, com acesso raríssimo que pode esperar horas pela recuperação. Qual classe S3 minimiza o custo?",
                        "difficulty": "facil",
                        "explanation": "Glacier Deep Archive tem o menor custo de armazenamento do S3, com recuperação que leva horas: ideal pra retenção longa de acesso raríssimo. Instant Retrieval devolve em milissegundos e custa mais pra guardar; Standard e Standard-IA pesam no orçamento de dados frios.",
                        "options": [
                            {
                                "text": "S3 Glacier Deep Archive",
                                "isCorrect": true
                            },
                            {
                                "text": "S3 Standard",
                                "isCorrect": false
                            },
                            {
                                "text": "S3 Standard-IA",
                                "isCorrect": false
                            },
                            {
                                "text": "S3 Glacier Instant Retrieval",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "A mesma consulta mensal sobre um CSV de 4 TB custa caro no Athena e os analistas usam 5 das 60 colunas. Qual mudança reduz mais a varredura?",
                        "difficulty": "facil",
                        "explanation": "Parquet lê só as colunas citadas e a partição por data pula os períodos fora do filtro: os dois efeitos atacam diretamente os bytes varridos. Classe de armazenamento muda custo de repouso, não de varredura; timeout não reduz bytes; réplica em outra região dobra o custo.",
                        "options": [
                            {
                                "text": "Converter pra Parquet com as colunas usadas e particionar por data",
                                "isCorrect": true
                            },
                            {
                                "text": "Mover os arquivos para uma classe de acesso infrequente antes de consultar",
                                "isCorrect": false
                            },
                            {
                                "text": "Aumentar o limite de timeout das consultas dentro do workgroup",
                                "isCorrect": false
                            },
                            {
                                "text": "Criar um segundo bucket com uma cópia dos dados em outra região",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Consultas no Redshift mostram alertas de redistribuição no join entre a fato e a dimensão. Qual mudança de schema ataca a causa?",
                        "difficulty": "medio",
                        "explanation": "Co-localizar no mesmo slice as linhas que se juntam elimina a redistribuição em runtime, e SORTKEY nas colunas de filtro melhora o prune de blocos. Mais nós paga mais pra manter o mesmo gargalo; VACUUM recupera espaço de operações; view materializada mascara e envelhece.",
                        "options": [
                            {
                                "text": "DISTKEY na coluna do join e SORTKEY nos filtros",
                                "isCorrect": true
                            },
                            {
                                "text": "Mais nós no cluster pra paralelizar a redistribuição",
                                "isCorrect": false
                            },
                            {
                                "text": "VACUUM completo todas as noites nas duas tabelas",
                                "isCorrect": false
                            },
                            {
                                "text": "Criar uma view materializada com o resultado do join",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "O padrão de acesso a um prefixo muda sem previsão: semanas de leitura diária seguidas de meses parados, sem histórico confiável. O time não quer mover classe manualmente. Qual recurso resolve?",
                        "difficulty": "medio",
                        "explanation": "O Intelligent-Tiering monitora o padrão de acesso e move os objetos entre faixas automaticamente, sem taxa de recuperação, cobrando só a monitoração. Lifecycle com data fixa erra o alvo quando o acesso volta; Glacier cobra e demora na recuperação; política de bucket não muda classe.",
                        "options": [
                            {
                                "text": "S3 Intelligent-Tiering nos objetos do prefixo",
                                "isCorrect": true
                            },
                            {
                                "text": "Regra de lifecycle com transição fixa após 30 dias",
                                "isCorrect": false
                            },
                            {
                                "text": "Classe S3 Glacier Flexible com recuperação sob demanda",
                                "isCorrect": false
                            },
                            {
                                "text": "Bucket policy restringindo leituras fora do horário",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Cargas analíticas esporádicas e imprevisíveis em horários variados, com nenhum uso fora delas. O time quer pagar só pelo que consome. Qual opção alinha custo ao uso?",
                        "difficulty": "dificil",
                        "explanation": "O Redshift Serverless cobra pela capacidade consumida durante a execução e elimina o cluster ocioso entre cargas. Reservas pressupõem uso contínuo pra amortizar; pausa manual por script é frágil e esquecível; Spectrum consulta o lake sem carregar, mas não resolve a ociosidade do warehouse.",
                        "options": [
                            {
                                "text": "Amazon Redshift Serverless",
                                "isCorrect": true
                            },
                            {
                                "text": "Reserved Nodes de três anos no cluster atual",
                                "isCorrect": false
                            },
                            {
                                "text": "Cluster pausado às 20h por script agendado no cron",
                                "isCorrect": false
                            },
                            {
                                "text": "Redshift Spectrum apontando pro lake em vez de tabelas",
                                "isCorrect": false
                            }
                        ]
                    }
                ]
            },
            {
                "titulo": "Cenários de prova: segurança e operação",
                "blocks": [
                    {
                        "type": "text",
                        "value": "# Cenários de prova: segurança e operação\n\nA última rodada de cenários cobre os dois domínios finais: proteger o dado (criptografia, permissão fina, descoberta de sensibilidade) e operar o pipeline (reprocessamento, falha, observabilidade). São as questões que decidem entre candidatos parecidos."
                    },
                    {
                        "type": "quote",
                        "value": "Em segurança, a prova quase nunca pergunta 'como criptografar'; pergunta **qual opção atende à exigência específica**: controle de chave, auditoria de uso, granularidade de coluna. Leia a exigência antes das opções."
                    },
                    {
                        "type": "text",
                        "value": "## 1. GSI contra LSI no DynamoDB\n\n**Cenário.** A tabela `Pedidos` tem partition key `cliente_id` e sort key `data`. O app precisa buscar por `status` em faixas de data pra todos os clientes; o status muda de valor ao longo do ciclo do pedido.\n\n**Resolução.** **GSI** com partition key `status` e sort key `data`: consulta alternativa que muda a chave de particionamento, com atributo volátil e escala de leitura e escrita própria. O **LSI** serve quando a partition key é a mesma da tabela (mesmo `cliente_id`, outra sort key) e há limite de tamanho por valor de chave; além disso, o LSI divide a capacidade da tabela. Regra de prova: mudou a partition key, é GSI; mesma partition com outra sort, LSI. Desempate que decide questões: leitura fortemente consistente no índice só existe no LSI; o GSI é eventualmente consistente."
                    },
                    {
                        "type": "text",
                        "value": "## 2. SSE-KMS contra SSE-S3\n\n**Cenário.** O lake guarda dados financeiros. A política exige que a empresa controle a chave de criptografia, com rotação gerenciada e registro auditável de cada uso, incluindo quem e quando.\n\n**Resolução.** **SSE-KMS** com customer managed key: objetos cifrados com data keys protegidas pela chave da empresa, cada uso emitindo evento no **CloudTrail**, rotação agendada e políticas de chave restringindo quem decifra. **SSE-S3** cifra tudo com chaves gerenciadas pelo S3, com custo e latência menores, mas sem controle de chave por objeto nem trilha granular de uso. A prova enuncia 'controle de chaves e auditoria' pra apontar SSE-KMS; quando só diz 'criptografar em repouso com o menor custo', SSE-S3 atende."
                    },
                    {
                        "type": "text",
                        "value": "## 3. A fatura de chamadas do KMS\n\n**Cenário.** Depois de ativar SSE-KMS no bucket que recebe milhões de objetos pequenos por dia via Firehose, a fatura de chamadas do KMS explodiu. O controle da chave precisa continuar.\n\n**Resolução.** Ativar **S3 Bucket Keys**: o S3 deriva data keys de curto prazo de uma chave de nível de bucket, reduzindo drasticamente as chamadas ao KMS por objeto. A criptografia continua sendo SSE-KMS com a mesma chave raiz e o mesmo CloudTrail de ponta grossa; muda a frequência de ida ao serviço. É o ajuste padrão de custo pra buckets de alto throughput cifrados com KMS. O distrator é trocar pra SSE-S3: resolveria a fatura abandonando o requisito de controle que motivou a escolha."
                    },
                    {
                        "type": "text",
                        "value": "## 4. A coluna de salário no Lake Formation\n\n**Cenário.** Analistas de uma consultoria precisam consultar a tabela `funcionarios` no Athena, mas a coluna `salario` é restrita ao RH. Todo o acesso ao lake é governado pelo Lake Formation.\n\n**Resolução.** **Permissão a nível de coluna do Lake Formation**: conceder `SELECT` na tabela listando apenas as colunas permitidas, sem a `salario`. O enforcement é no acesso: a consulta do analista enxerga só o que foi concedido, sem view, cópia ou tabela derivada. Detalhe que derruba distratores: com Lake Formation ativo, permissões de bucket e política IAM não substituem a concessão; e a descoberta prévia de quais colunas são sensíveis é papel do Macie, cenário adiante."
                    },
                    {
                        "type": "text",
                        "value": "## 5. Reprocessamento seguro na bronze\n\n**Cenário.** Um job com bug escreveu errado a prata da última semana. Corrigir o código é fácil; o perigo é o reprocessamento duplicar dados ou deixar o lake inconsistente.\n\n**Resolução.** O pipeline é 'ao menos uma vez' por natureza; a resposta é **idempotência**. Sobrescrever por partição (escrita de partição dinâmica com overwrite, ou `INSERT OVERWRITE` no SQL) em vez de acrescentar; chaves estáveis de deduplicação na prata; e a bronze imutável como fonte de verdade pra reconstruir prata e ouro. Checklist de operação: validar em partição piloto, reprocessar fora da janela de consumo e registrar a execução com identificador pra auditoria. O anti-padrão: append sem chave e torcer pra duplicata não aparecer."
                    },
                    {
                        "type": "text",
                        "value": "## 6. O job que falha às 3 da manhã\n\n**Cenário.** O job Glue das 3h falhou duas vezes no mês e ninguém soube até o painel da manhã amanhecer vazio, com consumidor de negócio ligando.\n\n**Resolução.** Observabilidade mínima de pipeline: as métricas de execução do job já vão pro **CloudWatch** (sucesso, falha, duração); crie **alarme** que notifica por SNS (email, chat) em falha ou atraso, e mantenha os logs do job no CloudWatch Logs com nível de logging adequado. Adicione **retry** com backoff no próprio job ou na orquestração, e trate o atraso do dado como evento de negócio: consumidor avisado reage melhor que consumidor surpreendido. Monitorar console de manhã não é operação, é sorte."
                    },
                    {
                        "type": "text",
                        "value": "## 7. PII desconhecida num bucket herdado\n\n**Cenário.** Um bucket de dados de marketing chegou de uma aquisição; ninguém sabe ao certo quais colunas e arquivos contêm email, telefone ou documento.\n\n**Resolução.** **Amazon Macie** examina objetos do S3 e classifica dados sensíveis com findings (tipo, localização, severidade). Com o inventário em mãos, a política aplica: mascarar na transformação da prata, conceder colunas seletivamente no Lake Formation e, se exigido, reter ou excluir conforme regras de privacidade como a LGPD. O CloudTrail responde 'quem acessou o quê e quando'; classificar conteúdo não é papel dele."
                    },
                    {
                        "type": "table",
                        "value": "[[\"Exigência do cenário\",\"Ferramenta certa\",\"Nota\"],[\"Índice com outra partition key no DynamoDB\",\"GSI\",\"eventualmente consistente\"],[\"Chave própria com auditoria de uso\",\"SSE-KMS\",\"eventos de uso no CloudTrail\"],[\"Reduzir chamadas KMS em alto throughput\",\"S3 Bucket Keys\",\"mantém a chave raiz\"],[\"Esconder coluna de um grupo\",\"Lake Formation por coluna\",\"conceder sem a coluna\"],[\"Classificar PII desconhecida no S3\",\"Amazon Macie\",\"findings de sensibilidade\"],[\"Saber quem acessou o quê e quando\",\"CloudTrail\",\"trilha de auditoria\"]]"
                    },
                    {
                        "type": "text",
                        "value": "## 8. Resumo da aula\n\n- Mudou a partition key da consulta, é GSI; mesma partition com outra sort key, LSI (e consistência forte só no LSI).\n- Controle de chave e auditoria pedem SSE-KMS; alto throughput com SSE-KMS pede Bucket Keys.\n- Permissão de coluna é concessão do Lake Formation, sem view nem cópia de tabela.\n- Reprocessar com segurança é idempotência: overwrite por partição e chaves estáveis.\n- Alarme no CloudWatch com notificação transforma falha de madrugada em evento tratado."
                    }
                ],
                "questions": [
                    {
                        "statement": "Um bucket recém-herdado pode conter dados pessoais e ninguém conhece as colunas. Qual serviço descobre dados sensíveis no S3?",
                        "difficulty": "facil",
                        "explanation": "O Macie examina objetos do S3 e classifica dados sensíveis gerando findings. O CloudTrail registra chamadas de API, não conteúdo; o DMS migra dados; o Athena consulta o que você já conhece e sabe descrever em SQL.",
                        "options": [
                            {
                                "text": "Amazon Macie",
                                "isCorrect": true
                            },
                            {
                                "text": "AWS CloudTrail",
                                "isCorrect": false
                            },
                            {
                                "text": "AWS DMS",
                                "isCorrect": false
                            },
                            {
                                "text": "Amazon Athena",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "A política de segurança exige controle da chave de criptografia do lake, com rotação gerenciada e trilha auditável de uso. Qual opção do S3 atende?",
                        "difficulty": "facil",
                        "explanation": "SSE-KMS com customer managed key dá controle da chave, rotação e eventos de uso no CloudTrail. SSE-S3 cifra os objetos mas o controle fica com o serviço; SSE-C exige entregar a chave em cada request sem persistência; criptografia no cliente perde os recursos nativos do S3.",
                        "options": [
                            {
                                "text": "SSE-KMS com customer managed key",
                                "isCorrect": true
                            },
                            {
                                "text": "SSE-S3 com chave gerenciada pelo S3",
                                "isCorrect": false
                            },
                            {
                                "text": "SSE-C com chave enviada a cada request",
                                "isCorrect": false
                            },
                            {
                                "text": "Criptografia no cliente antes do upload",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "A tabela Pedidos tem partition key cliente_id. O app precisa buscar por status, atributo volátil, mudando a chave de particionamento da consulta. Qual índice?",
                        "difficulty": "medio",
                        "explanation": "Consulta por outra partition key pede GSI, que escala leitura e escrita de forma independente e aceita atributo volátil. O LSI exige a mesma partition key da tabela; segunda tabela duplica a escrita; scan com filtro não escala.",
                        "options": [
                            {
                                "text": "GSI com partition key status",
                                "isCorrect": true
                            },
                            {
                                "text": "LSI com sort key status",
                                "isCorrect": false
                            },
                            {
                                "text": "Uma segunda tabela com status como chave",
                                "isCorrect": false
                            },
                            {
                                "text": "Scan com filtro de expressão por status",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "A fatura de chamadas do KMS explodiu depois de cifrar com SSE-KMS um bucket de alto throughput. O controle da chave precisa continuar. Qual ajuste resolve?",
                        "difficulty": "medio",
                        "explanation": "Bucket Keys reduzem as viagens ao KMS mantendo a mesma chave raiz e o mesmo modelo de controle e auditoria do SSE-KMS. Trocar pra SSE-S3 abandonaria o requisito de controle; rotação de chave não muda a frequência de uso; lifecycle não afeta criptografia.",
                        "options": [
                            {
                                "text": "Ativar S3 Bucket Keys no bucket",
                                "isCorrect": true
                            },
                            {
                                "text": "Trocar para SSE-S3 em todo o bucket",
                                "isCorrect": false
                            },
                            {
                                "text": "Agendar rotação manual da chave a cada mês",
                                "isCorrect": false
                            },
                            {
                                "text": "Expirar objetos antigos com regra de lifecycle",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Analistas externos consultam a tabela funcionarios no Athena, mas a coluna salario é exclusiva do RH. O acesso é governado pelo Lake Formation. Qual concessão implementa a regra?",
                        "difficulty": "dificil",
                        "explanation": "A permissão por coluna do Lake Formation concede SELECT listando só as colunas permitidas, com enforcement no acesso, sem view nem cópia. Bucket policy opera em objeto, não em coluna do catálogo; view no Athena burla governança; mover a coluna quebra o modelo e duplica dado sensível.",
                        "options": [
                            {
                                "text": "GRANT SELECT na tabela sem a coluna salario",
                                "isCorrect": true
                            },
                            {
                                "text": "Conceder SELECT na tabela e negar via bucket policy",
                                "isCorrect": false
                            },
                            {
                                "text": "Criar uma view no Athena sem a coluna pra eles",
                                "isCorrect": false
                            },
                            {
                                "text": "Mover a coluna pra uma tabela em outro bucket",
                                "isCorrect": false
                            }
                        ]
                    }
                ]
            },
            {
                "titulo": "Estratégia de prova e próximos passos",
                "blocks": [
                    {
                        "type": "text",
                        "value": "# Estratégia de prova e próximos passos\n\nConteúdo você já tem: seis módulos de serviços, padrões e trade-offs, mais o mapa de decisão e os cenários deste fechamento. Esta aula transforma conhecimento em aprovação: como o exame é formatado, onde investir as últimas semanas e como administrar as duas horas de prova."
                    },
                    {
                        "type": "quote",
                        "value": "A DEA-C01 não decora API: apresenta um cenário com restrições e pergunta o desenho ou a correção. **Treinar decisões sob restrição vale mais que reler documentação.**"
                    },
                    {
                        "type": "text",
                        "value": "## 1. O formato do exame\n\nA DEA-C01 entrega **65 questões em 130 minutos**. São dois tipos: **múltipla escolha** (uma correta entre quatro ou mais) e **múltipla resposta** (duas ou mais corretas entre cinco ou mais, sem crédito parcial: marque todas as certas). Parte das questões serve apenas pra calibrar estatísticas da AWS e não vale nota, e você não sabe quais são: trate todas como valendo.\n\nA pontuação é escalada, não é percentual de acertos, e a AWS não publica o corte exato. A referência prática é o simulado: estabilidade acima de 75% a 80% em provas cronometradas indica que está pronto pra agendar."
                    },
                    {
                        "type": "table",
                        "value": "[[\"Domínio\",\"Peso\",\"O que cobra\"],[\"Data Ingestion and Transformation\",\"34%\",\"lote e streaming, DMS, Glue, EMR, orquestração\"],[\"Data Store Management\",\"26%\",\"S3, Redshift, DynamoDB, modelagem e ciclo de vida\"],[\"Data Operations and Support\",\"22%\",\"qualidade, partições, custo e reprocessamento\"],[\"Data Security and Governance\",\"18%\",\"IAM, criptografia, Lake Formation, auditoria\"]]"
                    },
                    {
                        "type": "text",
                        "value": "## 2. O ritmo: dois minutos por questão\n\n130 minutos pra 65 questões dá **exatamente 2 minutos por questão**. Um plano em duas passadas funciona bem:\n\n1. **Primeira passada** (cerca de 90 minutos): resolva o que flui; na dúvida, marque pra revisão e avance. A marcação existe pra isso.\n2. **Segunda passada** (cerca de 30 minutos): volte nas marcadas, que agora têm alternativas já eliminadas.\n3. **Final** (10 minutos): confira se nada ficou em branco; erro não desconta ponto, então toda questão merece resposta.\n\nNa múltipla resposta, julgue cada afirmativa isoladamente contra o enunciado: uma alternativa errada derruba a questão inteira, e reler duas vezes sai mais barato que errar por pressa."
                    },
                    {
                        "type": "text",
                        "value": "## 3. As últimas semanas de estudo\n\n- **Simulados cronometrados**: pelo menos dois completos, no mesmo relógio da prova. O objetivo é medir ritmo, não só acerto.\n- **Caderno de erradas**: cada erro vira uma linha: qual restrição eu não vi? Quais serviços confundi? Reler esse caderno na véspera rende mais que material novo.\n- **Pesos como guia de tempo**: ingestão e transformação são um terço da prova; se o tempo curto forçar escolha, priorize o domínio de maior peso e as suas erradas acumuladas.\n- **Explicar em voz alta**: se você não consegue justificar a resposta sem olhar a alternativa, o conteúdo ainda não é seu."
                    },
                    {
                        "type": "text",
                        "value": "## 4. No dia da prova\n\n- Leia o enunciado procurando **números e restrições** antes das alternativas: volume, latência, custo, operação e segurança. A resposta certa atende a todas.\n- Desconfie da alternativa que resolve o problema principal e ignora a restrição secundária: é o distrator desenhado pra quem leu pela metade.\n- Alternativas com 'sempre', 'nunca' e promessas absolutas costumam ser falsas; engenharia é trade-off.\n- Se duas parecerem certas, procure o detalhe do enunciado que uma delas viola. Continuar empatado: marque e volte na segunda passada."
                    },
                    {
                        "type": "quote",
                        "value": "Erro não desconta ponto: questão em branco é prejuízo certo, e chute com alternativas eliminadas é valor esperado positivo. Ao fim da prova, nenhuma em branco."
                    },
                    {
                        "type": "text",
                        "value": "## 5. Depois da aprovação\n\nA certificação valida a base; a carreira constrói profundidade. Caminhos naturais pra continuar, na ordem que o seu trabalho pedir:\n\n- **Streaming em profundidade**: MSK, processamento com estado e janelas, garantias de entrega de ponta a ponta.\n- **Governança a sério**: Lake Formation em escala, linhas de dados, catálogo federado, políticas de retenção e anonimização compatíveis com a LGPD.\n- **Analytics em escala**: modelagem no Redshift, performance e custo, BI com Quick Sight.\n- **Outras certificações**: os níveis de associado e especialidade da AWS cobram vizinhanças desse conhecimento quando o objetivo for ampliar o portfólio.\n\nEscolha pela demanda real: o próximo passo que mais ensina é o que resolve um problema verdadeiro no pipeline que você opera."
                    },
                    {
                        "type": "text",
                        "value": "## 6. Resumo da trilha\n\n- Você percorreu o pipeline inteiro: ingestão, transformação, armazenamento, operação e segurança, com o mapa de decisão como índice de consulta.\n- A prova é decisão sob restrição: 65 questões, 130 minutos, múltipla escolha e múltipla resposta, pesos 34/26/22/18.\n- Ritmo de 2 minutos por questão, duas passadas, nenhuma em branco.\n- Simulados cronometrados e caderno de erradas fecham a preparação.\n- Profundidade depois da base: streaming, governança, analytics em escala e novas certificações, conforme a sua demanda."
                    }
                ],
                "questions": [
                    {
                        "statement": "A prova DEA-C01 tem 65 questões em 130 minutos. Qual é o tempo médio disponível por questão?",
                        "difficulty": "facil",
                        "explanation": "130 minutos divididos por 65 questões dá exatamente 2 minutos por questão. É o ritmo de referência pra treinar simulados cronometrados e pra decidir quando marcar e avançar.",
                        "options": [
                            {
                                "text": "2 minutos",
                                "isCorrect": true
                            },
                            {
                                "text": "1 minuto",
                                "isCorrect": false
                            },
                            {
                                "text": "3 minutos",
                                "isCorrect": false
                            },
                            {
                                "text": "90 segundos",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Qual domínio da DEA-C01 concentra o maior peso na prova?",
                        "difficulty": "facil",
                        "explanation": "Data Ingestion and Transformation pesa 34%, mais de um terço da prova. Data Store Management vem com 26%, Data Operations and Support com 22% e Data Security and Governance com 18%: os pesos guiam a alocação do tempo de estudo.",
                        "options": [
                            {
                                "text": "Data Ingestion and Transformation",
                                "isCorrect": true
                            },
                            {
                                "text": "Data Store Management, o de armazenamento",
                                "isCorrect": false
                            },
                            {
                                "text": "Data Operations and Support, o de operações",
                                "isCorrect": false
                            },
                            {
                                "text": "Data Security and Governance, o de segurança",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "No minuto 40 você trava numa questão longa com duas alternativas plausíveis. Qual conduta preserva o resultado da prova?",
                        "difficulty": "medio",
                        "explanation": "Com 2 minutos por questão, travar 10 minutos custa cinco questões; a marcação pra revisão preserva a dúvida sem pagar juros. Chutar logo é perda parcial; pular toda uma família de questão deixa buraco no total.",
                        "options": [
                            {
                                "text": "Marcar pra revisar, avançar e voltar na segunda passada",
                                "isCorrect": true
                            },
                            {
                                "text": "Investir mais 10 minutos pra decidir entre as duas",
                                "isCorrect": false
                            },
                            {
                                "text": "Chutar logo a primeira que pareceu correta",
                                "isCorrect": false
                            },
                            {
                                "text": "Pular todas as questões de cenário parecido com essa",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Como abordar uma questão de múltipla resposta, em que duas ou mais alternativas devem ser marcadas?",
                        "difficulty": "medio",
                        "explanation": "Não há crédito parcial: uma alternativa errada derruba a questão, então cada afirmativa precisa ser validada isoladamente contra as restrições do enunciado. Nome de serviço não basta; redação genérica é justamente o habitat do distrator.",
                        "options": [
                            {
                                "text": "Julgar cada afirmativa isoladamente contra o enunciado",
                                "isCorrect": true
                            },
                            {
                                "text": "Marcar todas que mencionam o serviço do domínio da prova",
                                "isCorrect": false
                            },
                            {
                                "text": "Escolher a alternativa de redação mais genérica e segura",
                                "isCorrect": false
                            },
                            {
                                "text": "Marcar apenas as duas primeiras se o tempo estiver curto",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Faltam duas semanas e um simulado cronometrado deu 68% de acertos, com erradas concentradas em ingestão e transformação. Qual plano maximiza a chance de aprovação?",
                        "difficulty": "dificil",
                        "explanation": "O dado aponta o buraco: o domínio mais pesado concentra as erradas, e a revisão dirigida soma pontos rápido nele. Curso novo do zero dilui o tempo restante; decoreba de cotas e APIs não é o eixo do exame; reagendar sem nova medição é apostar, não planejar.",
                        "options": [
                            {
                                "text": "Revisar as erradas desses domínios e refazer o simulado",
                                "isCorrect": true
                            },
                            {
                                "text": "Começar um curso novo do zero em outra plataforma",
                                "isCorrect": false
                            },
                            {
                                "text": "Focar em decoreba de cotas e nomes de API dos serviços",
                                "isCorrect": false
                            },
                            {
                                "text": "Reagendar a prova para mais tarde sem nova medição",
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
