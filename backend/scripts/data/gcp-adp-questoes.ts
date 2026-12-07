// Banco de questões do simulado Google Cloud Associate Data Practitioner. Regras do banco: distratores da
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
        "statement": "Uma rede de farmácias já carrega todos os dias o dado bruto de vendas para tabelas de staging no BigQuery. O time de análise domina SQL e quer construir as tabelas de relatório limpando, padronizando e agregando esse dado dentro do próprio warehouse, sem provisionar infraestrutura. Qual abordagem atende?",
        "explanation": "O dado já vive no warehouse e a transformação roda como SQL executado pela própria equipe, o que define ELT: carregar bruto e transformar dentro do BigQuery, aproveitando a escala serverless sem nada para provisionar. O ETL transformaria fora do warehouse, adicionando uma ferramenta que o cenário não pede. Deixar a limpeza para cada consulta do BI duplica trabalho e custo, e o Database Migration Service migra bancos transacionais, não constrói relatórios.",
        "topic": "ELT no BigQuery",
        "domain": "Data Preparation and Ingestion",
        "options": [
            [
                "ELT: carregar o dado bruto e transformar com SQL dentro do BigQuery",
                true
            ],
            [
                "ETL com a transformação externa numa ferramenta fora do warehouse",
                false
            ],
            [
                "Carga direta sem transformação, deixando cada consulta do BI limpar",
                false
            ],
            [
                "Replicação transacional do ERP via Database Migration Service",
                false
            ]
        ]
    },
    {
        "statement": "Uma operadora mantém o cadastro num sistema legado on-premises e o link até o Google Cloud é caro: padronizar e filtrar os registros na origem reduz o volume transferido em 90% antes da carga no BigQuery. O time quer montar esse fluxo arrastando componentes, sem escrever código. Qual serviço?",
        "explanation": "O cenário pede transformação antes da carga com construção visual e sem código, o papel do Cloud Data Fusion, que traz conectores para sistemas de origem e estágios de transformação no pipeline. O BigQuery Data Transfer Service copia dado pronto de fontes suportadas e não transforma nada no caminho. O Storage Transfer Service move objetos entre storages e o Database Migration Service migra bancos transacionais, nenhum deles limpa o dado na origem.",
        "topic": "Cloud Data Fusion",
        "domain": "Data Preparation and Ingestion",
        "options": [
            [
                "Cloud Data Fusion, com pipeline visual de ETL definido sem código",
                true
            ],
            [
                "BigQuery Data Transfer Service, copiando o dado pronto com agenda diária",
                false
            ],
            [
                "Storage Transfer Service, copiando objetos entre buckets com job agendado",
                false
            ],
            [
                "Database Migration Service, replicando o banco legado por CDC contínuo",
                false
            ]
        ]
    },
    {
        "statement": "A tabela de clientes no BigQuery recebe cargas de três filiais e acumula duplicatas pelo CPF. O relatório oficial precisa considerar apenas a linha mais recente de cada cliente. Qual consulta resolve?",
        "explanation": "A deduplicação por chave escolhendo a linha mais recente é o caso do ROW_NUMBER particionado por cpf e ordenado pela coluna de atualização, mantendo apenas a primeira linha de cada partição. O HAVING COUNT(*) = 1 descarta clientes válidos que apareceram mais de uma vez em vez de escolher a linha certa. O DISTINCT só remove linhas totalmente idênticas e o self join pelo cpf devolve os pares, não uma linha por cliente.",
        "topic": "Limpeza de dados com SQL",
        "domain": "Data Preparation and Ingestion",
        "options": [
            [
                "ROW_NUMBER particionado por cpf, mantendo a linha mais recente de cada cliente",
                true
            ],
            [
                "GROUP BY cpf com COUNT(*) e HAVING COUNT(*) = 1, exibindo só quem aparece uma vez",
                false
            ],
            [
                "DISTINCT sobre todas as colunas da tabela, removendo apenas as linhas idênticas",
                false
            ],
            [
                "JOIN da tabela com ela mesma pelo cpf e manter apenas a primeira ocorrência",
                false
            ]
        ]
    },
    {
        "statement": "Uma instituição financeira precisa gravar o extrato bruto das agências no BigQuery logo após o fechamento, aplicar em seguida as validações regulatórias com SQL e por fim enriquecer o resultado com cotações de outra fonte. O dado bruto deve ficar preservado em tabelas próprias. Como essa abordagem é classificada?",
        "explanation": "O desenho guarda o bruto primeiro e aplica camadas de transformação depois da carga, encerrando com um enriquecimento vindo de outra fonte, o que caracteriza ETLT: carga seguida de transformações adicionais em etapas. O ELT puro cobre a transformação interna mas não nomeia as camadas sucessivas com enriquecimento que o cenário descreve. Nada é transformado antes da gravação, então não é ETL, e o carregamento por lote após o fechamento não é streaming.",
        "topic": "ETLT",
        "domain": "Data Preparation and Ingestion",
        "options": [
            [
                "ETLT, com a carga bruta antecedendo transformações sucessivas dentro do warehouse",
                true
            ],
            [
                "ELT puro, porque toda transformação acontece depois da carga, sem etapas intermediárias",
                false
            ],
            [
                "ETL em lote único, porque a validação regulatória acontece antes da carga",
                false
            ],
            [
                "Streaming contínuo, porque o dado entra no warehouse logo após o fechamento",
                false
            ]
        ]
    },
    {
        "statement": "Um hospital ingere 2 milhões de linhas de exames por dia no BigQuery e o conselho exige controle de qualidade contínuo: nenhuma coluna de identificação pode chegar vazia e datas fora do padrão não podem contaminar a tabela final. Quais duas práticas atendem? (Selecione DUAS opções.)",
        "explanation": "As duas práticas certas atacam a exigência nas duas pontas: validar os campos obrigatórios desviando as linhas rejeitadas para quarentena impede que cheguem vazias à produção, e converter com SAFE.PARSE_DATE sinaliza as datas inválidas sem derrubar o pipeline, encaminhando as falhas. Aumentar max_bad_records apenas ignora linhas ruins em silêncio, sem controle. Desativar a checagem de schema amplia o problema e corrigir na produção com UPDATE manual não escala nem garante rastreio.",
        "topic": "Qualidade de dados",
        "domain": "Data Preparation and Ingestion",
        "options": [
            [
                "Validar campos obrigatórios e desviar linhas rejeitadas para tabela de quarentena",
                true
            ],
            [
                "Converter as datas com SAFE.PARSE_DATE e encaminhar as falhas para revisão",
                true
            ],
            [
                "Aumentar o parâmetro max_bad_records da carga diária até absorver as linhas inválidas",
                false
            ],
            [
                "Desativar a checagem de schema da carga para aceitar qualquer linha que chegue",
                false
            ],
            [
                "Carregar tudo direto na tabela de produção e corrigir depois com UPDATE manual",
                false
            ]
        ]
    },
    {
        "statement": "Uma analista recebe arquivos CSV sujos de 15 fornecedores com layouts diferentes e precisa explorar amostras, padronizar cabeçalhos, corrigir tipos e testar regras de limpeza de forma interativa antes de publicar o pipeline definitivo, tudo sem escrever código. Qual recurso atende?",
        "explanation": "O Wrangler é o ambiente interativo do Cloud Data Fusion: a analista explora amostras, padroniza cabeçalhos, ajusta tipos e valida regras na tela, e o resultado se transforma no pipeline publicado sem código. O Dataflow exige escrever jobs de Apache Beam para cada mudança de layout. Procedimentos em SQL não dão a exploração visual e o Cloud Composer orquestra tarefas, não faz limpeza interativa de amostras.",
        "topic": "Cloud Data Fusion",
        "domain": "Data Preparation and Ingestion",
        "options": [
            [
                "Wrangler do Cloud Data Fusion, explorando e limpando sem código",
                true
            ],
            [
                "Dataflow, com jobs de Apache Beam reescritos a cada novo fornecedor",
                false
            ],
            [
                "Notebook com procedimentos armazenados em SQL no BigQuery",
                false
            ],
            [
                "Cloud Composer, com DAGs do Airflow encadeando tarefas de correção",
                false
            ]
        ]
    },
    {
        "statement": "A tabela de vendas chegou do ERP com nomes de cliente vazios em parte das linhas, valores de desconto gravados como texto e espaços nos códigos de produto. O relatório mensal precisa rodar limpo usando SQL no BigQuery. Quais duas ações resolvem? (Selecione DUAS opções.)",
        "explanation": "As duas ações certas corrigem o dado dentro do warehouse: COALESCE cobre os nomes vazios com o padrão do negócio e SAFE_CAST converte o desconto texto em número devolvendo NULL nas falhas, sem interromper a query. A view que filtra descarta receita real das linhas com defeito em vez de limpá-las. SELECT * apenas acrescenta colunas sem tratá-las e reprocessar o ERP não garante que o histórico já carregado fique limpo.",
        "topic": "Limpeza de dados com SQL",
        "domain": "Data Preparation and Ingestion",
        "options": [
            [
                "Aplicar COALESCE para preencher o nome vazio com o padrão definido pelo negócio",
                true
            ],
            [
                "Converter o desconto com SAFE_CAST para tratar os textos inválidos sem falhar",
                true
            ],
            [
                "Criar uma view que filtra as linhas com problema para excluí-las do relatório mensal",
                false
            ],
            [
                "Substituir as colunas problemáticas por novas colunas livres criadas com SELECT *",
                false
            ],
            [
                "Reprocessar a carga manualmente no ERP até que as colunas venham sem defeitos",
                false
            ]
        ]
    },
    {
        "statement": "Quatro sistemas exportam arquivos com layouts diferentes para o mesmo bucket e tudo era carregado direto na tabela de produção do BigQuery. Os tipos inconsistentes começaram a quebrar os relatórios. Qual prática resolve de forma sustentável?",
        "explanation": "A camada de staging isola cada origem com seu layout, e a padronização em SQL antes do MERGE garante que a produção só receba dado consistente, com processo reexecutável e auditável. Filtrar por views esconde o problema em vez de corrigi-lo. Carregar tudo como STRING empurra a conversão para cada consulta, multiplicando custo e risco, e aumentar a frequência das cargas apenas antecipa os mesmos erros.",
        "topic": "Staging no BigQuery",
        "domain": "Data Preparation and Ingestion",
        "options": [
            [
                "Carregar em staging por fonte, padronizar com SQL e gravar a produção via MERGE",
                true
            ],
            [
                "Manter a carga direta na produção e criar views que filtram as linhas com tipos errados",
                false
            ],
            [
                "Carregar todas as colunas como STRING na produção e converter a cada consulta do BI",
                false
            ],
            [
                "Elevar a frequência das cargas para que os erros apareçam mais cedo na produção",
                false
            ]
        ]
    },
    {
        "statement": "A carga diária de um CSV de 3 milhões de linhas no BigQuery falha porque cerca de 40 linhas chegam malformadas do exportador. O processo precisa concluir aceitando essas poucas linhas ruins sem quebrar. O que fazer?",
        "explanation": "O parâmetro max_bad_records define quantas linhas malformadas o load job tolera antes de falhar, o que deixa a carga concluída com as poucas linhas ruins ignoradas e contabilizadas no job. Converter para Avro exige transformar o arquivo antes, o oposto de aceitá-lo como está. External table não conserta linhas malformadas na leitura, e compactar o arquivo em ZIP por região não muda o conteúdo defeituoso.",
        "topic": "Carga no BigQuery",
        "domain": "Data Preparation and Ingestion",
        "options": [
            [
                "Definir max_bad_records no job de carga e acompanhar o total de linhas ignoradas",
                true
            ],
            [
                "Converter o arquivo inteiro para Avro antes da carga, pois o schema aceita qualquer delimitador",
                false
            ],
            [
                "Criar uma external table, que infere o separador e o encoding na primeira consulta",
                false
            ],
            [
                "Solicitar ao fornecedor um arquivo ZIP por região, que o BigQuery extrai sozinho",
                false
            ]
        ]
    },
    {
        "statement": "O JOIN entre a tabela de pedidos e a de produtos devolve poucas linhas porque o código do produto chega com espaços e letras minúsculas numa tabela e limpo na outra. Qual correção em SQL resolve o cruzamento?",
        "explanation": "Espaço e caixa são defeitos de texto, e o tratamento com TRIM e UPPER nas duas colunas da condição de JOIN padroniza as chaves e casa os códigos. O CROSS JOIN com filtro de semelhança é caro e impreciso. Duplicar os produtos nas duas grafias suja o cadastro, e converter para BYTES preserva a diferença de espaços e caixa, mantendo o problema.",
        "topic": "Limpeza de dados com SQL",
        "domain": "Data Preparation and Ingestion",
        "options": [
            [
                "Aplicar TRIM e UPPER nas duas colunas de código na condição do JOIN",
                true
            ],
            [
                "Cruzar com CROSS JOIN e filtrar por semelhança de texto entre os códigos",
                false
            ],
            [
                "Criar uma tabela nova com todos os produtos duplicados nas duas grafias",
                false
            ],
            [
                "Converter as colunas de código para BYTES antes de comparar no JOIN",
                false
            ]
        ]
    },
    {
        "statement": "Uma varejista gera 2 TB por mês de transações que alimentam dashboards com agregações por colunas específicas, como categoria e região. O dado fica em um bucket do Cloud Storage e precisa ocupar pouco espaço e ler rápido por coluna. Qual formato escolher?",
        "explanation": "O padrão de leitura é agregação por colunas, e o Parquet é o formato colunar comprimido: a consulta lê só as colunas que usa, com ótimo aproveitamento de espaço. O CSV é linha a linha e obriga a varrer tudo. O JSON Lines preserva o aninhamento mas não é colunar, e o Avro, apesar de embutir schema, é orientado a registros para streaming.",
        "topic": "Parquet",
        "domain": "Data Preparation and Ingestion",
        "options": [
            [
                "Parquet, colunar e comprimido, lendo apenas as colunas da consulta",
                true
            ],
            [
                "CSV delimitado, por ser o formato mais universal de intercâmbio de dados",
                false
            ],
            [
                "JSON Lines, por preservar a estrutura aninhada de cada transação",
                false
            ],
            [
                "Avro, por embutir o schema e ordenar os registros em blocos contíguos",
                false
            ]
        ]
    },
    {
        "statement": "O time decidiu padronizar o lake em Parquet e precisa defender a escolha na revisão de arquitetura. Quais dois argumentos são válidos? (Selecione DUAS opções.)",
        "explanation": "Os dois argumentos certos são os do modelo colunar: a consulta lê apenas as colunas usadas, reduzindo os bytes processados, e a compressão colunar ocupa menos espaço que formatos linha a linha. O Parquet é binário, não texto legível para auditoria visual. Ele não substitui particionamento nem clustering, que continuam necessários para cortar a leitura, e não tem relação com garantias de entrega de streaming.",
        "topic": "Parquet",
        "domain": "Data Preparation and Ingestion",
        "options": [
            [
                "A leitura de colunas seletivas reduz os bytes processados em consultas federadas",
                true
            ],
            [
                "A compressão colunar reduz o armazenamento frente a formatos linha a linha",
                true
            ],
            [
                "O Parquet dispensa particionamento e clustering porque já indexa todas as colunas",
                false
            ],
            [
                "O Parquet é texto puro e legível, o que simplifica a auditoria visual dos arquivos",
                false
            ],
            [
                "O Parquet garante entrega exatamente uma vez em pipelines de streaming contínuo",
                false
            ]
        ]
    },
    {
        "statement": "Uma plataforma de eventos em streaming serializa mensagens que passam por evolução de schema frequente, com campos novos adicionados sem quebrar consumidores antigos. O pipeline precisa de um formato binário de registros completos, um por um, com schema embutido. Qual formato?",
        "explanation": "O Avro é binário orientado a registros, embute o schema no arquivo e suporta evolução compatível, com campos novos lidos como ausentes pelos consumidores antigos, que é o pedido do enunciado. O Parquet também tem schema embutido, mas é colunar e voltado à análise, não à serialização de mensagens uma a uma. O CSV não tem schema nem tipos e o JSON Lines exige validação externa, além de ser mais verboso.",
        "topic": "Avro",
        "domain": "Data Preparation and Ingestion",
        "options": [
            [
                "Avro, que embute o schema e suporta evolução compatível de campos",
                true
            ],
            [
                "Parquet, com blocos colunares otimizados para a leitura analítica de colunas",
                false
            ],
            [
                "CSV com linha de cabeçalho descrevendo as colunas de cada mensagem",
                false
            ],
            [
                "JSON Lines, com cada evento como objeto e validação externa de schema",
                false
            ]
        ]
    },
    {
        "statement": "Um app registra cada clique como um objeto JSON com campos aninhados, como dispositivo e tela. Os arquivos são processados linha a linha por um job que lê cada evento de forma independente, e nenhum processador consegue abrir um array JSON único gigante. Qual formato de arquivo adotar?",
        "explanation": "O JSON Lines grava um objeto JSON por linha, permitindo ler e processar cada evento de forma independente, sem carregar um array gigante, e preserva o aninhamento de dispositivo e tela. O CSV achataria a estrutura e perderia a hierarquia. O Parquet serve leitura analítica colunar, não processamento linha a linha, e um bloco Avro único iria contra a leitura independente exigida.",
        "topic": "JSON Lines",
        "domain": "Data Preparation and Ingestion",
        "options": [
            [
                "JSON Lines, com um objeto JSON completo e independente por linha",
                true
            ],
            [
                "CSV, com os campos aninhados achatados em colunas com sufixos repetidos",
                false
            ],
            [
                "Parquet, com os campos aninhados modelados em grupos de colunas aninhadas",
                false
            ],
            [
                "Avro, com todos os eventos do dia em um único bloco serializado",
                false
            ]
        ]
    },
    {
        "statement": "A carga de um CSV exportado por um sistema europeu falha: o separador é ponto e vírgula, os decimais usam vírgula e o arquivo vem em ISO-8859-1. Como fazer o load job do BigQuery aceitar o arquivo como está?",
        "explanation": "O load job permite declarar o delimitador de campo e o encoding do arquivo, e os decimais com vírgula entram como string para conversão posterior com SQL, aceitando o arquivo sem mexer no exportador. Converter para Avro é transformar o arquivo antes, o contrário do pedido. Trocar o separador manualmente não resolve decimais nem encoding, e forçar UTF-8 corrompe os acentos do ISO-8859-1.",
        "topic": "Carga de CSV no BigQuery",
        "domain": "Data Preparation and Ingestion",
        "options": [
            [
                "Informar delimiter e encoding no job e deixar os decimais como string",
                true
            ],
            [
                "Converter o arquivo para Avro, cujo schema embutido aceita qualquer delimitador",
                false
            ],
            [
                "Substituir o ponto e vírgula por vírgula com um editor de texto antes de subir",
                false
            ],
            [
                "Carregar em UTF-8 forçando a conversão automática de acentos no job de carga",
                false
            ]
        ]
    },
    {
        "statement": "Um time recebe dezenas de CSVs novos por semana e quer que o BigQuery descubra sozinho as colunas e os tipos na carga, sem que ninguém escreva CREATE TABLE. Qual recurso do load job atende?",
        "explanation": "A detecção automática de schema examina o arquivo e propõe as colunas com os tipos, criando a tabela sem DDL manual, exatamente o pedido do enunciado. O clustering ordena dados já existentes e não descobre tipos. O BigQuery Data Transfer Service carrega fontes SaaS suportadas e a inferência de partição é um recurso de tabelas externas com diretórios, não da carga de CSV.",
        "topic": "Schema no BigQuery",
        "domain": "Data Preparation and Ingestion",
        "options": [
            [
                "A detecção automática de schema, ativada no job de carga",
                true
            ],
            [
                "O clustering automático, que infere os tipos e ordena as colunas",
                false
            ],
            [
                "O BigQuery Data Transfer Service, que cria as tabelas do fornecedor",
                false
            ],
            [
                "A inferência de partição, que deriva colunas de data do arquivo",
                false
            ]
        ]
    },
    {
        "statement": "O arquiteto quer padronizar os arquivos do lake em formatos que carreguem o schema junto do dado, dispensando definição externa de colunas e tipos na carga. Quais dois formatos atendem? (Selecione DUAS opções.)",
        "explanation": "Avro e Parquet são formatos binários autodescritivos: o schema completo, com nomes e tipos, viaja nos metadados do arquivo e o BigQuery o usa na carga sem definição externa. O CSV e o TSV trazem no máximo nomes de colunas, sem tipos. O JSON Lines repete os campos em cada objeto mas não carrega um schema declarado, exigindo detecção ou definição externa.",
        "topic": "Formatos de arquivo",
        "domain": "Data Preparation and Ingestion",
        "options": [
            [
                "Avro, com o schema gravado no cabeçalho de cada arquivo",
                true
            ],
            [
                "Parquet, com o schema nos metadados de cada arquivo",
                true
            ],
            [
                "CSV, com o cabeçalho de nomes na primeira linha do arquivo",
                false
            ],
            [
                "JSON Lines, com os nomes dos campos repetidos em cada objeto",
                false
            ],
            [
                "TSV, com as colunas separadas por tabulação e tipos implícitos",
                false
            ]
        ]
    },
    {
        "statement": "Uma concessionária coleta leituras de 4 milhões de medidores de energia a cada 15 segundos. O painel operacional lê a janela recente de cada medidor por identificador e faixa de tempo, com resposta em milissegundos. Qual banco armazena essa telemetria?",
        "explanation": "Milhões de escritas por segundo com leitura por chave e faixa em milissegundos é o perfil wide-column do Bigtable, servido pela row key do medidor com o tempo na chave. O BigQuery é analítico e não sustenta latência de milissegundos por leitura operacional. O Cloud SQL não escala para esse volume de escrita e o Firestore não atende telemetria desse porte.",
        "topic": "Bigtable",
        "domain": "Data Preparation and Ingestion",
        "options": [
            [
                "Bigtable, com row key por medidor e leitura por faixa de chave",
                true
            ],
            [
                "BigQuery, com tabela particionada por data e clustering por medidor",
                false
            ],
            [
                "Cloud SQL, com tabela indexada de leituras por medidor",
                false
            ],
            [
                "Firestore, com um documento por medidor contendo o histórico",
                false
            ]
        ]
    },
    {
        "statement": "Técnicos de campo usam um app que inspeciona torres em locais sem sinal, registrando checklists que precisam sincronizar sozinhos quando a rede volta e atualizar a tela do coordenador em tempo real. Qual serviço guarda essas inspeções?",
        "explanation": "O Firestore entrega o pacote completo do cenário: SDK com cache offline que sincroniza ao reconectar e listeners que empurram as mudanças para a tela do coordenador. O Cloud SQL exigiria lógica própria de fila e retentativa offline. O Bigtable é para telemetria em escala e o BigQuery é analítico, sem sincronização em tempo real com o app.",
        "topic": "Firestore",
        "domain": "Data Preparation and Ingestion",
        "options": [
            [
                "Firestore, com sync offline e atualização em tempo real",
                true
            ],
            [
                "Cloud SQL, com o app escrevendo direto numa instância regional",
                false
            ],
            [
                "Bigtable, com cada inspeção serializada na row key",
                false
            ],
            [
                "BigQuery, com carga em lote ao fim de cada inspeção",
                false
            ]
        ]
    },
    {
        "statement": "O sistema de folha de pagamento roda em PostgreSQL e precisa de backup automático diário, patches gerenciados e failover dentro da região, sem que o time administre sistema operacional. O orçamento é enxuto e a escala é de dezenas de milhares de funcionários. Qual serviço?",
        "explanation": "O Cloud SQL entrega PostgreSQL gerenciado com backup, patches e failover entre zonas da região, atendendo o OLTP comum sem administrar sistema operacional e com custo proporcional à escala pedida. O Spanner resolveria tecnicamente mas custa mais do que o cenário exige. A Compute Engine devolve a administração do SO e o BigQuery não é transacional para folha.",
        "topic": "Cloud SQL",
        "domain": "Data Preparation and Ingestion",
        "options": [
            [
                "Cloud SQL for PostgreSQL com alta disponibilidade regional",
                true
            ],
            [
                "Spanner regional com nós somados conforme o crescimento",
                false
            ],
            [
                "Compute Engine com PostgreSQL instalado e scripts de backup",
                false
            ],
            [
                "BigQuery com a folha modelada em tabelas nativas particionadas",
                false
            ]
        ]
    },
    {
        "statement": "Uma companhia aérea vende assentos por canais na América, Europa e Ásia sobre o mesmo inventário. A leitura em réplicas já permitiu vender assento encerrado e a auditoria exige transações consistentes no momento da confirmação em qualquer continente. Qual solução?",
        "explanation": "Oversell por lag de réplica é sintoma de ausência de consistência forte, e o Spanner multi-regional entrega transações externamente consistentes entre continentes. As réplicas do Cloud SQL são assíncronas e reproduzem a leitura atrasada que causou o problema. O BigQuery não serve transação e o Firestore não garante SQL relacional global com consistência externa.",
        "topic": "Spanner",
        "domain": "Data Preparation and Ingestion",
        "options": [
            [
                "Spanner multi-regional com transações externamente consistentes",
                true
            ],
            [
                "Cloud SQL com réplicas de leitura em cada continente servindo os canais",
                false
            ],
            [
                "BigQuery com tabelas por região e view unificada de assentos",
                false
            ],
            [
                "Firestore com documentos de voo replicados por continente",
                false
            ]
        ]
    },
    {
        "statement": "Uma operadora guarda 5 anos de registros de detalhes de chamadas, bilhões de linhas por mês, que alimentam dashboards com SQL, JOINs e agregações do time de BI. Qual serviço armazena esse histórico?",
        "explanation": "Histórico de bilhões de linhas consultado com SQL e JOINs para BI é o papel do warehouse, e a partição por data mantém o custo das consultas diárias sob controle. O Cloud SQL não é analítico nessa escala. O Bigtable lê por chave e não faz SQL ad hoc, e o Spanner é OLTP, custando caro para guardar histórico de análise.",
        "topic": "BigQuery",
        "domain": "Data Preparation and Ingestion",
        "options": [
            [
                "BigQuery, com tabelas nativas particionadas por data",
                true
            ],
            [
                "Cloud SQL, com réplicas de leitura por região",
                false
            ],
            [
                "Bigtable, com row key composta de número e data",
                false
            ],
            [
                "Spanner, com nós somados conforme o histórico cresce",
                false
            ]
        ]
    },
    {
        "statement": "Uma imobiliária digitaliza contratos assinados em PDF e imagens de vistoria, cerca de 800 GB por mês, que ficarão guardados até um pipeline futuro extrair o texto. Qual é o destino imediato mais adequado desses arquivos?",
        "explanation": "PDFs e imagens são arquivos brutos que esperam processamento futuro, o caso clássico do Cloud Storage, que aceita qualquer binário com baixo custo e entrega os objetos ao pipeline quando ele existir. Guardar binário em coluna BYTES ou BYTEA infla o banco e complica a operação. O Firestore não é feito para arquivos grandes por documento.",
        "topic": "Cloud Storage",
        "domain": "Data Preparation and Ingestion",
        "options": [
            [
                "Um bucket do Cloud Storage com os arquivos como objetos",
                true
            ],
            [
                "Uma tabela do BigQuery com os binários dos arquivos em coluna BYTES",
                false
            ],
            [
                "Um banco Cloud SQL guardando cada arquivo em coluna BYTEA",
                false
            ],
            [
                "Uma coleção do Firestore com um documento por contrato digitalizado",
                false
            ]
        ]
    },
    {
        "statement": "Na revisão de arquitetura, o time precisa validar quais pares entre carga de trabalho e serviço estão adequados. Quais três combinações são corretas? (Selecione TRÊS opções.)",
        "explanation": "As três certas seguem o mapa de decisão por padrão de acesso: documento de aplicação com sincronização é Firestore, telemetria lida por faixa de chave é Bigtable e BI com SQL em escala é BigQuery. Log imutável parado esperando auditoria é arquivo de bucket, não um banco transacional como Spanner, que custa muito para isso. PostgreSQL gerenciado de baixa escala é Cloud SQL, e Bigtable é wide-column para telemetria.",
        "topic": "Escolha de armazenamento",
        "domain": "Data Preparation and Ingestion",
        "options": [
            [
                "Perfil do usuário em app mobile com sync offline: Firestore",
                true
            ],
            [
                "Série temporal de sensores lida por faixa de chave: Bigtable",
                true
            ],
            [
                "Dashboards de BI com SQL sobre bilhões de linhas: BigQuery",
                true
            ],
            [
                "Arquivos de log imutáveis aguardando auditoria anual: Spanner",
                false
            ],
            [
                "Transações de baixa escala em PostgreSQL gerenciado: Bigtable",
                false
            ]
        ]
    },
    {
        "statement": "Um jogo social guarda o progresso e o inventário de cada jogador, consultados pelo app com atualização em tempo real, e o time de negócio precisa de relatórios mensais agregados sobre o mesmo dado. Quais dois serviços combinados atendem? (Selecione DUAS opções.)",
        "explanation": "A divisão separa operação de análise: o Firestore serve o app com sync e listeners em tempo real, e o dado exportado alimenta o BigQuery, que agrega o relatório mensal com SQL. O Bigtable atende telemetria, não estado de app mobile. O Spanner é OLTP global caro para o caso e o Cloud SQL não é warehouse para relatório agregado de jogo.",
        "topic": "Escolha de armazenamento",
        "domain": "Data Preparation and Ingestion",
        "options": [
            [
                "Firestore para o estado do jogador no app",
                true
            ],
            [
                "BigQuery para os relatórios mensais agregados",
                true
            ],
            [
                "Bigtable para o estado com row key por jogador",
                false
            ],
            [
                "Spanner para o estado global com consistência externa",
                false
            ],
            [
                "Cloud SQL para os relatórios com réplicas de leitura",
                false
            ]
        ]
    },
    {
        "statement": "Uma clínica exporta o backup dos prontuários todo domingo e prevê restaurar ou consultar esses arquivos cerca de uma vez por mês. O volume acumula rápido e o custo de armazenar é a preocupação principal. Qual classe de bucket?",
        "explanation": "O padrão de acesso é mensal, exatamente o alvo da Nearline, que cobra menos armazenamento que a Standard com recuperação viável nesse ritmo. A Standard custa mais por GB parado nesse volume. A Coldline e a Archive têm recuperação mais cara e fazem sentido para acesso trimestral ou anual, não mensal.",
        "topic": "Cloud Storage",
        "domain": "Data Preparation and Ingestion",
        "options": [
            [
                "Nearline, para dados acessados cerca de uma vez por mês",
                true
            ],
            [
                "Standard, desenhada para dados acessados com frequência",
                false
            ],
            [
                "Coldline, desenhada para dados acessados por trimestre",
                false
            ],
            [
                "Archive, desenhada para dados acessados uma vez por ano ou menos",
                false
            ]
        ]
    },
    {
        "statement": "Um portal de notícias serve conteúdo estático para leitores de todo o mundo e não pode ficar indisponível nem se uma região inteira do Google Cloud sair do ar. O acesso é frequente e a latência deve ser boa em qualquer continente. Qual localização de bucket?",
        "explanation": "Sobreviver à perda de uma região inteira com dado quente pede a localização multi-regional, que replica o objeto em várias regiões da área geográfica escolhida. O bucket regional falha se a região cai e o dual-regional nam4 cobre duas regiões dos Estados Unidos, sem servir bem outros continentes. Zonal nem é localização de bucket.",
        "topic": "Cloud Storage",
        "domain": "Data Management",
        "options": [
            [
                "Multi-regional, replicando o dado em várias regiões da área",
                true
            ],
            [
                "Regional em us-central1, na região do time que publica o conteúdo",
                false
            ],
            [
                "Dual-regional nam4, com duas cópias em regiões dos Estados Unidos",
                false
            ],
            [
                "Zonal em us-east1-b, na mesma zona da VM de publicação",
                false
            ]
        ]
    },
    {
        "statement": "Todo o uso de um conjunto de arquivos vem de uma aplicação hospedada em São Paulo, com usuários brasileiros, e a prioridade é a menor latência possível de leitura. Nenhuma exigência de continente foi levantada. Qual localização de bucket?",
        "explanation": "Com produtores e consumidores na mesma área, o bucket regional em southamerica-east1 dá a menor latência e custa menos que replicar longe. O multi-regional dos Estados Unidos e o dual-regional eur4 afastam o dado dos usuários brasileiros sem trazer o benefício pedido. Multi-regional na Europa não reduz latência nem custo de saída.",
        "topic": "Cloud Storage",
        "domain": "Data Management",
        "options": [
            [
                "Regional em southamerica-east1, na região da aplicação",
                true
            ],
            [
                "Multi-regional nos Estados Unidos, pela maior disponibilidade",
                false
            ],
            [
                "Dual-regional eur4, com cópias na Finlândia e Países Baixos",
                false
            ],
            [
                "Multi-regional na Europa, pelo menor custo de saída",
                false
            ]
        ]
    },
    {
        "statement": "Um banco com operação na Finlândia e nos Países Baixos precisa de duas cópias do dado nessas regiões europeias específicas, com failover entre elas e latência previsível nas duas, sem pagar a replicação ampla de um continente. Qual localização?",
        "explanation": "O dual-regional eur4 mantém cópias em exatamente duas regiões definidas, Finlândia e Países Baixos, com failover e latência previsível nas duas, que é o pedido. O multi-regional europeu replica mais regiões do que o necessário, elevando o custo. Dois buckets com job de sincronização não entregam failover transparente, e backup manual não é alta disponibilidade.",
        "topic": "Cloud Storage",
        "domain": "Data Management",
        "options": [
            [
                "Dual-regional eur4, cobrindo as duas regiões definidas",
                true
            ],
            [
                "Multi-regional na Europa, replicando em várias regiões do continente",
                false
            ],
            [
                "Dois buckets regionais sincronizados por job do Storage Transfer",
                false
            ],
            [
                "Regional europe-west3 com backup manual na Finlândia",
                false
            ]
        ]
    },
    {
        "statement": "O comitê de continuidade exige que os dados críticos permaneçam disponíveis mesmo com a perda de uma região inteira do Google Cloud. Quais duas configurações atendem a essa exigência? (Selecione DUAS opções.)",
        "explanation": "As duas configurações certas replicam além de uma região: o bucket multi-regional replica o objeto em várias regiões da área e o Spanner multi-regional mantém réplicas em regiões distintas com consistência externa. O Cloud SQL ZONAL sobrevive a zona, não a região. O bucket regional e o dataset regional da aplicação ficam presos à região que o comitê quer proteger.",
        "topic": "Localização multi-regional",
        "domain": "Data Management",
        "options": [
            [
                "Bucket do Cloud Storage em localização multi-regional",
                true
            ],
            [
                "Instância do Spanner em configuração multi-regional",
                true
            ],
            [
                "Instância do Cloud SQL com disponibilidade ZONAL",
                false
            ],
            [
                "Bucket do Cloud Storage regional na região principal do serviço",
                false
            ],
            [
                "Dataset do BigQuery na mesma região da aplicação",
                false
            ]
        ]
    },
    {
        "statement": "A Vetor Logística mantém a tabela de fatos entregas e a dimensão bairros no BigQuery. O painel de entregas por região precisa fechar com o total de linhas da tabela de fatos, mas algumas entregas ainda não têm bairro cadastrado na dimensão. Qual JOIN preserva todas as entregas no resultado?",
        "explanation": "O LEFT JOIN preserva todas as linhas da tabela de entregas, mantendo a região nula quando o bairro não existe na dimensão, e o total do painel fecha com a fato. O INNER JOIN descarta essas entregas e o total sai menor que a tabela de origem, o CROSS JOIN multiplica linhas entre fato e dimensão e o FULL JOIN seguido de WHERE que exige bairro reproduz o mesmo descarte.",
        "topic": "BigQuery",
        "domain": "Data Analysis and Presentation",
        "options": [
            [
                "INNER JOIN, que descarta as entregas sem bairro cadastrado",
                false
            ],
            [
                "LEFT JOIN da fato de entregas com a dimensão de bairros",
                true
            ],
            [
                "CROSS JOIN com a dimensão, agregando depois por região",
                false
            ],
            [
                "FULL JOIN seguido de WHERE que exige bairro preenchido",
                false
            ]
        ]
    },
    {
        "statement": "A Solaris Energia guarda a geração por usina na tabela geracao_diaria, com uma linha por usina por dia. O relatório precisa mostrar, em cada linha, a geração acumulada da usina até aquele dia, na ordem das datas e sem colapsar as linhas. Qual função de janela entrega o acumulado?",
        "explanation": "A janela com PARTITION BY usina abre um grupo por usina e o ORDER BY dia faz a soma caminhar pelas datas, acumulando o valor sem colapsar as linhas. Particionar por dia em vez de usina abre uma janela por dia e não acumula nada, o GROUP BY usina colapsa tudo em um total único por usina e ROW_NUMBER numera as linhas em vez de somar.",
        "topic": "BigQuery",
        "domain": "Data Analysis and Presentation",
        "options": [
            [
                "SUM(geracao) OVER (PARTITION BY usina ORDER BY dia)",
                true
            ],
            [
                "SUM(geracao) OVER (PARTITION BY dia ORDER BY usina)",
                false
            ],
            [
                "SUM(geracao) com GROUP BY usina no final",
                false
            ],
            [
                "ROW_NUMBER() OVER (PARTITION BY usina ORDER BY dia)",
                false
            ]
        ]
    },
    {
        "statement": "O time de risco do FinBank ranqueia, todos os dias, os 5 clientes com maior exposição em cada carteira. A consulta atual calcula o ROW_NUMBER em uma subquery e filtra a posição fora dela. Qual recurso do BigQuery elimina a subquery filtrando o resultado da função de janela na própria consulta?",
        "explanation": "O QUALIFY filtra o resultado de funções de janela dentro da própria consulta, dispensando subquery ou CTE para comparar a posição calculada. O HAVING filtra grupos formados pelo GROUP BY e não serve para janela, o WHERE roda antes do cálculo da janela, quando a posição ainda não existe, e o LIMIT corta o resultado como um todo, sem respeitar cada carteira.",
        "topic": "BigQuery",
        "domain": "Data Analysis and Presentation",
        "options": [
            [
                "QUALIFY com a condição sobre o ROW_NUMBER calculado",
                true
            ],
            [
                "HAVING com a condição sobre a função de janela calculada",
                false
            ],
            [
                "WHERE posicao <= 5, que roda antes da janela existir",
                false
            ],
            [
                "LIMIT 5 combinado com ORDER BY da carteira no final",
                false
            ]
        ]
    },
    {
        "statement": "A rede de academias Pulso quer um relatório semanal de check-ins em que cada semana começa na segunda-feira. A coluna data_checkin é do tipo DATE e o relatório agrupa os check-ins pela data de início da semana. Qual expressão devolve essa data de início com a segunda como primeiro dia?",
        "explanation": "No BigQuery, WEEK trunca na semana que começa no domingo por padrão, e WEEK(MONDAY) muda o primeiro dia para segunda, devolvendo a data que abre a semana. EXTRACT devolve o número da semana e não uma data, e DATE_SUB apenas subtrai dias, sem noção de fronteira de semana.",
        "topic": "BigQuery",
        "domain": "Data Analysis and Presentation",
        "options": [
            [
                "DATE_TRUNC(data_checkin, WEEK(MONDAY)) para abrir a semana",
                true
            ],
            [
                "DATE_TRUNC(data_checkin, WEEK), que abre a semana no domingo",
                false
            ],
            [
                "EXTRACT(WEEK FROM data_checkin), que devolve o número",
                false
            ],
            [
                "DATE_SUB(data_checkin, INTERVAL 1 DAY), que volta um dia",
                false
            ]
        ]
    },
    {
        "statement": "O SLA do suporte da Maestro Streaming exige resolução dos chamados em até 5 dias e a operação quer o tempo de resolução de cada um. As colunas data_abertura e data_resolucao são do tipo DATE. Qual função devolve a quantidade de dias entre a abertura e a resolução de cada chamado?",
        "explanation": "DATE_DIFF recebe a data final, a data inicial e a unidade, e devolve a distância em dias entre a resolução e a abertura. DATE_SUB subtrai um intervalo fixo sem medir distância entre datas, EXTRACT pega o dia do mês de uma única data e DATE_TRUNC trunca uma data em vez de medir o intervalo entre duas.",
        "topic": "BigQuery",
        "domain": "Data Analysis and Presentation",
        "options": [
            [
                "DATE_DIFF(data_resolucao, data_abertura, DAY), em dias",
                true
            ],
            [
                "DATE_SUB(data_resolucao, INTERVAL 5 DAY), fixando o SLA",
                false
            ],
            [
                "EXTRACT(DAY FROM data_resolucao), pegando só o dia do mês",
                false
            ],
            [
                "DATE_TRUNC(data_abertura, DAY), truncando a data de início",
                false
            ]
        ]
    },
    {
        "statement": "A clínica VidaMais lista os médicos com mais de 200 consultas no trimestre a partir da tabela consultas. A contagem de consultas só existe depois da agregação por médico. Qual cláusula aplica esse filtro corretamente na consulta?",
        "explanation": "O HAVING filtra grupos já formados pelo GROUP BY e aceita funções de agregação na condição, exatamente o caso da contagem por médico. O WHERE roda antes da agregação e rejeita agregações na comparação, escrever a condição no SELECT não filtra linha nenhuma e agrupar pela própria contagem mistura níveis de granularidade.",
        "topic": "BigQuery",
        "domain": "Data Analysis and Presentation",
        "options": [
            [
                "HAVING COUNT(*) > 200 depois do GROUP BY",
                true
            ],
            [
                "WHERE COUNT(*) > 200 antes do GROUP BY medico",
                false
            ],
            [
                "COUNT(*) > 200 direto na lista do SELECT",
                false
            ],
            [
                "GROUP BY medico, COUNT(*) para agrupar o total",
                false
            ]
        ]
    },
    {
        "statement": "A Cooperativa CampoAlto guarda eventos de sensores numa tabela particionada pela coluna data_evento. A consulta com WHERE data_evento BETWEEN '2026-09-01' AND '2026-09-30' processa poucos bytes, mas a versão com WHERE EXTRACT(MONTH FROM data_evento) = 9 varre a tabela inteira. O que explica a diferença de custo?",
        "explanation": "A poda de partições exige comparação direta da coluna de partição com constantes; ao aplicar EXTRACT sobre a coluna, o motor não identifica as partições do período e lê a tabela inteira. Não há conversão de tipo que dobre os bytes, o cache não depende do operador usado e nenhuma ordenação é imposta pelo EXTRACT.",
        "topic": "BigQuery",
        "domain": "Data Analysis and Presentation",
        "options": [
            [
                "A função aplicada na coluna de partição impede a poda",
                true
            ],
            [
                "EXTRACT converte a coluna para STRING e dobra os bytes",
                false
            ],
            [
                "O BETWEEN ativa o cache de resultados do BigQuery",
                false
            ],
            [
                "EXTRACT força uma ordenação da tabela antes do filtro",
                false
            ]
        ]
    },
    {
        "statement": "Um desenvolvedor da Aurora Modas rodou uma consulta de diagnóstico numa tabela grande selecionando três colunas e acrescentando LIMIT 10, esperando pagar pouco pela execução. A fatura veio como se a tabela inteira tivesse sido lida. Por que o LIMIT não reduziu os bytes processados?",
        "explanation": "No modelo on demand a cobrança vem dos bytes das colunas varridas nas partições selecionadas, e o corte de linhas do LIMIT acontece depois dessa varredura. Clustering, ORDER BY e o modelo de preço não mudam esse comportamento: o LIMIT nunca reduz os bytes processados de uma consulta.",
        "topic": "BigQuery",
        "domain": "Data Analysis and Presentation",
        "options": [
            [
                "A varredura das colunas acontece antes do corte de linhas",
                true
            ],
            [
                "O BigQuery ignora o LIMIT quando a tabela não é clusterizada",
                false
            ],
            [
                "O LIMIT só reduz bytes quando acompanha ORDER BY de data",
                false
            ],
            [
                "O modelo on demand não aplica o limite de linhas em consultas",
                false
            ]
        ]
    },
    {
        "statement": "O analista da Seguradora Íris prepara uma consulta mensal ad hoc sobre uma tabela de sinistros com bilhões de linhas, no modelo on demand, e quer se proteger de surpresas na fatura sem abandonar a consulta. Quais DUAS ferramentas do BigQuery ajudam nesse controle? (Selecione DUAS opções.)",
        "explanation": "O dry run devolve a estimativa de bytes sem executar nem cobrar, ideal para conferir a consulta antes de rodar, e o maximum_bytes_billed faz a consulta falhar caso ultrapasse o teto declarado. LIMIT não reduz a varredura, a reserva de slots é capacidade de processamento com preço próprio e o cache só atende repetições idênticas de tabela não alterada, sem garantia de gratuidade.",
        "topic": "BigQuery",
        "domain": "Data Analysis and Presentation",
        "options": [
            [
                "Dry run para estimar os bytes processados sem executar",
                true
            ],
            [
                "maximum_bytes_billed para falhar a consulta acima do teto",
                true
            ],
            [
                "LIMIT 1000 para reduzir proporcionalmente a varredura",
                false
            ],
            [
                "Reserva de slots para tornar as consultas do projeto gratuitas",
                false
            ],
            [
                "Cache de resultados para garantir toda execução sem custo",
                false
            ]
        ]
    },
    {
        "statement": "O time de dados da clínica VidaMais vai explorar tabelas com dados sensíveis de pacientes em notebooks. A segurança exige que a execução aconteça dentro do projeto da organização, com acesso controlado pelo IAM e trilha de auditoria. Onde criar esses notebooks?",
        "explanation": "O Colab Enterprise mantém notebooks e runtimes dentro do projeto da organização, com acesso controlado pelo IAM e sujeito à auditoria da conta. O Colab padrão, mesmo autenticado com a conta corporativa, continua sendo o serviço de consumo fora do projeto, a VM com Jupyter devolve operação manual e o Looker Studio não executa células de Python.",
        "topic": "Colab Enterprise",
        "domain": "Data Analysis and Presentation",
        "options": [
            [
                "No Colab Enterprise, com runtimes no projeto da organização",
                true
            ],
            [
                "No Colab padrão, autenticado com a conta corporativa",
                false
            ],
            [
                "Numa VM do Compute Engine com Jupyter instalado na mão",
                false
            ],
            [
                "No Looker Studio, com célula de Python embutida no relatório",
                false
            ]
        ]
    },
    {
        "statement": "A Ágora Educação vai padronizar a análise de engajamento em notebooks e o comitê de segurança pediu as características corporativas que diferenciam o Colab Enterprise do Colab padrão. Quais DUAS características são do Colab Enterprise? (Selecione DUAS opções.)",
        "explanation": "O Colab Enterprise associa os runtimes de execução ao projeto da organização e o acesso aos dados passa pelo IAM configurado na conta. Compartilhamento restrito ao Drive pessoal, dispensa de permissões para consultar o BigQuery e execução fora da conta corporativa descrevem o serviço de consumo ou não existem na oferta gerenciada.",
        "topic": "Colab Enterprise",
        "domain": "Data Analysis and Presentation",
        "options": [
            [
                "Os runtimes de execução ficam associados ao projeto",
                true
            ],
            [
                "O acesso aos dados passa pelo IAM da organização",
                true
            ],
            [
                "O compartilhamento usa apenas o Drive pessoal do autor",
                false
            ],
            [
                "A consulta ao BigQuery dispensa permissões configuradas",
                false
            ],
            [
                "A execução acontece sempre fora da conta corporativa",
                false
            ]
        ]
    },
    {
        "statement": "O time da TelOnda já tem notebooks em pandas que leem uma tabela de telemetria do BigQuery que cresceu para 2 TB e passou a estourar a memória do runtime. A política da empresa proíbe baixar os dados do warehouse. Qual mudança mantém o código estilo pandas e processa tudo dentro do BigQuery?",
        "explanation": "A biblioteca bigframes, o BigQuery DataFrames, expõe uma API estilo pandas em que cada operação vira SQL e roda dentro do BigQuery, sem baixar o dado, resolvendo a memória e a política de uma vez. Exportar Parquet para ler em blocos, aumentar a memória mantendo o download e reescrever como job do Dataflow violam a política, o orçamento ou o prazo do time.",
        "topic": "bigframes",
        "domain": "Data Analysis and Presentation",
        "options": [
            [
                "Adotar a biblioteca bigframes no lugar do pandas local",
                true
            ],
            [
                "Exportar a tabela para Parquet e ler em blocos no runtime",
                false
            ],
            [
                "Aumentar a memória do runtime e manter o download completo",
                false
            ],
            [
                "Reescrever a análise como job do Dataflow em lote",
                false
            ]
        ]
    },
    {
        "statement": "A ONG Rios Vivos montou um painel no Looker Studio com as doações mensais que vêm do BigQuery. A diretoria pediu para cruzar, no mesmo gráfico, as metas trimestrais que o time mantém numa planilha do Google Sheets. Qual recurso do Looker Studio resolve?",
        "explanation": "O blended data combina no próprio relatório duas fontes já conectadas, com a junção configurada na tela, e o gráfico lê o resultado como se fosse uma fonte única. A consulta customizada roda sobre uma única fonte, não existe conector que una Sheets e BigQuery e duplicar o relatório troca a origem em vez de cruzar as duas.",
        "topic": "Looker Studio",
        "domain": "Data Analysis and Presentation",
        "options": [
            [
                "Blended data combinando as duas fontes conectadas",
                true
            ],
            [
                "Consulta customizada que emenda o SELECT das duas fontes",
                false
            ],
            [
                "Conector de parceiro que une Sheets e BigQuery no relatório",
                false
            ],
            [
                "Duplicar o relatório com a fonte trocada por Sheets",
                false
            ]
        ]
    },
    {
        "statement": "O painel de vendas do Mercado da Serra é aberto toda segunda por gerentes que analisam períodos diferentes a cada semana. O analista não quer editar o relatório a cada pedido. Qual recurso do Looker Studio permite ao leitor mudar o período sem editar o relatório?",
        "explanation": "O controle de filtro de data é o elemento do relatório que o próprio leitor manipula, aplicando o período escolhido aos gráficos da página sem nenhuma edição. Duplicar páginas para cada período, publicar uma cópia por gerente ou editar a fonte a cada mudança multiplicam a manutenção e não dão autonomia a quem lê.",
        "topic": "Looker Studio",
        "domain": "Data Analysis and Presentation",
        "options": [
            [
                "Um controle de filtro de data adicionado ao relatório",
                true
            ],
            [
                "Duplicar a página do relatório para cada período pedido",
                false
            ],
            [
                "Publicar uma cópia do relatório para cada gerente",
                false
            ],
            [
                "Editar a fonte de dados sempre que o período mudar",
                false
            ]
        ]
    },
    {
        "statement": "O painel do FinBank no Looker Studio lê uma tabela grande do BigQuery e a fatura de consultas subiu junto com o número de visualizações. Quais DUAS práticas reduzem os bytes processados pelos relatórios sobre essa tabela? (Selecione DUAS opções.)",
        "explanation": "A consulta customizada que agrega na origem devolve ao relatório só o resultado, reduzindo os bytes por visualização, e o filtro de data padrão restringe as partições lidas a cada interação do leitor. Exportar CSV congela o dado fora do warehouse, duplicar relatórios multiplica as consultas e trocar de conector não muda a cobrança por bytes da tabela.",
        "topic": "Looker Studio",
        "domain": "Data Analysis and Presentation",
        "options": [
            [
                "Usar uma consulta customizada que agrega na origem",
                true
            ],
            [
                "Aplicar filtro de data padrão na fonte e nos relatórios",
                true
            ],
            [
                "Exportar os dados para um CSV e reconectar o painel",
                false
            ],
            [
                "Duplicar o relatório para dividir as consultas entre cópias",
                false
            ],
            [
                "Trocar o conector nativo por um conector de parceiro",
                false
            ]
        ]
    },
    {
        "statement": "No FinBank, o cálculo do indicador de inadimplência é auditado pelo compliance e muda de regra a cada resolução do regulador. A plataforma precisa guardar o histórico do cálculo revisado como código e servir o mesmo número para todos os times. Qual ferramenta atende a esses requisitos?",
        "explanation": "O Looker define a métrica em LookML versionado no repositório: a regra muda em um único lugar, o histórico fica auditável como código e todos os times leem a mesma measure. No Looker Studio cada relatório carrega a própria fórmula, views por time no BigQuery multiplicam definições e a planilha do controller não é plataforma de BI.",
        "topic": "Looker",
        "domain": "Data Analysis and Presentation",
        "options": [
            [
                "Looker, com a métrica definida em LookML versionado",
                true
            ],
            [
                "Looker Studio, com a fórmula salva em cada relatório",
                false
            ],
            [
                "BigQuery, com uma view materializada por time de negócio",
                false
            ],
            [
                "Sheets, com a planilha do controller compartilhada",
                false
            ]
        ]
    },
    {
        "statement": "No Looker da Maestro Streaming, a analista de negócio abre o Explore, arrasta dimensões e medidas e o resultado aparece sem que ela escreva uma linha de SQL. O que acontece nos bastidores quando a análise é executada?",
        "explanation": "O Looker gera a consulta SQL a partir do modelo LookML quando a analista arrasta os campos no Explore; o dado permanece no warehouse e ninguém escreve SQL na mão. Não existe motor próprio de colunas, execução de Python no navegador nem cópia dos dados para um índice interno no momento da análise.",
        "topic": "Looker",
        "domain": "Data Analysis and Presentation",
        "options": [
            [
                "O Looker gera a consulta SQL a partir do modelo LookML",
                true
            ],
            [
                "O Looker consulta as tabelas com um motor próprio de colunas",
                false
            ],
            [
                "O Explore executa Python sobre os dados no navegador",
                false
            ],
            [
                "O Looker copia os dados para um índice interno no momento",
                false
            ]
        ]
    },
    {
        "statement": "No modelo LookML da Maestro Streaming, o time quer o número de ouvintes distintos por playlist disponível nos painéis do Explore. A view já declara playlist_id e ouvinte_id como dimensions. Como declarar essa métrica no modelo?",
        "explanation": "A measure com type: count_distinct conta os valores distintos de ouvinte_id dentro de cada playlist, e a definição fica disponível para qualquer painel que use o modelo. Dimension não agrega, parameter é entrada de valor do usuário e a measure com type: count contaria linhas, e não ouvintes distintos.",
        "topic": "LookML",
        "domain": "Data Analysis and Presentation",
        "options": [
            [
                "Uma measure count_distinct sobre a dimension ouvinte_id",
                true
            ],
            [
                "Uma dimension de número com a contagem calculada no SQL da view",
                false
            ],
            [
                "Um parameter que recebe o total digitado pelo usuário",
                false
            ],
            [
                "Uma measure com type: count sobre a dimension playlist_id",
                false
            ]
        ]
    },
    {
        "statement": "A nova analista de BI do Mercado da Serra está aprendendo LookML e pediu um resumo dos elementos do modelo antes de mexer no repositório. Quais DUAS afirmações sobre LookML estão corretas? (Selecione DUAS opções.)",
        "explanation": "Dimension é o campo descritivo do modelo, usado para agrupar e filtrar no Explore, e measure é a agregação declarada com type como sum, count ou count_distinct. Measure não é um campo de texto descritivo, parameter não exige derived table para aceitar valores e dimension não calcula totais.",
        "topic": "LookML",
        "domain": "Data Analysis and Presentation",
        "options": [
            [
                "Dimension é o campo descritivo usado para agrupar e filtrar",
                true
            ],
            [
                "Measure declara a agregação com type como sum ou count",
                true
            ],
            [
                "Measure é o campo de texto que descreve cada linha da tabela",
                false
            ],
            [
                "Parameter exige uma derived table para aceitar valores",
                false
            ],
            [
                "Dimension calcula totais quando aparece no Explore",
                false
            ]
        ]
    },
    {
        "statement": "A distribuidora CampoAlto quer prever, em reais, a receita de cada loja no próximo dia útil, a partir do histórico de vendas, promoções e clima já modelado no BigQuery. O time escreve SQL todos os dias e não quer exportar dado. Qual model_type do CREATE MODEL treina esse modelo no BigQuery ML?",
        "explanation": "Prever um valor numérico como a receita do dia é um problema de regressão, e o linear_reg treina esse modelo com SQL sobre o dado que já vive no warehouse. O logistic_reg serve para alvo categórico, o kmeans agrupa sem variável alvo e AUTO_SPLIT é método de divisão entre treino e avaliação, não um modelo.",
        "topic": "BigQuery ML",
        "domain": "Data Analysis and Presentation",
        "options": [
            [
                "linear_reg, pois o alvo previsto é um valor numérico",
                true
            ],
            [
                "logistic_reg, pois o alvo previsto é uma classe de loja",
                false
            ],
            [
                "kmeans, pois a previsão agrupa lojas parecidas",
                false
            ],
            [
                "AUTO_SPLIT, pois separa os dados de treino e avaliação",
                false
            ]
        ]
    },
    {
        "statement": "A TelOnda quer agrupar 12 mil torres de telecom em perfis de uso de rede para direcionar planos de manutenção. A tabela não tem nenhuma coluna que sirva de resposta, só métricas de tráfego e falhas. Como configurar o CREATE MODEL no BigQuery ML?",
        "explanation": "Sem coluna alvo o problema é não supervisionado: o kmeans agrupa linhas parecidas e num_clusters define quantos grupos, sem input_label_cols porque não existe resposta certa a aprender. Apontar input_label_cols no kmeans não se aplica, e logistic_reg e linear_reg exigem uma variável alvo rotulada.",
        "topic": "BigQuery ML",
        "domain": "Data Analysis and Presentation",
        "options": [
            [
                "model_type kmeans com num_clusters, sem input_label_cols",
                true
            ],
            [
                "model_type kmeans com input_label_cols apontando o perfil",
                false
            ],
            [
                "model_type logistic_reg com num_clusters = 4",
                false
            ],
            [
                "model_type linear_reg treinando nas colunas de uso",
                false
            ]
        ]
    },
    {
        "statement": "No FinBank, o CREATE MODEL do modelo antifraude seleciona nove colunas da tabela de transações, incluindo a coluna fraudulento. No primeiro treino, as nove colunas entraram como features e o modelo não tinha o que prever. Qual option do CREATE MODEL indica a coluna alvo?",
        "explanation": "input_label_cols aponta a coluna que o modelo deve aprender a prever; as demais colunas do SELECT entram como features do treino. data_split_col participa da divisão entre treino e avaliação, model_registry_id apenas nomeia o modelo no registro e num_clusters é opção do kmeans.",
        "topic": "BigQuery ML",
        "domain": "Data Analysis and Presentation",
        "options": [
            [
                "input_label_cols apontando a coluna fraudulento",
                true
            ],
            [
                "data_split_col apontando a coluna fraudulento",
                false
            ],
            [
                "model_registry_id com o nome do modelo antifraude",
                false
            ],
            [
                "num_clusters definindo as classes de fraude",
                false
            ]
        ]
    },
    {
        "statement": "A Maestro Streaming treina um modelo para prever ouvintes do próximo mês a partir do histórico mensal. O time não pode avaliar o modelo com dados do futuro nem misturar períodos qualquer entre treino e avaliação. Qual data_split_method separa a avaliação na ordem do tempo?",
        "explanation": "O SEQ divide os dados sequencialmente pela coluna indicada em data_split_col, treinando com o passado e avaliando no trecho final, a fronteira temporal que a série exige. O RANDOM sorteia linhas e mistura períodos nas duas fatias, a divisão automática não garante a fronteira temporal e o NO_SPLIT não separa fatia nenhuma no próprio treino.",
        "topic": "BigQuery ML",
        "domain": "Data Analysis and Presentation",
        "options": [
            [
                "SEQ, com data_split_col apontando a coluna de data",
                true
            ],
            [
                "RANDOM, sorteando a fatia de avaliação no treino",
                false
            ],
            [
                "AUTO_SPLIT, na divisão automática padrão do treino",
                false
            ],
            [
                "NO_SPLIT, sem separar fatia nenhuma no próprio treino",
                false
            ]
        ]
    },
    {
        "statement": "A Seguradora Íris retreina mensalmente o modelo de propensão e precisa classificar a base inteira de apólices todo dia primeiro, gravando o resultado em tabela para os painéis. O time quer isso sem servidor e sem endpoint para manter. Como executar essa inferência?",
        "explanation": "O ML.PREDICT é SQL: a scheduled query roda a inferência em lote sobre a base e o CREATE TABLE grava o resultado em tabela para os painéis, sem servidor nenhum. Endpoint online serve previsão em milissegundos para aplicação, exportar o modelo adiciona operação manual e reexecutar o CREATE MODEL seria retreinar, e não inferir.",
        "topic": "BigQuery ML",
        "domain": "Data Analysis and Presentation",
        "options": [
            [
                "Scheduled query com SELECT em ML.PREDICT e CREATE TABLE",
                true
            ],
            [
                "Endpoint online do modelo chamado por uma Cloud Function",
                false
            ],
            [
                "Exportar o modelo e servir as previsões num serviço próprio",
                false
            ],
            [
                "Reexecutar o CREATE MODEL sobre a base de apólices",
                false
            ]
        ]
    },
    {
        "statement": "O cientista de dados da Aurora Modas quer controlar, dentro do próprio CREATE MODEL, como o treino separa os dados de avaliação e qual fração reservar para ela. Quais DUAS options fazem esse controle? (Selecione DUAS opções.)",
        "explanation": "data_split_method define o método de divisão entre treino e avaliação, como AUTO_SPLIT, RANDOM ou SEQ, e data_split_eval_fraction ajusta o tamanho da fatia de avaliação. input_label_cols marca a coluna alvo, num_clusters é do kmeans e model_registry_id apenas nomeia o registro do modelo.",
        "topic": "BigQuery ML",
        "domain": "Data Analysis and Presentation",
        "options": [
            [
                "data_split_method, que define o método de divisão",
                true
            ],
            [
                "data_split_eval_fraction, que ajusta a fração de avaliação",
                true
            ],
            [
                "input_label_cols, que marca a coluna alvo do modelo",
                false
            ],
            [
                "num_clusters, que divide os dados entre os grupos do treino",
                false
            ],
            [
                "model_registry_id, que separa o treino do registro do modelo",
                false
            ]
        ]
    },
    {
        "statement": "O time do FinBank revisou o fluxo de BigQuery ML do modelo antifraude antes da entrega para o comitê. Quais TRÊS afirmações sobre esse fluxo estão corretas? (Selecione TRÊS opções.)",
        "explanation": "O ML.EVALUATE devolve as métricas na fatia que o próprio treino reservou para avaliação, o ML.PREDICT devolve as linhas da tabela nova acrescidas das colunas com prefixo predicted_ e a cláusula TRANSFORM grava o pré-processamento, que é reaplicado na inferência. O ML.PREDICT nunca retreina o modelo e o data_split_method não grava tabela física nenhuma no dataset.",
        "topic": "BigQuery ML",
        "domain": "Data Analysis and Presentation",
        "options": [
            [
                "ML.EVALUATE devolve as métricas na fatia separada no treino",
                true
            ],
            [
                "ML.PREDICT devolve as linhas com colunas predicted_ novas",
                true
            ],
            [
                "TRANSFORM grava o pré-processamento reaplicado na inferência",
                true
            ],
            [
                "ML.PREDICT retreina o modelo com a tabela nova recebida",
                false
            ],
            [
                "data_split_method grava a fatia de avaliação em tabela física",
                false
            ]
        ]
    },
    {
        "statement": "A rede de postos Rio Verde quer detectar prateleiras desorganizadas nas fotos enviadas pelas câmeras das lojas. O time de operação não escreve código e as imagens rotuladas já estão num bucket do Cloud Storage. Qual caminho treina esse modelo?",
        "explanation": "O AutoML de imagem treina pela interface, hoje no console da Gemini Enterprise Agent Platform, cobrindo imagens rotuladas sem nenhuma linha de código. O BigQuery ML treina dado tabular com SQL, o Model Registry versiona artefatos de modelo prontos e o ML.GENERATE_TEXT gera texto a partir de prompt.",
        "topic": "AutoML",
        "domain": "Data Analysis and Presentation",
        "options": [
            [
                "AutoML de imagem, o treino sem código pela interface",
                true
            ],
            [
                "BigQuery ML com um model_type de classificação de imagem",
                false
            ],
            [
                "Model Registry importando o bucket de fotos rotuladas",
                false
            ],
            [
                "ML.GENERATE_TEXT com um prompt descrevendo cada foto",
                false
            ]
        ]
    },
    {
        "statement": "A Aurora Modas treina seus modelos no BigQuery ML e o comitê de dados quer acompanhar versões e promover para produção sem passo manual de exportação. Como registrar o modelo no Agent Platform Model Registry no momento do treino?",
        "explanation": "A option model_registry = 'vertex_ai' faz o próprio treino registrar o modelo no Agent Platform Model Registry, e a model_registry_id define o nome dele lá dentro; o id sozinho não ativa o registro. model_version não existe como option e REMOTE WITH CONNECTION é a sintaxe dos modelos remotos de LLM.",
        "topic": "Agent Platform Model Registry",
        "domain": "Data Analysis and Presentation",
        "options": [
            [
                "OPTIONS com model_registry = 'vertex_ai' no treino",
                true
            ],
            [
                "OPTIONS com model_registry_id sozinho no treino",
                false
            ],
            [
                "OPTIONS com model_version = 'auto' no CREATE MODEL",
                false
            ],
            [
                "REMOTE WITH CONNECTION apontando o Agent Platform",
                false
            ]
        ]
    },
    {
        "statement": "A Maestro Streaming vai resumir as críticas dos álbuns direto no BigQuery usando um modelo Gemini como modelo remoto. Quais DUAS afirmações descrevem corretamente esse desenho? (Selecione DUAS opções.)",
        "explanation": "A connection é o objeto que autentica o BigQuery junto ao serviço do Gemini, com conta de serviço própria e a permissão concedida a ela, e o CREATE MODEL REMOTE WITH CONNECTION registra a referência ao modelo, sem nenhum treino. Quem gera o texto é ML.GENERATE_TEXT e o ENDPOINT das OPTIONS aponta o modelo usado, não um bucket de dados.",
        "topic": "BigQuery ML",
        "domain": "Data Analysis and Presentation",
        "options": [
            [
                "A connection autentica com uma conta de serviço própria",
                true
            ],
            [
                "REMOTE WITH CONNECTION cria a referência, sem treino",
                true
            ],
            [
                "O CREATE MODEL treina o Gemini com o texto das críticas",
                false
            ],
            [
                "ML.PREDICT é a função que gera o texto na tabela",
                false
            ],
            [
                "O ENDPOINT da OPTIONS define o bucket dos dados de treino",
                false
            ]
        ]
    },
    {
        "statement": "O marketing da Aurora Modas quer que as respostas do modelo generativo sigam o tom da marca nas análises de comentários de clientes. O time propôs retreinar o modelo remoto do BigQuery com os manuais de marca. Qual afirmação está correta sobre esse pedido?",
        "explanation": "O modelo remoto é uma referência a um modelo Gemini hospedado fora: ele não treina com o dado da empresa. O tom da marca entra pelas instruções e exemplos escritos no prompt de cada chamada. CREATE OR REPLACE MODEL com os manuais não existe nesse desenho, o Model Registry versiona artefatos de ML e exportar para fine tuning foge do cenário com SQL.",
        "topic": "Gemini",
        "domain": "Data Analysis and Presentation",
        "options": [
            [
                "O modelo remoto não treina; o ajuste vem do prompt",
                true
            ],
            [
                "Retreinar com CREATE OR REPLACE MODEL sobre os manuais",
                false
            ],
            [
                "Registrar o manual no Model Registry para o modelo ler",
                false
            ],
            [
                "Exportar o modelo e fazer fine tuning dentro do BigQuery",
                false
            ]
        ]
    },
    {
        "statement": "A AgroPreciso opera um job Dataflow em streaming que consome eventos de sensores de um tópico do Pub/Sub e grava no BigQuery. Os painéis começaram a atrasar e o time precisa identificar qual passo do pipeline acumula registros e o quanto o job está atrasado em relação aos eventos que chegam. Onde o time encontra essas duas informações juntas sem escrever consultas?",
        "explanation": "O Dataflow job UI mostra o grafo do pipeline com as métricas de entrada e saída de cada passo, onde o acúmulo de registros revela o gargalo, e o system lag mede o atraso do job em streaming em relação aos eventos que chegam. O Logs Explorer mostra o texto dos erros, mas não a métrica por passo nem o atraso consolidado. O dashboard de CPU no Monitoring observa recurso, não o fluxo do dado, e o Cloud Trace rastreia requisições, que não é o modelo de um pipeline Beam.",
        "topic": "Dataflow",
        "domain": "Data Pipeline Orchestration",
        "options": [
            [
                "No Dataflow job UI, no grafo com as métricas de cada passo e no system lag",
                true
            ],
            [
                "No Logs Explorer, filtrando os registros dos workers por severity ERROR e lendo os stack traces",
                false
            ],
            [
                "No Cloud Monitoring, criando um dashboard com o uso de CPU dos workers do job",
                false
            ],
            [
                "No Cloud Trace, analisando as spans de latência das requisições feitas pelo job",
                false
            ]
        ]
    },
    {
        "statement": "A Eduliga registra cada clique dos alunos na plataforma de estudos e quer agrupar em uma mesma janela os eventos de uma sessão de estudo, que termina após 30 minutos sem atividade. As sessões não têm horário fixo de início e podem durar de minutos a horas. Qual tipo de janela o time deve usar no pipeline Dataflow?",
        "explanation": "A janela de sessão é a única que abre com a atividade do usuário e fecha após um período de silêncio configurado, casando com sessões de duração variável e sem horário fixo. A janela fixa corta o tempo em fatias iguais e quebraria uma sessão longa em vários blocos. A janela deslizante serve para métricas móveis com sobreposição entre fatias, e a janela global acumula tudo sem fechar nunca em uma fonte sem fim.",
        "topic": "Dataflow",
        "domain": "Data Pipeline Orchestration",
        "options": [
            [
                "Janela de sessão, que abre com a atividade e fecha após a inatividade configurada",
                true
            ],
            [
                "Janela fixa de 30 minutos, que fatia o dia em blocos iguais e independentes",
                false
            ],
            [
                "Janela deslizante de 30 minutos, que produz resultados sobrepostos a cada novo evento",
                false
            ],
            [
                "Janela global, que acumula todos os eventos da sessão em uma única janela contínua",
                false
            ]
        ]
    },
    {
        "statement": "No pipeline de streaming da fintech PagCertto, o faturamento por hora é consolidado em uma janela fixa de 60 minutos. O time comercial precisa ver um valor parcial atualizado a cada minuto, antes do fechamento da janela, sem trocar o agrupamento por hora. Qual recurso do Beam controla quando o resultado agrupado é emitido?",
        "explanation": "O trigger define quando o resultado agrupado de uma janela é emitido, e um trigger customizado pode publicar resultados parciais a cada minuto mantendo a janela fixa de 60 minutos. A watermark mede o progresso do pipeline sobre os dados recebidos e não decide emissão de parciais. Trocar por janela deslizante mudaria o agrupamento, e o job batch recalcularia depois de gravado, sem atualização em fluxo.",
        "topic": "Dataflow",
        "domain": "Data Pipeline Orchestration",
        "options": [
            [
                "Um trigger customizado, que emite resultados parciais no intervalo desejado",
                true
            ],
            [
                "A watermark, que avança e marca o progresso do pipeline sobre os dados já recebidos",
                false
            ],
            [
                "Uma janela deslizante de 1 minuto, que substituiria o agrupamento por hora",
                false
            ],
            [
                "Um job batch agendado a cada minuto, que recalcula o total a partir da tabela final",
                false
            ]
        ]
    },
    {
        "statement": "A MetroLeste consome eventos de telemetria dos trens em um tópico do Pub/Sub e precisa gravá-los em uma tabela do BigQuery após fazer parse do JSON, deduplicar eventos repetidos e enriquecer cada registro com a linha do trem. Qual caminho atende mantendo o pipeline gerenciado?",
        "explanation": "Transformação em fluxo, com parse, deduplicação e enriquecimento, é o caso do job Dataflow com Flex Template PubSub_to_BigQuery, que consome a assinatura, trata o dado no caminho e grava na tabela. A assinatura com destino BigQuery grava a mensagem crua sem nenhuma computação intermediária, então não atende. A scheduled query não lê tópicos do Pub/Sub, e o Eventarc chamando uma função por evento não escala como pipeline de telemetria contínua.",
        "topic": "Dataflow",
        "domain": "Data Pipeline Orchestration",
        "options": [
            [
                "Um job Dataflow com o Flex Template PubSub_to_BigQuery, que transforma no caminho e grava na tabela",
                true
            ],
            [
                "Uma assinatura do Pub/Sub com destino BigQuery, que grava as mensagens direto na tabela sem computação intermediária",
                false
            ],
            [
                "Uma scheduled query de minuto em minuto, que lê as mensagens e faz as transformações em SQL",
                false
            ],
            [
                "Um gatilho do Eventarc no tópico, que chama uma função do Cloud Run para gravar cada evento",
                false
            ]
        ]
    },
    {
        "statement": "O time da LogPlus roda um pipeline Dataflow de grande volume em streaming e quer reduzir custo e melhorar o desempenho usando recursos gerenciados do serviço, sem alterar o código Beam. Quais dois recursos o time deve habilitar? (Selecione DUAS opções.)",
        "explanation": "O Dataflow Shuffle e o Streaming Engine movem partes da execução do pipeline para a infraestrutura gerenciada do serviço, reduzindo recurso e custo dos workers sem tocar no código Beam. Desativar o autoscaling fixa capacidade ociosa, o oposto da otimização. Manter um cluster Dataproc trocaria o serviço de execução e exigiria reescrever o pipeline em Spark, e o modo de entrega da assinatura não altera o custo do job.",
        "topic": "Dataflow",
        "domain": "Data Pipeline Orchestration",
        "options": [
            [
                "Dataflow Shuffle, que move o shuffle para a infraestrutura do serviço",
                true
            ],
            [
                "Streaming Engine, que executa as etapas do streaming fora dos workers",
                true
            ],
            [
                "Desativar o autoscaling e fixar um número alto e constante de workers para o job",
                false
            ],
            [
                "Manter um cluster Dataproc dedicado rodando o mesmo pipeline em Spark streaming",
                false
            ],
            [
                "Trocar a entrega push por pull na assinatura para aliviar os workers",
                false
            ]
        ]
    },
    {
        "statement": "A MaxMart processa o fechamento de estoque com jobs PySpark e consultas Hive que já rodam em um cluster Hadoop local. O time quer migrar esse processamento para o Google Cloud com o mínimo de reescrita de código. Qual serviço atende?",
        "explanation": "O Dataproc provisiona clusters gerenciados de Spark e Hadoop, com Hive entre os componentes, e é o caminho de migração para código PySpark e consultas que já existem, rodando com pouca ou nenhuma alteração. O Dataflow exigiria reescrever os jobs no modelo Beam. O Dataform só transforma dado que já está no BigQuery, e o BigQuery ML resolve modelagem dentro do warehouse, não o processamento herdado.",
        "topic": "Dataproc",
        "domain": "Data Pipeline Orchestration",
        "options": [
            [
                "Dataproc, que roda os jobs PySpark e Hive existentes com pouca alteração",
                true
            ],
            [
                "Dataflow, que exigiria reescrever todo o processamento como pipelines Apache Beam",
                false
            ],
            [
                "Dataform, que reescreveria a lógica como SQL versionado dentro do BigQuery",
                false
            ],
            [
                "BigQuery ML, que trocaria o processamento por modelos treinados dentro do warehouse",
                false
            ]
        ]
    },
    {
        "statement": "A rede de farmácias FarmaJá executa toda segunda-feira uma sequência de jobs Spark e Hive com dependência de ordem entre eles. O time quer que o cluster exista apenas durante a execução e seja deletado ao final, sem manter um ambiente de orquestração rodando. Qual recurso atende?",
        "explanation": "O Dataproc Workflow Template define a sequência de jobs com dependência, instancia um cluster gerenciado para a execução e o deleta no fim, exatamente o ciclo pedido. O cluster standard mantido ligado paga ociosidade entre as segundas. O Composer resolve a orquestração mas mantém um ambiente Airflow rodando, e batches serverless orquestrados por script manual recriam a dependência à mão.",
        "topic": "Dataproc",
        "domain": "Data Pipeline Orchestration",
        "options": [
            [
                "Dataproc Workflow Templates, que executam os jobs em ordem e deletam o cluster ao final",
                true
            ],
            [
                "Um cluster Dataproc standard mantido ligado e acionado por cron nos horários de execução",
                false
            ],
            [
                "Um ambiente Cloud Composer com DAG dedicada à sequência semanal de jobs",
                false
            ],
            [
                "Dataproc Serverless com um batch por job, orquestrados por um script na VM",
                false
            ]
        ]
    },
    {
        "statement": "O time de dados da Prumo Engenharia precisa rodar um job PySpark esporádico de análise estrutural e não quer criar, dimensionar nem apagar cluster nenhum. Qual caminho executa esse batch?",
        "explanation": "O Dataproc Serverless executa batches de Spark sob demanda e o serviço provisiona toda a infraestrutura da carga, sem cluster visível para o time. O cluster standard exige criar e encerrar manualmente, o oposto do pedido. O Dataflow não roda código PySpark, exige pipeline em Beam, e o Composer adicionaria um ambiente gerenciado de Airflow para um job solto.",
        "topic": "Dataproc Serverless",
        "domain": "Data Pipeline Orchestration",
        "options": [
            [
                "Dataproc Serverless, com gcloud dataproc batches submit pyspark para o script no lake",
                true
            ],
            [
                "Um cluster Dataproc standard criado para o job e encerrado manualmente pela equipe",
                false
            ],
            [
                "Um job Dataflow com o mesmo código, já que Beam roda Python como Spark",
                false
            ],
            [
                "Um ambiente Cloud Composer com uma DAG que chama o script por um BashOperator agendado",
                false
            ]
        ]
    },
    {
        "statement": "A PixCerta constrói o ELT das transações no BigQuery com o Dataform e quer garantir, em toda execução, que a chave pix_transaction_id seja única e que o campo valor não venha nulo, falhando o pipeline quando a qualidade quebrar. Qual recurso do Dataform atende?",
        "explanation": "As assertions são os testes de qualidade do Dataform: unicidade de chave, valores não nulos e faixas válidas declaradas junto às tabelas em SQLX e executadas com o pipeline. A scheduled query contaria violações depois da carga, sem interromper nada. O Dataflow validaria fora do warehouse com um pipeline extra, e a alerting policy monitora métricas, não a qualidade declarada da transformação.",
        "topic": "Dataform",
        "domain": "Data Pipeline Orchestration",
        "options": [
            [
                "Assertions no SQLX, que rodam em cada execução e falham o pipeline se violadas",
                true
            ],
            [
                "Uma scheduled query que conta violações e grava o resultado numa tabela de auditoria",
                false
            ],
            [
                "Um job Dataflow separado que valida os dados antes da gravação no warehouse",
                false
            ],
            [
                "Uma alerting policy do Cloud Monitoring sobre o volume de linhas da tabela",
                false
            ]
        ]
    },
    {
        "statement": "A Brisa Energia já carrega os dados de geração das usinas para o BigQuery e quer construir as transformações em SQL com revisão em pull request, declarando as dependências entre tabelas para que a ordem de execução seja montada na compilação. Qual serviço atende?",
        "explanation": "O Dataform é o ELT do dado que já está no BigQuery: arquivos SQLX declaram tabelas, views e dependências, a compilação monta a ordem e tudo roda como jobs SQL no warehouse, com o repositório conectado ao Git para revisão em pull request. O Composer orquestraria os serviços, mas a lógica viveria em Python fora do SQL versionado. O Dataflow processa fora do warehouse e as scheduled queries não resolvem dependências entre queries.",
        "topic": "Dataform",
        "domain": "Data Pipeline Orchestration",
        "options": [
            [
                "Dataform, com arquivos SQLX compilados em jobs SQL dentro do BigQuery",
                true
            ],
            [
                "Cloud Composer, com operators do BigQuery encadeados por dependência na DAG",
                false
            ],
            [
                "Dataflow, com pipelines Beam gravando as tabelas por etapa",
                false
            ],
            [
                "Scheduled queries, com uma query por tabela e horários defasados para simular a ordem",
                false
            ]
        ]
    },
    {
        "statement": "Todas as noites a Vitrine Varejo precisa rodar uma cadeia em ordem: um job Dataproc agrega as vendas, uma carga do Dataflow grava no BigQuery e um modelo do BigQuery ML roda ao final, com retentativa automática nas falhas transitórias. Qual serviço orquestra essa cadeia?",
        "explanation": "A cadeia cruza três serviços com ordem e retentativa, o caso do Cloud Composer: uma DAG em Python com operators prontos para Dataproc, Dataflow e BigQuery, com retries configurados nas tarefas. A scheduled query só agenda SQL dentro do BigQuery e não chama outros serviços. O Eventarc reage a eventos de recursos, não orquestra uma agenda noturna, e o Pub/Sub transporta mensagens sem dependência nem retry de tarefa.",
        "topic": "Cloud Composer",
        "domain": "Data Pipeline Orchestration",
        "options": [
            [
                "Cloud Composer, com uma DAG que encadeia os três serviços por operators",
                true
            ],
            [
                "Uma scheduled query que chama os três processamentos em sequência",
                false
            ],
            [
                "Eventarc, com gatilhos que disparam cada etapa ao finalizar a anterior",
                false
            ],
            [
                "Pub/Sub, com um tópico por etapa publicando a conclusão para a etapa seguinte",
                false
            ]
        ]
    },
    {
        "statement": "A Ondas Turismo mantém uma tabela de reservas particionada por data no BigQuery. O time precisa recalcular todos os dias, às 7h, a tabela agregada do dia anterior com um único comando SQL, com o menor esforço operacional e sem infraestrutura. Qual recurso atende?",
        "explanation": "A scheduled query agenda um SQL recorrente dentro do BigQuery sem infraestrutura nenhuma, o menor esforço para um comando único em intervalo fixo. O Composer manteria um ambiente Airflow rodando para um SQL solto, canhão para passarinho. O Dataform adiciona repositório e compilação para uma agregação simples, e o Dataflow processa fora do warehouse, pagando execução sem necessidade.",
        "topic": "BigQuery scheduled queries",
        "domain": "Data Pipeline Orchestration",
        "options": [
            [
                "Uma scheduled query do BigQuery, criada no console com o botão Schedule",
                true
            ],
            [
                "Um ambiente Cloud Composer com uma DAG diária que executa a mesma query de agregação",
                false
            ],
            [
                "Um projeto Dataform com a agregação declarada em SQLX e compilada por agendamento",
                false
            ],
            [
                "Um job Dataflow batch diário que lê a partição e grava a tabela agregada",
                false
            ]
        ]
    },
    {
        "statement": "Na DAG noturna da CerealBR, a tarefa de processamento só pode começar quando o arquivo do dia terminar de chegar ao bucket do parceiro, e o horário de conclusão varia todos os dias. O time não quer agendar horários defasados nem fazer conferência manual. Qual recurso do Airflow atende?",
        "explanation": "O sensor é o operator do Airflow que espera uma condição externa, como um arquivo existir no bucket ou uma partição estar pronta, ideal quando o evento não tem horário fixo. O retry repete tarefas que falharam, não sustenta uma espera ativa. Horários defasados quebram com qualquer atraso do parceiro, e a scheduled query não controla tarefas da DAG.",
        "topic": "Cloud Composer",
        "domain": "Data Pipeline Orchestration",
        "options": [
            [
                "Um sensor, que espera a condição externa, como o arquivo chegar no bucket",
                true
            ],
            [
                "Um retry em default_args, repetindo a tarefa até o arquivo aparecer no bucket",
                false
            ],
            [
                "DAGs separadas com horários defasados estimando o fim do upload do parceiro",
                false
            ],
            [
                "Uma scheduled query que checa a existência da tabela a cada hora antes",
                false
            ]
        ]
    },
    {
        "statement": "As franquias da Malha Sul sobem planilhas de vendas para um bucket do Cloud Storage ao longo do dia. Cada arquivo finalizado precisa disparar imediatamente uma validação e carga no BigQuery, sem cron e sem polling. Qual solução atende?",
        "explanation": "O Eventarc entrega eventos de serviços do Google a um destino, e o evento de objeto finalizado no bucket dispara a função do Cloud Run no instante do upload, sem polling nem cron. A função agendada e o sensor fazem conferência periódica, com atraso e custo de janela vazia. O Dataflow não consome um bucket como fonte contínua de streaming.",
        "topic": "Eventarc",
        "domain": "Data Pipeline Orchestration",
        "options": [
            [
                "Um gatilho do Eventarc no evento de objeto finalizado chamando uma função do Cloud Run",
                true
            ],
            [
                "Uma função do Cloud Run agendada que lista o bucket a cada cinco minutos em busca de novidades",
                false
            ],
            [
                "Um ambiente Composer com um sensor que vigia o bucket durante o dia",
                false
            ],
            [
                "Um job Dataflow em streaming que trata o bucket como fonte contínua",
                false
            ]
        ]
    },
    {
        "statement": "O fluxo de abertura de conta da Conta Simples precisa encadear chamadas: registrar o cliente em uma API, se aprovado provisionar o ambiente, senão registrar a recusa, com decisão condicional e execução serverless, sem manter nenhum ambiente rodando. Qual serviço atende com a menor sobrecarga?",
        "explanation": "O Workflows orquestra chamadas entre serviços com definição em YAML ou JSON, suporta condição e tratamento de erro e é serverless, executando apenas quando chamado. O Composer resolve dependências, mas mantém um ambiente Airflow rodando para um fluxo curto de chamadas. O Eventarc liga um evento a um destino único, sem sequência, e o Pub/Sub transporta mensagens sem lógica de passos.",
        "topic": "Workflows",
        "domain": "Data Pipeline Orchestration",
        "options": [
            [
                "Workflows, com passos em YAML chamando serviços por HTTP e tratando condição",
                true
            ],
            [
                "Cloud Composer, com uma DAG de operators para as chamadas e tratamento de erro",
                false
            ],
            [
                "Eventarc, com um gatilho disparado pelo evento de cada uma das APIs envolvidas",
                false
            ],
            [
                "Pub/Sub, com um tópico por etapa e consumidores que chamam a etapa seguinte",
                false
            ]
        ]
    },
    {
        "statement": "O consumidor da assinatura de pedidos da Quitabo grava cada evento no BigQuery e o time notou linhas duplicadas nas tabelas. Qual é a causa esperada e a prática que o time deve adotar?",
        "explanation": "O Pub/Sub entrega at-least-once: a mensagem pode chegar mais de uma vez até receber ack, e o consumidor precisa tratar a duplicidade, por exemplo deduplicando por id na gravação. Trocar push por pull não muda a semântica de entrega. Reduzir a retenção do tópico ou zerar o acknowledgment deadline não remove duplicatas e pode piorar a entrega.",
        "topic": "Pub/Sub",
        "domain": "Data Pipeline Orchestration",
        "options": [
            [
                "A entrega é at-least-once até o ack, então a escrita precisa ser idempotente",
                true
            ],
            [
                "A entrega push perde acks, então a troca para pull elimina duplicidades por padrão",
                false
            ],
            [
                "O tópico retém mensagens demais, então a retenção deve ser reduzida ao mínimo",
                false
            ],
            [
                "O consumidor está lento, então o acknowledgment deadline deve ser zerado",
                false
            ]
        ]
    },
    {
        "statement": "Depois de uma falha no pipeline da Frete Bom, o time quer abrir no Logs Explorer apenas os registros de erro gerados pelos workers do Dataflow. Qual filtro atende?",
        "explanation": "O filtro combina o tipo de recurso que gerou o registro com a severity, e resource.type=\"dataflow_step\" com severity=ERROR traz exatamente os erros dos workers do pipeline. INFO devolve o fluxo normal, gce_instance olha instâncias de VM que não são os workers do Dataflow, e buscar a palavra erro com DEBUG mistura texto de qualquer nível de registro.",
        "topic": "Cloud Logging",
        "domain": "Data Pipeline Orchestration",
        "options": [
            [
                "resource.type=\"dataflow_step\" com severity=ERROR",
                true
            ],
            [
                "resource.type=\"dataflow_step\" com severity=INFO",
                false
            ],
            [
                "resource.type=\"gce_instance\" com severity=WARNING",
                false
            ],
            [
                "textPayload contendo \"erro\" com severity=DEBUG",
                false
            ]
        ]
    },
    {
        "statement": "O time de SRE da TransBh quer acompanhar, em um único painel com histórico, a evolução do system lag do job Dataflow e do backlog de mensagens da assinatura do Pub/Sub. O que o time deve montar?",
        "explanation": "O Cloud Monitoring reúne métricas de sistema dos serviços, como o system lag do Dataflow e o backlog da assinatura, em dashboards de séries temporais com histórico. O Logs Explorer consulta texto, não número ao longo do tempo. A job UI mostra o estado do job atual sem histórico consolidado de vários serviços, e o Looker Studio analisaria dados de negócio, não métricas nativas de plataforma.",
        "topic": "Cloud Monitoring",
        "domain": "Data Pipeline Orchestration",
        "options": [
            [
                "Um dashboard no Cloud Monitoring com as métricas dos dois serviços",
                true
            ],
            [
                "Uma consulta salva no Logs Explorer com os registros dos dois serviços lado a lado",
                false
            ],
            [
                "O grafo do pipeline na Dataflow job UI, conferido manualmente a cada manhã",
                false
            ],
            [
                "Um painel no Looker Studio conectado às tabelas de log exportadas do projeto",
                false
            ]
        ]
    },
    {
        "statement": "A DAG noturna do Composer na Frigorífico Pampa falhou duas vezes em silêncio e o time só descobre pela manhã, quando o relatório já atrasou. O time quer ser avisado no canal do plantão assim que a falha acontecer. Quais duas ações, juntas, resolvem? (Selecione DUAS opções.)",
        "explanation": "A log-based metric transforma o filtro das entradas ERROR da tarefa em um número com histórico, e a alerting policy dispara o aviso no canal do plantão quando a condição quebra; a ponte entre o log e o alerta precisa das duas peças. A consulta salva e o dashboard dependem de alguém olhando, e nenhum dos dois notifica ninguém. Subir o nível para DEBUG aumenta o volume de registro sem criar aviso algum.",
        "topic": "Cloud Monitoring",
        "domain": "Data Pipeline Orchestration",
        "options": [
            [
                "Criar uma log-based metric que conte as entradas ERROR da tarefa no Cloud Logging",
                true
            ],
            [
                "Criar uma alerting policy no Cloud Monitoring sobre a métrica com notification channel",
                true
            ],
            [
                "Salvar a consulta dos erros no Logs Explorer e abrir manualmente toda manhã antes do café",
                false
            ],
            [
                "Criar um dashboard no Monitoring com o gráfico de erros por hora do job noturno",
                false
            ],
            [
                "Aumentar o nível de log das tarefas para DEBUG e revisar manualmente o volume gerado",
                false
            ]
        ]
    },
    {
        "statement": "Na DAG de cargas da CooperBanco, a publicação só pode rodar depois da carga de origem concluída com sucesso, e chamadas de API instáveis costumam falhar de forma transitória. Quais duas práticas do Composer atendem às duas exigências? (Selecione DUAS opções.)",
        "explanation": "O operador >> define a dependência: a tarefa seguinte só dispara quando a anterior termina com sucesso, e os retries em default_args repetem tarefas em falha transitória antes de marcar a DAG como falha. DAGs independentes com horários defasados quebram com qualquer atraso, o paralelismo publicaria dado incompleto, e encurtar o intervalo de agendamento não dá retry nem ordem.",
        "topic": "Cloud Composer",
        "domain": "Data Pipeline Orchestration",
        "options": [
            [
                "Encadear as tarefas com >> para a seguinte esperar o sucesso da anterior",
                true
            ],
            [
                "Definir retries em default_args para repetir tarefas em falha transitória",
                true
            ],
            [
                "Separar a carga e a publicação em DAGs independentes com horários defasados",
                false
            ],
            [
                "Executar as duas tarefas em paralelo e conciliar as diferenças no final",
                false
            ],
            [
                "Reduzir o intervalo de agendamento da DAG para encurtar a janela de falha",
                false
            ]
        ]
    },
    {
        "statement": "A cientista de dados da Rotta Mobility recebeu o papel roles/bigquery.dataViewer no dataset de telemetria, mas toda query dela falha com a mensagem bigquery.jobs.create permission denied. Qual concessão adicional resolve mantendo o menor privilégio?",
        "explanation": "Rodar query é executar um job, permissão separada da leitura de dados: dataViewer no dataset dá acesso aos dados, mas falta o jobUser para criar o job da query, papel concedido no projeto. DataEditor adiciona escrita de tabelas que a cientista não precisa. O Viewer basic abre leitura em todos os datasets e o bigquery.admin é o oposto do menor privilégio.",
        "topic": "IAM",
        "domain": "Data Management",
        "options": [
            [
                "Conceder roles/bigquery.jobUser no projeto ao grupo da cientista",
                true
            ],
            [
                "Conceder roles/bigquery.dataEditor no dataset, permitindo criar e alterar tabelas",
                false
            ],
            [
                "Conceder o papel basic Viewer no projeto, cobrindo todos os datasets",
                false
            ],
            [
                "Conceder roles/bigquery.admin no projeto diretamente para a conta dela",
                false
            ]
        ]
    },
    {
        "statement": "Na auditoria da Casa Nova Móveis descobriram que analistas com o papel basic Viewer no projeto liam dados de todos os datasets do BigQuery, incluindo folha e contratos. O acesso correto é leitura completa apenas do dataset comercial. Qual mudança aplica o menor privilégio?",
        "explanation": "O Viewer basic é legado e, no nível de projeto, inclui leitura de dados de todos os datasets; o papel predefined bigquery.dataViewer concedido apenas no dataset comercial entrega exatamente o acesso pedido. O metadataViewer não lê dados, só metadados de recursos. Treinar o time não revoga acesso nenhum, e manter o Viewer mantém o vazamento descoberto.",
        "topic": "IAM",
        "domain": "Data Management",
        "options": [
            [
                "Revogar o Viewer e conceder roles/bigquery.dataViewer só no dataset comercial",
                true
            ],
            [
                "Revogar o Viewer do projeto e conceder roles/bigquery.metadataViewer no projeto",
                false
            ],
            [
                "Manter o Viewer do projeto e treinar o time para não consultar os datasets sensíveis",
                false
            ],
            [
                "Conceder roles/bigquery.jobUser no projeto e manter o Viewer como está",
                false
            ]
        ]
    },
    {
        "statement": "O bucket de relatórios da Nutri Scola tem uniform bucket-level access ativado. Um analista aplicou uma ACL pública de leitura em um objeto específico para liberar o download, mas o objeto continua inacessível pela internet. Por quê?",
        "explanation": "O uniform bucket-level access desliga o sistema de ACLs: concessões por objeto não têm efeito algum e o acesso ao bucket inteiro passa a ser decidido pelo IAM. A ACL não demora a propagar, não depende de reescrita nem de versionamento do objeto; qualquer liberação teria que ser uma concessão IAM explícita, ainda avaliada junto com o public access prevention do bucket.",
        "topic": "Cloud Storage",
        "domain": "Data Management",
        "options": [
            [
                "Com uniform ativo a ACL é ignorada e o acesso é decidido pelo IAM do bucket",
                true
            ],
            [
                "A ACL por objeto precisa de até 24 horas para propagar pelos servidores do Storage",
                false
            ],
            [
                "O objeto precisa ser reescrito ou renomeado para que a ACL aplicada passe a valer",
                false
            ],
            [
                "A ACL pública exige também ativar o versionamento do bucket para funcionar",
                false
            ]
        ]
    },
    {
        "statement": "O auditor externo da Trama Têxtil precisa baixar um único laudo armazenado em um bucket do Cloud Storage nas próximas 24 horas e não possui conta Google. Depois desse prazo, o objeto não deve ficar acessível a ninguém de fora. Qual mecanismo atende?",
        "explanation": "A signed URL dá acesso a um objeto específico por um período curto e expira sozinha, sem exigir credencial Google de quem baixa, que é exatamente o pedido do auditor. Conceder objectViewer a allUsers abre o bucket inteiro para a internet, e a cópia em bucket público vaza se esquecida. O Viewer de projeto exige conta Google e dá alcance muito maior que um único objeto.",
        "topic": "Cloud Storage",
        "domain": "Data Management",
        "options": [
            [
                "Gerar uma signed URL com validade de 24 horas e enviar o link ao auditor",
                true
            ],
            [
                "Conceder roles/storage.objectViewer a allUsers no bucket por 24 horas",
                false
            ],
            [
                "Criar uma cópia do laudo num bucket público e apagar após o prazo",
                false
            ],
            [
                "Cadastrar o e-mail do auditor como Viewer do projeto pelo dia da auditoria",
                false
            ]
        ]
    },
    {
        "statement": "A cooperativa CoopDados quer oferecer seu dataset de preços agro para uma consultoria de outra organização de forma recorrente, mantendo a governança e o controle sobre quem acessa, sem exportar arquivos nem copiar o dado para a conta do consumidor. Qual serviço atende?",
        "explanation": "O Analytics Hub é o data exchange do BigQuery: o publicador cria um exchange, publica listings e o assinante de outra organização consulta por um linked dataset, com o dado permanecendo na conta do publicador, que segue governando o acesso. Signed URL resolve acesso pontual a objeto, a exportação copia o dado e tira o controle da cooperativa, e a authorized view é o mecanismo interno de recorte, não o compartilhamento entre organizações.",
        "topic": "Analytics Hub",
        "domain": "Data Management",
        "options": [
            [
                "Analytics Hub, com exchange, listing e linked dataset na conta do assinante",
                true
            ],
            [
                "Signed URLs diárias geradas para cada arquivo Parquet do dataset no bucket",
                false
            ],
            [
                "Exportação agendada das tabelas do dataset para um bucket na conta do parceiro",
                false
            ],
            [
                "Authorized view do dataset compartilhada com o domínio da consultoria",
                false
            ]
        ]
    },
    {
        "statement": "O regulador do setor financeiro exige que o Banco Aurora controle as chaves que protegem os dados em repouso da plataforma, definindo a política de rotação e mantendo trilha de auditoria de cada uso da chave. Qual modelo de criptografia atende?",
        "explanation": "O requisito de controlar, rotacionar e auditar a chave aponta para CMEK: a chave vive em um keyring do Cloud KMS na conta do banco, com rotação configurável, possibilidade de desativação e logs de uso. O GMEK deixa todo o controle com o Google. O CSEK entrega a chave no cabeçalho de cada operação sem armazenamento, modelo extremo sem gestão no KMS, e o TLS cuida do dado em trânsito, não em repouso.",
        "topic": "Cloud KMS",
        "domain": "Data Management",
        "options": [
            [
                "CMEK, com a chave num keyring do Cloud KMS na conta do banco",
                true
            ],
            [
                "GMEK, em que o Google cria, guarda e roda as chaves sem configuração",
                false
            ],
            [
                "CSEK, em que a chave é enviada no cabeçalho de cada operação e não é armazenada",
                false
            ],
            [
                "TLS, que protege o dado apenas durante o transporte entre cliente e serviço",
                false
            ]
        ]
    },
    {
        "statement": "Doze analistas novos do time de marketing da Perfil Cartões precisam consultar o dataset campanhas no BigQuery. A política da empresa exige menor privilégio e proíbe gerenciar acesso pessoa por pessoa. Quais duas práticas atendem? (Selecione DUAS opções.)",
        "explanation": "O menor privilégio desce o escopo até o dataset e a membresia fica por conta do grupo: dataViewer no dataset campanhas concedido ao grupo do time dá o acesso exato, e quem entra ou sai do grupo ganha ou perde o acesso sozinho. O Viewer basic no projeto leria todos os datasets. O dataViewer no nível do projeto repete o excesso de escopo, e a conta de serviço compartilhada perde o rastro de quem acessou.",
        "topic": "IAM",
        "domain": "Data Management",
        "options": [
            [
                "Conceder roles/bigquery.dataViewer no dataset campanhas",
                true
            ],
            [
                "Criar um grupo Google do time e conceder o papel ao grupo",
                true
            ],
            [
                "Conceder o papel basic Viewer no projeto para os analistas",
                false
            ],
            [
                "Conceder roles/bigquery.dataViewer no nível do projeto",
                false
            ],
            [
                "Criar uma conta de serviço compartilhada e entregar a chave ao time",
                false
            ]
        ]
    },
    {
        "statement": "A plataforma da Água Viva tem duas exigências: os arquivos de medição no Cloud Storage devem sobreviver à indisponibilidade de uma região inteira, e o time precisa desfazer um UPDATE errado de ontem nas tabelas do BigQuery. Quais dois mecanismos atendem, um para cada exigência? (Selecione DUAS opções.)",
        "explanation": "Para sobreviver à perda de uma região, a cópia precisa estar em outra região, o caso do bucket dual-region ou multi-region. Para desfazer erro lógico, o time travel devolve o estado da tabela em um ponto anterior, já que qualquer réplica aplicaria o mesmo UPDATE em milissegundos. O point-in-time recovery é mecanismo do Cloud SQL, não do BigQuery, e o CMEK protege com criptografia, não restaura estado.",
        "topic": "HA e DR",
        "domain": "Data Management",
        "options": [
            [
                "Um bucket multi-region ou dual-region para as medições no Storage",
                true
            ],
            [
                "O time travel do BigQuery, restaurando o estado anterior à alteração",
                true
            ],
            [
                "Uma réplica síncrona em outra zona, que desfaz o UPDATE errado no failover",
                false
            ],
            [
                "O point-in-time recovery do Cloud SQL aplicado na tabela do warehouse",
                false
            ],
            [
                "O CMEK com rotação diária da chave, que devolve o estado anterior das tabelas",
                false
            ]
        ]
    },
    {
        "statement": "A conformidade da Previda exige guardar os comprovantes das apólices por 7 anos, com acesso raro e apenas por auditoria, e apagar tudo ao completar o prazo, sem depender de processo manual. Quais duas ações de lifecycle no bucket atendem? (Selecione DUAS opções.)",
        "explanation": "As duas ações declaradas no lifecycle do bucket cobrem o requisito sem processo manual: SetStorageClass desce a classe de armazenamento conforme a idade e corta o custo de dado raramente lido, e Delete com a condição age em dias apaga os objetos na idade exata exigida. Reescrever e copiar por ano são passos manuais que a regra automática elimina, e mover para o BigQuery troca o modelo de armazenamento sem atender a retenção.",
        "topic": "Lifecycle",
        "domain": "Data Management",
        "options": [
            [
                "SetStorageClass para Nearline ou Coldline conforme a idade dos objetos",
                true
            ],
            [
                "Delete com a condição age em dias equivalendo aos 7 anos de retenção",
                true
            ],
            [
                "Reescrever e compactar os objetos manualmente a cada ano para economizar",
                false
            ],
            [
                "Copiar os objetos para um bucket novo a cada ano para organizar",
                false
            ],
            [
                "Mover os comprovantes para tabelas do BigQuery e apagar o bucket",
                false
            ]
        ]
    },
    {
        "statement": "Um analista da Vareja rodou um UPDATE sem WHERE na tabela de preços e, na semana passada, um dataset de staging foi excluído por engano. O time quer mecanismos do BigQuery que permitam recuperar estados anteriores ou manter cópias recuperáveis. Quais três mecanismos atendem? (Selecione TRÊS opções.)",
        "explanation": "O time travel devolve o estado da tabela em uma janela configurável de até 7 dias, os table snapshots congelam versões por períodos mais longos e a exportação para o Cloud Storage mantém uma cópia lógica que sobrevive até à exclusão do dataset: os três são mecanismos de recuperação do BigQuery. A réplica de leitura não desfaz erro lógico, pois receberia o mesmo UPDATE, e o CMEK é criptografia com chave própria, não restauração de estado.",
        "topic": "BigQuery",
        "domain": "Data Management",
        "options": [
            [
                "O time travel, consultando ou restaurando o estado anterior da tabela",
                true
            ],
            [
                "Os table snapshots, que congelam versões por períodos mais longos",
                true
            ],
            [
                "A exportação das tabelas para o Cloud Storage como cópia lógica",
                true
            ],
            [
                "Uma réplica de leitura síncrona em outra região, que também desfaz o erro",
                false
            ],
            [
                "O CMEK com rotação de chave, que devolve o estado anterior das tabelas",
                false
            ]
        ]
    },
    {
        "statement": "A Pousada Maré opera o PostgreSQL de reservas em VMs próprias e precisa espelhar cada mudança para o BigQuery com atraso máximo de 15 minutos. A aplicação não pode ser alterada e o banco transacional não aguenta exports completos periódicos. Como ingerir?",
        "explanation": "O Datastream captura as mudanças pela leitura do log de transações do PostgreSQL, com sobrecarga baixa na origem e entrega contínua ao BigQuery, o que encaixa nos 15 minutos sem tocar na aplicação. Dump periódico varre o banco inteiro a cada ciclo e pesa no transacional. O Data Transfer Service atende fontes SaaS e alguns serviços Google, não bancos autogeridos. Polling por JDBC reconsulta tabelas inteiras, gera carga variável e não captura exclusões de forma confiável.",
        "topic": "Datastream",
        "domain": "Data Preparation and Ingestion",
        "options": [
            [
                "Datastream com CDC lendo o log do PostgreSQL para o BigQuery",
                true
            ],
            [
                "Dump completo do banco a cada 15 minutos carregado como load job",
                false
            ],
            [
                "BigQuery Data Transfer Service apontando para o PostgreSQL próprio",
                false
            ],
            [
                "Job do Dataflow consultando as tabelas por JDBC em intervalos curtos",
                false
            ]
        ]
    },
    {
        "statement": "A Cerrado Mineração vai mover 400 TB de imagens de sondagem do data center para o Cloud Storage e, até o corte final, sincronizar semanalmente os arquivos alterados. O link disponível tem 2 Gbps e a janela de migração é curta. Quais dois mecanismos compõem o plano? (Selecione DUAS opções.)",
        "explanation": "O volume inicial não cabe na janela de um link de 2 Gbps, e o Transfer Appliance resolve exatamente isso com envio físico do equipamento. Para os deltas semanais até o corte, o Storage Transfer Service aceita origens de arquivo locais por meio de agentes, com agenda, verificação e retomada. Datastream é CDC de bancos, não de pastas de arquivos. Reenviar a árvore completa com gcloud storage cp refaz toda a transferência a cada ciclo, e o Database Migration Service migra bancos, não objetos.",
        "topic": "Transfer Appliance",
        "domain": "Data Preparation and Ingestion",
        "options": [
            [
                "Transfer Appliance para o volume inicial de 400 TB",
                true
            ],
            [
                "Storage Transfer Service com agentes para os deltas semanais",
                true
            ],
            [
                "Datastream capturando alterações das pastas de imagens",
                false
            ],
            [
                "gcloud storage cp reenviando a árvore completa do diretório a cada semana",
                false
            ],
            [
                "Database Migration Service para as pastas semanais",
                false
            ]
        ]
    },
    {
        "statement": "O time de growth da Brisa Bebidas precisa dos dados de campanha do Google Ads e do YouTube Analytics disponíveis todo dia no BigQuery, com carga agendada e sem código de integração a manter. Qual serviço atende?",
        "explanation": "O BigQuery Data Transfer Service oferece conectores gerenciados e agendados para as fontes de marketing do Google, carregando os dados sem pipeline próprio. O Datastream replica log de bancos, não contas de anúncio. O Storage Transfer Service copia entre armazenamentos de objetos. O Composer até orquestra, mas exigiria escrever e manter DAGs chamando as APIs de cada plataforma, exatamente o que o cenário descarta.",
        "topic": "BigQuery Data Transfer Service",
        "domain": "Data Preparation and Ingestion",
        "options": [
            [
                "BigQuery Data Transfer Service com conectores nativos",
                true
            ],
            [
                "Datastream com replicação de log sobre as contas de anúncio",
                false
            ],
            [
                "Storage Transfer Service agendado para fontes SaaS",
                false
            ],
            [
                "Cloud Composer com DAGs chamando as APIs de cada plataforma",
                false
            ]
        ]
    },
    {
        "statement": "A Farol Telecom recebe telemetria de torres no Pub/Sub e precisa gravar agregados de 5 minutos no BigQuery, tratando eventos que chegam atrasados e garantindo que retries não dupliquem linhas, sem administrar cluster. Qual serviço executa a transformação?",
        "explanation": "O Dataflow fornece janelamento por tempo de evento com watermarks e tolerância para dados atrasados, e a gravação no BigQuery é idempotente em retries, tudo como serviço gerenciado que escala sozinho. Uma função do Cloud Run teria de manter estado de janelas em memória, o que é frágil e duplica linhas quando reinicia. Cluster Dataproc permanente com Structured Streaming devolve gestão de infraestrutura e custo ocioso. Scheduled query não tem semântica de evento atrasado, só roda SQL em horário marcado.",
        "topic": "Dataflow",
        "domain": "Data Preparation and Ingestion",
        "options": [
            [
                "Dataflow com janelas por tempo de evento e gravação idempotente",
                true
            ],
            [
                "Cloud Run function consumindo o tópico e mantendo janelas em memória",
                false
            ],
            [
                "Dataproc com Structured Streaming em cluster permanente",
                false
            ],
            [
                "Scheduled query que agrega a tabela bruta a cada 5 minutos",
                false
            ]
        ]
    },
    {
        "statement": "A Pampa Alimentos roda 40 jobs PySpark diários de qualidade de dados. O comitê quer manter o código Spark como está, eliminar a gestão de clusters e pagar apenas pelas execuções. Como rodar esses jobs?",
        "explanation": "O Dataproc Serverless executa batches Spark sem cluster sob sua gestão, cobrando por execução e mantendo o código PyScript intacto. Reescrever tudo em Beam no Dataflow contradiz a exigência de não mexer no código e custa meses de retrabalho. Um cluster standby dedicado mantém a gestão e o custo ocioso que o comitê quer eliminar. Cloud Run jobs exigiria reescrever a lógica fora do Spark.",
        "topic": "Dataproc Serverless",
        "domain": "Data Preparation and Ingestion",
        "options": [
            [
                "Dataproc Serverless rodando os batches sem cluster sob sua gestão",
                true
            ],
            [
                "Dataflow reescrevendo os 40 jobs em pipelines Beam",
                false
            ],
            [
                "Cluster Dataproc standby dedicado e ocioso para os jobs de qualidade",
                false
            ],
            [
                "Cloud Run jobs reescrevendo a lógica em SQL e Python",
                false
            ]
        ]
    },
    {
        "statement": "A Zênite Educação monta todo o fluxo de transformação em SQL dentro do BigQuery, com dependências entre tabelas, versionamento no Git e agendamento, sem infraestrutura própria. Qual ferramenta entrega esse fluxo?",
        "explanation": "O Dataform é nativo do warehouse: define as transformações em SQL com dependências, versiona no Git e agenda a execução, sem computação fora do BigQuery. Dataflow e Dataproc são motores de código externos ao warehouse, exigindo Beam ou Spark para o que já é SQL. O Cloud Data Fusion monta pipelines visuais com compute próprio, muito mais infraestrutura do que o cenário pede.",
        "topic": "Dataform",
        "domain": "Data Preparation and Ingestion",
        "options": [
            [
                "Dataform com SQL versionado no Git e workflows agendados",
                true
            ],
            [
                "Dataflow com templates Beam para cada etapa de SQL",
                false
            ],
            [
                "Dataproc efêmero rodando Spark SQL a cada execução",
                false
            ],
            [
                "Cloud Data Fusion com pipelines visuais e compute próprio",
                false
            ]
        ]
    },
    {
        "statement": "A Vale Fértil mantém histórico de colheitas em CSV num bucket e consulta por tabelas externas do BigQuery apenas em análises esporádicas. As queries sempre filtram por período e usam um subconjunto das colunas, e a fatura de bytes processados cresce. Como reduzir o custo sem duplicar armazenamento?",
        "explanation": "Parquet é colunar e permite criar a tabela externa particionada, de modo que o filtro de período elimina arquivos e a leitura de poucas colunas varre só os blocos necessários, sem cópia dos dados. Carregar tudo em tabela nativa duplicaria o armazenamento para um consumo esporádico. gzip comprime, mas o formato continua orientado a linha e a query segue varrendo registros inteiros. JSON delimitado por linha tem o mesmo problema de orientação a linha.",
        "topic": "Parquet",
        "domain": "Data Preparation and Ingestion",
        "options": [
            [
                "Converter para Parquet particionado e ler por tabela externa",
                true
            ],
            [
                "Carregar tudo em tabela nativa do BigQuery a cada novo mês",
                false
            ],
            [
                "Compactar os CSV com gzip e manter o formato atual",
                false
            ],
            [
                "Trocar o formato para JSON delimitado por linha com os mesmos campos",
                false
            ]
        ]
    },
    {
        "statement": "A Kaya Viagens migra o MySQL do portal, que roda em VMs próprias, para o Cloud SQL com o menor downtime possível na virada, usando replicação gerenciada até o corte. Qual serviço usar?",
        "explanation": "O Database Migration Service faz migração homogênea MySQL para Cloud SQL com replicação contínua desde a carga inicial, e a promoção na virada leva segundos de indisponibilidade. mysqldump trava uma janela longa de exportação e importação. O Datastream entrega CDC para destinos analíticos como BigQuery, não promove instâncias no Cloud SQL. O Transfer Appliance migra volume de arquivos por via física, não bancos em uso.",
        "topic": "Database Migration Service",
        "domain": "Data Preparation and Ingestion",
        "options": [
            [
                "Database Migration Service com replicação e corte planejado",
                true
            ],
            [
                "Export com mysqldump e import durante a janela de manutenção",
                false
            ],
            [
                "Datastream gravando o CDC no BigQuery antes do reload",
                false
            ],
            [
                "Transfer Appliance para cópia física dos discos do banco",
                false
            ]
        ]
    },
    {
        "statement": "O pipeline da Meridiano Saúde espera o arquivo do convênio cair no bucket, dispara um template do Dataflow, valida o resultado com uma query no BigQuery e notifica o time. Depois de uma parada de dois dias, o histórico precisa ser reprocessado automaticamente. Qual serviço orquestra?",
        "explanation": "O Cloud Composer é o Airflow gerenciado: sensores esperam o arquivo, tarefas chamam o Dataflow e o BigQuery, retries cobrem falhas transitórias e o backfill reprocessa os dois dias perdidos com o intervalo da DAG. Scheduled queries não saem do BigQuery para disparar Dataflow nem esperar arquivo. O Data Fusion orquestra pipelines de transformação visuais, não fluxos genéricos entre serviços. Pub/Sub encadeia eventos em tempo real, sem agenda nem backfill.",
        "topic": "Cloud Composer",
        "domain": "Data Pipeline Orchestration",
        "options": [
            [
                "Cloud Composer com sensor de arquivo, retry e backfill",
                true
            ],
            [
                "Scheduled queries encadeando as etapas dentro do BigQuery",
                false
            ],
            [
                "Cloud Data Fusion ligando as fontes num pipeline visual",
                false
            ],
            [
                "Pub/Sub com tópicos encadeados entre as etapas do fluxo",
                false
            ]
        ]
    },
    {
        "statement": "A Concreta Engenharia precisa de um único comando SQL diário que resume uma tabela do BigQuery em outra do mesmo dataset, sem dependências de outros serviços, com o menor custo e o mínimo de operação. Qual mecanismo usar?",
        "explanation": "A scheduled query é o agendamento nativo do BigQuery: resolve um passo SQL único sem nenhuma infraestrutura adicional, atendendo custo e operação mínimos. Um ambiente do Composer para uma tarefa só paga servidor de orquestramento à toa. Um job no Dataproc para rodar SQL adiciona computação de cluster desnecessária. O Dataform traria repositório e workflow para o que é uma etapa única e simples.",
        "topic": "Scheduled queries",
        "domain": "Data Pipeline Orchestration",
        "options": [
            [
                "Scheduled query do BigQuery gravando a tabela resumo",
                true
            ],
            [
                "Ambiente Cloud Composer dedicado somente a essa tarefa",
                false
            ],
            [
                "Job no Dataproc só para rodar o SQL de resumo diário",
                false
            ],
            [
                "Dataform com repositório Git e workflow agendado",
                false
            ]
        ]
    },
    {
        "statement": "A DAG da carga diária da Lojas Pontal falhou às 3h e o time só descobriu quando o painel amanheceu vazio. Onde investigar a falha e como ser avisado de forma proativa na próxima ocorrência?",
        "explanation": "Os logs das tarefas do Airflow ficam no Cloud Logging, e as métricas do Composer, incluindo falhas de tarefas, são expostas no Cloud Monitoring, onde uma política de alerta dispara notificação por e-mail ou Pub/Sub minutos após a falha. A queda de consumo no faturamento aparece dias depois e não avisa ninguém. Abrir a interface do Airflow manualmente toda manhã reproduz o problema que já aconteceu. Um sink para o BigQuery com painel no Looker Studio torna a falha visível, mas não page ninguém.",
        "topic": "Cloud Monitoring",
        "domain": "Data Pipeline Orchestration",
        "options": [
            [
                "Logs das tarefas no Cloud Logging e alerta do Cloud Monitoring",
                true
            ],
            [
                "Painel de faturamento do projeto, onde a queda de consumo denuncia",
                false
            ],
            [
                "Abertura manual da interface do Airflow toda manhã antes das 9h",
                false
            ],
            [
                "Sink do Cloud Logging no BigQuery com painel no Looker Studio",
                false
            ]
        ]
    },
    {
        "statement": "O job noturno do Dataflow da Orion Marketplaces gravou metade da partição de ontem no BigQuery e falhou por falta de cota; a mesma tabela recebe outros dois feeds em partições distintas. Quais duas ações compõem a recuperação correta? (Selecione DUAS opções.)",
        "explanation": "Primeiro é preciso achar a causa nos logs do job no Cloud Logging, senão o reprocessamento falha no mesmo ponto. Em seguida, rodar o job do dia com write disposition WRITE_TRUNCATE sobrescreve atomicamente só a partição de ontem, tornando a reexecução idempotente sem tocar nas partições dos outros feeds. Repetir com WRITE_APPEND duplicaria as linhas já gravadas. Restaurar a tabela inteira por time travel reverteria também as partições válidas carregadas depois. Excluir o dataset e recarregar o histórico é desproporcional e derruba consumidores.",
        "topic": "Cloud Logging",
        "domain": "Data Pipeline Orchestration",
        "options": [
            [
                "Investigar a causa nos logs do job no Cloud Logging",
                true
            ],
            [
                "Reprocessar o dia com WRITE_TRUNCATE sobrescrevendo a partição",
                true
            ],
            [
                "Rodar o job de novo com WRITE_APPEND sem limpar a partição",
                false
            ],
            [
                "Restaurar a tabela inteira por time travel para antes da falha",
                false
            ],
            [
                "Excluir o dataset e recarregar todo o histórico das origens",
                false
            ]
        ]
    },
    {
        "statement": "O parceiro da Estância Vinhos deposita arquivos de vendas num bucket em horários imprevisíveis e cada arquivo deve ser processado em até 5 minutos após chegar, sem custo de infraestrutura ociosa. Qual mecanismo de disparo usar?",
        "explanation": "O Eventarc observa o evento de objeto criado no Cloud Storage e aciona uma função do Cloud Run por arquivo, com latência de segundos e cobrança só pelas execuções. Um sensor no Composer faz polling e mantém um ambiente gastando à toa. Scheduled query por hora deixa até uma hora de atraso, acima do limite. Pipeline do Dataflow em streaming não observa chegada de objetos e ficaria ligado permanentemente pagando por nada.",
        "topic": "Eventarc",
        "domain": "Data Pipeline Orchestration",
        "options": [
            [
                "Função do Cloud Run acionada por Eventarc quando o objeto é criado",
                true
            ],
            [
                "Sensor no Composer fazendo polling do bucket a cada minuto",
                false
            ],
            [
                "Scheduled query varrendo a tabela externa a cada hora",
                false
            ],
            [
                "Pipeline do Dataflow em streaming permanentemente ligado ao bucket",
                false
            ]
        ]
    },
    {
        "statement": "No Prata Consórcios, o cálculo do índice de adimplência muda por decisão de comitê e precisa valer de forma idêntica em todos os relatórios; o negócio também quer explorar os dados sozinho, criando perguntas além dos painéis prontos. Qual plataforma escolher?",
        "explanation": "O Looker centraliza as definições em LookML, de modo que a mudança do comitê em um só lugar atualiza todos os relatórios, e os explores dão self-service sobre métricas governadas. O Looker Studio calcula campo a campo dentro de cada relatório, e blends por painel multiplicam versões divergentes do mesmo índice. Notebooks padronizados não são ferramenta de BI para o negócio. Refazer os cálculos manualmente em cada relatório é exatamente a divergência que o cenário proíbe.",
        "topic": "Looker",
        "domain": "Data Analysis and Presentation",
        "options": [
            [
                "Looker com métricas centrais em LookML e explores self-service",
                true
            ],
            [
                "Looker Studio com um relatório por equipe e blends por painel",
                false
            ],
            [
                "Colab Enterprise com notebooks padrão para cada pergunta",
                false
            ],
            [
                "Looker Studio com os cálculos refeitos campo a campo em cada relatório",
                false
            ]
        ]
    },
    {
        "statement": "O painel de operações da Clínica Ritmo agrega os últimos 90 dias sempre que é aberto e a consulta varre centenas de GB por visita. Não pode haver job extra para manter a base nem dado defasado em relação às cargas contínuas. Como cortar bytes e latência?",
        "explanation": "A materialized view pré-computa a agregação e é mantida incrementalmente pelo próprio BigQuery conforme a tabela base recebe cargas, então o painel lê um objeto muito menor sem jobs adicionais e sem defasação. Uma scheduled query de resumo adicionaria cadência e uma janela de dado atrasado. Uma view lógica recalcula tudo a cada abertura, mantendo os mesmos bytes. Reserva de slots acelera a execução, mas não reduz os bytes processados da consulta.",
        "topic": "Materialized views",
        "domain": "Data Analysis and Presentation",
        "options": [
            [
                "Materialized view da agregação com manutenção incremental",
                true
            ],
            [
                "Scheduled query gerando a tabela resumo a cada nova hora",
                false
            ],
            [
                "View lógica com a mesma agregação da consulta atual",
                false
            ],
            [
                "Reserva de slots dedicada apenas para as consultas do painel",
                false
            ]
        ]
    },
    {
        "statement": "O modelo de propensão da Livraria Horizonte treina no BigQuery ML, mas o checkout precisa da score em milissegundos usando features que só existem no momento do pedido. Como servir o modelo nessa ponta?",
        "explanation": "Inferência online de baixa latência é papel de endpoint: exporta-se o modelo do BigQuery ML e implanta-se num endpoint online do Agent Platform, que serve a score em milissegundos com as features montadas no pedido. Chamar ML.PREDICT por requisição submete cada checkout a uma query do warehouse, com latência e custo por bytes. Pré-calcular scores na madrugada falha porque as features nascem só no momento do pedido. Retreinar em Spark no Dataproc não resolve o problema, que é de serventia, não de treino.",
        "topic": "BigQuery ML",
        "domain": "Data Analysis and Presentation",
        "options": [
            [
                "Exportar o modelo para um endpoint online do Agent Platform",
                true
            ],
            [
                "Chamar ML.PREDICT no BigQuery a cada pedido do checkout",
                false
            ],
            [
                "Pré-calcular as scores de todos os clientes toda madrugada",
                false
            ],
            [
                "Retreinar o modelo em Spark no Dataproc para inferir localmente",
                false
            ]
        ]
    },
    {
        "statement": "O painel de vendas da Vitrine Casa no Looker Studio lê uma tabela grande do BigQuery e 40 gerentes mudam filtros o tempo todo; a fatura on-demand dispara. Quais duas ações reduzem o custo? (Selecione DUAS opções.)",
        "explanation": "Apontar o painel para uma tabela agregada enxuta reduz os bytes de cada interação, já que os filtros dos gerentes operam sobre somas por loja e dia. Habilitar o BI Engine no dataset acelera as consultas do painel com memória reservada, cortando o reprocessamento repetido. Reserva de slots muda capacidade e velocidade, mas não reduz os bytes varridos que geram a fatura on-demand. Desativar o cache do BigQuery aumenta o custo. Exportar para o Google Sheets esbarca em limites de volume e deixa o dado defasado.",
        "topic": "BI Engine",
        "domain": "Data Analysis and Presentation",
        "options": [
            [
                "Apontar o painel para uma tabela agregada bem menor",
                true
            ],
            [
                "Habilitar BI Engine para o dataset usado pelo painel",
                true
            ],
            [
                "Comprar reserva de slots Enterprise para reduzir os bytes varridos",
                false
            ],
            [
                "Desativar o cache do BigQuery na conexão do painel",
                false
            ],
            [
                "Exportar os dados para o Google Sheets e conectar o painel nele",
                false
            ]
        ]
    },
    {
        "statement": "Na cooperativa Campo Rico, o pipeline noturno do BigQuery disputa capacidade com as queries interativas dos analistas de manhã. A demanda das duas cargas é previsível e a empresa quer isolá-las pagando de forma previsível. O que configurar?",
        "explanation": "As edições do BigQuery permitem dividir a capacidade em reservas: uma para o pipeline noturno e outra para os analistas, cada uma com seu teto e sua escala, o que resolve a contenção e torna o gasto previsível. Migrar analistas para o Cloud SQL troca de engine e perde o warehouse. Manter on-demand e empurrar horários é frágil e não garante capacidade para ninguém. BI Engine acelera dashboards, não isola a capacidade de execução de SQL.",
        "topic": "BigQuery editions",
        "domain": "Data Analysis and Presentation",
        "options": [
            [
                "Edição Enterprise com reservas separadas para cada carga",
                true
            ],
            [
                "Migrar os analistas para réplicas de leitura no Cloud SQL",
                false
            ],
            [
                "Manter on-demand e empurrar o pipeline para mais tarde",
                false
            ],
            [
                "Reservar BI Engine para as queries interativas dos analistas",
                false
            ]
        ]
    },
    {
        "statement": "O orquestrador da NaveBank disparou duas vezes a carga do mesmo arquivo às 4h e às 4h10, e a partição de hoje amanheceu com as linhas duplicadas; um segundo feed válido grava na mesma partição às 5h e consumidores consultam em tempo real. Como corrigir sem derrubar a tabela?",
        "explanation": "Reescrever a partição mantendo uma linha por chave de unicidade, com ROW_NUMBER por exemplo, e trocá-la por CREATE OR REPLACE, corrige as duplicatas atomicamente sem afetar as demais partições nem os consumidores. Apagar a tabela inteira e recarregar o histórico derruba o serviço por horas. Restaurar por time travel para antes das 4h10 perderia também as linhas do feed das 5h, que são válidas. DELETEs manuais sem chave única são incontroláveis e podem apagar linhas legítimas.",
        "topic": "BigQuery SQL",
        "domain": "Data Analysis and Presentation",
        "options": [
            [
                "Reescrever a partição mantendo uma linha por chave de unicidade",
                true
            ],
            [
                "Apagar a tabela inteira e recarregar o histórico das origens",
                false
            ],
            [
                "Restaurar a tabela por time travel para antes da segunda execução",
                false
            ],
            [
                "Rodar DELETEs manuais até as linhas somarem a metade do total",
                false
            ]
        ]
    },
    {
        "statement": "A agência que atende a Moda Teca precisa analisar os agregados de vendas, mas a tabela original traz CPF e dados sensíveis nas mesmas colunas da estrutura. O acesso deve cobrir só as colunas permitidas, sem copiar dado. Qual recurso usar?",
        "explanation": "A authorized view cria num dataset separado uma view com as colunas permitidas e autoriza essa view a ler a tabela origem, sem conceder nada além: a agência consulta o recorte e nunca enxerga o dataset com PII. Conceder bigquery.dataViewer no dataset original expõe as colunas sensíveis. Policy tags em todas as colunas bloqueariam também os analistas internos. Publicar o listing completo no Analytics Hub compartilha o dataset inteiro, com as colunas sensíveis incluídas.",
        "topic": "Authorized views",
        "domain": "Data Management",
        "options": [
            [
                "Authorized view com as colunas permitidas em dataset separado",
                true
            ],
            [
                "Conceder bigquery.dataViewer no dataset original para a agência",
                false
            ],
            [
                "Policy tags aplicadas a todas as colunas da tabela de vendas",
                false
            ],
            [
                "Publicar o listing completo do dataset no Analytics Hub",
                false
            ]
        ]
    },
    {
        "statement": "O time de dados da UniFood publica marts curados que times de outras unidades, em outros projetos da mesma organização, consultam; cópias noturnas geram divergência de números e custo dobrado de armazenamento. Qual mecanismo de compartilhamento usar?",
        "explanation": "O Analytics Hub resolve publicação governada: o time publica listings num data exchange e cada unidade cria um linked dataset que consulta o dado onde ele vive, sem cópia, com a governança e a atualidade do publicador. Cópias agendadas divergem entre si e pagam o armazenamento duas vezes. Conceder Viewer básico na organização é papéis legados de escopo largo demais. Exportar Parquet para bucket público tira o dado de qualquer controle de acesso.",
        "topic": "Analytics Hub",
        "domain": "Data Management",
        "options": [
            [
                "Analytics Hub com listings e linked datasets por consumidor",
                true
            ],
            [
                "Cópias agendadas das tabelas para cada projeto consumidor",
                false
            ],
            [
                "Conceder o papel básico Viewer na organização a todos os analistas",
                false
            ],
            [
                "Exportar arquivos Parquet para um bucket público das unidades",
                false
            ]
        ]
    },
    {
        "statement": "Às 14h10 um analista da Seguradora Pilar rodou um UPDATE sem WHERE na tabela de apólices do BigQuery; cargas de outros feeds continuaram depois e precisam ser preservadas. Como recuperar os valores anteriores mantendo o resto do dia?",
        "explanation": "Dentro da janela do time travel, a consulta com FOR SYSTEM_TIME AS OF lê o estado anterior às 14h10: cria-se uma tabela temporária com esse estado e mesclam-se de volta apenas as linhas afetadas, preservando as cargas posteriores. O snapshot semanal congelaria a tabela em sábado e perderia dias de movimento. Recarregar do lake de arquivos brutos custa horas de reprocessamento. Point-in-time recovery é mecanismo do Cloud SQL, não do BigQuery.",
        "topic": "Time travel",
        "domain": "Data Management",
        "options": [
            [
                "Criar tabela com FOR SYSTEM_TIME AS OF antes das 14h10 e mesclar",
                true
            ],
            [
                "Restaurar o snapshot semanal, que congela a tabela no estado de sábado",
                false
            ],
            [
                "Recarregar a tabela inteira a partir do lake de arquivos brutos",
                false
            ],
            [
                "Rodar point-in-time recovery no Cloud SQL apontando a tabela",
                false
            ]
        ]
    },
    {
        "statement": "Um bug no deploy das 14h32 corrompeu registros de pedidos no Cloud SQL da Orbita Games, e transações válidas entraram depois disso e não podem se perder. Como restaurar preservando as escritas válidas?",
        "explanation": "O point-in-time recovery restaura uma instância até as 14h31 como clone; compara-se o corrigido com a produção e mesclam-se apenas os registros necessários, mantendo as escritas válidas posteriores. A réplica HA contém a mesma corrupção, porque a replicação copiou o bug. Aplicar o backup da noite sobre a produção derruba todas as transações válidas do dia. Importar dump da réplica por cima reproduz os dados corrompidos.",
        "topic": "Cloud SQL PITR",
        "domain": "Data Management",
        "options": [
            [
                "Restaurar PITR às 14h31 num clone e mesclar o necessário",
                true
            ],
            [
                "Promover a réplica HA da outra zona, que contém os mesmos dados",
                false
            ],
            [
                "Aplicar o backup da noite diretamente sobre a produção",
                false
            ],
            [
                "Exportar dump da réplica e importar por cima da produção",
                false
            ]
        ]
    },
    {
        "statement": "O regulador do Verdi Bank exige que a empresa controle, rode e audite as chaves que criptografam os dados em repouso em todo o caminho: o bucket raw e os datasets do BigQuery. O que configurar?",
        "explanation": "Com CMEK, as chaves vivem num keyring do Cloud KMS na conta do banco: define-se a rotação e cada uso fica nos logs de auditoria, e tanto o bucket quanto os datasets aceitam a configuração. CSEK não é suportada no BigQuery. GMEK deixa a chave sob controle do Google, o que o regulador rejeita. Criptografar no cliente antes do upload impede consultar os dados no warehouse.",
        "topic": "CMEK",
        "domain": "Data Management",
        "options": [
            [
                "Chaves CMEK no Cloud KMS aplicadas ao bucket e aos datasets",
                true
            ],
            [
                "CSEK enviada no cabeçalho de cada leitura das tabelas",
                false
            ],
            [
                "GMEK com rotação do Google e logs de auditoria de acesso",
                false
            ],
            [
                "Criptografar os arquivos no cliente antes de subir ao bucket",
                false
            ]
        ]
    },
    {
        "statement": "No lake da Lupa Analytics, o raw em bucket tem retenção regulatória de 6 anos e acesso raro depois de 90 dias, e o staging no BigQuery é descartável 14 dias após a criação de cada tabela. Quais duas configurações atendem às duas camadas? (Selecione DUAS opções.)",
        "explanation": "No bucket raw, a regra de lifecycle com transição para Archive aos 90 dias e Delete aos 2190 dias cumpre os 6 anos de retenção com o menor custo de armazenamento. No dataset de staging, o default table expiration de 14 dias apaga cada tabela sozinha após a criação. Apagar objetos do raw aos 90 dias viola a retenção regulatória. Partition expiration é de tabelas nativas do BigQuery, não de objetos no bucket. Script mensal manual é processo, não política declarada, e falha sem dono.",
        "topic": "Lifecycle management",
        "domain": "Data Management",
        "options": [
            [
                "No bucket raw: transição para Archive aos 90 dias e Delete aos 2190",
                true
            ],
            [
                "No dataset staging: default table expiration de 14 dias",
                true
            ],
            [
                "No bucket raw: Delete dos objetos aos 90 dias para conter custo",
                false
            ],
            [
                "Nas tabelas raw: partition expiration de 90 dias no BigQuery",
                false
            ],
            [
                "Script mensal manual de arquivamento e limpeza executado pela equipe",
                false
            ]
        ]
    },
    {
        "statement": "No pipeline da Carga Certa, uma função do Cloud Run sobe arquivos no bucket landing, um job do Dataflow lê o landing e grava o dataset staging do BigQuery, e analistas consultam o dataset curated. Quais duas concessões seguem least privilege? (Selecione DUAS opções.)",
        "explanation": "A função só precisa gravar no landing, e storage.objectCreator no bucket específico permite subir sem ler nem apagar nada. O job do Dataflow recebe leitura do landing e escrita no staging, os dois mínimos para transformar e carregar. Conceder dataEditor aos analistas no curated dá escrita que eles não usam. Um único service account com Editor no projeto quebra o least privilege em todos os estágios. O papel básico Viewer no projeto expõe todos os datasets, não só o curated.",
        "topic": "IAM",
        "domain": "Data Management",
        "options": [
            [
                "Função: storage.objectCreator somente no bucket landing",
                true
            ],
            [
                "Job: bigquery.dataEditor no staging e objectViewer no landing",
                true
            ],
            [
                "Analistas: bigquery.dataEditor no dataset curated",
                false
            ],
            [
                "Um único service account com papel Editor em todo o projeto",
                false
            ],
            [
                "Analistas: papel básico Viewer herdado no projeto inteiro de dados",
                false
            ]
        ]
    },
    {
        "statement": "O livro-razão da fintech Kapiti exige consistência externa e disponibilidade mesmo com a perda de uma região inteira. A stack já usa dialeto e drivers PostgreSQL e o time não quer reescrever o acesso ao banco. Qual banco escolher?",
        "explanation": "O Spanner multi-região mantém réplicas síncronas em mais de uma região e segue servindo com consistência externa, e a interface PostgreSQL preserva o dialeto e os drivers, poupando a reescrita. O Cloud SQL com alta disponibilidade cobre falha de zona, não de região. A réplica de leitura em outra região é assíncrona, e a promoção pode perder transações. O BigQuery é warehouse analítico, não sistema de registro transacional.",
        "topic": "Spanner",
        "domain": "Data Management",
        "options": [
            [
                "Spanner multi-região usando a interface PostgreSQL",
                true
            ],
            [
                "Cloud SQL com alta disponibilidade de zona e failover",
                false
            ],
            [
                "Cloud SQL primário com réplica de leitura em outra região",
                false
            ],
            [
                "BigQuery como sistema de registro com partição diária",
                false
            ]
        ]
    },
    {
        "statement": "Os documentos de sinistro da Seguradora Âmbar são consultados com frequência durante os 90 dias de tramitação, depois quase nunca, e a retenção termina em 10 anos com apagamento obrigatório. Qual desenho de lifecycle minimiza o custo e cumpre a regra?",
        "explanation": "Standard cobre a fase de acesso intenso dos primeiros 90 dias, a transição para Archive aos 90 dias reduz o preço do dado parado de acesso raro, e o Delete aos 3650 dias encerra a retenção automaticamente. Archive desde o upload pagaria recuperação cara em toda consulta da fase ativa. Nearline custa mais por GB guardado do que Archive para acesso raro, e a renovação manual anual não é compliance. Exclusão manual ao final de 10 anos depende de pessoa, não de política.",
        "topic": "Classes de armazenamento",
        "domain": "Data Management",
        "options": [
            [
                "Standard até 90 dias, Archive aos 90 e Delete aos 3650",
                true
            ],
            [
                "Archive desde o upload, porque o acesso futuro é raro",
                false
            ],
            [
                "Nearline pelos 10 anos com renovação manual anual",
                false
            ],
            [
                "Standard durante 10 anos com exclusão manual ao final do prazo",
                false
            ]
        ]
    },
    {
        "statement": "O regulador do Prumo Bank exige que os dados pessoais fiquem armazenados no Brasil, e o time de análise nos Estados Unidos precisa consultar os datasets do BigQuery e os buckets. Quais duas decisões atendem às duas pontas? (Selecione DUAS opções.)",
        "explanation": "Criar os buckets e datasets na região southamerica-east1 cumpre a residência dos dados em território nacional. O acesso do time dos EUA é resolvido por IAM: concede-se os papéis ao grupo, e a consulta não exige mover nem replicar dado nenhum. Replicar para o multi-região US ou manter cópia em dual-region americano viola a exigência de armazenamento. CMEK em us-central1 sequer serve para recursos de outra região, e chave não é mecanismo de acesso.",
        "topic": "Data residency",
        "domain": "Data Management",
        "options": [
            [
                "Criar buckets e datasets na região southamerica-east1",
                true
            ],
            [
                "Conceder acesso por IAM ao grupo dos EUA sem mover os dados",
                true
            ],
            [
                "Replicar os dados para o multi-região US para reduzir latência",
                false
            ],
            [
                "Manter cópia de leitura num dual-region dos Estados Unidos",
                false
            ],
            [
                "Gerar a CMEK em us-central1 para os datasets do Brasil",
                false
            ]
        ]
    },
    {
        "statement": "A Distribuidora Equador montará seu primeiro lakehouse: um fornecedor expõe um bucket S3 atualizado todo dia, o PostgreSQL autogerido de pedidos precisa ser espelhado com CDC e o consumo será por BI sobre o BigQuery. Quais três componentes formam a espinha dorsal? (Selecione TRÊS opções.)",
        "explanation": "O Storage Transfer Service cobre a cópia recorrente do S3 com agenda e verificação. O Datastream cobre o CDC do PostgreSQL lendo o log e entregando ao BigQuery. O BigQuery com camadas de staging e curated sustenta as transformações SQL e o consumo por BI. Um cluster Dataproc permanente para transformações SQL é custo ocioso numa stack que já transforma no warehouse. O Cloud SQL é banco transacional, não camada analítica consolidada de lakehouse.",
        "topic": "Lakehouse",
        "domain": "Data Preparation and Ingestion",
        "options": [
            [
                "Storage Transfer Service com agenda diária do S3",
                true
            ],
            [
                "Datastream lendo o log do PostgreSQL para o BigQuery",
                true
            ],
            [
                "BigQuery com datasets de staging e curated para consumo",
                true
            ],
            [
                "Cluster Dataproc permanente rodando as transformações SQL",
                false
            ],
            [
                "Cloud SQL como camada analítica consolidada do lakehouse",
                false
            ]
        ]
    }
];
